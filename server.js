/* =========================================================
   Máy chủ trang bio + trang quản trị (#eeaa) của TN Tâm Nguyễn Mobile.
   Gốc lấy từ bản Xi Trum Mobile, thêm: bảng giá sửa máy, ô dạng danh sách
   (gói cước) và ô ảnh. Phần riêng của shop nằm ở lib/site.js.
   Không dùng thư viện ngoài, chỉ cần Node 20+.

   Biến môi trường:
     ADMIN_USER      tên đăng nhập (mặc định: admin)
     ADMIN_PASSWORD  mật khẩu (bắt buộc, không có thì trang quản trị bị khoá)
     DATA_DIR        thư mục lưu dữ liệu (mặc định ./data, trên Coolify: /data)
     PORT            cổng (mặc định 80)
   ========================================================= */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

// ---- .env cục bộ (chỉ để chạy thử trên máy) ----
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch (e) {}

const PORT = +process.env.PORT || 80;
const PUB = path.join(__dirname, 'public');
const DATA = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'data'));
const UPLOADS = path.join(DATA, 'uploads');
const SITE_FILE = path.join(DATA, 'site.json');
const STATS_FILE = path.join(DATA, 'stats.json');
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SITE = require('./lib/site.js');
const CATS = SITE.cats.map(c => c[0]);

fs.mkdirSync(UPLOADS, { recursive: true });

// ---- Dữ liệu ----
function readJSON(f, fallback) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return fallback; } }
function writeJSON(f, obj) {
  const tmp = f + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 1));
  if (fs.existsSync(f)) fs.copyFileSync(f, f + '.bak');
  fs.renameSync(tmp, f);
}
let site = readJSON(SITE_FILE, null);
if (!site) { site = readJSON(path.join(__dirname, 'seed', 'site.json'), { rev: 1, settings: {}, products: [] }); writeJSON(SITE_FILE, site); }

let SECRET;
const secretFile = path.join(DATA, '.secret');
try { SECRET = fs.readFileSync(secretFile, 'utf8').trim(); } catch (e) {}
if (!SECRET) { SECRET = crypto.randomBytes(32).toString('hex'); fs.writeFileSync(secretFile, SECRET); }

// ---- Lượt xem ----
let stats = readJSON(STATS_FILE, { days: {} });
let statsDirty = false;
const seen = new Map(); // ngày -> Set(mã khách)
function kstDay(t) { return new Date((t || Date.now()) + 9 * 3600e3).toISOString().slice(0, 10); }
function hit(page, ip, ua) {
  if (/bot|crawl|spider|slurp|preview|facebookexternalhit|headless/i.test(ua || '')) return;
  const day = kstDay();
  const d = stats.days[day] || (stats.days[day] = { home: 0, catalog: 0, uniq: 0 });
  d[page] = (d[page] || 0) + 1;
  if (!seen.has(day)) { seen.clear(); seen.set(day, new Set()); }
  const key = crypto.createHash('sha1').update(day + ip + ua).digest('hex').slice(0, 16);
  const set = seen.get(day);
  if (!set.has(key)) { set.add(key); d.uniq = (d.uniq || 0) + 1; }
  statsDirty = true;
}
setInterval(() => { if (statsDirty) { statsDirty = false; try { writeJSON(STATS_FILE, stats); } catch (e) { console.error(e); } } }, 10e3).unref();
function flush() { if (statsDirty) try { writeJSON(STATS_FILE, stats); } catch (e) {} process.exit(0); }
process.on('SIGTERM', flush); process.on('SIGINT', flush);

