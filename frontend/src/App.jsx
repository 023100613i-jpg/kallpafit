import Admin from './Admin';
import MiPlan from './MiPlan';
import { useEffect, useRef, useState } from 'react';
import {
  loginUser,
  registerUser,
  loginWithGoogle,
  getRecommendations,
  evolucionarPerfil,
  createGym
} from './services/api';
import {
  Dumbbell,
  Flame,
  Trophy,
  Sparkles,
  MapPin,
  ShoppingBag,
  BookOpen,
  Activity,
  CheckCircle2,
  ArrowUpRight,
  User,
  TrendingUp,
  LogOut,
  Edit3,
  Plus,
  X,
  ChevronRight,
  Navigation,
  CloudSun,
  ExternalLink,
  Compass,
  MessageSquare,
  Send,
  Bot,
  Globe
} from 'lucide-react';

// Coordenadas reales de referencia dentro de PERÚ
const COORDENADAS_PERU = {
  cuscoCentro: { lat: -13.5167, lng: -71.9788 },
  wanchaq: { lat: -13.5245, lng: -71.9642 },
  magisterio: { lat: -13.5231, lng: -71.9515 },
  sanSebastian: { lat: -13.5322, lng: -71.9368 },
  sanJeronimo: { lat: -13.5445, lng: -71.8856 },
  lima: { lat: -12.0464, lng: -77.0428 },
  arequipa: { lat: -16.409, lng: -71.5375 },
  trujillo: { lat: -8.1116, lng: -79.0287 }
};

function estaEnPeru(lat, lng) {
  return lat >= -18.4 && lat <= 0.0 && lng >= -81.4 && lng <= -68.6;
}

function obtenerCoordsPeru(direccion = '', ciudad = 'Cusco', index = 0) {
  const texto = `${direccion} ${ciudad}`.toLowerCase();
  if (texto.includes('magisterio')) return COORDENADAS_PERU.magisterio;
  if (texto.includes('wanchaq') || texto.includes('cultura')) return COORDENADAS_PERU.wanchaq;
  if (texto.includes('sebastian') || texto.includes('sebastián')) return COORDENADAS_PERU.sanSebastian;
  if (texto.includes('jeronimo') || texto.includes('jerónimo')) return COORDENADAS_PERU.sanJeronimo;
  if (texto.includes('lima') || texto.includes('miraflores')) return COORDENADAS_PERU.lima;
  if (texto.includes('arequipa')) return COORDENADAS_PERU.arequipa;
  if (texto.includes('trujillo')) return COORDENADAS_PERU.trujillo;

  const cuscoZonas = [
    COORDENADAS_PERU.wanchaq,
    COORDENADAS_PERU.cuscoCentro,
    COORDENADAS_PERU.magisterio,
    COORDENADAS_PERU.sanSebastian
  ];
  return cuscoZonas[index % cuscoZonas.length];
}

function calcularDistanciaKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(1);
}

