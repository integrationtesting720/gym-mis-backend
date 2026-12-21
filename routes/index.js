const express = require('express');

const coachOnboardingRoutes = require('./coach');

const router = express.Router();

// v1 routes
router.use('/coach', coachOnboardingRoutes);

module.exports = router;
