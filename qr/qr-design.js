(function () {
var G = window.G = window.G || {};
var FONT = 'system-ui, -apple-system, "Segoe UI", "Noto Sans Bengali", "Kalpurush", "Nirmala UI", Roboto, sans-serif';
var OUTER = [[0, 0, 0, 0], [1, 1, 1, 1], [.45, .45, .45, .45], [1, 0, 1, 0], [0, 1, 0, 1], [.9, 0, 0, 0]];
var INNER_COUNT = 7;
var SHAPE_COUNT = 6;
var FRAME_TEXT = { 1: '#000000', 2: '#ffffff', 3: '#ffffff' };
var LOGOS = [
{ id: 'whatsapp', key: 'WhatsApp', bg: '#25D366', g: '<path d="M20 11.5A8 8 0 0 1 8.3 18.6L4 20l1.4-4.1A8 8 0 1 1 20 11.5z"/><path d="M9.2 8.8c0 3 2.2 5.2 5.2 5.2l.9-1.4-1.9-1-.8.7a3.6 3.6 0 0 1-1.7-1.7l.7-.8-1-1.9z"/>' },
{ id: 'messenger', key: 'Messenger', bg: '#0084FF', g: '<path d="M12 3C7 3 3 6.6 3 11.2c0 2.6 1.3 4.8 3.3 6.3V21l3-1.7c.9.3 1.8.4 2.7.4 5 0 9-3.6 9-8.2S17 3 12 3z"/><path d="M7 13l3.5-3.5 2.5 2 3.5-3.5"/>' },
{ id: 'facebook', key: 'Facebook', bg: '#1877F2', g: '<path d="M14 8.5h2V5.5h-2.5A3.5 3.5 0 0 0 10 9v2H8v3h2v6h3v-6h2.4l.6-3h-3V9.3c0-.5.3-.8 1-.8z"/>' },
{ id: 'link', key: 'qrp.d.l.link', bg: '#7C3AED', g: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>' },
{ id: 'call', key: 'qrp.d.l.call', bg: '#10B981', g: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>' },
{ id: 'sms', key: 'qrp.d.l.sms', bg: '#F59E0B', g: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10l-4 3.5V17H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8 10h8M8 13h5"/>' },
{ id: 'email', key: 'qrp.d.l.email', bg: '#E11D48', g: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>' },
{ id: 'wifi', key: 'WiFi', bg: '#0D9488', g: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0"/><path d="M12 19.5h.01"/>' },
{ id: 'location', key: 'qrp.d.l.location', bg: '#DC2626', g: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>' },
{ id: 'contact', key: 'qrp.d.l.contact', bg: '#2563EB', g: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4M14.5 10h4M14.5 13.5h3"/>' }
];
var DEF = {
frame: 0, ftext: 'Scan me!', cText: '#000000', cFrame: '#000000', cFbg: '#ffffff',
shape: 0, outer: 0, inner: 0, bg: '#ffffff', fg: '#000000', eye: '#000000',
logo: '', lbg: '#25D366', lfg: '#ffffff', ubg: '#ffffff', upload: ''
};
var D = {};
var onChange = null;
var timer = 0;
var colorNodes = {};
function copyDefaults() {
for (var k in DEF) {
D[k] = DEF[k];
}
}
copyDefaults();
function $(id) {
return document.getElementById(id);
}
function n2(v) {
return Math.round(v * 100) / 100;
}
function esc(s) {
return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function rr(x, y, w, h, r) {
var tl = r[0];
var tr = r[1];
var br = r[2];
var bl = r[3];
var d = 'M' + n2(x + tl) + ',' + n2(y) + 'H' + n2(x + w - tr);
if (tr) {
d += 'A' + n2(tr) + ',' + n2(tr) + ' 0 0 1 ' + n2(x + w) + ',' + n2(y + tr);
}
d += 'V' + n2(y + h - br);
if (br) {
d += 'A' + n2(br) + ',' + n2(br) + ' 0 0 1 ' + n2(x + w - br) + ',' + n2(y + h);
}
d += 'H' + n2(x + bl);
if (bl) {
d += 'A' + n2(bl) + ',' + n2(bl) + ' 0 0 1 ' + n2(x) + ',' + n2(y + h - bl);
}
d += 'V' + n2(y + tl);
if (tl) {
d += 'A' + n2(tl) + ',' + n2(tl) + ' 0 0 1 ' + n2(x + tl) + ',' + n2(y);
}
return d + 'Z';
}
function circle(cx, cy, r) {
return 'M' + n2(cx - r) + ',' + n2(cy) + 'a' + n2(r) + ',' + n2(r) + ' 0 1,0 ' + n2(r * 2) + ',0a' + n2(r) + ',' + n2(r) + ' 0 1,0 ' + n2(-r * 2) + ',0Z';
}
function modulesPath(m, style, skip) {
var n = m.length;
var d = '';
var x;
var y;
var start;
if (style === 0) {
for (y = 0; y < n; y++) {
x = 0;
while (x < n) {
if (m[y][x] && !skip(x, y)) {
start = x;
while (x < n && m[y][x] && !skip(x, y)) {
x++;
}
d += 'M' + start + ',' + y + 'h' + (x - start) + 'v1h-' + (x - start) + 'z';
} else {
x++;
}
}
}
return d;
}
if (style === 3) {
for (x = 0; x < n; x++) {
y = 0;
while (y < n) {
if (m[y][x] && !skip(x, y)) {
start = y;
while (y < n && m[y][x] && !skip(x, y)) {
y++;
}
d += rr(x + .07, start, .86, y - start, [.43, .43, .43, .43]);
} else {
y++;
}
}
}
return d;
}
if (style === 4) {
for (y = 0; y < n; y++) {
x = 0;
while (x < n) {
if (m[y][x] && !skip(x, y)) {
start = x;
while (x < n && m[y][x] && !skip(x, y)) {
x++;
}
d += rr(start, y + .07, x - start, .86, [.43, .43, .43, .43]);
} else {
x++;
}
}
}
return d;
}
for (y = 0; y < n; y++) {
for (x = 0; x < n; x++) {
if (m[y][x] && !skip(x, y)) {
if (style === 1) {
d += rr(x, y, 1, 1, [.4, .4, .4, .4]);
} else if (style === 2) {
d += circle(x + .5, y + .5, .47);
} else {
d += rr(x, y, 1, 1, [.5, 0, .5, 0]);
}
}
}
}
return d;
}
function ringPath(x, y, style) {
var f = OUTER[style];
var o = [f[0] * 3.5, f[1] * 3.5, f[2] * 3.5, f[3] * 3.5];
var i = [Math.max(0, o[0] - 1), Math.max(0, o[1] - 1), Math.max(0, o[2] - 1), Math.max(0, o[3] - 1)];
return rr(x, y, 7, 7, o) + rr(x + 1, y + 1, 5, 5, i);
}
function centerPath(x, y, style) {
var cx = x + 1.5;
var cy = y + 1.5;
var i;
if (style === 1) {
return circle(cx, cy, 1.5);
}
if (style === 2) {
return rr(x, y, 3, 3, [.8, .8, .8, .8]);
}
if (style === 3) {
return rr(x, y, 3, 3, [1.5, 0, 1.5, 0]);
}
if (style === 4) {
return rr(x, y, 3, 3, [0, 1.5, 0, 1.5]);
}
if (style === 5) {
return 'M' + n2(cx) + ',' + n2(cy - 1.9) + 'L' + n2(cx + 1.9) + ',' + n2(cy) + 'L' + n2(cx) + ',' + n2(cy + 1.9) + 'L' + n2(cx - 1.9) + ',' + n2(cy) + 'Z';
}
if (style === 6) {
var d = '';
for (i = 0; i < 10; i++) {
var ang = -Math.PI / 2 + i * Math.PI / 5;
var rad = i % 2 ? 1.2 : 1.85;
d += (i ? 'L' : 'M') + n2(cx + rad * Math.cos(ang)) + ',' + n2(cy + rad * Math.sin(ang));
}
return d + 'Z';
}
return rr(x, y, 3, 3, [0, 0, 0, 0]);
}
function logoDia(n) {
return Math.max(5, Math.round(n * .2));
}
function logoOn() {
return D.logo === 'upload' ? !!D.upload : !!D.logo;
}
function glyph(g, color, size, cx, cy) {
var s = size / 24;
return '<g transform="translate(' + n2(cx - 12 * s) + ' ' + n2(cy - 12 * s) + ') scale(' + n2(s * 1000) / 1000 + ')" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + g + '</g>';
}
function logoMarkup(n, d) {
var cx = n / 2;
var ld = logoDia(n);
var i;
if (d.logo === 'upload') {
return '<rect x="' + n2(cx - ld / 2) + '" y="' + n2(cx - ld / 2) + '" width="' + ld + '" height="' + ld + '" rx="' + n2(ld * .18) + '" fill="' + d.ubg + '"/><image xlink:href="' + d.upload + '" x="' + n2(cx - ld * .42) + '" y="' + n2(cx - ld * .42) + '" width="' + n2(ld * .84) + '" height="' + n2(ld * .84) + '" preserveAspectRatio="xMidYMid meet"/>';
}
for (i = 0; i < LOGOS.length; i++) {
if (LOGOS[i].id === d.logo) {
return '<circle cx="' + cx + '" cy="' + cx + '" r="' + n2(ld / 2) + '" fill="' + d.lbg + '"/>' + glyph(LOGOS[i].g, d.lfg, ld * .62, cx, cx);
}
}
return '';
}
function qrBody(m, d, useLogo) {
var n = m.length;
var cx = n / 2;
var ld = logoDia(n);
var square = d.logo === 'upload';
function skip(mx, my) {
if ((mx < 7 && my < 7) || (mx >= n - 7 && my < 7) || (mx < 7 && my >= n - 7)) {
return true;
}
if (useLogo) {
var dx = mx + .5 - cx;
var dy = my + .5 - cx;
if (square) {
return Math.abs(dx) <= ld / 2 + 1 && Math.abs(dy) <= ld / 2 + 1;
}
return Math.sqrt(dx * dx + dy * dy) <= ld / 2 + 1.2;
}
return false;
}
var eyes = [[0, 0], [n - 7, 0], [0, n - 7]];
var rings = '';
var centers = '';
for (var i = 0; i < eyes.length; i++) {
rings += ringPath(eyes[i][0], eyes[i][1], d.outer);
centers += centerPath(eyes[i][0] + 2, eyes[i][1] + 2, d.inner);
}
var out = '<path fill="' + d.fg + '" d="' + modulesPath(m, d.shape, skip) + '"/>';
out += '<path fill="' + d.fg + '" fill-rule="evenodd" d="' + rings + '"/>';
out += '<path fill="' + d.eye + '" d="' + centers + '"/>';
if (useLogo) {
out += logoMarkup(n, d);
}
return out;
}
function qrGroup(m, d, x, y, S, useLogo) {
var full = m.length + 8;
var k = S / full;
var out = '<g transform="translate(' + n2(x) + ' ' + n2(y) + ') scale(' + (Math.round(k * 100000) / 100000) + ')">';
out += '<rect width="' + full + '" height="' + full + '" fill="' + d.bg + '"/>';
out += '<g transform="translate(4 4)">' + qrBody(m, d, useLogo) + '</g></g>';
return out;
}
function transparent(payload) {
if (!G.qr || !G.qr.matrix) {
return null;
}
var m = G.qr.matrix(payload);
if (!m) {
return null;
}
var n = m.length;
return { svg: '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + n + ' ' + n + '" role="img">' + qrBody(m, D, false) + '</svg>', w: n, h: n };
}
function label(text, x, y, size, color, maxW) {
if (!text) {
return '';
}
var fit = text.length * size * .56 > maxW ? ' textLength="' + maxW + '" lengthAdjust="spacingAndGlyphs"' : '';
return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="' + esc(FONT) + '" font-size="' + size + '" font-weight="700" fill="' + color + '"' + fit + '>' + esc(text) + '</text>';
}
function compose(m, d, useLogo) {
var W = 1000;
var H = 1000;
var p = '';
var ft = d.ftext;
if (d.frame === 0) {
p = qrGroup(m, d, 0, 0, 1000, useLogo);
} else if (d.frame === 1) {
W = 720;
H = 880;
p += '<rect width="720" height="880" fill="' + d.cFbg + '"/>';
p += '<rect x="120" y="36" width="480" height="560" rx="16" fill="' + d.bg + '" stroke="' + d.cFrame + '" stroke-width="14"/>';
p += qrGroup(m, d, 170, 76, 380, useLogo);
p += '<rect x="60" y="474" width="600" height="360" rx="28" fill="' + d.cFbg + '" stroke="' + d.cFrame + '" stroke-width="14"/>';
p += '<path d="M62 500L360 700L658 500" fill="none" stroke="' + d.cFrame + '" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>';
p += '<path d="M60 476L118 412V476Z" fill="' + d.cFrame + '"/><path d="M660 476L602 412V476Z" fill="' + d.cFrame + '"/>';
p += label(ft, 360, 786, 54, d.cText, 440);
} else if (d.frame === 2) {
W = 640;
H = 760;
p += '<rect width="640" height="760" fill="' + d.cFbg + '"/>';
p += '<rect x="40" y="40" width="560" height="680" rx="30" fill="' + d.cFrame + '"/>';
p += '<rect x="58" y="58" width="524" height="544" rx="16" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 100, 100, 440, useLogo);
p += label(ft, 320, 680, 52, d.cText, 460);
} else {
W = 640;
H = 820;
p += '<rect width="640" height="820" fill="' + d.cFbg + '"/>';
p += '<rect x="110" y="40" width="420" height="100" rx="50" fill="' + d.cFrame + '"/>';
p += '<path d="M290 136L320 178L350 136Z" fill="' + d.cFrame + '"/>';
p += label(ft, 320, 108, 50, d.cText, 360);
p += '<rect x="40" y="188" width="560" height="592" rx="34" fill="' + d.bg + '" stroke="' + d.cFrame + '" stroke-width="16"/>';
p += qrGroup(m, d, 100, 254, 440, useLogo);
}
return { svg: '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + W + ' ' + H + '" role="img">' + p + '</svg>', w: W, h: H };
}
function isDefault() {
return D.frame === 0 && D.shape === 0 && D.outer === 0 && D.inner === 0 && D.bg === DEF.bg && D.fg === DEF.fg && D.eye === DEF.eye && !logoOn();
}
function lum(hex) {
var c = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
for (var i = 0; i < 3; i++) {
var v = c[i] / 255;
c[i] = v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4);
}
return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
}
function ratio(a, b) {
var la = lum(a);
var lb = lum(b);
return (Math.max(la, lb) + .05) / (Math.min(la, lb) + .05);
}
function weak() {
return ratio(D.fg, D.bg) < 3 || lum(D.fg) > lum(D.bg) || ratio(D.eye, D.bg) < 3;
}
function build(payload) {
if (!G.qr || !G.qr.matrix) {
return null;
}
var useLogo = logoOn();
var skipped = false;
var m = null;
if (useLogo) {
m = G.qr.matrix(payload, 'H');
if (!m) {
useLogo = false;
skipped = true;
}
}
if (!m) {
m = G.qr.matrix(payload);
}
if (!m) {
return null;
}
var res = compose(m, D, useLogo);
res.skipped = skipped;
return res;
}
function changed() {
var warn = $('qp-warn');
if (warn) {
warn.hidden = !weak();
}
window.clearTimeout(timer);
timer = window.setTimeout(function () {
if (onChange) {
onChange();
}
}, 40);
}
function tile(markup, pressed, name, onClick) {
var b = document.createElement('button');
b.type = 'button';
b.className = 'qp-opt';
b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
if (name) {
b.setAttribute('aria-label', name);
b.title = name;
}
b.innerHTML = markup;
b.addEventListener('click', onClick);
return b;
}
function mark(strip, index) {
var items = strip.children;
for (var i = 0; i < items.length; i++) {
items[i].setAttribute('aria-pressed', i === index ? 'true' : 'false');
}
}
var NONE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" class="qp-none"><circle cx="12" cy="12" r="8.5"/><path d="M6 18L18 6"/></svg>';
function sample() {
return G.qr.matrix('QR');
}
function frameThumb(i) {
var d = {};
for (var k in DEF) {
d[k] = DEF[k];
}
d.frame = i;
d.cText = FRAME_TEXT[i];
d.ftext = 'Scan';
return compose(sample(), d, false).svg;
}
var PAT = [[1, 1, 1, 0, 1], [1, 0, 1, 1, 0], [1, 1, 1, 0, 1], [0, 1, 0, 1, 1], [1, 0, 1, 1, 1]];
function shapeThumb(i) {
return '<svg viewBox="-.5 -.5 6 6" aria-hidden="true"><path fill="currentColor" d="' + modulesPath(PAT, i, function () {
return false;
}) + '"/></svg>';
}
function ringThumb(i) {
return '<svg viewBox="-.5 -.5 8 8" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="' + ringPath(0, 0, i) + '"/></svg>';
}
function centerThumb(i) {
return '<svg viewBox="-.5 -.5 4 4" aria-hidden="true"><path fill="currentColor" d="' + centerPath(0, 0, i) + '"/></svg>';
}
function logoThumb(item) {
return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="' + item.bg + '"/>' + glyph(item.g, '#ffffff', 14, 12, 12) + '</svg>';
}
function optLabel(i) {
return G.t('qrp.d.opt') + ' ' + (i + 1);
}
function hexOk(v) {
v = v.trim();
if (v.charAt(0) !== '#') {
v = '#' + v;
}
if (/^#[0-9a-fA-F]{3}$/.test(v)) {
v = '#' + v.charAt(1) + v.charAt(1) + v.charAt(2) + v.charAt(2) + v.charAt(3) + v.charAt(3);
}
return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : '';
}
function colorField(parent, key, labelKey) {
var wrap = document.createElement('div');
wrap.className = 'qp-color';
var lab = document.createElement('span');
lab.className = 'qp-label';
lab.setAttribute('data-i18n', labelKey);
lab.textContent = G.t(labelKey);
var box = document.createElement('div');
box.className = 'qp-cbox';
var hex = document.createElement('input');
hex.type = 'text';
hex.className = 'qp-hex';
hex.maxLength = 7;
hex.setAttribute('autocomplete', 'off');
hex.setAttribute('autocapitalize', 'none');
hex.setAttribute('aria-label', G.t(labelKey));
var sw = document.createElement('label');
sw.className = 'qp-sw';
var pick = document.createElement('input');
pick.type = 'color';
pick.setAttribute('aria-label', G.t(labelKey));
sw.appendChild(pick);
box.appendChild(hex);
box.appendChild(sw);
wrap.appendChild(lab);
wrap.appendChild(box);
parent.appendChild(wrap);
function paint() {
hex.value = D[key].toUpperCase();
pick.value = D[key];
sw.style.background = D[key];
}
hex.addEventListener('input', function () {
var v = hexOk(hex.value);
if (v) {
D[key] = v;
pick.value = v;
sw.style.background = v;
changed();
}
});
hex.addEventListener('blur', paint);
pick.addEventListener('input', function () {
D[key] = pick.value.toLowerCase();
hex.value = D[key].toUpperCase();
sw.style.background = D[key];
changed();
});
colorNodes[key] = { wrap: wrap, paint: paint };
paint();
}
function paintColors() {
for (var k in colorNodes) {
colorNodes[k].paint();
}
}
function init() {
if (!$('qp-design')) {
return;
}
var framesEl = $('qp-frames');
var shapesEl = $('qp-shapes');
var outersEl = $('qp-outers');
var innersEl = $('qp-inners');
var logosEl = $('qp-logos');
var i;
framesEl.appendChild(tile(NONE_ICON, true, G.t('qrp.d.none'), function () {
D.frame = 0;
afterFrame();
}));
function pickFrame(n) {
D.frame = n;
D.cText = FRAME_TEXT[n];
paintColors();
afterFrame();
}
for (i = 1; i <= 3; i++) {
(function (n) {
var t = tile(frameThumb(n), false, optLabel(n - 1), function () {
pickFrame(n);
});
t.classList.add('qp-opt--frame');
framesEl.appendChild(t);
})(i);
}
function afterFrame() {
mark(framesEl, D.frame);
$('qp-fopts').hidden = D.frame === 0;
changed();
}
for (i = 0; i < SHAPE_COUNT; i++) {
(function (n) {
shapesEl.appendChild(tile(shapeThumb(n), n === 0, optLabel(n), function () {
D.shape = n;
mark(shapesEl, n);
changed();
}));
})(i);
}
for (i = 0; i < OUTER.length; i++) {
(function (n) {
outersEl.appendChild(tile(ringThumb(n), n === 0, optLabel(n), function () {
D.outer = n;
mark(outersEl, n);
changed();
}));
})(i);
}
for (i = 0; i < INNER_COUNT; i++) {
(function (n) {
innersEl.appendChild(tile(centerThumb(n), n === 0, optLabel(n), function () {
D.inner = n;
mark(innersEl, n);
changed();
}));
})(i);
}
colorField($('qp-fcolors'), 'cText', 'qrp.d.c.text');
colorField($('qp-fcolors'), 'cFrame', 'qrp.d.c.frame');
colorField($('qp-fcolors'), 'cFbg', 'qrp.d.c.bg');
colorField($('qp-scolors'), 'bg', 'qrp.d.c.bg');
colorField($('qp-scolors'), 'fg', 'qrp.d.c.dots');
colorField($('qp-scolors'), 'eye', 'qrp.d.c.eye');
colorField($('qp-lcolors'), 'lbg', 'qrp.d.lbg');
colorField($('qp-lcolors'), 'lfg', 'qrp.d.lfg');
var ftext = $('qp-ftext');
ftext.value = D.ftext;
ftext.addEventListener('input', function () {
D.ftext = ftext.value;
changed();
});
function afterLogo() {
var items = logosEl.children;
for (var j = 0; j < items.length; j++) {
items[j].setAttribute('aria-pressed', items[j].getAttribute('data-logo') === D.logo ? 'true' : 'false');
}
$('qp-lopts').hidden = !D.logo;
colorNodes.lfg.wrap.hidden = D.logo === 'upload';
if (D.logo === 'upload') {
colorNodes.lbg.wrap.firstChild.setAttribute('data-i18n', 'qrp.d.ubg');
} else {
colorNodes.lbg.wrap.firstChild.setAttribute('data-i18n', 'qrp.d.lbg');
}
colorNodes.lbg.wrap.firstChild.textContent = G.t(D.logo === 'upload' ? 'qrp.d.ubg' : 'qrp.d.lbg');
changed();
}
var noLogo = tile(NONE_ICON, true, G.t('qrp.d.none'), function () {
D.logo = '';
afterLogo();
});
noLogo.setAttribute('data-logo', '');
logosEl.appendChild(noLogo);
function addLogo(item) {
var t = tile(logoThumb(item), false, item.key.indexOf('qrp.') === 0 ? G.t(item.key) : item.key, function () {
D.logo = item.id;
D.lbg = item.bg;
D.lfg = '#ffffff';
paintColors();
afterLogo();
});
t.setAttribute('data-logo', item.id);
t.setAttribute('data-key', item.key);
logosEl.appendChild(t);
}
for (i = 0; i < LOGOS.length; i++) {
addLogo(LOGOS[i]);
}
function addUploadTile() {
var old = logosEl.querySelector('[data-logo="upload"]');
if (old) {
old.remove();
}
var t = tile('<img alt="" src="' + D.upload + '">', false, G.t('qrp.d.drop'), function () {
D.logo = 'upload';
afterLogo();
});
t.setAttribute('data-logo', 'upload');
t.classList.add('qp-opt--img');
logosEl.appendChild(t);
logosEl.scrollLeft = logosEl.scrollWidth;
}
function toast(key) {
if (G.qrToast) {
G.qrToast(G.t(key));
}
}
function readFile(file) {
if (!file) {
return;
}
if (!/^image\/(png|jpe?g)$/i.test(file.type)) {
toast('qrp.d.badFile');
return;
}
if (file.size > 2 * 1024 * 1024) {
toast('qrp.d.bigFile');
return;
}
var reader = new FileReader();
reader.onload = function () {
var img = new Image();
img.onload = function () {
var s = Math.min(1, 256 / Math.max(img.width, img.height));
var c = document.createElement('canvas');
c.width = Math.max(1, Math.round(img.width * s));
c.height = Math.max(1, Math.round(img.height * s));
c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
D.upload = c.toDataURL('image/png');
D.logo = 'upload';
D.ubg = '#ffffff';
D.lbg = '#ffffff';
paintColors();
addUploadTile();
afterLogo();
};
img.onerror = function () {
toast('qrp.d.badFile');
};
img.src = reader.result;
};
reader.readAsDataURL(file);
}
var drop = $('qp-drop');
var fileInput = $('qp-logofile');
drop.addEventListener('click', function () {
fileInput.click();
});
drop.addEventListener('keydown', function (e) {
if (e.key === 'Enter' || e.key === ' ') {
e.preventDefault();
fileInput.click();
}
});
fileInput.addEventListener('change', function (e) {
var file = e.target.files && e.target.files[0];
e.target.value = '';
readFile(file);
});
drop.addEventListener('dragover', function (e) {
e.preventDefault();
drop.classList.add('is-over');
});
drop.addEventListener('dragleave', function () {
drop.classList.remove('is-over');
});
drop.addEventListener('drop', function (e) {
e.preventDefault();
drop.classList.remove('is-over');
var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
readFile(file);
});
var tabs = document.querySelectorAll('.qp-dtab');
for (i = 0; i < tabs.length; i++) {
tabs[i].addEventListener('click', function (e) {
var name = e.currentTarget.getAttribute('data-dtab');
var all = document.querySelectorAll('.qp-dtab');
var panels = document.querySelectorAll('.qp-dpanel');
var a;
for (a = 0; a < all.length; a++) {
var on = all[a].getAttribute('data-dtab') === name;
all[a].classList.toggle('is-on', on);
all[a].setAttribute('aria-pressed', on ? 'true' : 'false');
}
for (a = 0; a < panels.length; a++) {
panels[a].hidden = panels[a].getAttribute('data-dpanel') !== name;
}
});
}
document.addEventListener('g:langchange', function () {
var groups = [framesEl, shapesEl, outersEl, innersEl];
for (var g = 0; g < groups.length; g++) {
var kids = groups[g].children;
for (var c = 0; c < kids.length; c++) {
if (g === 0 && c === 0) {
kids[c].setAttribute('aria-label', G.t('qrp.d.none'));
kids[c].title = G.t('qrp.d.none');
} else {
var idx = g === 0 ? c - 1 : c;
kids[c].setAttribute('aria-label', optLabel(idx));
kids[c].title = optLabel(idx);
}
}
}
var logos = logosEl.children;
for (var l = 0; l < logos.length; l++) {
var key = logos[l].getAttribute('data-key');
var name = l === 0 ? G.t('qrp.d.none') : (key ? (key.indexOf('qrp.') === 0 ? G.t(key) : key) : G.t('qrp.d.drop'));
logos[l].setAttribute('aria-label', name);
logos[l].title = name;
}
});
}
G.qrDesign = {
active: function () {
return !isDefault();
},
build: build,
transparent: transparent,
onChange: function (fn) {
onChange = fn;
},
weak: weak
};
document.addEventListener('DOMContentLoaded', init);
})();