// Ilustraciones vectoriales limpias para cada tipo de cuerpo
// Ilustraciones anatómicas de hombre y mujer para cada biotipo
function IlustracionBiotipo({ tipo, activo }) {
  const skinMan = '#f4a285';
  const skinWoman = '#c67d53';
  const shortsColor = '#dc2626';
  const topWoman = activo ? '#ffffff' : '#18181b';

  if (tipo === 'Ectomorfo') {
    return (
      <svg viewBox="0 0 180 145" className="w-40 h-32 mx-auto">
        <circle cx="58" cy="22" r="9" fill={skinMan} />
        <path d="M50 18 Q58 10 66 18 Q65 13 58 13 Q51 13 50 18 Z" fill="#5c3a21" />
        <path d="M47 35 L69 35 L66 72 L50 72 Z" fill={skinMan} />
        <path d="M47 37 L41 72" stroke={skinMan} strokeWidth="5.5" strokeLinecap="round" />
        <path d="M69 37 L75 72" stroke={skinMan} strokeWidth="5.5" strokeLinecap="round" />
        <rect x="49" y="70" width="18" height="18" rx="3" fill={shortsColor} />
        <path d="M53 88 L52 132" stroke={skinMan} strokeWidth="6.5" strokeLinecap="round" />
        <path d="M63 88 L64 132" stroke={skinMan} strokeWidth="6.5" strokeLinecap="round" />

        <circle cx="122" cy="25" r="8.5" fill={skinWoman} />
        <circle cx="122" cy="14" r="5" fill="#4a2e1b" />
        <path d="M113 37 L131 37 L127 56 L130 72 L114 72 L117 56 Z" fill={skinWoman} />
        <rect x="114" y="42" width="16" height="7" rx="2" fill={topWoman} />
        <path d="M114 68 L130 68 L127 78 L117 78 Z" fill={topWoman} />
        <path d="M113 39 L108 72" stroke={skinWoman} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M131 39 L136 72" stroke={skinWoman} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M118 78 L117 132" stroke={skinWoman} strokeWidth="5.5" strokeLinecap="round" />
        <path d="M126 78 L127 132" stroke={skinWoman} strokeWidth="5.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (tipo === 'Mesomorfo') {
    return (
      <svg viewBox="0 0 180 145" className="w-40 h-32 mx-auto">
        <circle cx="58" cy="22" r="9.5" fill={skinMan} />
        <path d="M49 18 Q58 9 67 18 Z" fill="#4a2e1b" />
        <path d="M41 35 L75 35 L67 72 L49 72 Z" fill={skinMan} />
        <path d="M41 38 L34 72" stroke={skinMan} strokeWidth="7.5" strokeLinecap="round" />
        <path d="M75 38 L82 72" stroke={skinMan} strokeWidth="7.5" strokeLinecap="round" />
        <rect x="48" y="70" width="20" height="19" rx="3" fill={shortsColor} />
        <path d="M53 89 L51 132" stroke={skinMan} strokeWidth="8.5" strokeLinecap="round" />
        <path d="M63 89 L65 132" stroke={skinMan} strokeWidth="8.5" strokeLinecap="round" />

        <circle cx="122" cy="24" r="9" fill={skinWoman} />
        <path d="M112 22 Q122 10 132 22 L134 44 L110 44 Z" fill="#1f1612" />
        <circle cx="122" cy="24" r="8.5" fill={skinWoman} />
        <path d="M110 37 L134 37 L128 56 L134 73 L110 73 L116 56 Z" fill={skinWoman} />
        <rect x="112" y="42" width="20" height="8" rx="2.5" fill={topWoman} />
        <path d="M110 68 L134 68 L130 80 L114 80 Z" fill={topWoman} />
        <path d="M110 39 L104 72" stroke={skinWoman} strokeWidth="5.5" strokeLinecap="round" />
        <path d="M134 39 L140 72" stroke={skinWoman} strokeWidth="5.5" strokeLinecap="round" />
        <path d="M117 80 L116 132" stroke={skinWoman} strokeWidth="7" strokeLinecap="round" />
        <path d="M127 80 L128 132" stroke={skinWoman} strokeWidth="7" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 145" className="w-40 h-32 mx-auto">
      <circle cx="58" cy="22" r="10" fill={skinMan} />
      <path d="M48 18 Q58 9 68 18 Z" fill="#4a2e1b" />
      <path d="M40 35 L76 35 L78 73 L38 73 Z" fill={skinMan} />
      <path d="M40 38 L32 72" stroke={skinMan} strokeWidth="9" strokeLinecap="round" />
      <path d="M76 38 L84 72" stroke={skinMan} strokeWidth="9" strokeLinecap="round" />
      <rect x="39" y="71" width="38" height="20" rx="4" fill={shortsColor} />
      <path d="M49 91 L48 132" stroke={skinMan} strokeWidth="10.5" strokeLinecap="round" />
      <path d="M67 91 L68 132" stroke={skinMan} strokeWidth="10.5" strokeLinecap="round" />

      <circle cx="122" cy="24" r="9.5" fill={skinWoman} />
      <path d="M111 22 Q122 10 133 22 L136 46 L108 46 Z" fill="#1f1612" />
      <circle cx="122" cy="24" r="9" fill={skinWoman} />
      <path d="M108 37 L136 37 L133 56 L139 75 L105 75 L111 56 Z" fill={skinWoman} />
      <rect x="110" y="42" width="24" height="9" rx="3" fill={topWoman} />
      <path d="M106 68 L138 68 L134 82 L110 82 Z" fill={topWoman} />
      <path d="M108 39 L101 72" stroke={skinWoman} strokeWidth="6.5" strokeLinecap="round" />
      <path d="M136 39 L144 56 L137 70" stroke={skinWoman} strokeWidth="6.5" strokeLinecap="round" fill="none" />
      <path d="M115 82 L115 132" stroke={skinWoman} strokeWidth="8.5" strokeLinecap="round" />
      <path d="M129 82 L129 132" stroke={skinWoman} strokeWidth="8.5" strokeLinecap="round" />
    </svg>
  );
}

const BIOTIPOS_CARDS = [
  {
    nombre: 'Ectomorfo',
    tag: 'Metabolismo Rápido',
    desc: 'Complexión ligera y extremidades largas. Ideal para ganar masa muscular limpia con fuerza progresiva.',
    puntos: ['Superávit calórico', 'Cargas progresivas', 'Hidratación constante']
  },
  {
    nombre: 'Mesomorfo',
    tag: 'Atlético Natural',
    desc: 'Estructura equilibrada con rápida respuesta al entrenamiento de fuerza y tonificación.',
    puntos: ['Rápida adaptación', 'Fuerza y resistencia', 'Alto rendimiento']
  },
  {
    nombre: 'Endomorfo',
    tag: 'Fuerza & Potencia',
    desc: 'Contextura fuerte con gran potencia base. Enfocado en definición, cardio estratégico y energía.',
    puntos: ['Gran fuerza base', 'Control nutricional', 'Circuitos metabólicos']
  }
];

const TIENDAS_REALES_CUSCO = [
  {
    nombre: 'NutriPoint Cusco — Real Plaza',
    direccion: 'CC. Real Plaza Cusco, Tienda 121 - Nivel 1',
    web: 'https://www.nutripoint.com.pe/tiendas-provincias',
    mapa: 'https://www.google.com/maps/search/?api=1&query=Nutripoint+Real+Plaza+Cusco'
  },
  {
    nombre: 'TMX Suplementos — Real Plaza Cusco',
    direccion: 'Real Plaza Cusco, Av. de la Cultura',
    web: 'https://www.realplaza.com/cusco/tiendas/tmx',
    mapa: 'https://www.google.com/maps/search/?api=1&query=TMX+Real+Plaza+Cusco'
  },
  {
    nombre: 'Mundo Verde Nutrición Cusco',
    direccion: 'Wanchaq / Centro Histórico, Cusco',
    web: 'https://mundoverde.com.pe/',
    mapa: 'https://www.google.com/maps/search/?api=1&query=Mundo+Verde+Cusco'
  },
  {
    nombre: 'AzesFitness Cusco',
    direccion: 'Av. Perú frente a la UTEA, Cusco',
    web: 'https://deliperu.shop/azesfitness/',
    mapa: 'https://www.google.com/maps/search/?api=1&query=AzesFitness+Cusco'
  }
];

function obtenerFotoProductoReal(nombre = '', tipo = '') {
  const t = `${nombre} ${tipo}`.toLowerCase();
  const img = t.includes('creatina') ? 'creatina' : /bebida|isot|electrolito/.test(t) ? 'bebida' : /ropa|indumentaria|seamless/.test(t) ? 'ropa' : 'proteina';
  if (/prote|whey/.test(t)) return '/img/proteina.png';
  return `/img/${img}.svg`;
}

const RUTINAS_RESPALDO = {
  Ectomorfo: {
    nombre: 'Hipertrofia Limpia & Fuerza Progresiva (Ectomorfo)',
    dias_semana: 4,
    objetivo: 'Ganancia de masa muscular sin exceso de cardio',
    dias: [
      'Día 1 (Tren Superior Empuje): Press banca 4x8 • Press militar con mancuernas 4x10 • Fondos 3x10 • Extensiones de tríceps 3x12',
      'Día 2 (Tren Inferior Fuerza): Sentadilla libre 4x8 • Hip Thrust pesado 4x10 • Prensa 45° 3x12 • Curl femoral 3x12',
      'Día 3 (Tren Superior Tirón): Dominadas o jalón al pecho 4x10 • Remo con barra 4x8 • Face pull 3x15 • Curl bíceps 3x12',
      'Día 4 (Pierna & Core): Peso muerto rumano 4x8 • Zancadas búlgaras 3x10 c/pierna • Elevación de talones 4x15 • Plancha abdominal 3x45s'
    ]
  },
  Mesomorfo: {
    nombre: 'Fuerza Atlética & Definición Muscular (Mesomorfo)',
    dias_semana: 4,
    objetivo: 'Potencia, simetría y rendimiento físico integral',
    dias: [
      'Día 1 (Pecho & Espalda): Press inclinado 4x10 • Remo con mancuerna 4x10 • Aperturas 3x12 • Jalón cerrado 3x12',
      'Día 2 (Pierna Completa): Sentadilla frontal 4x10 • Peso muerto convencional 4x6 • Hip Thrust 4x12 • Extensiones de cuádriceps 3x15',
      'Día 3 (Hombros & Brazos): Press Arnold 4x10 • Elevaciones laterales 4x15 • Superset bíceps/tríceps 3x12',
      'Día 4 (Full Body Metabólico): Kettlebell swings 4x15 • Flexiones pliométricas 3x12 • Zancadas caminando 3x20 • HIIT 12 min'
    ]
  },
  Endomorfo: {
    nombre: 'Recomposición Corporal & Potencia (Endomorfo)',
    dias_semana: 5,
    objetivo: 'Quema calórica alta manteniendo fuerza máxima',
    dias: [
      'Día 1 (Fuerza Base Tren Inferior): Sentadilla con barra 4x10 • Hip Thrust 4x12 • Peso muerto rumano 4x10 • Caminata inclinada 15 min',
      'Día 2 (Empuje + Circuito Metabólico): Press banca 4x10 • Press hombro 4x12 • Batalla de cuerdas o burpees 4x30s',
      'Día 3 (Tirón + Core): Remo en polea 4x12 • Jalón al pecho 4x12 • Rueda abdominal 3x12 • Elíptica 20 min',
      'Día 4 (Glúteo & Femoral): Prensa pies altos 4x12 • Abducción en máquina 4x15 • Curl femoral tumbado 4x12',
      'Día 5 (Acondicionamiento & Movilidad): Circuito funcional de 5 estaciones (4 vueltas) + estiramientos'
    ]
  }
};

const CONSEJOS_RESPALDO = {
  Principiante: [
    {
      tipo: 'Técnica',
      titulo: 'Domina el rango completo antes de subir peso',
      contenido: 'Dedica las primeras semanas a controlar la fase excéntrica (bajada de 2-3 segundos) en sentadilla, press y remo.'
    },
    {
      tipo: 'Nutrición',
      titulo: 'Hidratación en altura (Cusco / Sierra)',
      contenido: 'A más de 3,300 m s. n. m. pierdes líquidos más rápido: consume al menos 2.5 L de agua al día.'
    }
  ],
  Intermedio: [
    {
      tipo: 'Progresión',
      titulo: 'Aplica sobrecarga progresiva semanal',
      contenido: 'Registra tus cargas en cada sesión e intenta sumar 1 repetición o 2.5 kg cada dos semanas en ejercicios básicos.'
    },
    {
      tipo: 'Recuperación',
      titulo: 'Descanso y preparación competitiva',
      contenido: 'Duerme entre 7 y 8 horas y prioriza 1.6g a 2g de proteína por kg de peso corporal para sostener la intensidad.'
    }
  ],
  Avanzado: [
    {
      tipo: 'Periodización',
      titulo: 'Incluye semanas de descarga cada 6-8 semanas',
      contenido: 'Reduce el volumen al 60% durante una semana para disipar fatiga del sistema nervioso y romper estancamientos.'
    },
    {
      tipo: 'Suplementación',
      titulo: 'Creatina Monohidratada 5g diarios',
      contenido: 'Mantén una toma constante de 5g todos los días para maximizar la resíntesis de ATP en series pesadas.'
    }
  ]
};

function obtenerEstadoIMC(imcValor) {
  const val = Number(imcValor);
  if (val < 18.5) return { texto: 'Bajo peso', color: 'text-zinc-300' };
  if (val < 25) return { texto: 'Peso saludable', color: 'text-white' };
  if (val < 30) return { texto: 'Sobrepeso moderado', color: 'text-red-400' };
  return { texto: 'Obesidad', color: 'text-red-500' };
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('kallpafit_user');
      return saved && saved !== 'undefined' ? JSON.parse(saved) : null;
    } catch {
      localStorage.removeItem('kallpafit_user');
      return null;
    }
  });

  const [modoAuth, setModoAuth] = useState('login');
  const [pasoRegistro, setPasoRegistro] = useState(1);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [modalGoogle, setModalGoogle] = useState(false);
  const [googleForm, setGoogleForm] = useState({ nombre: '', apellido: '', email: '' });

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    genero: 'Femenino',
    edad: 21,
    ocupacion: 'Estudiante',
    presupuesto_mensual: 100,
    disponibilidad: 'Tarde',
    estatura_cm: 162,
    peso_kg: 56,
    zona_muscular: 'Glúteos y piernas',
    meses_progreso: 0,
    biotipoNombre: 'Ectomorfo'
  });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorCarga, setErrorCarga] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [tabActiva, setTabActiva] = useState('todo');

  const mapaSectionRef = useRef(null);
  const [ubicacionGPS, setUbicacionGPS] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('idle');
  const [gymMapaActivo, setGymMapaActivo] = useState(null);
  const [gymCat, setGymCat] = useState('Todos');
  const [gymBusca, setGymBusca] = useState('');
  const [gymBaratos, setGymBaratos] = useState(false);
  const [climaCusco, setClimaCusco] = useState(null);

  const [competenciaSeleccionada, setCompetenciaSeleccionada] = useState(null);
  const [inscripcionEnviada, setInscripcionEnviada] = useState(false);

  const [modalEditar, setModalEditar] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [modalNuevoGym, setModalNuevoGym] = useState(false);
  const [gymForm, setGymForm] = useState({
    nombre: '',
    distrito: 'Wanchaq',
    ciudad: 'Cusco',
    precio_mensual: 90,
    horario: 'Lun - Sáb • 6:00 am a 10:00 pm',
    tiene_app_propia: true,
    descripcion: ''
  });

  const [chatAbierto, setChatAbierto] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [mensajesChat, setMensajesChat] = useState([
    {
      de: 'bot',
      texto:
        '¡Hola! Soy el asistente de KALLPAFIT Perú. Pregúntame sobre tu IMC, tu biotipo, gimnasios según tu presupuesto, rutinas, tiendas de suplementos en Cusco o requisitos para competencias.'
    }
  ]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajesChat, chatAbierto]);

  useEffect(() => {
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=-13.5226&longitude=-71.9673&current=temperature_2m'
    )
      .then((res) => res.json())
      .then((weather) => {
        if (weather?.current) {
          setClimaCusco({ temp: Math.round(weather.current.temperature_2m) });
        }
      })
      .catch(() => {});
  }, []);

  const activarGPS = () => {
    if (!navigator.geolocation) {
      setUbicacionGPS(COORDENADAS_PERU.wanchaq);
      setGpsStatus('active');
      return;
    }
    setGpsStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (estaEnPeru(latitude, longitude)) {
          setUbicacionGPS({ lat: latitude, lng: longitude });
        } else {
          setUbicacionGPS(COORDENADAS_PERU.wanchaq);
        }
        setGpsStatus('active');
      },
      () => {
        setUbicacionGPS(COORDENADAS_PERU.wanchaq);
        setGpsStatus('active');
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const irAlMapaDelGimnasio = (gymConCoords) => {
    setGymMapaActivo(gymConCoords);
    if (tabActiva !== 'todo' && tabActiva !== 'gyms') {
      setTabActiva('gyms');
    }
    setTimeout(() => {
      mapaSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const cargarDatos = async (userId) => {
    setLoading(true);
    setErrorCarga('');
    try {
      const res = await getRecommendations(userId);
      const payload = res.data || res;
      if (!payload?.perfil) {
        throw new Error('No se encontró el perfil del usuario.');
      }
      setData(payload);
      if (payload.gimnasios?.length > 0) {
        const primerGym = payload.gimnasios[0];
        setGymMapaActivo({
          ...primerGym,
          coords: { lat: Number(primerGym.latitud), lng: Number(primerGym.longitud) }
        });
      }
      setEditForm({
        peso_kg: payload.perfil.peso_kg,
        estatura_cm: payload.perfil.estatura_cm,
        presupuesto_mensual: payload.perfil.presupuesto_mensual,
        zona_muscular: payload.perfil.zona_muscular,
        ocupacion: payload.perfil.ocupacion
      });
    } catch (err) {
      console.error('Error al cargar perfil:', err);
      setErrorCarga(
        err.response?.data?.message ||
          'No se pudo conectar con el servidor. Verifica que el backend esté encendido en el puerto 3000.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id_usuario && user.rol !== 'Administrador') {
      cargarDatos(user.id_usuario);
    }
  }, [user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await loginUser(loginForm);
      const userData = res.user || res.data?.user;
      localStorage.setItem('kallpafit_user', JSON.stringify(userData));
      setUser(userData);
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Correo o contraseña incorrectos.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await loginWithGoogle(googleForm);
      const userData = res.user || res.data?.user;
      localStorage.setItem('kallpafit_user', JSON.stringify(userData));
      setUser(userData);
      setModalGoogle(false);
    } catch (err) {
      setAuthError(err.response?.data?.message || 'No se pudo iniciar sesión con Google.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (pasoRegistro === 1) {
      setPasoRegistro(2);
      return;
    }
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await registerUser(regForm);
      const userData = res.user || res.data?.user;
      localStorage.setItem('kallpafit_user', JSON.stringify(userData));
      setUser(userData);
    } catch (err) {
      setAuthError(err.response?.data?.message || 'No se pudo completar el registro.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('kallpafit_user');
    setUser(null);
    setData(null);
    setErrorCarga('');
    setPasoRegistro(1);
  };

  const handleActualizarPerfil = async (cambios) => {
    setGuardando(true);
    try {
      await evolucionarPerfil({ userId: user.id_usuario, ...cambios });
      await cargarDatos(user.id_usuario);
    } finally {
      setGuardando(false);
    }
  };

  const handleGuardarMedidas = async (e) => {
    e.preventDefault();
    await handleActualizarPerfil(editForm);
    setModalEditar(false);
  };

  const handleCrearGym = async (e) => {
    e.preventDefault();
    let coordsNuevas = obtenerCoordsPeru(gymForm.distrito, gymForm.ciudad, 0);

    try {
      const q = encodeURIComponent(`${gymForm.distrito}, ${gymForm.ciudad}, Peru`);
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&countrycodes=pe&limit=1&q=${q}`
      );
      const geoData = await geoRes.json();
      if (geoData?.[0]) {
        const lat = parseFloat(geoData[0].lat);
        const lng = parseFloat(geoData[0].lon);
        if (estaEnPeru(lat, lng)) {
          coordsNuevas = { lat, lng };
        }
      }
    } catch {
      // Usa coordenadas peruanas de respaldo
    }

    const creado = await createGym({
      nombre: gymForm.nombre,
      direccion: `${gymForm.distrito}, ${gymForm.ciudad}`,
      ciudad: gymForm.ciudad,
      precio_mensual: Number(gymForm.precio_mensual),
      horario: gymForm.horario,
      tiene_app_propia: gymForm.tiene_app_propia,
      descripcion: gymForm.descripcion || `Centro de entrenamiento en ${gymForm.ciudad}, Perú.`
    });

    setModalNuevoGym(false);
    setGymForm({
      nombre: '',
      distrito: 'Wanchaq',
      ciudad: 'Cusco',
      precio_mensual: 90,
      horario: 'Lun - Sáb • 6:00 am a 10:00 pm',
      tiene_app_propia: true,
      descripcion: ''
    });

    alert('Gracias. Tu sugerencia aparecerá cuando un administrador la apruebe.');
  };

  const responderChatbot = (preguntaUsuario) => {
    const q = preguntaUsuario.toLowerCase();
    if (!data) return 'Inicia sesión para analizar tu perfil de entrenamiento.';

    const { perfil, gimnasios, rutinas, productos, competencias } = data;
    const estado = obtenerEstadoIMC(perfil.imc).texto;

    if (q.includes('imc') || q.includes('peso') || q.includes('medida') || q.includes('salud')) {
      return `Tu IMC actual es ${perfil.imc} (${estado}), con ${perfil.peso_kg} kg y ${perfil.estatura_cm} cm. Tu rango saludable recomendado está entre ${perfil.rangoPesoIdeal}. Puedes actualizar tus medidas en el botón blanco "Medidas" arriba.`;
    }

    if (q.includes('gym') || q.includes('gimnasio') || q.includes('precio') || q.includes('presupuesto') || q.includes('mapa') || q.includes('cerca')) {
      if (gimnasios.length === 0) {
        return `Con tu presupuesto actual de S/ ${perfil.presupuesto_mensual}/mes no hay sedes registradas en Perú. Sube tu presupuesto en "Medidas" (por ejemplo a S/ 90 o S/ 120) para ver opciones disponibles.`;
      }
      const lista = gimnasios
        .map((g) => `• ${g.nombre} (${g.direccion}) — S/ ${Number(g.precio_mensual).toFixed(0)}/mes`)
        .join('\n');
      return `Según tu presupuesto de S/ ${perfil.presupuesto_mensual}/mes, tienes ${gimnasios.length} gimnasios disponibles en Perú:\n${lista}\nHaz clic en "Ver mapa" en cualquiera para ubicarlo en el visor.`;
    }

    if (q.includes('rutina') || q.includes('entrenar') || q.includes('ejercicio') || q.includes('biotipo')) {
      const rut = rutinas[0] || RUTINAS_RESPALDO[perfil.biotipo.nombre];
      return `Para tu biotipo ${perfil.biotipo.nombre} (${perfil.nivel.nombre}), te toca la rutina "${rut.nombre}" (${rut.dias_semana} días/semana, objetivo: ${rut.objetivo}).`;
    }

    if (q.includes('suplemento') || q.includes('proteina') || q.includes('proteína') || q.includes('creatina') || q.includes('tienda')) {
      const topProds = productos
        .slice(0, 3)
        .map((p) => `• ${p.nombre}: S/ ${Number(p.en_oferta ? p.precio_oferta : p.precio).toFixed(2)}`)
        .join('\n');
      return `Para tu perfil ${perfil.biotipo.nombre}, te recomendamos estos productos disponibles en NutriPoint, TMX y Mundo Verde en Cusco:\n${topProds}`;
    }

    if (q.includes('competencia') || q.includes('torneo') || q.includes('competir') || q.includes('meses')) {
      const apto = perfil.meses_progreso >= 5;
      return apto
        ? `¡Ya estás listo! Tienes ${perfil.meses_progreso} meses de constancia (el mínimo es 5 meses). Puedes postular a ${competencias.length} eventos locales en Perú.`
        : `Llevas ${perfil.meses_progreso} meses entrenando. Necesitas completar 5 meses de constancia (te faltan ${5 - perfil.meses_progreso} meses) para habilitar las competencias locales.`;
    }

    return `Hola ${perfil.usuario.nombre}, actualmente estás en nivel ${perfil.nivel.nombre} (${perfil.biotipo.nombre}) con presupuesto de S/ ${perfil.presupuesto_mensual}/mes. Puedes preguntarme por: "mi IMC", "gimnasios baratos", "mi rutina", "suplementos" o "competencias".`;
  };

  const enviarMensajeChat = (textoOpcional) => {
    const texto = (textoOpcional || chatInput).trim();
    if (!texto) return;
    const respuesta = responderChatbot(texto);
    setMensajesChat((prev) => [...prev, { de: 'user', texto }, { de: 'bot', texto: respuesta }]);
    if (!textoOpcional) setChatInput('');
  };

  if (!user) {
    return (
      <div
        className="min-h-screen bg-zinc-100 text-zinc-950 flex flex-col justify-center items-center p-5"
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      >
        <div className="w-full max-w-4xl bg-white border border-zinc-200 rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 bg-zinc-950 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-red-600/20 blur-2xl pointer-events-none" />
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/30">
                  <Dumbbell className="w-5 h-5" />
                </div>
                <span className="font-extrabold text-xl tracking-tight">
                  KALLPA<span className="text-red-500">FIT</span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold mt-8 leading-tight">
                Fuerza real. Resultados medibles.
              </h1>
              <p className="text-sm text-zinc-400 mt-4 leading-relaxed">
                Ubica por GPS los gimnasios en todo el Perú según tu presupuesto, entrena con rutinas para tu biotipo y prepárate para competir.
              </p>

              <div className="mt-8 space-y-3 text-xs text-zinc-300">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-red-500 shrink-0" />
                  <span>Mapa GPS exclusivo de sedes en Perú</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-red-500 shrink-0" />
                  <span>Rutinas personalizadas por biotipo y nivel</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-red-500 shrink-0" />
                  <span>Asistente inteligente y calendario deportivo</span>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-5 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
              <span>Perú • Comunidad Fitness</span>
              {climaCusco && (
                <span className="flex items-center gap-1.5 text-white font-semibold">
                  <CloudSun className="w-4 h-4 text-red-500" /> Cusco {climaCusco.temp}°C
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center bg-white">
            <div className="flex gap-2 bg-zinc-100 p-1.5 rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => { setModoAuth('login'); setAuthError(''); }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  modoAuth === 'login' ? 'bg-zinc-950 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => { setModoAuth('register'); setPasoRegistro(1); setAuthError(''); }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  modoAuth === 'register' ? 'bg-red-600 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                Crear Cuenta
              </button>
            </div>

            {authError && (
              <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {authError}
              </div>
            )}

            {modoAuth === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">Correo electrónico</label>
                  <input
                    type="email"
                    required
                    placeholder="nombre@correo.com"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-red-600 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">Contraseña</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-red-600 transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm transition cursor-pointer shadow-lg shadow-red-600/20"
                >
                  {authLoading ? 'Ingresando...' : 'Entrar a mi entrenamiento'}
                </button>

              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-500">
                    {pasoRegistro === 1 ? 'Paso 1: Datos de cuenta' : 'Paso 2: Medidas y presupuesto'}
                  </span>
                  <span className="text-xs font-extrabold bg-red-50 text-red-600 border border-red-200 px-3 py-0.5 rounded-full">
                    {pasoRegistro}/2
                  </span>
                </div>

                {pasoRegistro === 1 ? (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Nombre</label>
                        <input
                          type="text"
                          required
                          placeholder="Ej. Valeria"
                          value={regForm.nombre}
                          onChange={(e) => setRegForm({ ...regForm, nombre: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-red-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Apellido</label>
                        <input
                          type="text"
                          required
                          placeholder="Ej. Quispe"
                          value={regForm.apellido}
                          onChange={(e) => setRegForm({ ...regForm, apellido: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-red-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">Correo electrónico</label>
                      <input
                        type="email"
                        required
                        placeholder="valeria@correo.com"
                        value={regForm.email}
                        onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-red-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">Contraseña</label>
                      <input
                        type="password"
                        required
                        placeholder="Mínimo 6 caracteres"
                        value={regForm.password}
                        onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-red-600"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-extrabold text-sm transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      Siguiente paso <ChevronRight className="w-4 h-4 text-red-500" />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Sexo</label>
                        <select
                          value={regForm.genero}
                          onChange={(e) => setRegForm({ ...regForm, genero: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white"
                        >
                          <option value="Femenino">Femenino</option>
                          <option value="Masculino">Masculino</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Edad</label>
                        <input
                          type="number"
                          required
                          min="14"
                          max="80"
                          value={regForm.edad}
                          onChange={(e) => setRegForm({ ...regForm, edad: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Ocupación</label>
                        <input
                          type="text"
                          value={regForm.ocupacion}
                          onChange={(e) => setRegForm({ ...regForm, ocupacion: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Estatura (cm)</label>
                        <input
                          type="number"
                          required
                          value={regForm.estatura_cm}
                          onChange={(e) => setRegForm({ ...regForm, estatura_cm: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Peso (kg)</label>
                        <input
                          type="number"
                          required
                          value={regForm.peso_kg}
                          onChange={(e) => setRegForm({ ...regForm, peso_kg: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Presupuesto (S/)</label>
                        <input
                          type="number"
                          required
                          value={regForm.presupuesto_mensual}
                          onChange={(e) => setRegForm({ ...regForm, presupuesto_mensual: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Tipo de cuerpo</label>
                        <select
                          value={regForm.biotipoNombre}
                          onChange={(e) => setRegForm({ ...regForm, biotipoNombre: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white"
                        >
                          <option value="Ectomorfo">Ectomorfo</option>
                          <option value="Mesomorfo">Mesomorfo</option>
                          <option value="Endomorfo">Endomorfo</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Meses entrenando</label>
                        <input
                          type="number"
                          min="0"
                          value={regForm.meses_progreso}
                          onChange={(e) => setRegForm({ ...regForm, meses_progreso: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Objetivo / Zona</label>
                        <input
                          type="text"
                          value={regForm.zona_muscular}
                          onChange={(e) => setRegForm({ ...regForm, zona_muscular: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => setPasoRegistro(1)}
                        className="px-4 py-3 rounded-xl border border-zinc-300 text-xs font-bold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                      >
                        Atrás
                      </button>
                      <button
                        type="submit"
                        disabled={authLoading}
                        className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm transition cursor-pointer"
                      >
                        {authLoading ? 'Creando plan...' : 'Comenzar mi entrenamiento'}
                      </button>
                    </div>
                  </>
                )}
              </form>
            )}
          </div>
        </div>

      </div>
    );
  }

  if (user.rol === 'Administrador') return <Admin onLogout={handleLogout} />;

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center gap-4 p-6 text-center">
        {!errorCarga ? (
          <>
            <div className="w-10 h-10 border-4 border-red-600 border-t-zinc-950 rounded-full animate-spin" />
            <p className="text-zinc-700 font-semibold text-sm">
              Cargando tu entrenamiento, {user.nombre}...
            </p>
          </>
        ) : (
          <div className="max-w-md bg-white border border-zinc-200 rounded-3xl p-6 shadow-lg space-y-4">
            <p className="text-sm font-extrabold text-red-600">Error al cargar el plan</p>
            <p className="text-xs text-zinc-600">{errorCarga}</p>
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => cargarDatos(user.id_usuario)}
                className="px-4 py-2 rounded-xl bg-zinc-950 text-white text-xs font-extrabold cursor-pointer"
              >
                Reintentar
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-extrabold cursor-pointer"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const { perfil, gimnasios, rutinas, productos, tutoriales, competencias } = data;
  const porcentajeProgreso = Math.min((perfil.meses_progreso / 5) * 100, 100);
  const estadoIMC = obtenerEstadoIMC(perfil.imc);

  const rutinaRespaldo = RUTINAS_RESPALDO[perfil.biotipo.nombre] || RUTINAS_RESPALDO.Ectomorfo;
  const consejosMostrar =
    tutoriales && tutoriales.length > 0
      ? tutoriales
      : CONSEJOS_RESPALDO[perfil.nivel.nombre] || CONSEJOS_RESPALDO.Principiante;

  const filtrarGyms = (lista) => lista
    .filter((g) => (gymCat === 'Todos' || g.categoria_precio === gymCat) && `${g.nombre} ${g.direccion}`.toLowerCase().includes(gymBusca.toLowerCase()))
    .sort((a, b) => (gymBaratos ? a.precio_mensual - b.precio_mensual : 0));

  const gimnasiosConGPS = gimnasios
    .map((gym, idx) => {
      const coords = { lat: Number(gym.latitud), lng: Number(gym.longitud) };
      const distanciaKm = ubicacionGPS
        ? calcularDistanciaKm(ubicacionGPS.lat, ubicacionGPS.lng, coords.lat, coords.lng)
        : null;
      return { ...gym, coords, distanciaKm };
    })
    .sort((a, b) => {
      if (a.distanciaKm && b.distanciaKm) return Number(a.distanciaKm) - Number(b.distanciaKm);
      return 0;
    });

  return (
    <div
      className="min-h-screen bg-zinc-50 text-zinc-950 pb-24"
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
    >
      <header className="bg-zinc-950 text-white border-b border-zinc-800 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-5 py-3.5 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-md shadow-red-600/30">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white">
                KALLPA<span className="text-red-500">FIT</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 ml-3 text-xs font-semibold text-zinc-400">
                • Perú {climaCusco ? `(${climaCusco.temp}°C)` : ''}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden md:flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-full text-xs font-semibold text-zinc-200">
              <User className="w-3.5 h-3.5 text-red-500" />
              {perfil.usuario.nombre} {perfil.usuario.apellido}
            </div>
            <div className="bg-red-600 text-white px-3.5 py-1.5 rounded-full text-xs font-extrabold tracking-tight">
              Presupuesto: S/ {Number(perfil.presupuesto_mensual).toFixed(0)}/mes
            </div>
            <button
              onClick={() => setModalEditar(true)}
              className="flex items-center gap-1.5 bg-white text-zinc-950 hover:bg-zinc-200 px-3.5 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition"
            >
              <Edit3 className="w-3.5 h-3.5 text-red-600" /> Medidas
            </button>
            <button
              onClick={handleLogout}
              title="Cerrar sesión"
              className="flex items-center gap-1 bg-zinc-900 text-zinc-400 hover:bg-red-600 hover:text-white border border-zinc-800 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 pt-8 space-y-8">
        {/* RESUMEN BIOMÉTRICO Y PROGRESO */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-zinc-950 text-white rounded-3xl p-7 flex flex-col justify-between shadow-xl border border-zinc-800 relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-red-600/15 blur-2xl pointer-events-none" />
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-red-500 font-extrabold flex items-center gap-1.5">
                  <Activity className="w-4 h-4" /> Diagnóstico Corporal
                </span>
                <span className="text-xs bg-white/10 px-3 py-1 rounded-full text-zinc-300">
                  {perfil.genero} • {perfil.edad} años
                </span>
              </div>

              <div className="mt-6 flex items-baseline gap-3">
                <span className="text-5xl font-extrabold tracking-tight text-white">{perfil.imc}</span>
                <div>
                  <span className={`text-sm font-bold block ${estadoIMC.color}`}>
                    IMC • {estadoIMC.texto}
                  </span>
                  <span className="text-xs text-zinc-400">Peso ideal: {perfil.rangoPesoIdeal}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-white/10 grid grid-cols-3 gap-3 text-center">
              <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
                <p className="text-[11px] text-zinc-400">Estatura</p>
                <p className="text-base font-bold mt-0.5">{perfil.estatura_cm} cm</p>
              </div>
              <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
                <p className="text-[11px] text-zinc-400">Peso Actual</p>
                <p className="text-base font-bold mt-0.5">{perfil.peso_kg} kg</p>
              </div>
              <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
                <p className="text-[11px] text-zinc-400">Enfoque</p>
                <p className="text-xs font-bold mt-1 text-red-400 truncate">{perfil.zona_muscular}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-3xl p-7 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                  <TrendingUp className="w-3.5 h-3.5 text-red-600" />
                  Tu Progreso Deportivo
                </span>
                {guardando && (
                  <span className="text-xs font-bold text-red-600 bg-red-50 px-3 py-1 rounded-full">
                    Actualizando plan...
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 mt-2">
                Nivel actual:{' '}
                <span className="underline decoration-red-600 decoration-4 underline-offset-4">
                  {perfil.nivel.nombre}
                </span>
              </h1>
              <p className="text-sm text-zinc-500 mt-2">
                Cambia tu etapa de entrenamiento. Al cumplir <strong>5 meses</strong> de constancia, habilitas tu inscripción en torneos en Perú.
              </p>

              <div className="mt-5 bg-zinc-100 rounded-2xl p-4">
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-zinc-800">Constancia: {perfil.meses_progreso} meses</span>
                  <span className={perfil.meses_progreso >= 5 ? 'text-red-600' : 'text-zinc-500'}>
                    {perfil.meses_progreso >= 5
                      ? '✓ Listo para competencias locales'
                      : `Faltan ${5 - perfil.meses_progreso} meses para competir`}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-zinc-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-600 rounded-full transition-all duration-500"
                    style={{ width: `${porcentajeProgreso}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
              {[
                { nivel: 'Principiante', meses: 2, sub: '0 - 4 meses • Adaptación' },
                { nivel: 'Intermedio', meses: 5, sub: '5+ meses • Competitivo' },
                { nivel: 'Avanzado', meses: 12, sub: '12+ meses • Alto Rendimiento' }
              ].map((item) => {
                const activo = perfil.nivel.nombre === item.nivel;
                return (
                  <button
                    key={item.nivel}
                    onClick={() => handleActualizarPerfil({ nivelNombre: item.nivel, meses_progreso: item.meses })}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      activo
                        ? 'border-red-600 bg-zinc-950 text-white shadow-md'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm">{item.nivel}</span>
                      {activo && <CheckCircle2 className="w-4 h-4 text-red-500" />}
                    </div>
                    <p className={`text-[11px] font-medium mt-0.5 ${activo ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      {item.sub}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* BIOTIPO CORPORAL CON FIGURAS ANATÓMICAS */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-extrabold tracking-tight text-zinc-950">Tu Biotipo Corporal</h2>
            <p className="text-xs text-zinc-500">Selecciona tu contextura para adaptar rutinas y nutrición</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {BIOTIPOS_CARDS.map((bio) => {
              const seleccionado = perfil.biotipo.nombre === bio.nombre;
              return (
                <div
                  key={bio.nombre}
                  onClick={() => handleActualizarPerfil({ biotipoNombre: bio.nombre })}
                  className={`rounded-3xl p-6 border-2 transition-all cursor-pointer flex flex-col justify-between ${
                    seleccionado
                      ? 'bg-zinc-950 text-white border-red-600 shadow-lg scale-[1.01]'
                      : 'bg-white text-zinc-950 border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <span
                        className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full ${
                          seleccionado ? 'bg-red-600 text-white' : 'bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        {bio.tag}
                      </span>
                      {seleccionado && (
                        <span className="text-xs font-extrabold text-red-500 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" /> Activo
                        </span>
                      )}
                    </div>

                    <div
                      className={`my-3 py-2 rounded-2xl border ${
                        seleccionado
                          ? 'bg-white/5 border-white/10'
                          : 'bg-zinc-50 border-zinc-200/80'
                      }`}
                    >
                      <IlustracionBiotipo tipo={bio.nombre} activo={seleccionado} />
                    </div>

                    <h3 className="text-xl font-extrabold mt-2">{bio.nombre}</h3>
                    <p className={`text-xs mt-1.5 leading-relaxed ${seleccionado ? 'text-zinc-300' : 'text-zinc-600'}`}>
                      {bio.desc}
                    </p>
                  </div>

                  <div className={`mt-4 pt-3 border-t flex flex-wrap gap-1.5 ${seleccionado ? 'border-white/10' : 'border-zinc-100'}`}>
                    {bio.puntos.map((p, i) => (
                      <span
                        key={i}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg ${
                          seleccionado ? 'bg-white/10 text-zinc-200' : 'bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* PESTAÑAS DE EXPLORACIÓN */}
        <div className="flex gap-2 overflow-x-auto pb-1 border-b border-zinc-200">
          {[
            { id: 'todo', label: 'Todo mi Plan' },
            { id: 'gyms', label: `Gimnasios Perú (${gimnasios.length})` },
            { id: 'rutinas', label: 'Rutina & Torneos' },
            { id: 'guias', label: `Tutoriales y consejos (${tutoriales.length})` },
            { id: 'tienda', label: `Suplementos Cusco (${productos.length})` }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTabActiva(t.id)}
              className={`px-4 py-2.5 rounded-t-xl text-xs font-extrabold transition cursor-pointer whitespace-nowrap ${
                tabActiva === t.id
                  ? 'bg-red-600 text-white'
                  : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200/70'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {(tabActiva === 'todo' || tabActiva === 'guias') && <MiPlan perfil={perfil} tutoriales={tutoriales} />}

        {/* SECCIÓN GIMNASIOS + MAPA SOLO DE PERÚ */}
        {(tabActiva === 'todo' || tabActiva === 'gyms') && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2 text-zinc-950">
                  <MapPin className="w-5 h-5 text-red-600" />
                  Gimnasios en Perú (hasta S/ {perfil.presupuesto_mensual}/mes)
                </h2>
                <p className="text-xs text-zinc-500">
                  Haz clic en "Ver mapa" de cualquier gimnasio para ubicarlo en el mapa del Perú
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={activarGPS}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                    gpsStatus === 'active'
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'bg-white border border-zinc-300 text-zinc-900 hover:border-red-600'
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  {gpsStatus === 'loading'
                    ? 'Ubicando en Perú...'
                    : gpsStatus === 'active'
                    ? 'GPS Perú Activo'
                    : 'Ordenar por cercanía (GPS)'}
                </button>

                <button
                  onClick={() => setModalNuevoGym(true)}
                  className="flex items-center gap-1.5 bg-zinc-950 hover:bg-zinc-800 text-white px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition"
                >
                  <Plus className="w-4 h-4 text-red-500" /> Sugerir Gimnasio
                </button>
              </div>
            </div>

            {gimnasiosConGPS.length === 0 ? (
              <div className="bg-white border border-zinc-200 rounded-3xl p-8 text-center text-sm text-zinc-500">
                No hay gimnasios con tarifa menor o igual a S/ {perfil.presupuesto_mensual}. Amplía tu presupuesto en{' '}
                <strong>Medidas</strong>.
              </div>
            ) : (
              <>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={gymBusca}
                  onChange={(e) => setGymBusca(e.target.value)}
                  placeholder="Buscar por nombre o dirección"
                  className="flex-1 min-w-52 bg-white border border-zinc-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-red-600"
                />
                {['Todos', ...new Set(gimnasiosConGPS.map((g) => g.categoria_precio))].map((c) => (
                  <button key={c} onClick={() => setGymCat(c)} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${gymCat === c ? 'bg-zinc-950 text-white' : 'bg-white border border-zinc-200'}`}>{c}</button>
                ))}
                <button onClick={() => setGymBaratos(!gymBaratos)} aria-pressed={gymBaratos} className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${gymBaratos ? 'bg-red-600 text-white' : 'bg-white border border-zinc-200'}`}>Más baratos primero</button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
                  {!filtrarGyms(gimnasiosConGPS).length && <p className="sm:col-span-2 text-sm text-zinc-500">Ningún gimnasio coincide con tu búsqueda.</p>}
                  {filtrarGyms(gimnasiosConGPS).map((gym) => {
                    const esSeleccionado = gymMapaActivo?.id_gimnasio === gym.id_gimnasio;
                    return (
                      <div
                        key={gym.id_gimnasio}
                        onClick={() => irAlMapaDelGimnasio(gym)}
                        className={`bg-white rounded-3xl p-5 border-2 transition cursor-pointer flex flex-col justify-between ${
                          esSeleccionado
                            ? 'border-red-600 shadow-lg'
                            : 'border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider bg-zinc-950 text-white px-2.5 py-0.5 rounded-full">
                              {gym.categoria_precio}
                            </span>
                            {gym.distanciaKm && (
                              <span className="text-[11px] font-extrabold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Compass className="w-3 h-3" /> a {gym.distanciaKm} km
                              </span>
                            )}
                          </div>

                          <h3 className="text-base font-extrabold text-zinc-950 mt-2.5">{gym.nombre}</h3>
                          <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" /> {gym.direccion}
                          </p>
                          <p className="text-xs text-zinc-600 mt-2.5 line-clamp-2">{gym.descripcion}</p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <div>
                            <span className="text-xl font-extrabold text-zinc-950">
                              S/ {Number(gym.precio_mensual).toFixed(0)}
                            </span>
                            <span className="text-[11px] text-zinc-400"> / mes</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              irAlMapaDelGimnasio(gym);
                            }}
                            className="text-xs font-extrabold bg-red-50 hover:bg-red-600 text-red-600 hover:text-white px-3 py-1.5 rounded-xl transition flex items-center gap-1 cursor-pointer"
                          >
                            Ver mapa <MapPin className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div
                  ref={mapaSectionRef}
                  className="lg:col-span-5 bg-zinc-950 text-white rounded-3xl overflow-hidden border-2 border-zinc-800 flex flex-col shadow-xl self-start lg:sticky lg:top-24"
                >
                  <div className="p-5 flex items-center justify-between border-b border-white/10">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-red-500">
                        Mapa GPS • Perú
                      </span>
                      <h3 className="text-base font-extrabold mt-0.5">
                        {gymMapaActivo?.nombre || 'Cusco, Perú'}
                      </h3>
                      <p className="text-xs text-zinc-400">{gymMapaActivo?.direccion}</p>
                    </div>
                    {gymMapaActivo && (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          `${gymMapaActivo.nombre} ${gymMapaActivo.direccion} Peru`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-xl text-xs font-extrabold transition shrink-0"
                      >
                        Abrir Ruta <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <div className="w-full h-80 lg:h-[26rem] bg-zinc-900">
                    {gymMapaActivo?.coords && (
                      <iframe
                        key={`${gymMapaActivo.id_gimnasio}-${gymMapaActivo.coords.lat}-${gymMapaActivo.coords.lng}`}
                        title={`Mapa Perú - ${gymMapaActivo.nombre}`}
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        loading="lazy"
                        src={`https://www.openstreetmap.org/export/embed.html?bbox=${
                          gymMapaActivo.coords.lng - 0.005
                        }%2C${gymMapaActivo.coords.lat - 0.004}%2C${
                          gymMapaActivo.coords.lng + 0.005
                        }%2C${gymMapaActivo.coords.lat + 0.004}&layer=mapnik&marker=${
                          gymMapaActivo.coords.lat
                        }%2C${gymMapaActivo.coords.lng}`}
                      />
                    )}
                  </div>
                </div>
              </div>
              </>
            )}
          </section>
        )}

        {/* SECCIÓN RUTINAS Y COMPETENCIAS */}
        {(tabActiva === 'todo' || tabActiva === 'rutinas') && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-extrabold flex items-center gap-2 text-zinc-950">
                  <Flame className="w-5 h-5 text-red-600" />
                  Tu Rutina Semanal Recomendada
                </h2>
                <span className="text-xs font-extrabold bg-zinc-950 text-white px-3 py-1 rounded-full">
                  {perfil.biotipo.nombre} • {perfil.nivel.nombre}
                </span>
              </div>

              {rutinas.length > 0 ? (
                rutinas.map((r) => (
                  <div key={r.id_rutina} className="space-y-4">
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
                      <h3 className="font-extrabold text-zinc-950">{r.nombre}</h3>
                      <p className="text-xs text-zinc-700 mt-0.5">
                        Frecuencia: <strong>{r.dias_semana} días/semana</strong> • Objetivo: <strong>{r.objetivo}</strong>
                      </p>
                    </div>
                    <div className="space-y-2.5">
                      {r.contenido.split('|').map((dia, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 font-medium"
                        >
                          {dia.trim()}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="space-y-4">
                  <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
                    <h3 className="font-extrabold text-zinc-950">{rutinaRespaldo.nombre}</h3>
                    <p className="text-xs text-zinc-700 mt-0.5">
                      Frecuencia: <strong>{rutinaRespaldo.dias_semana} días/semana</strong> • Objetivo:{' '}
                      <strong>{rutinaRespaldo.objetivo}</strong> • Enfoque: <strong>{perfil.zona_muscular}</strong>
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    {rutinaRespaldo.dias.map((dia, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 font-medium"
                      >
                        {dia}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm">
                <h2 className="text-lg font-extrabold flex items-center gap-2 mb-4 text-zinc-950">
                  <Trophy className="w-5 h-5 text-red-600" />
                  Competencias y Eventos en Perú
                </h2>
                <div className="space-y-3">
                  {competencias.map((c) => (
                    <div key={c.id_competencia} className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-extrabold text-sm text-zinc-950">{c.nombre}</h3>
                        <span className="text-[11px] font-bold text-zinc-600 bg-white px-2 py-0.5 rounded-md border border-zinc-200">
                          {c.ciudad}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 mt-1">{c.descripcion}</p>
                      {c.esApto ? (
                        <button
                          type="button"
                          onClick={() => {
                            setCompetenciaSeleccionada(c);
                            setInscripcionEnviada(false);
                          }}
                          className="w-full mt-3 text-xs font-extrabold px-3 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white flex items-center justify-between transition cursor-pointer"
                        >
                          <span>{c.mensajeEstado} — Postular ahora</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <div className="mt-3 text-xs font-extrabold px-3 py-2 rounded-xl bg-zinc-200 text-zinc-800">
                          {c.mensajeEstado}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </section>
        )}

        {/* SECCIÓN TIENDA Y SUPLEMENTACIÓN CON FOTOS Y TIENDAS REALES DE CUSCO */}
        {(tabActiva === 'todo' || tabActiva === 'tienda') && (
          <section>
            <div className="mb-4">
              <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2 text-zinc-950">
                <ShoppingBag className="w-5 h-5 text-red-600" />
                Suplementación, Hidratación e Indumentaria en Cusco
              </h2>
              <p className="text-xs text-zinc-500">
                Disponibles en tiendas reales de Cusco (Real Plaza Cusco, Wanchaq y Av. Perú)
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...productos].sort((a, b) => {
                const afin = (x) => (x.id_biotipo === perfil.id_biotipo) + (x.id_nivel === perfil.id_nivel) + (Number(x.en_oferta ? x.precio_oferta : x.precio) <= Number(perfil.presupuesto_mensual));
                return afin(b) - afin(a);
              }).map((prod, index) => {
                const tiendaReal = TIENDAS_REALES_CUSCO[index % TIENDAS_REALES_CUSCO.length];
                const tiendaNombre =
                  prod.tienda?.nombre && !prod.tienda.nombre.includes('Fit Store')
                    ? prod.tienda.nombre
                    : tiendaReal.nombre;
                const tiendaDireccion = prod.tienda?.direccion || tiendaReal.direccion;
                const tiendaWeb = prod.tienda?.sitio_web || prod.tienda?.url || tiendaReal.web;
                const tiendaMapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${tiendaNombre} ${tiendaDireccion} Cusco Peru`
                )}`;
                const fotoUrl = prod.imagen_url || obtenerFotoProductoReal(prod.nombre, prod.tipo);

                return (
                  <div
                    key={prod.id_producto}
                    className="bg-white border border-zinc-200 rounded-3xl overflow-hidden flex flex-col justify-between hover:border-zinc-400 hover:shadow-md transition"
                  >
                    <div>
                      <div className="relative h-52 w-full bg-white border-b border-zinc-100 flex items-center justify-center p-4">
  <img
    src={fotoUrl}
    alt={prod.nombre}
    className="max-h-full max-w-full object-contain transition-transform duration-300 hover:scale-105"
  />
  <div className="absolute top-3 left-3 right-3 flex justify-between items-center">
    <span className="text-[11px] font-bold bg-zinc-950 text-white px-3 py-1 rounded-full">
      {prod.tipo}
    </span>
    {prod.en_oferta && (
      <span className="text-[11px] font-extrabold bg-red-600 text-white px-2.5 py-0.5 rounded-full shadow-sm">
        OFERTA
      </span>
    )}
  </div>
</div>

                      <div className="p-5 pb-2">
                        <h3 className="text-base font-extrabold text-zinc-950">{prod.nombre}</h3>
                        {(prod.id_biotipo === perfil.id_biotipo || prod.id_nivel === perfil.id_nivel) && !(perfil.edad < 18 && prod.tipo === 'Suplemento') && (
                          <span className="inline-block mt-1.5 text-[11px] font-extrabold text-red-600 bg-red-50 rounded-full px-2.5 py-0.5">
                            Va con tu {prod.id_biotipo === perfil.id_biotipo ? 'biotipo' : 'nivel'}
                          </span>
                        )}
                        <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">{prod.descripcion}</p>
                        {prod.calorias !== null && (
                          <div className="mt-3 bg-zinc-50 border border-zinc-200 rounded-xl p-2.5 text-[11px] text-zinc-800">
                            <strong>{prod.calorias} kcal</strong> • {prod.dosis_recomendada}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-5 pt-3 border-t border-zinc-100 mt-3 space-y-3">
                      <div className="flex justify-between items-end gap-2">
                        <div>
                          {prod.en_oferta ? (
                            <div className="flex items-baseline gap-2">
                              <span className="text-xl font-extrabold text-red-600">
                                S/ {Number(prod.precio_oferta).toFixed(2)}
                              </span>
                              <span className="text-xs line-through text-zinc-400">
                                S/ {Number(prod.precio).toFixed(2)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xl font-extrabold text-zinc-950">
                              S/ {Number(prod.precio).toFixed(2)}
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] font-extrabold text-zinc-800 block">
                            {tiendaNombre}
                          </span>
                          <span className="text-[10px] text-zinc-400">{tiendaDireccion}</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <a
                          href={tiendaWeb}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 py-2.5 px-3 rounded-xl bg-zinc-950 hover:bg-red-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                        >
                          <Globe className="w-3.5 h-3.5" /> Ir a tienda
                        </a>
                        <a
                          href={tiendaMapa}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 py-2.5 px-3 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                        >
                          <MapPin className="w-3.5 h-3.5" /> Ubicación Cusco
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* MODAL: INSCRIPCIÓN A COMPETENCIA */}
      {competenciaSeleccionada && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-zinc-200">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-extrabold uppercase text-red-600">Pre-inscripción Oficial</span>
              <button
                onClick={() => setCompetenciaSeleccionada(null)}
                className="p-1 text-zinc-400 hover:text-zinc-950 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <h3 className="font-extrabold text-lg text-zinc-950">{competenciaSeleccionada.nombre}</h3>
            <p className="text-xs text-zinc-600 mt-1">{competenciaSeleccionada.descripcion}</p>

            {inscripcionEnviada ? (
              <div className="mt-4 p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-zinc-900 space-y-2">
                <p className="font-extrabold text-red-600">¡Pre-inscripción registrada con éxito!</p>
                <p>
                  Atleta: <strong>{perfil.usuario.nombre} {perfil.usuario.apellido}</strong> ({perfil.biotipo.nombre} • {perfil.meses_progreso} meses)
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${competenciaSeleccionada.nombre} ${competenciaSeleccionada.ciudad} Peru`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 mt-2 font-extrabold text-red-600 underline"
                >
                  <MapPin className="w-3.5 h-3.5" /> Ver sede del evento en Google Maps
                </a>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-700 space-y-1">
                  <p><strong>Participante:</strong> {perfil.usuario.nombre} {perfil.usuario.apellido}</p>
                  <p><strong>Constancia verificada:</strong> {perfil.meses_progreso} meses ({perfil.nivel.nombre})</p>
                  <p><strong>Sede:</strong> {competenciaSeleccionada.ciudad}, Perú</p>
                </div>
                <button
                  type="button"
                  onClick={() => setInscripcionEnviada(true)}
                  className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs cursor-pointer transition"
                >
                  Confirmar mi participación
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHATBOT FLOTANTE DE ASISTENCIA KALLPAFIT */}
      <div className="fixed bottom-5 right-5 z-40">
        {chatAbierto ? (
          <div className="w-80 sm:w-96 bg-white border-2 border-zinc-950 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-zinc-950 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-red-600 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold">Asistente KALLPAFIT</h4>
                  <span className="text-[10px] text-red-400 font-semibold">● En línea • Guía del Proyecto</span>
                </div>
              </div>
              <button
                onClick={() => setChatAbierto(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 h-72 overflow-y-auto space-y-3 bg-zinc-50 text-xs">
              {mensajesChat.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.de === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl whitespace-pre-line leading-relaxed ${
                      m.de === 'user'
                        ? 'bg-red-600 text-white font-semibold rounded-br-none'
                        : 'bg-white border border-zinc-200 text-zinc-800 rounded-bl-none shadow-2xs'
                    }`}
                  >
                    {m.texto}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <div className="px-3 py-2 bg-white border-t border-zinc-100 flex gap-1.5 overflow-x-auto">
              {['Mi IMC', 'Gimnasios Perú', 'Mi rutina', 'Suplementos', 'Competencias'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => enviarMensajeChat(chip)}
                  className="text-[10px] font-extrabold bg-zinc-100 hover:bg-red-600 hover:text-white text-zinc-800 px-2.5 py-1 rounded-full whitespace-nowrap transition cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                enviarMensajeChat();
              }}
              className="p-3 bg-white border-t border-zinc-200 flex gap-2"
            >
              <input
                type="text"
                placeholder="Pregúntame sobre tu plan..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-zinc-300 text-xs focus:outline-none focus:border-red-600"
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl bg-zinc-950 hover:bg-red-600 text-white transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <button
            onClick={() => setChatAbierto(true)}
            className="flex items-center gap-2.5 bg-zinc-950 hover:bg-red-600 text-white px-5 py-3.5 rounded-full shadow-2xl border-2 border-red-600 font-extrabold text-xs transition cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-red-500" />
            Asistente KALLPAFIT
          </button>
        )}
      </div>

      {/* MODAL: ACTUALIZAR MEDIDAS */}
      {modalEditar && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-zinc-200">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-extrabold text-lg text-zinc-950">Actualizar mis medidas</h3>
                <p className="text-xs text-zinc-500">Recalcularemos tu IMC y recomendaciones</p>
              </div>
              <button onClick={() => setModalEditar(false)} className="p-1 text-zinc-400 hover:text-zinc-950 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleGuardarMedidas} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Estatura (cm)</label>
                  <input
                    type="number"
                    required
                    value={editForm.estatura_cm}
                    onChange={(e) => setEditForm({ ...editForm, estatura_cm: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Peso actual (kg)</label>
                  <input
                    type="number"
                    required
                    value={editForm.peso_kg}
                    onChange={(e) => setEditForm({ ...editForm, peso_kg: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Presupuesto Mensual (S/)</label>
                  <input
                    type="number"
                    required
                    value={editForm.presupuesto_mensual}
                    onChange={(e) => setEditForm({ ...editForm, presupuesto_mensual: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Ocupación</label>
                  <input
                    type="text"
                    value={editForm.ocupacion}
                    onChange={(e) => setEditForm({ ...editForm, ocupacion: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Objetivo muscular</label>
                <input
                  type="text"
                  value={editForm.zona_muscular}
                  onChange={(e) => setEditForm({ ...editForm, zona_muscular: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm cursor-pointer mt-2"
              >
                Guardar cambios
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: SUGERIR GIMNASIO (SOLO PERÚ) */}
      {modalNuevoGym && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-zinc-200">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-extrabold text-lg text-zinc-950">Sugerir Gimnasio en Perú</h3>
                <p className="text-xs text-zinc-500">Se ubicará automáticamente en el mapa del Perú</p>
              </div>
              <button onClick={() => setModalNuevoGym(false)} className="p-1 text-zinc-400 hover:text-zinc-950 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCrearGym} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Nombre del Gimnasio</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Cusco Athletic Club"
                  value={gymForm.nombre}
                  onChange={(e) => setGymForm({ ...gymForm, nombre: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Ciudad (Perú)</label>
                  <select
                    value={gymForm.ciudad}
                    onChange={(e) => setGymForm({ ...gymForm, ciudad: e.target.value })}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white"
                  >
                    <option value="Cusco">Cusco</option>
                    <option value="Lima">Lima</option>
                    <option value="Arequipa">Arequipa</option>
                    <option value="Trujillo">Trujillo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Distrito / Zona</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Wanchaq"
                    value={gymForm.distrito}
                    onChange={(e) => setGymForm({ ...gymForm, distrito: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Tarifa (S/)</label>
                  <input
                    type="number"
                    required
                    value={gymForm.precio_mensual}
                    onChange={(e) => setGymForm({ ...gymForm, precio_mensual: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Equipamiento y servicios</label>
                <input
                  type="text"
                  placeholder="Ej. Zona de pesas libre, cardio y asesoría"
                  value={gymForm.descripcion}
                  onChange={(e) => setGymForm({ ...gymForm, descripcion: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-zinc-950 hover:bg-red-600 text-white font-extrabold text-sm cursor-pointer mt-2 transition"
              >
                Guardar y ubicar en mapa
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}