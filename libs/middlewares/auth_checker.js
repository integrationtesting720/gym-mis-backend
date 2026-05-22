const jwt = require('jsonwebtoken');

const db = require('../../db');
const config = require('../../config');

const isLoggedIn = async (req, res, next) => {
  try {
    if (!req.headers.authorization) {
      return res.unauthorized('Authentication required');
    }
    const token = req.headers.authorization.replace(/Bearer /, '');

    const decoded = jwt.verify(token, config.jwt.secret);

    req.user = {
      id: decoded.id,
      accountId: decoded.accountId,
      token: req.headers.authorization,
      status: decoded.status,
      activePlan: decoded.activePlan,
      plans: decoded.plans,
      quantity: decoded.quantity || 5,
      endAt: decoded.endAt
    };

    const [userTokens] = await db('user_tokens')
      .select('token')
      .where({ token })
      .limit(1);

    const [universalToken] = await db('users')
      .select('token')
      .where({ id: decoded.id, token })
      .limit(1);

    if (!userTokens && !universalToken) {
      return res.forbidden({ logout: true, message: 'Token expired!' });
    }

    next();
  } catch {
    return res.unauthorized('Authentication required');
  }
};

module.exports = { isLoggedIn };
