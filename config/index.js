import dotenv from 'dotenv';

dotenv.config();

export default {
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
  jwt: { secret: process.env.JWT_SECRET }
};
