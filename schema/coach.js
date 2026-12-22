const Joi = require('joi');
const { COACH_ONBOARDING } = require('../libs/constants');

const Email = Joi.string()
  .email({ tlds: { allow: false } })
  .lowercase()
  .trim();

const RegisterCoachSchema = Joi.object({
  fullName: Joi.string().min(2).max(20).required().trim(),
  email: Email.required(),
  password: Joi.string().min(5).required()
});

const CoachVerifySchema = Joi.object({
  requestId: Joi.string().required(),
  otp: Joi.string().required()
});

const startTimeValues = COACH_ONBOARDING.START_TIMES.map(slot => slot.value);

const CoachOnboardingSchema = Joi.object({
  specialties: Joi.array()
    .items(Joi.string().valid(...COACH_ONBOARDING.SPECIALTIES))
    .unique()
    .min(1)
    .required(),
  trainingDays: Joi.array()
    .items(Joi.string().valid(...COACH_ONBOARDING.TRAINING_DAYS))
    .unique()
    .min(1)
    .required(),
  startTimes: Joi.array()
    .items(Joi.string().valid(...startTimeValues))
    .unique()
    .min(1)
    .required(),
  sessionLength: Joi.number()
    .integer()
    .valid(...COACH_ONBOARDING.SESSION_LENGTHS)
    .required(),
  ratePerSession: Joi.number().integer().min(1).max(999999).required(),
  gym: Joi.string().trim().min(2).max(120).required()
});

const CoachLoginSchema = Joi.object({
  email: Email.required(),
  password: Joi.string().min(5).required()
});

const CoachForgotPasswordSchema = Joi.object({
  email: Email.required()
});

const CoachResetPasswordSchema = Joi.object({
  requestId: Joi.string().required(),
  password: Joi.string().min(5).required()
});

const CoachResendOtpSchema = Joi.object({
  requestId: Joi.string().required()
});

module.exports = {
  RegisterCoachSchema,
  CoachVerifySchema,
  CoachOnboardingSchema,
  CoachLoginSchema,
  CoachForgotPasswordSchema,
  CoachResetPasswordSchema,
  CoachResendOtpSchema
};
