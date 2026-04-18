require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swaggerSpec');

require('./config/database');

const authRoutes = require('./routes/authRoutes');
const geocodeRoutes = require('./routes/geocodeRoutes');
const locationsCrudRoutes = require('./routes/locationsCrudRoutes');

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/location', geocodeRoutes);
app.use('/api/locations', locationsCrudRoutes);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));

app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', message: `No route ${req.method} ${req.path}` });
});

app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error', message: 'Unexpected server error.' });
});

module.exports = app;
