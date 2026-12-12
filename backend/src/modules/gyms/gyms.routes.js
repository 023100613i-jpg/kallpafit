import { Router } from 'express';
import prisma from '../../config/database.js';
import { auth } from '../../middlewares/auth.js';
import safe from '../../middlewares/safe.js';
const router = Router();
router.get('/', safe(async (req, res) => res.json({ success: true, data: await prisma.gimnasio.findMany({ where: { estado: true } }) })));
// Sugerencia de usuario: queda oculta hasta que el admin la apruebe
router.post('/', auth, safe(async (req, res) => {
  const { nombre, direccion, ciudad, horario, descripcion, precio_mensual, tiene_app_propia } = req.body;
  if (!nombre || !direccion || !ciudad || !horario || !descripcion || !(Number(precio_mensual) > 0))
    return res.status(400).json({ message: 'Completa todos los datos del gimnasio.' });
  const data = await prisma.gimnasio.create({ data: { nombre, direccion, ciudad, horario, descripcion,
    precio_mensual: Number(precio_mensual), tiene_app_propia: !!tiene_app_propia,
    latitud: -13.5226, longitud: -71.9673, categoria_precio: 'Estándar', estado: false } });
  res.status(201).json({ success: true, data });
}));
export default router;
