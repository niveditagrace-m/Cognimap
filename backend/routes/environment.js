const express = require('express');
const router = express.Router();
const axios = require('axios');

// GET /api/environment/aqi?lat=&lng=
router.get('/aqi', async (req, res) => {
  try {
    const { lat, lng } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey || apiKey === 'YOUR_OPENWEATHER_API_KEY') {
      // Simulate realistic data
      const aqi = Math.floor(60 + Math.random() * 120);
      return res.json({
        aqi,
        category: aqiCategory(aqi),
        components: {
          co: (200 + Math.random() * 300).toFixed(1),
          no2: (10 + Math.random() * 40).toFixed(1),
          o3: (30 + Math.random() * 60).toFixed(1),
          pm2_5: (10 + Math.random() * 30).toFixed(1),
          pm10: (15 + Math.random() * 50).toFixed(1),
        },
        simulated: true,
      });
    }

    const resp = await axios.get(
      `http://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lng}&appid=${apiKey}`
    );
    const data = resp.data.list[0];
    const rawAqi = data.main.aqi * 40;
    res.json({
      aqi: rawAqi,
      category: aqiCategory(rawAqi),
      components: data.components,
      simulated: false,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/environment/weather?lat=&lng=
router.get('/weather', async (req, res) => {
  try {
    const { lat, lng } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey || apiKey === 'YOUR_OPENWEATHER_API_KEY') {
      const conditions = ['Clear', 'Partly Cloudy', 'Cloudy', 'Light Rain', 'Fog'];
      const condition = conditions[Math.floor(Math.random() * conditions.length)];
      return res.json({
        temperature: (22 + Math.random() * 15).toFixed(1),
        feelsLike: (20 + Math.random() * 15).toFixed(1),
        humidity: Math.floor(40 + Math.random() * 50),
        windSpeed: (5 + Math.random() * 20).toFixed(1),
        condition,
        visibility: Math.floor(5 + Math.random() * 10),
        risk: ['Clear', 'Partly Cloudy'].includes(condition) ? 'low' : 'moderate',
        simulated: true,
      });
    }

    const resp = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${apiKey}&units=metric`
    );
    const d = resp.data;
    const weatherId = d.weather[0]?.id || 800;
    res.json({
      temperature: d.main.temp,
      feelsLike: d.main.feels_like,
      humidity: d.main.humidity,
      windSpeed: d.wind?.speed,
      condition: d.weather[0]?.description,
      visibility: d.visibility ? d.visibility / 1000 : null,
      risk: weatherRisk(weatherId),
      simulated: false,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function aqiCategory(aqi) {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

function weatherRisk(id) {
  if (id < 300) return 'high';
  if (id < 600) return 'moderate';
  if (id < 700) return 'moderate';
  if (id < 800) return 'low';
  return 'low';
}

module.exports = router;
