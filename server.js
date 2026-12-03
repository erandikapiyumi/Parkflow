const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

let inMemoryBookings = [];

app.get('/api/bookings', (req, res) => {
  const { date, level } = req.query;
  const filtered = inMemoryBookings.filter(b =>
    (!date || b.date === date) &&
    (!level || Number(b.level) === Number(level))
  );
  res.json(filtered);
});

app.post('/api/bookings', (req, res) => {
  const bookingData = req.body;
  if (!bookingData.slot || !bookingData.driverName) {
    return res.status(400).json({ message: 'Missing required booking details' });
  }
  inMemoryBookings.push(bookingData);
  console.log('New Booking Received:', bookingData);
  res.status(201).json({
    message: 'Booking confirmed successfully!',
    passCode: bookingData.passCode
  });
});

app.listen(5000, () => {
  console.log('Server running on http://localhost:5000');
});