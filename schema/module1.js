const joi = require('joi');

const schema1 = joi.object({
  key: joi.string()
});

module.exports = { schema1 };
