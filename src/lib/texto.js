// Utilidades de texto y fechas para Panamá.

export const norm = (s = '') =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

// Obtiene la fecha actual en Panamá (AAAA-MM-DD).
export const hoyPanama = () => {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Panama',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const valor = (tipo) =>
    partes.find((parte) => parte.type === tipo)?.value

  return `${valor('year')}-${valor('month')}-${valor('day')}`
}

// Convierte AAAA-MM-DD a DD/MM/AAAA.
export function fmtFecha(iso) {
  if (!iso) return '—'

  const [anio, mes, dia] = String(iso)
    .slice(0, 10)
    .split('-')

  return `${dia}/${mes}/${anio}`
}
