class DashboardManager {
  constructor() {
    this.container = document.getElementById("mainDashboardContainer");
    this.templates = [];
    this.currentIndex = 0;
    this.gridsMap = {};
    this.currentMapping = [];
    this.spTimers = [];
    this.activeSpMap = {};
    this.andonSpDesigns = {};
    this.rotationInterval = 30000;

    this.rotationIntervalId = null;
    this.dataUpdateIntervalId = null;
  }

  init() {
    this.loadSettings();

    if (this.templates.length === 0) {
      this.showError('Aktif Şablon Bulunamadı. Lütfen Ana Sayfadan Seçim Yapın.');
      return;
    }

    this.renderTemplate(this.templates[this.currentIndex]);
    this.startTemplateRotation();

    this.fetchAndUpdateData();
    this.startDataUpdates();
  }

  loadSettings() {
    const savedTemplatesJSON = localStorage.getItem("activeDashboardTemplates");
    this.templates = savedTemplatesJSON ? JSON.parse(savedTemplatesJSON) : [];
    this.andonSpDesigns = JSON.parse(localStorage.getItem("andonSpDesigns")) || {};
    this.rotationInterval = parseInt(localStorage.getItem("dashboardRotationInterval")) || 30000;
  }

  showError(message) {
    document.body.innerHTML = `<h1 style="color:red; text-align:center; margin-top:20vh; font-family:sans-serif;">${message}</h1>`;
  }

  clearState() {
    Object.values(this.gridsMap).forEach(grid => grid.destroy(false));
    this.gridsMap = {};
    this.spTimers.forEach(t => clearInterval(t));
    this.spTimers = [];
    this.activeSpMap = {};
    if (this.container) {
      this.container.innerHTML = "";
    }
  }

  renderTemplate(template) {
    try {
      if (!template) {
        if (this.container) {
          this.container.innerHTML = '<h3 style="color:red; text-align:center;">Hata: Geçersiz şablon verisi.</h3>';
        }
        return;
      }

      this.updateTopbarName(template);

      template.layout = template.layout || "2x2";
      template.mapping = template.mapping || [];

      this.clearState();

      const { cols, rows } = this.parseLayout(template.layout);
      this.setupContainerGrid(cols, rows);

      this.currentMapping = template.mapping;
      this.renderMachineCards(template);

    } catch (error) {
      console.error("Dashboard render error:", error);
      if (this.container) {
        this.container.innerHTML = `<h3 style="color:red; text-align:center; margin-top:20vh;">Şablon oluşturulurken bir hata oluştu: ${error.message}</h3>`;
      }
    }
  }

  updateTopbarName(template) {
    const topbarName = document.getElementById("templateNameDisplay");
    if (topbarName) {
      topbarName.innerText = `Aktif Şablon: ${template.templateName || "İsimsiz Şablon"}`;
    }
  }

  parseLayout(layoutStr) {
    const dims = layoutStr.split("x");
    return {
      cols: parseInt(dims[0]) || 2,
      rows: parseInt(dims[1]) || 2
    };
  }

  setupContainerGrid(cols, rows) {
    if (!this.container) return;
    this.container.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    this.container.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;
  }

  renderMachineCards(template) {
    const designerCols = 12;
    const designerRows = 12;
    const gridMarginValue = 1;

    template.mapping.forEach((mapObj, index) => {
      const machineId = mapObj.machineId;
      const spIds = mapObj.spIds || (mapObj.spId ? [mapObj.spId] : []);

      if (spIds.length === 0) return;

      this.injectCardHtml(machineId, index);

      const grid = this.initializeGridStack(index, designerCols, designerRows, gridMarginValue);
      this.gridsMap[`grid-${index}`] = grid;

      this.setupSpRotationForCard(machineId, spIds, index, grid, template, designerRows, gridMarginValue);
    });
  }

  injectCardHtml(machineId, index) {
    if (!this.container) return;
    const cardHtml = `
            <div class="machine-card" style="height: 100%;">
                <div class="machine-title" id="title-${machineId}" style="flex-shrink: 0;">
                    ${machineId} <span style="color: #94a3b8; font-size: 0.4vw; font-weight: bold; margin-left: 1vw; padding: 0.2vw 0.5vw; background: rgba(0,0,0,0.3); border-radius: 0.5vw;">...</span>
                </div>
                <div class="grid-wrapper" data-grid-id="grid-${index}" style="padding: 0.1vw; box-sizing: border-box; container-type: size; flex: 1; display: flex; flex-direction: column; min-height: 0;">
                    <div class="grid-stack" id="grid-${index}" style="flex: 1; width: 100%;"></div>
                </div>
            </div>
        `;
    this.container.insertAdjacentHTML("beforeend", cardHtml);
  }

  initializeGridStack(index, cols, rows, margin) {
    return GridStack.init({
      column: cols,
      maxRow: rows,
      staticGrid: true,
      margin: margin,
      disableOneColumnMode: true,
      float: true
    }, `#grid-${index}`);
  }