// ---- Công cụ cho lib/site.js ----
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const digits = s => String(s || '').replace(/\D/g, '');
const hhmm = s => (/^\d{1,2}:\d{2}$/.test(s || '') ? s : '');
const H = {
  esc, digits, hhmm,
  // số Hàn 010-1234-5678 -> 821012345678
  intl: s => { const d = digits(s); return d.startsWith('82') ? d : '82' + d.replace(/^0/, ''); },
  tel: s => { const d = digits(s); return d.startsWith('82') || d.startsWith('84') ? '+' + d : '+82' + d.replace(/^0/, ''); },
  ampm(t) { const [h, m] = (t || '0:00').split(':').map(Number); const hh = ((h + 11) % 12) + 1; return hh + ':' + String(m).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); },
  hour: t => String(+t.split(':')[0] + +t.split(':')[1] / 60),
  // Link Naver Map: lấy địa chỉ đến số nhà (bỏ phần "폰매장", "1층"…)
  map(a) {
    const parts = String(a || '').split(/\s+/); let last = -1;
    parts.forEach((p, i) => { if (/\d/.test(p) && !/층$/.test(p)) last = i; });
    const q = (last >= 0 ? parts.slice(0, last + 1) : parts).join(' ').replace(/[,.·]+$/, '');
    return 'https://map.naver.com/p/search/' + encodeURIComponent(q);
  },
  // *chữ* -> <em>chữ</em>
  em: s => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>'),
  img: p => (p.img ? p.img.replace(/^\//, '') : ''),
};

const tplCache = {};
function render(file) {
  const tpl = tplCache[file] || (tplCache[file] = fs.readFileSync(path.join(PUB, file), 'utf8'));
  const v = SITE.vars(site.settings || {}, H, site);
  const raw = SITE.html ? SITE.html(site, H) : {};
  return tpl.replace(/\{\{([a-z0-9_]+)\}\}/g, (m, k) => (k in raw ? raw[k] : k in v ? esc(v[k]) : m));
}

// ---- Đăng nhập ----
function sign(payload) { const b = Buffer.from(JSON.stringify(payload)).toString('base64url'); return b + '.' + crypto.createHmac('sha256', SECRET).update(b).digest('base64url'); }
const pwTag = () => crypto.createHash('sha256').update(ADMIN_PASSWORD + SECRET).digest('hex').slice(0, 12); // đổi mật khẩu = đăng xuất mọi nơi
function verify(tok) {
  if (!tok || !ADMIN_PASSWORD) return null;
  const [b, sig] = String(tok).split('.');
  if (!b || !sig) return null;
  const good = crypto.createHmac('sha256', SECRET).update(b).digest('base64url');
  if (good.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(good), Buffer.from(sig))) return null;
  try { const p = JSON.parse(Buffer.from(b, 'base64url').toString()); return p.exp > Date.now() && p.pw === pwTag() ? p : null; } catch (e) { return null; }
}
function safeEq(a, b) { const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest(); return crypto.timingSafeEqual(x, y); }
const fails = new Map();
const allFails = { n: 0, until: 0 }; // chặn chung khi bị dò mật khẩu từ nhiều IP
function blocked(ip) { const f = fails.get(ip); return (f && f.n >= 5 && Date.now() < f.until) || (allFails.n >= 50 && Date.now() < allFails.until); }
function failed(ip) {
  const f = fails.get(ip) || { n: 0, until: 0 }; if (Date.now() > f.until) f.n = 0; f.n++; f.until = Date.now() + 15 * 60e3; fails.set(ip, f);
  if (Date.now() > allFails.until) allFails.n = 0; allFails.n++; allFails.until = Date.now() + 15 * 60e3;
  if (fails.size > 5000) fails.clear();
}

