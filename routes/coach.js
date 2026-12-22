const express = require('express');

const {
  coachRegister,
  coachVerify,
  coachOnboardingMetaData,
  coachOnboarding,
  coachLogin,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
  resendOtp,
  coachLogout
} = require('../api/v1/coach/onboarding');

const { isCoachLoggedIn } = require('../libs/middlewares');

const router = express.Router();

router.post('/register', coachRegister);
router.post('/verify-otp', coachVerify);
router.post('/login', coachLogin);
router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-otp', verifyResetOtp);
router.post('/reset-password', resetPassword);
router.post('/resend-otp', resendOtp);
router.post('/logout', isCoachLoggedIn, coachLogout);
router.get('/onboarding/metadata', isCoachLoggedIn, coachOnboardingMetaData);
router.post('/onboarding', isCoachLoggedIn, coachOnboarding);

module.exports = router;
