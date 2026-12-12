import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes.js';
import gymsRoutes from '../modules/gyms/gyms.routes.js';
import productsRoutes from '../modules/products/products.routes.js';
import recommendationsRoutes from '../modules/recommendations/recommendations.routes.js';

import adminRoutes from '../modules/admin/admin.routes.js';

const router = Router();
router.use('/admin', adminRoutes);

router.use('/auth', authRoutes);
router.use('/gyms', gymsRoutes);
router.use('/products', productsRoutes);
router.use('/recommendations', recommendationsRoutes);

export default router;