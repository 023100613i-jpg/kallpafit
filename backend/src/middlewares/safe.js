// Envía los errores async al manejador de errores en vez de apagar el servidor
export default (fn) => (req, res, next) => fn(req, res, next).catch(next);
