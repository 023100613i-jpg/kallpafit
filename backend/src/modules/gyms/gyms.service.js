let gyms = [
  {
    id: 1,
    nombre: 'Smart Fit Cusco Centro',
    distrito: 'Wanchaq',
    precio_mensual: 89.90,
    es_low_cost: true,
    promocion: 'Matrícula gratis estudiantes',
    maquinas_exclusivas: ['Hip Thrust guiado', 'Prensa pendular'],
    tiene_app_propia: true,
    calificacion: 4.7
  },
  {
    id: 2,
    nombre: 'Iron Power Gym',
    distrito: 'San Sebastián',
    precio_mensual: 120.00,
    es_low_cost: false,
    promocion: '15% descuento plan trimestral',
    maquinas_exclusivas: ['Hack Squat olímpica'],
    tiene_app_propia: false,
    calificacion: 4.9
  }
];

let nextId = 3;

export const getAll = (query = {}) => {
  let resultado = [...gyms];
  if (query.presupuesto) {
    resultado = resultado.filter(g => g.precio_mensual <= Number(query.presupuesto));
  }
  return resultado;
};

export const getById = (id) => gyms.find(g => g.id === id);

export const create = (data) => {
  const nuevo = {
    id: nextId++,
    es_low_cost: data.precio_mensual <= 100,
    ...data
  };
  gyms.push(nuevo);
  return nuevo;
};

export const update = (id, data) => {
  const index = gyms.findIndex(g => g.id === id);
  if (index === -1) return null;
  gyms[index] = { ...gyms[index], ...data };
  return gyms[index];
};

export const remove = (id) => {
  const index = gyms.findIndex(g => g.id === id);
  if (index === -1) return false;
  gyms.splice(index, 1);
  return true;
};