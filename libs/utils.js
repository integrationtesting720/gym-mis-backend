const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config');

/** Generate a random 6-digit numeric OTP string. */
const generateOtp = () => {
  const length = 6;
  const characters = '0123456789';

  let result = '';

  for (let i = 0; i < length; i += 1) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }

  return result;
};

/** Generate a random hex string, optionally prefixed with account/user IDs. */
const getRandomString = (accountId, userId) => {
  if (accountId && userId) {
    return `a${accountId}u${userId}${crypto.randomBytes(10).toString('hex')}`;
  }
  return crypto.randomBytes(10).toString('hex');
};

const createJWTtokwn = payload => {
  return jwt.sign(payload, config.jwt.secret);
};

const verifyJWTtoken = token => {
  return jwt.verify(token, config.jwt.secret);
};

const getTransaction = db => db.transaction();

module.exports = {
  generateOtp,
  getRandomString,
  createJWTtokwn,
  verifyJWTtoken,
  getTransaction
};
