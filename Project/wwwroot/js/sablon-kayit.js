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

    handleSave() {
        const templateName = this.templateNameInput ? this.templateNameInput.value.trim() : "";
        if (!templateName) {
            alert("Lütfen şablon için bir isim girin.");
            return;
        }

        let allTemplates = JSON.parse(localStorage.getItem("andonTemplates")) || [];

        const newTemplate = {
            templateName: templateName,
            layout: this.draft.layout,
            mapping: this.draft.mapping,
            createdAt: new Date().toISOString()
        };

        if (this.draft.editIndex !== undefined && this.draft.editIndex !== null) {
            allTemplates[this.draft.editIndex] = newTemplate;
        } else {
            allTemplates.push(newTemplate);
        }

        localStorage.setItem("andonTemplates", JSON.stringify(allTemplates));
        sessionStorage.removeItem("draftTemplate");

        alert("Şablon başarıyla kaydedildi! Dashboarda Aktar ekranına yönlendiriliyorsunuz.");
        window.location.href = "/Home/DashboardaAktar";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const templateSaveManager = new TemplateSaveManager();
    templateSaveManager.init();
});
