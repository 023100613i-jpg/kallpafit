import prisma from '../../config/database.js';

// Listar todos los productos activos con su tienda, biotipo y nivel
export const getAll = async () => {
  return await prisma.producto.findMany({
    where: { estado: true },
    include: {
      tienda: true,
      biotipo: true,
      nivel: true
    },
    orderBy: { id_producto: 'desc' }
  });
};

// Listar productos destacados (en oferta o más vendidos)
export const getFeatured = async () => {
  return await prisma.producto.findMany({
    where: {
      estado: true,
      OR: [{ en_oferta: true }, { unidades_vendidas: { gte: 100 } }]
    },
    include: { tienda: true },
    orderBy: { unidades_vendidas: 'desc' }
  });
};

// Consultar un producto por ID
export const getById = async (id) => {
  return await prisma.producto.findFirst({
    where: { id_producto: Number(id), estado: true },
    include: { tienda: true, biotipo: true, nivel: true }
  });
};

// Registrar un producto nuevo en PostgreSQL
export const create = async (data) => {
  return await prisma.producto.create({
    data: {
      id_tienda: Number(data.id_tienda) || 1,
      id_biotipo: data.id_biotipo ? Number(data.id_biotipo) : null,
      id_nivel: data.id_nivel ? Number(data.id_nivel) : null,
      nombre: data.nombre,
      tipo: data.tipo || 'Suplemento',
      descripcion: data.descripcion || 'Suplemento deportivo',
      precio: Number(data.precio),
      en_oferta: Boolean(data.en_oferta),
      precio_oferta: data.precio_oferta ? Number(data.precio_oferta) : null,
      calorias: data.calorias ? Number(data.calorias) : null,
      dosis_recomendada: data.dosis_recomendada || null,
      genero_destino: data.genero_destino || 'Unisex'
    }
  });
};

// Actualizar un producto
export const update = async (id, data) => {
  const existe = await getById(id);
  if (!existe) return null;
  return await prisma.producto.update({
    where: { id_producto: Number(id) },
    data
  });
};

// Borrado lógico de un producto
export const remove = async (id) => {
  const existe = await getById(id);
  if (!existe) return false;
  await prisma.producto.update({
    where: { id_producto: Number(id) },
    data: { estado: false }
  });
  return true;
};