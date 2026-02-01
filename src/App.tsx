import React, { useState, useEffect } from 'react';
import { db, auth } from './firebase.js';
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from 'firebase/auth';

// --- ⚙️ CONFIGURACIÓN GLOBAL ---
const CAPACIDAD_POR_HUECO = 2;
const ADMIN_EMAIL = 'extraescolares@sanbuenaventura.org';

// --- 🖼️ IMÁGENES ---
const IMG_ESCUDO = 'https://i.ibb.co/JRz06Sym/San-uenaventura.png';
const IMG_PRINCIPAL = 'https://i.ibb.co/HLt30jVK/20241210-084606.jpg';
const IMG_GALERIA_1 = 'https://i.ibb.co/hRsG3xQy/20241210-084829.jpg';
const IMG_GALERIA_2 = 'https://i.ibb.co/FkkTzkQT/20241210-083418.jpg';

// --- DATOS: CURSOS ---
const LISTA_CURSOS = [
  { val: 'INF3', label: 'Infantil 3 Años' },
  { val: 'INF4', label: 'Infantil 4 Años' },
  { val: 'INF5', label: 'Infantil 5 Años' },
  { val: '1PRI', label: '1º Primaria' },
  { val: '2PRI', label: '2º Primaria' },
  { val: '3PRI', label: '3º Primaria' },
  { val: '4PRI', label: '4º Primaria' },
  { val: '5PRI', label: '5º Primaria' },
  { val: '6PRI', label: '6º Primaria' },
  { val: '1ESO', label: '1º ESO' },
  { val: '2ESO', label: '2º ESO' },
  { val: '3ESO', label: '3º ESO' },
  { val: '4ESO', label: '4º ESO' },
  { val: '1BACH', label: '1º Bachillerato' },
  { val: '2BACH', label: '2º Bachillerato' },
  { val: 'ADULTO', label: 'Adulto / +16 Años' },
];

