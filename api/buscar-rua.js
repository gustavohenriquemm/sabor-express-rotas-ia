const norm = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const ALLOWED_SP_BAIRROS = [
  'pirajucara',
  'campo limpo',
  'capao redondo',
  'vila andrade',
  'jardim umarama',
  'jardim catanduva',
  'jardim taboao',
  'jardim monte kemel',
  'jardim bom refugio',
  'parque arariba',
  'parque regina',
];

function isInRadius(cidade, bairro, uf) {
  if (uf && norm(uf) !== 'sp') return false;
  const c = norm(cidade);
  const b = norm(bairro);
  if (c.includes('embu') || c.includes('taboao')) return true;
  if (b.includes('pirajucara')) return true;
  if (c.includes('sao paulo') && ALLOWED_SP_BAIRROS.some((k) => b.includes(k))) return true;
  return false;
}

async function fetchJson(url, headers = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);
  try {
    const r = await fetch(url, { headers, signal: ctrl.signal });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  const raw = String(req.query.q || '').trim();
  if (raw.length < 3) return res.json([]);

  // Extract optional trailing house number
  const numMatch = raw.match(/^(.*?)[\s,]+(\d+[a-zA-Z]?)$/);
  const streetOnly = (numMatch ? numMatch[1] : raw).trim();
  const numero = numMatch ? numMatch[2] : '';

  // Clean prefix/prepositions for ViaCEP street search
  let viacepTerm = streetOnly
    .replace(/^(rua|r\.|av\.|avenida|estrada|est\.|alameda|al\.|travessa|viela|praca|praça)\s+/i, '')
    .replace(/^(da|do|das|dos|de)\s+/i, '')
    .trim();
  if (viacepTerm.length < 3) viacepTerm = streetOnly;

  const [embuRows, taboaoRows, spRows, nomRows] = await Promise.all([
    fetchJson(`https://viacep.com.br/ws/SP/Embu%20das%20Artes/${encodeURIComponent(viacepTerm)}/json/`),
    fetchJson(`https://viacep.com.br/ws/SP/Tabo%C3%A3o%20da%20Serra/${encodeURIComponent(viacepTerm)}/json/`),
    fetchJson(`https://viacep.com.br/ws/SP/S%C3%A3o%20Paulo/${encodeURIComponent(viacepTerm)}/json/`),
    fetchJson(
      `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=8&countrycodes=br&viewbox=-46.93,-23.56,-46.72,-23.72&bounded=1&q=${encodeURIComponent(streetOnly + ', SP')}`,
      { 'User-Agent': 'SaborExpress-BellaNapoli/1.0 (academic-demo)' }
    ),
  ]);

  const out = [];
  const seen = new Set();
  const push = (item) => {
    if (!item.label || !isInRadius(item.cidade, item.bairro, item.uf)) return;
    const key = norm(item.label + '|' + item.bairro + '|' + item.cidade);
    if (seen.has(key)) return;
    seen.add(key);
    out.push(item);
  };

  for (const list of [embuRows, taboaoRows, spRows]) {
    if (!Array.isArray(list)) continue;
    for (const row of list.slice(0, 12)) {
      if (!row.logradouro) continue;
      push({
        label: row.logradouro,
        bairro: row.bairro || 'Região',
        cidade: row.localidade || 'Embu das Artes',
        uf: row.uf || 'SP',
        cep: row.cep || '',
        numero,
      });
    }
  }

  if (Array.isArray(nomRows)) {
    for (const row of nomRows) {
      const a = row.address || {};
      const road = a.road || a.pedestrian || a.residential || (row.display_name || '').split(',')[0];
      const city = a.city || a.town || a.municipality || 'Embu das Artes';
      const bairro = a.suburb || a.neighbourhood || a.city_district || '';
      push({
        label: road,
        bairro: bairro || 'Região',
        cidade: city,
        uf: 'SP',
        cep: a.postcode || '',
        numero,
      });
    }
  }

  return res.json(out.slice(0, 10));
};