  setupSpRotationForCard(machineId, spIds, index, grid, template, designerRows, gridMarginValue) {
    let currentSpIndex = 0;

    const showSp = (spIndex) => {
      const spId = spIds[spIndex];
      this.activeSpMap[machineId] = spId;

      this.updateCardTitle(machineId, spId);

      const spDesign = this.andonSpDesigns[spId] || (template.designs ? template.designs[spId] : []) || [];
      grid.removeAll();

      const widgets = spDesign.map(widget => this.createWidgetObj(widget, machineId));
      grid.load(widgets);
    };

    showSp(0);

    if (spIds.length > 1) {
      const spDuration = this.rotationInterval / spIds.length;
      const timer = setInterval(() => {
        currentSpIndex = (currentSpIndex + 1) % spIds.length;
        showSp(currentSpIndex);
      }, spDuration);
      this.spTimers.push(timer);
    }

    this.observeGridResize(index, grid, designerRows, gridMarginValue);
  }

  updateCardTitle(machineId, spId) {
    const titleEl = document.getElementById(`title-${machineId}`);
    if (titleEl) {
      titleEl.innerHTML = `${machineId} <span style="color: #94a3b8; font-size: 0.4vw; font-weight: bold; margin-left: 1vw; padding: 0.2vw 0.5vw; background: rgba(0,0,0,0.3); border-radius: 0.5vw;">${spId}</span>`;
    }
  }

  createWidgetObj(widget, machineId) {
    return {
      x: parseInt(widget.x) || 0,
      y: parseInt(widget.y) || 0,
      w: parseInt(widget.w) || 2,
      h: parseInt(widget.h) || 2,
      id: widget.id,
      content: `
                <div style="height: 100%; width: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center; background: rgba(26, 28, 35, 0.6); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border: none; border-radius: 0.4vw; box-shadow: 0 10px 30px rgba(0,0,0,0.5); box-sizing: border-box; overflow: hidden; transition: background 0.5s ease, border-color 0.5s ease;">
                    <div style="font-family: 'Inter', sans-serif; font-size: 5cqmin; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.2vw; margin-bottom: 2cqmin; text-align: center; width: 90%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        ${widget.id}
                    </div>
                    <div class="metric-value" id="val-${machineId}-${widget.id}" style="font-family: 'Inter', sans-serif; font-size: 13cqmin; font-weight: 800; color: #ffffff; text-shadow: 0 0 1vw rgba(255,255,255,0.2); text-align: center; width: 90%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color 0.5s ease;">
                        --
                    </div>
                </div>
            `
    };
  }

  observeGridResize(index, grid, designerRows, gridMarginValue) {
    const wrapperElement = document.querySelector(`.grid-wrapper[data-grid-id="grid-${index}"]`);
    if (wrapperElement) {
      const resizeObserver = new ResizeObserver((entries) => {
        for (let entry of entries) {
          const availableHeight = entry.contentRect.height;
          if (availableHeight > 20) {
            const cellH = (availableHeight - ((designerRows - 1) * gridMarginValue)) / designerRows;
            grid.cellHeight(cellH);
          }
        }
      });
      resizeObserver.observe(wrapperElement);
    }
  }

  startTemplateRotation() {
    if (this.templates.length > 1) {
      if (this.rotationIntervalId) clearInterval(this.rotationIntervalId);
      this.rotationIntervalId = setInterval(() => {
        this.currentIndex = (this.currentIndex + 1) % this.templates.length;
        this.renderTemplate(this.templates[this.currentIndex]);
      }, this.rotationInterval);
    }
  }

  startDataUpdates() {
    if (this.dataUpdateIntervalId) clearInterval(this.dataUpdateIntervalId);
    this.dataUpdateIntervalId = setInterval(() => this.fetchAndUpdateData(), 5000);
  }

  async fetchAndUpdateData() {
    for (let mapObj of this.currentMapping) {
      const jsonMachineId = mapObj.machineId;
      const spId = this.activeSpMap[jsonMachineId];
      if (!spId) continue;

      try {
        const response = await fetch(`/Home/MakineDurumGetirApi?makineKodu=${jsonMachineId}`);
        if (!response.ok) {
          console.error(`${jsonMachineId} kodu veritabanında bulunamadı veya API hatası.`);
          continue;
        }

        const spData = await response.json();
        if (spData) {
          this.updateWidgetUI(jsonMachineId, spId, spData);
        } else {
          console.log(`${jsonMachineId} için veritabanında aktif bir işlem/duruş kaydı yok.`);
        }
      } catch (error) {
        console.error(`${jsonMachineId} eşleştirmesi yapılırken hata oluştu:`, error);
      }
    }
  }

  updateWidgetUI(machineId, spId, spData) {
    const currentTemplate = this.templates[this.currentIndex];
    const spDesign = this.andonSpDesigns[spId] || (currentTemplate.designs ? currentTemplate.designs[spId] : []) || [];

    spDesign.forEach(widget => {
      const valElement = document.getElementById(`val-${machineId}-${widget.id}`);
      const containerElement = valElement ? valElement.parentElement : null;

      if (valElement && containerElement) {
        valElement.innerText = spData.value || "--";
        if (spData.backColor) {
          containerElement.style.background = `#${spData.backColor}`;
        }
        if (spData.foreColor) {
          valElement.style.color = `#${spData.foreColor}`;
        }
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const dashboardManager = new DashboardManager();
  dashboardManager.init();
});
