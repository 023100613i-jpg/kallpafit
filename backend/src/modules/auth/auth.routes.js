import { sign } from '../../middlewares/auth.js';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../../config/database.js';

const router = Router();

// POST /api/auth/register (Crea usuario + perfil fitness real en PostgreSQL)
router.post('/register', async (req, res) => {
  try {
    const {
      nombre,
      apellido,
      email,
      password,
      genero,
      edad,
      ocupacion,
      presupuesto_mensual,
      disponibilidad,
      estatura_cm,
      peso_kg,
      zona_muscular,
      meses_progreso,
      biotipoNombre
    } = req.body;

    if (!nombre || !apellido || !email || !password) {
      return res.status(400).json({ success: false, message: 'Completa todos los datos de cuenta.' });
    }

    const existe = await prisma.usuario.findUnique({ where: { email } });
    if (existe) {
      return res.status(400).json({ success: false, message: 'Ese correo ya está registrado.' });
    }

   const rolCliente = await prisma.rol.upsert({
      where: { nombre: 'Cliente' },
      update: {},
      create: { nombre: 'Cliente' }
    });

    const nombreBiotipo = biotipoNombre || 'Ectomorfo';
    let biotipo = await prisma.biotipo.findUnique({
      where: { nombre: nombreBiotipo }
    });
    if (!biotipo) {
      biotipo = await prisma.biotipo.create({
        data: {
          nombre: nombreBiotipo,
          descripcion: `Biotipo ${nombreBiotipo}`,
          caracteristicas: `Características generales de biotipo ${nombreBiotipo}`
        }
      });
    }

    const meses = Number(meses_progreso) || 0;
    let nivelNombre = 'Principiante';
    if (meses >= 12) nivelNombre = 'Avanzado';
    else if (meses >= 5) nivelNombre = 'Intermedio';

    let nivel = await prisma.nivel.findUnique({
      where: { nombre: nivelNombre }
    });
    if (!nivel) {
      nivel = await prisma.nivel.create({
        data: {
          nombre: nivelNombre,
          descripcion: `Nivel ${nivelNombre}`
        }
      });
    }

    const estaturaNum = Number(estatura_cm) || 170;
    const pesoNum = Number(peso_kg) || 65;
    const estaturaM = estaturaNum / 100;
    const imc = Number((pesoNum / (estaturaM * estaturaM)).toFixed(2));
    const passwordHash = await bcrypt.hash(password, 10);

    const nuevoUsuario = await prisma.usuario.create({
      data: {
        nombre,
        apellido,
        email,
        password: passwordHash,
        id_rol: rolCliente.id_rol,
        perfil: {
          create: {
            genero: genero || 'Femenino',
            edad: Number(edad) || 20,
            ocupacion: ocupacion || 'Estudiante',
            presupuesto_mensual: Number(presupuesto_mensual) || 100,
            disponibilidad: disponibilidad || 'Tarde',
            estatura_cm: estaturaNum,
            peso_kg: pesoNum,
            zona_muscular: zona_muscular || 'Cuerpo completo',
            meses_progreso: meses,
            id_biotipo: biotipo.id_biotipo,
            id_nivel: nivel.id_nivel,
            imc
          }
        }
      },
      include: { rol: true, perfil: true }
    });

    res.status(201).json({
      success: true,
      message: 'Cuenta creada con éxito',
      user: {
        id_usuario: nuevoUsuario.id_usuario,
        nombre: nuevoUsuario.nombre,
        apellido: nuevoUsuario.apellido,
        email: nuevoUsuario.email,
        rol: nuevoUsuario.rol.nombre,
        token: sign(nuevoUsuario.id_usuario)
      }
    });
  } catch (error) {
    console.error('Error en /register:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const usuario = await prisma.usuario.findUnique({
      where: { email },
      include: { rol: true }
    });

    if (!usuario || !usuario.estado) {
      return res.status(401).json({ success: false, message: 'Correo o contraseña incorrectos.' });
    }

    const valida = await bcrypt.compare(password, usuario.password);
    if (!valida) {
      return res.status(401).json({ success: false, message: 'Correo o contraseña incorrectos.' });
    }

    res.json({
      success: true,
      user: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        rol: usuario.rol.nombre,
        token: sign(usuario.id_usuario)
      }
    });
  } catch (error) {
    console.error('Error en /login:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;