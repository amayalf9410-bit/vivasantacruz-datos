// Copia a lugares_gente.json los lugares que la gente propuso en la app y que ya fueron APROBADOS (estado = "aprobado").
import fs from 'node:fs'
const base = process.env.NUBE || 'https://firestore.googleapis.com'
const r = await fetch(`${base}/v1/projects/${process.env.PROYECTO || 'viva-santa-cruz'}/databases/(default)/documents:runQuery`, { method: 'POST', signal: AbortSignal.timeout(30000),
  body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'propuestas' }], where: { fieldFilter: { field: { fieldPath: 'estado' }, op: 'EQUAL', value: { stringValue: 'aprobado' } } }, limit: 5000 } }) })
if (!r.ok) { console.log('La nube respondió', r.status, (await r.text()).slice(0, 200)); process.exit(0) } // sin cambios: se queda el archivo anterior
const num = v => +(v?.doubleValue ?? v?.integerValue), t = v => (v?.stringValue || '').replace(/\s+/g, ' ').trim()
const l = (await r.json()).filter(x => x.document).map(x => x.document.fields).map(f => [t(f.name).slice(0, 80), t(f.category), num(f.lat), num(f.lng), t(f.address).slice(0, 160)])
  .filter(x => x[0].length >= 3 && x[2] > -22.95 && x[2] < -9.65 && x[3] > -69.7 && x[3] < -57.4).sort((a, b) => a[0].localeCompare(b[0], 'es'))
fs.writeFileSync('lugares_gente.json', JSON.stringify({ formato: 1, lugares: l }))
console.log(l.length, 'lugares aprobados')