# CleanOps 🧹

Sistema de gestión de aseos para propiedades Airbnb — con Supabase como backend.

## Setup rápido

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar Supabase
El archivo `.env` ya viene con las credenciales configuradas.
Si necesitas cambiarlas, edita `.env`:
```
VITE_SUPABASE_URL=https://osfehkpgpkgysbeyknf.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

### 3. Crear las tablas en Supabase
- Abre https://supabase.com/dashboard/project/osfehkpgpkgysbeyknf
- Ve a **SQL Editor → New query**
- Pega el contenido de `supabase/schema.sql`
- Haz clic en **Run**

### 4. Correr la app
```bash
# Terminal 1: app React
npm run dev

# Terminal 2: proxy iCal (necesario para sincronizar calendarios)
npm run proxy

# O ambos juntos:
npm start
```

La app queda en http://localhost:5173

## Estructura

```
src/
├── lib/
│   ├── supabase.js     ← cliente Supabase (singleton)
│   └── db.js           ← todas las operaciones CRUD
├── hooks/
│   ├── useSupabase.js  ← estado global + Realtime
│   └── useIcalSync.js  ← sincronización iCal → DB
├── components/         ← vistas React
└── utils/
    └── icalParser.js   ← parser de archivos .ics
supabase/
└── schema.sql          ← script SQL para crear las tablas
server/
└── proxy.js            ← proxy para fetch iCal (evita CORS)
```

## Flujo iCal
1. Agrega la URL iCal de tu propiedad en Propiedades
2. Corre `npm run proxy` en otra terminal
3. Presiona ↻ o "Sync todas"
4. Los checkouts aparecen automáticamente en Operaciones y Calendario

## Realtime
Los cambios se sincronizan automáticamente entre pestañas/dispositivos gracias a Supabase Realtime.
