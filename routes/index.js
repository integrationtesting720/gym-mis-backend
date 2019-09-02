import express from 'express';
const router = express.Router();

import { serve } from '../api/index';

router.get('/', serve);

export default router;