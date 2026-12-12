import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import pkg from '@prisma/client';
import bcrypt from 'bcryptjs';

const { PrismaClient } = pkg;

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Iniciando carga de datos reales de KALLPAFIT Perú...');

  // 1. Roles
  const rolAdmin = await prisma.rol.upsert({
    where: { nombre: 'Administrador' },
    update: {},
    create: { nombre: 'Administrador' }
  });

  const rolCliente = await prisma.rol.upsert({
    where: { nombre: 'Cliente' },
    update: {},
    create: { nombre: 'Cliente' }
  });

  // 2. Biotipos
  const ectomorfo = await prisma.biotipo.upsert({
    where: { nombre: 'Ectomorfo' },
    update: {},
    create: {
      nombre: 'Ectomorfo',
      descripcion: 'Complexión delgada, extremidades largas y metabolismo rápido.',
      caracteristicas: 'Dificultad para ganar peso; bajo porcentaje de grasa corporal; hombros estrechos.',
      imagen_url: 'ectomorfo'
    }
  });

  const mesomorfo = await prisma.biotipo.upsert({
    where: { nombre: 'Mesomorfo' },
    update: {},
    create: {
      nombre: 'Mesomorfo',
      descripcion: 'Estructura atlética natural y facilidad para ganar masa muscular.',
      caracteristicas: 'Responde rápido al entrenamiento de fuerza; metabolismo equilibrado.',
      imagen_url: 'mesomorfo'
    }
  });

  const endomorfo = await prisma.biotipo.upsert({
    where: { nombre: 'Endomorfo' },
    update: {},
    create: {
      nombre: 'Endomorfo',
      descripcion: 'Contextura robusta con mayor tendencia a acumular reservas energéticas.',
      caracteristicas: 'Gana fuerza con facilidad; requiere control calórico y cardio progresivo.',
      imagen_url: 'endomorfo'
    }
  });

  // 3. Niveles (0, 5 y 12 meses)
  const principiante = await prisma.nivel.upsert({
    where: { nombre: 'Principiante' },
    update: {},
    create: {
      nombre: 'Principiante',
      meses_minimos: 0,
      descripcion: 'De 0 a 4 meses. Enfoque en aprendizaje técnico y adaptación.'
    }
  });

  const intermedio = await prisma.nivel.upsert({
    where: { nombre: 'Intermedio' },
    update: {},
    create: {
      nombre: 'Intermedio',
      meses_minimos: 5,
      descripcion: 'De 5 a 11 meses. Sobrecarga progresiva y aptitud para competencias.'
    }
  });

  const avanzado = await prisma.nivel.upsert({
    where: { nombre: 'Avanzado' },
    update: {},
    create: {
      nombre: 'Avanzado',
      meses_minimos: 12,
      descripcion: '12 meses o más. Periodización avanzada y competición.'
    }
  });

  // 4. Usuarios de prueba (clave: 123456)
  const passwordHash = await bcrypt.hash('123456', 10);

  await prisma.usuario.upsert({
    where: { email: 'admin@fitness.pe' },
    update: {},
    create: {
      nombre: 'Admin',
      apellido: 'Sistema',
      email: 'admin@fitness.pe',
      password: passwordHash,
      id_rol: rolAdmin.id_rol
    }
  });

  const cliente = await prisma.usuario.upsert({
    where: { email: 'estudiante@uandina.edu.pe' },
    update: {},
    create: {
      nombre: 'Astrit',
      apellido: 'Luza',
      email: 'estudiante@uandina.edu.pe',
      password: passwordHash,
      id_rol: rolCliente.id_rol
    }
  });

  // 5. Perfil Fitness de ejemplo
  await prisma.perfilFitness.upsert({
    where: { id_usuario: cliente.id_usuario },
    update: {},
    create: {
      id_usuario: cliente.id_usuario,
      genero: 'Femenino',
      edad: 20,
      ocupacion: 'Estudiante',
      presupuesto_mensual: 120.0,
      disponibilidad: 'Tarde',
      estatura_cm: 160.0,
      peso_kg: 60.0,
      zona_muscular: 'Glúteos y piernas',
      meses_progreso: 5,
      id_biotipo: ectomorfo.id_biotipo,
      id_nivel: intermedio.id_nivel,
      imc: 23.44
    }
  });

  // 6. Gimnasios reales en Cusco / Perú
  await prisma.gimnasio.deleteMany();
  await prisma.gimnasio.createMany({
    data: [
      {
        nombre: 'Titan Gym Wanchaq',
        direccion: 'Av. de la Cultura 1104, Wanchaq',
        ciudad: 'Cusco',
        latitud: -13.5245,
        longitud: -71.9642,
        categoria_precio: 'Low cost',
        precio_mensual: 75.0,
        horario: 'Lunes a Sábado 6:00 - 22:00',
        tiene_app_propia: false,
        calificacion_promedio: 4.6,
        descripcion: 'Sala completa de musculación, discos olímpicos y racks para fuerza.'
      },
      {
        nombre: 'Smart Fit Real Plaza Cusco',
        direccion: 'Av. de la Cultura, CC. Real Plaza, Cusco',
        ciudad: 'Cusco',
        latitud: -13.5236,
        longitud: -71.9538,
        categoria_precio: 'Low cost',
        precio_mensual: 89.9,
        horario: 'Lunes a Viernes 6:00 - 23:00',
        tiene_app_propia: true,
        calificacion_promedio: 4.8,
        descripcion: 'Gimnasio con promoción estudiantil, máquinas modernas y app móvil.'
      },
      {
        nombre: 'Cusco Power & Fitness Club',
        direccion: 'Urb. Magisterio Primera Etapa, Cusco',
        ciudad: 'Cusco',
        latitud: -13.5231,
        longitud: -71.9515,
        categoria_precio: 'Estándar',
        precio_mensual: 95.0,
        horario: 'Lunes a Domingo 5:30 - 22:30',
        tiene_app_propia: true,
        calificacion_promedio: 4.8,
        descripcion: 'Entrenamiento funcional, zona de glúteos y asesoría personalizada.'
      },
      {
        nombre: 'Iron Power Gym Cusco',
        direccion: 'Av. La Cultura 1220, Cusco',
        ciudad: 'Cusco',
        latitud: -13.52264,
        longitud: -71.967339,
        categoria_precio: 'Estándar',
        precio_mensual: 120.0,
        horario: 'Lunes a Sábado 5:30 - 22:30',
        tiene_app_propia: false,
        calificacion_promedio: 4.9,
        descripcion: 'Centro especializado en fuerza con Hack Squat olímpica y jaulas calibradas.'
      }
    ]
  });

  // 7. Tiendas reales de suplementación en Cusco
  await prisma.producto.deleteMany();
  await prisma.tienda.deleteMany();

  const nutripoint = await prisma.tienda.create({
    data: {
      nombre: 'NutriPoint Cusco — Real Plaza',
      direccion: 'CC. Real Plaza Cusco, Tienda 121 - Nivel 1',
      ciudad: 'Cusco',
      latitud: -13.5236,
      longitud: -71.9538,
      calificacion_promedio: 4.9
    }
  });

  const tmx = await prisma.tienda.create({
    data: {
      nombre: 'TMX Suplementos — Real Plaza Cusco',
      direccion: 'CC. Real Plaza Cusco, Av. de la Cultura',
      ciudad: 'Cusco',
      latitud: -13.5235,
      longitud: -71.9535,
      calificacion_promedio: 4.8
    }
  });

  const mundoVerde = await prisma.tienda.create({
    data: {
      nombre: 'Mundo Verde Nutrición Cusco',
      direccion: 'Wanchaq / Centro Histórico, Cusco',
      ciudad: 'Cusco',
      latitud: -13.5201,
      longitud: -71.9742,
      calificacion_promedio: 4.8
    }
  });

  // 8. Productos reales (el frontend asigna automáticamente la foto real según nombre y tipo)
  await prisma.producto.createMany({
    data: [
      {
        id_tienda: nutripoint.id_tienda,
        id_biotipo: ectomorfo.id_biotipo,
        id_nivel: principiante.id_nivel,
        nombre: 'Proteína Whey Concentrate 2lb',
        tipo: 'Suplemento',
        descripcion: 'Proteína de suero de rápida absorción para ganar masa muscular limpia y recuperar fibras.',
        precio: 145.0,
        en_oferta: true,
        precio_oferta: 119.0,
        calorias: 120,
        dosis_recomendada: '1 scoop (30g) en 250ml de agua después de entrenar.',
        genero_destino: 'Unisex',
        unidades_vendidas: 150
      },
      {
        id_tienda: tmx.id_tienda,
        id_biotipo: mesomorfo.id_biotipo,
        id_nivel: intermedio.id_nivel,
        nombre: 'Creatina Monohidratada 300g',
        tipo: 'Suplemento',
        descripcion: 'Creatina pura micronizada para aumentar fuerza máxima, explosividad y rendimiento.',
        precio: 95.0,
        en_oferta: true,
        precio_oferta: 82.0,
        calorias: 0,
        dosis_recomendada: '5g diarios disueltos en agua o jugo.',
        genero_destino: 'Unisex',
        unidades_vendidas: 190
      },
      {
        id_tienda: mundoVerde.id_tienda,
        id_biotipo: endomorfo.id_biotipo,
        id_nivel: principiante.id_nivel,
        nombre: 'Bebida Isotónica Electrolitos + Energía',
        tipo: 'Bebida',
        descripcion: 'Reposición de sodio, potasio y carbohidratos ligeros para entrenar en altura (Cusco).',
        precio: 8.5,
        en_oferta: false,
        calorias: 80,
        dosis_recomendada: '500ml durante el entrenamiento.',
        genero_destino: 'Unisex',
        unidades_vendidas: 220
      },
      {
        id_tienda: nutripoint.id_tienda,
        id_biotipo: ectomorfo.id_biotipo,
        id_nivel: principiante.id_nivel,
        nombre: 'Set Seamless Deportivo (Leggings + Top)',
        tipo: 'Indumentaria',
        descripcion: 'Ropa deportiva cómoda y transpirable ideal para entrenamiento de fuerza.',
        precio: 95.0,
        en_oferta: true,
        precio_oferta: 79.0,
        genero_destino: 'Femenino',
        unidades_vendidas: 110
      }
    ]
  });

  // 9. Rutinas para todos los biotipos y niveles
  await prisma.rutina.deleteMany();
  const combinaciones = [
    { bio: ectomorfo, niv: principiante, dias: 3, tit: 'Rutina 3 días Principiante (Glúteos y Cuerpo Completo)' },
    { bio: ectomorfo, niv: intermedio, dias: 4, tit: 'Rutina 4 días Intermedio Torso/Pierna (Ectomorfo)' },
    { bio: ectomorfo, niv: avanzado, dias: 5, tit: 'Rutina 5 días Volumen Controlado & Potencia (Ectomorfo)' },
    { bio: mesomorfo, niv: principiante, dias: 3, tit: 'Acondicionamiento Atlético Base (Mesomorfo)' },
    { bio: mesomorfo, niv: intermedio, dias: 4, tit: 'Fuerza Atlética & Definición (Mesomorfo)' },
    { bio: mesomorfo, niv: avanzado, dias: 5, tit: 'Alto Rendimiento & Simetría (Mesomorfo)' },
    { bio: endomorfo, niv: principiante, dias: 4, tit: 'Activación Metabólica & Fuerza (Endomorfo)' },
    { bio: endomorfo, niv: intermedio, dias: 5, tit: 'Recomposición Corporal & Potencia (Endomorfo)' },
    { bio: endomorfo, niv: avanzado, dias: 5, tit: 'Definición Avanzada & Fuerza Máxima (Endomorfo)' }
  ];

  await prisma.rutina.createMany({
    data: combinaciones.map((c) => ({
      id_biotipo: c.bio.id_biotipo,
      id_nivel: c.niv.id_nivel,
      nombre: c.tit,
      dias_semana: c.dias,
      genero_destino: 'Unisex',
      objetivo: 'Ganar masa muscular limpia y fuerza',
      contenido:
        'Día 1: Sentadilla Goblet/Libre 4x8, Hip Thrust pesado 4x10, Remo sentado 3x12 | Día 2: Prensa 45° 3x12, Peso muerto rumano 3x10, Press militar 3x12 | Día 3: Zancadas búlgaras 3x10, Patada de glúteo en polea 3x15, Jalón al pecho 3x12'
    }))
  });

  // 10. Tutoriales por nivel
  await prisma.tutorial.deleteMany();
  await prisma.tutorial.createMany({
    data: [
      {
        id_nivel: principiante.id_nivel,
        titulo: '¿Cómo tomar tu proteína por primera vez?',
        tipo: 'Suplemento',
        contenido:
          '1. Mezcla 1 scoop raso (30g) en 250ml de agua fría. 2. Agita 20 segundos en shaker. 3. Tómalo dentro de los 30 minutos posteriores a tu rutina.'
      },
      {
        id_nivel: principiante.id_nivel,
        titulo: 'Técnica correcta de Hip Thrust para evitar dolor lumbar',
        tipo: 'Ejercicio',
        contenido:
          '1. Apoya el borde inferior de las escápulas en el banco. 2. Mantén la barbilla pegada al pecho. 3. Empuja con los talones y contrae glúteos arriba 1 segundo.'
      },
      {
        id_nivel: intermedio.id_nivel,
        titulo: 'Sobrecarga progresiva y descanso en altura (Cusco)',
        tipo: 'Progresión',
        contenido:
          'Registra tus cargas semanales, duerme 7-8 horas e hidrátate con al menos 2.5 L de agua diarios a más de 3,300 m s. n. m.'
      },
      {
        id_nivel: avanzado.id_nivel,
        titulo: 'Semana de descarga cada 6-8 semanas',
        tipo: 'Periodización',
        contenido:
          'Reduce el volumen al 60% durante una semana para disipar fatiga del sistema nervioso y seguir progresando.'
      }
    ]
  });

  // 11. Competencias locales en Perú
  await prisma.competencia.deleteMany();
  await prisma.competencia.createMany({
    data: [
      {
        id_nivel_minimo: intermedio.id_nivel,
        nombre: 'Torneo Local de Hip Thrust Cusco 2026',
        descripcion: 'Competencia de fuerza máxima a 1RM en Hip Thrust.',
        ciudad: 'Cusco',
        fecha_evento: new Date('2026-12-20'),
        categoria: 'Femenino / Masculino Open',
        meses_requeridos: 5,
        requisitos: 'Mínimo 5 meses de entrenamiento continuo y certificado médico básico.'
      },
      {
        id_nivel_minimo: intermedio.id_nivel,
        nombre: 'Copa Intergimnasios Wanchaq — Fuerza & Resistencia',
        descripcion: 'Circuito cronometrado de sentadilla, remo y peso muerto.',
        ciudad: 'Cusco',
        fecha_evento: new Date('2026-12-28'),
        categoria: 'General Intermedio',
        meses_requeridos: 5,
        requisitos: 'Constancia verificada de 5 meses en plataforma.'
      }
    ]
  });

  console.log('¡Base de datos poblada con éxito!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });