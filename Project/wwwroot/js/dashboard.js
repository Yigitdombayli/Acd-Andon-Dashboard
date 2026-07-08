document.addEventListener("DOMContentLoaded", () => {
  const savedTemplatesJSON = localStorage.getItem("activeDashboardTemplates");
  if (!savedTemplatesJSON) {
    document.body.innerHTML = '<h1 style="color:red; text-align:center; margin-top:20vh; font-family:sans-serif;">Aktif Şablon Bulunamadı. Lütfen Ana Sayfadan Seçim Yapın.</h1>';
    return;
  }

  const templates = JSON.parse(savedTemplatesJSON);
  if (templates.length === 0) return;

  const container = document.getElementById("mainDashboardContainer");
  let currentIndex = 0;
  let gridsMap = {};
  let currentMapping = [];
  let spTimers = [];
  let activeSpMap = {};
  const andonSpDesigns = JSON.parse(localStorage.getItem("andonSpDesigns")) || {};
  const rotationInterval = parseInt(localStorage.getItem("dashboardRotationInterval")) || 30000;

  function renderTemplate(template) {
    try {
      if (!template) {
        container.innerHTML = '<h3 style="color:red; text-align:center;">Hata: Geçersiz şablon verisi.</h3>';
        return;
      }

      const topbarName = document.getElementById("templateNameDisplay");
      if (topbarName) {
        topbarName.innerText = `Aktif Şablon: ${template.templateName || "İsimsiz Şablon"}`;
      }

      if (!template.layout) template.layout = "2x2";
      if (!template.mapping) template.mapping = [];

      // Önceki GridStack nesnelerini ve DOM'u temizle (Çakışmayı önler)
      Object.values(gridsMap).forEach(grid => grid.destroy(false));
      gridsMap = {};
      spTimers.forEach(t => clearInterval(t));
      spTimers = [];
      activeSpMap = {};
      container.innerHTML = "";

      // CSS Grid Yapısı
      const dims = template.layout.split("x");
      const cols = parseInt(dims[0]) || 2;
      const rows = parseInt(dims[1]) || 2;

      container.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
      container.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;

      let designerCols = 12;
      let designerRows = 12;

      currentMapping = template.mapping;

      template.mapping.forEach((mapObj, index) => {
        const machineId = mapObj.machineId;
        const spIds = mapObj.spIds || (mapObj.spId ? [mapObj.spId] : []);

        if (spIds.length === 0) return;

        // Kart İskeleti (Flexbox esneme problemi ve yükseklik çökmesi çözüldü)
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
        container.insertAdjacentHTML("beforeend", cardHtml);

        const gridMarginValue = 1;
        const grid = GridStack.init({
          column: designerCols,
          maxRow: designerRows,
          staticGrid: true,
          margin: gridMarginValue,
          disableOneColumnMode: true,
          float: true // Widget'ların X ve Y eksenine sadık kalmasını sağlar
        }, `#grid-${index}`);

        gridsMap[`grid-${index}`] = grid;
        let currentSpIndex = 0;

        function showSp(spIndex) {
          const spId = spIds[spIndex];
          activeSpMap[machineId] = spId;

          const titleEl = document.getElementById(`title-${machineId}`);
          if (titleEl) {
            titleEl.innerHTML = `${machineId} <span style="color: #94a3b8; font-size: 0.4vw; font-weight: bold; margin-left: 1vw; padding: 0.2vw 0.5vw; background: rgba(0,0,0,0.3); border-radius: 0.5vw;">${spId}</span>`;
          }

          const spDesign = andonSpDesigns[spId] || (template.designs ? template.designs[spId] : []) || [];

          grid.removeAll();

          const widgets = spDesign.map(widget => ({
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
          }));

          grid.load(widgets);
        }

        // İlk SP'yi göster
        showSp(0);

        // Birden fazla SP varsa rotasyon başlat
        if (spIds.length > 1) {
          const spDuration = rotationInterval / spIds.length;
          const timer = setInterval(() => {
            currentSpIndex = (currentSpIndex + 1) % spIds.length;
            showSp(currentSpIndex);
          }, spDuration);
          spTimers.push(timer);
        }

        // --- MİLİMETRİK YÜKSEKLİK HESAPLAYICI (Boşlukları Kapatan Kısım) ---
        const wrapperElement = document.querySelector(`.grid-wrapper[data-grid-id="grid-${index}"]`);
        if (wrapperElement) {
          const resizeObserver = new ResizeObserver((entries) => {
            for (let entry of entries) {
              const availableHeight = entry.contentRect.height;

              if (availableHeight > 20) {
                // Küsüratlı matematik, float problemi giderildi.
                const cellH = (availableHeight - ((designerRows - 1) * gridMarginValue)) / designerRows;
                grid.cellHeight(cellH);
              }
            }
          });
          resizeObserver.observe(wrapperElement);
        }
      });
    } catch (error) {
      console.error("Dashboard render error:", error);
      container.innerHTML = `<h3 style="color:red; text-align:center; margin-top:20vh;">Şablon oluşturulurken bir hata oluştu: ${error.message}</h3>`;
    }
  }

  // İlk Çalıştırma
  renderTemplate(templates[currentIndex]);

  // Şablon Döngüsü
  if (templates.length > 1) {
    setInterval(() => {
      currentIndex = (currentIndex + 1) % templates.length;
      renderTemplate(templates[currentIndex]);
    }, rotationInterval);
  }

  // Veri Simülasyonu
  async function verileriGuncelle() {
    // 1. Ekrandaki şablonda bulunan tüm makine eşleşmelerini dönüyoruz
    for (let mapObj of currentMapping) {

      // JSON veya LocalStorage'dan gelen makine kodu (Örn: "M01" veya "MO01")
      const jsonMachineId = mapObj.machineId;

      const spId = activeSpMap[jsonMachineId];
      if (!spId) continue;

      try {
        // 2. JSON'dan aldığımız makine kodu ile C# API'mize istek atıyoruz
        // Bu işlem her makine için kendi veritabanı kaydını sorgular (Eşleştirme adımı)
        const response = await fetch(`/Home/MakineDurumGetirApi?makineKodu=${jsonMachineId}`);

        if (!response.ok) {
          console.error(`${jsonMachineId} kodu veritabanında bulunamadı veya API hatası.`);
          continue;
        }

        const spData = await response.json();

        // 3. Eğer veritabanından bu makineye ait bir kayıt döndüyse
        if (spData) {
          const currentTemplate = templates[currentIndex];
          const spDesign = andonSpDesigns[spId] || (currentTemplate.designs ? currentTemplate.designs[spId] : []) || [];

          // 4. Bu makineye ait ekrandaki tüm widget'ları (OEE, Üretim, Duruş vb.) buluyoruz
          spDesign.forEach(widget => {
            // HTML üzerindeki doğru element kimliğini yakalıyoruz
            const valElement = document.getElementById(`val-${jsonMachineId}-${widget.id}`);
            const containerElement = valElement ? valElement.parentElement : null;

            if (valElement && containerElement) {

              // 5. Veritabanından dönen gerçek değeri (Örn: "936844 d") widget'ın içine yazıyoruz
              valElement.innerText = spData.value || "--";

              // 6. Veritabanından o makine için anlık dönen renk kodlarını karta giydiriyoruz
              if (spData.backColor) {
                containerElement.style.background = `#${spData.backColor}`; // Arka plan (Örn: Turuncu)
              }
              if (spData.foreColor) {
                valElement.style.color = `#${spData.foreColor}`;       // Yazı rengi (Örn: Kırmızı)
              }
            }
          });
        } else {
          // Eğer veritabanından o makine kodu için veri gelmediyse (Aktif işlem yoksa) "--" yazabiliriz
          console.log(`${jsonMachineId} için veritabanında aktif bir işlem/duruş kaydı yok.`);
        }

      } catch (error) {
        console.error(`${jsonMachineId} eşleştirmesi yapılırken hata oluştu:`, error);
      }
    }
  }

  // Sayfa açılır açılmaz eşleştirmeyi başlat
  verileriGuncelle();

  // Her 5 saniyede bir veritabanındaki yeni değerleri ve renkleri kontrol et, ekranı güncelle
  setInterval(verileriGuncelle, 5000);
});
