class DashboardExportManager {
    constructor() {
        this.allTemplates = JSON.parse(localStorage.getItem("andonTemplates")) || [];
        this.listArea = document.getElementById("templateListArea");
        this.btnStartDashboard = document.getElementById("btnStartDashboard");
        this.rotationIntervalInput = document.getElementById("rotationInterval");
    }

    init() {
        this.renderTemplateList();
        this.bindEvents();
    }

    renderTemplateList() {
        if (this.allTemplates.length === 0) {
            this.showEmptyState();
            return;
        }

        this.allTemplates.forEach((tpl, index) => {
            const card = this.createTemplateCard(tpl, index);
            this.listArea.insertAdjacentHTML('beforeend', card);
        });

        this.bindCardEvents();
    }

    showEmptyState() {
        if (this.listArea) {
            this.listArea.innerHTML = '<div class="col-12"><div class="alert alert-warning border-warning bg-dark text-warning">Henüz kaydedilmiş bir şablon yok. Şablon tasarım menüsünden yeni bir şablon oluşturun.</div></div>';
        }
    }

    createTemplateCard(tpl, index) {
        return `
            <div class="col-md-6" id="tpl_card_${index}">
                <div class="card bg-dark text-light border-secondary">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start">
                            <div class="form-check">
                                <input class="form-check-input template-checkbox fs-5" type="checkbox" value="${index}" id="tpl_${index}">
                                <label class="form-check-label fs-5 ms-2" for="tpl_${index}">
                                    ${tpl.templateName}
                                </label>
                            </div>
                            <div>
                                <button type="button" class="btn btn-sm btn-outline-info edit-template-btn" data-index="${index}" title="Düzenle">
                                    <i class="bi bi-pencil"></i>
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-danger delete-template-btn" data-index="${index}" title="Sil">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </div>
                        <div class="mt-2 text-muted small">
                            Layout: ${tpl.layout} | Eşleşen Makine: ${tpl.mapping ? tpl.mapping.length : 0}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    bindCardEvents() {
        document.querySelectorAll(".delete-template-btn").forEach(btn => {
            btn.addEventListener("click", (e) => this.handleDelete(e.currentTarget));
        });

        document.querySelectorAll(".edit-template-btn").forEach(btn => {
            btn.addEventListener("click", (e) => this.handleEdit(e.currentTarget));
        });
    }

    handleDelete(btnElement) {
        const idx = btnElement.getAttribute("data-index");
        if (confirm("Bu şablonu silmek istediğinize emin misiniz?")) {
            this.allTemplates.splice(idx, 1);
            localStorage.setItem("andonTemplates", JSON.stringify(this.allTemplates));
            window.location.reload();
        }
    }

    handleEdit(btnElement) {
        const idx = btnElement.getAttribute("data-index");
        const templateToEdit = this.allTemplates[idx];

        const draft = {
            editIndex: idx,
            layout: templateToEdit.layout,
            selectedMachines: templateToEdit.mapping.map(m => ({ id: m.machineId, name: "Makine " + m.machineId })),
            mapping: templateToEdit.mapping,
            templateName: templateToEdit.templateName
        };

        sessionStorage.setItem("draftTemplate", JSON.stringify(draft));
        window.location.href = "/Home/SablonTasarim";
    }

    bindEvents() {
        if (this.btnStartDashboard) {
            this.btnStartDashboard.addEventListener("click", () => this.startDashboard());
        }
    }

    startDashboard() {
        const selectedIndexes = Array.from(document.querySelectorAll(".template-checkbox:checked")).map(cb => cb.value);

        if (selectedIndexes.length === 0) {
            alert("Lütfen yayına almak için en az bir şablon seçin!");
            return;
        }

        const rotationIntervalSec = this.rotationIntervalInput ? (parseInt(this.rotationIntervalInput.value) || 30) : 30;
        localStorage.setItem("dashboardRotationInterval", (rotationIntervalSec * 1000).toString());

        const activeTemplates = selectedIndexes.map(idx => this.allTemplates[idx]);
        localStorage.setItem("activeDashboardTemplates", JSON.stringify(activeTemplates));
        window.location.href = "/Home/Dashboard";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const dashboardExportManager = new DashboardExportManager();
    dashboardExportManager.init();
});
