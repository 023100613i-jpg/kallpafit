import crypto from 'crypto';
import safe from './safe.js';
import prisma from '../config/database.js';
const key = () => process.env.JWT_SECRET;
const mac = (p) => crypto.createHmac('sha256', key()).update(p).digest('base64url');
export const sign = (id) => { const p = `${id}.${Date.now() + 7 * 864e5}`; return `${p}.${mac(p)}`; };
export const auth = safe(async (req, res, next) => {
  const [id, exp, sig] = (req.headers.authorization || '').replace('Bearer ', '').split('.');
  const ok = sig && sig === mac(`${id}.${exp}`) && Date.now() < Number(exp);
  const u = ok && await prisma.usuario.findUnique({ where: { id_usuario: Number(id) }, include: { rol: true } });
  if (!u || !u.estado) return res.status(401).json({ message: 'Inicia sesión nuevamente.' });
  req.user = u; next();
});
export const admin = (req, res, next) =>
  req.user.rol.nombre === 'Administrador' ? next() : res.status(403).json({ message: 'Solo administradores.' });
