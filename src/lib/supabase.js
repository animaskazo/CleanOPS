import { createClient } from '@supabase/supabase-js'

const URL = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!URL || !KEY || KEY === 'PEGA_AQUI_TU_ANON_KEY') {
  console.warn('⚠️  Supabase: rellena VITE_SUPABASE_ANON_KEY en el archivo .env')
}

export const supabase = createClient(URL, KEY, {
  realtime: { params: { eventsPerSecond: 10 } },
})
