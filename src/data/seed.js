import { dKey, addD } from '../utils/date.js'

export const BASE_DATE = new Date()

export const INIT_CLEANERS = [
  { id: 1,  name: 'Ana García',     phone: '+56912345601', email: 'ana@mail.com',   zone: 'Centro',      active: true,  days: [1,2,3,4,5],       notes: 'Especialista en departamentos' },
  { id: 2,  name: 'Luis Morales',   phone: '+56912345602', email: 'luis@mail.com',  zone: 'Ñuñoa',       active: true,  days: [1,3,5],            notes: '' },
  { id: 3,  name: 'Carla Vega',     phone: '+56912345603', email: 'carla@mail.com', zone: 'Las Condes',  active: true,  days: [1,2,3,4,5,6],      notes: 'Disponible fines de semana' },
  { id: 4,  name: 'Pedro Rojas',    phone: '+56912345604', email: 'pedro@mail.com', zone: 'Centro',      active: true,  days: [2,4,6],            notes: '' },
  { id: 5,  name: 'Sofía Torres',   phone: '+56912345605', email: 'sofia@mail.com', zone: 'Providencia', active: false, days: [1,2,3],            notes: 'De baja temporal' },
  { id: 6,  name: 'Jorge Bravo',    phone: '+56912345606', email: 'jorge@mail.com', zone: 'Maipú',       active: true,  days: [1,2,3,4,5],        notes: '' },
  { id: 7,  name: 'María Pérez',    phone: '+56912345607', email: 'maria@mail.com', zone: 'Vitacura',    active: true,  days: [0,1,2,3,4,5,6],   notes: 'Máxima disponibilidad' },
  { id: 8,  name: 'Diego Herrera',  phone: '+56912345608', email: 'diego@mail.com', zone: 'Las Condes',  active: true,  days: [1,2,3,4,5],        notes: '' },
  { id: 9,  name: 'Rosa Campos',    phone: '+56912345609', email: 'rosa@mail.com',  zone: 'Maipú',       active: true,  days: [1,2,3,4,5],        notes: '' },
  { id: 10, name: 'Felipe Núñez',   phone: '+56912345610', email: 'felipe@mail.com',zone: 'Centro',      active: true,  days: [2,3,4,5,6],        notes: '' },
]

export const INIT_PROPS = [
  { id: 1, name: 'Depto Centro 3B',       ical1: 'https://www.airbnb.com/calendar/ical/123456.ics?s=abc', ical2: '', ical3: '', synced: true,  lastSync: 'hace 12 min' },
  { id: 2, name: 'Casa Ñuñoa 12',         ical1: 'https://www.airbnb.com/calendar/ical/234567.ics?s=def', ical2: '', ical3: '', synced: true,  lastSync: 'hace 5 min'  },
  { id: 3, name: 'Loft Bellavista 7',     ical1: 'https://www.airbnb.com/calendar/ical/345678.ics?s=ghi', ical2: '', ical3: '', synced: true,  lastSync: 'hace 20 min' },
  { id: 4, name: 'Estudio Providencia 2', ical1: '', ical2: '', ical3: '', synced: false, lastSync: null },
  { id: 5, name: 'Apto Las Condes 5A',    ical1: 'https://www.airbnb.com/calendar/ical/456789.ics?s=jkl', ical2: 'https://www.booking.com/calendar/ics/456789.ics', ical3: '', synced: true,  lastSync: 'hace 8 min'  },
  { id: 6, name: 'Casa Vitacura 8',       ical1: '', ical2: '', ical3: '', synced: false, lastSync: null },
  { id: 7, name: 'Depto Miraflores 4C',   ical1: 'https://www.airbnb.com/calendar/ical/567890.ics?s=mno', ical2: '', ical3: '', synced: true,  lastSync: 'hace 3 min'  },
  { id: 8, name: 'Casa La Florida 2',     ical1: 'https://www.airbnb.com/calendar/ical/678901.ics?s=pqr', ical2: '', ical3: '', synced: true,  lastSync: 'hace 15 min' },
]

export function makeOps() {
  const seeds = [
    [1,  1, '11:00', 'done',     'Ana García',    0],
    [2,  2, '12:00', 'assigned', 'Luis Morales',  0],
    [3,  3, '10:00', 'done',     'Carla Vega',    0],
    [4,  4, '13:00', 'pending',  null,            0],
    [5,  5, '11:30', 'assigned', 'Pedro Rojas',   0],
    [6,  6, '10:30', 'pending',  null,            0],
    [7,  1, '14:00', 'assigned', 'Ana García',    1],
    [8,  2, '10:00', 'pending',  null,            1],
    [9,  3, '09:00', 'assigned', 'Jorge Bravo',   1],
    [10, 5, '15:00', 'pending',  null,            2],
    [11, 1, '11:00', 'assigned', 'Carla Vega',    2],
    [12, 4, '12:00', 'pending',  null,            3],
    [13, 2, '10:30', 'assigned', 'Luis Morales',  3],
    [14, 7, '14:00', 'assigned', 'Pedro Rojas',   4],
    [15, 3, '11:00', 'pending',  null,            5],
    [16, 1, '10:00', 'assigned', 'Ana García',    6],
    [17, 5, '13:00', 'assigned', 'Jorge Bravo',   7],
    [18, 8, '11:00', 'pending',  null,           -1],
    [19, 4, '10:00', 'done',     'Carla Vega',   -1],
    [20, 3, '15:00', 'done',     'Luis Morales', -2],
    [21, 1, '11:00', 'assigned', 'María Pérez',   8],
    [22, 2, '09:30', 'pending',  null,            9],
    [23, 5, '14:00', 'assigned', 'Diego Herrera', 10],
    [24, 3, '12:00', 'pending',  null,           11],
    [25, 6, '11:00', 'assigned', 'Ana García',   12],
    [26, 7, '10:00', 'assigned', 'Rosa Campos',  13],
    [27, 8, '13:30', 'pending',  null,           14],
    [28, 2, '11:00', 'assigned', 'Felipe Núñez', -3],
    [29, 4, '09:00', 'done',     'Jorge Bravo',  -3],
    [30, 1, '14:00', 'done',     'María Pérez',  -4],
  ]
  return seeds.map(([id, propId, checkout, status, cleaner, off]) => {
    const d = addD(BASE_DATE, off)
    return { id, propId, checkout, status, cleaner, scheduleDay: 'today', date: dKey(d) }
  })
}
