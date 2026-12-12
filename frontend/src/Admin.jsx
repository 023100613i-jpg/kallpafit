import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Dumbbell, Eye, EyeOff, Flame, ImagePlus, LayoutDashboard, LogOut, Pencil, Plus, Search, ShoppingBag, Store, Trophy, Users, X } from 'lucide-react';
import api from './services/api';
import { videoId } from './MiPlan';

const SECCIONES = {
  producto: { titulo: 'Productos', nuevo: 'Nuevo producto', icon: ShoppingBag },
  tienda: { titulo: 'Tiendas', nuevo: 'Nueva tienda', icon: Store },
  gimnasio: { titulo: 'Gimnasios', nuevo: 'Nuevo gimnasio', icon: Dumbbell },
  rutina: { titulo: 'Rutinas', nuevo: 'Nueva rutina', icon: Flame },
  tutorial: { titulo: 'Guías', nuevo: 'Nueva guía', icon: BookOpen },
  competencia: { titulo: 'Competencias', nuevo: 'Nueva competencia', icon: Trophy },
  usuario: { titulo: 'Usuarios', icon: Users }
};
const ETIQUETAS = {
  nombre: 'Nombre', apellido: 'Apellido', email: 'Correo', titulo: 'Título', tipo: 'Tipo', descripcion: 'Descripción',
  precio: 'Precio (S/)', en_oferta: 'En oferta', precio_oferta: 'Precio de oferta (S/)', imagen_url: 'Foto',
  id_tienda: 'Tienda', id_biotipo: 'Biotipo', id_nivel: 'Nivel', id_nivel_minimo: 'Nivel mínimo', id_rol: 'Rol',
  calorias: 'Calorías', dosis_recomendada: 'Dosis recomendada', genero_destino: 'Dirigido a', direccion: 'Dirección',
  ciudad: 'Ciudad', latitud: 'Latitud (de Google Maps)', longitud: 'Longitud (de Google Maps)', sitio_web: 'Sitio web',
  categoria_precio: 'Categoría de precio', precio_mensual: 'Mensualidad (S/)', horario: 'Horario',
  tiene_app_propia: 'Tiene app propia', dias_semana: 'Días por semana', objetivo: 'Objetivo', contenido: 'Contenido',
  url_video: 'Enlace del video', fecha_evento: 'Fecha del evento', categoria: 'Categoría',
  meses_requeridos: 'Meses requeridos', requisitos: 'Requisitos'
};
const LISTAS = {
  'producto.tipo': ['Suplemento', 'Bebida', 'Indumentaria'],
  'tutorial.tipo': ['Ejercicio', 'Suplemento', 'Progresión', 'Periodización', 'Técnica', 'Nutrición'],
  genero_destino: ['Unisex', 'Femenino', 'Masculino'],
  categoria_precio: ['Low cost', 'Estándar', 'Premium']
};
const campo = 'w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-red-600';
const boton = 'inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold cursor-pointer transition';
const soles = (n) => `S/ ${Number(n).toFixed(2)}`;

// Misma foto por defecto que ve el cliente en la tienda
const foto = (p) => {
  if (p.imagen_url) return p.imagen_url;
  const t = `${p.nombre} ${p.tipo}`.toLowerCase();
  if (/prote|whey/.test(t) && !t.includes('creatina')) return '/img/proteina.png';
  return `/img/${t.includes('creatina') ? 'creatina' : /bebida|isot/.test(t) ? 'bebida' : /ropa|indumentaria/.test(t) ? 'ropa' : 'proteina'}.svg`;
};
const leerImagen = async (file) => {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 700 / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/webp', 0.85);
};

