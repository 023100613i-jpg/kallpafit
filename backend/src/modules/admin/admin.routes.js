import { Router } from 'express';
import prisma from '../../config/database.js';
import { auth, admin } from '../../middlewares/auth.js';
import safe from '../../middlewares/safe.js';
const router = Router();
router.use(auth, admin);
// s texto, t texto largo, n número, b sí/no, d fecha, i imagen, >modelo relación (? = opcional)
const R = {
  producto: 'nombre:s tipo:s descripcion:t precio:n en_oferta:b precio_oferta:n? imagen_url:i? id_tienda:>tienda id_biotipo:>biotipo? id_nivel:>nivel? calorias:n? dosis_recomendada:s? genero_destino:s estado:b',
  tienda: 'nombre:s direccion:s ciudad:s latitud:n longitud:n sitio_web:s? estado:b',
  gimnasio: 'nombre:s direccion:s ciudad:s latitud:n longitud:n categoria_precio:s precio_mensual:n horario:s descripcion:t tiene_app_propia:b estado:b',
  rutina: 'nombre:s id_biotipo:>biotipo id_nivel:>nivel dias_semana:n genero_destino:s objetivo:s contenido:t estado:b',
  tutorial: 'titulo:s id_nivel:>nivel tipo:s contenido:t url_video:s? estado:b',
  competencia: 'nombre:s id_nivel_minimo:>nivel descripcion:t ciudad:s fecha_evento:d categoria:s meses_requeridos:n requisitos:t estado:b',
  usuario: 'nombre:s apellido:s email:s id_rol:>rol estado:b'
};
const fields = (m) => R[m].split(' ').map((x) => { const [name, t] = x.split(':'); return { name, type: t.replace('?', ''), optional: t.endsWith('?') }; });
const pk = (m) => `id_${m}`;
const clean = (m, body) => Object.fromEntries(fields(m).map(({ name, type, optional }) => {
  const v = body[name];
  if (type === 'b') return [name, !!v];
  if (v === '' || v == null) { if (optional) return [name, null]; throw new Error(`Falta: ${name}`); }
  return [name, type === 'n' || type[0] === '>' ? Number(v) : type === 'd' ? new Date(v) : String(v)];
}));
router.get('/meta', safe(async (req, res) => {
  const options = {};
  for (const m of ['tienda', 'biotipo', 'nivel', 'rol'])
    options[m] = (await prisma[m].findMany()).map((r) => ({ id: r[pk(m)], label: r.nombre }));
  res.json({ resources: Object.fromEntries(Object.keys(R).map((m) => [m, fields(m)])), options });
}));
router.param('m', (req, res, next, m) => (R[m] ? next() : res.sendStatus(404)));
const run = (fn) => async (req, res) => {
  try { res.json(await fn(req, req.params.m)); }
  catch (e) { console.error(e); res.status(400).json({ message: e.message.split('\n').pop() }); }
};
router.get('/:m', run((req, m) => prisma[m].findMany({ orderBy: { [pk(m)]: 'desc' }, ...(m === 'usuario' && { omit: { password: true } }) })));
router.post('/:m', run(async (req, m) => {
  if (m === 'usuario') throw new Error('Los usuarios se registran desde la web.');
  await prisma[m].create({ data: clean(m, req.body) }); return { ok: true };
}));
router.put('/:m/:id', run(async (req, m) => {
  const id = Number(req.params.id), data = clean(m, req.body);
  if (m === 'usuario' && id === req.user.id_usuario && (!data.estado || data.id_rol !== req.user.id_rol))
    throw new Error('No puedes quitarte tu propio acceso.');
  await prisma[m].update({ where: { [pk(m)]: id }, data }); return { ok: true };
}));
export default router;
