document.body.classList.add('page-transition');

const sidebar = document.getElementById('sidebar');
const menuToggle = document.querySelector('.menu-toggle');
if (sidebar && menuToggle) menuToggle.addEventListener('click', () => sidebar.classList.toggle('open'));

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const parallaxNodes = document.querySelectorAll('.parallax');
if (!prefersReduced && parallaxNodes.length) {
  let ticking = false;
  const paintParallax = () => {
    const y = window.scrollY;
    parallaxNodes.forEach((node) => {
      const speed = Number(node.dataset.parallax || 0.2);
      node.style.backgroundPositionY = `${-y * speed}px`;
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(paintParallax); ticking = true; }
  });
  paintParallax();
}

const revealTargets = document.querySelectorAll('.reveal');
if (revealTargets.length) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('visible')), { threshold: 0.15 });
  revealTargets.forEach((el) => io.observe(el));
}

const links = [...document.querySelectorAll('[data-section-link]')];
if (links.length) {
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { threshold: 0.35 });
  sections.forEach((s) => navObserver.observe(s));
}

const zoneData = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { zone: 'Premier', color: '#4f9dff' }, geometry: { type: 'Polygon', coordinates: [[[77.5912,12.9726],[77.5960,12.9729],[77.5972,12.9707],[77.5923,12.9698],[77.5912,12.9726]]] } },
    { type: 'Feature', properties: { zone: 'Villas', color: '#4fd68d' }, geometry: { type: 'Polygon', coordinates: [[[77.5962,12.9732],[77.6004,12.9734],[77.6018,12.9708],[77.5975,12.9698],[77.5962,12.9732]]] } },
    { type: 'Feature', properties: { zone: 'Commercial', color: '#c487ff' }, geometry: { type: 'Polygon', coordinates: [[[77.5882,12.9718],[77.5912,12.9721],[77.5921,12.9695],[77.5890,12.9688],[77.5882,12.9718]]] } },
    { type: 'Feature', properties: { zone: 'Amenities/Clubhouse', color: '#d5ad63' }, geometry: { type: 'Polygon', coordinates: [[[77.5937,12.9716],[77.5954,12.9718],[77.5957,12.9704],[77.5940,12.9701],[77.5937,12.9716]]] } },
  ],
};

function mountMap(id) {
  const el = document.getElementById(id);
  if (!el || !window.L) return;
  const map = L.map(id, { zoomControl: false }).setView([12.9714, 77.5942], 13);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { attribution: '&copy; OpenStreetMap & CARTO' }).addTo(map);
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  L.polyline([[12.9744,77.5844],[12.9734,77.5880],[12.9728,77.5910],[12.9715,77.5943],[12.9706,77.5975],[12.9693,77.6012]], { color: '#4da3ff', weight: 4, opacity: 0.66 }).addTo(map).bindTooltip('River Edge');
  const layer = L.geoJSON(zoneData, {
    style: (f) => ({ color: f.properties.color, fillColor: f.properties.color, fillOpacity: 0.42, weight: 2 }),
    onEachFeature: (f, l) => l.bindPopup(`<strong>${f.properties.zone}</strong><br/>Masterplan sector`),
  }).addTo(map);
  [[12.9756,77.5998,'Schools'],[12.9746,77.602,'Hospitals'],[12.9724,77.6032,'Markets']].forEach((a) => L.circleMarker([a[0],a[1]], { radius: 6, color: '#ffd37a', fillOpacity: 0.95 }).addTo(map).bindTooltip(a[2]));
  map.fitBounds(layer.getBounds().pad(0.45));

  document.querySelectorAll(`[data-map='${id}'] .legend-btn`).forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll(`[data-map='${id}'] .legend-btn`).forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const zone = btn.dataset.zone;
      layer.eachLayer((l) => {
        const active = l.feature.properties.zone === zone;
        l.setStyle({ fillOpacity: active ? 0.74 : 0.14, opacity: active ? 1 : 0.35 });
        if (active) { map.fitBounds(l.getBounds().pad(1.2)); l.openPopup(); }
      });
    });
  });
}
mountMap('masterplan-map');
mountMap('explore-page-map');

async function fetchJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Request failed');
  return r.json();
}

async function postJSON(url, payload) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || 'Submission failed');
  return d;
}

(async function hydrateData() {
  try {
    const [insights, properties] = await Promise.all([fetchJSON('/api/market-insights'), fetchJSON('/api/properties')]);
    const stats = document.querySelector('[data-insights]');
    if (stats) {
      stats.querySelector('[data-occupancy]').textContent = `${insights.occupancyRate}%`;
      stats.querySelector('[data-yield]').textContent = `${insights.avgYield}%`;
      stats.querySelector('[data-units]').textContent = insights.deliveredUnits;
      stats.querySelector('[data-launches]').textContent = insights.upcomingLaunches;
      stats.querySelector('[data-opportunities]').innerHTML = insights.opportunities.map((o) => `<li>${o}</li>`).join('');
    }

    const grids = [
      ['property-grid', (p) => `<article class="card reveal"><h3>${p.name}</h3><p>${p.zone} • ${p.type}</p><small>${p.tagline}</small></article>`],
      ['develop-grid', (p, i) => `<article class="card reveal"><h3>Phase 0${i + 1}</h3><p>${p.progress}</p></article>`],
      ['pricing-grid', (p) => `<article class="card reveal"><h3>${p.zone}</h3><p>${p.priceFrom}</p><small>${p.plan}</small></article>`],
    ];
    grids.forEach(([id, render]) => {
      const node = document.getElementById(id);
      if (node) node.innerHTML = properties.map(render).join('');
    });
  } catch (_e) {}
})();

document.querySelectorAll('[data-api-form]').forEach((form) => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = form.querySelector('.status');
    const btn = form.querySelector('button[type="submit"]');
    status.textContent = 'Submitting...';
    btn.disabled = true;
    try {
      const payload = Object.fromEntries(new FormData(form).entries());
      const res = await postJSON(form.dataset.apiForm, payload);
      status.textContent = res.message;
      form.reset();
    } catch (err) {
      status.textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  });
});