// --- DATOS: ACTIVIDADES (Información Completa Restaurada) ---
const OFERTA_ACTIVIDADES = [
  {
    id: 'chapoteo',
    nombre: '🚼 Chapoteo (16:00 - 17:00)',
    cursos: ['INF3', 'INF4', 'INF5'],
    requierePrueba: false,
    diasResumen: 'L, M, X, J o V',
    descripcion:
      '💧 Actividad de iniciación al medio acuático para Infantil. 🎲 Juegos en el agua para disfrutar, familiarizarse y perder el miedo.\n⏰ Horario fijo: 16:00 - 17:00.',
    aviso:
      '⚠️ La actividad requiere un mínimo de 5 participantes para su realización.',
    opciones: [
      {
        dias: 'Lunes',
        horario: '16:00 - 17:00',
        precio: '45€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Martes',
        horario: '16:00 - 17:00',
        precio: '45€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Miércoles',
        horario: '16:00 - 17:00',
        precio: '45€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Jueves',
        horario: '16:00 - 17:00',
        precio: '45€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Viernes',
        horario: '16:00 - 17:00',
        precio: '45€/mes',
        etiqueta: '1 día',
      },
    ],
  },
  {
    id: 'primaria_1615',
    nombre: '🏅 Natación Primaria (16:15 - 17:15)',
    cursos: ['1PRI', '2PRI', '3PRI', '4PRI', '5PRI', '6PRI'],
    requierePrueba: true,
    diasResumen: 'L-X, M-J o días sueltos',
    descripcion:
      '🏊 Para alumnos de 1º a 6º de Primaria. 🎯 Trabajo por niveles, con objetivos técnicos y recreativos.\n⏰ Recogida 16:15 en portón azul. Salida 17:15.',
    aviso:
      '⚠️ La actividad requiere un mínimo de 6 participantes para su realización.',
    opciones: [
      {
        dias: 'Lunes y Miércoles',
        horario: '16:15 - 17:15',
        precio: '65€/mes',
        etiqueta: 'Pack 2 días',
      },
      {
        dias: 'Martes y Jueves',
        horario: '16:15 - 17:15',
        precio: '65€/mes',
        etiqueta: 'Pack 2 días',
      },
      {
        dias: 'Solo Lunes',
        horario: '16:15 - 17:15',
        precio: '45€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Martes',
        horario: '16:15 - 17:15',
        precio: '45€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Miércoles',
        horario: '16:15 - 17:15',
        precio: '45€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Jueves',
        horario: '16:15 - 17:15',
        precio: '45€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Viernes',
        horario: '16:15 - 17:15',
        precio: '45€/mes',
        etiqueta: '1 día',
      },
    ],
  },
  {
    id: 'waterpolo',
    nombre: '🤽‍♂️ Waterpolo 3º-6º Primaria (17:30 - 18:30)',
    cursos: ['3PRI', '4PRI', '5PRI', '6PRI'],
    requierePrueba: false,
    diasResumen: 'L-X o V',
    descripcion:
      '💦 Iniciación al waterpolo adaptada a cada edad. ⚽ Trabajo en equipo, lanzamientos y diversión garantizada.\n⏰ Horario fijo: 17:30 - 18:30.',
    aviso:
      '⚠️ La actividad requiere un mínimo de 7 participantes para su realización.',
    opciones: [
      {
        dias: 'Lunes y Miércoles',
        horario: '17:30 - 18:30',
        precio: '60€/mes',
        etiqueta: 'Pack 2 días',
      },
      {
        dias: 'Solo Lunes',
        horario: '17:30 - 18:30',
        precio: '45€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Miércoles',
        horario: '17:30 - 18:30',
        precio: '45€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Viernes',
        horario: '17:30 - 18:30',
        precio: '45€/mes',
        etiqueta: '1 día',
      },
    ],
  },
  {
    id: 'adultos',
    nombre: '👨‍👩‍👧 Natación Adultos (Horario Variable)',
    cursos: ['ADULTO'],
    requierePrueba: false,
    diasResumen: 'L-X-V (18:00) | M-J (18:30)',
    descripcion:
      '✨ Clases para adultos que quieran mantenerse activos o mejorar su estilo.\n🕓 Lunes, Miércoles, Viernes: 18:00 - 18:30.\n🕕 Martes, Jueves: 18:30 - 19:00.',
    aviso:
      '⚠️ La actividad requiere un mínimo de 4 participantes para su realización.',
    opciones: [
      {
        dias: 'Lunes y Miércoles',
        horario: '18:00 - 18:30',
        precio: '50€/mes',
        etiqueta: 'Pack 2 días',
      },
      {
        dias: 'Martes y Jueves',
        horario: '18:30 - 19:00',
        precio: '50€/mes',
        etiqueta: 'Pack 2 días',
      },
      {
        dias: 'Solo Lunes',
        horario: '18:00 - 18:30',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Martes',
        horario: '18:30 - 19:00',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Miércoles',
        horario: '18:00 - 18:30',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Jueves',
        horario: '18:30 - 19:00',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Viernes',
        horario: '18:00 - 18:30',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
    ],
  },
  {
    id: 'niveles_123',
    nombre: '🐟 Natación 1º-3º Primaria (17:30 - 18:00)',
    cursos: ['1PRI', '2PRI', '3PRI'],
    requierePrueba: true,
    diasResumen: 'L-X, M-J o días sueltos',
    descripcion:
      '🧒 Sesiones breves, dinámicas y muy seguras para avanzar en autonomía acuática.\n⏰ Horario fijo: 17:30 - 18:00.',
    aviso:
      '⚠️ La actividad requiere un mínimo de 4 participantes para su realización.',
    opciones: [
      {
        dias: 'Lunes y Miércoles',
        horario: '17:30 - 18:00',
        precio: '50€/mes',
        etiqueta: 'Pack 2 días',
      },
      {
        dias: 'Martes y Jueves',
        horario: '17:30 - 18:00',
        precio: '50€/mes',
        etiqueta: 'Pack 2 días',
      },
      {
        dias: 'Solo Lunes',
        horario: '17:30 - 18:00',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Martes',
        horario: '17:30 - 18:00',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Miércoles',
        horario: '17:30 - 18:00',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Jueves',
        horario: '17:30 - 18:00',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Viernes',
        horario: '17:30 - 18:00',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
    ],
  },
  {
    id: 'niveles_456',
    nombre: '🏊 Natación 4º-6º Primaria (Horario Variable)',
    cursos: ['4PRI', '5PRI', '6PRI'],
    requierePrueba: true,
    diasResumen: 'L-X-V (1h) | M-J (30min)',
    descripcion:
      '🚀 Para quienes quieren seguir mejorando técnica y condición física. \n🕓 Lunes, Miércoles, Viernes: 17:30 - 18:30 (1 hora). \n🕕 Martes, Jueves: 18:00 - 18:30 (30 min).',
    aviso:
      '⚠️ La actividad requiere un mínimo de 4 participantes para su realización.',
    opciones: [
      {
        dias: 'Lunes y Miércoles',
        horario: '17:30 - 18:30',
        precio: '50€/mes',
        etiqueta: 'Pack 2 días',
      },
      {
        dias: 'Martes y Jueves',
        horario: '18:00 - 18:30',
        precio: '50€/mes',
        etiqueta: 'Pack 2 días',
      },
      {
        dias: 'Solo Lunes',
        horario: '17:30 - 18:30',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Martes',
        horario: '18:00 - 18:30',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Miércoles',
        horario: '17:30 - 18:30',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Jueves',
        horario: '18:00 - 18:30',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Viernes',
        horario: '17:30 - 18:30',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
    ],
  },
  {
    id: 'eso_bach',
    nombre: '🎓 Natación ESO y Bachillerato (Tarde o Mediodía)',
    cursos: ['1ESO', '2ESO', '3ESO', '4ESO', '1BACH', '2BACH'],
    requierePrueba: true,
    diasResumen: 'L-X (Tarde) o V (Mediodía)',
    descripcion:
      '🧠 Sesiones específicas para adolescentes, con técnica, mantenimiento o preparación física.\n🌙 Tardes: Lunes/Miércoles 18:30 - 19:00.\n☀️ Mediodía: Viernes 14:15 - 15:00.',
    aviso:
      '⚠️ La actividad requiere un mínimo de 4 participantes para su realización.',
    opciones: [
      {
        dias: 'Lunes y Miércoles (Tarde)',
        horario: '18:30 - 19:00',
        precio: '50€/mes',
        etiqueta: 'Pack 2 días',
      },
      {
        dias: 'Solo Lunes (Tarde)',
        horario: '18:30 - 19:00',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Miércoles (Tarde)',
        horario: '18:30 - 19:00',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Viernes (Mediodía)',
        horario: '14:15 - 15:00',
        precio: '37€/mes',
        etiqueta: '1 día',
      },
    ],
  },
  {
    id: 'aquagym',
    nombre: '💧 Aquagym (17:30 - 18:15)',
    cursos: ['ADULTO', '1BACH', '2BACH'],
    requierePrueba: false,
    diasResumen: 'M y J',
    descripcion:
      '🌊 Actividad acuática de bajo impacto ideal para mantenerse en forma sin sobrecargar las articulaciones.\n⏰ Martes y jueves de 17:30 - 18:15.',
    aviso:
      '⚠️ La actividad requiere un mínimo de 5 participantes para su realización.',
    opciones: [
      {
        dias: 'Martes y Jueves',
        horario: '17:30 - 18:15',
        precio: '50€/mes',
        etiqueta: 'Pack 2 días',
      },
    ],
  },
  {
    id: 'nado_libre',
    nombre: '🧘 Nado Libre (18:30 - 19:00)',
    cursos: ['ADULTO', '1BACH', '2BACH'],
    requierePrueba: false,
    diasResumen: 'L, X, V',
    descripcion:
      '🎧 Sin monitor, para jóvenes y adultos que prefieren nadar a su ritmo. 🌙 Ideal para relajarse al final del día.\n⏰ Lunes, Miércoles y Viernes de 18:30 a 19:00.',
    aviso:
      '⚠️ La actividad requiere un mínimo de 2 participantes para su realización.',
    opciones: [
      {
        dias: 'Solo Lunes',
        horario: '18:30 - 19:00',
        precio: '25€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Miércoles',
        horario: '18:30 - 19:00',
        precio: '25€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Solo Viernes',
        horario: '18:30 - 19:00',
        precio: '25€/mes',
        etiqueta: '1 día',
      },
      {
        dias: 'Lunes y Miércoles',
        horario: '18:30 - 19:00',
        precio: '35€/mes',
        etiqueta: 'Pack 2 días',
      },
    ],
  },
];

// --- HELPERS ---
const getNextMondays = () => {
  const dates = [];
  let d = new Date();
  d.setDate(d.getDate() + ((1 + 7 - d.getDay()) % 7));
  d.setHours(12, 0, 0, 0);
  for (let i = 0; i < 4; i++) {
    dates.push(new Date(d));
    d.setDate(d.getDate() + 7);
  }
  return dates;
};
const getDateId = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(date.getDate()).padStart(2, '0')}`;
const getHumanDate = (date) =>
  date.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
const enviarEmailConfirmacion = (email, alumno, cita) => {
  alert(
    `📧 CONFIRMACIÓN DE ENVÍO:\n\nSe ha enviado un correo a: ${email}\n\n"Hola, la cita para la prueba de nivel de ${alumno} ha sido confirmada para el ${cita}. Lugar: Portón Azul."`
  );
};

// -----------------------------------------------------------------------------
// COMPONENTES PRINCIPALES
// -----------------------------------------------------------------------------

const LandingPage = ({ setView }) => {
  const [tab, setTab] = useState('actividades');
  return (
    <div className="font-sans text-gray-800 bg-white min-h-screen flex flex-col">
      <div className="relative h-[480px] flex items-center justify-center text-white overflow-hidden bg-black shrink-0">
        <div className="absolute inset-0">
          <img
            src={IMG_PRINCIPAL}
            className="w-full h-full object-cover opacity-60"
            alt="Piscina"
          />
        </div>
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <div className="mb-6 flex justify-center">
            <img
              src={IMG_ESCUDO}
              className="h-28 md:h-36 w-auto drop-shadow-2xl"
              alt="Escudo"
            />
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4 tracking-tight drop-shadow-md">
            Escuela de Natación <br /> San Buenaventura
          </h1>
          <button
            onClick={() => setView('login')}
            className="bg-white text-blue-900 px-8 py-3 rounded-full font-bold text-lg hover:bg-blue-50 transition shadow-lg mt-6"
          >
            Acceder al Área Privada
          </button>
        </div>
      </div>
      <div className="sticky top-0 z-40 bg-white shadow-md border-b border-gray-200">
        <div className="max-w-4xl mx-auto flex">
          <button
            onClick={() => setTab('actividades')}
            className={`flex-1 py-4 text-center font-bold text-sm md:text-base transition border-b-4 ${
              tab === 'actividades'
                ? 'border-blue-600 text-blue-800 bg-blue-50'
                : 'border-transparent text-gray-500 hover:text-blue-600'
            }`}
          >
            🏊 ACTIVIDADES
          </button>
          <button
            onClick={() => setTab('info')}
            className={`flex-1 py-4 text-center font-bold text-sm md:text-base transition border-b-4 ${
              tab === 'info'
                ? 'border-orange-500 text-orange-900 bg-orange-50'
                : 'border-transparent text-gray-500 hover:text-orange-600'
            }`}
          >
            ℹ️ INFO Y NORMAS
          </button>
          <button
            onClick={() => setTab('instalaciones')}
            className={`flex-1 py-4 text-center font-bold text-sm md:text-base transition border-b-4 ${
              tab === 'instalaciones'
                ? 'border-green-600 text-green-800 bg-green-50'
                : 'border-transparent text-gray-500 hover:text-green-600'
            }`}
          >
            📸 INSTALACIONES
          </button>
        </div>
      </div>
      <div className="flex-1 bg-gray-50 py-10">
        <div className="max-w-6xl mx-auto px-6">
          {tab === 'actividades' && (
            <div className="animate-fade-in grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {OFERTA_ACTIVIDADES.map((act) => (
                <div
                  key={act.id}
                  className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-xl transition duration-300 flex flex-col"
                >
                  <div className="bg-blue-600 p-4">
                    <h3 className="text-white font-bold text-lg">
                      {act.nombre}
                    </h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="bg-blue-800 text-white text-xs px-2 py-1 rounded font-mono">
                        📅 {act.diasResumen}
                      </span>
                      {act.requierePrueba && (
                        <span className="bg-red-500 text-white text-xs px-2 py-1 rounded font-bold">
                          ❗ Requiere Prueba
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-gray-600 text-sm mb-4 flex-1 whitespace-pre-line">
                      {act.descripcion}
                    </p>
                    <div className="bg-yellow-50 border border-yellow-200 p-3 rounded text-xs text-yellow-800 mb-4 font-medium flex items-start gap-2">
                      <span>⚠️</span> <span>{act.aviso}</span>
                    </div>
                    <div className="space-y-2 border-t pt-3">
                      <p className="text-xs font-bold text-gray-400 uppercase">
                        Precios:
                      </p>
                      <div className="text-sm text-gray-800 font-bold">
                        {act.opciones.some((o) =>
                          o.etiqueta.includes('1 día')
                        ) && (
                          <p>
                            • 1 día/sem:{' '}
                            <span className="text-blue-600">
                              Desde{' '}
                              {
                                act.opciones.find((o) =>
                                  o.etiqueta.includes('1 día')
                                )?.precio
                              }
                            </span>
                          </p>
                        )}
                        {act.opciones.some((o) =>
                          o.etiqueta.includes('2 días')
                        ) && (
                          <p>
                            • 2 días/sem:{' '}
                            <span className="text-blue-600">
                              {
                                act.opciones.find((o) =>
                                  o.etiqueta.includes('2 días')
                                )?.precio
                              }
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {tab === 'info' && (
            <div className="animate-fade-in space-y-10">
              <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
                <div className="bg-blue-600 p-4 text-white font-bold text-lg flex items-center gap-2">
                  🎒 Material Necesario
                </div>
                <div className="p-6 grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">👙</span>{' '}
                    <span className="font-bold text-gray-700">Bañador</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">🧼</span>{' '}
                    <span className="font-bold text-gray-700">
                      Toalla Piscina (oblig)
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">🚿</span>{' '}
                    <span className="font-bold text-gray-700">
                      Toalla Ducha (opcional)
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">🥽</span>{' '}
                    <span className="font-bold text-gray-700">Gafas</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">🩴</span>{' '}
                    <span className="font-bold text-gray-700">Chanclas</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">🎩</span>{' '}
                    <span className="font-bold text-gray-700">Gorro</span>
                  </div>
                </div>
              </div>
              <div className="grid md:grid-cols-1 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-400">
                  <h4 className="font-bold text-lg mb-2 text-blue-900">
                    👶 Infantil
                  </h4>
                  <p className="text-gray-700">
                    Los alumnos de Educación Infantil serán recogidos
                    directamente en sus aulas por los monitores, quienes también
                    se encargarán de ayudarles a cambiarse. Al finalizar la
                    clase, los niños serán entregados a sus familias con la ropa
                    de calle, en la puerta del vestuario correspondiente de la
                    piscina.
                  </p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-600">
                  <h4 className="font-bold text-lg mb-2 text-blue-900">
                    🧒 Primaria (actividades de 16:15)
                  </h4>
                  <p className="text-gray-700">
                    El monitor esperará en el portón azul al final del patio. Al
                    finalizar la clase, los niños serán entregados a sus
                    familias con la ropa de calle, en la puerta del vestuario
                    correspondiente de la piscina.
                  </p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <ul className="space-y-4 text-gray-700">
                  <li className="flex gap-4">
                    <span className="text-2xl">🕓</span>{' '}
                    <span>
                      <strong>Resto de actividades:</strong> El alumnado deberá
                      ir directamente a la piscina con suficiente antelación
                      para cambiarse, ya que la hora indicada es la de entrada
                      al agua.
                    </span>
                  </li>
                  <li className="flex gap-4">
                    <span className="text-2xl">🚪</span>{' '}
                    <span>
                      <strong>A partir de las 17:00:</strong> El acceso y la
                      salida del colegio se realizarán exclusivamente por la
                      puerta situada al final del parking.
                    </span>
                  </li>
                  <li className="flex gap-4 p-4 bg-orange-50 rounded-lg border border-orange-100">
                    <span className="text-2xl">🕰️</span>{' '}
                    <span>
                      <strong>Se ruega puntualidad</strong> a la hora de la
                      recogida de los alumnos. <br />
                      👉 En caso de llegar tarde,{' '}
                      <strong>hasta las 18:00</strong> podrán recogerlos en el
                      servicio de ampliación (aula de 5 años).
                    </span>
                  </li>
                </ul>
              </div>
              <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-8">
                <h3 className="text-2xl font-bold text-amber-800 mb-6">
                  ⚠️ Bajas y Altas
                </h3>
                <div className="grid md:grid-cols-1 gap-6">
                  <div>
                    <h4 className="font-bold text-amber-900 text-lg mb-2">
                      📅 Bajas
                    </h4>
                    <p className="text-amber-900">
                      La fecha límite para solicitar la baja de una actividad es
                      el <strong>día 25 de cada mes</strong>. Si se comunica
                      después de esa fecha, se cobrará el mes siguiente completo
                      sin posibilidad de devolución.
                    </p>
                  </div>
                  <div className="border-t border-amber-200 pt-6">
                    <h4 className="font-bold text-amber-900 text-lg mb-2">
                      🆕 Altas
                    </h4>
                    <p className="text-amber-900">
                      Si alguien se incorpora a una actividad a mitad de mes, se
                      deberá abonar el <strong>mes completo</strong>. No se
                      realizarán cobros parciales. También se podrá optar por
                      comenzar la actividad al inicio del mes siguiente.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          {tab === 'instalaciones' && (
            <div className="animate-fade-in grid md:grid-cols-2 gap-6">
              <div className="overflow-hidden rounded-xl shadow-lg h-80 relative">
                <img
                  src={IMG_GALERIA_1}
                  className="w-full h-full object-cover"
                  alt="Instalaciones 1"
                />
                <div className="absolute bottom-0 left-0 bg-black bg-opacity-60 text-white text-sm font-bold px-4 py-2">
                  Vestuarios y Accesos
                </div>
              </div>
              <div className="overflow-hidden rounded-xl shadow-lg h-80 relative">
                <img
                  src={IMG_GALERIA_2}
                  className="w-full h-full object-cover"
                  alt="Instalaciones 2"
                />
                <div className="absolute bottom-0 left-0 bg-black bg-opacity-60 text-white text-sm font-bold px-4 py-2">
                  Piscina Climatizada
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="bg-gray-900 text-gray-400 py-6 text-center text-xs mt-auto">
        <p>
          © 2024 Club Deportivo San Buenaventura. Todos los derechos reservados.
        </p>
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// PANEL DE ADMINISTRADOR 🛡️
// -----------------------------------------------------------------------------

const AdminDashboard = ({ logout }) => {
  const [alumnos, setAlumnos] = useState([]);
  const [tab, setTab] = useState('pruebas');
  const [filtroActividad, setFiltroActividad] = useState('TODAS');
  const [searchTerm, setSearchTerm] = useState('');
  const [alumnoDetalle, setAlumnoDetalle] = useState(null);
  const [emailModal, setEmailModal] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'students'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAlumnos(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const validarAlumno = async (id) => {
    if (window.confirm('¿Validar plaza definitiva?'))
      await updateDoc(doc(db, 'students', id), { esAntiguoAlumno: true });
  };
  const bajaAlumno = async (id) => {
    if (window.confirm('⚠️ ¿Dar de baja al alumno permanentemente?'))
      await deleteDoc(doc(db, 'students', id));
  };

  const guardarCambiosFicha = async (id, nuevosDatos) => {
    try {
      await updateDoc(doc(db, 'students', id), nuevosDatos);
      alert('✅ Cambios guardados');
      setAlumnoDetalle(null);
    } catch (e) {
      alert('Error al guardar');
    }
  };

  const handleSendEmail = (e) => {
    e.preventDefault();
    alert(
      `📨 EMAIL ENVIADO A: ${
        emailModal.emailContacto || 'Email no disponible'
      }\n\nASUNTO: ${e.target.asunto.value}\n\n${e.target.cuerpo.value}`
    );
    setEmailModal(null);
  };

  const filtradosPorBusqueda = alumnos.filter((a) =>
    a.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const pruebas = filtradosPorBusqueda
    .filter(
      (a) =>
        a.estado === 'prueba_reservada' ||
        (a.citaNivel && a.estado === 'inscrito')
    )
    .sort((a, b) => (a.citaId > b.citaId ? 1 : -1));
  const inscritos = filtradosPorBusqueda.filter((a) => a.estado === 'inscrito');
  const listadoFinal =
    filtroActividad === 'TODAS'
      ? inscritos
      : inscritos.filter((a) => a.actividad === filtroActividad);

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      <div className="bg-gray-900 text-white p-4 shadow-lg flex justify-between items-center">
        <div className="flex items-center gap-4">
          <span className="text-2xl">🛡️</span>
          <div>
            <h1 className="font-bold text-xl">Panel de Coordinación</h1>
            <p className="text-xs text-gray-400">{ADMIN_EMAIL}</p>
          </div>
        </div>
        <div className="flex gap-4 text-sm font-mono">
          <span className="bg-gray-800 px-3 py-1 rounded">
            Total: {alumnos.length}
          </span>
          <span className="bg-blue-900 px-3 py-1 rounded text-blue-200">
            Pruebas: {pruebas.length}
          </span>
        </div>
        <button
          onClick={logout}
          className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm font-bold"
        >
          Salir
        </button>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6 justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setTab('pruebas')}
              className={`px-6 py-2 rounded-lg font-bold shadow ${
                tab === 'pruebas'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700'
              }`}
            >
              📋 Pruebas de Nivel
            </button>
            <button
              onClick={() => setTab('listados')}
              className={`px-6 py-2 rounded-lg font-bold shadow ${
                tab === 'listados'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700'
              }`}
            >
              🏊 Listados por Grupo
            </button>
          </div>
          <input
            className="p-2 border rounded-lg shadow-sm w-full md:w-64"
            placeholder="🔍 Buscar alumno..."
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {tab === 'pruebas' && (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="p-4 bg-blue-50 border-b border-blue-100 font-bold text-blue-900">
              Próximas Citas
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 uppercase text-gray-500">
                  <tr>
                    <th className="p-4">Fecha/Hora</th>
                    <th className="p-4">Alumno</th>
                    <th className="p-4">Curso</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {pruebas.map((a) => (
                    <tr key={a.id} className="hover:bg-gray-50">
                      <td className="p-4 font-mono font-bold text-blue-600">
                        {a.citaNivel}
                      </td>
                      <td className="p-4 font-bold">{a.nombre}</td>
                      <td className="p-4">
                        {a.curso} ({a.letra})
                      </td>
                      <td className="p-4">
                        {a.estado === 'inscrito' ? (
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-bold">
                            Inscrito (Prov)
                          </span>
                        ) : (
                          <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs font-bold">
                            Solo Cita
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right flex justify-end gap-2">
                        <button
                          onClick={() => setAlumnoDetalle(a)}
                          className="text-gray-500 hover:text-blue-600 text-lg"
                        >
                          👁️
                        </button>
                        <button
                          onClick={() => validarAlumno(a.id)}
                          className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600 text-xs font-bold"
                        >
                          ✔ OK
                        </button>
                        <button
                          onClick={() => bajaAlumno(a.id)}
                          className="text-red-400 hover:text-red-600 font-bold"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'listados' && (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="p-4 border-b flex gap-4 items-center bg-gray-50">
              <span className="font-bold">Filtrar Actividad:</span>
              <select
                className="border p-2 rounded"
                value={filtroActividad}
                onChange={(e) => setFiltroActividad(e.target.value)}
              >
                <option value="TODAS">Todas</option>
                {OFERTA_ACTIVIDADES.map((o) => (
                  <option key={o.id} value={o.nombre}>
                    {o.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-100 uppercase text-gray-500">
                  <tr>
                    <th className="p-4">Alumno</th>
                    <th className="p-4">Actividad</th>
                    <th className="p-4">Horario</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {listadoFinal.map((a) => (
                    <tr key={a.id} className="hover:bg-gray-50">
                      <td className="p-4 font-bold text-gray-800">
                        {a.nombre}{' '}
                        <span className="text-gray-400 font-normal">
                          ({a.curso})
                        </span>
                      </td>
                      <td className="p-4 text-blue-800 font-medium">
                        {a.actividad}
                      </td>
                      <td className="p-4">
                        {a.dias}
                        <br />
                        <span className="text-xs text-gray-500">
                          {a.horario}
                        </span>
                      </td>
                      <td className="p-4">
                        {a.esAntiguoAlumno ? (
                          <span className="text-green-600 font-bold bg-green-50 px-2 py-1 rounded">
                            Confirmado
                          </span>
                        ) : (
                          <span className="text-orange-600 font-bold bg-orange-50 px-2 py-1 rounded">
                            Pendiente
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right flex justify-end gap-2">
                        <button
                          onClick={() => setAlumnoDetalle(a)}
                          className="text-gray-500 hover:text-blue-600 text-lg"
                        >
                          👁️
                        </button>
                        {!a.esAntiguoAlumno && (
                          <button
                            onClick={() => validarAlumno(a.id)}
                            className="text-green-600 font-bold hover:underline"
                          >
                            Validar
                          </button>
                        )}
                        <button
                          onClick={() => bajaAlumno(a.id)}
                          className="text-red-400 hover:text-red-600 font-bold"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* MODAL FICHA ALUMNO */}
      {alumnoDetalle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden">
            <div className="bg-gray-900 text-white p-4 flex justify-between items-center">
              <h3 className="text-xl font-bold">Ficha de Alumno</h3>
              <button
                onClick={() => setAlumnoDetalle(null)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-bold text-blue-900 mb-2 border-b">
                  Datos Personales
                </h4>
                <p>
                  <strong>Nombre:</strong> {alumnoDetalle.nombre}
                </p>
                <p>
                  <strong>Curso:</strong> {alumnoDetalle.curso} (
                  {alumnoDetalle.letra})
                </p>
                <p>
                  <strong>Nacimiento:</strong> {alumnoDetalle.fechaNacimiento}
                </p>
              </div>
              <div>
                <h4 className="font-bold text-green-900 mb-2 border-b">
                  Datos Económicos
                </h4>
                <p>
                  <strong>Pagador:</strong>{' '}
                  {alumnoDetalle.nombrePagador || 'N/A'}
                </p>
                <p>
                  <strong>DNI:</strong> {alumnoDetalle.dni || 'N/A'}
                </p>
                <p className="font-mono bg-gray-100 p-1 rounded mt-1 text-sm">
                  {alumnoDetalle.iban || 'IBAN NO REGISTRADO'}
                </p>
              </div>
              <div className="md:col-span-2">
                <h4 className="font-bold text-purple-900 mb-2 border-b">
                  Contacto
                </h4>
                <div className="flex gap-4">
                  <p>📧 {alumnoDetalle.emailContacto || 'Sin email'}</p>
                  <p>📞 {alumnoDetalle.telefonoContacto || 'Sin teléfono'}</p>
                </div>
                <button
                  onClick={() => {
                    setEmailModal(alumnoDetalle);
                    setAlumnoDetalle(null);
                  }}
                  className="mt-2 bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm hover:bg-blue-200"
                >
                  ✉️ Enviar Email
                </button>
              </div>
              <div className="md:col-span-2 bg-gray-50 p-4 rounded border">
                <h4 className="font-bold text-gray-700 mb-2">
                  ✏️ Zona de Edición Manual
                </h4>
                <div className="grid gap-2">
                  <input
                    className="border p-1 w-full text-sm"
                    defaultValue={alumnoDetalle.actividad}
                    id="editActividad"
                    placeholder="Cambiar Actividad"
                  />
                  <input
                    className="border p-1 w-full text-sm"
                    defaultValue={alumnoDetalle.horario}
                    id="editHorario"
                    placeholder="Cambiar Horario"
                  />
                  <button
                    onClick={() =>
                      guardarCambiosFicha(alumnoDetalle.id, {
                        actividad:
                          document.getElementById('editActividad').value,
                        horario: document.getElementById('editHorario').value,
                      })
                    }
                    className="bg-gray-800 text-white px-3 py-1 rounded text-sm hover:bg-black w-full"
                  >
                    Guardar Cambios Manuales
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {emailModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6">
            <h3 className="text-xl font-bold mb-4">
              Redactar Email para {emailModal.nombre}
            </h3>
            <form onSubmit={handleSendEmail} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700">
                  Asunto
                </label>
                <input
                  name="asunto"
                  className="w-full border p-2 rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700">
                  Mensaje
                </label>
                <textarea
                  name="cuerpo"
                  rows="4"
                  className="w-full border p-2 rounded"
                  required
                ></textarea>
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setEmailModal(null)}
                  className="text-gray-500 font-bold px-4"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-2 rounded font-bold hover:bg-blue-700"
                >
                  Enviar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// -----------------------------------------------------------------------------
// MODALES FAMILIA (LÓGICA RECUPERADA SIN DUPLICADOS)
// -----------------------------------------------------------------------------

const PantallaPruebaNivel = ({ alumno, close, onSuccess, user, refresh }) => {
  const [citasOcupadas, setCitasOcupadas] = useState({});
  const diasPrueba = getNextMondays();
  const [diaIdSeleccionado, setDiaIdSeleccionado] = useState(
    getDateId(diasPrueba[0])
  );

  const horas = [];
  for (let h = 16; h < 18; h++) {
    for (let m = 0; m < 60; m += 5) {
      horas.push(`${h}:${m.toString().padStart(2, '0')}`);
    }
  }

  useEffect(() => {
    const q = query(collection(db, 'students'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const conteo = {};
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.citaId) conteo[data.citaId] = (conteo[data.citaId] || 0) + 1;
      });
      setCitasOcupadas(conteo);
    });
    return () => unsubscribe();
  }, []);

  const confirmarCita = async (hora) => {
    const citaId = `${diaIdSeleccionado}_${hora}`;
    const fechaObj = diasPrueba.find((d) => getDateId(d) === diaIdSeleccionado);
    const textoCompleto = `${getHumanDate(fechaObj)} a las ${hora}`;
    if ((citasOcupadas[citaId] || 0) >= CAPACIDAD_POR_HUECO) {
      alert('⚠️ Hora completa.');
      return;
    }
    if (
      !window.confirm(
        `¿Reservar prueba para ${alumno.nombre}?\n\n📅 ${textoCompleto}`
      )
    )
      return;
    try {
      await updateDoc(doc(db, 'students', alumno.id), {
        estado: 'prueba_reservada',
        citaId: citaId,
        citaNivel: textoCompleto,
      });
      enviarEmailConfirmacion(
        auth.currentUser.email,
        alumno.nombre,
        textoCompleto
      );
      refresh(user.uid);
      onSuccess();
    } catch (error) {
      alert('Error');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white p-6 rounded-2xl max-w-lg w-full shadow-2xl flex flex-col max-h-[90vh]">
        <button
          onClick={close}
          className="self-end bg-gray-100 w-8 h-8 rounded-full text-gray-500 font-bold mb-2"
        >
          ✕
        </button>
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Reserva de Prueba
          </h2>
          <p className="text-gray-500 text-sm">
            Elige día y hora (cada 5 min).
          </p>
        </div>
        <div className="mb-4">
          <select
            className="w-full border p-2 rounded-lg"
            value={diaIdSeleccionado}
            onChange={(e) => setDiaIdSeleccionado(e.target.value)}
          >
            {diasPrueba.map((d) => (
              <option key={getDateId(d)} value={getDateId(d)}>
                {getHumanDate(d)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-4 gap-2">
            {horas.map((hora) => {
              const thisCitaId = `${diaIdSeleccionado}_${hora}`;
              const ocupadas = citasOcupadas[thisCitaId] || 0;
              const lleno = ocupadas >= CAPACIDAD_POR_HUECO;
              const huecosLibres = CAPACIDAD_POR_HUECO - ocupadas;
              let btnClass =
                'bg-green-50 text-green-700 border-green-200 hover:bg-green-100';
              if (lleno)
                btnClass =
                  'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed line-through opacity-60';
              else if (huecosLibres === 1)
                btnClass =
                  'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100';
              return (
                <button
                  key={hora}
                  disabled={lleno}
                  onClick={() => confirmarCita(hora)}
                  className={`py-2 rounded text-xs font-bold border flex flex-col items-center justify-center ${btnClass}`}
                >
                  <span>{hora}</span>
                  {lleno ? (
                    <span className="text-[9px]">LLENO</span>
                  ) : (
                    <span className="text-[9px]">{huecosLibres} libres</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-4 flex justify-center gap-4 text-xs text-gray-500">
          <span className="flex gap-1">
            <div className="w-3 h-3 bg-green-200 rounded"></div> Libre
          </span>
          <span className="flex gap-1">
            <div className="w-3 h-3 bg-orange-200 rounded"></div> Última
          </span>
          <span className="flex gap-1">
            <div className="w-3 h-3 bg-gray-300 rounded"></div> Lleno
          </span>
        </div>
      </div>
    </div>
  );
};

const PantallaInscripcion = ({
  alumno,
  close,
  onRequirePrueba,
  user,
  refresh,
}) => {
  const actividadesDisponibles = OFERTA_ACTIVIDADES.filter((act) =>
    act.cursos.includes(alumno.curso)
  );
  const inscribir = async (act, opcion) => {
    if (
      act.requierePrueba &&
      !alumno.esAntiguoAlumno &&
      !alumno.citaNivel &&
      alumno.estado !== 'prueba_reservada'
    ) {
      if (
        window.confirm(
          `🛑 ALTO: "${act.nombre}" requiere una Prueba de Nivel previa.\n\n¿Quieres reservar tu cita ahora?`
        )
      )
        onRequirePrueba();
      return;
    }
    if (!window.confirm(`Confirmar: ${act.nombre}`)) return;
    try {
      await updateDoc(doc(db, 'students', alumno.id), {
        estado: 'inscrito',
        actividad: act.nombre,
        dias: opcion.dias,
        horario: opcion.horario,
        precio: opcion.precio,
        fechaInscripcion: new Date().toISOString(),
      });
      refresh(user.uid);
      close();
    } catch (error) {
      alert('Error al guardar');
    }
  };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white p-6 rounded-2xl max-w-lg w-full shadow-2xl flex flex-col max-h-[90vh]">
        <button
          onClick={close}
          className="self-end bg-gray-100 w-8 h-8 rounded-full text-gray-500 font-bold mb-2"
        >
          ✕
        </button>
        <h2 className="text-2xl font-bold text-blue-900 mb-2">
          Inscripción: {alumno.nombre}
        </h2>
        {(alumno.estado === 'prueba_reservada' ||
          (!alumno.esAntiguoAlumno && alumno.citaNivel)) && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4 text-sm text-yellow-800">
            <p className="font-bold">⚠️ Inscripción Provisional</p>
            <p>Pendiente de confirmación tras la prueba.</p>
          </div>
        )}
        <div className="overflow-y-auto pr-2 space-y-6 flex-1">
          {actividadesDisponibles.map((act) => (
            <div key={act.id} className="border rounded-xl p-3 mb-3">
              <h3 className="font-bold text-blue-900">{act.nombre}</h3>
              <div className="grid gap-3 mt-2">
                {act.opciones.map((op, i) => (
                  <button
                    key={i}
                    onClick={() => inscribir(act, op)}
                    className="border p-2 rounded hover:bg-blue-50 text-left text-sm w-full"
                  >
                    <b>{op.dias}</b> - {op.horario} -{' '}
                    <span className="font-bold text-blue-600">{op.precio}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const FormularioHijo = ({ close, user, refresh }) => {
  const [data, setData] = useState({
    nombre: '',
    curso: '3PRI',
    letra: 'A',
    fechaNacimiento: '',
    esAntiguoAlumno: false,
  });
  const save = async (e) => {
    e.preventDefault();
    await addDoc(collection(db, 'students'), {
      parentId: user.uid,
      ...data,
      estado: 'sin_inscripcion',
    });
    refresh(user.uid);
    close();
  };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white p-6 rounded-xl max-w-sm w-full shadow-2xl">
        <h3 className="text-xl font-bold mb-4">Añadir Alumno</h3>
        <form onSubmit={save} className="space-y-4">
          <input
            className="w-full border p-2 rounded"
            placeholder="Nombre Completo"
            onChange={(e) => setData({ ...data, nombre: e.target.value })}
          />
          <div className="bg-blue-50 p-3 rounded border border-blue-100">
            <label className="block text-sm font-bold text-blue-900 mb-2">
              ¿Fue alumno el curso pasado?
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="antiguo"
                  onChange={() => setData({ ...data, esAntiguoAlumno: true })}
                />{' '}
                Sí
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="antiguo"
                  defaultChecked
                  onChange={() => setData({ ...data, esAntiguoAlumno: false })}
                />{' '}
                No (Nuevo)
              </label>
            </div>
          </div>
          <input
            type="date"
            className="w-full border p-2 rounded"
            onChange={(e) =>
              setData({ ...data, fechaNacimiento: e.target.value })
            }
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              className="border p-2 rounded"
              onChange={(e) => setData({ ...data, curso: e.target.value })}
            >
              {LISTA_CURSOS.map((c) => (
                <option key={c.val} value={c.val}>
                  {c.label}
                </option>
              ))}
            </select>
            <select
              className="border p-2 rounded"
              onChange={(e) => setData({ ...data, letra: e.target.value })}
            >
              <option>A</option>
              <option>B</option>
              <option>C</option>
            </select>
          </div>
          <button className="w-full bg-blue-600 text-white py-2 rounded font-bold">
            Guardar
          </button>
        </form>
      </div>
    </div>
  );
};

// --- LOGIN CON VALIDACIONES Y BOTÓN VOLVER ---
const Login = ({ setView }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [regData, setRegData] = useState({
    tipo: 'interno',
    nombrePagador: '',
    dniPagador: '',
    fechaNacPagador: '',
    iban: '',
    emailPagador: '',
    telPagador: '',
    direccion: '',
    nombreAlumno: '',
    curso: '3PRI',
    letra: 'A',
    fechaNacAlumno: '',
    esAntiguoAlumno: false,
    emailContacto: '',
    telefonoContacto: '',
    password: '',
  });

  const validateAndRegister = async (e) => {
    e.preventDefault();
    if (!regData.nombreAlumno || !regData.fechaNacAlumno || !regData.password)
      return alert('Faltan datos obligatorios del alumno.');
    if (regData.tipo === 'externo') {
      if (!regData.nombrePagador || !regData.dniPagador)
        return alert('Faltan datos del pagador.');
      if (!/^ES\d{22}$/.test(regData.iban.replace(/\s/g, '')))
        return alert(
          'IBAN incorrecto. Debe empezar por ES y tener 24 caracteres.'
        );
      if (!/^\d{9}$/.test(regData.telPagador.replace(/\s/g, '')))
        return alert('El teléfono del pagador debe tener 9 dígitos.');
    }
    try {
      const email =
        regData.tipo === 'externo'
          ? regData.emailPagador
          : regData.emailContacto;
      const cred = await createUserWithEmailAndPassword(
        auth,
        email,
        regData.password
      );
      await setDoc(doc(db, 'users', cred.user.uid), { email, ...regData });
      await addDoc(collection(db, 'students'), {
        parentId: cred.user.uid,
        nombre: regData.nombreAlumno,
        ...regData,
        estado: 'sin_inscripcion',
      });
    } catch (e) {
      alert('Error: ' + e.message);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(
        auth,
        loginData.email,
        loginData.password
      );
    } catch (e) {
      alert(e.message);
    }
  };

  if (isRegister)
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <button
          onClick={() => setView('landing')}
          className="absolute top-4 left-4 text-gray-500 hover:text-blue-600 font-bold flex items-center gap-2"
        >
          ⬅ Volver a Inicio
        </button>
        <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-2xl border border-gray-100 mt-10">
          <div className="text-center mb-6">
            <img src={IMG_ESCUDO} className="h-16 mx-auto mb-2" />
            <h2 className="text-2xl font-bold text-blue-900">
              Registro de Familia
            </h2>
          </div>
          <form onSubmit={validateAndRegister} className="space-y-6">
            <div className="flex gap-4 p-1 bg-gray-100 rounded-lg">
              <button
                type="button"
                onClick={() => setRegData({ ...regData, tipo: 'interno' })}
                className={`flex-1 py-2 rounded-md font-bold transition ${
                  regData.tipo === 'interno'
                    ? 'bg-white shadow text-blue-600'
                    : 'text-gray-500'
                }`}
              >
                Soy Alumno del Cole
              </button>
              <button
                type="button"
                onClick={() => setRegData({ ...regData, tipo: 'externo' })}
                className={`flex-1 py-2 rounded-md font-bold transition ${
                  regData.tipo === 'externo'
                    ? 'bg-white shadow text-blue-600'
                    : 'text-gray-500'
                }`}
              >
                Soy Externo
              </button>
            </div>

            {regData.tipo === 'externo' && (
              <div className="bg-yellow-50 p-5 rounded-xl border border-yellow-200">
                <h3 className="font-bold text-yellow-800 mb-3 border-b border-yellow-200 pb-2">
                  👤 Datos del Pagador (Externos)
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    className="border p-2 rounded"
                    placeholder="Nombre Completo"
                    required
                    onChange={(e) =>
                      setRegData({ ...regData, nombrePagador: e.target.value })
                    }
                  />
                  <input
                    className="border p-2 rounded"
                    placeholder="DNI / NIE"
                    required
                    onChange={(e) =>
                      setRegData({ ...regData, dniPagador: e.target.value })
                    }
                  />
                  <input
                    className="border p-2 rounded font-mono md:col-span-2"
                    placeholder="IBAN (ES...)"
                    required
                    onChange={(e) =>
                      setRegData({ ...regData, iban: e.target.value })
                    }
                  />
                  <input
                    className="border p-2 rounded md:col-span-2"
                    placeholder="Dirección Completa"
                    required
                    onChange={(e) =>
                      setRegData({ ...regData, direccion: e.target.value })
                    }
                  />
                  <input
                    type="email"
                    className="border p-2 rounded"
                    placeholder="Email Pagador"
                    required
                    onChange={(e) =>
                      setRegData({ ...regData, emailPagador: e.target.value })
                    }
                  />
                  <input
                    type="tel"
                    className="border p-2 rounded"
                    placeholder="Teléfono (9 dígitos)"
                    required
                    onChange={(e) =>
                      setRegData({ ...regData, telPagador: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            <div className="bg-blue-50 p-5 rounded-xl border border-blue-200">
              <h3 className="font-bold text-blue-800 mb-3 border-b border-blue-200 pb-2">
                🎓 Datos del Alumno
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  className="border p-2 rounded md:col-span-2"
                  placeholder="Nombre Alumno"
                  required
                  onChange={(e) =>
                    setRegData({ ...regData, nombreAlumno: e.target.value })
                  }
                />
                <select
                  className="border p-2 rounded"
                  onChange={(e) =>
                    setRegData({ ...regData, curso: e.target.value })
                  }
                >
                  {LISTA_CURSOS.map((c) => (
                    <option key={c.val} value={c.val}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <select
                  className="border p-2 rounded"
                  onChange={(e) =>
                    setRegData({ ...regData, letra: e.target.value })
                  }
                >
                  <option>A</option>
                  <option>B</option>
                  <option>C</option>
                </select>
                <div className="md:col-span-2 bg-white p-3 rounded border border-blue-100">
                  <span className="text-xs font-bold text-blue-800 block mb-2">
                    ¿Fue alumno de natación el curso pasado?
                  </span>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="ant"
                        onChange={() =>
                          setRegData({ ...regData, esAntiguoAlumno: true })
                        }
                      />{' '}
                      Sí
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="ant"
                        defaultChecked
                        onChange={() =>
                          setRegData({ ...regData, esAntiguoAlumno: false })
                        }
                      />{' '}
                      No (Nuevo)
                    </label>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <span className="text-xs text-gray-500 block mb-1">
                    Fecha Nacimiento Alumno:
                  </span>
                  <input
                    type="date"
                    className="border p-2 rounded w-full"
                    required
                    onChange={(e) =>
                      setRegData({ ...regData, fechaNacAlumno: e.target.value })
                    }
                  />
                </div>
                <input
                  type="email"
                  className="border p-2 rounded"
                  placeholder="Email Contacto"
                  required
                  onChange={(e) =>
                    setRegData({ ...regData, emailContacto: e.target.value })
                  }
                />
                <input
                  type="tel"
                  className="border p-2 rounded"
                  placeholder="Teléfono Contacto"
                  required
                  onChange={(e) =>
                    setRegData({ ...regData, telefonoContacto: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="border-t pt-4">
              <input
                className="w-full border p-3 rounded bg-gray-50"
                type="password"
                placeholder="Crea tu contraseña (min 6 caracteres)"
                required
                onChange={(e) =>
                  setRegData({ ...regData, password: e.target.value })
                }
              />
            </div>
            <button className="w-full bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700 shadow-lg">
              Completar Registro
            </button>
          </form>
          <button
            onClick={() => setIsRegister(false)}
            className="w-full mt-4 text-center text-gray-500 hover:text-blue-600"
          >
            ¿Ya tienes cuenta? Inicia Sesión
          </button>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <button
        onClick={() => setView('landing')}
        className="absolute top-4 left-4 text-gray-500 hover:text-blue-600 font-bold flex items-center gap-2"
      >
        ⬅ Volver a Inicio
      </button>
      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md border border-gray-100">
        <div className="flex justify-center mb-6">
          <img src={IMG_ESCUDO} className="h-20 w-auto" />
        </div>
        <h2 className="text-2xl font-bold mb-6 text-center text-blue-900">
          Acceso Familias
        </h2>
        <form onSubmit={handleAuth} className="space-y-4">
          <input
            className="w-full border p-3 rounded-lg"
            type="email"
            placeholder="Email"
            onChange={(e) =>
              setLoginData({ ...loginData, email: e.target.value })
            }
          />
          <input
            className="w-full border p-3 rounded-lg"
            type="password"
            placeholder="Contraseña"
            onChange={(e) =>
              setLoginData({ ...loginData, password: e.target.value })
            }
          />
          <button className="w-full bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700 shadow-lg">
            Entrar
          </button>
        </form>
        <div className="mt-6 text-center border-t pt-4">
          <button
            onClick={() => setIsRegister(true)}
            className="text-blue-600 font-bold hover:underline"
          >
            ¿No tienes cuenta? Regístrate aquí
          </button>
        </div>
      </div>
    </div>
  );
};

// --- DASHBOARD CON GESTIÓN DE BAJA POR FECHA ---
const Dashboard = ({ user, misHijos, logout, refresh }) => {
  const [showForm, setShowForm] = useState(false);
  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState(null);
  const [modoModal, setModoModal] = useState(null);
  const alumnoEnVivo = misHijos.find((h) => h.id === alumnoSeleccionado?.id);

  const borrarAlumno = async (id) => {
    if (window.confirm('⚠️ ¿Eliminar alumno? Se perderá su historial.')) {
      await deleteDoc(doc(db, 'students', id));
      refresh(user.uid);
    }
  };

  // --- LÓGICA DE BAJA ---
  const gestionarBaja = async (hijo) => {
    const diaHoy = new Date().getDate();
    if (diaHoy > 25) {
      alert(
        '⛔ El plazo para solicitar la baja finalizó el día 25 de este mes.\n\nPor favor, contacte con administración para regularizar su situación.'
      );
      return;
    }
    if (
      window.confirm(
        `⚠️ ¿Seguro que desea dar de baja a ${hijo.nombre} de la actividad ${hijo.actividad}?\n\nEsta acción liberará su plaza.`
      )
    ) {
      try {
        await updateDoc(doc(db, 'students', hijo.id), {
          estado: 'sin_inscripcion',
          actividad: null,
          dias: null,
          horario: null,
          precio: null,
          fechaInscripcion: null,
          citaId: null,
          citaNivel: null,
        });
        refresh(user.uid);
        alert('✅ Baja tramitada correctamente.');
      } catch (e) {
        alert('Error al tramitar la baja');
      }
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto font-sans">
      <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3">
          <span className="text-3xl">👨‍👩‍👧‍👦</span>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Panel Familiar</h1>
            <p className="text-sm text-gray-500">Gestiona tus inscripciones</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="text-red-500 font-medium border border-red-100 px-4 py-2 rounded-lg hover:bg-red-50"
        >
          Salir
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 mb-8">
        {misHijos.map((hijo) => {
          const esPendiente =
            hijo.estado === 'inscrito' && !hijo.esAntiguoAlumno;
          return (
            <div
              key={hijo.id}
              className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition relative overflow-hidden group"
            >
              <div
                className={`absolute top-0 left-0 w-1 h-full ${
                  hijo.estado === 'inscrito'
                    ? esPendiente
                      ? 'bg-yellow-400'
                      : 'bg-green-500'
                    : hijo.estado === 'prueba_reservada'
                    ? 'bg-orange-400'
                    : 'bg-blue-400'
                }`}
              ></div>
              <div className="flex justify-between items-start mb-2 pl-3">
                <div>
                  <h3 className="font-bold text-xl text-gray-800">
                    {hijo.nombre}
                  </h3>
                  <p className="text-gray-500 text-sm">
                    {LISTA_CURSOS.find((c) => c.val === hijo.curso)?.label ||
                      hijo.curso}{' '}
                    | {hijo.letra}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={() => borrarAlumno(hijo.id)}
                    className="text-gray-300 hover:text-red-500 text-sm font-bold p-1 rounded hover:bg-red-50 transition"
                  >
                    🗑️
                  </button>
                  {hijo.estado === 'prueba_reservada' ? (
                    <span className="px-2 py-1 rounded text-xs font-bold uppercase bg-orange-100 text-orange-700">
                      Cita Pendiente
                    </span>
                  ) : hijo.estado === 'inscrito' ? (
                    esPendiente ? (
                      <span className="px-2 py-1 rounded text-xs font-bold uppercase bg-yellow-100 text-yellow-800">
                        ⏳ Pendiente
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded text-xs font-bold uppercase bg-green-100 text-green-700">
                        ✅ Inscrito
                      </span>
                    )
                  ) : (
                    <span className="px-2 py-1 rounded text-xs font-bold uppercase bg-gray-100 text-gray-500">
                      Sin Actividad
                    </span>
                  )}
                </div>
              </div>
              {hijo.estado === 'inscrito' && (
                <div
                  className={`ml-3 mt-3 p-3 rounded-lg border text-sm ${
                    esPendiente
                      ? 'bg-yellow-50 border-yellow-200'
                      : 'bg-green-50 border-green-100'
                  }`}
                >
                  <p
                    className={`font-bold mb-1 ${
                      esPendiente ? 'text-yellow-900' : 'text-green-900'
                    }`}
                  >
                    {hijo.actividad}
                  </p>
                  <p
                    className={
                      esPendiente ? 'text-yellow-800' : 'text-green-800'
                    }
                  >
                    📅 {hijo.dias} | ⏰ {hijo.horario}
                  </p>
                  {esPendiente && (
                    <p className="text-xs text-yellow-700 mt-2 italic">
                      ⚠️ Plaza sujeta a valoración técnica.
                    </p>
                  )}
                </div>
              )}
              {hijo.estado === 'prueba_reservada' && (
                <div className="ml-3 mt-3 bg-orange-50 p-3 rounded-lg border border-orange-100 text-sm">
                  <p className="font-bold text-orange-900 mb-1">
                    📅 Prueba de Nivel
                  </p>
                  <p className="text-orange-800">{hijo.citaNivel}</p>
                  <p className="text-xs text-orange-600 mt-1">
                    Acudir al portón azul.
                  </p>
                </div>
              )}

              <div className="mt-4 pt-4 ml-3 border-t border-gray-50">
                {hijo.estado === 'inscrito' ? (
                  <div className="flex gap-2">
                    <button className="flex-1 bg-gray-100 text-gray-500 py-2 rounded-lg text-sm font-bold cursor-not-allowed">
                      🔒 Grupo Confirmado
                    </button>
                    <button
                      onClick={() => gestionarBaja(hijo)}
                      className="bg-red-50 text-red-600 px-3 py-2 rounded-lg text-sm font-bold hover:bg-red-100 border border-red-200"
                    >
                      Dar de Baja
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setAlumnoSeleccionado(hijo);
                      setModoModal('inscripcion');
                    }}
                    className="w-full bg-blue-50 text-blue-700 py-2 rounded-lg text-sm font-bold hover:bg-blue-100 transition"
                  >
                    Gestionar Inscripción
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <button
        onClick={() => setShowForm(true)}
        className="w-full py-4 border-2 border-dashed border-blue-200 text-blue-400 rounded-xl font-bold hover:bg-blue-50 flex items-center justify-center gap-2"
      >
        <span>+</span> Añadir Otro Alumno
      </button>
      {showForm && (
        <FormularioHijo
          close={() => setShowForm(false)}
          user={user}
          refresh={refresh}
        />
      )}
      {modoModal === 'prueba' && alumnoEnVivo && (
        <PantallaPruebaNivel
          alumno={alumnoEnVivo}
          close={() => setModoModal(null)}
          onSuccess={() => setModoModal('inscripcion')}
          user={user}
          refresh={refresh}
        />
      )}
      {modoModal === 'inscripcion' && alumnoEnVivo && (
        <PantallaInscripcion
          alumno={alumnoEnVivo}
          close={() => setModoModal(null)}
          onRequirePrueba={() => setModoModal('prueba')}
          user={user}
          refresh={refresh}
        />
      )}
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('landing');
  const [misHijos, setMisHijos] = useState([]);

  useEffect(() => {
    onAuthStateChanged(auth, (u) => {
      if (u) {
        setUser(u);
        if (u.email === ADMIN_EMAIL) setView('admin');
        else {
          cargarHijos(u.uid);
          setView('dashboard');
        }
      } else {
        setUser(null);
        setView('landing');
      }
    });
  }, []);

  const cargarHijos = async (uid) => {
    const q = query(collection(db, 'students'), where('parentId', '==', uid));
    const s = await getDocs(q);
    setMisHijos(s.docs.map((d) => ({ id: d.id, ...d.data() })));
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {view === 'landing' && <LandingPage setView={setView} />}
      {view === 'login' && <Login setView={setView} />}
      {view === 'dashboard' && (
        <Dashboard
          user={user}
          misHijos={misHijos}
          logout={() => signOut(auth)}
          refresh={cargarHijos}
        />
      )}
      {view === 'admin' && <AdminDashboard logout={() => signOut(auth)} />}
    </div>
  );
}
