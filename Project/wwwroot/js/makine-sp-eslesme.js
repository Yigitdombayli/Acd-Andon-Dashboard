class MachineMappingManager {
    constructor() {
        this.draft = JSON.parse(sessionStorage.getItem("draftTemplate"));
        this.andonSpDesigns = JSON.parse(localStorage.getItem("andonSpDesigns")) || {};
        this.procedures = [];
        this.mappingArea = document.getElementById("mappingArea");
        this.btnNext = document.getElementById("btnNext");
    }

    init() {
        this.loadProcedures();

        if (!this.draft || !this.draft.selectedMachines || this.draft.selectedMachines.length === 0) {
            document.getElementById("noDraftAlert").classList.remove("d-none");
            return;
        }

        this.setupUI();
        this.renderMappingSlots();
        this.bindEvents();
    }

    loadProcedures() {
        const proceduresDataEl = document.getElementById("procedures-data");
        this.procedures = proceduresDataEl ? JSON.parse(proceduresDataEl.getAttribute("data-procedures")) : [];
    }

    setupUI() {
        document.getElementById("mappingContent").classList.remove("d-none");
        document.getElementById("layoutBadge").innerText = `Layout: ${this.draft.layout}`;
    }

    renderMappingSlots() {
        if (!this.mappingArea) return;

        this.draft.selectedMachines.forEach((machine, idx) => {
            const slotId = idx + 1;
            const preSelectedSps = this.getPreSelectedSps(machine.id);
            const spCheckboxesHtml = this.generateSpCheckboxes(slotId);
            const slotHtml = this.generateSlotHtml(machine, slotId, spCheckboxesHtml);

            this.mappingArea.insertAdjacentHTML('beforeend', slotHtml);
            this.applyPreSelectedValues(slotId, preSelectedSps);
        });
    }

    getPreSelectedSps(machineId) {
        if (this.draft.mapping) {
            const existingMap = this.draft.mapping.find(m => m.machineId === machineId);
            if (existingMap) {
                return existingMap.spIds || (existingMap.spId ? [existingMap.spId] : []);
            }
        }
        return [];
    }

    generateSpCheckboxes(slotId) {
        let html = ``;
        this.procedures.forEach(p => {
            const isDesigned = this.andonSpDesigns[p.Id] || this.andonSpDesigns[p.Name] 
                ? ` <span class="badge bg-success ms-2 text-white" style="font-size: 0.65em;">Tasarımı Var</span>` 
                : "";
            
            html += `
                <div class="form-check mb-2">
                    <input class="form-check-input mapping-sp-checkbox border-secondary" style="background-color: #2b3035; cursor: pointer;" type="checkbox" value="${p.Id}" id="sp_${p.Id}_slot_${slotId}" data-slot="${slotId}">
                    <label class="form-check-label text-light w-100" for="sp_${p.Id}_slot_${slotId}" style="cursor: pointer;">
                        ${p.Name}${isDesigned}
                    </label>
                </div>
            `;
        });
        return html;
    }

    generateSlotHtml(machine, slotId, spCheckboxesHtml) {
        return `
            <div class="col-md-6">
                <div class="p-3 border border-secondary rounded bg-dark h-100 d-flex flex-column">
                    <div class="mb-3 border-bottom border-secondary pb-2">
                        <h6 class="text-info mb-1"><i class="bi bi-display me-2"></i>${machine.name}</h6>
                        <small class="text-muted" style="font-size: 0.8rem;">Eşleştirilecek SP'leri seçin</small>
                    </div>
                    <input type="hidden" class="mapping-machine" data-slot="${slotId}" value="${machine.id}" />
                    <div class="sp-checkbox-container flex-grow-1" style="max-height: 250px; overflow-y: auto; padding-right: 10px;">
                        ${spCheckboxesHtml}
                    </div>
                </div>
            </div>
        `;
    }

    applyPreSelectedValues(slotId, preSelectedSps) {
        if (preSelectedSps.length > 0 && this.mappingArea) {
            const checkboxes = this.mappingArea.querySelectorAll(`.mapping-sp-checkbox[data-slot="${slotId}"]`);
            checkboxes.forEach(cb => {
                if (preSelectedSps.includes(cb.value)) {
                    cb.checked = true;
                }
            });
        }
    }

    bindEvents() {
        if (this.btnNext) {
            this.btnNext.addEventListener("click", () => this.handleNextStep());
        }
    }

    handleNextStep() {
        const mappings = [];
        let hasEmpty = false;

        document.querySelectorAll(".mapping-machine").forEach((machineInput) => {
            const slotId = machineInput.getAttribute("data-slot");
            const selectedCheckboxes = document.querySelectorAll(`.mapping-sp-checkbox[data-slot="${slotId}"]:checked`);
            const selectedSpIds = Array.from(selectedCheckboxes).map(cb => cb.value);

            if (selectedSpIds.length > 0) {
                mappings.push({
                    slot: slotId,
                    machineId: machineInput.value,
                    spIds: selectedSpIds,
                    spId: selectedSpIds[0]
                });
            } else {
                hasEmpty = true;
            }
        });

        if (mappings.length === 0) {
            alert("Lütfen en az bir makine ile SP'yi eşleştirin.");
            return;
        }

        if (hasEmpty) {
            const confirmRes = confirm("Bazı makineler için SP seçmediniz. Devam etmek istiyor musunuz?");
            if (!confirmRes) return;
        }

        this.draft.mapping = mappings;
        sessionStorage.setItem("draftTemplate", JSON.stringify(this.draft));
        window.location.href = "/Home/SablonKayit";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const machineMappingManager = new MachineMappingManager();
    machineMappingManager.init();
});
