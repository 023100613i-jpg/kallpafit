import * as gymService from './gyms.service.js';

export const getAll = (req, res) => {
  const data = gymService.getAll(req.query);
  res.status(200).json({ success: true, data });
};

export const getById = (req, res) => {
  const id = Number(req.params.id);
  const gym = gymService.getById(id);
  if (!gym) {
    return res.status(404).json({ success: false, message: 'Gimnasio no encontrado' });
  }
  res.status(200).json({ success: true, data: gym });
};

export const create = (req, res) => {
  const { nombre, distrito, precio_mensual } = req.body;
  if (!nombre || !distrito || precio_mensual === undefined) {
    return res.status(400).json({ success: false, message: 'Faltan datos obligatorios' });
  }
  if (typeof precio_mensual !== 'number' || precio_mensual <= 0) {
    return res.status(400).json({ success: false, message: 'El precio debe ser mayor a 0' });
  }
  const creado = gymService.create(req.body);
  res.status(201).json({ success: true, message: 'Gimnasio registrado', data: creado });
};

export const update = (req, res) => {
  const id = Number(req.params.id);
  const actualizado = gymService.update(id, req.body);
  if (!actualizado) {
    return res.status(404).json({ success: false, message: 'Gimnasio no encontrado' });
  }
  res.status(200).json({ success: true, message: 'Gimnasio actualizado', data: actualizado });
};

export const remove = (req, res) => {
  const id = Number(req.params.id);
  const eliminado = gymService.remove(id);
  if (!eliminado) {
    return res.status(404).json({ success: false, message: 'Gimnasio no encontrado' });
  }
  res.status(200).json({ success: true, message: 'Gimnasio eliminado correctamente' });
};