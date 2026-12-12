import { BookOpen, UserCheck } from 'lucide-react';

// Orientación general según el perfil; no reemplaza a un médico ni a un nutricionista
function consejosPerfil(p) {
  const edad = Number(p.edad), imc = Number(p.imc), plata = Number(p.presupuesto_mensual), meses = Number(p.meses_progreso);
  const job = (p.ocupacion || '').toLowerCase();
  return [
    [`Edad: ${edad} años`, edad < 18 ? 'Entrena con supervisión, prioriza la técnica y no tomes suplementos sin indicación médica.'
      : edad >= 40 ? 'Calienta al menos 10 minutos, progresa con calma y hazte un chequeo médico periódico.'
      : 'Buena etapa para progresar en fuerza. Duerme lo suficiente para recuperarte.'],
    [`${p.peso_kg} kg, ${p.estatura_cm} cm (IMC ${p.imc})`, imc < 18.5 ? 'Estás bajo el rango: acompaña la fuerza con más comidas completas y consulta a un nutricionista.'
      : imc < 25 ? 'Estás en rango saludable. Enfócate en mejorar tu fuerza y composición corporal.'
      : 'Combina fuerza con cardio de bajo impacto. El IMC no distingue músculo de grasa; un profesional puede evaluarte mejor.'],
    [`Entrenando ${meses} meses`, meses < 5 ? 'Aprende bien cada movimiento antes de subir peso.'
      : meses < 12 ? 'Anota tus cargas y súbelas poco a poco.' : 'Programa una semana de descarga cada 6 a 8 semanas.'],
    [`Biotipo ${p.biotipo.nombre}`, { Ectomorfo: 'Come lo suficiente y no abuses del cardio.', Mesomorfo: 'Varía ejercicios y repeticiones para seguir avanzando.', Endomorfo: 'Sé constante con la fuerza y suma cardio de forma progresiva.' }[p.biotipo.nombre]],
    [`Género: ${p.genero}`, p.genero === 'Femenino' ? 'Ajusta la intensidad según cómo te sientas durante tu ciclo y cuida tu consumo de hierro.'
      : 'Equilibra empuje con tirón y no te saltes el día de pierna.'],
    [`Ocupación: ${p.ocupacion || 'sin indicar'}`, /estudi/.test(job) ? 'Fija horarios que no choquen con tus exámenes; 3 o 4 sesiones cortas bastan.'
      : /oficina|program|sistemas|contad|secret|docente|profesor|chofer|conductor|admin/.test(job) ? 'Pasas tiempo sentado: levántate cada hora y trabaja movilidad de cadera y espalda.'
      : /obrero|construc|albañ|meser|enfermer|agric|campo|carg/.test(job) ? 'Tu trabajo ya exige esfuerzo físico: respeta los días de descanso.'
      : 'Elige un horario fijo que puedas mantener toda la semana.'],
    [`Presupuesto: S/ ${plata.toFixed(0)} al mes`, plata < 90 ? 'Prioriza la comida casera (huevo, pollo, menestras) antes que los suplementos.'
      : plata < 150 ? 'Alcanza para un gimnasio; compara ofertas antes de sumar suplementos.'
      : 'Puedes considerar asesoría de un entrenador además de la mensualidad.']
  ];
}

export const videoId = (url) => url?.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/|vid:)([\w-]{11})/)?.[1];
const tarjeta = 'bg-white border border-zinc-200 rounded-3xl p-5 shadow-sm';

export default function MiPlan({ perfil, tutoriales }) {
  // App.jsx siempre envía el perfil; esto solo ocurre si el archivo se abre por separado
  if (!perfil) return <p className="p-6 text-sm">Este archivo es una parte de la web y necesita los datos de App.jsx. No se puede ver por separado.</p>;
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-extrabold flex items-center gap-2"><UserCheck className="w-5 h-5 text-red-600" /> Consejos para tu perfil</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {consejosPerfil(perfil).map(([dato, texto]) => (
          <div key={dato} className={tarjeta}>
            <h3 className="text-xs font-extrabold text-red-600">{dato}</h3>
            <p className="text-xs text-zinc-700 mt-1.5 leading-relaxed">{texto}</p>
          </div>
        ))}
      </div>
      <h2 className="text-xl font-extrabold flex items-center gap-2 pt-3"><BookOpen className="w-5 h-5 text-red-600" /> Tutoriales nivel {perfil.nivel.nombre}</h2>
      {!tutoriales.length && <p className={`${tarjeta} text-sm text-zinc-500`}>Todavía no hay tutoriales para tu nivel.</p>}
      <div className="grid md:grid-cols-2 gap-4">
        {tutoriales.map((t) => (
          <article key={t.id_tutorial} className={tarjeta}>
            {videoId(t.url_video) && <iframe className="w-full aspect-video rounded-2xl mb-3" src={`https://www.youtube.com/embed/${videoId(t.url_video)}`} title={t.titulo} allowFullScreen />}
            <span className="text-[11px] font-bold text-red-600">{t.tipo}</span>
            <h3 className="text-base font-extrabold">{t.titulo}</h3>
            {t.contenido.split(/\n|(?<=\.)\s+(?=\d\.\s)/).map((paso) => <p key={paso} className="text-sm text-zinc-600 mt-2 leading-relaxed">{paso}</p>)}
            {t.url_video && !videoId(t.url_video) && /^https?:/.test(t.url_video) && <a href={t.url_video} target="_blank" rel="noreferrer" className="inline-block mt-3 text-xs font-extrabold text-red-600 underline">Ver video</a>}
            {!t.url_video && <p className="mt-3 text-xs font-bold text-zinc-400">Sin video por ahora</p>}
          </article>
        ))}
      </div>
    </section>
  );
}