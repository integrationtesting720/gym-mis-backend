const { formidable } = require('formidable');

const logger = require('../logger');

const parseForm = async req => {
  const form = formidable({});
  const [fields, files] = await form.parse(req);

  const flatFields = {};
  for (const [key, value] of Object.entries(fields)) {
    flatFields[key] = value.length === 1 ? value[0] : value;
  }

  const flatFiles = Object.values(files).flat();

  return { body: flatFields, files: flatFiles };
};

const makeForm = async (req, res, next) => {
  try {
    if (
      req.headers['content-type'] &&
      req.headers['content-type'].includes('form-data')
    ) {
      const { files, body } = await parseForm(req);

      req.body = body;
      req.files = files;
    }

    next();
  } catch (error) {
    logger.error(`[makeForm] error: ${error.stack}`);
    return res.internalServerError(error.message);
  }
};

module.exports = { makeForm };
