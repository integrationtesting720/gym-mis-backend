const http = require('http');

const app = require('./app');
const logger = require('./libs/logger');

const config = require('./config');

// Create HTTP server.

const server = http.createServer(app);

const normalizePort = val => {
  const _port = parseInt(val, 10);

  if (Number.isNaN(_port)) {
    // named pipe
    return val;
  }

  if (_port >= 0) {
    // port number
    return _port;
  }

  return false;
};

const port = normalizePort(config.app.port);

app.set('port', port);

// Event listener for HTTP server "error" event.

const onError = error => {
  if (error.syscall !== 'listen') {
    throw error;
  }

  const bind = typeof port === 'string' ? `Pipe ${port}` : `Port ${port}`;

  // handle specific listen errors with friendly messages
  switch (error.code) {
    case 'EACCES':
      console.error(`${bind} requires elevated privileges`);
      break;
    case 'EADDRINUSE':
      console.error(`${bind} is already in use`);
      break;
    default:
      throw error;
  }
};

// Event listener for HTTP server "listening" event.

const onListening = () => {
  const addr = server.address();
  const bind = typeof addr === 'string' ? `pipe ${addr}` : `port ${addr.port}`;
  logger.info(`[server] Listening on ${bind}`);
};

// Listen on provided port, on all network interfaces.

server.on('error', onError);

server.on('listening', onListening);

server.listen(port);
