class TemplateSaveManager {
    constructor() {
        this.draft = JSON.parse(sessionStorage.getItem("draftTemplate"));
        this.noDraftAlert = document.getElementById("noDraftAlert");
        this.saveContent = document.getElementById("saveContent");
        this.templateNameInput = document.getElementById("templateNameInput");
        this.btnSaveFinalTemplate = document.getElementById("btnSaveFinalTemplate");
    }

    init() {
        if (!this.isValidDraft()) {
            this.showError();
            return;
        }

        this.setupUI();
        this.bindEvents();
    }

    isValidDraft() {
        return this.draft && this.draft.mapping && this.draft.mapping.length > 0;
    }

    showError() {
        if (this.noDraftAlert) {
            this.noDraftAlert.classList.remove("d-none");
        }
    }

    setupUI() {
        if (this.saveContent) {
            this.saveContent.classList.remove("d-none");
        }

        this.updateSummaryText("summaryLayout", this.draft.layout);
        this.updateSummaryText("summaryMachineCount", this.draft.selectedMachines ? this.draft.selectedMachines.length : 0);
        this.updateSummaryText("summaryMappingCount", this.draft.mapping.length);

        if (this.draft.templateName && this.templateNameInput) {
            this.templateNameInput.value = this.draft.templateName;
        }
    }

    updateSummaryText(elementId, text) {
        const el = document.getElementById(elementId);
        if (el) {
            el.innerText = text;
        }
    }

    bindEvents() {
        if (this.btnSaveFinalTemplate) {
            this.btnSaveFinalTemplate.addEventListener("click", () => this.handleSave());
        }
    }

    async handleSave() {
        const templateName = this.templateNameInput ? this.templateNameInput.value.trim() : "";
        if (!templateName) {
            alert("Lütfen şablon için bir isim girin.");
            return;
        }

        const flatMapping = [];
        this.draft.mapping.forEach(m => {
            if (m.spIds && m.spIds.length > 0) {
                m.spIds.forEach(sp => flatMapping.push({ machineId: m.machineId, spId: sp }));
            } else if (m.spId) {
                flatMapping.push({ machineId: m.machineId, spId: m.spId });
            }
        });

        const newTemplate = {
            templateName: templateName,
            layout: this.draft.layout,
            mapping: flatMapping
        };

        try {
            const response = await fetch('/api/templates', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newTemplate)
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message + (errData.details ? "\nDetay: " + errData.details : ""));
            }

            sessionStorage.removeItem("draftTemplate");
            alert("Şablon başarıyla kaydedildi! Dashboarda Aktar ekranına yönlendiriliyorsunuz.");
            window.location.href = "/Home/DashboardaAktar";
            
        } catch (error) {
            console.error("Şablon kayıt hatası:", error);
            alert("Hata: " + error.message);
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const templateSaveManager = new TemplateSaveManager();
    templateSaveManager.init();
});
