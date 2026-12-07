(function () {
var G = window.G = window.G || {};
var HIST_KEY = 'qp-scan-hist-v1';
var SND_KEY = 'qp-sound';
var MAX_HIST = 20;
var cb = { create: null, again: null };
var audio = null;
var P = {
open: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a1 1 0 0 1 1-1h9"/>',
share: '<path d="M12 4v11M8 8l4-4 4 4M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>',
call: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
wa: '<path d="M20 11.5A8 8 0 0 1 8.3 18.6L4 20l1.4-4.1A8 8 0 1 1 20 11.5z"/><path d="M9.2 8.8c0 3 2.2 5.2 5.2 5.2l.9-1.4-1.9-1-.8.7a3.6 3.6 0 0 1-1.7-1.7l.7-.8-1-1.9z"/>',
sms: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10l-4 3.5V17H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8 10h8M8 13h5"/>',
mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
save: '<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.6-3.4 3.2-5.5 6.5-5.5 1.2 0 2.3.3 3.2.8M18 14v6M15 17h6"/>',
pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
msn: '<path d="M12 3C7 3 3 6.6 3 11.2c0 2.6 1.3 4.8 3.3 6.3V21l3-1.7c.9.3 1.8.4 2.7.4 5 0 9-3.6 9-8.2S17 3 12 3z"/><path d="M7 13l3.5-3.5 2.5 2 3.5-3.5"/>',
qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 19v2"/>',
again: '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>',
x: '<path d="M6 6l12 12M18 6L6 18"/>',
link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
text: '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0"/><path d="M12 19.5h.01"/>',
contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4M14.5 10h4M14.5 13.5h3"/>'
};
function $(id) {
return document.getElementById(id);
}
function el(tag, cls, text) {
var n = document.createElement(tag);
if (cls) {
n.className = cls;
}
if (text !== undefined) {
n.textContent = text;
}
return n;
}
function icon(name) {
return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (P[name] || '') + '</svg>';
}
function i18n(node, key) {
node.setAttribute('data-i18n', key);
node.textContent = G.t(key);
return node;
}
function splitUn(s, ch) {
var out = [];
var cur = '';
for (var i = 0; i < s.length; i++) {
var c = s.charAt(i);
if (c === '\\' && i + 1 < s.length) {
cur += c + s.charAt(i + 1);
i++;
} else if (c === ch) {
out.push(cur);
cur = '';
} else {
cur += c;
}
}
out.push(cur);
return out;
}
function idxUn(s, ch) {
for (var i = 0; i < s.length; i++) {
var c = s.charAt(i);
if (c === '\\') {
i++;
} else if (c === ch) {
return i;
}
}
return -1;
}
function unesc(s) {
return s.replace(/\\(.)/g, '$1');
}
function unescCard(s) {
return s.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1');
}
function cleanTel(s) {
var t = s.replace(/[^0-9+]/g, '');
return t.charAt(0) === '+' ? '+' + t.slice(1).replace(/\+/g, '') : t.replace(/\+/g, '');
}
function safeDecode(s) {
try {
return decodeURIComponent(s);
} catch (e) {
return s;
}
}
function waNum(n) {
if (G.qrWaNumber) {
return G.qrWaNumber(n) || n.replace(/[^0-9]/g, '');
}
return n.replace(/[^0-9]/g, '');
}
function parseWifi(s) {
var o = { t: '', s: '', p: '', h: false };
var tokens = splitUn(s.slice(5), ';');
for (var i = 0; i < tokens.length; i++) {
var k = idxUn(tokens[i], ':');
if (k > 0) {
var key = tokens[i].slice(0, k).toUpperCase();
var val = unesc(tokens[i].slice(k + 1));
if (key === 'T') {
o.t = val;
} else if (key === 'S') {
o.s = val;
} else if (key === 'P') {
o.p = val;
} else if (key === 'H') {
o.h = /^true$/i.test(val);
}
}
}
return o;
}
function parseVcard(s) {
var o = { name: '', org: '', title: '', phones: [], emails: [], urls: [], addr: '', note: '' };
var lines = s.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '').split('\n');
for (var i = 0; i < lines.length; i++) {
var k = lines[i].indexOf(':');
if (k < 0) {
continue;
}
var key = lines[i].slice(0, k).split(';')[0].toUpperCase();
if (key.indexOf('.') > -1) {
key = key.split('.').pop();
}
var val = unescCard(lines[i].slice(k + 1)).trim();
if (!val) {
continue;
}
if (key === 'FN') {
o.name = val;
} else if (key === 'N' && !o.name) {
var parts = lines[i].slice(k + 1).split(';');
o.name = [parts[3], parts[1], parts[2], parts[0]].filter(function (x) {
return x;
}).join(' ').trim();
} else if (key === 'ORG') {
o.org = val.replace(/;/g, ' ').trim();
} else if (key === 'TITLE') {
o.title = val;
} else if (key === 'TEL') {
o.phones.push(val);
} else if (key === 'EMAIL') {
o.emails.push(val);
} else if (key === 'URL') {
o.urls.push(val);
} else if (key === 'ADR') {
o.addr = val.split(';').filter(function (x) {
return x;
}).join(', ');
} else if (key === 'NOTE') {
o.note = val;
}
}
return o;
}
function parseMecard(s) {
var o = { name: '', org: '', title: '', phones: [], emails: [], urls: [], addr: '', note: '' };
var tokens = splitUn(s.slice(7), ';');
for (var i = 0; i < tokens.length; i++) {
var k = idxUn(tokens[i], ':');
if (k < 1) {
continue;
}
var key = tokens[i].slice(0, k).toUpperCase();
var val = unesc(tokens[i].slice(k + 1)).trim();
if (!val) {
continue;
}
if (key === 'N') {
var p = val.split(',');
o.name = (p[1] ? p[1].trim() + ' ' : '') + p[0].trim();
} else if (key === 'TEL') {
o.phones.push(val);
} else if (key === 'EMAIL') {
o.emails.push(val);
} else if (key === 'URL') {
o.urls.push(val);
} else if (key === 'ORG') {
o.org = val;
} else if (key === 'ADR') {
o.addr = val;
} else if (key === 'NOTE') {
o.note = val;
}
}
return o;
}
function toVcard(o) {
function esc(v) {
return v.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([;,])/g, '\\$1');
}
var l = ['BEGIN:VCARD', 'VERSION:3.0', 'N:;' + esc(o.name) + ';;;', 'FN:' + esc(o.name)];
if (o.org) {
l.push('ORG:' + esc(o.org));
}
if (o.title) {
l.push('TITLE:' + esc(o.title));
}
o.phones.forEach(function (v) {
l.push('TEL;TYPE=CELL:' + esc(v));
});
o.emails.forEach(function (v) {
l.push('EMAIL:' + esc(v));
});
o.urls.forEach(function (v) {
l.push('URL:' + esc(v));
});
if (o.addr) {
l.push('ADR:;;' + esc(o.addr) + ';;;;');
}
if (o.note) {
l.push('NOTE:' + esc(o.note));
}
l.push('END:VCARD');
return l.join('\r\n');
}
function row(key, value, opts) {
opts = opts || {};
return { key: key, value: value, copy: opts.copy !== false, multi: !!opts.multi, strong: !!opts.strong };
}
function act(key, ic, o) {
var a = { key: key, icon: ic };
for (var k in o) {
a[k] = o[k];
}
return a;
}
function canShare() {
return !!navigator.share;
}
function shareAct(payload) {
return act('qrs.a.share', 'share', { share: payload });
}
function addShare(info, payload) {
if (canShare()) {
info.actions.push(shareAct(payload));
}
}
function analyze(raw) {
var s = raw.trim();
var m;
var info = { kind: 'text', icon: 'text', rows: [], actions: [], note: '', warn: '', create: { type: 'text', fill: { 'qp-text': raw } }, summary: s.slice(0, 70), raw: raw };
if (/^WIFI:/i.test(s)) {
var w = parseWifi(s);
var sec = /^(nopass|)$/i.test(w.t) ? 'nopass' : (/^WEP$/i.test(w.t) ? 'WEP' : 'WPA');
info.kind = 'wifi';
info.icon = 'wifi';
info.rows.push(row('qrs.f.ssid', w.s, { strong: true }));
if (w.p) {
info.rows.push(row('qrs.f.pass', w.p, { strong: true }));
} else {
info.rows.push({ key: 'qrs.f.pass', valueKey: 'qrs.v.open', copy: false });
}
info.rows.push({ key: 'qrs.f.sec', value: sec === 'nopass' ? '' : w.t.toUpperCase() || 'WPA', valueKey: sec === 'nopass' ? 'qrs.v.none' : '', copy: false });
if (w.h) {
info.rows.push({ key: 'qrs.f.hidden', valueKey: 'qrs.v.yes', copy: false });
}
addShare(info, { text: 'WiFi: ' + w.s + (w.p ? '\n' + G.t('qrs.f.pass') + ': ' + w.p : '') });
if (info.actions.length) {
info.actions[0].primary = true;
}
info.note = 'qrs.wifiHint';
info.summary = w.s;
info.create = { type: 'wifi', fill: { 'qp-ssid': w.s, 'qp-pass': w.p, 'qp-sec': sec, 'qp-hidden': w.h } };
return info;
}
if (/^BEGIN:VCARD/i.test(s) || /^MECARD:/i.test(s)) {
var c = /^MECARD:/i.test(s) ? parseMecard(s) : parseVcard(s);
var vcf = /^BEGIN:VCARD/i.test(s) ? s : toVcard(c);
info.kind = 'contact';
info.icon = 'contact';
if (c.name) {
info.rows.push(row('qrs.f.name', c.name, { strong: true }));
}
if (c.title) {
info.rows.push(row('qrs.f.title', c.title));
}
if (c.org) {
info.rows.push(row('qrs.f.org', c.org));
}
c.phones.forEach(function (v) {
info.rows.push(row('qrs.f.phone', v));
});
c.emails.forEach(function (v) {
info.rows.push(row('qrs.f.email', v));
});
c.urls.forEach(function (v) {
info.rows.push(row('qrs.f.site', v));
});
if (c.addr) {
info.rows.push(row('qrs.f.addr', c.addr, { multi: true }));
}
if (c.note) {
info.rows.push(row('qrs.f.note', c.note, { multi: true }));
}
info.actions.push(act('qrs.a.save', 'save', { vcf: vcf, primary: true, text: true }));
if (c.phones.length) {
info.actions.push(act('qrs.a.call', 'call', { href: 'tel:' + cleanTel(c.phones[0]) }));
}
if (c.emails.length) {
info.actions.push(act('qrs.a.email', 'mail', { href: 'mailto:' + c.emails[0] }));
}
var all = [c.name, c.org].concat(c.phones, c.emails, c.urls).filter(function (x) {
return x;
}).join('\n');
addShare(info, { text: all });
info.summary = c.name || (c.phones[0] || c.emails[0] || '');
info.create = { type: 'contact', fill: { 'qp-cname': c.name, 'qp-cphone': c.phones[0] || '', 'qp-cemail': c.emails[0] || '', 'qp-corg': c.org, 'qp-curl': c.urls[0] || '' } };
return info;
}
function phoneInfo(num) {
info.kind = 'phone';
info.icon = 'call';
var n = cleanTel(num);
info.rows.push(row('qrs.f.num', num.trim(), { strong: true }));
info.actions.push(act('qrs.a.call', 'call', { href: 'tel:' + n, primary: true }));
info.actions.push(act('qrs.a.wa', 'wa', { href: 'https://wa.me/' + waNum(n), blank: true }));
info.actions.push(act('qrs.a.sms', 'sms', { href: 'sms:' + n }));
addShare(info, { text: num.trim() });
info.summary = num.trim();
info.create = { type: 'phone', fill: { 'qp-phone': n } };
return info;
}
if (/^tel:/i.test(s)) {
return phoneInfo(safeDecode(s.slice(4)));
}
if (/^(sms|smsto|mms|mmsto):/i.test(s)) {
var body = s.replace(/^[a-z]+:/i, '');
var num = '';
var msg = '';
if (/^smsto:/i.test(s) || /^mmsto:/i.test(s)) {
var cut = body.indexOf(':');
num = cut < 0 ? body : body.slice(0, cut);
msg = cut < 0 ? '' : body.slice(cut + 1);
} else {
var q = body.search(/[?&]/);
num = q < 0 ? body : body.slice(0, q);
var bm = q < 0 ? null : body.slice(q + 1).match(/(?:^|&)body=([^&]*)/i);
msg = bm ? safeDecode(bm[1]) : '';
}
num = safeDecode(num).trim();
info.kind = 'sms';
info.icon = 'sms';
info.rows.push(row('qrs.f.to', num, { strong: true }));
if (msg) {
info.rows.push(row('qrs.f.msg', msg, { multi: true }));
}
info.actions.push(act('qrs.a.send', 'sms', { href: 'sms:' + cleanTel(num) + (msg ? '?body=' + encodeURIComponent(msg) : ''), primary: true }));
addShare(info, { text: num + (msg ? '\n' + msg : '') });
info.summary = num + (msg ? ' - ' + msg.slice(0, 40) : '');
info.create = { type: 'sms', fill: { 'qp-smsnum': cleanTel(num), 'qp-smsmsg': msg } };
return info;
}
function mailInfo(addr, sub, body, href) {
info.kind = 'email';
info.icon = 'mail';
info.rows.push(row('qrs.f.to', addr, { strong: true }));
if (sub) {
info.rows.push(row('qrs.f.sub', sub));
}
if (body) {
info.rows.push(row('qrs.f.msg', body, { multi: true }));
}
info.actions.push(act('qrs.a.email', 'mail', { href: href, primary: true }));
addShare(info, { text: addr + (sub ? '\n' + sub : '') + (body ? '\n' + body : '') });
info.summary = addr + (sub ? ' - ' + sub : '');
info.create = { type: 'email', fill: { 'qp-email': addr, 'qp-esub': sub, 'qp-ebody': body } };
return info;
}
if (/^mailto:/i.test(s)) {
var rest = s.slice(7);
var qi = rest.indexOf('?');
var to = safeDecode(qi < 0 ? rest : rest.slice(0, qi));
var sub = '';
var bod = '';
if (qi > -1) {
rest.slice(qi + 1).split('&').forEach(function (pair) {
var e = pair.indexOf('=');
var kk = (e < 0 ? pair : pair.slice(0, e)).toLowerCase();
var vv = e < 0 ? '' : safeDecode(pair.slice(e + 1));
if (kk === 'subject') {
sub = vv;
} else if (kk === 'body') {
bod = vv;
}
});
}
return mailInfo(to, sub, bod, s);
}
m = s.match(/^geo:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/i);
if (m) {
info.kind = 'geo';
info.icon = 'pin';
info.rows.push(row('qrs.f.lat', m[1]));
info.rows.push(row('qrs.f.lng', m[2]));
info.actions.push(act('qrs.a.maps', 'pin', { href: 'https://www.google.com/maps?q=' + m[1] + ',' + m[2], blank: true, primary: true }));
addShare(info, { url: 'https://www.google.com/maps?q=' + m[1] + ',' + m[2] });
info.summary = m[1] + ', ' + m[2];
return info;
}
var url = null;
if (/^https?:\/\/\S+$/i.test(s)) {
try {
url = new URL(s);
} catch (e) {
url = null;
}
} else if (/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|org|net|edu|gov|io|co|info|me|app|dev|xyz|bd|in|uk|us|tv|ly|link)(\/\S*)?$/i.test(s)) {
try {
url = new URL('https://' + s);
} catch (e2) {
url = null;
}
}
if (url) {
var host = url.hostname.replace(/^www\./, '');
var href = url.href;
var wn = null;
if (host === 'wa.me') {
wn = url.pathname.replace(/[^0-9]/g, '');
} else if (host === 'api.whatsapp.com' || host === 'whatsapp.com') {
wn = (url.searchParams.get('phone') || '').replace(/[^0-9]/g, '');
}
if (wn) {
var wm = url.searchParams.get('text') || '';
info.kind = 'wa';
info.icon = 'wa';
info.rows.push(row('qrs.f.num', '+' + wn, { strong: true }));
if (wm) {
info.rows.push(row('qrs.f.msg', wm, { multi: true }));
}
info.actions.push(act('qrs.a.openWa', 'wa', { href: href, blank: true, primary: true }));
info.actions.push(act('qrs.a.call', 'call', { href: 'tel:+' + wn }));
addShare(info, { url: href });
info.summary = '+' + wn + (wm ? ' - ' + wm.slice(0, 40) : '');
info.create = { type: 'wa', fill: { 'qp-wanum': wn, 'qp-wamsg': wm } };
return info;
}
if (host === 'm.me') {
var user = url.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
if (user) {
info.kind = 'msn';
info.icon = 'msn';
info.rows.push(row('qrs.f.user', user, { strong: true }));
info.actions.push(act('qrs.a.openMsn', 'msn', { href: href, blank: true, primary: true }));
addShare(info, { url: href });
info.summary = user;
info.create = { type: 'msn', fill: { 'qp-msn': user } };
return info;
}
}
info.kind = 'url';
info.icon = 'link';
info.rows.push(row('qrs.f.site', host, { strong: true }));
info.rows.push(row('qrs.f.link', href, { multi: true }));
info.actions.push(act('qrs.a.open', 'open', { href: href, blank: true, primary: true }));
addShare(info, { url: href });
if (url.protocol === 'http:') {
info.warn = 'qrs.http';
}
info.summary = host + (url.pathname.length > 1 ? url.pathname : '');
info.create = { type: 'url', fill: { 'qp-url': href } };
return info;
}
if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) {
return mailInfo(s, '', '', 'mailto:' + s);
}
if (/^\+?[0-9][0-9\s().-]{5,18}[0-9]$/.test(s) && s.replace(/[^0-9]/g, '').length >= 7 && s.replace(/[^0-9]/g, '').length <= 15) {
return phoneInfo(s);
}
info.rows.push(row('qrs.f.text', raw, { multi: true, strong: true }));
addShare(info, { text: raw });
if (info.actions.length) {
info.actions[0].primary = true;
}
return info;
}
function copyNow(text) {
if (G.qrCopy) {
G.qrCopy(text);
}
}
function downloadVcf(vcf) {
if (G.qrSave && G.qrFile) {
G.qrSave(new Blob([vcf], { type: 'text/vcard' }), G.qrFile('contact', 'vcf'));
}
}
function button(a) {
var cls = 'qs-b ' + (a.text ? 'qs-b--p' : 'qs-b--r') + (a.primary ? ' is-main' : '');
var node;
if (a.href) {
node = el('a', cls);
node.href = a.href;
if (a.blank) {
node.target = '_blank';
node.rel = 'noopener noreferrer';
}
} else {
node = el('button', cls);
node.type = 'button';
node.addEventListener('click', function () {
if (a.copy !== undefined) {
copyNow(a.copy);
} else if (a.vcf) {
downloadVcf(a.vcf);
} else if (a.share && navigator.share) {
navigator.share(a.share).catch(function () {});
}
});
}
node.innerHTML = icon(a.icon);
if (a.text) {
node.appendChild(i18n(el('span'), a.key));
} else {
node.setAttribute('data-i18n-label', a.key);
node.setAttribute('aria-label', G.t(a.key));
node.title = G.t(a.key);
}
return node;
}
function render(info) {
var box = $('qp-result');
box.textContent = '';
var head = el('div', 'qs-head');
var ic = el('span', 'qs-ic');
ic.innerHTML = icon(info.icon);
head.appendChild(ic);
head.appendChild(i18n(el('span', 'qs-kind'), 'qrs.k.' + info.kind));
box.appendChild(head);
var rows = el('div', 'qs-rows');
info.rows.forEach(function (r) {
var line = el('div', 'qs-row');
var left = el('div', 'qs-kv');
left.appendChild(i18n(el('span', 'qp-label'), r.key));
var v = el('span', 'qs-v' + (r.multi ? ' is-multi' : '') + (r.strong ? ' is-strong' : ''));
if (r.valueKey) {
i18n(v, r.valueKey);
} else {
v.textContent = r.value;
}
left.appendChild(v);
line.appendChild(left);
if (r.copy && r.value) {
var c = el('button', 'qs-copy');
c.type = 'button';
c.innerHTML = icon('copy');
c.setAttribute('data-i18n-label', 'qrp.copy');
c.setAttribute('aria-label', G.t('qrp.copy'));
c.title = G.t('qrp.copy');
c.addEventListener('click', function () {
copyNow(r.value);
});
line.appendChild(c);
}
rows.appendChild(line);
});
box.appendChild(rows);
if (info.warn) {
box.appendChild(i18n(el('p', 'qp-warn'), info.warn));
}
if (info.note) {
box.appendChild(i18n(el('p', 'qs-note'), info.note));
}
var acts = el('div', 'qs-acts');
info.actions.forEach(function (a) {
acts.appendChild(button(a));
});
box.appendChild(acts);
var foot = el('div', 'qs-foot');
var create = el('button', 'qs-b qs-b--p is-main qs-create');
create.type = 'button';
create.innerHTML = icon('qr');
create.appendChild(i18n(el('span'), 'qrs.a.create'));
create.addEventListener('click', function () {
if (cb.create) {
cb.create(info.create);
}
});
var again = el('button', 'qs-b qs-b--p qs-again');
again.type = 'button';
again.innerHTML = icon('again');
again.appendChild(i18n(el('span'), 'qrp.again'));
again.addEventListener('click', function () {
if (cb.again) {
cb.again();
}
});
foot.appendChild(create);
foot.appendChild(again);
box.appendChild(foot);
box.hidden = false;
}
function loadHist() {
try {
var a = JSON.parse(window.localStorage.getItem(HIST_KEY) || '[]');
return Array.isArray(a) ? a : [];
} catch (e) {
return [];
}
}
function saveHist(a) {
try {
window.localStorage.setItem(HIST_KEY, JSON.stringify(a));
} catch (e) {
return;
}
}
function addHist(raw) {
var a = loadHist().filter(function (x) {
return x.text !== raw;
});
a.unshift({ t: Date.now(), text: raw.slice(0, 4000) });
saveHist(a.slice(0, MAX_HIST));
renderHist();
}
function fmtTime(t) {
try {
return new Date(t).toLocaleString(G.getLang() === 'en' ? 'en-GB' : 'bn-BD', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
} catch (e) {
return '';
}
}
function renderHist() {
var wrap = $('qp-hist');
var list = $('qp-hist-list');
if (!wrap || !list) {
return;
}
var a = loadHist();
list.textContent = '';
wrap.hidden = !a.length;
a.forEach(function (item) {
var info = analyze(item.text);
var li = el('li', 'qs-item');
var open = el('button', 'qs-open');
open.type = 'button';
var ic = el('span', 'qs-ic qs-ic--s');
ic.innerHTML = icon(info.icon);
var txt = el('span', 'qs-it');
txt.appendChild(i18n(el('span', 'qs-ik'), 'qrs.k.' + info.kind));
txt.appendChild(el('span', 'qs-is', info.summary));
var time = el('span', 'qs-time', fmtTime(item.t));
open.appendChild(ic);
open.appendChild(txt);
open.appendChild(time);
open.addEventListener('click', function () {
show(item.text, true);
});
var del = el('button', 'qs-del');
del.type = 'button';
del.innerHTML = icon('x');
del.setAttribute('data-i18n-label', 'qrs.del');
del.setAttribute('aria-label', G.t('qrs.del'));
del.title = G.t('qrs.del');
del.addEventListener('click', function () {
saveHist(loadHist().filter(function (x) {
return x.t !== item.t;
}));
renderHist();
});
li.appendChild(open);
li.appendChild(del);
list.appendChild(li);
});
}
function soundOn() {
try {
return window.localStorage.getItem(SND_KEY) !== '0';
} catch (e) {
return true;
}
}
function paintSound() {
var b = $('qp-snd');
if (b) {
b.setAttribute('aria-pressed', soundOn() ? 'true' : 'false');
}
}
function tone(freq, at, dur) {
var osc = audio.createOscillator();
var gain = audio.createGain();
var t0 = audio.currentTime + at;
osc.type = 'sine';
osc.frequency.value = freq;
gain.gain.setValueAtTime(0, t0);
gain.gain.linearRampToValueAtTime(1, t0 + .006);
gain.gain.setValueAtTime(1, t0 + dur - .012);
gain.gain.linearRampToValueAtTime(0, t0 + dur);
osc.connect(gain);
gain.connect(audio.destination);
osc.start(t0);
osc.stop(t0 + dur + .02);
}
function play(kind) {
if (!soundOn()) {
return;
}
try {
if (navigator.vibrate) {
navigator.vibrate(kind === 'ok' ? 60 : [70, 50, 70]);
}
} catch (e) {
audio = audio;
}
try {
var Ctx = window.AudioContext || window.webkitAudioContext;
if (!Ctx) {
return;
}
audio = audio || new Ctx();
if (audio.state === 'suspended') {
audio.resume();
}
if (kind === 'ok') {
tone(880, 0, .12);
} else {
tone(880, 0, .14);
tone(1175, .13, .22);
}
} catch (e2) {
audio = null;
}
}
function feedback() {
play('ok');
}
function fail() {
play('fail');
}
function prime() {
try {
var Ctx = window.AudioContext || window.webkitAudioContext;
if (Ctx && soundOn()) {
audio = audio || new Ctx();
if (audio.state === 'suspended') {
audio.resume();
}
}
} catch (e) {
audio = null;
}
}
function show(raw, fromHistory) {
var info = analyze(raw);
render(info);
if (!fromHistory) {
addHist(raw);
feedback();
}
var box = $('qp-result');
if (box.scrollIntoView) {
box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
}
function init() {
var snd = $('qp-snd');
if (snd) {
paintSound();
snd.addEventListener('click', function () {
try {
window.localStorage.setItem(SND_KEY, soundOn() ? '0' : '1');
} catch (e) {
audio = audio;
}
paintSound();
if (soundOn()) {
prime();
}
});
}
var clear = $('qp-hist-clear');
if (clear) {
clear.addEventListener('click', function () {
var go = function () {
saveHist([]);
renderHist();
};
if (G.modal && G.modal.confirm) {
G.modal.confirm({ title: G.t('cf.histClear.t'), text: G.t('cf.histClear.x'), onYes: go });
} else {
go();
}
});
}
renderHist();
document.addEventListener('g:langchange', renderHist);
}
G.qrScan = {
show: show,
feedback: feedback,
fail: fail,
prime: prime,
analyze: analyze,
onCreate: function (fn) {
cb.create = fn;
},
onAgain: function (fn) {
cb.again = fn;
}
};
document.addEventListener('DOMContentLoaded', init);
})();
