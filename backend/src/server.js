import app from './app.js';
import bcrypt from 'bcryptjs';
import prisma from './config/database.js';

const { JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, PORT = 3000 } = process.env;
if (!JWT_SECRET) throw new Error('Falta JWT_SECRET');

// Crea o actualiza el administrador con la clave definida en las variables de entorno
if (ADMIN_EMAIL && ADMIN_PASSWORD) {
  const rol = await prisma.rol.upsert({ where: { nombre: 'Administrador' }, update: {}, create: { nombre: 'Administrador' } });
  const data = { password: await bcrypt.hash(ADMIN_PASSWORD, 10), id_rol: rol.id_rol, estado: true };
  await prisma.usuario.upsert({ where: { email: ADMIN_EMAIL }, update: data,
    create: { ...data, email: ADMIN_EMAIL, nombre: 'Admin', apellido: 'Sistema' } });
}
app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));
