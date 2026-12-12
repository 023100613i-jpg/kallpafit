import { Router } from 'express';
import * as s from './products.service.js';
import safe from '../../middlewares/safe.js';
const router = Router();
router.get('/', safe(async (req, res) => res.json({ success: true, data: await s.getAll() })));
router.get('/featured', safe(async (req, res) => res.json({ success: true, data: await s.getFeatured() })));
router.get('/:id', safe(async (req, res) => res.json({ success: true, data: await s.getById(req.params.id) })));
export default router;
