/* Trang quản trị – chỉ tải khi mở #eeaa. Bản màu cam của TN Mobile; tên shop, danh mục,
   ô cài đặt lấy từ /api/meta (lib/site.js). */
(function () {
  'use strict';
  var HASH = '#eeaa', TOKEN_KEY = 'xt_admin_token';
  var CATS = [], CAT_NAME = {};
  try { localStorage.setItem('xt_admin_seen', '1'); } catch (e) {}

  var css = "" +
    ".xa{position:fixed;inset:0;z-index:100;background:#FFF7EF;color:#24160D;font-family:'Be Vietnam Pro',system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;font-size:15px;line-height:1.45}" +
    ".xa *{box-sizing:border-box}.xa button,.xa input,.xa select,.xa textarea{font-family:inherit;font-size:15px}" +
    ".xa-top{flex:none;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:#1C120C;color:#fff;border-bottom:3px solid transparent;border-image:linear-gradient(135deg,#FFB800 0%,#F57A00 48%,#D9411A 100%) 1}" +
    ".xa-top img{width:34px;height:34px;border-radius:50%;background:#fff;padding:3px}.xa-top b{flex:1;font-size:16px;font-weight:800;line-height:1.2}.xa-top small{display:block;font-size:11.5px;font-weight:500;color:#E9CDB4}" +
    ".xa-ib{border:0;background:rgba(255,255,255,.12);color:#fff;border-radius:10px;padding:8px 11px;font-weight:700;font-size:13px;cursor:pointer}" +
    ".xa-main{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 14px 90px}.xa-in{max-width:640px;margin:0 auto}" +
    ".xa-nav{position:fixed;left:0;right:0;bottom:0;display:flex;background:#fff;border-top:1px solid #F1E2D3;padding-bottom:env(safe-area-inset-bottom);z-index:2}" +
    ".xa-nav button{flex:1;border:0;background:none;padding:9px 4px 8px;color:#7A6455;font-size:12px;font-weight:700;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer}" +
    ".xa-nav svg{width:22px;height:22px}.xa-nav button.on{color:#D9411A}" +
    ".xa h2{font-size:19px;font-weight:900;color:#1C120C;margin:4px 0 12px}" +
    ".xa-card{background:#fff;border:1px solid #F1E2D3;border-radius:16px;padding:14px;margin-bottom:12px}" +
    ".xa-kpis{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}.xa-kpi{background:#fff;border:1px solid #F1E2D3;border-radius:16px;padding:12px 14px}" +
    ".xa-kpi small{display:block;font-size:12px;font-weight:700;color:#7A6455;text-transform:uppercase;letter-spacing:.3px}.xa-kpi b{display:block;font-size:26px;font-weight:900;color:#1C120C;line-height:1.2}.xa-kpi span{font-size:12px;color:#7A6455}" +
    ".xa-kpi.hl{background:linear-gradient(135deg,#FFB800 0%,#F57A00 48%,#D9411A 100%);border-color:transparent}.xa-kpi.hl b,.xa-kpi.hl small,.xa-kpi.hl span{color:#fff}" +
    ".xa-chart{display:flex;align-items:flex-end;gap:3px;height:140px;padding-top:8px}.xa-bar{flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%;position:relative;min-width:0}" +
    ".xa-bar i{display:block;background:linear-gradient(180deg,#FFB800,#F57A00 55%,#D9411A);border-radius:3px 3px 0 0}.xa-bar i.c{background:#D9411A;border-radius:0}.xa-bar em{position:absolute;bottom:-18px;left:50%;transform:translateX(-50%);font-size:9.5px;font-style:normal;color:#7A6455;white-space:nowrap}" +
    ".xa-legend{display:flex;gap:14px;font-size:12px;color:#7A6455;margin-top:26px}.xa-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}" +
    ".xa-tbl{width:100%;border-collapse:collapse;font-size:13.5px}.xa-tbl td,.xa-tbl th{padding:7px 4px;border-bottom:1px solid #F6EBDF;text-align:right}.xa-tbl th{color:#7A6455;font-size:12px}.xa-tbl td:first-child,.xa-tbl th:first-child{text-align:left}" +
    ".xa-tools{display:flex;gap:8px;margin-bottom:10px}.xa-tools input{flex:1;min-width:0}" +
    ".xa-chips{display:flex;gap:6px;overflow-x:auto;margin:0 -14px 12px;padding:0 14px;scrollbar-width:none}.xa-chips::-webkit-scrollbar{display:none}" +
    ".xa-chip{flex:none;border:1.5px solid #F1E2D3;background:#fff;border-radius:999px;padding:6px 12px;font-weight:700;font-size:13px;color:#1C120C;cursor:pointer}.xa-chip.on{background:#1C120C;border-color:#1C120C;color:#FFB800}" +
    ".xa-item{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #F1E2D3;border-radius:14px;padding:9px;margin-bottom:8px;cursor:pointer}" +
    ".xa-thumb{flex:none;width:58px;height:58px;border-radius:10px;background:#FFF1E2;overflow:hidden;display:grid;place-items:center}.xa-thumb img{width:100%;height:100%;object-fit:cover}.xa-thumb svg{width:80%;height:80%}" +
    ".xa-item .t{flex:1;min-width:0}.xa-item b{display:block;font-size:14.5px;font-weight:800;color:#1C120C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.xa-item small{display:block;font-size:12.5px;color:#7A6455;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".xa-tag{display:inline-block;font-size:10.5px;font-weight:800;color:#fff;background:#D9411A;border-radius:999px;padding:1px 7px;margin-right:4px;vertical-align:1px}.xa-star{color:#F5A400;font-size:16px}" +
    ".xa-mv{display:flex;flex-direction:column;gap:4px}.xa-mv button{border:0;background:#FFF7EF;border-radius:8px;width:30px;height:26px;font-size:12px;cursor:pointer;color:#1C120C}" +
    ".xa label.f{display:block;margin-bottom:11px}.xa label.f>span{display:block;font-size:12.5px;font-weight:700;color:#7A6455;margin-bottom:4px}" +
    ".xa input[type=text],.xa input[type=password],.xa input[type=search],.xa input[type=time],.xa select,.xa textarea{width:100%;border:1.5px solid #E8D5C3;border-radius:12px;padding:11px 12px;background:#fff;color:#24160D;outline:none;-webkit-appearance:none;appearance:none}" +
    ".xa textarea{min-height:120px;resize:vertical}.xa input:focus,.xa select:focus,.xa textarea:focus{border-color:#F57A00}" +
    ".xa .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
    ".xa-btn{display:block;width:100%;border:0;border-radius:13px;padding:13px;font-weight:800;cursor:pointer;background:linear-gradient(135deg,#FFB800 0%,#F57A00 48%,#D9411A 100%);color:#fff}.xa-btn.sec{background:#fff;color:#1C120C;border:1.5px solid #1C120C}.xa-btn.del{background:#fff;color:#D9411A;border:1.5px solid #F3B9A5}.xa-btn:disabled{opacity:.6}" +
    ".xa-add{border:0;background:linear-gradient(135deg,#FFB800 0%,#F57A00 48%,#D9411A 100%);color:#fff;border-radius:12px;padding:0 14px;font-weight:800;cursor:pointer;white-space:nowrap}" +
    ".xa-sheet{position:fixed;inset:0;z-index:3;background:rgba(28,18,12,.65);display:flex;align-items:flex-end;justify-content:center}" +
    ".xa-sb{width:100%;max-width:640px;max-height:92vh;overflow-y:auto;background:#FFF7EF;border-radius:20px 20px 0 0;padding:16px 14px calc(16px + env(safe-area-inset-bottom))}" +
    ".xa-sh{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.xa-sh b{font-size:17px;font-weight:900;color:#1C120C}.xa-x{border:0;background:#fff;width:36px;height:36px;border-radius:50%;font-size:20px;font-weight:700;cursor:pointer;color:#1C120C}" +
    ".xa-photo{display:flex;gap:12px;align-items:center}.xa-photo .xa-thumb{width:96px;height:96px;border-radius:14px}.xa-photo .b{flex:1;display:grid;gap:8px}" +
    ".xa-pick{position:relative;overflow:hidden;display:block;text-align:center;border:1.5px dashed #F57A00;color:#F57A00;border-radius:12px;padding:10px;font-weight:800;font-size:14px;cursor:pointer;background:#fff}.xa-pick input{position:absolute;inset:0;opacity:0;cursor:pointer}" +
    ".xa-tg{display:flex;align-items:center;justify-content:space-between;background:#fff;border:1.5px solid #E8D5C3;border-radius:12px;padding:10px 12px;margin-bottom:11px;font-weight:700}" +
    ".xa-sw{position:relative;width:46px;height:28px;flex:none}.xa-sw input{opacity:0;width:0;height:0}.xa-sw i{position:absolute;inset:0;background:#DCCBBB;border-radius:99px;transition:.2s}.xa-sw i:before{content:'';position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:.2s}.xa-sw input:checked+i{background:#16A34A}.xa-sw input:checked+i:before{transform:translateX(18px)}" +
    ".xa-hint{font-size:12.5px;color:#7A6455;margin:-4px 0 12px}" +
    ".xa-login{flex:1;display:flex;align-items:center;justify-content:center;padding:24px;background:radial-gradient(circle at 50% 30%,#3A2414 0%,#1C120C 65%)}" +
    ".xa-lb{width:100%;max-width:360px;background:#fff;border-radius:22px;padding:24px 20px;box-shadow:0 20px 50px rgba(0,0,0,.35)}.xa-lb img{display:block;width:76px;height:76px;margin:-62px auto 10px;border-radius:50%;background:#fff;padding:6px;box-shadow:0 0 0 4px #D9411A}" +
    ".xa-lb h3{text-align:center;font-size:19px;font-weight:900;color:#1C120C;margin:0}.xa-lb p{text-align:center;font-size:13px;color:#7A6455;margin:2px 0 16px}" +
    ".xa-err{background:#FFF1F1;color:#C0151C;border-radius:10px;padding:9px 12px;font-size:13.5px;font-weight:600;margin-bottom:11px}" +
    ".xa-toast{max-width:92vw;position:fixed;left:50%;bottom:calc(80px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#1C120C;color:#fff;font-weight:700;font-size:14px;padding:10px 16px;border-radius:999px;z-index:5;box-shadow:0 8px 20px rgba(0,0,0,.25);text-align:center;width:max-content}" +
    ".xa-empty{text-align:center;color:#7A6455;padding:30px 10px}" +
    ".xa-row{background:#FFF7EF;border:1px solid #F1E2D3;border-radius:14px;padding:11px 11px 1px;margin-bottom:10px}.xa-row .hd{display:flex;align-items:center;gap:6px;margin-bottom:8px}.xa-row .hd b{flex:1;font-size:13.5px;font-weight:800;color:#A82A10}" +
    ".xa-row .hd button{border:1px solid #F1E2D3;background:#fff;border-radius:8px;min-width:34px;height:32px;font-size:12px;font-weight:700;cursor:pointer;color:#1C120C}.xa-row .hd button.d{color:#D9411A;padding:0 10px}" +
    ".xa-more{display:block;width:100%;border:1.5px dashed #F57A00;background:#fff;color:#A82A10;border-radius:12px;padding:10px;font-weight:800;cursor:pointer;margin-bottom:12px}" +
    ".xa-pg{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}.xa-save{position:sticky;bottom:6px;z-index:1}";

  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var root = document.createElement('div'); root.className = 'xa'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Trang quản trị');

  var S = { token: null, site: null, tab: 'dash', cat: 'all', q: '' };
  try { S.token = localStorage.getItem(TOKEN_KEY); } catch (e) {}

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function h(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function toast(msg) { var t = h('<div class="xa-toast">' + esc(msg) + '</div>'); root.appendChild(t); setTimeout(function () { t.remove(); }, 2200); }
  function img(src) { return src ? (src.charAt(0) === '/' ? src : '/' + src) : ''; }
  function art(p) { return p.img ? '<img src="' + esc(img(p.img)) + '" alt="">' : '<span style="color:#F57A00;width:55%">' + ICON.prod + '</span>'; }

  function api(method, url, body, raw) {
    var opt = { method: method, headers: {} };
    if (S.token) opt.headers.Authorization = 'Bearer ' + S.token;
    if (body !== undefined) { if (raw) { opt.body = body; opt.headers['Content-Type'] = 'application/octet-stream'; } else { opt.body = JSON.stringify(body); opt.headers['Content-Type'] = 'application/json'; } }
    return fetch(url, opt).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.status === 401 && url !== '/api/login') { logout(true); throw new Error(d.error || 'Hết phiên đăng nhập'); }
        if (r.status === 409 && d.site) { S.site = d.site; }
        if (!r.ok) throw new Error(d.error || 'Có lỗi xảy ra (' + r.status + ')');
        return d;
      });
    });
  }

  // ---------- Khung ----------
  var ICON = {
    dash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    prod: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/></svg>',
    fix: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/></svg>',
    set: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'
  };
  // Nhắc khi rời trang mà chưa bấm Lưu
  function leaveOk() { if (S.dirty && !confirm('Bạn chưa bấm Lưu. Bỏ các thay đổi vừa nhập?')) return false; S.dirty = false; return true; }
  window.addEventListener('beforeunload', function (e) { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });
  function shell() {
    S.dirty = false;
    root.innerHTML = '<div class="xa-top"><img src="' + esc(S.meta.logo) + '" alt=""><b>Quản trị ' + esc(S.meta.title) + '<small>Đăng nhập: ' + esc(S.user || 'admin') + '</small></b>' +
      '<button class="xa-ib" data-a="view">Xem trang</button><button class="xa-ib" data-a="out">Thoát</button></div>' +
      '<div class="xa-main"><div class="xa-in" id="xaBody"></div></div>' +
      '<nav class="xa-nav">' + [['dash', 'Tổng quan'], ['prod', 'Sản phẩm'], ['fix', 'Giá sửa'], ['set', 'Cài đặt']].filter(function (t) { return t[0] !== 'fix' || S.meta.repair; }).map(function (t) {
        return '<button data-tab="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '">' + ICON[t[0]] + t[1] + '</button>'; }).join('') + '</nav>';
    root.querySelector('[data-a=view]').onclick = function () { if (leaveOk()) close(); };
    root.querySelector('[data-a=out]').onclick = function () { if (leaveOk()) logout(); };
    [].forEach.call(root.querySelectorAll('[data-tab]'), function (b) { b.onclick = function () { if (!leaveOk()) return; S.tab = b.dataset.tab; shell(); }; });
    var body = root.querySelector('#xaBody');
    if (S.tab === 'dash') dash(body); else if (S.tab === 'prod') prods(body); else if (S.tab === 'fix') repair(body); else settings(body);
  }

  // ---------- Đăng nhập ----------
  function login(msg) {
    root.innerHTML = '<div class="xa-login"><form class="xa-lb" autocomplete="on"><img src="' + esc(S.meta.logo) + '" alt="">' +
      '<h3>Quản trị ' + esc(S.meta.title) + '</h3><p>Đăng nhập để sửa máy, bảng giá và thông tin shop</p>' + (msg ? '<div class="xa-err">' + esc(msg) + '</div>' : '') +
      '<label class="f"><span>Tên đăng nhập</span><input type="text" name="username" autocomplete="username" autocapitalize="none" required value="admin"></label>' +
      '<label class="f"><span>Mật khẩu</span><input type="password" name="password" autocomplete="current-password" required></label>' +
      '<button class="xa-btn" type="submit">Đăng nhập</button><button class="xa-btn sec" type="button" style="margin-top:8px">Về trang chính</button></form></div>';
    var f = root.querySelector('form');
    f.querySelector('.sec').onclick = close;
    f.onsubmit = function (e) {
      e.preventDefault(); var b = f.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Đang đăng nhập…';
      api('POST', '/api/login', { user: f.username.value.trim(), pass: f.password.value }).then(function (d) {
        S.token = d.token; S.user = d.user; try { localStorage.setItem(TOKEN_KEY, d.token); } catch (e) {}
        load();
      }).catch(function (err) { login(err.message); });
    };
    setTimeout(function () { try { f.password.focus(); } catch (e) {} }, 50);
  }
  function logout(expired) { S.token = null; S.site = null; try { localStorage.removeItem(TOKEN_KEY); } catch (e) {} login(expired ? 'Phiên đăng nhập đã hết, vui lòng đăng nhập lại.' : ''); }
  function load() {
    root.innerHTML = '<div class="xa-login"><div style="color:#fff;font-weight:700">Đang tải…</div></div>';
    api('GET', '/api/admin/data').then(function (d) { S.site = d; shell(); }).catch(function (e) { if (S.token) login(e.message); });
  }

  // ---------- Tổng quan ----------
  function dash(el) {
    el.innerHTML = '<h2>Lượt xem trang bio</h2><div class="xa-empty">Đang tải số liệu…</div>';
    api('GET', '/api/admin/stats').then(function (s) {
      var n = function (x) { return Number(x || 0).toLocaleString('vi-VN'); };
      var cat = S.meta.hasCatalog, days = s.days.slice(-14), max = Math.max.apply(null, days.map(function (d) { return d.home + d.catalog; }).concat([1]));
      el.innerHTML = '<h2>Lượt xem trang bio</h2>' +
        '<div class="xa-kpis"><div class="xa-kpi hl"><small>Hôm nay</small><b>' + n(s.today.home + s.today.catalog) + '</b><span>' + n(s.today.uniq) + ' người xem</span></div>' +
        '<div class="xa-kpi"><small>7 ngày</small><b>' + n(s.last7.views) + '</b><span>' + n(s.last7.uniq) + ' người xem</span></div>' +
        '<div class="xa-kpi"><small>30 ngày</small><b>' + n(s.last30.views) + '</b><span>' + n(s.last30.uniq) + ' người xem</span></div>' +
        '<div class="xa-kpi"><small>Tổng cộng</small><b>' + n(s.total) + '</b><span>từ khi bắt đầu đếm</span></div></div>' +
        '<div class="xa-card"><b style="color:#1C120C">14 ngày gần nhất</b><div class="xa-chart">' + days.map(function (d) {
          var hh = d.home / max * 100, cc = d.catalog / max * 100;
          return '<div class="xa-bar" title="' + d.day + ': ' + d.home + ' trang chính, ' + d.catalog + ' catalog"><i class="c" style="height:' + cc + '%"></i><i style="height:' + hh + '%"></i><em>' + d.day.slice(8) + '</em></div>';
        }).join('') + '</div><div class="xa-legend"><span><i style="background:#F57A00"></i>Trang chính</span>' + (cat ? '<span><i style="background:#D9411A"></i>Catalog</span>' : '') + '</div></div>' +
        '<div class="xa-card"><table class="xa-tbl"><tr><th>Ngày</th><th>' + (cat ? 'Trang chính</th><th>Catalog' : 'Lượt xem') + '</th><th>Người xem</th></tr>' +
        s.days.slice(-7).reverse().map(function (d) { return '<tr><td>' + d.day.slice(8) + '/' + d.day.slice(5, 7) + '</td><td>' + n(d.home) + '</td>' + (cat ? '<td>' + n(d.catalog) + '</td>' : '') + '<td>' + n(d.uniq) + '</td></tr>'; }).join('') + '</table></div>' +
        '<p class="xa-hint">Mỗi lần mở trang tính 1 lượt xem. "Người xem" đếm mỗi người 1 lần trong ngày. Lượt xem của chính bạn trên máy đã đăng nhập không được tính.</p>';
    }).catch(function (e) { el.innerHTML = '<div class="xa-err">' + esc(e.message) + '</div>'; });
  }

  // ---------- Sản phẩm ----------
  function prods(el) {
    var list = S.site.products;
    var shown = list.filter(function (p) { return (S.cat === 'all' || p.cat === S.cat) && (!S.q || (p.name + ' ' + p.spec).toLowerCase().indexOf(S.q.toLowerCase()) >= 0); });
    el.innerHTML = '<h2>Sản phẩm (' + list.length + ')</h2>' +
      '<div class="xa-tools"><input type="search" placeholder="Tìm máy…" value="' + esc(S.q) + '"><button class="xa-add">+ Thêm máy</button></div>' +
      '<div class="xa-chips">' + [['all', 'Tất cả']].concat(CATS).map(function (c) {
        var cnt = c[0] === 'all' ? list.length : list.filter(function (p) { return p.cat === c[0]; }).length;
        return '<button class="xa-chip' + (S.cat === c[0] ? ' on' : '') + '" data-c="' + c[0] + '">' + c[1] + ' ' + cnt + '</button>'; }).join('') + '</div>' +
      '<div id="xaList">' + (shown.length ? shown.map(function (p) {
        return '<div class="xa-item" data-id="' + esc(p.id) + '"><div class="xa-thumb">' + art(p) + '</div><div class="t"><b>' + (p.featured ? '<span class="xa-star">★</span> ' : '') + esc(p.name) + '</b>' +
          '<small>' + (p.tag ? '<span class="xa-tag">' + esc(p.tag) + '</span>' : '') + esc(CAT_NAME[p.cat] || p.cat) + (S.meta.pfields.indexOf('price') >= 0 ? ' · ' + esc(p.price || 'Inbox báo giá') : '') + '</small><small>' + esc(p.spec) + '</small></div>' +
          '<div class="xa-mv"><button data-mv="-1" aria-label="Lên">▲</button><button data-mv="1" aria-label="Xuống">▼</button></div></div>';
      }).join('') : '<div class="xa-empty">Không có máy nào.</div>') + '</div>' +
      '<p class="xa-hint">' + (S.meta.featuredLabel ? '★ = ' + esc(S.meta.featuredLabel) + '. ' : '') + 'Dùng ▲▼ để đổi thứ tự hiển thị trên trang.</p>';
    var q = el.querySelector('input[type=search]');
    q.oninput = function () { S.q = q.value; var pos = q.selectionStart; prods(el); var nq = el.querySelector('input[type=search]'); nq.focus(); try { nq.setSelectionRange(pos, pos); } catch (e) {} };
    el.querySelector('.xa-add').onclick = function () { edit(null); };
    [].forEach.call(el.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { S.cat = b.dataset.c; prods(el); }; });
    [].forEach.call(el.querySelectorAll('.xa-item'), function (it) {
      it.onclick = function (e) {
        var mv = e.target.closest('[data-mv]');
        if (mv) { e.stopPropagation(); move(it.dataset.id, +mv.dataset.mv, el); return; }
        edit(list.filter(function (p) { return p.id === it.dataset.id; })[0]);
      };
    });
  }
  function saveProducts(products, msg) {
    return api('PUT', '/api/admin/products', { rev: S.site.rev, products: products }).then(function (d) { S.site = d; shell(); toast(msg || 'Đã lưu'); })
      .catch(function (e) { toast(e.message); throw e; });
  }
  function move(id, dir, el) {
    var list = S.site.products.slice(), i = list.findIndex(function (p) { return p.id === id; });
    // đổi chỗ với máy kế bên trong cùng danh sách đang lọc
    var j = i + dir; while (j >= 0 && j < list.length && S.cat !== 'all' && list[j].cat !== S.cat) j += dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    var t = list[i]; list[i] = list[j]; list[j] = t;
    saveProducts(list, 'Đã đổi thứ tự');
  }

  function edit(p) {
    var isNew = !p; p = p ? JSON.parse(JSON.stringify(p)) : { cat: S.cat !== 'all' ? S.cat : CATS[0][0], name: '', spec: '', note: '', price: '', tag: '', color: '', img: '', featured: false };
    var has = function (k) { return S.meta.pfields.indexOf(k) >= 0; };
    var sh = h('<div class="xa-sheet"><div class="xa-sb"><div class="xa-sh"><b>' + (isNew ? 'Thêm máy mới' : 'Sửa máy') + '</b><button class="xa-x" type="button" aria-label="Đóng">×</button></div>' +
      '<form>' +
      '<label class="f"><span>Ảnh máy</span><div class="xa-photo"><div class="xa-thumb" id="xaPv">' + art(p) + '</div><div class="b">' +
        '<label class="xa-pick">📷 Chụp / chọn ảnh<input type="file" accept="image/*"></label>' +
        '<button type="button" class="xa-btn sec" data-a="rmimg" style="padding:9px">Bỏ ảnh</button></div></div></label>' +
      '<label class="f"><span>Tên máy *</span><input type="text" name="name" required maxlength="120" placeholder="VD: iPhone 15 Pro 128GB – Titan tự nhiên" value="' + esc(p.name) + '"></label>' +
      '<div class="row2"><label class="f"><span>Danh mục</span><select name="cat">' + CATS.map(function (c) { return '<option value="' + c[0] + '"' + (p.cat === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></label>' +
      (has('price') ? '<label class="f"><span>Giá</span><input type="text" name="price" maxlength="40" placeholder="Bỏ trống = Inbox báo giá" value="' + esc(p.price) + '"></label>' : '') + '</div>' +
      (has('spec') ? '<label class="f"><span>Thông số / mô tả ngắn</span><input type="text" name="spec" maxlength="200" placeholder="VD: Pin 100% · Sạc 21 lần" value="' + esc(p.spec) + '"></label>' : '') +
      (has('note') ? '<label class="f"><span>Ghi chú</span><input type="text" name="note" maxlength="300" placeholder="VD: Còn bảo hành hãng 1 năm" value="' + esc(p.note) + '"></label>' : '') +
      (has('tag') ? '<label class="f"><span>Nhãn (góc ảnh)</span><input type="text" name="tag" maxlength="24" placeholder="VD: Hot, Siêu lướt, Mới về" value="' + esc(p.tag) + '"></label>' : '') +
      (S.meta.featuredLabel ? '<div class="xa-tg">' + esc(S.meta.featuredLabel) + '<label class="xa-sw"><input type="checkbox" name="featured"' + (p.featured ? ' checked' : '') + '><i></i></label></div>' : '') +
      '<button class="xa-btn" type="submit">' + (isNew ? 'Thêm máy' : 'Lưu thay đổi') + '</button>' +
      (isNew ? '' : '<button class="xa-btn del" type="button" data-a="del" style="margin-top:8px">Xoá máy này</button>') +
      '</form></div></div>');
    root.appendChild(sh);
    var f = sh.querySelector('form'), pv = sh.querySelector('#xaPv'), busy = false;
    function closeSheet() { sh.remove(); }
    sh.querySelector('.xa-x').onclick = closeSheet;
    sh.onclick = function (e) { if (e.target === sh) closeSheet(); };
    sh.querySelector('[data-a=rmimg]').onclick = function () { p.img = ''; pv.innerHTML = art(p); };
    sh.querySelector('input[type=file]').onchange = function (e) {
      var file = e.target.files && e.target.files[0]; if (!file) return;
      busy = true; pv.innerHTML = '<span style="font-size:12px;color:#7A6455">Đang tải…</span>';
      resize(file).then(function (blob) { return api('POST', '/api/admin/upload', blob, true); })
        .then(function (d) { p.img = d.url; pv.innerHTML = art(p); toast('Đã tải ảnh lên'); })
        .catch(function (err) { pv.innerHTML = art(p); toast(err.message || 'Không tải được ảnh'); })
        .then(function () { busy = false; e.target.value = ''; });
    };
    var del = sh.querySelector('[data-a=del]');
    if (del) del.onclick = function () {
      if (!confirm('Xoá "' + p.name + '" khỏi trang?')) return;
      saveProducts(S.site.products.filter(function (x) { return x.id !== p.id; }), 'Đã xoá máy').then(closeSheet, function () {});
    };
    f.onsubmit = function (e) {
      e.preventDefault(); if (busy) { toast('Chờ ảnh tải xong đã'); return; }
      ['name', 'cat', 'price', 'spec', 'note', 'tag'].forEach(function (k) { if (f[k]) p[k] = f[k].value.trim(); });
      if (f.featured) p.featured = f.featured.checked;
      var list = S.site.products.slice();
      if (isNew) list.unshift(p); else list = list.map(function (x) { return x.id === p.id ? p : x; });
      var btn = f.querySelector('[type=submit]'); btn.disabled = true;
      saveProducts(list, isNew ? 'Đã thêm máy' : 'Đã lưu').then(closeSheet, function () { btn.disabled = false; });
    };
  }

  // Thu nhỏ ảnh trên điện thoại trước khi tải lên (tối đa 1200px, poster 1600px)
  function resize(file, lim) {
    return new Promise(function (ok, bad) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var max = lim || 1200, w = im.naturalWidth, hh = im.naturalHeight, k = Math.min(1, max / Math.max(w, hh));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(hh * k);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? ok(b) : bad(new Error('Không đọc được ảnh')); }, 'image/jpeg', 0.85);
      };
      im.onerror = function () { URL.revokeObjectURL(url); bad(new Error('Không đọc được ảnh này. Thử ảnh JPG hoặc PNG.')); };
      im.src = url;
    });
  }

  // ---------- Cài đặt (các ô lấy từ lib/site.js của từng site) ----------
  function settings(el) {
    var s = S.site.settings || {}, fields = S.meta.fields, groups = [];
    fields.forEach(function (f) { if (groups.indexOf(f.g) < 0) groups.push(f.g); });
    function rowHtml(f, r) {
      var c = f.cols, html = '';
      function one(x) {
        if (x.type === 'bool') return '<div class="xa-tg">' + esc(x.label) + '<label class="xa-sw"><input type="checkbox" data-c="' + x.k + '"' + (r[x.k] ? ' checked' : '') + '><i></i></label></div>';
        return '<label class="f"><span>' + esc(x.label) + '</span><input type="text" data-c="' + x.k + '" maxlength="120" placeholder="' + esc(x.ph || '') + '" value="' + esc(r[x.k]) + '"></label>';
      }
      for (var i = 0; i < c.length; i++) { if (c[i].half && c[i + 1] && c[i + 1].half) { html += '<div class="row2">' + one(c[i]) + one(c[i + 1]) + '</div>'; i++; } else html += one(c[i]); }
      return '<div class="xa-row"><div class="hd"><b></b><button type="button" data-m="-1" aria-label="Lên">▲</button><button type="button" data-m="1" aria-label="Xuống">▼</button><button type="button" class="d">Xoá</button></div>' + html + '</div>';
    }
    function fld(f) {
      if (f.type === 'rows') return '<div data-rows="' + f.k + '">' + (s[f.k] || []).map(function (r) { return rowHtml(f, r); }).join('') + '</div><button type="button" class="xa-more" data-add="' + f.k + '">+ Thêm ' + esc(f.unit) + '</button>' + (f.hint ? '<p class="xa-hint">' + esc(f.hint) + '</p>' : '');
      if (f.type === 'img') return '<div class="f" style="margin-bottom:11px"><span style="display:block;font-size:12.5px;font-weight:700;color:#7A6455;margin-bottom:4px">' + esc(f.label) + '</span><div class="xa-photo" data-img="' + f.k + '"><input type="hidden" name="' + f.k + '" value="' + esc(s[f.k]) + '"><div class="xa-thumb"></div><div class="b"><label class="xa-pick">📷 Chọn ảnh mới<input type="file" accept="image/*"></label><button type="button" class="xa-btn sec" style="padding:9px">Bỏ ảnh</button></div></div></div>' + (f.hint ? '<p class="xa-hint">' + esc(f.hint) + '</p>' : '');
      var ph = f.ph ? ' placeholder="' + esc(f.ph) + '"' : '';
      var input = f.type === 'lines' ? '<textarea name="' + f.k + '"' + ph + '>' + esc((s[f.k] || []).join('\n')) + '</textarea>'
        : '<input type="' + (f.type === 'time' ? 'time' : 'text') + '" name="' + f.k + '" value="' + esc(s[f.k]) + '"' + ph + '>';
      return '<label class="f"><span>' + esc(f.label) + '</span>' + input + '</label>' + (f.hint ? '<p class="xa-hint">' + esc(f.hint) + '</p>' : '');
    }
    el.innerHTML = '<h2>Cài đặt thông tin shop</h2><div class="xa-chips">' + groups.map(function (g, i) { return '<button type="button" class="xa-chip" data-go="' + i + '">' + esc(g) + '</button>'; }).join('') + '</div><form>' + groups.map(function (g) {
      var html = '', fs = fields.filter(function (f) { return f.g === g; });
      for (var i = 0; i < fs.length; i++) {
        if (fs[i].half && fs[i + 1] && fs[i + 1].half) { html += '<div class="row2">' + fld(fs[i]) + fld(fs[i + 1]) + '</div>'; i++; }
        else html += fld(fs[i]);
      }
      return '<div class="xa-card"><b style="color:#1C120C;display:block;margin-bottom:10px">' + esc(g) + '</b>' + html + '</div>';
    }).join('') + '<button class="xa-btn xa-save" type="submit">Lưu cài đặt</button></form>';
    [].forEach.call(el.querySelectorAll('[data-go]'), function (b) { b.onclick = function () { el.querySelectorAll('form>.xa-card')[+b.dataset.go].scrollIntoView({ behavior: 'smooth' }); }; });
    var f = el.querySelector('form'), busy = 0;
    f.oninput = function () { S.dirty = true; };
    function by(k) { return fields.filter(function (x) { return x.k === k; })[0]; }
    function number(box) { [].forEach.call(box.children, function (r, i) { r.querySelector('.hd b').textContent = by(box.dataset.rows).unit.replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + (i + 1); }); }
    [].forEach.call(f.querySelectorAll('[data-rows]'), function (box) {
      number(box);
      box.onclick = function (e) {
        var b = e.target.closest('.hd button'); if (!b) return;
        var row = b.closest('.xa-row');
        if (b.dataset.m === '-1') { if (row.previousElementSibling) box.insertBefore(row, row.previousElementSibling); }
        else if (b.dataset.m === '1') { if (row.nextElementSibling) box.insertBefore(row.nextElementSibling, row); }
        else if (confirm('Xoá ' + row.querySelector('.hd b').textContent.toLowerCase() + '?')) row.remove(); else return;
        S.dirty = true; number(box);
      };
    });
    [].forEach.call(f.querySelectorAll('[data-add]'), function (b) { b.onclick = function () {
      var box = f.querySelector('[data-rows=' + b.dataset.add + ']'); if (box.children.length >= 20) { toast('Tối đa 20 dòng'); return; }
      box.appendChild(h(rowHtml(by(b.dataset.add), {}))); number(box); S.dirty = true; box.lastChild.querySelector('input').focus();
    }; });
    [].forEach.call(f.querySelectorAll('[data-img]'), function (box) {
      var inp = box.querySelector('[type=hidden]'), pv = box.querySelector('.xa-thumb');
      function show() { pv.innerHTML = inp.value ? '<img src="' + esc(inp.value) + '" alt="">' : '<span style="font-size:12px;color:#7A6455">Chưa có</span>'; }
      show();
      box.querySelector('button').onclick = function () { inp.value = ''; S.dirty = true; show(); };
      box.querySelector('[type=file]').onchange = function (e) {
        var file = e.target.files && e.target.files[0]; if (!file) return;
        busy++; pv.innerHTML = '<span style="font-size:12px;color:#7A6455">Đang tải…</span>';
        resize(file, 1600).then(function (blob) { return api('POST', '/api/admin/upload', blob, true); })
          .then(function (d) { inp.value = d.url; S.dirty = true; toast('Đã tải ảnh, nhớ bấm Lưu'); }).catch(function (err) { toast(err.message || 'Không tải được ảnh'); })
          .then(function () { busy--; show(); e.target.value = ''; });
      };
    });
    f.onsubmit = function (e) {
      e.preventDefault(); if (busy) { toast('Chờ ảnh tải xong đã'); return; }
      var out = {};
      fields.forEach(function (x) {
        if (x.type === 'rows') { out[x.k] = [].map.call(f.querySelector('[data-rows=' + x.k + ']').children, function (r) {
          var o = {}; x.cols.forEach(function (c) { var i = r.querySelector('[data-c=' + c.k + ']'); o[c.k] = c.type === 'bool' ? i.checked : i.value.trim(); }); return o; }); return; }
        var v = f[x.k].value; out[x.k] = x.type === 'lines' ? v.split('\n').map(function (l) { return l.trim(); }).filter(Boolean) : v.trim(); });
      var b = f.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Đang lưu…';
      api('PUT', '/api/admin/settings', { rev: S.site.rev, settings: out }).then(function (d) { S.site = d; shell(); toast('Đã lưu. Trang chính đã cập nhật.'); })
        .catch(function (err) { toast(err.message); b.disabled = false; b.textContent = 'Lưu cài đặt'; });
    };
  }

  // ---------- Bảng giá sửa máy ----------
  function repair(el) {
    var R = JSON.parse(JSON.stringify(S.site.repair)), L = S.meta.repair, cur = S.fix || 0;
    el.innerHTML = '<h2>Bảng giá sửa máy</h2><p class="xa-hint">Nhập theo nghìn won: <b>130</b> = 130.000₩. Khoảng giá: <b>130-230</b>. Bỏ trống = "Liên hệ".</p>' +
      '<div class="xa-chips">' + R.series.map(function (x, i) { return '<button type="button" class="xa-chip" data-i="' + i + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>' +
      '<form><div id="xaFix"></div><button class="xa-btn xa-save" type="submit">Lưu bảng giá</button></form>';
    var f = el.querySelector('form'), box = el.querySelector('#xaFix');
    function draw() {
      var sr = R.series[cur], kind = sr[0] === 'iPad' ? 'ipad' : 'iphone'; S.fix = cur;
      [].forEach.call(el.querySelectorAll('.xa-chip'), function (b, i) { b.classList.toggle('on', i === cur); if (i === cur) b.parentNode.scrollLeft = b.offsetLeft - b.parentNode.offsetLeft - 60; });
      box.innerHTML = sr[2].map(function (m) {
        var row = R[kind][m];
        return '<div class="xa-card"><b style="color:#1C120C;display:block;margin-bottom:10px">' + (kind === 'ipad' ? 'iPad ' : 'iPhone ') + esc(m) + '</b><div class="xa-pg">' + Object.keys(row).map(function (k) {
          return '<label class="f"><span>' + esc(L[k] || k) + '</span><input type="text" inputmode="' + (k === 'main' ? 'text' : 'decimal') + '" maxlength="20" placeholder="Liên hệ" data-k="' + kind + '" data-m="' + esc(m) + '" data-f="' + k + '" value="' + esc(row[k]) + '"></label>'; }).join('') + '</div></div>';
      }).join('');
    }
    el.querySelector('.xa-chips').onclick = function (e) { var b = e.target.closest('[data-i]'); if (b) { cur = +b.dataset.i; draw(); } };
    box.oninput = function (e) { var i = e.target; R[i.dataset.k][i.dataset.m][i.dataset.f] = i.value.trim(); S.dirty = true; };
    f.onsubmit = function (e) {
      e.preventDefault(); var b = f.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Đang lưu…';
      api('PUT', '/api/admin/repair', { rev: S.site.rev, repair: R }).then(function (d) { S.site = d; shell(); toast('Đã lưu bảng giá'); })
        .catch(function (err) { toast(err.message); b.disabled = false; b.textContent = 'Lưu bảng giá'; });
    };
    draw();
  }

  // ---------- Mở / đóng ----------
  function open() {
    if (root.parentNode) return;
    document.body.appendChild(root); document.documentElement.style.overflow = 'hidden';
    fetch('/api/meta').then(function (r) { return r.json(); }).then(function (m) {
      S.meta = m; CATS = m.cats; CAT_NAME = {}; CATS.forEach(function (c) { CAT_NAME[c[0]] = c[1]; });
      if (S.token) load(); else login();
    }).catch(function () { root.innerHTML = '<div class="xa-login"><div class="xa-lb"><div class="xa-err">Không kết nối được máy chủ. Tải lại trang để thử lại.</div></div></div>'; });
  }
  function close() {
    if (location.hash === HASH) { history.replaceState(null, '', location.pathname + location.search); location.reload(); }
  }
  window.addEventListener('hashchange', function () { if (location.hash === HASH) open(); else if (root.parentNode) location.reload(); });
  if (location.hash === HASH) open();
})();
