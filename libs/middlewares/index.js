const { apiResponses } = require('./api_responses');
const { isLoggedIn, isCoachLoggedIn } = require('./auth_checker');

module.exports = { apiResponses, isLoggedIn, isCoachLoggedIn };
