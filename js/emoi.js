/* emơi — shared code used by every page: header, footer, data loading and small drawing helpers. */
window.Emoi = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const qs = k => new URLSearchParams(location.search).get(k);
  const cache = {};
  const load = name => cache[name] ??= fetch(`data/${name}.json`, { cache: 'no-cache' }).then(r => r.json());

  const CONTINENTS = {
    'north-america': { name: 'North America', bounds: [[14, -128], [56, -60]] },
    'europe': { name: 'Europe', bounds: [[35, -12], [61, 32]] },
    'asia': { name: 'Asia', bounds: [[-8, 65], [50, 145]] },
    'australia': { name: 'Australia', bounds: [[-44, 112], [-10, 155]] }
  };

  /* Header and footer are written once here, so every page stays the same. */
  function chrome(active) {
    const head = document.getElementById('site-header');
    if (head) head.innerHTML = `<div class="wrap nav">
      <a href="index.html" class="logo" aria-label="emơi home">emơi</a>
      <nav aria-label="Main">
        <a href="booths.html"${active === 'find' ? ' aria-current="page"' : ''}>Find a booth</a>
        <a href="wall.html"${active === 'wall' ? ' aria-current="page"' : ''}>Photo wall</a>
        <a href="about.html"${active === 'about' ? ' aria-current="page"' : ''}>About</a>
      </nav></div>`;
    const foot = document.getElementById('site-footer');
    if (foot) load('site').then(s => {
      const soc = [['Instagram', s.instagram], ['TikTok', s.tiktok], ['Pinterest', s.pinterest]].filter(x => x[1]);
      foot.innerHTML = `<div class="wrap foot"><div class="cols">
        <div style="max-width:320px"><p class="script" style="font-size:56px">emơi</p>
          <p style="margin:6px 0 18px;font-size:14px;color:var(--muted)">${esc(s.about)}</p>
          <p style="margin:0 0 14px;font-size:14px;font-weight:500">${esc(s.email)}</p>
          <p style="margin:0;display:flex;gap:16px;font-size:14px">${soc.map(([n, u]) => `<a href="${esc(u)}" rel="noopener">${n}</a>`).join('')}</p></div>
        <div class="links">
          <div><p>Explore</p><a href="booths.html">Find a booth</a><a href="index.html#continents">By continent</a><a href="index.html#featured">Featured booths</a><a href="wall.html">Photo wall</a></div>
          <div><p>Community</p><a href="upload.html">Upload a photo</a><a href="about.html#submit">Submit a booth</a></div>
          <div><p>Support</p><a href="about.html#contact">Contact</a><a href="about.html#faq">FAQ</a></div>
        </div></div>
        <p class="base">© ${new Date().getFullYear()} emơi</p></div>`;
    });
  }

  /* Distance in km between two {lat,lng} points */
  function km(a, b) {
    const R = 6371, t = Math.PI / 180, dLa = (b.lat - a.lat) * t, dLo = (b.lng - a.lng) * t;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const fmtKm = d => d < 1 ? Math.round(d * 100) * 10 + ' m' : d < 100 ? d.toFixed(1) + ' km' : Math.round(d) + ' km';

  const label = {
    type: t => t === 'digital' ? 'Digital' : t === 'analogue' ? 'Analogue' : 'Type not confirmed',
    tone: t => ({ bw: 'Black & white', sepia: 'B&W or sepia', colour: 'Colour' }[t] || 'Tone not confirmed'),
    kind: k => ({ store: 'Photo store', popup: 'Pop-up', booth: 'Booth', studio: 'Studio' }[k] || 'Booth'),
    access: v => ({ free: 'Free access', private: 'Private access' }[v] || 'Access not confirmed'),
    accessNote: v => ({ free: 'Open to everyone: a shop, market, museum, hotel or public space', private: 'Inside a bar, club, games venue or paid venue, so you may need a ticket, a drink or to be 18+' }[v] || ''),
    layout: v => ({ vertical: 'One vertical strip', horizontal: 'One horizontal strip', various: 'Several layouts to choose from' }[v] || 'Layout not confirmed'),
    strips: b => b.strips ? `${b.strips} strip${b.strips > 1 ? 's' : ''} per session` : 'Not confirmed',
    price: b => b.price || 'Price not listed',
    frames: b => b.frames ? `${b.frames} frames` : b.frames_note === 'Various' ? 'Various frame options' : 'Frames not confirmed',
    yn: v => v === 'yes' ? 'Yes' : v === 'no' ? 'No' : 'Not confirmed',
    payment: v => ({ card: 'Card only', cash: 'Cash only', both: 'Card and cash' }[v] || 'Not confirmed'),
    booking: v => ({ 'walk-in': 'Walk-in only', booking: 'Booking needed', both: 'Walk-in or booking' }[v] || 'Not confirmed')
  };
  const format = b => [b.type !== 'unknown' ? label.type(b.type) : 'Photo booth', b.tone !== 'unknown' ? label.tone(b.tone).toLowerCase() : '', b.frames ? b.frames + ' frames' : ''].filter(Boolean).join(' · ');

  function tags(b) {
    const pay = { card: 'Card only', cash: 'Cash only', both: 'Card & cash' }[b.payment];
    const t = (name, v) => v === 'yes' ? `<span class="tag yes">${name} ✓</span>` : v === 'no' ? `<span class="tag">No ${name.toLowerCase()}</span>` : '';
    const acc = b.access === 'free' ? '<span class="tag yes">Free access</span>' : b.access === 'private' ? '<span class="tag priv">Private access</span>' : '';
    return [acc, pay ? `<span class="tag">${pay}</span>` : '', b.booking === 'walk-in' ? '<span class="tag yes">Walk-in ✓</span>' : b.booking === 'booking' ? '<span class="tag yes">Booking needed</span>' : '',
      t('QR', b.qr_video), t('Props', b.props), t('Phone stand', b.phone_stand),
      b.kind === 'studio' ? '<span class="tag">Studio</span>' : '',
      b.kind === 'popup' ? `<span class="tag yes">Pop-up${b.popup_dates ? ' · ' + esc(b.popup_dates) : ''}</span>` : ''].join('');
  }

  /* Drawn example strip, used until a real example photo is added in the admin page */
  function strip(b, size = 'small') {
    const n = b.frames || 4, grid = b.layout === 'various' || b.layout === 'grid', row = b.layout === 'horizontal';
    const pal = b.tone === 'colour' ? [['#f6dde0', '#7a4a52'], ['#e9e5e3', '#5a5557'], ['#f2d0d5', '#6b4048'], ['#dcd7d5', '#4f4a4c']]
      : b.tone === 'sepia' ? [['#e6d3b6', '#4a3420'], ['#dcc6a4', '#3f2d1b']]
      : [['#cfcfcf', '#2a2a2a'], ['#bdbdbd', '#333'], ['#d9d9d9', '#262626'], ['#c4c4c4', '#2e2e2e']];
    const W = row ? (size === 'big' ? 220 : 110) : size === 'big' ? 132 : 64, fh = row ? (size === 'big' ? 56 : 24) : size === 'big' ? (grid ? 92 : 104) : (grid ? 44 : 22), gap = size === 'big' ? 7 : 4;
    const cols = row ? n : grid ? 2 : 1, fw = (W - (size === 'big' ? 18 : 10) - gap * (cols - 1)) / cols;
    let cells = '';
    for (let i = 0; i < n; i++) {
      const [bg, fg] = pal[i % pal.length], dx = [0, -4, 4, 0][i % 4];
      cells += `<div style="background:${bg};height:${fh}px;overflow:hidden"><svg viewBox="0 0 40 34" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g fill="${fg}" transform="translate(${dx} 0)"><circle cx="20" cy="15" r="7"/><ellipse cx="20" cy="34" rx="13" ry="10"/></g></svg></div>`;
    }
    const pad = size === 'big' ? '9px 9px 30px' : '5px 5px 12px';
    return `<div class="ministrip" aria-hidden="true" style="background:#fff;padding:${pad};width:${W}px;box-shadow:0 4px 12px rgba(60,40,45,.16);display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:${gap}px;align-self:center${size === 'big' ? ';transform:rotate(-2deg)' : ''}">${cells}</div>`;
  }
  const exampleStrip = (b, size) => b.example_strip ? `<img src="${esc(b.example_strip)}" alt="Example strip from ${esc(b.name)}" style="width:${size === 'big' ? 150 : 64}px;height:auto;align-self:center;box-shadow:0 4px 12px rgba(60,40,45,.16)">` : strip(b, size);

  /* Little drawn booth, used until a real booth photo is added */
  function boothArt(b) {
    if (b.photo) return `<img src="${esc(b.photo)}" alt="${esc(b.name)}" loading="lazy">`;
    const cab = b.type === 'digital' ? '#e3a9b2' : '#8d8889';
    return `<svg viewBox="0 0 80 130" width="80" height="130" aria-hidden="true"><rect x="8" y="14" width="64" height="116" rx="3" fill="${cab}"/><rect x="14" y="4" width="52" height="14" rx="2" fill="${cab}"/><text x="40" y="14.5" text-anchor="middle" font-size="7" font-family="Raleway,sans-serif" font-weight="600" fill="#fbfaf8">PHOTO</text><rect x="16" y="26" width="34" height="104" fill="#e9b9c0"/><path d="M22 26v104M28 26v104M34 26v104M40 26v104M46 26v104" stroke="#d69ca6" stroke-width="1.4"/><rect x="54" y="34" width="12" height="18" rx="1" fill="#fbfaf8" opacity=".85"/></svg>`;
  }

  /* Dotted cross-stitch ornament for featured cards without a photo */
  const ART = { blush: ['#f2cfd4', '#fbfaf8'], grey: ['#cdc9c8', '#fbfaf8'], paper: ['#ebe6df', '#e3a9b2'] };
  function ornament(key) {
    const [bg, dot] = ART[key] || ART.blush;
    return `<div style="position:absolute;inset:0;background:${bg}"><svg viewBox="0 0 300 400" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="${dot}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0 7"><path d="M150 40C110 60 110 110 150 120 190 110 190 60 150 40Z"/><path d="M150 120C100 150 100 200 150 210 200 200 200 150 150 120Z"/><path d="M150 210C100 240 100 290 150 300 200 290 200 240 150 210Z"/><path d="M150 300C110 320 110 360 150 372 190 360 190 320 150 300Z"/><path d="M150 120C210 115 250 150 240 190 232 222 195 222 192 196 190 176 214 172 220 186"/><path d="M150 120C90 115 50 150 60 190 68 222 105 222 108 196 110 176 86 172 80 186"/><path d="M150 300C210 305 250 270 240 230M150 300C90 305 50 270 60 230"/></g></svg></div>`;
  }

  /* Map pins (Leaflet) */
  function pinIcon(b, n) {
    const cls = ['pin', b.type === 'digital' ? 'digital' : '', b.kind === 'store' || b.kind === 'studio' ? 'store' : '', b.kind === 'popup' ? 'popup' : '', n ? 'numbered' : ''].join(' ');
    const s = n ? 26 : 18;
    return L.divIcon({ className: '', html: `<div class="${cls}">${n || ''}</div>`, iconSize: [s, s], iconAnchor: [s / 2, s / 2] });
  }
  const meIcon = () => L.divIcon({ className: '', html: '<div class="pin me"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });
  function baseMap(el, opts = {}) {
    const map = L.map(el, { zoomControl: true, scrollWheelZoom: true, ...opts });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19, subdomains: 'abcd',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(map);
    return map;
  }
  const popup = b => `<strong>${esc(b.name)}</strong><br>${esc(format(b))}<br>${esc(label.price(b))}${b.access !== 'unknown' ? ' · ' + label.access(b.access) : ''}<br><a href="booth.html?id=${encodeURIComponent(b.id)}">See details</a>`;

  /* Turn a typed place into coordinates (OpenStreetMap's free search) */
  async function geocode(q) {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`, { headers: { 'Accept-Language': 'en' } });
    const j = await r.json();
    return j[0] ? { lat: +j[0].lat, lng: +j[0].lon, label: j[0].display_name.split(',')[0], box: j[0].boundingbox.map(Number) } : null;
  }

  return { esc, qs, load, CONTINENTS, chrome, km, fmtKm, label, format, tags, strip, exampleStrip, boothArt, ornament, pinIcon, meIcon, baseMap, popup, geocode };
})();
