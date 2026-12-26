// Pide una vez al día el pronóstico de las ciudades de Bolivia y lo guarda en clima.json (lo descarga la app).
// Datos: MET Norway (Instituto Meteorológico de Noruega), licencia CC BY 4.0. https://api.met.no/doc/TermsOfService
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
const C = `La Paz|La Paz|-16.4956|-68.1336;El Alto|La Paz|-16.5048|-68.1624;Caranavi|La Paz|-15.834|-67.5659;Coroico|La Paz|-16.1886|-67.7275;Copacabana|La Paz|-16.1657|-69.0854;Patacamaya|La Paz|-17.2327|-67.9203;Achacachi|La Paz|-16.0439|-68.685
Oruro|Oruro|-17.9698|-67.1148;Challapata|Oruro|-18.9022|-66.7751
Potosí|Potosí|-19.5893|-65.7535;Uyuni|Potosí|-20.4628|-66.8239;Tupiza|Potosí|-21.4438|-65.7208;Villazón|Potosí|-22.0907|-65.5957;Llallagua|Potosí|-18.4227|-66.5852
Cochabamba|Cochabamba|-17.3936|-66.1569;Villa Tunari|Cochabamba|-16.9728|-65.4202;Punata|Cochabamba|-17.5452|-65.8365;Aiquile|Cochabamba|-18.2002|-65.1806
Sucre|Chuquisaca|-19.0477|-65.2594;Monteagudo|Chuquisaca|-19.8028|-63.9551;Camargo|Chuquisaca|-20.6413|-65.2089
Tarija|Tarija|-21.5339|-64.7344;Yacuiba|Tarija|-22.0137|-63.6781;Villa Montes|Tarija|-21.2589|-63.4723;Bermejo|Tarija|-22.7327|-64.3428
Santa Cruz de la Sierra|Santa Cruz|-17.7834|-63.1821;Montero|Santa Cruz|-17.3387|-63.2505;Camiri|Santa Cruz|-20.0391|-63.5204;Samaipata|Santa Cruz|-18.1797|-63.8759;Vallegrande|Santa Cruz|-18.4894|-64.1081;San Ignacio de Velasco|Santa Cruz|-16.3739|-60.9599;Concepción|Santa Cruz|-16.1349|-62.0239;San José de Chiquitos|Santa Cruz|-17.8455|-60.7422;Roboré|Santa Cruz|-18.3306|-59.7562;Puerto Suárez|Santa Cruz|-18.9632|-57.7975;Ascensión de Guarayos|Santa Cruz|-15.8967|-63.1877
Trinidad|Beni|-14.8349|-64.9045;Riberalta|Beni|-10.9973|-66.0752;Guayaramerín|Beni|-10.8189|-65.3551;Rurrenabaque|Beni|-14.4437|-67.5313;San Borja|Beni|-14.8582|-66.7475;Santa Ana del Yacuma|Beni|-13.7455|-65.4279
Cobija|Pando|-11.0185|-68.7538`.split(/[;\n]/).map(x => { const [n, d, la, lo] = x.split('|'); return { n, d, la: +la, lo: +lo } })

const tipo = s => /thunder/.test(s) ? 'tormenta' : /snow|sleet/.test(s) ? 'nieve' : /light(rain|showers)/.test(s) ? 'llovizna' : /rain/.test(s) ? 'lluvia' : /fog/.test(s) ? 'niebla' : /^cloudy/.test(s) ? 'nublado' : /partlycloudy/.test(s) ? 'parcial' : 'sol'
const PESO = { sol: 0, parcial: 1, nublado: 2, niebla: 3, llovizna: 4, lluvia: 5, nieve: 6, tormenta: 7 }
const local = t => new Date(new Date(t).getTime() - 4 * 3600e3).toISOString() // Bolivia: UTC-4 todo el año
export const hoy = () => local(Date.now()).slice(0, 10)

/** Resume el pronóstico por horas en días: mínima, máxima, lluvia, viento y cómo estará la mañana, la tarde y la noche. */
export function resumir(j, desde = hoy()) {
  const D = {}
  for (const t of j.properties.timeseries) {
    const l = local(t.time), f = l.slice(0, 10), h = +l.slice(11, 13), i = t.data.instant.details, p = t.data.next_1_hours || t.data.next_6_hours, x = D[f] ??= { t: [], v: [], ll: 0, m: [], d: [], n: [], horas: 0 }
    x.t.push(i.air_temperature); x.v.push((i.wind_speed || 0) * 3.6)
    if (!p) continue
    x.ll += p.details?.precipitation_amount || 0; x.horas += t.data.next_1_hours ? 1 : 6
    if (t.data.next_6_hours?.details?.air_temperature_max !== undefined && !t.data.next_1_hours) x.t.push(t.data.next_6_hours.details.air_temperature_max, t.data.next_6_hours.details.air_temperature_min)
    if (h >= 5) x[h < 12 ? 'm' : h < 18 ? 'd' : 'n'].push(tipo(p.summary.symbol_code))
  }
  // de cada parte del día: si llueve en al menos un tercio de las horas (o hay tormenta), eso; si no, lo que más se repite
  const parte = a => { if (!a.length) return ''; const mal = a.filter(x => PESO[x] >= 4); if (mal.length && (mal.length * 3 >= a.length || mal.includes('tormenta'))) return mal.sort((x, y) => PESO[y] - PESO[x])[0]
    const c = {}; for (const x of a) c[x] = (c[x] || 0) + 1; return Object.keys(c).sort((x, y) => c[y] - c[x])[0] }
  return Object.entries(D).filter(([f, x]) => f >= desde && x.horas >= 12).slice(0, 4).map(([f, x]) => [f, Math.round(Math.min(...x.t)), Math.round(Math.max(...x.t)), Math.round(x.ll * 10) / 10, Math.round(Math.max(...x.v)), parte(x.m), parte(x.d), parte(x.n)])
}
export { C as CIUDADES }

async function correr() {
  const viejo = fs.existsSync('clima.json') ? JSON.parse(fs.readFileSync('clima.json', 'utf8')) : null
  if (viejo?.fecha === hoy() && !process.argv.includes('--ya')) return console.log('El clima de hoy ya está.')
  // MET Norway pide que cada programa diga quién es: se usa la dirección pública de este depósito
  const quien = process.env.QUIEN || (process.env.GITHUB_REPOSITORY ? `BoliviaClima/1.0 github.com/${process.env.GITHUB_REPOSITORY}` : ''); if (!quien) throw Error('Falta QUIEN')
  const out = []
  for (const c of C) {
    for (let v = 0; v < 3; v++) {
      try {
        const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${c.la}&lon=${c.lo}`, { headers: { 'user-agent': quien }, signal: AbortSignal.timeout(20000) })
        if (r.status === 403 || r.status === 429) throw Object.assign(Error('MET Norway respondió ' + r.status), { parar: true })
        if (!r.ok) throw Error('HTTP ' + r.status)
        const dias = resumir(await r.json()); if (dias.length) out.push([c.n, c.d, c.la, c.lo, dias]); break
      } catch (e) { console.log(c.n, e.message); if (e.parar) throw e; await new Promise(r => setTimeout(r, 3000)) }
    }
    await new Promise(r => setTimeout(r, 400))
  }
  if (out.length < C.length * .8) throw Error(`solo ${out.length} ciudades: se queda el archivo anterior`)
  fs.writeFileSync('clima.json', JSON.stringify({ formato: 1, fecha: hoy(), fuente: 'MET Norway, CC BY 4.0', ciudades: out }))
  console.log(out.length, 'ciudades')
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) await correr()