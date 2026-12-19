(function () {
var G = window.G = window.G || {};
var FONT = 'system-ui, -apple-system, "Segoe UI", "Noto Sans Bengali", "Kalpurush", "Nirmala UI", Roboto, sans-serif';
var OUTER = [[0, 0, 0, 0], [1, 1, 1, 1], [.45, .45, .45, .45], [1, 0, 1, 0], [0, 1, 0, 1], [.9, 0, 0, 0], [1, 1, 0, 1]];
var OUTER_COUNT = 8;
var INNER_COUNT = 12;
var SHAPE_COUNT = 8;
var FRAME_COUNT = 19;
var FRAME_META = {
1: { cText: '#000000' },
2: { cText: '#ffffff' },
3: { cText: '#ffffff' },
4: { cText: '#000000' },
5: { cText: '#ffffff' },
6: { cText: '#ffffff' },
7: { cText: '#ffffff' },
8: { cText: '#ffffff' },
9: { cText: '#000000' },
10: { cText: '#000000', noText: true },
11: { cText: '#3a2622', cFrame: '#ea6b5a', noText: true },
12: { cText: '#5b2a3a', cFrame: '#f9a8c0' },
13: { cText: '#2d2347', cFrame: '#c4b5fd' },
14: { cText: '#ffffff', cFrame: '#ec4899' },
15: { cText: '#333333', cFrame: '#fbbf24' },
16: { cText: '#ffffff', cFrame: '#7c3aed' },
17: { cText: '#ffffff', cFrame: '#111111' },
18: { cText: '#ffffff', cFrame: '#ea580c' },
19: { cText: '#ffffff', cFrame: '#3b82f6' }
};
function metaFor(n) {
return FRAME_META[n] || { cText: '#000000' };
}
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
{ id: 'contact', key: 'qrp.d.l.contact', bg: '#2563EB', g: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4M14.5 10h4M14.5 13.5h3"/>' },
{ id: 'person', key: 'qrp.d.l.person', bg: '#6366F1', g: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>' },
{ id: 'group', key: 'qrp.d.l.group', bg: '#0EA5E9', g: '<circle cx="9" cy="9" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M3 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M16 14.7c2.9 0 5 1.7 5 4.8"/>' },
{ id: 'doc', key: 'qrp.d.l.doc', bg: '#475569', g: '<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>' },
{ id: 'formghor', key: 'FormGhor', bg: '#121212', fillMode: true, g: '<path d="M6 3.5A1.5 1.5 0 0 1 7.5 2H14l5.5 5.5v13A1.5 1.5 0 0 1 18 22H7.5A1.5 1.5 0 0 1 6 20.5z"/><path d="M14 2v4.5a1 1 0 0 0 1 1h4.5z" fill="__BG__" opacity=".22"/><path d="M9 12.5h7M9 16h7M9 19.2h4.5" stroke="__BG__" stroke-width="1.8" stroke-linecap="round"/>' },
{ id: 'book', key: 'qrp.d.l.book', bg: '#F97316', g: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>' },
{ id: 'edu', key: 'qrp.d.l.edu', bg: '#9333EA', g: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>' },
{ id: 'card', key: 'qrp.d.l.card', bg: '#14B8A6', g: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>' },
{ id: 'wallet', key: 'qrp.d.l.wallet', bg: '#CA8A04', g: '<path d="M4 8a2 2 0 0 1 2-2h11v3"/><rect x="4" y="8" width="16" height="11" rx="2"/><path d="M16 13.5h4"/>' },
{ id: 'star', key: 'qrp.d.l.star', bg: '#EAB308', g: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z"/>' },
{ id: 'heart', key: 'qrp.d.l.heart', bg: '#EC4899', g: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>' },
{ id: 'globe', key: 'qrp.d.l.globe', bg: '#0891B2', g: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>' },
{ id: 'cart', key: 'qrp.d.l.cart', bg: '#EA580C', g: '<path d="M3 4h2.5l2.2 11h10l2-8H7"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>' },
{ id: 'home', key: 'qrp.d.l.home', bg: '#65A30D', g: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>' },
{ id: 'rainbow', key: 'qrp.d.l.rainbow', bg: '#FF5E62', rainbow: true, g: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="2.4"/>' },
{ id: 'scanme', key: 'qrp.d.l.scanme', bg: '#121212', textMode: true, g: '' }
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
function heartAt(x, y, s) {
function P(a, b) {
return n2(x + a * s) + ',' + n2(y + b * s);
}
return 'M' + P(.5, .95) + 'C' + P(.5, .95) + ' ' + P(.02, .64) + ' ' + P(.02, .32) + 'C' + P(.02, .14) + ' ' + P(.16, .03) + ' ' + P(.31, .03) + 'C' + P(.41, .03) + ' ' + P(.47, .09) + ' ' + P(.5, .17) + 'C' + P(.53, .09) + ' ' + P(.59, .03) + ' ' + P(.69, .03) + 'C' + P(.84, .03) + ' ' + P(.98, .14) + ' ' + P(.98, .32) + 'C' + P(.98, .64) + ' ' + P(.5, .95) + ' ' + P(.5, .95) + 'Z';
}
function starAt(cx, cy, ro, ri, k) {
var d = '';
for (var i = 0; i < k * 2; i++) {
var ang = -Math.PI / 2 + i * Math.PI / k;
var rad = i % 2 ? ri : ro;
d += (i ? 'L' : 'M') + n2(cx + rad * Math.cos(ang)) + ',' + n2(cy + rad * Math.sin(ang));
}
return d + 'Z';
}
function polyAt(cx, cy, r, k) {
var d = '';
for (var i = 0; i < k; i++) {
var ang = -Math.PI / 2 + i * 2 * Math.PI / k;
d += (i ? 'L' : 'M') + n2(cx + r * Math.cos(ang)) + ',' + n2(cy + r * Math.sin(ang));
}
return d + 'Z';
}
function chamfer(x, y, s, c) {
return 'M' + n2(x + c) + ',' + n2(y) + 'H' + n2(x + s - c) + 'L' + n2(x + s) + ',' + n2(y + c) + 'V' + n2(y + s - c) + 'L' + n2(x + s - c) + ',' + n2(y + s) + 'H' + n2(x + c) + 'L' + n2(x) + ',' + n2(y + s - c) + 'V' + n2(y + c) + 'Z';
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
} else if (style === 6) {
d += heartAt(x, y, 1);
} else if (style === 7) {
d += starAt(x + .5, y + .54, .6, .3, 5);
} else {
d += rr(x, y, 1, 1, [.5, 0, .5, 0]);
}
}
}
}
return d;
}
function ringPath(x, y, style) {
if (style === 7) {
return chamfer(x, y, 7, 1.6) + chamfer(x + 1, y + 1, 5, .9);
}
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
if (style === 7) {
return heartAt(x + .08, y + .02, 2.84);
}
if (style === 8) {
return 'M' + n2(x + .6) + ',' + n2(y) + 'H' + n2(x + 2.4) + 'V' + n2(y + .6) + 'H' + n2(x + 3) + 'V' + n2(y + 2.4) + 'H' + n2(x + 2.4) + 'V' + n2(y + 3) + 'H' + n2(x + .6) + 'V' + n2(y + 2.4) + 'H' + n2(x) + 'V' + n2(y + .6) + 'H' + n2(x + .6) + 'Z';
}
if (style === 9) {
return polyAt(cx, cy, 1.7, 6);
}
if (style === 10) {
return starAt(cx, cy, 1.95, 1.2, 4);
}
if (style === 11) {
return chamfer(x, y, 3, .8);
}
return rr(x, y, 3, 3, [0, 0, 0, 0]);
}
function logoDia(n) {
return Math.max(5, Math.round(n * .2));
}
function logoItem(id) {
for (var i = 0; i < LOGOS.length; i++) {
if (LOGOS[i].id === id) {
return LOGOS[i];
}
}
return null;
}
function isText(id) {
var it = logoItem(id);
return !!(it && it.textMode);
}
function rainbowDefs(id) {
return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff512f"/><stop offset=".35" stop-color="#f9d423"/><stop offset=".68" stop-color="#22c55e"/><stop offset="1" stop-color="#3b82f6"/></linearGradient></defs>';
}
function scanText(cx, cy, ld, color) {
return '<text x="' + n2(cx) + '" y="' + n2(cy - ld * .06) + '" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="' + n2(ld * .3) + '" fill="' + color + '" textLength="' + n2(ld * .74) + '" lengthAdjust="spacingAndGlyphs">SCAN</text><text x="' + n2(cx) + '" y="' + n2(cy + ld * .3) + '" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="' + n2(ld * .3) + '" fill="' + color + '" textLength="' + n2(ld * .4) + '" lengthAdjust="spacingAndGlyphs">ME</text>';
}
function logoOn() {
return D.logo === 'upload' ? !!D.upload : !!D.logo;
}
function glyph(g, color, size, cx, cy, item, plate) {
var s = size / 24;
var fillMode = item && item.fillMode;
var body = fillMode ? g.replace(/__BG__/g, plate) : g;
var style = fillMode ? 'fill="' + color + '" stroke="none"' : 'fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
return '<g transform="translate(' + n2(cx - 12 * s) + ' ' + n2(cy - 12 * s) + ') scale(' + n2(s * 1000) / 1000 + ')" ' + style + '>' + body + '</g>';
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
var it = LOGOS[i];
if (it.textMode) {
return '<rect x="' + n2(cx - ld / 2) + '" y="' + n2(cx - ld / 2) + '" width="' + ld + '" height="' + ld + '" rx="' + n2(ld * .2) + '" fill="' + d.lbg + '"/>' + scanText(cx, cx, ld, d.lfg);
}
if (it.rainbow) {
return rainbowDefs('qpgq') + '<circle cx="' + cx + '" cy="' + cx + '" r="' + n2(ld / 2) + '" fill="url(#qpgq)"/>' + glyph(it.g, d.lfg, ld * .62, cx, cx, it, d.lbg);
}
return '<circle cx="' + cx + '" cy="' + cx + '" r="' + n2(ld / 2) + '" fill="' + d.lbg + '"/>' + glyph(it.g, d.lfg, ld * .62, cx, cx, it, d.lbg);
}
}
return '';
}
function qrBody(m, d, useLogo) {
var n = m.length;
var cx = n / 2;
var ld = logoDia(n);
var square = d.logo === 'upload' || isText(d.logo);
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
function qrGroup(m, d, x, y, S, useLogo, qz) {
var q = qz === undefined ? 4 : qz;
var full = m.length + q * 2;
var k = S / full;
var out = '<g transform="translate(' + n2(x) + ' ' + n2(y) + ') scale(' + (Math.round(k * 100000) / 100000) + ')">';
out += '<rect width="' + full + '" height="' + full + '" fill="' + d.bg + '"/>';
out += '<g transform="translate(' + q + ' ' + q + ')">' + qrBody(m, d, useLogo) + '</g></g>';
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
function grayAttr(d) {
return 'fill="' + d.cFrame + '" fill-opacity=".62"';
}
function rngOf(seed) {
return function () {
seed = seed + 0x6D2B79F5 | 0;
var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
}
function seedOf(m) {
var s = 7;
for (var y = 0; y < m.length; y++) {
for (var x = 0; x < m.length; x++) {
if (m[y][x]) {
s = (s * 31 + y * 131 + x * 17 + 1) | 0;
}
}
}
return s;
}
function petals(cx, cy, r, count, color, op, rot) {
var out = '';
for (var i = 0; i < count; i++) {
out += '<ellipse cx="' + n2(cx) + '" cy="' + n2(cy - r * .62) + '" rx="' + n2(r * .22) + '" ry="' + n2(r * .62) + '" transform="rotate(' + n2(rot + i * 360 / count) + ' ' + n2(cx) + ' ' + n2(cy) + ')" fill="' + color + '" fill-opacity="' + op + '"/>';
}
return out;
}
function daisy(cx, cy, r, d, stem) {
return petals(cx, cy, r, 10, d.cFrame, .55, 0) + petals(cx, cy, r * .75, 8, d.cFrame, .9, 22) + '<circle cx="' + n2(cx) + '" cy="' + n2(cy) + '" r="' + n2(r * .16) + '" fill="' + stem + '"/>';
}
function tulip(cx, cy, s, rot, d, stem) {
var o = '<g transform="translate(' + n2(cx) + ' ' + n2(cy) + ') rotate(' + rot + ') scale(' + s + ')">';
o += '<path d="M0 0C-4 60-2 120 18 190" fill="none" stroke="' + stem + '" stroke-width="7" stroke-linecap="round"/>';
o += '<path d="M-34 -62C-40 -20-18 8 0 8C18 8 40 -20 34 -62C20 -46 14 -52 0 -70C-14 -52-20 -46-34 -62Z" fill="' + d.cFrame + '"/>';
o += '<path d="M-6 -66C-26 -40-22 -6 0 8C14 -10 14 -42-6 -66Z" fill="' + d.cFrame + '" fill-opacity=".38"/>';
o += '<path d="M0 8c-3 6-6 10-6 14 4 3 10 2 14-2z" fill="' + stem + '"/></g>';
return o;
}
function branch(cx, cy, len, rot, d, stem) {
var o = '<g transform="translate(' + n2(cx) + ' ' + n2(cy) + ') rotate(' + rot + ')">';
o += '<path d="M0 0C' + n2(len * .3) + ' -' + n2(len * .12) + ' ' + n2(len * .7) + ' -' + n2(len * .12) + ' ' + n2(len) + ' 0" fill="none" stroke="' + stem + '" stroke-width="5" stroke-linecap="round"/>';
for (var i = 1; i <= 4; i++) {
var x = len * i / 5;
var y = -len * .09 * Math.sin(Math.PI * i / 5);
o += '<ellipse cx="' + n2(x) + '" cy="' + n2(y - 14) + '" rx="8" ry="20" transform="rotate(-28 ' + n2(x) + ' ' + n2(y) + ')" fill="' + d.cFrame + '" fill-opacity=".5"/>';
o += '<ellipse cx="' + n2(x + 6) + '" cy="' + n2(y + 15) + '" rx="8" ry="19" transform="rotate(30 ' + n2(x) + ' ' + n2(y) + ')" fill="' + d.cFrame + '" fill-opacity=".5"/>';
}
return o + '</g>';
}
function heartMark(cx, cy, s, fill, op) {
return '<path transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')" d="M0 24C-34 4-44 -16-30 -28C-18 -38 -4 -32 0 -20C4 -32 18 -38 30 -28C44 -16 34 4 0 24Z" fill="' + fill + '" fill-opacity="' + op + '"/>';
}
function starMark(cx, cy, s, fill, op) {
return '<path transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')" d="M0 -30Q5 -5 30 0Q5 5 0 30Q-5 5 -30 0Q-5 -5 0 -30Z" fill="' + fill + '" fill-opacity="' + op + '"/>';
}
function extraFrame(m, d, useLogo) {
var f = d.frame;
var ft = d.ftext;
var cf = d.cFrame;
var gr = grayAttr(d);
var p = '';
var W = 700;
var H = 860;
var i;
if (f === 4) {
W = 640;
H = 906;
p += '<rect width="640" height="906" fill="' + d.cFbg + '"/>';
p += label(ft, 320, 80, 50, d.cText, 460);
p += '<g transform="translate(0 26)"><path d="M0 720L96 692L132 806L0 868Z" ' + gr + '/>';
p += '<path d="M104 706L196 692C262 676 336 660 412 654C470 649 522 650 546 672C562 688 552 708 526 712C494 718 456 720 428 726C402 731 386 748 360 762C328 780 284 794 246 782C226 776 214 768 204 756Z" fill="' + d.cFbg + '" stroke="' + cf + '" stroke-width="12" stroke-linejoin="round"/>';
p += '<path d="M322 722C354 712 394 708 432 714" fill="none" stroke="' + cf + '" stroke-width="12" stroke-linecap="round"/><path d="M262 752C290 744 318 736 342 726" fill="none" stroke="' + cf + '" stroke-width="10" stroke-linecap="round"/></g>';
p += '<rect x="96" y="124" width="448" height="446" rx="28" fill="' + d.bg + '" stroke="' + cf + '" stroke-width="18"/>';
p += qrGroup(m, d, 112, 142, 416, useLogo, 2);
p += '<rect x="50" y="578" width="540" height="24" rx="12" ' + gr + '/>';
p += '<path d="M104 606H536C536 666 478 706 416 706H224C162 706 104 666 104 606Z" fill="' + cf + '"/>';
} else if (f === 5) {
W = 700;
H = 800;
p += '<rect width="700" height="800" fill="' + d.cFbg + '"/>';
var sl = [[170, 112, 250, 62], [335, 102, 400, 52], [452, 72, 472, 62], [540, 118, 625, 58], [70, 285, 145, 228], [82, 306, 122, 276], [605, 280, 675, 238], [620, 304, 652, 286], [68, 425, 135, 378], [90, 446, 116, 428], [610, 430, 676, 384], [86, 566, 122, 538], [610, 576, 662, 544], [70, 646, 130, 614], [600, 670, 662, 628], [190, 732, 252, 688], [322, 752, 382, 716], [424, 732, 456, 720]];
for (i = 0; i < sl.length; i++) {
p += '<path d="M' + sl[i][0] + ' ' + sl[i][1] + 'L' + sl[i][2] + ' ' + sl[i][3] + '" stroke="' + cf + '" stroke-width="10" stroke-linecap="round" fill="none"/>';
}
p += '<rect x="120" y="96" width="460" height="610" rx="26" fill="' + cf + '"/>';
p += '<rect x="148" y="124" width="404" height="404" rx="6" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 152, 128, 396, useLogo, 2);
p += label(ft, 350, 640, 52, d.cText, 380);
} else if (f === 6) {
W = 700;
H = 900;
p += '<rect width="700" height="900" fill="' + d.cFbg + '"/>';
p += '<rect x="100" y="236" width="500" height="620" rx="24" fill="' + cf + '"/>';
p += '<rect x="124" y="262" width="452" height="474" rx="6" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 127, 282, 446, useLogo, 2);
p += label(ft, 350, 806, 52, d.cText, 400);
p += '<path d="M42 176H658L616 228L658 280H42L84 228Z" ' + gr + '/>';
var loop = '<path d="M350 212C312 130 232 94 202 130C176 162 206 224 284 246C318 255 340 240 350 224Z" fill="' + cf + '" stroke="' + d.cFbg + '" stroke-width="4"/><path d="M332 198C302 152 252 132 234 150C220 166 242 198 288 212C314 220 328 212 334 202Z" ' + gr + '/>';
p += '<g transform="translate(350 222) scale(1.4) translate(-350 -222)">' + loop + '<g transform="translate(700 0) scale(-1 1)">' + loop + '</g></g>';
p += '<rect x="312" y="160" width="76" height="96" rx="22" ' + gr + ' stroke="' + cf + '" stroke-width="10"/>';
} else if (f === 7) {
W = 800;
H = 700;
p += '<rect width="800" height="700" fill="' + d.cFbg + '"/>';
p += '<path d="M40 376H210V520H40L96 448Z" ' + gr + '/><path d="M760 376H590V520H760L704 448Z" ' + gr + '/>';
p += '<rect x="160" y="446" width="480" height="200" rx="38" fill="' + cf + '"/>';
p += '<rect x="196" y="100" width="408" height="420" rx="22" fill="' + cf + '"/>';
p += '<rect x="218" y="122" width="364" height="366" rx="6" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 221, 124, 358, useLogo, 2);
p += label(ft, 400, 592, 50, d.cText, 380);
} else if (f === 8) {
W = 700;
H = 840;
p += '<rect width="700" height="840" fill="' + d.cFbg + '"/>';
p += '<path d="M134 214L566 124Q606 116 610 156V214Z" ' + gr + '/>';
p += '<path d="M134 214H586A24 24 0 0 1 610 238V752A44 44 0 0 1 566 796H134Z" fill="' + cf + '"/>';
p += '<rect x="166" y="244" width="412" height="412" rx="4" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 172, 248, 400, useLogo, 2);
p += label(ft, 392, 744, 50, d.cText, 380);
var ys = [290, 410, 530, 650];
for (i = 0; i < ys.length; i++) {
p += '<rect x="84" y="' + ys[i] + '" width="104" height="36" rx="18" ' + gr + '/>';
}
} else if (f === 9) {
W = 700;
H = 900;
p += '<rect width="700" height="900" fill="' + d.cFbg + '"/>';
for (i = 0; i < 3; i++) {
var sx = 262 + i * 90;
p += '<path d="M' + sx + ' 62C' + (sx - 26) + ' 92 ' + (sx + 24) + ' 112 ' + sx + ' 142C' + (sx - 12) + ' 160 ' + (sx - 4) + ' 168 ' + sx + ' 176" fill="none" stroke="' + cf + '" stroke-width="16" stroke-linecap="round"/>';
}
p += '<path d="M520 330H548C628 330 656 384 656 436C656 488 626 540 548 540H520" fill="none" stroke="' + cf + '" stroke-width="34" stroke-linejoin="round"/>';
var mug = 'M190 250H520V560C520 620 482 650 424 650H286C228 650 190 620 190 560Z';
p += '<path d="' + mug + '" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 203, 262, 304, useLogo, 2);
p += '<path d="' + mug + '" fill="none" stroke="' + cf + '" stroke-width="20" stroke-linejoin="round"/>';
p += '<rect x="130" y="664" width="450" height="30" rx="15" fill="' + cf + '"/>';
p += '<path d="M168 694H542C542 740 494 770 442 770H268C216 770 168 740 168 694Z" fill="' + cf + '"/>';
p += label(ft, 355, 860, 48, d.cText, 420);
} else if (f === 10) {
W = 1000;
H = 1000;
p += '<rect width="1000" height="1000" fill="' + d.cFbg + '"/>';
var n = m.length;
var kk = 470 / n;
var S = (n + 4) * kk;
var gx = 500 - S / 2;
var gy = 455 - S / 2;
var ox = gx + 2 * kk;
var oy = gy + 2 * kk;
var rnd = rngOf(seedOf(m));
var dots = '';
var ci0 = -Math.ceil(ox / kk) - 1;
var ci1 = Math.ceil((1000 - ox) / kk) + 1;
var cj0 = -Math.ceil(oy / kk) - 1;
var cj1 = Math.ceil((1000 - oy) / kk) + 1;
for (var ci = ci0; ci <= ci1; ci++) {
for (var rj = cj0; rj <= cj1; rj++) {
var px = ox + (ci + .5) * kk;
var py = oy + (rj + .5) * kk;
if (px > gx - .5 * kk && px < gx + S + .5 * kk && py > gy - .5 * kk && py < gy + S + .5 * kk) {
continue;
}
var xn = (px - 500) / 430;
var yn = (545 - py) / 430;
var q3 = xn * xn + yn * yn - 1;
if (q3 * q3 * q3 - xn * xn * yn * yn * yn > -.012) {
continue;
}
if (rnd() < .55) {
dots += circle(px, py, kk * .46);
}
}
}
p += '<path fill="' + cf + '" d="' + dots + '"/>';
p += qrGroup(m, d, gx, gy, S, useLogo, 2);
} else if (f === 11) {
W = 1000;
H = 1000;
var stem = '#3a2622';
var nn = m.length;
var fk = 470 / nn;
var fS = (nn + 4) * fk;
p += '<rect width="1000" height="1000" fill="' + d.cFbg + '"/>';
p += qrGroup(m, d, 500 - fS / 2, 500 - fS / 2, fS, useLogo, 2);
p += branch(100, 120, 260, -8, d, stem) + branch(620, 90, 250, -12, d, stem);
p += tulip(870, 70, 1, 12, d, stem) + tulip(110, 250, .8, -14, d, stem) + tulip(880, 650, 1.35, 8, d, stem) + tulip(130, 930, .9, 70, d, stem);
p += daisy(90, 470, 46, d, stem) + daisy(500, 80, 40, d, stem) + daisy(900, 400, 44, d, stem) + daisy(330, 905, 52, d, stem) + daisy(770, 915, 42, d, stem);
p += branch(70, 700, 220, -70, d, stem) + branch(900, 520, 200, -105, d, stem) + branch(470, 860, 200, -8, d, stem);
} else if (f === 12) {
W = 700;
H = 900;
p += '<rect width="700" height="900" fill="' + d.cFbg + '"/>';
p += '<path d="M96 236L116 70L300 168Z" fill="' + cf + '" stroke="' + cf + '" stroke-width="26" stroke-linejoin="round"/>';
p += '<path d="M604 236L584 70L400 168Z" fill="' + cf + '" stroke="' + cf + '" stroke-width="26" stroke-linejoin="round"/>';
p += '<rect x="70" y="150" width="560" height="700" rx="72" fill="' + cf + '"/>';
p += '<path d="M142 196L150 116L240 164Z" fill="#ffffff" fill-opacity=".6"/><path d="M558 196L550 116L460 164Z" fill="#ffffff" fill-opacity=".6"/>';
p += '<rect x="104" y="214" width="492" height="492" rx="28" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 110, 220, 480, useLogo, 2);
p += '<path d="M322 738Q336 760 350 740Q364 760 378 738" fill="none" stroke="' + d.cText + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
p += label(ft, 350, 822, 50, d.cText, 400);
p += '<path d="M70 750L12 736M70 786L12 794M630 750L688 736M630 786L688 794" fill="none" stroke="' + cf + '" stroke-width="10" stroke-linecap="round"/>';
} else if (f === 13) {
W = 700;
H = 900;
p += '<rect width="700" height="900" fill="' + d.cFbg + '"/>';
p += '<ellipse cx="245" cy="120" rx="58" ry="132" transform="rotate(-8 245 120)" fill="' + cf + '"/><ellipse cx="455" cy="120" rx="58" ry="132" transform="rotate(8 455 120)" fill="' + cf + '"/>';
p += '<ellipse cx="245" cy="112" rx="28" ry="90" transform="rotate(-8 245 112)" fill="#ffffff" fill-opacity=".6"/><ellipse cx="455" cy="112" rx="28" ry="90" transform="rotate(8 455 112)" fill="#ffffff" fill-opacity=".6"/>';
p += '<rect x="70" y="200" width="560" height="670" rx="64" fill="' + cf + '"/>';
p += '<rect x="104" y="240" width="492" height="492" rx="28" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 110, 246, 480, useLogo, 2);
p += '<circle cx="132" cy="796" r="20" fill="#ffffff" fill-opacity=".45"/><circle cx="568" cy="796" r="20" fill="#ffffff" fill-opacity=".45"/>';
p += label(ft, 350, 812, 52, d.cText, 380);
} else if (f === 14) {
W = 720;
H = 860;
p += '<rect width="720" height="860" fill="' + d.cFbg + '"/>';
var scal = '';
var sx;
var sy;
for (sx = 0; sx < 14; sx++) {
scal += circle(60 + (sx + .5) * 600 / 14, 60, 21.4) + circle(60 + (sx + .5) * 600 / 14, 800, 21.4);
}
for (sy = 0; sy < 17; sy++) {
scal += circle(60, 60 + (sy + .5) * 740 / 17, 21.8) + circle(660, 60 + (sy + .5) * 740 / 17, 21.8);
}
p += '<path fill="' + cf + '" d="' + scal + '"/><rect x="60" y="60" width="600" height="740" fill="' + cf + '"/>';
p += '<rect x="86" y="86" width="548" height="688" rx="16" fill="none" stroke="#ffffff" stroke-opacity=".6" stroke-width="4" stroke-dasharray="10 12"/>';
p += '<rect x="110" y="110" width="500" height="500" rx="20" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 116, 116, 488, useLogo, 2);
p += label(ft, 360, 722, 54, d.cText, 440);
} else if (f === 15) {
W = 700;
H = 860;
p += '<rect width="700" height="860" fill="' + d.cFbg + '"/>';
p += '<rect x="80" y="90" width="540" height="720" rx="14" fill="#ffffff" stroke="#cfcfcf" stroke-width="8"/>';
p += '<rect x="116" y="126" width="468" height="468" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 120, 130, 460, useLogo, 2);
p += label(ft, 350, 702, 56, d.cText, 440);
p += heartMark(350, 748, .8, cf, 1);
p += '<rect x="246" y="50" width="208" height="76" fill="' + cf + '" fill-opacity=".85" transform="rotate(-4 350 88)"/>';
} else if (f === 16) {
W = 720;
H = 880;
p += '<rect width="720" height="880" fill="' + d.cFbg + '"/>';
p += '<rect x="40" y="40" width="640" height="800" rx="100" fill="#ffffff" stroke="' + cf + '" stroke-width="6" stroke-dasharray="16 12" stroke-linecap="round"/>';
p += '<rect x="88" y="88" width="544" height="704" rx="64" fill="' + cf + '"/>';
p += '<rect x="122" y="122" width="476" height="476" rx="26" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 128, 128, 464, useLogo, 2);
p += label(ft, 360, 714, 54, d.cText, 300);
p += heartMark(156, 696, .8, '#ffffff', .85) + heartMark(564, 696, .8, '#ffffff', .85);
p += starMark(662, 78, .9, cf, 1) + starMark(60, 804, .7, cf, 1);
} else if (f === 17) {
W = 700;
H = 900;
p += '<rect width="700" height="900" fill="' + d.cFbg + '"/>';
p += '<path d="M236 256C236 90 464 90 464 256" fill="none" stroke="' + cf + '" stroke-width="22" stroke-linecap="round"/>';
p += '<path d="M110 230H590L624 840Q625 860 604 860H96Q75 860 76 840Z" fill="' + cf + '"/>';
p += '<rect x="110" y="230" width="480" height="22" fill="#000000" fill-opacity=".16"/>';
p += '<circle cx="236" cy="258" r="11" fill="' + d.cFbg + '"/><circle cx="464" cy="258" r="11" fill="' + d.cFbg + '"/>';
p += '<rect x="140" y="286" width="420" height="420" rx="16" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 144, 290, 412, useLogo, 2);
p += label(ft, 350, 796, 54, d.cText, 380);
} else if (f === 18) {
W = 640;
H = 880;
p += '<rect width="640" height="880" fill="' + d.cFbg + '"/>';
p += '<path d="M70 60H570Q590 60 590 80V500A34 34 0 0 0 590 568V800Q590 820 570 820H70Q50 820 50 800V568A34 34 0 0 0 50 500V80Q50 60 70 60Z" fill="' + cf + '"/>';
p += '<path d="M86 534H554" fill="none" stroke="' + d.cFbg + '" stroke-width="5" stroke-dasharray="14 12"/>';
p += '<rect x="120" y="84" width="400" height="400" rx="14" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 124, 88, 392, useLogo, 2);
p += label(ft, 320, 698, 56, d.cText, 440);
p += starMark(96, 604, .5, '#ffffff', .8) + starMark(544, 604, .5, '#ffffff', .8) + starMark(96, 770, .5, '#ffffff', .8) + starMark(544, 770, .5, '#ffffff', .8);
} else if (f === 19) {
W = 700;
H = 940;
p += '<rect width="700" height="940" fill="' + d.cFbg + '"/>';
var rb = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa'];
for (i = 0; i < rb.length; i++) {
var rr = 250 - i * 22;
p += '<path d="M' + (350 - rr) + ' 310A' + rr + ' ' + rr + ' 0 0 1 ' + (350 + rr) + ' 310" fill="none" stroke="' + rb[i] + '" stroke-width="22"/>';
}
var cl = [[96, 316], [604, 316]];
var ci;
for (ci = 0; ci < 2; ci++) {
var cx0 = cl[ci][0];
var cy0 = cl[ci][1];
var parts = [[cx0 - 44, cy0, 34], [cx0 + 4, cy0 - 20, 44], [cx0 + 52, cy0, 34]];
var pi;
for (pi = 0; pi < parts.length; pi++) {
p += '<circle cx="' + parts[pi][0] + '" cy="' + parts[pi][1] + '" r="' + parts[pi][2] + '" fill="#ffffff" stroke="' + cf + '" stroke-width="8"/>';
}
for (pi = 0; pi < parts.length; pi++) {
p += '<circle cx="' + parts[pi][0] + '" cy="' + parts[pi][1] + '" r="' + (parts[pi][2] - 4) + '" fill="#ffffff"/>';
}
}
p += starMark(86, 104, .8, cf, .7) + starMark(620, 140, .6, cf, .7);
p += '<rect x="70" y="300" width="560" height="620" rx="48" fill="' + cf + '"/>';
p += '<rect x="130" y="336" width="440" height="440" rx="22" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 134, 340, 432, useLogo, 2);
p += label(ft, 350, 858, 52, d.cText, 400);
}
return { W: W, H: H, p: p };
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
H = 900;
p += '<rect width="720" height="900" fill="' + d.cFbg + '"/>';
p += '<rect x="120" y="36" width="480" height="580" rx="16" fill="' + d.bg + '" stroke="' + d.cFrame + '" stroke-width="14"/>';
p += qrGroup(m, d, 134, 50, 452, useLogo, 2);
p += '<rect x="60" y="496" width="600" height="360" rx="28" fill="' + d.cFbg + '" stroke="' + d.cFrame + '" stroke-width="14"/>';
p += '<path d="M62 522L360 722L658 522" fill="none" stroke="' + d.cFrame + '" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>';
p += '<path d="M60 498L118 434V498Z" fill="' + d.cFrame + '"/><path d="M660 498L602 434V498Z" fill="' + d.cFrame + '"/>';
p += label(ft, 360, 808, 54, d.cText, 440);
} else if (d.frame === 2) {
W = 640;
H = 740;
p += '<rect width="640" height="740" fill="' + d.cFbg + '"/>';
p += '<rect x="40" y="40" width="560" height="660" rx="30" fill="' + d.cFrame + '"/>';
p += '<rect x="58" y="58" width="524" height="524" rx="16" fill="' + d.bg + '"/>';
p += qrGroup(m, d, 63, 63, 514, useLogo, 2);
p += label(ft, 320, 652, 52, d.cText, 460);
} else if (d.frame === 3) {
W = 640;
H = 780;
p += '<rect width="640" height="780" fill="' + d.cFbg + '"/>';
p += '<rect x="110" y="40" width="420" height="100" rx="50" fill="' + d.cFrame + '"/>';
p += '<path d="M290 136L320 178L350 136Z" fill="' + d.cFrame + '"/>';
p += label(ft, 320, 108, 50, d.cText, 360);
p += '<rect x="40" y="188" width="560" height="552" rx="34" fill="' + d.bg + '" stroke="' + d.cFrame + '" stroke-width="16"/>';
p += qrGroup(m, d, 56, 196, 528, useLogo, 2);
} else {
var ex = extraFrame(m, d, useLogo);
W = ex.W;
H = ex.H;
p = ex.p;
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
d.cText = metaFor(i).cText;
if (metaFor(i).cFrame) {
d.cFrame = metaFor(i).cFrame;
}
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
if (item.textMode) {
return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="5" fill="' + item.bg + '"/>' + scanText(12, 12, 22, '#ffffff') + '</svg>';
}
if (item.rainbow) {
return '<svg viewBox="0 0 24 24" aria-hidden="true">' + rainbowDefs('qpgt') + '<circle cx="12" cy="12" r="12" fill="url(#qpgt)"/>' + glyph(item.g, '#ffffff', 14, 12, 12, item, item.bg) + '</svg>';
}
return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="' + item.bg + '"/>' + glyph(item.g, '#ffffff', 14, 12, 12, item, item.bg) + '</svg>';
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
D.cText = metaFor(n).cText;
D.cFrame = metaFor(n).cFrame || '#000000';
paintColors();
afterFrame();
}
for (i = 1; i <= FRAME_COUNT; i++) {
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
var noText = !!metaFor(D.frame).noText;
$('qp-ftext').closest('.qp-field').hidden = noText;
colorNodes.cText.wrap.hidden = noText;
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
for (i = 0; i < OUTER_COUNT; i++) {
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
var cur = logoItem(D.logo);
colorNodes.lfg.wrap.hidden = D.logo === 'upload';
colorNodes.lbg.wrap.hidden = !!(cur && cur.rainbow);
if (D.logo === 'upload') {
colorNodes.lbg.wrap.firstChild.setAttribute('data-i18n', 'qrp.d.ubg');
} else {
colorNodes.lbg.wrap.firstChild.setAttribute('data-i18n', 'qrp.d.lbg');
}
colorNodes.lbg.wrap.firstChild.textContent = G.t(D.logo === 'upload' ? 'qrp.d.ubg' : 'qrp.d.lbg');
changed();
}
function layoutLogos() {
logosEl.style.gridTemplateColumns = 'repeat(' + Math.ceil(logosEl.children.length / 2) + ', 64px)';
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
layoutLogos();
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
logosEl.insertBefore(t, noLogo.nextSibling);
logosEl.scrollLeft = 0;
layoutLogos();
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
