const knex = require('knex');

const logger = require('../libs/logger');
const config = require('../config');

const db = knex({
  client: 'postgres',
  connection: {
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.pass,
    database: config.db.name,
    charset: 'utf8',
    debug: false
  },
  pool: {
    min: 0,
    max: 50
  },
  useNullAsDefault: true
});

db.raw('select 1+1 as result')
  .then(() => {
    logger.info('[db] Connected with db');
  })
  .catch(err => {
    logger.error(err);
    process.exit(1);
  });

module.exports = db;
