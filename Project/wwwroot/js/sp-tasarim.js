class SpDesignManager {
    constructor() {
        this.currentSpId = null;
        this.dashboardGrid = null;
        this.andonSpDesigns = JSON.parse(localStorage.getItem("andonSpDesigns")) || {};
        this.procedures = [];
    }

    init() {
        this.loadProceduresData();
        this.setupGridStack();
        this.bindEvents();
    }

    loadProceduresData() {
        const proceduresDataEl = document.getElementById("procedures-data");
        this.procedures = proceduresDataEl ? JSON.parse(proceduresDataEl.getAttribute("data-procedures")) : [];
    }

    bindEvents() {
        document.querySelectorAll(".procedure-radio").forEach((radio) => {
            radio.addEventListener("change", (e) => this.handleProcedureChange(e));
        });

        const btnSave = document.getElementById("btnSaveSpDesign");
        if (btnSave) {
            btnSave.addEventListener("click", () => this.saveSpDesign());
        }
    }

    handleProcedureChange(e) {
        this.currentSpId = e.target.id;

        if (this.dashboardGrid) {
            this.dashboardGrid.removeAll();
        }
        
        this.updateDataPool(this.currentSpId);

        if (this.andonSpDesigns[this.currentSpId]) {
            this.loadSavedDesign();
        }
    }

    loadSavedDesign() {
        const savedWidgets = this.andonSpDesigns[this.currentSpId].map(w => ({
            ...w,
            content: this.createWidgetContent(w.id)
        }));
        
        this.dashboardGrid.load(savedWidgets);

        savedWidgets.forEach(item => {
            this.togglePool(null, "none", item.id);
        });
    }

    createWidgetContent(id) {
        return `<div class="p-2" style="height: 100%; width: 100%; background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); border: 0.1vw solid rgba(255,255,255,0.05); border-radius: 0.5vw; display: flex; align-items: center; justify-content: center; cursor: grab; color: #f8fafc; font-weight: 600; font-size: 1vw; box-shadow: 0 8px 20px rgba(0,0,0,0.4); transition: all 0.2s ease;">${id}</div>`;
    }

    saveSpDesign() {
        if (!this.currentSpId) {
            alert("Lütfen önce listeden bir Prosedür seçin.");
            return;
        }
        this.andonSpDesigns[this.currentSpId] = this.dashboardGrid.save();
        localStorage.setItem("andonSpDesigns", JSON.stringify(this.andonSpDesigns));
        alert(`"${this.currentSpId}" prosedürünün tasarımı tüm sistemde geçerli olacak şekilde kaydedildi!`);
    }

    setupGridStack() {
        const designerArea = document.getElementById("cardDesignerArea");
        if (!designerArea) return;

        this.applyDesignerStyles(designerArea);

        this.dashboardGrid = GridStack.init({
            column: 12, maxRow: 12, cellHeight: "4vh",
            acceptWidgets: ".grid-stack-item", removable: true, float: true,
            disableOneColumnMode: true,
            dragInOptions: { revert: "invalid", scroll: false, appendTo: "body", helper: "clone" },
        }, "#cardDesignerArea");

        this.dashboardGrid.on("dropped", (e, p, newWidget) => {
            if (newWidget.el) {
                newWidget.el.style.width = "";
                newWidget.el.style.height = "";
                newWidget.el.style.position = "";
            }
            this.dashboardGrid.update(newWidget.el, { w: 3, h: 3 });
            this.togglePool(newWidget.el, "none");
        });

        this.dashboardGrid.on("removed", (e, items) => {
            items.forEach(item => this.togglePool(item.el, ""));
        });
    }

    applyDesignerStyles(element) {
        element.style.width = "100%";
        element.style.height = "50vh";
        element.style.minHeight = "50vh";
        element.style.border = "0.15vw dashed rgba(56, 189, 248, 0.4)";
        element.style.backgroundColor = "rgba(15, 23, 42, 0.3)";
        element.style.backgroundImage = "radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)";
        element.style.backgroundSize = "1.5vw 1.5vw";
        element.style.borderRadius = "0.5vw";
        element.style.boxSizing = "border-box";
    }

    togglePool(el, display, explicitId = null) {
        const metricId = explicitId || (el ? el.getAttribute("gs-id") : null);
        if (metricId) {
            const poolItem = document.querySelector(`#incomingDataPool .grid-stack-item[gs-id="${metricId}"]`);
            if (poolItem) poolItem.style.display = display;
        }
    }

    updateDataPool(templateId) {
        const pool = document.getElementById("incomingDataPool");
        if (!pool) return;
        
        pool.innerHTML = "";
        const selectedTemplate = this.procedures.find(t => t.Id === templateId || t.id === templateId);
        const metricsArray = selectedTemplate ? (selectedTemplate.Metrics || selectedTemplate.metrics) : null;

        if (metricsArray) {
            metricsArray.forEach(metric => {
                const widget = this.createPoolWidget(metric);
                pool.appendChild(widget);
            });

            GridStack.setupDragIn(".data-pool .grid-stack-item", {
                appendTo: "body",
                helper: (e) => {
                    const clone = e.target.closest(".grid-stack-item").cloneNode(true);
                    clone.style.width = "10vw"; clone.style.height = "10vw";
                    return clone;
                }
            });
        } else {
            pool.innerHTML = '<span class="text-muted small">Bu prosedüre ait veri bulunamadı.</span>';
        }
    }

    createPoolWidget(metric) {
        const widget = document.createElement("div");
        widget.className = "grid-stack-item text-center";
        widget.setAttribute("gs-w", "3"); 
        widget.setAttribute("gs-h", "3");
        widget.setAttribute("gs-id", metric);
        widget.innerHTML = `<div class="grid-stack-item-content p-2" style="background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); border: 0.1vw solid rgba(255,255,255,0.05); border-radius: 0.5vw; display: flex; align-items: center; justify-content: center; cursor: grab; color: #f8fafc; font-weight: 600; font-size: 1vw; box-shadow: 0 8px 20px rgba(0,0,0,0.4); transition: all 0.2s ease;">${metric}</div>`;
        widget.style.width = "8vw";
        widget.style.height = "4vw";
        widget.style.position = "relative";
        return widget;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const spDesignManager = new SpDesignManager();
    spDesignManager.init();
});
