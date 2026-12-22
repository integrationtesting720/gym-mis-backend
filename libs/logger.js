const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const morgan = require('morgan');
const config = require('../config');

const httpLogger = winston.createLogger({
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.splat(),
    winston.format.simple()
  ),
  transports: [
    new DailyRotateFile({
      name: 'info-file',
      filename: './logs/http-%DATE%.log',
      level: 'info',
      json: false
    })
  ],
  exitOnError: false
});

const logger = winston.createLogger({
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.splat(),
    winston.format.simple()
  ),
  transports: [
    new DailyRotateFile({
      name: 'info-file',
      filename: './logs/info-%DATE%.log',
      level: 'info',
      json: false,
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    new DailyRotateFile({
      name: 'error-file',
      filename: './logs/error-%DATE%.log',
      level: 'error',
      json: false,
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    }),
    new winston.transports.Console({
      name: 'info',
      json: true
    })
  ],
  exceptionHandlers: [
    new winston.transports.Console(),
    new winston.transports.File({
      name: 'exception-file',
      filename: `./logs/${config.logger.exceptionLogFileName}.log`,
      json: true
    })
  ],
  exitOnError: true
});

const stream = {
  write: message => httpLogger.info(message)
};

morgan.format('full', config.logger.httpLogFormat);

logger.startHttpLogger = () => {
  return morgan('full', {
    stream
  });
};

logger.httpLogger = httpLogger;

module.exports = logger;
