import * as productService from './products.service.js';

export const getAll = (req, res) => {
  const data = productService.getAll(req.query);
  res.status(200).json({ success: true, data });
};

export const getFeatured = (req, res) => {
  const data = productService.getFeatured();
  res.status(200).json({ success: true, data });
};

export const getById = (req, res) => {
  const id = Number(req.params.id);
  const product = productService.getById(id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Producto no encontrado' });
  }
  res.status(200).json({ success: true, data: product });
};

export const create = (req, res) => {
  const { nombre, tipo, precio, genero_destino } = req.body;
  if (!nombre || !tipo || precio === undefined || !genero_destino) {
    return res.status(400).json({ success: false, message: 'Faltan datos obligatorios del producto' });
  }
  if (typeof precio !== 'number' || precio <= 0) {
    return res.status(400).json({ success: false, message: 'El precio debe ser mayor a 0' });
  }
  const created = productService.create(req.body);
  res.status(201).json({ success: true, message: 'Producto registrado correctamente', data: created });
};

export const update = (req, res) => {
  const id = Number(req.params.id);
  const updated = productService.update(id, req.body);
  if (!updated) {
    return res.status(404).json({ success: false, message: 'Producto no encontrado' });
  }
  res.status(200).json({ success: true, message: 'Producto actualizado correctamente', data: updated });
};

export const remove = (req, res) => {
  const id = Number(req.params.id);
  const deleted = productService.remove(id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Producto no encontrado' });
  }
  res.status(200).json({ success: true, message: 'Producto eliminado correctamente' });
};