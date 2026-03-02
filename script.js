const sidebar = document.getElementById('sidebar');
const menuToggle = document.querySelector('.menu-toggle');
if (sidebar && menuToggle) {
  menuToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const parallaxNodes = document.querySelectorAll('[data-parallax]');
if (!reduceMotion && parallaxNodes.length) {
  let ticking = false;
  const runParallax = () => {
    const y = window.scrollY;
    parallaxNodes.forEach((node) => {
      const speed = Number(node.dataset.parallax || 0.22);
      node.style.backgroundPositionY = `${-y * speed}px`;
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(runParallax);
      ticking = true;
    }
  });
  runParallax();
}

const zoneData = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { zone: 'Premier', color: '#4f9dff' }, geometry: { type: 'Polygon', coordinates: [[[77.5912, 12.9726], [77.5960, 12.9729], [77.5972, 12.9707], [77.5923, 12.9698], [77.5912, 12.9726]]] } },
    { type: 'Feature', properties: { zone: 'Villas', color: '#4fd68d' }, geometry: { type: 'Polygon', coordinates: [[[77.5962, 12.9732], [77.6004, 12.9734], [77.6018, 12.9708], [77.5975, 12.9698], [77.5962, 12.9732]]] } },
    { type: 'Feature', properties: { zone: 'Commercial', color: '#c487ff' }, geometry: { type: 'Polygon', coordinates: [[[77.5882, 12.9718], [77.5912, 12.9721], [77.5921, 12.9695], [77.5890, 12.9688], [77.5882, 12.9718]]] } },
    { type: 'Feature', properties: { zone: 'Amenities/Clubhouse', color: '#d5ad63' }, geometry: { type: 'Polygon', coordinates: [[[77.5937, 12.9716], [77.5954, 12.9718], [77.5957, 12.9704], [77.5940, 12.9701], [77.5937, 12.9716]]] } },
  ],
};

const amenities = [
  { t: 'Schools', c: [12.9756, 77.5998] },
  { t: 'Hospitals', c: [12.9746, 77.6020] },
  { t: 'Markets', c: [12.9724, 77.6032] },
];

function mountMap(id) {
  const el = document.getElementById(id);
  if (!el || !window.L) return;
  const map = L.map(id, { zoomControl: false }).setView([12.9714, 77.5942], id === 'home-masterplan-map' ? 13 : 14);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap & CARTO',
  }).addTo(map);
  L.control.zoom({ position: 'bottomright' }).addTo(map);

  L.polyline([[12.9744, 77.5844], [12.9734, 77.5880], [12.9728, 77.5910], [12.9715, 77.5943], [12.9706, 77.5975], [12.9693, 77.6012]], {
    color: '#4da3ff', weight: 4, opacity: 0.65,
  }).addTo(map).bindTooltip('River Edge');

  const layer = L.geoJSON(zoneData, {
    style: (f) => ({ color: f.properties.color, fillColor: f.properties.color, fillOpacity: 0.42, weight: 2 }),
    onEachFeature: (f, l) => l.bindPopup(`<strong>${f.properties.zone}</strong><br/>Masterplan sector`),
  }).addTo(map);

  amenities.forEach((a) => L.circleMarker(a.c, { radius: 6, color: '#ffd37a', fillOpacity: 0.95 }).addTo(map).bindTooltip(a.t));
  map.fitBounds(layer.getBounds().pad(0.5));

  document.querySelectorAll(`[data-map='${id}'] .legend-btn`).forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll(`[data-map='${id}'] .legend-btn`).forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const zone = btn.dataset.zone;
      layer.eachLayer((l) => {
        const active = l.feature.properties.zone === zone;
        l.setStyle({ fillOpacity: active ? 0.72 : 0.14, opacity: active ? 1 : 0.35 });
        if (active) {
          map.fitBounds(l.getBounds().pad(1.2));
          l.openPopup();
        }
      });
    });
  });
}

mountMap('masterplan-map');
mountMap('home-masterplan-map');

async function fetchInsights() {
  const host = document.querySelector('[data-insights]');
  if (!host) return;
  try {
    const res = await fetch('/api/market-insights');
    const data = await res.json();
    host.querySelector('[data-occupancy]').textContent = `${data.occupancyRate}%`;
    host.querySelector('[data-yield]').textContent = `${data.avgYield}%`;
    host.querySelector('[data-units]').textContent = data.deliveredUnits;
    host.querySelector('[data-launches]').textContent = data.upcomingLaunches;
    const list = host.querySelector('[data-opportunities]');
    list.innerHTML = data.opportunities.map((item) => `<li>${item}</li>`).join('');
  } catch (_err) {
    host.querySelector('[data-opportunities]').innerHTML = '<li>Insights temporarily unavailable.</li>';
  }
}
fetchInsights();

async function submitJSON(url, payload) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

document.querySelectorAll('[data-api-form]').forEach((form) => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = form.querySelector('.status');
    const submitBtn = form.querySelector('button[type="submit"]');
    const payload = Object.fromEntries(new FormData(form).entries());
    status.textContent = 'Submitting...';
    submitBtn.disabled = true;

    try {
      const result = await submitJSON(form.dataset.apiForm, payload);
      status.textContent = result.message;
      form.reset();
    } catch (err) {
      status.textContent = err.message;
    } finally {
      submitBtn.disabled = false;
    }
  });
});
