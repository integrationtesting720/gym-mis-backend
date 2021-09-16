import express from 'express';

import { serve } from '../api/index';

const router = express.Router();

router.get('/', serve);

export default router;
