const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 4173;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

const store = { consultations: [], contacts: [], subscriptions: [] };
const properties = [
  { name: 'Premier Delta Residences', zone: 'Premier', type: '2-3 BHK', tagline: 'River-facing smart residences.', progress: 'Foundation and core complete, facade works in progress.', priceFrom: 'From $420K', plan: '20/80 payment plan' },
  { name: 'Villa Canopy Collection', zone: 'Villas', type: '4-5 BHK', tagline: 'Private gardens and clubhouse access.', progress: 'Structural works complete, MEP underway.', priceFrom: 'From $780K', plan: '30/70 payment plan' },
  { name: 'National Commercial Hub', zone: 'Commercial', type: 'Retail + Office', tagline: 'Boulevard-grade retail frontage.', progress: 'Basement and podium delivery in progress.', priceFrom: 'From $520K', plan: 'Flexible leaseback support' },
  { name: 'Aurea Clubhouse District', zone: 'Amenities/Clubhouse', type: 'Lifestyle Core', tagline: 'Wellness deck, pool and social pavilion.', progress: 'Interior fitout + landscape design underway.', priceFrom: 'Included in selected allocations', plan: 'Membership bundled for launch buyers' },
];

app.get('/api/market-insights', (_req, res) => {
  res.json({
    occupancyRate: 93,
    avgYield: 7.8,
    deliveredUnits: 1240,
    upcomingLaunches: 3,
    opportunities: [
      'Premier River View residences releasing this quarter',
      'Commercial boulevard pre-leasing at 84% occupancy interest',
      'Clubhouse lifestyle membership included for early buyers',
    ],
  });
});

app.get('/api/properties', (_req, res) => res.json(properties));

app.post('/api/consultations', (req, res) => {
  const { fullName, email, date, purpose } = req.body || {};
  if (!fullName || !email || !date || !purpose) {
    return res.status(400).json({ message: 'Please complete all consultation fields.' });
  }
  const booking = { id: store.consultations.length + 1, fullName, email, date, purpose, createdAt: new Date().toISOString() };
  store.consultations.push(booking);
  return res.status(201).json({ message: 'Consultation confirmed.', booking });
});

app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Name, email and message are required.' });
  }
  store.contacts.push({ id: store.contacts.length + 1, name, email, message, createdAt: new Date().toISOString() });
  return res.status(201).json({ message: 'Thanks, our team will reach out shortly.' });
});

app.post('/api/subscriptions', (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ message: 'Email is required.' });
  store.subscriptions.push({ email, createdAt: new Date().toISOString() });
  return res.status(201).json({ message: 'Subscribed to market alerts.' });
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.listen(port, () => {
  console.log(`Aurea Estates app running at http://0.0.0.0:${port}`);
});
