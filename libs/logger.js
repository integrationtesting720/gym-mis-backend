import appRoot from 'app-root-path';
import winston from 'winston';
const { format } = winston;

const {
	combine,
	timestamp,
	label,
	printf,
} = format;

const myFormat = printf(info => {
	return `${info.timestamp} [${process.env.APP_NAME}] ${info.message}`;
});

var options = {
	file: {
		level: 'info',
		filename: `${appRoot}/logs/app.log`,
		handleExceptions: true,
		json: true,
		maxsize: 5242880, // 5MB
		maxFiles: 5,
		colorize: false,
	},
	console: {
		level: 'info',
		handleExceptions: true,
		json: false,
		colorize: true,
	},
};

// instantiate a new Winston Logger with the settings defined above
var logger = winston.createLogger({
	format: combine(
		label({
			label: 'info',
		}),
		timestamp(),
		myFormat
	),
	transports: [
		new winston.transports.File(options.file),
		new winston.transports.Console(options.console),
	],
	exitOnError: false, // do not exit on handled exceptions
});

// create a stream object with a 'write' function that will be used by `morgan`
logger.stream = {
	write: function(message, encoding) {
		// use the 'info' log level so the output will be picked up by both transports (file and console)
		logger.info(message);
	},
};

export default logger;