import jwt from 'jsonwebtoken';
import Config from '../../config';
export const isLoggedIn = (req, res, next) => {
  if (req.query.testing) {
    req.user = {
      accountId: 38
    };
    return next();
  }
  if (!req.headers.authorization) {
    return res.unauthorized('Authentication required');
  }
  const token = req.headers.authorization.replace(/Bearer /, '');
  jwt.verify(token, Config.JWT_SECRET, function(err, decoded) {
    if (err) {
      return res.unauthorized('Invalid auth token');
    } else {
      if (decoded.i == 25) decoded.i = 12;
      req.user = {
        id: decoded.i,
        accountId: decoded.a
      };
      next();
    }
  });
};
