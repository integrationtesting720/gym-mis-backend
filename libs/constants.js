module.exports = {
  VERIFICATION_ACTIONS: {
    SET_PASSWORD: 'set_password',
    RESET_PASSWORD: 'reset_password',
    ACCOUNT_SETUP: 'account_setup'
  },
  COACH_ONBOARDING: {
    SPECIALTIES: [
      'Strength',
      'HIIT',
      'Powerlifting',
      'Kettlebell',
      'Mobility',
      'Boxing',
      'Rehab',
      'Nutrition',
      'Endurance',
      'Pre/Postnatal',
      'Yoga',
      'Athletic performance'
    ],
    TRAINING_DAYS: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    START_TIMES: [
      { value: '06:00', label: '6:00 AM' },
      { value: '08:00', label: '8:00 AM' },
      { value: '10:00', label: '10:00 AM' },
      { value: '12:00', label: '12:00 PM' },
      { value: '17:00', label: '5:00 PM' },
      { value: '19:00', label: '7:00 PM' },
      { value: '20:30', label: '8:30 PM' }
    ],
    SESSION_LENGTHS: [30, 45, 60],
    CERT_STATUS: {
      PENDING: 'pending',
      VERIFIED: 'verified'
    }
  }
};
