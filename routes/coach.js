const express = require('express');

const {
  coachRegister,
  coachVerify,
  coachOnboardingMetaData,
  coachOnboarding
} = require('../api/v1/coach/onboarding');

const { isCoachLoggedIn } = require('../libs/middlewares');

const router = express.Router();

router.post('/register', coachRegister);
router.post('/verify-otp', coachVerify);
router.get('/onboarding/metadata', isCoachLoggedIn, coachOnboardingMetaData);
router.post('/onboarding', isCoachLoggedIn, coachOnboarding);

module.exports = router;
