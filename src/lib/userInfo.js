// Lee nombre y rol de forma tolerante: prueba varios nombres de columna
// comunes. Ajusta las listas si tu tabla usa otros nombres.
const NAME_FIELDS = ['nombre_completo', 'full_name', 'nombre', 'name']
const ROLE_FIELDS = ['rol', 'role', 'cargo']

function firstValue(obj, fields) {
  if (!obj) return null
  for (const f of fields) {
    if (obj[f]) return String(obj[f])
  }
  return null
}

export function getDisplayName(user, profile) {
  return firstValue(profile, NAME_FIELDS) || user?.email || 'Usuaria'
}

export function getRoleLabel(profile) {
  const role = firstValue(profile, ROLE_FIELDS)
  return role ? role.charAt(0).toUpperCase() + role.slice(1) : null
}