export default function Admin({ onLogout }) {
  const [meta, setMeta] = useState(null);
  const [data, setData] = useState({});
  const [tab, setTab] = useState('resumen');
  const [form, setForm] = useState(null);
  const [q, setQ] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [guardando, setGuardando] = useState(false);
  const fallo = (e) => setError(e.response?.data?.message || e.message);
  const cargar = async (m) => {
    const r = await api.get(`/admin/${m}`);
    setData((d) => ({ ...d, [m]: r.data }));
  };

  useEffect(() => {
    api.get('/admin/meta').then((r) => setMeta(r.data)).catch(fallo);
    Object.keys(SECCIONES).forEach((m) => cargar(m).catch(fallo));
  }, []);

  if (!meta) return <p className="p-10 text-sm font-semibold">{error || 'Cargando panel...'}</p>;

  const nombre = (m, id) => meta.options[m]?.find((o) => o.id === id)?.label || 'Todos';
  const ir = (m) => { setTab(m); setQ(''); setFiltro('todos'); setError(''); setAviso(''); };
  const abrir = (r) => {
    setError('');
    setForm(r ? { ...r, ...(tab === 'rutina' && { contenido: r.contenido.split('|').map((x) => x.trim()).join('\n') }) }
      : { estado: true, genero_destino: 'Unisex' });
  };
  const enviar = async (m, registro) => {
    const id = registro[`id_${m}`];
    await (id ? api.put(`/admin/${m}/${id}`, registro) : api.post(`/admin/${m}`, registro));
    await cargar(m);
    setAviso('Cambios guardados');
    setTimeout(() => setAviso(''), 2500);
  };
  const alternar = (m, r) => enviar(m, { ...r, estado: !r.estado }).catch(fallo);
  const guardar = async (e) => {
    e.preventDefault();
    setError('');
    if (form.en_oferta && !(Number(form.precio_oferta) > 0 && Number(form.precio_oferta) < Number(form.precio)))
      return setError('El precio de oferta debe ser menor que el precio normal.');
    let registro = form;
    if (tab === 'tutorial' && form.url_video) {
      const id = videoId(form.url_video);
      if (id) registro = { ...form, url_video: `https://youtu.be/${id}` };
      else if (!/^https?:/.test(form.url_video) || form.url_video.length > 255)
        return setError('No reconozco ese enlace. En YouTube usa Compartir y luego Copiar enlace.');
    }
    setGuardando(true);
    try {
      await enviar(tab, tab === 'rutina' ? { ...form, contenido: form.contenido.split('\n').filter(Boolean).join(' | ') } : registro);
      setForm(null);
    } catch (err) { fallo(err); } finally { setGuardando(false); }
  };

  const detalle = {
    producto: (r) => [`${r.tipo}, ${nombre('tienda', r.id_tienda)}`, r.en_oferta ? `${soles(r.precio_oferta)} (antes ${soles(r.precio)})` : soles(r.precio)],
    tienda: (r) => [r.direccion, r.ciudad],
    gimnasio: (r) => [r.direccion, `${soles(r.precio_mensual)} al mes`],
    rutina: (r) => [`${nombre('biotipo', r.id_biotipo)}, ${nombre('nivel', r.id_nivel)}, ${r.genero_destino}`, `${r.dias_semana} días`],
    tutorial: (r) => [`${r.tipo}, ${nombre('nivel', r.id_nivel)}`, r.url_video ? 'Con video' : 'Sin video'],
    competencia: (r) => [`${r.ciudad}, ${new Date(r.fecha_evento).toLocaleDateString('es-PE', { timeZone: 'UTC' })}`, `Mínimo ${r.meses_requeridos} meses`],
    usuario: (r) => [r.email, nombre('rol', r.id_rol)]
  };

  const fila = (m, r) => {
    const [sub, valor] = detalle[m](r);
    const Icono = SECCIONES[m].icon;
    return (
      <li key={r[`id_${m}`]} className="flex items-center gap-3 p-3.5 sm:px-5">
        <div className="w-14 h-14 shrink-0 rounded-2xl bg-zinc-100 flex items-center justify-center overflow-hidden">
          {m === 'producto' ? <img src={foto(r)} alt="" className="w-full h-full object-contain" /> : <Icono className="w-5 h-5 text-red-600" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-extrabold truncate">{r.nombre || r.titulo} {r.apellido}</p>
          <p className="text-xs text-zinc-500 truncate">{sub}</p>
          <p className="text-xs font-bold text-zinc-800 sm:hidden">{valor}</p>
        </div>
        <span className="hidden sm:block text-xs font-bold text-right">{valor}</span>
        <span className={`hidden md:block w-20 text-center rounded-full py-1 text-[11px] font-extrabold ${r.estado ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-200 text-zinc-600'}`}>{r.estado ? 'Visible' : 'Oculto'}</span>
        <button title={r.estado ? 'Ocultar' : 'Mostrar'} aria-label={r.estado ? 'Ocultar' : 'Mostrar'} onClick={() => alternar(m, r)} className={`${boton} !px-2.5 border border-zinc-200 hover:border-zinc-950`}>
          {r.estado ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </button>
        {tab !== 'resumen' && <button aria-label="Editar" onClick={() => abrir(r)} className={`${boton} !px-2.5 bg-zinc-950 text-white hover:bg-red-600`}><Pencil className="w-4 h-4" /></button>}
      </li>
    );
  };

  const entrada = ({ name, type, optional }) => {
    const set = (v) => setForm((f) => ({ ...f, [name]: v }));
    const valor = form[name] ?? '';
    const p = { className: campo, required: !optional, value: valor, onChange: (e) => set(e.target.value) };
    const lista = LISTAS[`${tab}.${name}`] || LISTAS[name];
    if (type === 't') return <textarea rows={name === 'contenido' ? 6 : 3} {...p} />;
    if (type[0] === '>') return <select {...p}><option value="">{optional ? 'Todos' : 'Elegir'}</option>{meta.options[type.slice(1)].map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>;
    if (lista) return <select {...p}><option value="">Elegir</option>{[...new Set([...lista, valor].filter(Boolean))].map((o) => <option key={o}>{o}</option>)}</select>;
    if (type === 'd') return <input type="date" {...p} value={String(valor).slice(0, 10)} />;
    return <input type={type === 'n' ? 'number' : 'text'} step="any" {...p} />;
  };

  const sec = SECCIONES[tab];
  const registros = (data[tab] || []).filter((r) =>
    `${r.nombre || r.titulo} ${r.apellido || ''} ${r.email || ''}`.toLowerCase().includes(q.toLowerCase()) &&
    (filtro === 'todos' || r.estado === (filtro === 'visibles')));
  const ocultos = (data.gimnasio || []).filter((g) => !g.estado);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 lg:flex" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <aside className="bg-zinc-950 text-white lg:w-60 lg:h-screen lg:sticky lg:top-0 flex lg:flex-col gap-2 p-4 overflow-x-auto shrink-0">
        <div className="flex items-center gap-2.5 lg:mb-6 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center"><Dumbbell className="w-5 h-5" /></div>
          <span className="font-extrabold text-lg">KALLPA<span className="text-red-500">FIT</span></span>
        </div>
        {[['resumen', { titulo: 'Resumen', icon: LayoutDashboard }], ...Object.entries(SECCIONES)].map(([m, s]) => (
          <button key={m} onClick={() => ir(m)} className={`${boton} !justify-start shrink-0 ${tab === m ? 'bg-red-600' : 'text-zinc-400 hover:bg-white/10 hover:text-white'}`}>
            <s.icon className="w-4 h-4" /> {s.titulo}
          </button>
        ))}
        <button onClick={onLogout} className={`${boton} !justify-start shrink-0 lg:mt-auto text-zinc-400 hover:text-white`}><LogOut className="w-4 h-4" /> Cerrar sesión</button>
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight">{sec?.titulo || 'Resumen'}</h1>
          {sec?.nuevo && <button onClick={() => abrir()} className={`${boton} bg-red-600 text-white hover:bg-red-700`}><Plus className="w-4 h-4" /> {sec.nuevo}</button>}
        </div>
        {error && !form && <p className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-700">{error}</p>}

        {tab === 'resumen' ? (
          <>
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              {Object.entries(SECCIONES).map(([m, s]) => (
                <button key={m} onClick={() => ir(m)} className="text-left bg-white border border-zinc-200 rounded-3xl p-5 hover:border-red-600 cursor-pointer">
                  <s.icon className="w-5 h-5 text-red-600" />
                  <p className="text-3xl font-extrabold mt-3">{data[m]?.length ?? '...'}</p>
                  <p className="text-xs font-bold text-zinc-500">{s.titulo}</p>
                </button>
              ))}
            </div>
            <section className="bg-white border border-zinc-200 rounded-3xl overflow-hidden">
              <h2 className="p-5 pb-3 text-sm font-extrabold">Gimnasios ocultos o por aprobar</h2>
              {ocultos.length ? <ul className="divide-y divide-zinc-100">{ocultos.map((g) => fila('gimnasio', g))}</ul>
                : <p className="px-5 pb-5 text-xs text-zinc-500">No hay sugerencias pendientes.</p>}
            </section>
          </>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              <label className="relative flex-1 min-w-48">
                <Search className="w-4 h-4 absolute left-3.5 top-3 text-zinc-400" />
                <input className={`${campo} !pl-10`} placeholder="Buscar por nombre" value={q} onChange={(e) => setQ(e.target.value)} />
              </label>
              {['todos', 'visibles', 'ocultos'].map((f) => <button key={f} onClick={() => setFiltro(f)} className={`${boton} capitalize ${filtro === f ? 'bg-zinc-950 text-white' : 'bg-white border border-zinc-200'}`}>{f}</button>)}
            </div>
            <ul className="bg-white border border-zinc-200 rounded-3xl divide-y divide-zinc-100 overflow-hidden">
              {registros.map((r) => fila(tab, r))}
              {!registros.length && <li className="p-8 text-center text-sm text-zinc-500">No hay resultados.</li>}
            </ul>
          </>
        )}
      </main>

      {form && sec && (
        <div className="fixed inset-0 z-30 bg-black/60 flex justify-end">
          <form onSubmit={guardar} className="bg-white w-full max-w-lg h-full flex flex-col">
            <div className="bg-zinc-950 text-white p-5 flex justify-between items-center">
              <h2 className="font-extrabold">{form[`id_${tab}`] ? `Editar: ${form.nombre || form.titulo}` : sec.nuevo}</h2>
              <button type="button" aria-label="Cerrar" onClick={() => setForm(null)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 grid sm:grid-cols-2 gap-4 content-start">
              {meta.resources[tab].map((f) => {
                const etiqueta = f.name === 'estado' ? (tab === 'usuario' ? 'Cuenta activa' : 'Visible en la web') : ETIQUETAS[f.name] || f.name;
                const set = (v) => setForm((x) => ({ ...x, [f.name]: v }));
                if (f.name === 'precio_oferta' && !form.en_oferta) return null;
                if (f.type === 'b') return (
                  <label key={f.name} className="sm:col-span-2 flex items-center justify-between rounded-xl bg-zinc-50 border border-zinc-200 p-3 text-xs font-bold cursor-pointer">
                    {etiqueta}<input type="checkbox" className="w-5 h-5 accent-red-600" checked={!!form[f.name]} onChange={(e) => set(e.target.checked)} />
                  </label>
                );
                if (f.type === 'i') return (
                  <div key={f.name} className="sm:col-span-2 space-y-2">
                    <label className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-zinc-300 hover:border-red-600 p-4 cursor-pointer text-xs font-bold">
                      <img src={foto(form)} alt="" className="h-36 object-contain" />
                      <span className="flex items-center gap-1.5"><ImagePlus className="w-4 h-4 text-red-600" /> Elegir foto del producto</span>
                      <input type="file" accept="image/*" className="sr-only" onChange={async (e) => e.target.files[0] && set(await leerImagen(e.target.files[0]))} />
                    </label>
                    {form[f.name] && <button type="button" onClick={() => set('')} className="text-xs font-bold text-red-600 cursor-pointer">Quitar foto</button>}
                  </div>
                );
                return (
                  <label key={f.name} className={`block text-xs font-bold text-zinc-700 space-y-1.5 ${f.type === 't' || ['nombre', 'titulo', 'url_video'].includes(f.name) ? 'sm:col-span-2' : ''}`}>
                    <span>{tab === 'rutina' && f.name === 'contenido' ? 'Entrenamiento (un día por línea)' : etiqueta}</span>
                    {entrada(f)}
                    {f.name === 'url_video' && form.url_video && (videoId(form.url_video)
                      ? <iframe className="w-full aspect-video rounded-xl" src={`https://www.youtube.com/embed/${videoId(form.url_video)}`} title="Vista previa del video" allowFullScreen />
                      : <span className="block text-red-600">No es un video de YouTube, así que no se verá dentro de la página.</span>)}
                  </label>
                );
              })}
            </div>
            <div className="border-t border-zinc-200 p-4 space-y-2">
              {error && <p className="text-xs font-bold text-red-600">{error}</p>}
              <button disabled={guardando} className={`${boton} w-full !py-3 bg-red-600 text-white hover:bg-red-700`}>{guardando ? 'Guardando...' : 'Guardar cambios'}</button>
            </div>
          </form>
        </div>
      )}
      {aviso && <p role="status" className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-2xl bg-zinc-950 text-white px-4 py-3 text-xs font-bold"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> {aviso}</p>}
    </div>
  );
}