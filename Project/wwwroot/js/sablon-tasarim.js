class TemplateDesignManager {
    constructor() {
        this.layoutRadios = document.querySelectorAll(".layout-radio");
        this.machineCheckboxes = document.querySelectorAll(".machine-checkbox");
        this.capacityInfo = document.getElementById("capacityInfo");
        this.btnNext = document.getElementById("btnNext");
        this.selectAllBtn = document.getElementById("selectAllBtn");

        this.selectedCapacity = 0;
        this.draft = JSON.parse(sessionStorage.getItem("draftTemplate")) || {};
    }

    init() {
        this.loadDraftSettings();
        this.bindEvents();
    }

    loadDraftSettings() {
        if (this.draft.layout) {
            const r = document.querySelector(`.layout-radio[value="${this.draft.layout}"]`);
            if (r) {
                r.checked = true;
                this.updateCapacity(this.draft.layout);
            }
        }
        if (this.draft.selectedMachines) {
            this.draft.selectedMachines.forEach(m => {
                const cb = document.querySelector(`.machine-checkbox[value="${m.id}"]`);
                if (cb) cb.checked = true;
            });
        }
    }

    bindEvents() {
        this.layoutRadios.forEach(radio => {
            radio.addEventListener("change", (e) => this.updateCapacity(e.target.value));
        });

        this.machineCheckboxes.forEach(cb => {
            cb.addEventListener("change", (e) => this.checkSelectionLimit(e));
        });

        if (this.selectAllBtn) {
            this.selectAllBtn.addEventListener("click", () => this.handleSelectAll());
        }

        if (this.btnNext) {
            this.btnNext.addEventListener("click", () => this.handleNextStep());
        }
    }

    updateCapacity(layoutStr) {
        const parts = layoutStr.split("x");
        this.selectedCapacity = parseInt(parts[0]) * parseInt(parts[1]);
        if (this.capacityInfo) {
            this.capacityInfo.innerText = `(Kapasite: ${this.selectedCapacity})`;
        }
        this.enforceSelectionLimit();
    }

    handleSelectAll() {
        if (this.selectedCapacity === 0) {
            alert("Lütfen önce Layout seçin.");
            return;
        }
        let count = 0;
        this.machineCheckboxes.forEach(cb => {
            if (count < this.selectedCapacity) {
                cb.checked = true;
                count++;
            } else {
                cb.checked = false;
            }
        });
    }

    checkSelectionLimit(e) {
        if (this.selectedCapacity === 0) return;
        const checkedCount = document.querySelectorAll(".machine-checkbox:checked").length;
        if (checkedCount > this.selectedCapacity) {
            alert(`Seçtiğiniz layout maksimum ${this.selectedCapacity} makine destekliyor.`);
            if (e && e.target) {
                e.target.checked = false;
            }
        }
    }

    enforceSelectionLimit() {
        const checkedBoxes = document.querySelectorAll(".machine-checkbox:checked");
        if (checkedBoxes.length > this.selectedCapacity) {
            checkedBoxes.forEach((cb, index) => {
                if (index >= this.selectedCapacity) {
                    cb.checked = false;
                }
            });
        }
    }

    handleNextStep() {
        const layout = document.querySelector(".layout-radio:checked");
        if (!layout) {
            alert("Lütfen bir Layout seçin!");
            return;
        }

        const selectedMachines = Array.from(document.querySelectorAll(".machine-checkbox:checked")).map(cb => {
            return { id: cb.value, name: cb.getAttribute("data-name") };
        });

        if (selectedMachines.length === 0) {
            alert("Lütfen şablona dahil etmek için en az bir makine seçin.");
            return;
        }

        if (selectedMachines.length > this.selectedCapacity) {
            alert(`Layout kapasitesi ${this.selectedCapacity}, ancak ${selectedMachines.length} makine seçtiniz.`);
            return;
        }

        this.draft.layout = layout.value;
        this.draft.capacity = this.selectedCapacity;
        this.draft.selectedMachines = selectedMachines;

        sessionStorage.setItem("draftTemplate", JSON.stringify(this.draft));
        window.location.href = "/Home/MakineSpEslesme";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const templateDesignManager = new TemplateDesignManager();
    templateDesignManager.init();
});
