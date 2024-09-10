const express = require('express');
const { serve } = require('../api/index');

const router = express.Router();

router.get('/', serve);

module.exports = router;
