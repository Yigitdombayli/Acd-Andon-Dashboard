class DashboardExportManager {
    constructor() {
        this.allTemplates = [];
        this.listArea = document.getElementById("templateListArea");
        this.btnStartDashboard = document.getElementById("btnStartDashboard");
        this.rotationIntervalInput = document.getElementById("rotationInterval");
    }

    async init() {
        await this.loadTemplates();
        this.renderTemplateList();
        this.bindEvents();
    }

    async loadTemplates() {
        try {
            const response = await fetch('/api/templates');
            if (response.ok) {
                const apiTemplates = await response.json();
                this.allTemplates = apiTemplates.map(t => {
                    const groupedMap = {};
                    (t.mapping || []).forEach(m => {
                        if (!groupedMap[m.machineId]) {
                            groupedMap[m.machineId] = {
                                machineId: m.machineId,
                                machineName: m.machineName,
                                spIds: [],
                                spId: m.spId
                            };
                        }
                        if (!groupedMap[m.machineId].spIds.includes(m.spId)) {
                            groupedMap[m.machineId].spIds.push(m.spId);
                        }
                    });
                    
                    return {
                        id: t.id,
                        templateName: t.templateName,
                        layout: t.layout,
                        createdAt: t.createdAt,
                        mapping: Object.values(groupedMap)
                    };
                });
            } else {
                console.error("Şablonlar yüklenemedi.");
            }
        } catch (error) {
            console.error("API hatası:", error);
        }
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

    async handleDelete(btnElement) {
        const index = btnElement.getAttribute("data-index");
        const tpl = this.allTemplates[index];
        
        if (confirm("Bu şablonu silmek istediğinize emin misiniz?")) {
            try {
                const response = await fetch(`/api/templates/${tpl.id}`, { method: 'DELETE' });
                if (response.ok) {
                    this.allTemplates.splice(index, 1);
                    this.listArea.innerHTML = "";
                    this.renderTemplateList();
                } else {
                    alert("Şablon silinemedi.");
                }
            } catch (error) {
                console.error("Silme hatası:", error);
            }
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
