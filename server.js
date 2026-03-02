const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 4173;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

const store = {
  consultations: [],
  contacts: [],
  subscriptions: [],
};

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
  const inquiry = { id: store.contacts.length + 1, name, email, message, createdAt: new Date().toISOString() };
  store.contacts.push(inquiry);
  return res.status(201).json({ message: 'Thanks, our team will reach out shortly.' });
});

app.post('/api/subscriptions', (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ message: 'Email is required.' });
  store.subscriptions.push({ email, createdAt: new Date().toISOString() });
  return res.status(201).json({ message: 'Subscribed to market alerts.' });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
  console.log(`Aurea Estates app running at http://0.0.0.0:${port}`);
});