// ---- Tiện ích HTTP ----
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
// IP thật do proxy của Coolify (Traefik) ghi vào; không lấy phần đầu X-Forwarded-For vì khách có thể tự điền
function clientIp(req) {
  if (req.headers['x-real-ip']) return String(req.headers['x-real-ip']).trim();
  const xff = String(req.headers['x-forwarded-for'] || '').split(',').map(s => s.trim()).filter(Boolean);
  return xff.length ? xff[xff.length - 1] : String(req.socket.remoteAddress || '');
}
function send(req, res, code, body, type, extra) {
  const h = Object.assign({ 'Content-Type': type || 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' }, extra || {});
  let buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
  if (buf.length > 1024 && /text|javascript|json|svg/.test(h['Content-Type']) && /gzip/.test(req.headers['accept-encoding'] || '')) { buf = zlib.gzipSync(buf); h['Content-Encoding'] = 'gzip'; h['Vary'] = 'Accept-Encoding'; }
  h['Content-Length'] = buf.length;
  res.writeHead(code, h); res.end(req.method === 'HEAD' ? undefined : buf);
}
const json = (req, res, code, obj) => send(req, res, code, JSON.stringify(obj), 'application/json; charset=utf-8', { 'Cache-Control': 'no-store' });
function readBody(req, limit) {
  return new Promise((ok, bad) => {
    const chunks = []; let n = 0;
    req.on('data', c => { n += c.length; if (n > limit) { bad(Object.assign(new Error('Ảnh quá lớn'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => ok(Buffer.concat(chunks))); req.on('error', bad);
  });
}
async function bodyJSON(req, limit) { const b = await readBody(req, limit || 256e3); try { return JSON.parse(b.toString('utf8') || '{}'); } catch (e) { throw Object.assign(new Error('bad json'), { code: 400 }); } }
function serveFile(req, res, file, cache) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(req, res, 404, 'Không tìm thấy');
    const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const etag = '"' + st.size.toString(36) + '-' + st.mtimeMs.toString(36) + '"';
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, { ETag: etag }); return res.end(); }
    if (/text|javascript|svg/.test(type)) return send(req, res, 200, fs.readFileSync(file), type, { 'Cache-Control': cache, ETag: etag });
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Cache-Control': cache, ETag: etag, 'X-Content-Type-Options': 'nosniff' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}
function inside(base, p) { const f = path.resolve(base, '.' + path.posix.normalize('/' + p)); return f.startsWith(base + path.sep) ? f : null; }

// ---- Kiểm tra dữ liệu gửi lên ----
const bad = msg => Object.assign(new Error(msg), { code: 400 });
const str = (v, max) => String(v == null ? '' : v).slice(0, max || 300).trim();
function cleanProduct(p) {
  return {
    id: /^[a-z0-9]{4,24}$/i.test(p.id || '') ? p.id : 'p' + crypto.randomBytes(5).toString('hex'),
    cat: CATS.includes(p.cat) ? p.cat : CATS[0],
    name: str(p.name, 120), spec: str(p.spec, 200), note: str(p.note, 300), price: str(p.price, 40), tag: str(p.tag, 24),
    color: /^#[0-9a-f]{3,8}$/i.test(p.color || '') ? p.color : '',
    img: /^\/(uploads|assets|media)\/[\w\-./]+\.(webp|jpe?g|png)$/i.test(p.img || '') && !String(p.img).includes('..') ? p.img : '',
    featured: !!p.featured,
  };
}
const IMG_RE = /^\/(uploads|assets|media)\/[\w\-./]+\.(webp|jpe?g|png)$/i;
// Ô dạng danh sách nhiều cột (gói cước…): bỏ dòng thiếu cột bắt buộc đầu tiên
function cleanRows(f, rows) {
  if (!Array.isArray(rows)) return [];
  return rows.slice(0, 20).map(r => {
    const o = {};
    for (const c of f.cols) o[c.k] = c.type === 'bool' ? !!(r && r[c.k]) : str(r && r[c.k], 120);
    return o;
  }).filter(o => o[f.key]);
}
// Giá sửa tính theo nghìn won. "" = Liên hệ, 130 = 130.000₩, "130-230" = khoảng giá. Gõ đủ 130.000 cũng hiểu.
function repairPrice(v, where) {
  const t = String(v == null ? '' : v).replace(/[\s.,₩k]/gi, '').replace(/[–—~]/g, '-');
  if (!t || t === '0') return null;
  if (!/^\d{1,7}(-\d{1,7})?$/.test(t)) throw bad(where + ': giá "' + str(v, 30) + '" không đúng. Nhập số, VD 130 hoặc 130-230');
  const n = t.split('-').map(x => (+x >= 10000 ? +x / 1000 : +x));
  if (n.length === 1) return n[0];
  if (n[0] > n[1]) throw bad(where + ': khoảng giá phải từ thấp đến cao');
  return n[0] + '-' + n[1];
}
function cleanRepair(b) {
  const cur = site.repair, out = { series: cur.series, iphone: {}, ipad: {} };
  for (const kind of ['iphone', 'ipad']) for (const m of Object.keys(cur[kind])) {
    const row = (b[kind] && b[kind][m]) || {}; out[kind][m] = {};
    for (const k of Object.keys(cur[kind][m])) out[kind][m][k] = k in row ? repairPrice(row[k], (kind === 'ipad' ? 'iPad ' : 'iPhone ') + m) : cur[kind][m][k];
  }
  return out;
}
function cleanSettings(s) {
  const out = Object.assign({}, site.settings);
  for (const f of SITE.fields) {
    if (!(f.k in s)) continue;
    if (f.type === 'lines') { out[f.k] = Array.isArray(s[f.k]) ? s[f.k].map(x => str(x, 200)).filter(Boolean).slice(0, 20) : []; continue; }
    if (f.type === 'rows') { out[f.k] = cleanRows(f, s[f.k]); continue; }
    const v = str(s[f.k], 300);
    if (f.type === 'img') { out[f.k] = IMG_RE.test(v) && !v.includes('..') ? v : ''; continue; }
    if (f.type === 'time' && v && !hhmm(v)) throw bad(f.label + ': giờ phải có dạng 11:00');
    if (f.type === 'url' && v && !/^https:\/\//.test(v)) throw bad(f.label + ' phải bắt đầu bằng https://');
    out[f.k] = v;
  }
  return out;
}
function save() { site.rev = (site.rev || 0) + 1; writeJSON(SITE_FILE, site); }
function statsSummary() {
  const days = []; const now = Date.now();
  for (let i = 29; i >= 0; i--) { const d = kstDay(now - i * 864e5); const v = stats.days[d] || {}; days.push({ day: d, home: v.home || 0, catalog: v.catalog || 0, uniq: v.uniq || 0 }); }
  const sum = (arr, k) => arr.reduce((a, x) => a + x[k], 0);
  let total = 0; for (const v of Object.values(stats.days)) total += (v.home || 0) + (v.catalog || 0);
  return { days, today: days[29], last7: { views: sum(days.slice(-7), 'home') + sum(days.slice(-7), 'catalog'), uniq: sum(days.slice(-7), 'uniq') }, last30: { views: sum(days, 'home') + sum(days, 'catalog'), uniq: sum(days, 'uniq') }, total };
}
const META = { title: SITE.title, logo: SITE.logo, cats: SITE.cats, fields: SITE.fields, pfields: SITE.pfields || ['price', 'spec', 'note', 'tag', 'featured'], featuredLabel: SITE.featuredLabel || '', hasCatalog: !!SITE.pages['/catalog.html'], repair: SITE.repair || null };

// ---- Định tuyến ----
async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = decodeURIComponent(url.pathname);
  const ip = clientIp(req);

  if (SITE.pages[p]) return send(req, res, 200, render(SITE.pages[p]), TYPES['.html'], { 'Cache-Control': 'no-cache' });
  if (p === '/products.js' && SITE.productsJs) return send(req, res, 200, SITE.productsJs(site, H), TYPES['.js'], { 'Cache-Control': 'no-cache' });
  if (p === '/healthz') return send(req, res, 200, 'ok');

  if (p === '/api/hit' && req.method === 'POST') {
    try { const b = await bodyJSON(req, 2000); hit(b.p === 'catalog' ? 'catalog' : 'home', ip, req.headers['user-agent']); } catch (e) {}
    res.writeHead(204); return res.end();
  }
  if (p === '/api/meta') return json(req, res, 200, META);
  if (p === '/api/login' && req.method === 'POST') {
    if (!ADMIN_PASSWORD) return json(req, res, 503, { error: 'Chưa cài mật khẩu quản trị (ADMIN_PASSWORD) trên máy chủ.' });
    if (blocked(ip)) return json(req, res, 429, { error: 'Sai quá nhiều lần. Thử lại sau 15 phút.' });
    const b = await bodyJSON(req, 4000);
    const ok = safeEq(b.user || '', ADMIN_USER) & safeEq(b.pass || '', ADMIN_PASSWORD);
    if (!ok) { failed(ip); await new Promise(r => setTimeout(r, 600)); return json(req, res, 401, { error: 'Sai tên đăng nhập hoặc mật khẩu.' }); }
    fails.delete(ip);
    return json(req, res, 200, { token: sign({ u: ADMIN_USER, exp: Date.now() + 30 * 864e5, pw: pwTag() }), user: ADMIN_USER });
  }
  if (p.startsWith('/api/admin/')) {
    const tok = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!verify(tok)) return json(req, res, 401, { error: 'Phiên đăng nhập đã hết, vui lòng đăng nhập lại.' });
    const r = p.slice('/api/admin/'.length);
    if (r === 'data' && req.method === 'GET') return json(req, res, 200, site);
    if (r === 'stats' && req.method === 'GET') return json(req, res, 200, statsSummary());
    if (r === 'products' && req.method === 'PUT') {
      const b = await bodyJSON(req, 1e6);
      if (b.rev !== site.rev) return json(req, res, 409, { error: 'Dữ liệu vừa được sửa ở nơi khác. Đã tải bản mới nhất, hãy thử lại.', site });
      if (!Array.isArray(b.products) || b.products.length > 500) return json(req, res, 400, { error: 'Danh sách không hợp lệ' });
      site.products = b.products.map(cleanProduct).filter(x => x.name);
      save(); return json(req, res, 200, site);
    }
    if (r === 'settings' && req.method === 'PUT') {
      const b = await bodyJSON(req, 1e5);
      if (b.rev !== site.rev) return json(req, res, 409, { error: 'Dữ liệu vừa được sửa ở nơi khác. Đã tải bản mới nhất, hãy thử lại.', site });
      site.settings = cleanSettings(b.settings || {});
      save(); return json(req, res, 200, site);
    }
    if (r === 'repair' && req.method === 'PUT' && site.repair) {
      const b = await bodyJSON(req, 2e5);
      if (b.rev !== site.rev) return json(req, res, 409, { error: 'Dữ liệu vừa được sửa ở nơi khác. Đã tải bản mới nhất, hãy thử lại.', site });
      site.repair = cleanRepair(b.repair || {});
      save(); return json(req, res, 200, site);
    }
    if (r === 'upload' && req.method === 'POST') {
      const buf = await readBody(req, 6e6);
      let ext = null;
      if (buf[0] === 0xff && buf[1] === 0xd8) ext = 'jpg';
      else if (buf.slice(0, 4).toString('hex') === '89504e47') ext = 'png';
      else if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') ext = 'webp';
      if (!ext) return json(req, res, 400, { error: 'Chỉ nhận ảnh JPG, PNG hoặc WebP.' });
      const name = Date.now().toString(36) + crypto.randomBytes(4).toString('hex') + '.' + ext;
      fs.writeFileSync(path.join(UPLOADS, name), buf);
      return json(req, res, 200, { url: '/uploads/' + name });
    }
    return json(req, res, 404, { error: 'Không có chức năng này' });
  }
  if (p.startsWith('/uploads/')) { const f = inside(UPLOADS, p.slice(8)); return f ? serveFile(req, res, f, 'public, max-age=31536000, immutable') : send(req, res, 404, 'Không tìm thấy'); }
  if (p.startsWith('/api/')) return json(req, res, 404, { error: 'Không tìm thấy' });

  const f = inside(PUB, p);
  if (!f) return send(req, res, 404, 'Không tìm thấy');
  const isImg = /\.(webp|jpe?g|png|svg|ico|mp4|woff2)$/i.test(f);
  return serveFile(req, res, f, isImg ? 'public, max-age=2592000' : 'no-cache');
}

http.createServer((req, res) => {
  handle(req, res).catch(e => { if (!res.headersSent) json(req, res, e.code >= 400 && e.code < 600 ? e.code : 500, { error: e.code ? e.message : 'Lỗi máy chủ' }); if (!e.code) console.error(e); });
}).listen(PORT, () => console.log(SITE.title + ' chạy ở cổng ' + PORT + (ADMIN_PASSWORD ? '' : ' (CHƯA có ADMIN_PASSWORD: trang quản trị bị khoá)')));
