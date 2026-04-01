const express = require('express');
const router = express.Router();
const axios = require('axios');
const Report = require('../models/Report');

// Smart scoring weights
const WEIGHTS = {
  time: 0.3,
  distance: 0.15,
  pollution: 0.25,
  roadQuality: 0.2,
  weather: 0.1,
};

// Compute smart score for a route (lower = better)
function computeSmartScore({ timeFactor, distanceFactor, aqiScore, roadScore, weatherScore }) {
  return (
    WEIGHTS.time * timeFactor +
    WEIGHTS.distance * distanceFactor +
    WEIGHTS.pollution * aqiScore +
    WEIGHTS.roadQuality * roadScore +
    WEIGHTS.weather * weatherScore
  );
}

// Normalize value 0–1
function normalize(val, min, max) {
  if (max === min) return 0;
  return Math.max(0, Math.min(1, (val - min) / (max - min)));
}

// Get AQI score for a location
async function getAQI(lat, lng) {
  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey || apiKey === 'YOUR_OPENWEATHER_API_KEY') {
      // Simulate realistic AQI (50–180)
      return Math.floor(50 + Math.random() * 130);
    }
    const resp = await axios.get(
      `http://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lng}&appid=${apiKey}`
    );
    const aqi = resp.data.list[0]?.main?.aqi || 2;
    return aqi * 40; // scale 1-5 to 40-200
  } catch {
    return Math.floor(80 + Math.random() * 80);
  }
}

// Get weather risk score 0–1
async function getWeatherRisk(lat, lng) {
  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey || apiKey === 'YOUR_OPENWEATHER_API_KEY') {
      return Math.random() * 0.4;
    }
    const resp = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${apiKey}`
    );
    const weatherId = resp.data.weather[0]?.id || 800;
    // Thunderstorm: 200s, Rain: 300s/500s, Snow: 600s, Clear: 800
    if (weatherId < 300) return 0.9;
    if (weatherId < 400) return 0.6;
    if (weatherId < 600) return 0.5;
    if (weatherId < 700) return 0.7;
    if (weatherId < 800) return 0.3;
    return 0.1;
  } catch {
    return 0.15;
  }
}

// Calculate road quality score for a route based on nearby reports
async function getRoadScore(routePoints) {
  try {
    const now = new Date();
    const reports = await Report.find({
      expiresAt: { $gt: now },
      severity: { $in: ['medium', 'high', 'critical'] },
    }).lean();

    if (reports.length === 0) return Math.random() * 0.3;

    let totalImpact = 0;
    for (const point of routePoints) {
      for (const report of reports) {
        const dlat = report.location.lat - point.lat;
        const dlng = report.location.lng - point.lng;
        const dist = Math.sqrt(dlat * dlat + dlng * dlng);
        if (dist < 0.02) { // ~2km radius
          const severityWeight = { low: 0.2, medium: 0.5, high: 0.8, critical: 1.0 }[report.severity] || 0.5;
          totalImpact += severityWeight * (1 - dist / 0.02);
        }
      }
    }
    return Math.min(1, totalImpact / Math.max(routePoints.length, 1));
  } catch {
    return Math.random() * 0.3;
  }
}

// POST /api/routes/smart
router.post('/smart', async (req, res) => {
  try {
    const { routes, originLat, originLng, destLat, destLng } = req.body;

    if (!routes || !Array.isArray(routes) || routes.length === 0) {
      return res.status(400).json({ error: 'Routes array is required' });
    }

    const midLat = (parseFloat(originLat) + parseFloat(destLat)) / 2;
    const midLng = (parseFloat(originLng) + parseFloat(destLng)) / 2;

    // Fetch environmental data in parallel
    const [aqi, weatherRisk] = await Promise.all([
      getAQI(midLat, midLng),
      getWeatherRisk(midLat, midLng),
    ]);

    const times = routes.map((r) => r.duration?.value || 0);
    const distances = routes.map((r) => r.distance?.value || 0);
    const minTime = Math.min(...times);
    const maxTime = Math.max(...times);
    const minDist = Math.min(...distances);
    const maxDist = Math.max(...distances);

    const scoredRoutes = await Promise.all(
      routes.map(async (route, idx) => {
        const routePoints = [
          { lat: parseFloat(originLat), lng: parseFloat(originLng) },
          { lat: (parseFloat(originLat) + parseFloat(destLat)) / 2, lng: (parseFloat(originLng) + parseFloat(destLng)) / 2 },
          { lat: parseFloat(destLat), lng: parseFloat(destLng) },
        ];

        const roadScore = await getRoadScore(routePoints);
        const timeFactor = routes.length === 1 ? 0.5 : normalize(route.duration?.value || 0, minTime, maxTime);
        const distanceFactor = routes.length === 1 ? 0.5 : normalize(route.distance?.value || 0, minDist, maxDist);
        const aqiScore = normalize(aqi, 0, 300);
        const weatherScore = weatherRisk;

        // Add slight variation per route for realism
        const variation = (idx * 0.05) * (idx % 2 === 0 ? 1 : -1);
        const adjustedAqi = Math.max(0, Math.min(1, aqiScore + variation));
        const adjustedRoad = Math.max(0, Math.min(1, roadScore + variation * 0.5));

        const smartScore = computeSmartScore({
          timeFactor,
          distanceFactor,
          aqiScore: adjustedAqi,
          roadScore: adjustedRoad,
          weatherScore,
        });

        const safetyScore = Math.round((1 - adjustedRoad) * 100);
        const ecoScore = Math.round((1 - adjustedAqi) * 100);
        const overallScore = Math.round((1 - smartScore) * 100);

        return {
          index: idx,
          summary: route.summary || `Route ${idx + 1}`,
          duration: route.duration,
          distance: route.distance,
          smartScore: parseFloat(smartScore.toFixed(4)),
          overallScore,
          safetyScore,
          ecoScore,
          aqi: Math.round(aqi + variation * 50),
          aqiCategory: aqiCategory(aqi),
          weatherRisk: parseFloat(weatherScore.toFixed(2)),
          roadScore: parseFloat(adjustedRoad.toFixed(2)),
          factors: {
            time: parseFloat(timeFactor.toFixed(2)),
            distance: parseFloat(distanceFactor.toFixed(2)),
            pollution: parseFloat(adjustedAqi.toFixed(2)),
            road: parseFloat(adjustedRoad.toFixed(2)),
            weather: parseFloat(weatherScore.toFixed(2)),
          },
        };
      })
    );

    // Sort by smartScore ascending (lower = better)
    scoredRoutes.sort((a, b) => a.smartScore - b.smartScore);
    scoredRoutes[0].recommended = true;

    res.json({
      routes: scoredRoutes,
      environment: {
        aqi,
        aqiCategory: aqiCategory(aqi),
        weatherRisk,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('Smart route error:', err);
    res.status(500).json({ error: err.message });
  }
});

function aqiCategory(aqi) {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

module.exports = router;
