const dotenv = require('dotenv');

dotenv.config();

module.exports = {
  db: {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    pass: process.env.DB_PASS,
    name: process.env.DB_NAME
  },
  app: {
    name: process.env.APP_NAME,
    port: process.env.PORT,
    sessionSecret: process.env.SESSION_SECRET,
    mode: process.env.APP_MODE || 'development'
  },
  redis: {
    enabled: process.env.REDIS_ENABLED === 'true',
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: Number(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || '',
    db: Number(process.env.REDIS_DB) || 0,
    keyPrefix: process.env.REDIS_KEY_PREFIX || 'gym-mis:'
  },
  jwt: { secret: process.env.JWT_SECRET },
  logger: {
    exceptionLogFileName: 'exception',
    logFileSize: 5242880,
    httpLogFormat:
      ':remote-addr - :remote-user [:date] ":method :url HTTP/:http-version" :status :res[content-length] :response-time ms ":referrer" ":user-agent"'
  }
};
