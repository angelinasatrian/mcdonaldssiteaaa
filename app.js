(() => {
  const data = window.MCD_SITE;
  if (!data) {
    document.body.innerHTML = '<p style="padding:2rem;font-family:sans-serif">Не найден content.js. Проверьте, что файл лежит рядом с index.html.</p>';
    return;
  }
  const $ = (id) => document.getElementById(id);
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeUrl = (u='') => /^https?:\/\//i.test(String(u)) ? esc(u) : '#';
  const paragraphs = (items = [], cls = '') => `<div class="${cls}">${items.map(p => `<p>${esc(p)}</p>`).join('')}</div>`;

  function renderMedia(src, alt, caption = '', credit = '', className = '', sourceUrl = '') {
    const path = esc(src || '');
    const safeAlt = esc(alt || caption || 'Изображение проекта');
    const external = /^https?:\/\//i.test(String(src || ''));
    const sourceLink = sourceUrl ? `<a class="media-source" href="${safeUrl(sourceUrl)}" target="_blank" rel="noopener noreferrer" data-no-lightbox>Источник ↗</a>` : '';
    return `<figure class="media-frame ${className}" data-gallery-item data-src="${path}" data-caption="${esc(caption)}" data-credit="${esc(credit)}" data-source="${esc(sourceUrl)}">
      <img src="${path}" alt="${safeAlt}" loading="lazy" onerror="this.closest('figure').classList.add('is-missing'); this.remove();">
      <div class="media-fallback"><span>＋</span><strong>Файл изображения пока не добавлен</strong><code>${path}</code><small>Положите файл с таким именем в указанную папку сайта.</small></div>
      ${(caption || credit || sourceLink) ? `<figcaption>${caption ? `<span>${esc(caption)}</span>` : ''}${credit ? `<small>${esc(credit)}</small>` : ''}${sourceLink}</figcaption>` : ''}
    </figure>`;
  }
  function renderMap(target, map) {
    if (!map || !$(target)) return;
    $(target).innerHTML = `<div class="map-heading"><div><h3>${esc(map.title)}</h3><p>${esc(map.description || '')}</p></div><span class="map-tag">${esc(map.tag || 'КАРТА')}</span></div>${renderMedia(map.image, map.alt || map.title, 'Нажмите, чтобы увеличить', '', 'map-image')}`;
  }
  function renderInfographics(target, items = []) {
    if (!$(target)) return;
    // The four Figma files are loaded from fixed relative paths. Keep a visible
    // diagnostic placeholder if a file is missing, instead of silently removing it.
    $(target).innerHTML = items.map(item => `
      <article class="infographic-card" data-infographic-card>
        <figure class="media-frame infographic-image" data-gallery-item data-caption="${esc(item.caption || item.title)}">
          <img src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy">
          <div class="infographic-missing" hidden>
            <strong>Инфографика пока не найдена</strong>
            <span>Положи SVG-файл точно по этому пути:</span>
            <code>${esc(item.image)}</code>
            <small>Проверь имя файла и расширение .svg, затем обнови страницу.</small>
          </div>
          ${item.caption ? `<figcaption>${esc(item.caption)}</figcaption>` : ''}
        </figure>
        <h3>${esc(item.title)}</h3>
      </article>`).join('');
    $(target).querySelectorAll('.infographic-image img').forEach(img => {
      const fallback = img.parentElement.querySelector('.infographic-missing');
      img.addEventListener('error', () => {
        img.hidden = true;
        if (fallback) fallback.hidden = false;
      }, { once: true });
      img.addEventListener('load', () => {
        img.hidden = false;
        if (fallback) fallback.hidden = true;
      }, { once: true });
    });
  }
  function renderPhotoStrip(target, items = [], title = 'Фотографии раздела') {
    if (!$(target) || !items.length) return;
    $(target).innerHTML = `<div class="photo-strip-heading"><p class="section-kicker">АРХИВ И ГОРОДСКАЯ СРЕДА</p><h3>${esc(title)}</h3></div><div class="photo-strip-grid">${items.map(photo => renderMedia(photo.src, photo.caption, photo.caption, photo.credit || '', 'strip-photo', photo.sourceUrl || '')).join('')}</div>`;
  }

  // Hero and introduction. The cover image is intentionally left as a user slot.
  $('heroEyebrow').textContent = data.site.eyebrow;
  $('heroTitle').innerHTML = esc(data.site.title).replace(/\n/g, '<br>');
  $('heroSubtitle').textContent = data.site.subtitle;
  $('heroPeriod').textContent = data.site.period;
  $('creationDate').textContent = data.site.creationDate;
  $('heroMedia').outerHTML = renderMedia(data.site.heroImage, data.site.heroImageAlt, '', '', 'hero-image');
  $('heroCaption').textContent = data.site.heroCaption;
  $('introTitle').textContent = data.intro.title;
  $('introText').innerHTML = paragraphs(data.intro.paragraphs, 'prose');
  $('stats').innerHTML = (data.intro.stats || []).map(s => `<div class="stat"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`).join('');

  // First addresses and archival galleries.
  $('originsTitle').textContent = data.origins.title;
  $('originsLead').textContent = data.origins.lead;
  renderMap('firstMapPanel', data.origins.map);
  $('placesGrid').innerHTML = (data.origins.places || []).map(place => `
    <article class="place-card" id="place-${esc(place.id)}">
      <div class="place-top"><span>${esc(place.number)}</span><span>${esc(place.date)}</span></div>
      <p class="place-type">${esc(place.type)}</p>
      <h3>${esc(place.name)}</h3>
      <p class="place-address">${esc(place.address)}</p>
      <p>${esc(place.text)}</p>
      <ul>${(place.details || []).map(d => `<li>${esc(d)}</li>`).join('')}</ul>
      <div class="photo-gallery">${(place.gallery || []).map(photo => renderMedia(photo.src, photo.caption, photo.caption, photo.credit, 'gallery-photo', photo.sourceUrl || '')).join('')}</div>
      ${(place.externalLinks || []).length ? `<div class="archive-links"><strong>Дополнительные архивные материалы</strong>${place.externalLinks.map(l => `<a href="${safeUrl(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.title)} ↗</a>`).join('')}</div>` : ''}
    </article>`).join('');

  // Growth and map layers.
  $('growthTitle').textContent = data.growth.title;
  $('growthLead').textContent = data.growth.lead;
  $('growthText').innerHTML = paragraphs(data.growth.paragraphs, 'prose');
  renderPhotoStrip('growthPhotos', data.growth.photos, 'Новые адреса и городские форматы');
  renderInfographics('growthInfographics', data.growth.infographics);
  renderMap('growthMapPanel', data.growth.map);


  // Interactive historical timeline map (Leaflet). All project data is embedded
  // in data/historical-map-data.js so it also works when the site is opened locally.
  function initHistoricalTimelineMap() {
    const root = $('historicalLeafletMap');
    const mapData = window.MCD_HISTORICAL_MAP;
    if (!root || !mapData) return;
    if (!window.L) {
      root.innerHTML = '<div class="history-map-error"><strong>Не удалось загрузить карту</strong><span>Проверьте подключение к интернету: карта использует Leaflet и картографическую подложку.</span></div>';
      return;
    }

    root.innerHTML = '';
    const map = L.map(root, { scrollWheelZoom: false, zoomControl: true }).setView([55.75, 37.62], 10);
    // Use the public OpenStreetMap raster tile service: no CARTO API key is needed.
    // Keep requests light and retain visible attribution as required by the tile policy.
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'
    }).addTo(map);

    const markerLayer = L.layerGroup().addTo(map);
    const milestoneControl = L.control({ position: 'topright' });
    milestoneControl.onAdd = function() {
      const div = L.DomUtil.create('div', 'history-milestone-card');
      div.setAttribute('aria-live', 'polite');
      return div;
    };
    milestoneControl.addTo(map);
    L.DomEvent.disableClickPropagation(milestoneControl.getContainer());
    const range = $('historyMapRange');
    const yearLabel = $('historyMapYear');
    const story = $('historyMapStory');
    const legend = $('historyMapLegend');
    const ticks = $('historyMapTicks');
    const playButton = $('historyMapPlay');
    const pauseButton = $('historyMapPause');
    const speedSelect = $('historyMapSpeed');
    const steps = mapData.steps || [];
    let currentIndex = 0;
    let timer = null;

    const popupHtml = (title, address, note, extra='') => `
      <div class="history-popup">
        <strong>${esc(title)}</strong>
        ${address ? `<span>${esc(address)}</span>` : ''}
        ${note ? `<p>${esc(note)}</p>` : ''}
        ${extra ? `<small>${esc(extra)}</small>` : ''}
      </div>`;

    function addStaticPoint(point) {
      if (!point) return;
      let marker;
      if (point.highlight) {
        marker = L.marker([point.lat, point.lon], {
          icon: L.divIcon({
            className: 'history-highlight-marker-wrap',
            html: '<span class="history-highlight-marker">100</span>',
            iconSize: [42, 42], iconAnchor: [21, 21]
          }),
          keyboard: true,
          title: point.name
        });
      } else {
        const styles = {
          restaurant: { color:'#DA291C', fillColor:'#DA291C', radius:8 },
          infrastructure: { color:'#8E6818', fillColor:'#FFC72C', radius:9 },
          event: { color:'#8D4A18', fillColor:'#E88A36', radius:9 }
        };
        const style = styles[point.kind] || styles.restaurant;
        marker = L.circleMarker([point.lat, point.lon], {
          radius: style.radius, color: style.color, weight:2, fillColor:style.fillColor, fillOpacity:.92
        });
      }
      marker.bindTooltip(esc(point.name), { direction:'top', offset:[0,-7], opacity:.96 });
      marker.bindPopup(popupHtml(point.name, point.address, point.note));
      marker.addTo(markerLayer);
    }

    function addEventSymbol(point, label, title, note, variant='event') {
      if (!point) return;
      const marker = L.marker([point.lat + 0.00012, point.lon + 0.00012], {
        icon: L.divIcon({
          className: 'history-event-icon-wrap',
          html: `<span class="history-event-icon history-event-icon--${variant}">${esc(label)}</span>`,
          iconSize: [54, 34], iconAnchor: [8, 17]
        }),
        keyboard: true,
        title
      });
      marker.bindTooltip(esc(title), { direction:'top', opacity:.98 });
      marker.bindPopup(popupHtml(title, point.address, note));
      marker.addTo(markerLayer);
    }

    function addRelaunchPoints() {
      (mapData.relaunch2022 || []).forEach(p => {
        const marker = L.circleMarker([Number(p.lat), Number(p.lon)], {
          radius: 7, color:'#8E6818', weight:2, fillColor:'#FFC72C', fillOpacity:.95
        });
        marker.bindTooltip(esc(p.address), { direction:'top', opacity:.96 });
        marker.bindPopup(popupHtml(p.name, p.address, p.note, 'Адрес из списка первой волны открытий 12 июня 2022 года.'));
        marker.addTo(markerLayer);
      });
    }

    function add2021Points() {
      const features = mapData.snapshot2021 || [];
      features.forEach(p => {
        if (!Number.isFinite(Number(p.lat)) || !Number.isFinite(Number(p.lon))) return;
        const postcodeLevel = String(p.accuracy || '').toLowerCase().includes('postcode');
        const marker = L.circleMarker([Number(p.lat), Number(p.lon)], {
          radius: postcodeLevel ? 5 : 6,
          color: postcodeLevel ? '#9D741C' : '#A91F17',
          weight:1.2,
          fillColor: postcodeLevel ? '#FFC72C' : '#DA291C',
          fillOpacity:.78
        });
        const accuracy = postcodeLevel ? 'Приблизительная локализация на уровне почтового района' : 'Адресная привязка; точность до входа не гарантируется';
        marker.bindTooltip(esc(p.address || 'McDonald’s'), { direction:'top', opacity:.95 });
        marker.bindPopup(popupHtml(p.name || 'McDonald’s', p.address, accuracy, p.note || 'Адрес включён в рабочую выборку от 14 июня 2021 года.'));
        marker.addTo(markerLayer);
      });
    }

    function renderStory(step) {
      const sourceLinks = {
        1990: [{label:'FoodService: календарь McDonald’s в России',url:'https://www.cafe-future.ru/archive/kalendar-mcdonald-s-v-rossii/'}],
        1993: [{label:'The Moscow Times, 13 мая 1993',url:'https://www.themoscowtimes.com/archive/mcdonalds-to-launch-two-new-restaurants'},{label:'«Коммерсантъ»: открытие третьего ресторана на Арбате',url:'https://www.kommersant.ru/doc/52755'}],
        2003: [{label:'NEWSru: 52 ресторана в Москве на 28 июля 2003 года',url:'https://classic.newsru.com/finance/28jul2003/mcd.html'},{label:'FoodService: сотый ресторан открылся у метро «Тульская»',url:'https://www.cafe-future.ru/archive/kalendar-mcdonald-s-v-rossii/'},{label:'Протокол ГМЭК от 29.08.1996: три московских адреса ресторанов',url:'https://www.kontur-extern.ru/info/normativ/document/1/57052-protokol-zasedaniya-gmek-ot-29-08-96-n-5-30-96'},{label:'«Коммерсантъ»: ресторан на проспекте Мира, 39 (1995)',url:'https://www.kommersant.ru/doc/115749'},{label:'Правительство Москвы: год открытия ресторана на Маршала Катукова, 19',url:'https://www.mos.ru/upload/documents/files/9349/1_Prilojenie2_ReestrMNO.pdf'},{label:'Правительство Москвы: год открытия ресторана на Боровском шоссе, 38',url:'https://www.mos.ru/upload/documents/files/9349/1_Prilojenie2_ReestrMNO.pdf'},{label:'«Звёздный бульвар»: открытие McDonald’s у ВВЦ в 2002 году',url:'https://zbulvar.ru/wp-content/uploads/2015/11/2_2002.pdf#page=5'},{label:'АиФ: ресторан McDonald’s на улице Покрышкина упоминается в архиве за 2002 год',url:'https://archive.aif.ru/archive/1710335'}],
        2021: [],
        2022: [{label:'Interfax, 14 июня 2022',url:'https://interfax.com/newsroom/top-stories/80144/'}]
      };
      const links = (sourceLinks[step.year] || []).map(s => `<a href="${safeUrl(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>`).join('');
      story.innerHTML = `
        <div class="history-story-main">
          <span class="history-story-year">${step.year}</span>
          <div><h4>${esc(step.title)}</h4><p>${esc(step.description)}</p></div>
        </div>
        <div class="history-story-metric">${esc(step.metric)}</div>
        <p class="history-story-note">${esc(step.note || '')}</p>
        ${links ? `<div class="history-story-sources">${links}</div>` : ''}`;
    }

    function renderLegend(step) {
      if (step.mode === 'snapshot2021') {
        const m = mapData.meta || {};
        legend.innerHTML = `
          <span><i class="legend-dot legend-red"></i> Адресная привязка (${m.addressLevelCount || '—'})</span>
          <span><i class="legend-dot legend-yellow"></i> Почтовый район, приблизительно (${m.postcodeLevelCount || '—'})</span>`;
      } else if (step.mode === 'relaunchSnapshot') {
        legend.innerHTML = `
          <span><i class="legend-dot legend-yellow"></i> Адреса первой волны «Вкусно — и точка»</span>`;
      } else {
        let extra = '';
        if ((step.pointIds || []).some(id => mapData.staticPoints[id] && mapData.staticPoints[id].highlight)) extra += '<span><i class="legend-dot legend-100"></i> Сотый ресторан российской сети</span>';
        legend.innerHTML = `
          <span><i class="legend-dot legend-red"></i> Ресторан</span>
          <span><i class="legend-dot legend-yellow"></i> Производственная инфраструктура</span>
          <span><i class="legend-dot legend-orange"></i> Район исторического события</span>${extra}`;
      }
    }

    function renderStep(index, shouldPan=true) {
      currentIndex = Math.max(0, Math.min(steps.length - 1, index));
      const step = steps[currentIndex];
      if (!step) return;
      markerLayer.clearLayers();
      if (step.mode === 'snapshot2021') {
        add2021Points();
        if (shouldPan) {
          const pts = (mapData.snapshot2021 || []).filter(p => Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lon)));
          if (pts.length) map.fitBounds(L.latLngBounds(pts.map(p=>[Number(p.lat),Number(p.lon)])).pad(.08), {maxZoom:10, animate:true});
        }
      } else if (step.mode === 'relaunchSnapshot') {
        addRelaunchPoints();
        if (shouldPan) {
          const pts = mapData.relaunch2022 || [];
          if (pts.length) map.fitBounds(L.latLngBounds(pts.map(p=>[Number(p.lat),Number(p.lon)])).pad(.08), {maxZoom:11, animate:true});
        }
      } else {
        (step.pointIds || []).forEach(id => addStaticPoint(mapData.staticPoints[id]));
        if ((step.eventSymbols || []).includes('mccafe')) {
          addEventSymbol(mapData.staticPoints.arbat, '☕', 'Первое McCafe в России', 'В декабре 2002 года McCafe открылось внутри уже существовавшего ресторана на Арбате. Это отдельный формат в том же месте, а не ещё один ресторан.', 'coffee');
        }
        if ((step.eventSymbols || []).includes('anniversary20')) {
          addEventSymbol(mapData.staticPoints.pushkin, '20 лет', 'Двадцатилетие первого ресторана', 'В 2010 году исполнилось 20 лет с открытия первого McDonald’s в СССР на Пушкинской площади. Метка отмечает юбилей исторического адреса, а не новое открытие.', 'anniversary');
        }
        if (shouldPan) {
          const pts = (step.pointIds || []).map(id=>mapData.staticPoints[id]).filter(Boolean);
          if (pts.length) {
            const bounds = L.latLngBounds(pts.map(p=>[p.lat,p.lon]));
            if (bounds.isValid()) map.fitBounds(bounds.pad(.18), {maxZoom:12, animate:true});
          }
        }
      }
      range.value = String(currentIndex);
      yearLabel.textContent = String(step.year);
      renderStory(step);
      renderLegend(step);
      ticks.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('is-active', i===currentIndex));
      const badge = step.badge;
      const milestone = root.querySelector('.history-milestone-card');
      if (milestone) {
        if (badge) {
          milestone.innerHTML = `<strong>${esc(badge.value || '')}</strong><span>${esc(badge.label || '')}</span><small>${esc(badge.detail || '')}</small>`;
          milestone.style.display = 'flex';
        } else {
          milestone.innerHTML = '';
          milestone.style.display = 'none';
        }
      }
      const disclaimer = $('historyMapDisclaimer');
      if (disclaimer) {
        if (step.mode === 'snapshot2021') {
          disclaimer.textContent = 'Срез адресной выборки от 14.06.2021: 140 записей. 16 точек привязаны к адресу, 124 — приблизительно на уровне почтового района. Это не полный официальный реестр. Подложка: © OpenStreetMap contributors.';
        } else if (step.mode === 'relaunchSnapshot') {
          disclaimer.textContent = 'Показаны 12 адресов в границах Москвы из первой волны открытия. Всего 12 июня 2022 года в Москве и Московской области открылись 15 ресторанов. Координаты — адресные точки. Подложка: © OpenStreetMap contributors.';
        } else if (step.year === 2003) {
          disclaimer.textContent = 'NEWSru сообщает о 52 действовавших ресторанах в Москве на 28.07.2003. Это число — не количество маркеров: полного открытого адресного реестра 52 точек найти не удалось. На карте показаны документированные адреса и районы, часть координат приблизительная; производственный комплекс не входит в число ресторанов. Сотый ресторан российской сети отмечен отдельно у метро «Тульская». Подложка: © OpenStreetMap contributors.';
        } else {
          disclaimer.textContent = 'Точки показывают только документированные места. Числа в карточке относятся к сети или событию по соответствующему источнику и не означают, что на карте нанесено столько же точек. Подложка: © OpenStreetMap contributors.';
        }
      }
      setTimeout(()=>map.invalidateSize(), 50);
    }

    // Discrete timeline labels are also clickable.
    ticks.innerHTML = steps.map((s,i)=>`<button type="button" data-step="${i}" aria-label="Показать ${s.year} год">${s.year}</button>`).join('');
    ticks.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{pause();renderStep(Number(button.dataset.step));}));
    range.max = String(steps.length - 1);
    range.addEventListener('input',()=>{pause();renderStep(Number(range.value));});

    function pause() {
      if (timer) { clearInterval(timer); timer = null; }
      playButton.disabled = false;
      pauseButton.disabled = true;
      playButton.textContent = '▶ Воспроизвести';
    }
    function play() {
      pause();
      if (currentIndex >= steps.length - 1) renderStep(0);
      playButton.disabled = true;
      pauseButton.disabled = false;
      playButton.textContent = '▶ Воспроизведение…';
      timer = setInterval(()=>{
        if (currentIndex >= steps.length - 1) { pause(); return; }
        renderStep(currentIndex + 1);
      }, Number(speedSelect.value) || 1800);
    }
    playButton.addEventListener('click',play);
    pauseButton.addEventListener('click',pause);
    speedSelect.addEventListener('change',()=>{ if (timer) play(); });
    renderStep(0,true);
    window.addEventListener('resize',()=>map.invalidateSize());
  }
  initHistoricalTimelineMap();

  // 2021 geography.
  $('geographyTitle').textContent = data.geography.title;
  $('geographyLead').textContent = data.geography.lead;
  $('geographyText').innerHTML = paragraphs(data.geography.paragraphs, 'prose');
  renderMap('2021MapPanel', data.geography.map);
  renderPhotoStrip('geographyPhotos', data.geography.photos, 'Как выглядела сеть в последние годы работы');
  $('geographyNote').textContent = data.geography.note;

  // 2022 transition.
  $('afterTitle').textContent = data.after2022.title;
  $('afterLead').textContent = data.after2022.lead;
  $('timeline').innerHTML = (data.after2022.timeline || []).map(t => `<article class="timeline-item"><time>${esc(t.date)}</time><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div></article>`).join('');
  renderMap('2022MapPanel', data.after2022.map);
  renderPhotoStrip('afterPhotos', data.after2022.photos, 'Пушкинская площадь: смена вывески');
  $('afterNote').textContent = data.after2022.note;

  // Memory, conclusion, sources and footer.
  $('memoryTitle').textContent = data.memory.title;
  $('memoryLead').textContent = data.memory.lead;
  $('memoryImages').innerHTML = (data.memory.images || []).map(m => `<article class="memory-card">${renderMedia(m.image, m.title, m.caption, m.credit || '', 'memory-image', m.sourceUrl || '')}<h3>${esc(m.title)}</h3></article>`).join('');
  $('memoryText').innerHTML = paragraphs(data.memory.paragraphs, 'prose');
  $('conclusionTitle').textContent = data.conclusion.title;
  $('conclusionText').innerHTML = paragraphs(data.conclusion.paragraphs, 'prose');
  $('readerQuestions').innerHTML = (data.conclusion.questions || []).map(q => `<p>— ${esc(q)}</p>`).join('');
  $('sourcesList').innerHTML = (data.sources || []).map(s => `<li><a href="${safeUrl(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a><span>${esc(s.note || '')}</span></li>`).join('');
  $('footerTitle').textContent = data.footer.title;
  $('footerSubtitle').textContent = data.footer.subtitle;

  // Mobile navigation.
  const menuToggle = $('menuToggle');
  menuToggle.addEventListener('click', () => {
    const opened = $('mainNav').classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(opened));
  });
  $('mainNav').querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    $('mainNav').classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  // Lightbox with arrows, keyboard and touch swipe.
  const lightbox = $('lightbox');
  const lbImage = $('lightboxImage');
  const lbCaption = $('lightboxCaption');
  let gallery = [];
  let current = 0;
  let touchStartX = 0;
  function collectGallery(clicked) {
    const group = clicked.closest('.place-card, .section-wrap, .chapter') || document;
    let candidates = [...group.querySelectorAll('[data-gallery-item]')].filter(el => !el.classList.contains('is-missing') && el.querySelector('img'));
    if (!candidates.includes(clicked)) candidates = [clicked];
    gallery = candidates;
    current = gallery.indexOf(clicked);
  }
  function showLightbox(index) {
    if (!gallery.length) return;
    current = (index + gallery.length) % gallery.length;
    const item = gallery[current];
    const img = item.querySelector('img');
    lbImage.src = img.src;
    lbImage.alt = img.alt;
    const caption = item.dataset.caption || '';
    const credit = item.dataset.credit || '';
    const source = item.dataset.source || '';
    lbCaption.innerHTML = `${caption ? `<span>${esc(caption)}</span>` : ''}${credit ? `<small>${esc(credit)}</small>` : ''}${source ? `<a class="lightbox-source" href="${safeUrl(source)}" target="_blank" rel="noopener noreferrer">Открыть оригинальный источник ↗</a>` : ''}`;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    lbImage.src = '';
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-no-lightbox]')) return;
    const figure = e.target.closest('[data-gallery-item]');
    if (figure && !figure.classList.contains('is-missing') && figure.querySelector('img')) {
      collectGallery(figure);
      showLightbox(current);
    }
  });
  $('lightboxClose').addEventListener('click', closeLightbox);
  $('lightboxPrev').addEventListener('click', () => showLightbox(current - 1));
  $('lightboxNext').addEventListener('click', () => showLightbox(current + 1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showLightbox(current - 1);
    if (e.key === 'ArrowRight') showLightbox(current + 1);
  });
  lightbox.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, {passive:true});
  lightbox.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 45) showLightbox(current + (dx < 0 ? 1 : -1));
  }, {passive:true});
})();
