/* Phần riêng của TN Tâm Nguyễn Mobile cho server.js */
'use strict';
const num = s => +String(s || '').replace(/\D/g, '') || 0;
const won = s => (/^[\d.,\s]+$/.test(s || '') ? String(s).trim() + '₩' : String(s || ''));
const PHONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/></svg>';
const posterBtn = (H, img, cap, text) => (img ? '<button class="btn ghost" type="button" data-zoom="' + H.esc(img) + '" data-cap="' + H.esc(cap) + '">' + text + '</button>' : '');

module.exports = {
  title: 'TN Mobile',
  logo: '/assets/icon.png',
  pages: { '/': 'index.html', '/index.html': 'index.html' },
  cats: [['iphone', 'iPhone'], ['samsung', 'Samsung'], ['ipad', 'iPad'], ['laptop', 'MacBook'], ['khac', 'Khác']],
  pfields: ['price', 'spec', 'tag'],
  repair: { pin: 'Thay pin', kinh: 'Ép kính', cu: 'Ép cảm ứng', lcd: 'LCD chính hãng', lcdc: 'LCD China', sac: 'Chân sạc', face: 'Face ID', cam: 'Đốm camera', lung: 'Kính lưng', main: 'Main board' },
  fields: [
    { g: 'Liên hệ', k: 'phone1', label: 'Hotline 1', ph: '010 8185 9168' },
    { g: 'Liên hệ', k: 'phone2', label: 'Hotline 2 (bỏ trống nếu không dùng)', ph: '010 2990 1866' },
    { g: 'Liên hệ', k: 'zalo', label: 'Số Zalo', ph: '0976 098 395' },
    { g: 'Liên hệ', k: 'fanpage', label: 'Link Facebook', ph: 'https://www.facebook.com/...', type: 'url', hint: 'Các nút "Hỏi giá" đều mở link này.' },
    { g: 'Địa chỉ', k: 'addr_name', label: 'Tên cửa hàng', ph: 'TN telecom 10호점' },
    { g: 'Địa chỉ', k: 'addr', label: 'Địa chỉ (tiếng Hàn)', ph: '경북 영주시 구성로 387', hint: 'Nút "Chỉ đường" tự mở Naver Map theo địa chỉ này.' },
    { g: 'Gói cước sim', k: 'sims', type: 'rows', unit: 'gói', key: 'price', label: 'Gói cước sim', cols: [
      { k: 'price', label: 'Giá mỗi tháng (₩)', ph: '22.900' },
      { k: 'call', label: 'Gọi / nhắn tin', ph: 'Nghe gọi, nhắn tin miễn phí' },
      { k: 'data', label: 'Data tốc độ cao', ph: '10GB tốc độ cao', half: 1 },
      { k: 'after', label: 'Khi hết data', ph: '+1Mbps không giới hạn', half: 1 },
      { k: 'hot', label: 'Nhãn "Chọn nhiều"', type: 'bool' }] },
    { g: 'Gói cước sim', k: 'sim_note', label: 'Ghi chú dưới bảng gói' },
    { g: 'Gói cước sim', k: 'sim_poster', type: 'img', label: 'Poster gói cước (nút "Xem bảng giá")', hint: 'Đổi giá gói cước thì nhớ đổi cả poster cho khớp.' },
    { g: 'Gia hạn sim', k: 'renews', type: 'rows', unit: 'gói', key: 'price', label: 'Gói gia hạn', cols: [
      { k: 'price', label: 'Giảm còn (₩)', ph: '15.950', half: 1 },
      { k: 'old', label: 'Giá gốc (₩)', ph: '39.000', half: 1 },
      { k: 'net', label: 'Mạng', ph: '5G', half: 1 },
      { k: 'call', label: 'Gọi / SMS', ph: '200 phút gọi + 200 SMS', half: 1 },
      { k: 'data', label: 'Data tốc độ cao', ph: '*5GB* tốc độ cao', half: 1 },
      { k: 'after', label: 'Khi hết data', ph: '+5Mbps không giới hạn', half: 1 }],
      hint: '% giảm tự tính. Đặt chữ giữa hai dấu * để tô đậm, VD: *5GB* tốc độ cao' },
    { g: 'Gia hạn sim', k: 'renew_notes', label: 'Lưu ý (mỗi dòng 1 ý)', type: 'lines' },
    { g: 'Gia hạn sim', k: 'renew_poster', type: 'img', label: 'Poster gia hạn sim (nút "Xem bảng giá")' },
    { g: 'WiFi', k: 'wifi_gift', label: 'Quà tặng khi lắp WiFi', ph: 'Tặng 6 tháng cước mạng' },
    { g: 'WiFi', k: 'wifis', type: 'rows', unit: 'gói', key: 'speed', label: 'Gói WiFi', cols: [
      { k: 'speed', label: 'Tốc độ', ph: '500M', half: 1 }, { k: 'price', label: 'Giá (₩)', ph: '33.000', half: 1 }] },
    { g: 'WiFi', k: 'wifi_poster', type: 'img', label: 'Poster WiFi (nút "Xem chi tiết")' },
    { g: 'Lên sim chính chủ', k: 'promos', label: 'Mỗi dòng 1 ý', type: 'lines', hint: 'Đặt chữ giữa hai dấu * để tô vàng, VD: Sửa *iPhone lấy ngay*' },
  ],

  vars(s, H) {
    let z = H.digits(s.zalo), kr = false;
    if (z.startsWith('84')) z = '0' + z.slice(2);
    if (z.startsWith('82') || z.startsWith('010')) { kr = true; z = H.intl(s.zalo); }
    return {
      fanpage: s.fanpage || '#', phone1: s.phone1 || '', phone1_tel: H.tel(s.phone1),
      phones_text: [s.phone1, s.phone2].filter(Boolean).join(' · '),
      zalo_digits: z, zalo_text: (kr ? '(+82) ' : '(+84) ') + String(s.zalo || '').replace(/^\+?(84|82)\s*/, ''),
      addr_name: s.addr_name || '', addr: s.addr || '', addr_map: H.map(s.addr),
    };
  },

  html(site, H) {
    const s = site.settings || {}, e = H.esc, v = this.vars(s, H), phones = [s.phone1, s.phone2].filter(Boolean);
    const li = a => a.filter(Boolean).map(x => '<li>' + H.em(x) + '</li>').join('');
    return {
      products_html: (site.products || []).map(p => {
        const img = e(p.img), tag = p.tag ? '<span class="tag">' + e(p.tag) + '</span>' : '';
        const art = img ? '<button class="art" type="button" data-zoom="' + img + '" data-cap="' + e(p.name) + '"><img src="' + img + '" alt="' + e(p.name) + '" loading="lazy">' + tag + '</button>'
          : '<div class="art" style="cursor:default"><span class="noimg">' + PHONE + '</span>' + tag + '</div>';
        return '<div class="fp">' + art + '<div class="b"><h3>' + e(p.name) + '</h3><p>' + e(p.spec) + '</p>' + (p.price ? '<span class="cost">' + e(won(p.price)) + '</span>' : '') +
          '<a class="ask" href="' + e(v.fanpage) + '" target="_blank" rel="noopener">Hỏi giá</a></div></div>';
      }).join('\n      ') || '<p class="note">Hàng mới đang cập nhật, nhắn shop để hỏi máy nhé.</p>',
      sims_html: (s.sims || []).map(p => '<div class="plan' + (p.hot ? ' hot' : '') + '">' + (p.hot ? '<span class="hb">Chọn nhiều</span>' : '') +
        '<div class="pr">' + e(won(p.price)) + '<small>/tháng</small></div><ul>' + li([p.call, p.data, p.after]) + '</ul></div>').join('\n      '),
      sim_note_html: s.sim_note ? '<p class="note">* ' + e(s.sim_note) + '</p>' : '',
      sim_poster_html: posterBtn(H, s.sim_poster, 'Bảng gói cước sim Tâm Nguyễn Mobile', 'Xem bảng giá'),
      renews_html: (s.renews || []).map((p, i) => {
        const o = num(p.old), w = num(p.price), off = o > w && w ? Math.round((o - w) / o * 100) : 0;
        return '<div class="gh"><span class="no">' + (i + 1) + '</span>' + (p.net ? '<span class="net' + (/5G/i.test(p.net) ? ' g5' : '') + '">' + e(p.net) + '</span>' : '') +
          '<div class="pr"><span class="now">' + e(won(p.price)) + '<small>/tháng</small></span>' + (off ? '<span class="old">' + e(won(p.old)) + '</span><span class="off">-' + off + '%</span>' : '') + '</div>' +
          '<ul>' + li([p.call, p.data, p.after]) + '</ul></div>';
      }).join('\n      '),
      renew_notes_html: (s.renew_notes || []).length ? '<div class="gh-note">\n      <h4>Lưu ý</h4>\n      <ul>' + li(s.renew_notes) + '</ul>\n    </div>' : '',
      renew_poster_html: posterBtn(H, s.renew_poster, 'Gói cước gia hạn sim KT – Tâm Nguyễn Mobile', 'Xem bảng giá'),
      wifi_gift_html: s.wifi_gift ? '<span class="gift-tag">🎁 ' + e(s.wifi_gift) + '</span>' : '',
      wifis_html: (s.wifis || []).map(w => '<div class="speed"><b>' + e(w.speed) + '</b><span>Tốc độ</span><em>' + e(won(w.price)) + '</em></div>').join('\n        '),
      wifi_poster_html: posterBtn(H, s.wifi_poster, 'Lắp đặt WiFi toàn Korea', 'Xem chi tiết'),
      promos_html: (s.promos || []).map(p => '<li><span>' + H.em(p) + '</span></li>').join('\n        '),
      tels_html: phones.map(p => '<a class="tel" href="tel:' + e(H.tel(p)) + '">' + e(p) + '</a>').join(''),
      call_html: phones.map((p, i) => '<a class="sbtn ' + (i ? 'line' : 'brand') + '" href="tel:' + e(H.tel(p)) + '">📞 ' + e(p) + '</a>').join('\n    '),
      repair_json: JSON.stringify(site.repair).replace(/</g, '\\u003c'),
    };
  },
};
