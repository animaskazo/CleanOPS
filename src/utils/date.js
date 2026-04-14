export const MONTHS_ES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
export const MONTHS_SH = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
export const DAYS_ES   = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado']
export const DAYS_SH   = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']

export const dKey = d =>
  `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`

export const addD = (d, n) => {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

export const swk = d => {
  const r = new Date(d)
  r.setDate(r.getDate() - r.getDay())
  return r
}

export const som = d => new Date(d.getFullYear(), d.getMonth(), 1)
