import { Router } from 'express';
import prisma from '../../config/database.js';

import { auth } from '../../middlewares/auth.js';

const router = Router();
router.use(auth);

const obtenerRecomendaciones = async (req, res) => {
  try {
    const userId = req.user.id_usuario;

    const perfil = userId
      ? await prisma.perfilFitness.findUnique({
          where: { id_usuario: userId },
          include: { biotipo: true, nivel: true, usuario: { select: { nombre: true, apellido: true } } }
        })
      : await prisma.perfilFitness.findFirst({
          include: { biotipo: true, nivel: true, usuario: { select: { nombre: true, apellido: true } } }
        });

    if (!perfil) {
      return res.status(404).json({ success: false, message: 'Perfil no encontrado' });
    }

    const estaturaM = Number(perfil.estatura_cm) / 100;
    const imc = (Number(perfil.peso_kg) / (estaturaM * estaturaM)).toFixed(2);
    const pesoIdealMin = (18.5 * estaturaM * estaturaM).toFixed(1);
    const pesoIdealMax = (24.9 * estaturaM * estaturaM).toFixed(1);

    const gimnasios = await prisma.gimnasio.findMany({
      where: {
        estado: true,
        precio_mensual: { lte: perfil.presupuesto_mensual }
      },
      orderBy: { calificacion_promedio: 'desc' }
    });

    const rutinas = await prisma.rutina.findMany({
      where: {
        estado: true,
        id_biotipo: perfil.id_biotipo,
        id_nivel: perfil.id_nivel,
        OR: [{ genero_destino: perfil.genero }, { genero_destino: 'Unisex' }]
      }
    });

    const productos = await prisma.producto.findMany({
      where: {
        estado: true,
        OR: [{ genero_destino: perfil.genero }, { genero_destino: 'Unisex' }]
      },
      include: { tienda: true }
    });

    const tutoriales = await prisma.tutorial.findMany({
      where: { estado: true, id_nivel: perfil.id_nivel }
    });

    const competenciasRaw = await prisma.competencia.findMany({
      where: { estado: true },
      include: { nivel_minimo: true }
    });

    const competencias = competenciasRaw.map((c) => {
      const esApto =
        perfil.meses_progreso >= c.meses_requeridos ||
        perfil.nivel.meses_minimos >= c.nivel_minimo.meses_minimos;
      return {
        ...c,
        esApto,
        mensajeEstado: esApto
          ? '¡Estás apto/a para participar!'
          : `Requisito: ${c.meses_requeridos} meses de progreso (Aún en preparación)`
      };
    });

    res.json({
      success: true,
      perfil: {
        ...perfil,
        imc,
        rangoPesoIdeal: `${pesoIdealMin} kg -${pesoIdealMax} kg`
      },
      gimnasios,
      rutinas,
      productos,
      tutoriales,
      competencias
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Soporta ambos formatos: /api/recommendations/3 y /api/recommendations?userId=3
router.get('/', obtenerRecomendaciones);
router.get('/:userId', obtenerRecomendaciones);

// PATCH /api/recommendations/evolucionar
router.patch('/evolucionar', async (req, res) => {
  try {
    const {
      nivelNombre,
      meses_progreso,
      biotipoNombre,
      peso_kg,
      estatura_cm,
      presupuesto_mensual,
      zona_muscular,
      ocupacion
    } = req.body;

    const perfil = await prisma.perfilFitness.findUnique({ where: { id_usuario: req.user.id_usuario } });

    const dataUpdate = {};
    if (meses_progreso !== undefined) dataUpdate.meses_progreso = Number(meses_progreso);
    if (peso_kg !== undefined) dataUpdate.peso_kg = Number(peso_kg);
    if (estatura_cm !== undefined) dataUpdate.estatura_cm = Number(estatura_cm);
    if (presupuesto_mensual !== undefined) dataUpdate.presupuesto_mensual = Number(presupuesto_mensual);
    if (zona_muscular !== undefined) dataUpdate.zona_muscular = zona_muscular;
    if (ocupacion !== undefined) dataUpdate.ocupacion = ocupacion;

    const nuevoPeso = peso_kg !== undefined ? Number(peso_kg) : Number(perfil.peso_kg);
    const nuevaEst = estatura_cm !== undefined ? Number(estatura_cm) : Number(perfil.estatura_cm);
    const estM = nuevaEst / 100;
    dataUpdate.imc = Number((nuevoPeso / (estM * estM)).toFixed(2));

    if (nivelNombre) {
      const nivel = await prisma.nivel.findUnique({ where: { nombre: nivelNombre } });
      if (nivel) dataUpdate.id_nivel = nivel.id_nivel;
    }

    if (biotipoNombre) {
      const biotipo = await prisma.biotipo.findUnique({ where: { nombre: biotipoNombre } });
      if (biotipo) dataUpdate.id_biotipo = biotipo.id_biotipo;
    }

    await prisma.perfilFitness.update({
      where: { id_perfil: perfil.id_perfil },
      data: dataUpdate
    });

    res.json({ success: true, message: 'Perfil actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;