// Načte technické údaje vozidla z registru Ministerstva dopravy. Klíč zůstává jen na serveru.
const cache = new Map();
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status, error) => res.status(status).json({ error });
  if (req.method !== 'POST') return fail(405, 'method');
  const site = req.headers['sec-fetch-site'];
  if (site && site !== 'same-origin') return fail(403, 'origin');
  const vin = String((req.body && req.body.vin) || '').toUpperCase().trim();
  if (!/^[A-Z0-9]{5,17}$/.test(vin)) return fail(400, 'vin');
  const key = (process.env.DATAOVOZIDLECH_API_KEY || '').trim();
  if (!key) return fail(503, 'nokey');
  const hit = cache.get(vin);
  if (hit && Date.now() - hit.t < 36e5) return res.status(200).json(hit.d);
  try {
    const r = await fetch('https://api.dataovozidlech.cz/api/vehicletechnicaldata/v2?vin=' + vin, { headers: { API_KEY: key }, signal: AbortSignal.timeout(10000) });
    const text = await r.text();
    if (r.status === 429 || /maxim[aá]ln[ií] po[cč]et/i.test(text)) return fail(429, 'limit');
    if (r.status === 401 || r.status === 403) return fail(502, 'badkey');
    if (r.status === 404) return fail(404, 'notfound');
    let j; try { j = JSON.parse(text); } catch { console.error('registr', r.status); return fail(502, 'upstream'); }
    const x = j && j.Data;
    if (!x || !(x.VIN || x.TovarniZnacka)) { console.error('registr bez dat', r.status, j && j.Status); return fail(r.ok ? 404 : 502, r.ok ? 'notfound' : 'upstream'); }
    const d = { vin: x.VIN, znacka: x.TovarniZnacka, model: x.ObchodniOznaceni, palivo: x.Palivo, vykon: x.MotorMaxVykon, objem: x.MotorZdvihObjem, registrace: x.DatumPrvniRegistrace, stk: x.PravidelnaTechnickaProhlidkaDo, barva: x.VozidloKaroserieBarva, elektro: x.VozidloElektricke, hybrid: x.VozidloHybridni };
    if (cache.size > 500) cache.clear();
    cache.set(vin, { t: Date.now(), d });
    return res.status(200).json(d);
  } catch (e) { console.error('registr', e.name); return fail(502, 'upstream'); }
};
