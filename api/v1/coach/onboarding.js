const db = require('../../../db');
const logger = require('../../../libs/logger');
const constants = require('../../../libs/constants');
const {
  RegisterCoachSchema,
  CoachVerifySchema,
  CoachOnboardingSchema
} = require('../../../schema/coach');
const {
  getRandomString,
  createJWTtokwn,
  getTransaction
} = require('../../../libs/utils');

/** Shared response shape for verify-otp and the onboarding resume API. */
const buildOnboardingPayload = coach => ({
  isOnboardingDone: coach.isOnboardingDone,
  onboarding: {
    specialties: coach.specialties,
    trainingDays: coach.trainingDays,
    startTimes: coach.startTimes,
    sessionLength: coach.sessionLength,
    ratePerSession: coach.ratePerSession,
    currency: coach.currency,
    gym: coach.gym
  },
  metadata: constants.COACH_ONBOARDING
});

const coachRegister = async (req, res) => {
  const trx = await getTransaction(db);
  try {
    const { error, value: data } = RegisterCoachSchema.validate(req.body);
    if (error) {
      await trx.rollback(error);
      return res.badRequest(error.message);
    }

    const { email, password, fullName } = data;

    // Block if there's already a pending (non-expired) registration for this email

    const [existingCoach] = await db('coaches')
      .transacting(trx)
      .where({ email })
      .limit(1);

    if (existingCoach) {
      await trx.rollback(new Error('Coach already registered'));
      return res.badRequest('Coach already registered');
    }

    const [pendingRegistration] = await db('unverified_registrations')
      .transacting(trx)
      .where({ email, action: constants.VERIFICATION_ACTIONS.ACCOUNT_SETUP })
      .where('expireAt', '>', new Date())
      .limit(1);

    if (pendingRegistration) {
      await trx.rollback(new Error('Registration already pending'));
      return res.badRequest(
        'A verification email has already been sent. Please check your inbox or try again after it expires.'
      );
    }

    // Set OTP expiry to 5 minutes from now
    const otpExpiry = new Date(Date.now() + 300000);

    // Store registration data in unverified_registrations for email verification
    const [unverifiedRegistrations] = await db('unverified_registrations')
      .transacting(trx)
      .insert({
        email,
        password,
        fullName,
        otp: '123456', // generateOtp(),
        requestId: getRandomString('', ''),
        action: constants.VERIFICATION_ACTIONS.ACCOUNT_SETUP,
        expireAt: otpExpiry
      })
      .returning('*');

    await trx.commit();

    const payload = {
      requestId: unverifiedRegistrations.requestId
    };

    return res.created(payload);
  } catch (error) {
    await trx.rollback(error);
    logger.error(`[registerAccount] error: ${error.stack}`);
    return res.internalServerError();
  }
};

const coachVerify = async (req, res) => {
  const trx = await getTransaction(db);
  try {
    const { error, value: data } = CoachVerifySchema.validate(req.body);
    if (error) {
      await trx.rollback(error);
      return res.badRequest(error.message);
    }

    const { requestId, otp } = data;

    const [verification] = await db('unverified_registrations')
      .transacting(trx)
      .where({ action: constants.VERIFICATION_ACTIONS.ACCOUNT_SETUP })
      .where({ requestId })
      .where('expireAt', '>', new Date())
      .limit(1);

    if (!verification) {
      await trx.rollback(new Error('Invalid requestId or otp'));
      return res.badRequest('Invalid requestId or otp');
    }

    if (verification.otp !== otp) {
      await trx.rollback(new Error('Invalid otp'));
      return res.badRequest('Invalid otp');
    }

    if (verification.expireAt < new Date()) {
      await trx.rollback(new Error('OTP expired'));
      return res.badRequest('OTP expired');
    }

    await db('unverified_registrations')
      .transacting(trx)
      .where({ requestId })
      .delete();

    const [newCoach] = await db('coaches')
      .transacting(trx)
      .insert({
        email: verification.email,
        password: verification.password,
        fullName: verification.fullName,
        isVerified: true
      })
      .returning('*');

    const token = createJWTtokwn({
      coachId: newCoach.id,
      email: newCoach.email,
      fullName: newCoach.fullName
    });

    await db('coaches')
      .transacting(trx)
      .where({ id: newCoach.id })
      .update({ token });

    await trx.commit();

    return res.ok({
      isVerified: true,
      message: 'Coach verified',
      coachId: newCoach.id,
      token,
      ...buildOnboardingPayload(newCoach)
    });
  } catch (error) {
    await trx.rollback(error);
    logger.error(`[coachVerify] error: ${error.stack}`);
    return res.internalServerError();
  }
};

/** Resume API: returns onboarding status, saved values and metadata. */
const coachOnboardingMetaData = async (req, res) => {
  try {
    const [coach] = await db('coaches')
      .select(
        'id',
        'isVerified',
        'isOnboardingDone',
        'specialties',
        'trainingDays',
        'startTimes',
        'sessionLength',
        'ratePerSession',
        'currency',
        'gym'
      )
      .where({ id: req.coach.id })
      .whereNull('deletedAt')
      .limit(1);

    if (!coach) {
      return res.notFound('Coach not found');
    }

    return res.ok(buildOnboardingPayload(coach));
  } catch (error) {
    logger.error(`[coachOnboardingMetaData] error: ${error.stack}`);
    return res.internalServerError();
  }
};

const coachOnboarding = async (req, res) => {
  try {
    const { error, value: data } = CoachOnboardingSchema.validate(req.body);
    if (error) {
      return res.badRequest(error.message);
    }

    const now = new Date();
    const [updatedCoach] = await db('coaches')
      .where({ id: req.coach.id })
      .whereNull('deletedAt')
      .update({
        specialties: JSON.stringify(data.specialties),
        trainingDays: JSON.stringify(data.trainingDays),
        startTimes: JSON.stringify(data.startTimes),
        sessionLength: data.sessionLength,
        ratePerSession: data.ratePerSession,
        gym: data.gym,
        isOnboardingDone: true,
        onboardedAt: now,
        updatedAt: now
      })
      .returning([
        'id',
        'email',
        'fullName',
        'isVerified',
        'specialties',
        'trainingDays',
        'startTimes',
        'sessionLength',
        'ratePerSession',
        'currency',
        'gym',
        'isOnboardingDone',
        'onboardedAt',
        'createdAt',
        'updatedAt'
      ]);

    if (!updatedCoach) {
      return res.notFound('Coach not found');
    }

    return res.ok({
      message: 'Coach onboarding saved',
      coach: updatedCoach
    });
  } catch (error) {
    logger.error(`[coachOnboarding] error: ${error.stack}`);
    return res.internalServerError();
  }
};

module.exports = {
  coachRegister,
  coachVerify,
  coachOnboardingMetaData,
  coachOnboarding
};
