(function () {
var G = window.G = window.G || {};
var BORDER = 4;
var MAX_BARCODE = 80;
var CODE128 = ['212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213', '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132', '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211', '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313', '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331', '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111', '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214', '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111', '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141', '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141', '114131', '311141', '411131', '211412', '211214', '211232', '2331112'];
var FONT = 'system-ui, -apple-system, "Segoe UI", "Noto Sans Bengali", "Kalpurush", "Nirmala UI", Roboto, sans-serif';
var state = { type: 'text', payload: '', matrix: null, barcode: '', group: null, design: null, fmt: 'png', size: 1200, custom: false };
var DEFAULT_SIZE = 1200;
var MIN_SIZE = 100;
var MAX_SIZE = 4096;
var MAX_AREA = 16777216;
var DEFAULT_LINK = 'https://saiful-987-yu.github.io/formghor/qr/index.html';
var scan = { stream: null, track: null, timer: 0, hint: 0, busy: false, lib: false, facing: 'environment', torch: false };
var statusKey = '';
var toastTimer = 0;
function $(id) {
return document.getElementById(id);
}
function val(id) {
var node = $(id);
return node ? node.value.trim() : '';
}
function toast(message) {
var node = $('qp-toast');
if (!node) {
node = document.createElement('div');
node.id = 'qp-toast';
node.className = 'g-toast';
node.setAttribute('role', 'status');
node.setAttribute('aria-live', 'polite');
document.body.appendChild(node);
}
node.textContent = message;
node.classList.add('g-toast--show');
window.clearTimeout(toastTimer);
toastTimer = window.setTimeout(function () {
node.classList.remove('g-toast--show');
}, 2400);
}
G.qrToast = toast;
G.qrSave = save;
G.qrFile = fileName;
function escWifi(s) {
return s.replace(/([\\;,:"])/g, '\\$1');
}
function escCard(s) {
return s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([;,])/g, '\\$1');
}
function digits(s) {
return s.replace(/[^0-9]/g, '');
}
function waNumber(raw) {
var d = raw.replace(/[\u09E6-\u09EF]/g, function (ch) {
return String(ch.charCodeAt(0) - 0x09E6);
}).replace(/[^0-9]/g, '');
if (d.indexOf('00') === 0) {
d = d.slice(2);
} else if (d.charAt(0) === '0') {
d = '880' + d.slice(1);
} else if (/^1[3-9][0-9]{8}$/.test(d)) {
d = '880' + d;
} else if (/^881[3-9][0-9]{8}$/.test(d)) {
d = '880' + d.slice(2);
}
if (d.indexOf('880') === 0) {
d = '880' + d.slice(3).replace(/^0/, '');
return /^8801[3-9][0-9]{8}$/.test(d) ? d : '';
}
return d.length >= 8 && d.length <= 15 ? d : '';
}
function buildPayload(type, prefix) {
var base = prefix || 'qp-';
function v(key) {
return val(base + key);
}
function el(key) {
return $(base + key);
}
if (type === 'text') {
return v('text');
}
if (type === 'url') {
var link = v('url');
if (!link) {
return '';
}
return /^[a-z][a-z0-9+.-]*:/i.test(link) ? link : 'https://' + link;
}
if (type === 'sms') {
var smsNum = v('smsnum').replace(/[\s-]/g, '');
if (!/^\+?[0-9]{3,}$/.test(smsNum)) {
return '';
}
var smsMsg = v('smsmsg');
return 'sms:' + smsNum + (smsMsg ? '?body=' + encodeURIComponent(smsMsg) : '');
}
if (type === 'msn') {
var raw = v('msn').replace(/^@/, '');
var found = raw.match(/(?:m\.me|messenger\.com\/t|facebook\.com|fb\.com)\/(.+)$/i);
var id = (found ? found[1] : raw).replace(/^profile\.php\?id=/i, '').split(/[?#&\/]/)[0];
return /^[A-Za-z0-9._-]{2,}$/.test(id) ? 'https://m.me/' + id : '';
}
if (type === 'wifi') {
var ssid = v('ssid');
if (!ssid) {
return '';
}
var sec = el('sec').value;
var out = 'WIFI:T:' + (sec === 'nopass' ? 'nopass' : sec) + ';S:' + escWifi(ssid) + ';';
if (sec !== 'nopass' && v('pass')) {
out += 'P:' + escWifi(v('pass')) + ';';
}
if (el('hidden').checked) {
out += 'H:true;';
}
return out + ';';
}
if (type === 'contact') {
var name = v('cname');
var tel = v('cphone').replace(/[\s-]/g, '');
if (!name && !tel) {
return '';
}
var lines = ['BEGIN:VCARD', 'VERSION:3.0', 'N:;' + escCard(name) + ';;;', 'FN:' + escCard(name)];
if (v('corg')) {
lines.push('ORG:' + escCard(v('corg')));
}
if (tel) {
lines.push('TEL;TYPE=CELL:' + escCard(tel));
}
if (v('cemail')) {
lines.push('EMAIL:' + escCard(v('cemail')));
}
if (v('curl')) {
lines.push('URL:' + escCard(v('curl')));
}
lines.push('END:VCARD');
return lines.join('\r\n');
}
if (type === 'phone') {
var phone = v('phone').replace(/[\s-]/g, '');
return /^\+?[0-9]{3,}$/.test(phone) ? 'tel:' + phone : '';
}
if (type === 'email') {
var mail = v('email');
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
return '';
}
var query = [];
if (v('esub')) {
query.push('subject=' + encodeURIComponent(v('esub')));
}
if (v('ebody')) {
query.push('body=' + encodeURIComponent(v('ebody')));
}
return 'mailto:' + mail + (query.length ? '?' + query.join('&') : '');
}
if (type === 'wa') {
var num = waNumber(v('wanum'));
if (!num) {
return '';
}
var msg = v('wamsg');
return 'https://wa.me/' + num + (msg ? '?text=' + encodeURIComponent(msg) : '');
}
return '';
}
function runs(m) {
var out = [];
var n = m.length;
for (var y = 0; y < n; y++) {
var x = 0;
while (x < n) {
if (m[y][x]) {
var start = x;
while (x < n && m[y][x]) {
x++;
}
out.push([start, y, x - start]);
} else {
x++;
}
}
}
return out;
}
function svgOf(m) {
var full = m.length + BORDER * 2;
var d = '';
var list = runs(m);
for (var i = 0; i < list.length; i++) {
d += 'M' + (list[i][0] + BORDER) + ',' + (list[i][1] + BORDER) + 'h' + list[i][2] + 'v1h-' + list[i][2] + 'z';
}
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + full + ' ' + full + '" shape-rendering="crispEdges" role="img"><rect width="' + full + '" height="' + full + '" fill="#ffffff"/><path fill="#000000" d="' + d + '"/></svg>';
}
function code128(text) {
var codes = [];
var allDigits = /^[0-9]+$/.test(text) && text.length >= 4 && text.length % 2 === 0;
var i;
if (allDigits) {
codes.push(105);
for (i = 0; i < text.length; i += 2) {
codes.push(parseInt(text.substr(i, 2), 10));
}
} else {
codes.push(104);
for (i = 0; i < text.length; i++) {
var c = text.charCodeAt(i);
if (c < 32 || c > 126) {
return null;
}
codes.push(c - 32);
}
}
var sum = codes[0];
for (i = 1; i < codes.length; i++) {
sum += codes[i] * i;
}
codes.push(sum % 103);
codes.push(106);
var bits = '';
for (i = 0; i < codes.length; i++) {
var pattern = CODE128[codes[i]];
for (var k = 0; k < pattern.length; k++) {
var w = parseInt(pattern.charAt(k), 10);
var ch = k % 2 === 0 ? '1' : '0';
for (var r = 0; r < w; r++) {
bits += ch;
}
}
}
return bits;
}
var lastFile = { name: '', n: 1 };
function stamp() {
var d = new Date();
function two(n) {
return ('0' + n).slice(-2);
}
return d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + '-' + two(d.getHours()) + two(d.getMinutes()) + two(d.getSeconds());
}
function fileName(base, ext) {
var name = base + '-' + stamp() + '.' + ext;
if (name === lastFile.name) {
lastFile.n++;
name = base + '-' + stamp() + '-' + lastFile.n + '.' + ext;
} else {
lastFile.name = name;
lastFile.n = 1;
}
return name;
}
function save(blob, name) {
var url = URL.createObjectURL(blob);
var a = document.createElement('a');
a.href = url;
a.download = name;
document.body.appendChild(a);
a.click();
a.remove();
window.setTimeout(function () {
URL.revokeObjectURL(url);
}, 4000);
}
function qrCanvas(m, width) {
var full = m.length + BORDER * 2;
var scale = width / full;
var canvas = document.createElement('canvas');
canvas.width = width;
canvas.height = width;
function at(v) {
return Math.round(v * scale);
}
var ctx = canvas.getContext('2d');
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#000000';
var list = runs(m);
for (var i = 0; i < list.length; i++) {
var x = list[i][0] + BORDER;
var y = list[i][1] + BORDER;
ctx.fillRect(at(x), at(y), at(x + list[i][2]) - at(x), at(y + 1) - at(y));
}
return canvas;
}
function saveCanvas(canvas, base, ext) {
canvas.toBlob(function (blob) {
if (blob) {
save(blob, fileName(base, ext));
} else {
toast(G.t('qrp.dlFail'));
}
}, ext === 'jpg' ? 'image/jpeg' : 'image/png', 0.95);
}
function pngDownload(m, width) {
saveCanvas(qrCanvas(m, width), 'qr-code', 'png');
}
function num(v) {
return (Math.round(v * 100) / 100).toString();
}
function pdfDownload(m) {
var pageW = 595.28;
var pageH = 841.89;
var size = 420;
var full = m.length + BORDER * 2;
var cell = size / full;
var left = (pageW - size) / 2;
var top = (pageH - size) / 2 + 60;
var list = runs(m);
var body = 'q\n0 g\n';
for (var i = 0; i < list.length; i++) {
var x = left + (list[i][0] + BORDER) * cell;
var y = top + size - (list[i][1] + BORDER + 1) * cell;
body += num(x) + ' ' + num(y) + ' ' + num(list[i][2] * cell) + ' ' + num(cell) + ' re\n';
}
body += 'f\nQ\n';
var objs = [
'<< /Type /Catalog /Pages 2 0 R >>',
'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pageW + ' ' + pageH + '] /Contents 4 0 R /Resources << >> >>',
'<< /Length ' + body.length + ' >>\nstream\n' + body + 'endstream'
];
var pdf = '%PDF-1.4\n';
var offsets = [];
for (var j = 0; j < objs.length; j++) {
offsets.push(pdf.length);
pdf += (j + 1) + ' 0 obj\n' + objs[j] + '\nendobj\n';
}
var xref = pdf.length;
pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
for (var k = 0; k < offsets.length; k++) {
pdf += ('0000000000' + offsets[k]).slice(-10) + ' 00000 n \n';
}
pdf += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
save(new Blob([pdf], { type: 'application/pdf' }), fileName('qr-code', 'pdf'));
}
function barcodeCanvas(text, bits, width) {
var quiet = 10;
var total = bits.length + quiet * 2;
var scale = Math.max(2, Math.min(6, Math.floor(1400 / total)));
var barH = 200;
var canvas = document.createElement('canvas');
var k = width / (total * scale);
var step = width / total;
canvas.width = width;
canvas.height = Math.round((barH + 90) * k);
var ctx = canvas.getContext('2d');
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#000000';
var x = 0;
while (x < bits.length) {
if (bits.charAt(x) === '1') {
var start = x;
while (x < bits.length && bits.charAt(x) === '1') {
x++;
}
var left = Math.round((quiet + start) * step);
ctx.fillRect(left, Math.round(20 * k), Math.round((quiet + x) * step) - left, Math.round(barH * k));
} else {
x++;
}
}
var font = 32 * k;
ctx.textAlign = 'center';
ctx.textBaseline = 'top';
ctx.font = 'bold ' + font + 'px monospace';
while (ctx.measureText(text).width > canvas.width - 40 * k && font > 10 * k) {
font -= 2 * k;
ctx.font = 'bold ' + font + 'px monospace';
}
ctx.fillText(text, canvas.width / 2, (barH + 36) * k);
return canvas;
}
function barcodeDownload(text, bits, width) {
saveCanvas(barcodeCanvas(text, bits, width), 'barcode', 'png');
}
function xmlEsc(s) {
return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function pathOf(m) {
var d = '';
var list = runs(m);
for (var i = 0; i < list.length; i++) {
d += 'M' + (list[i][0] + BORDER) + ',' + (list[i][1] + BORDER) + 'h' + list[i][2] + 'v1h-' + list[i][2] + 'z';
}
return d;
}
function barcodeSvg(text, bits) {
var total = bits.length + 20;
var fs = Math.min(9, (total - 10) / (0.62 * text.length));
var d = '';
var x = 0;
while (x < bits.length) {
if (bits.charAt(x) === '1') {
var start = x;
while (x < bits.length && bits.charAt(x) === '1') {
x++;
}
d += 'M' + (10 + start) + ',4h' + (x - start) + 'v60h-' + (x - start) + 'z';
} else {
x++;
}
}
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' 84" shape-rendering="crispEdges" role="img"><rect width="' + total + '" height="84" fill="#ffffff"/><path fill="#000000" d="' + d + '"/><text x="' + total / 2 + '" y="78" text-anchor="middle" font-family="monospace" font-size="' + fs.toFixed(2) + '" font-weight="bold" fill="#000000">' + xmlEsc(text) + '</text></svg>';
}
function pdfFile(objs) {
var parts = [];
var size = 0;
var offsets = [];
function push(p) {
parts.push(p);
size += p.length;
}
push('%PDF-1.4\n');
for (var i = 0; i < objs.length; i++) {
offsets.push(size);
push((i + 1) + ' 0 obj\n');
for (var k = 0; k < objs[i].length; k++) {
push(objs[i][k]);
}
push('\nendobj\n');
}
var xref = size;
var tail = 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
for (var j = 0; j < offsets.length; j++) {
tail += ('0000000000' + offsets[j]).slice(-10) + ' 00000 n \n';
}
tail += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
push(tail);
return new Blob(parts, { type: 'application/pdf' });
}
function pdfEsc(s) {
return s.replace(/([\\()])/g, '\\$1');
}
function barcodePdf(text, bits) {
var pageW = 595.28;
var pageH = 841.89;
var quiet = 10;
var total = bits.length + quiet * 2;
var width = 480;
var unit = width / total;
var barH = 150;
var left = (pageW - width) / 2;
var top = pageH / 2 + 60;
var body = 'q\n0 g\n';
var x = 0;
while (x < bits.length) {
if (bits.charAt(x) === '1') {
var start = x;
while (x < bits.length && bits.charAt(x) === '1') {
x++;
}
body += num(left + (quiet + start) * unit) + ' ' + num(top - barH) + ' ' + num((x - start) * unit) + ' ' + num(barH) + ' re\n';
} else {
x++;
}
}
body += 'f\nQ\n';
var fs = Math.min(16, width / (0.6 * text.length));
var tx = left + (width - text.length * 0.6 * fs) / 2;
body += 'BT\n/F1 ' + num(fs) + ' Tf\n' + num(tx) + ' ' + num(top - barH - fs - 10) + ' Td\n(' + pdfEsc(text) + ') Tj\nET\n';
var objs = [
['<< /Type /Catalog /Pages 2 0 R >>'],
['<< /Type /Pages /Kids [3 0 R] /Count 1 >>'],
['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pageW + ' ' + pageH + '] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>'],
['<< /Length ' + body.length + ' >>\nstream\n' + body + 'endstream'],
['<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>']
];
save(pdfFile(objs), fileName('barcode', 'pdf'));
}
function groupLayout(items) {
var n = items.length;
var s = n === 1 ? 640 : 440;
var pad = 40;
var gap = 40;
var W = 1000;
var hasName = false;
for (var i = 0; i < n; i++) {
if (items[i].name) {
hasName = true;
}
}
var cap = hasName ? 64 : 0;
var rows = n <= 2 ? 1 : 2;
var cells = [];
var idx = 0;
for (var r = 0; r < rows; r++) {
var count = n <= 2 ? n : (r === 0 ? 2 : n - 2);
var rowW = count * s + (count - 1) * gap;
for (var c = 0; c < count; c++) {
cells.push({ x: (W - rowW) / 2 + c * (s + gap), y: pad + r * (s + cap + gap), s: s, item: items[idx] });
idx++;
}
}
return { W: W, H: pad * 2 + rows * (s + cap) + (rows - 1) * gap, cells: cells };
}
function groupSvg(items) {
var L = groupLayout(items);
var out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + L.W + ' ' + L.H + '" role="img"><rect width="' + L.W + '" height="' + L.H + '" fill="#ffffff"/>';
for (var i = 0; i < L.cells.length; i++) {
var cell = L.cells[i];
var m = cell.item.matrix;
var k = cell.s / (m.length + BORDER * 2);
out += '<g transform="translate(' + cell.x + ' ' + cell.y + ') scale(' + k.toFixed(5) + ')" shape-rendering="crispEdges"><path fill="#000000" d="' + pathOf(m) + '"/></g>';
if (cell.item.name) {
var fit = cell.item.name.length * 0.6 * 32 > cell.s ? ' textLength="' + cell.s + '" lengthAdjust="spacingAndGlyphs"' : '';
out += '<text x="' + (cell.x + cell.s / 2) + '" y="' + (cell.y + cell.s + 44) + '" text-anchor="middle" font-family="' + FONT.replace(/"/g, '&quot;') + '" font-size="32" font-weight="700" fill="#000000"' + fit + '>' + xmlEsc(cell.item.name) + '</text>';
}
}
return out + '</svg>';
}
function groupCanvas(items, sc) {
var L = groupLayout(items);
var canvas = document.createElement('canvas');
canvas.width = Math.round(L.W * sc);
canvas.height = Math.round(L.H * sc);
var ctx = canvas.getContext('2d');
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#000000';
for (var i = 0; i < L.cells.length; i++) {
var cell = L.cells[i];
var m = cell.item.matrix;
var full = m.length + BORDER * 2;
var mod = Math.max(1, Math.floor(cell.s * sc / full));
var ox = Math.round(cell.x * sc + (cell.s * sc - mod * full) / 2);
var oy = Math.round(cell.y * sc);
var list = runs(m);
for (var r = 0; r < list.length; r++) {
ctx.fillRect(ox + (list[r][0] + BORDER) * mod, oy + (list[r][1] + BORDER) * mod, list[r][2] * mod, mod);
}
if (cell.item.name) {
var font = 32 * sc;
ctx.textAlign = 'center';
ctx.textBaseline = 'alphabetic';
ctx.font = 'bold ' + font + 'px ' + FONT;
while (ctx.measureText(cell.item.name).width > cell.s * sc && font > 8) {
font -= 2;
ctx.font = 'bold ' + font + 'px ' + FONT;
}
ctx.fillText(cell.item.name, (cell.x + cell.s / 2) * sc, (cell.y + cell.s + 44) * sc);
}
}
return canvas;
}
function groupPng(items) {
groupCanvas(items, 2).toBlob(function (blob) {
if (blob) {
save(blob, fileName('qr-group', 'png'));
}
}, 'image/png');
}
function pdfFromCanvas(canvas, base) {
canvas.toBlob(function (blob) {
if (!blob) {
return;
}
var reader = new FileReader();
reader.onload = function () {
var bytes = new Uint8Array(reader.result);
var pageW = 595.28;
var pageH = 841.89;
var w = pageW - 80;
var h = w * canvas.height / canvas.width;
if (h > pageH - 120) {
h = pageH - 120;
w = h * canvas.width / canvas.height;
}
var x = (pageW - w) / 2;
var y = pageH - 60 - h;
var body = 'q\n' + num(w) + ' 0 0 ' + num(h) + ' ' + num(x) + ' ' + num(y) + ' cm\n/Im0 Do\nQ\n';
var objs = [
['<< /Type /Catalog /Pages 2 0 R >>'],
['<< /Type /Pages /Kids [3 0 R] /Count 1 >>'],
['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pageW + ' ' + pageH + '] /Contents 4 0 R /Resources << /XObject << /Im0 5 0 R >> >> >>'],
['<< /Length ' + body.length + ' >>\nstream\n' + body + 'endstream'],
['<< /Type /XObject /Subtype /Image /Width ' + canvas.width + ' /Height ' + canvas.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bytes.length + ' >>\nstream\n', bytes, '\nendstream']
];
save(pdfFile(objs), fileName(base, 'pdf'));
};
reader.readAsArrayBuffer(blob);
}, 'image/jpeg', 0.95);
}
function groupPdf(items) {
pdfFromCanvas(groupCanvas(items, 3), 'qr-group');
}
function svgCanvas(res, outW, done, clear) {
var svg = res.svg.replace('<svg ', '<svg width="' + res.w + '" height="' + res.h + '" ');
var url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
var img = new Image();
img.onload = function () {
var canvas = document.createElement('canvas');
canvas.width = outW;
canvas.height = Math.round(outW * res.h / res.w);
var ctx = canvas.getContext('2d');
if (!clear) {
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, canvas.width, canvas.height);
}
ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
URL.revokeObjectURL(url);
done(canvas);
};
img.onerror = function () {
URL.revokeObjectURL(url);
toast(G.t('qrp.dlFail'));
};
img.src = url;
}
function designPng(res) {
svgCanvas(res, 1600, function (canvas) {
canvas.toBlob(function (blob) {
if (blob) {
save(blob, fileName('qr-code', 'png'));
}
}, 'image/png');
});
}
function designPdf(res) {
svgCanvas(res, 2000, function (canvas) {
pdfFromCanvas(canvas, 'qr-code');
});
}
function fieldsEmpty(type) {
var nodes = document.querySelectorAll('.qp-fields[data-type="' + type + '"] input:not([type="checkbox"]), .qp-fields[data-type="' + type + '"] textarea');
for (var i = 0; i < nodes.length; i++) {
if (nodes[i].value.trim()) {
return false;
}
}
return true;
}
function setNote(key) {
var note = $('qp-note');
note.textContent = key ? G.t(key) : '';
note.setAttribute('data-key', key || '');
}
function render() {
var type = state.type;
var preview = $('qp-preview');
var dpanel = $('qp-design');
if (dpanel) {
dpanel.hidden = type === 'group' || type === 'barcode';
}
state.design = null;
state.payload = '';
state.matrix = null;
state.barcode = '';
state.group = null;
function show(key) {
preview.classList.remove('is-design');
preview.innerHTML = '';
preview.setAttribute('data-empty', key);
preview.textContent = G.t(key);
preview.classList.remove('has-qr');
}
function draw(svg, designed) {
preview.classList.toggle('is-design', !!designed);
preview.removeAttribute('data-empty');
preview.innerHTML = svg;
preview.classList.add('has-qr');
}
setNote('');
if (type === 'group') {
var items = [];
var tooLong = false;
for (var i = 1; i <= 4; i++) {
var t = buildPayload($('qp-gt' + i).value, 'qp-g' + i + '-');
if (t) {
var gm = G.qr && G.qr.matrix ? G.qr.matrix(t) : null;
if (!gm) {
tooLong = true;
break;
}
items.push({ text: t, name: val('qp-n' + i), matrix: gm });
}
}
if (tooLong) {
show('qrp.long');
} else if (!items.length) {
show('qrp.empty');
} else {
state.group = items;
draw(groupSvg(items));
}
return;
}
if (type === 'barcode') {
var text = val('qp-barcode');
state.payload = text;
if (!text) {
show('qrp.empty');
} else {
var bits = text.length <= MAX_BARCODE ? code128(text) : null;
if (!bits) {
show('qrp.barOnly');
} else {
state.barcode = bits;
state.matrix = G.qr && G.qr.matrix ? G.qr.matrix(text) : null;
draw(barcodeSvg(text, bits));
}
}
return;
}
var payload = buildPayload(type) || (fieldsEmpty(type) ? DEFAULT_LINK : '');
state.payload = payload;
if (!payload) {
show('qrp.empty');
} else {
var m = G.qr && G.qr.matrix ? G.qr.matrix(payload) : null;
if (!m) {
show('qrp.long');
} else {
state.matrix = m;
var D = G.qrDesign;
var built = D && D.active() ? D.build(payload) : null;
if (built) {
state.design = built;
draw(built.svg, true);
} else {
draw(svgOf(m));
}
if (payload.length <= MAX_BARCODE) {
state.barcode = code128(payload) || '';
}
setNote(built && built.skipped ? 'qrp.d.logoLong' : (state.barcode ? '' : 'qrp.barNote'));
}
}
}
function mainOk() {
if (state.type === 'group') {
return !!state.group;
}
if (state.type === 'barcode') {
return !!state.barcode;
}
return !!state.matrix;
}
function altOk() {
if (state.type === 'group') {
return false;
}
if (state.type === 'barcode') {
return !!state.matrix;
}
return !!state.barcode;
}
function effFmt() {
if (state.type === 'group' && (state.fmt === 'alt' || state.fmt === 'tp')) {
return 'png';
}
if (state.type === 'barcode' && state.fmt === 'tp') {
return 'png';
}
return state.fmt;
}
function fmtName(f) {
if (f === 'alt') {
return state.type === 'barcode' ? 'QR' : 'Barcode';
}
if (f === 'tp') {
return 'T-PNG';
}
return f.toUpperCase();
}
function sizeBox() {
var f = effFmt();
var bar = state.type === 'barcode' ? f !== 'alt' : f === 'alt';
if (bar && state.barcode) {
var total = state.barcode.length + 20;
return { w: total * Math.max(2, Math.min(6, Math.floor(1400 / total))), h: 290, min: total };
}
if (state.type === 'group' && state.group) {
var layout = groupLayout(state.group);
var full = 0;
for (var i = 0; i < state.group.length; i++) {
full = Math.max(full, state.group[i].matrix.length + BORDER * 2);
}
return { w: layout.W, h: layout.H, min: Math.ceil(full * layout.W / layout.cells[0].s) };
}
if (f !== 'alt' && f !== 'tp' && state.design && state.type !== 'barcode') {
return { w: state.design.w, h: state.design.h, min: state.matrix ? state.matrix.length + BORDER * 2 : 1 };
}
return { w: 1, h: 1, min: state.matrix ? state.matrix.length + BORDER * 2 : 1 };
}
function outSize(size) {
var box = sizeBox();
var w = Math.max(size, box.min);
var h = Math.round(w * box.h / box.w);
if (w * h > MAX_AREA) {
w = Math.floor(Math.sqrt(MAX_AREA * box.w / box.h));
h = Math.floor(w * box.h / box.w);
}
return { w: w, h: h };
}
function refreshSize() {
var off = effFmt() === 'pdf';
var button = $('qp-dlsize');
button.textContent = off ? 'PDF' : state.size + 'px';
button.disabled = off;
if (off) {
$('qp-szmenu').hidden = true;
button.setAttribute('aria-expanded', 'false');
}
var items = $('qp-szmenu').querySelectorAll('.qp-szi');
for (var i = 0; i < items.length; i++) {
var raw = items[i].getAttribute('data-size');
var custom = raw === 'custom';
var on = custom ? state.custom : !state.custom && state.size === Number(raw);
var out = custom && !state.custom ? null : outSize(custom ? state.size : Number(raw));
items[i].setAttribute('aria-checked', on ? 'true' : 'false');
items[i].querySelector('small').textContent = out ? out.w + ' × ' + out.h : '';
}
}
function setSize(size, custom) {
state.size = size;
state.custom = custom;
refreshSize();
}
function resetSize() {
$('qp-szc').hidden = true;
$('qp-szerr').hidden = true;
$('qp-szin').value = '';
$('qp-szin').classList.remove('is-bad');
setSize(DEFAULT_SIZE, false);
}
function applyCustom() {
var input = $('qp-szin');
var text = input.value.trim().replace(/[\u09E6-\u09EF]/g, function (ch) {
return String(ch.charCodeAt(0) - 0x09E6);
});
var size = /^[0-9]+$/.test(text) ? Number(text) : 0;
var bad = size < MIN_SIZE || size > MAX_SIZE;
input.classList.toggle('is-bad', bad);
$('qp-szerr').hidden = !bad;
if (bad) {
return false;
}
setSize(size, true);
return true;
}
function refreshDl() {
var f = effFmt();
$('qp-dl-f').textContent = fmtName(f);
$('qp-dl').disabled = !(f === 'alt' ? altOk() : (f === 'tp' ? !!state.matrix : mainOk()));
$('qp-dli-alt').textContent = fmtName('alt');
var items = $('qp-dlmenu').children;
for (var i = 0; i < items.length; i++) {
var fmt = items[i].getAttribute('data-fmt');
items[i].setAttribute('aria-checked', fmt === f ? 'true' : 'false');
if (fmt === 'alt') {
items[i].hidden = state.type === 'group';
items[i].disabled = !altOk();
}
if (fmt === 'tp') {
items[i].hidden = state.type === 'group' || state.type === 'barcode';
items[i].disabled = !state.matrix;
}
}
refreshSize();
}
function update() {
render();
refreshDl();
}
function download() {
var f = effFmt();
var t = state.type;
var width = outSize(state.size).w;
if (f === 'tp') {
var tr = G.qrDesign ? G.qrDesign.transparent(state.payload) : null;
if (tr) {
svgCanvas(tr, width, function (canvas) {
saveCanvas(canvas, 'qr-transparent', 'png');
}, true);
}
return;
}
if (f === 'alt') {
if (t === 'barcode') {
if (state.matrix) {
pngDownload(state.matrix, width);
}
} else if (state.barcode) {
barcodeDownload(state.payload, state.barcode, width);
}
return;
}
if (t === 'group') {
if (!state.group) {
return;
}
if (f === 'pdf') {
groupPdf(state.group);
} else {
saveCanvas(groupCanvas(state.group, width / groupLayout(state.group).W), 'qr-group', f);
}
return;
}
if (t === 'barcode') {
if (!state.barcode) {
return;
}
if (f === 'pdf') {
barcodePdf(state.payload, state.barcode);
} else {
saveCanvas(barcodeCanvas(state.payload, state.barcode, width), 'barcode', f);
}
return;
}
if (state.design) {
if (f === 'pdf') {
designPdf(state.design);
} else {
svgCanvas(state.design, width, function (canvas) {
saveCanvas(canvas, 'qr-code', f);
});
}
return;
}
if (!state.matrix) {
return;
}
if (f === 'pdf') {
pdfDownload(state.matrix);
} else {
saveCanvas(qrCanvas(state.matrix, width), 'qr-code', f);
}
}
function setType(type) {
if (type !== state.type) {
resetSize();
}
state.type = type;
var inHead = document.querySelector('.qp-card--in .qp-card-h');
if (inHead) {
inHead.setAttribute('aria-expanded', 'true');
$('qp-form').hidden = false;
}
var chips = document.querySelectorAll('.qp-chip');
for (var i = 0; i < chips.length; i++) {
var on = chips[i].getAttribute('data-type') === type;
chips[i].classList.toggle('is-on', on);
chips[i].setAttribute('aria-pressed', on ? 'true' : 'false');
}
var groups = document.querySelectorAll('.qp-fields');
for (var j = 0; j < groups.length; j++) {
groups[j].hidden = groups[j].getAttribute('data-type') !== type;
}
update();
}
var ICON_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
var ICON_PASTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="12" height="16" rx="2"/><path d="M9 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M9.5 12h5M9.5 16h3"/></svg>';
function fire(node) {
node.dispatchEvent(new Event('input', { bubbles: true }));
}
function pasteInto(node) {
if (!navigator.clipboard || !navigator.clipboard.readText) {
toast(G.t('qrp.pasteFail'));
node.focus();
return;
}
navigator.clipboard.readText().then(function (text) {
text = text || '';
if (node.tagName !== 'TEXTAREA') {
text = text.replace(/\s*[\r\n]+\s*/g, ' ');
}
text = text.trim();
if (node.maxLength > 0) {
text = text.slice(0, node.maxLength);
}
if (!text) {
toast(G.t('qrp.pasteEmpty'));
return;
}
node.value = text;
fire(node);
node.focus();
}).catch(function () {
toast(G.t('qrp.pasteFail'));
node.focus();
});
}
function syncTool(node, btn) {
var mode = node.value === '' ? 'paste' : 'clear';
if (btn.getAttribute('data-act') !== mode) {
btn.setAttribute('data-act', mode);
btn.innerHTML = mode === 'paste' ? ICON_PASTE : ICON_X;
}
var label = G.t(mode === 'paste' ? 'qrp.paste' : 'qrp.clear');
btn.setAttribute('aria-label', label);
btn.title = label;
}
var GROUP_TYPES = ['text', 'url', 'phone', 'sms', 'wa', 'msn', 'email', 'wifi', 'contact'];
function buildGroupSlots() {
var box = $('qp-groupbox');
for (var i = 1; i <= 4; i++) {
var slot = document.createElement('div');
slot.className = 'qp-gitem';
var title = document.createElement('span');
title.className = 'qp-label';
title.setAttribute('data-i18n', 'qrp.g.' + i);
title.textContent = 'QR ' + i;
slot.appendChild(title);
var pick = document.createElement('label');
pick.className = 'qp-field';
var select = document.createElement('select');
select.id = 'qp-gt' + i;
select.setAttribute('data-i18n-label', 'qrp.g.type');
for (var k = 0; k < GROUP_TYPES.length; k++) {
var option = document.createElement('option');
option.value = GROUP_TYPES[k];
option.setAttribute('data-i18n', 'qrp.t.' + GROUP_TYPES[k]);
option.textContent = GROUP_TYPES[k];
select.appendChild(option);
}
pick.appendChild(select);
slot.appendChild(pick);
for (var m = 0; m < GROUP_TYPES.length; m++) {
var source = document.querySelector('.qp-fields[data-type="' + GROUP_TYPES[m] + '"]');
var part = source.cloneNode(true);
part.removeAttribute('data-type');
part.removeAttribute('hidden');
part.className = 'qp-gf';
part.setAttribute('data-gtype', GROUP_TYPES[m]);
part.hidden = GROUP_TYPES[m] !== 'text';
var withId = part.querySelectorAll('[id], [for]');
for (var n = 0; n < withId.length; n++) {
['id', 'for'].forEach(function (attr) {
var old = withId[n].getAttribute(attr);
if (old) {
withId[n].setAttribute(attr, old.replace(/^qp-/, 'qp-g' + i + '-'));
}
});
}
slot.appendChild(part);
}
var name = document.createElement('input');
name.id = 'qp-n' + i;
name.type = 'text';
name.maxLength = 24;
name.autocomplete = 'off';
name.setAttribute('data-ph', 'qrp.ph.gname');
slot.appendChild(name);
(function (slotNode, selectNode) {
selectNode.addEventListener('change', function () {
var parts = slotNode.querySelectorAll('.qp-gf');
for (var p = 0; p < parts.length; p++) {
parts[p].hidden = parts[p].getAttribute('data-gtype') !== selectNode.value;
}
});
})(slot, select);
box.appendChild(slot);
}
if (G.applyLang) {
G.applyLang();
}
}
function addTools() {
var nodes = document.querySelectorAll('#qp-form input[type="text"], #qp-form input[type="tel"], #qp-form input[type="email"], #qp-form input[type="url"], #qp-form textarea, #qp-ftext');
for (var i = 0; i < nodes.length; i++) {
(function (node) {
var wrap = document.createElement('div');
wrap.className = node.tagName === 'TEXTAREA' ? 'qp-in qp-in--area' : 'qp-in';
node.parentNode.insertBefore(wrap, node);
wrap.appendChild(node);
var btn = document.createElement('button');
btn.type = 'button';
btn.className = 'qp-act';
wrap.appendChild(btn);
syncTool(node, btn);
node.addEventListener('input', function () {
syncTool(node, btn);
});
btn.addEventListener('click', function () {
if (btn.getAttribute('data-act') === 'clear') {
node.value = '';
fire(node);
node.focus();
} else {
pasteInto(node);
}
});
})(nodes[i]);
}
}
function refreshTools() {
var btns = document.querySelectorAll('.qp-act');
for (var i = 0; i < btns.length; i++) {
var node = btns[i].parentNode.querySelector('input, textarea');
if (node) {
syncTool(node, btns[i]);
}
}
}
function applyPlaceholders() {
var nodes = document.querySelectorAll('[data-ph]');
for (var i = 0; i < nodes.length; i++) {
nodes[i].setAttribute('placeholder', G.t(nodes[i].getAttribute('data-ph')));
}
}
function loadLib(done) {
if (window.jsQR) {
done(true);
return;
}
var s = document.createElement('script');
s.src = 'jsqr.js';
s.onload = function () {
done(!!window.jsQR);
};
s.onerror = function () {
done(false);
};
document.head.appendChild(s);
}
function setStatus(key) {
statusKey = key || '';
$('qp-scan-status').textContent = key ? G.t(key) : '';
}
function stopCamera() {
window.clearTimeout(scan.timer);
window.clearTimeout(scan.hint);
scan.timer = 0;
scan.hint = 0;
if (scan.stream) {
var tracks = scan.stream.getTracks();
for (var i = 0; i < tracks.length; i++) {
tracks[i].stop();
}
scan.stream = null;
}
scan.track = null;
scan.torch = false;
var video = $('qp-video');
video.pause();
video.srcObject = null;
$('qp-cam').hidden = true;
$('qp-cam').classList.remove('is-busy');
$('qp-torch').hidden = true;
$('qp-flip').hidden = true;
$('qp-torch').setAttribute('aria-pressed', 'false');
$('qp-start').hidden = false;
$('qp-stop').hidden = true;
}
function showResult(text) {
if (G.qrScan) {
G.qrScan.show(text, false);
}
}
function tick() {
var video = $('qp-video');
if (!scan.stream) {
return;
}
if (video.readyState >= 2 && video.videoWidth) {
var ratio = Math.min(1, 640 / video.videoWidth);
var w = Math.round(video.videoWidth * ratio);
var h = Math.round(video.videoHeight * ratio);
var canvas = $('qp-canvas');
canvas.width = w;
canvas.height = h;
var ctx = canvas.getContext('2d', { willReadFrequently: true });
ctx.drawImage(video, 0, 0, w, h);
var found = null;
try {
found = window.jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'attemptBoth' });
} catch (e) {
found = null;
}
if (found && found.data) {
stopCamera();
setStatus('qrp.found');
showResult(found.data);
return;
}
}
scan.timer = window.setTimeout(tick, 150);
}
function startCamera() {
if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
setStatus('qrp.noCam');
return;
}
if (scan.busy) {
return;
}
scan.busy = true;
$('qp-result').hidden = true;
if (G.qrScan) {
G.qrScan.prime();
}
setStatus('qrp.starting');
loadLib(function (ok) {
if (!ok) {
scan.busy = false;
$('qp-cam').classList.remove('is-busy');
setStatus('qrp.libFail');
return;
}
navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: scan.facing } }, audio: false }).then(function (stream) {
scan.busy = false;
scan.stream = stream;
$('qp-cam').classList.remove('is-busy');
var video = $('qp-video');
video.srcObject = stream;
video.setAttribute('playsinline', 'true');
video.muted = true;
var played = video.play();
if (played && played.catch) {
played.catch(function () {});
}
scan.track = stream.getVideoTracks()[0] || null;
var caps = scan.track && scan.track.getCapabilities ? scan.track.getCapabilities() : {};
$('qp-torch').hidden = !(caps && caps.torch);
navigator.mediaDevices.enumerateDevices().then(function (list) {
var count = 0;
for (var i = 0; i < list.length; i++) {
if (list[i].kind === 'videoinput') {
count++;
}
}
$('qp-flip').hidden = !(count > 1 && scan.stream);
}).catch(function () {
$('qp-flip').hidden = true;
});
$('qp-cam').hidden = false;
$('qp-start').hidden = true;
$('qp-stop').hidden = false;
setStatus('qrp.aim');
window.clearTimeout(scan.hint);
scan.hint = window.setTimeout(function () {
if (scan.stream) {
setStatus('qrs.hint');
}
}, 9000);
tick();
}).catch(function (err) {
scan.busy = false;
$('qp-cam').classList.remove('is-busy');
if (!scan.stream) {
stopCamera();
}
setStatus(err && err.name === 'NotAllowedError' ? 'qrp.denied' : 'qrp.camFail');
});
});
}
function toggleTorch() {
if (!scan.track) {
return;
}
var next = !scan.torch;
scan.track.applyConstraints({ advanced: [{ torch: next }] }).then(function () {
scan.torch = next;
$('qp-torch').setAttribute('aria-pressed', next ? 'true' : 'false');
}).catch(function () {
toast(G.t('qrs.torchFail'));
});
}
function stopStream() {
window.clearTimeout(scan.timer);
window.clearTimeout(scan.hint);
scan.timer = 0;
scan.hint = 0;
if (scan.stream) {
var tracks = scan.stream.getTracks();
for (var i = 0; i < tracks.length; i++) {
tracks[i].stop();
}
scan.stream = null;
}
scan.track = null;
scan.torch = false;
$('qp-torch').setAttribute('aria-pressed', 'false');
}
function flipCamera() {
if (scan.busy || !scan.stream) {
return;
}
scan.facing = scan.facing === 'environment' ? 'user' : 'environment';
stopStream();
$('qp-cam').classList.add('is-busy');
startCamera();
}
function pasteImage() {
if (!navigator.clipboard || !navigator.clipboard.read) {
toast(G.t('qrp.pasteFail'));
return;
}
navigator.clipboard.read().then(function (items) {
for (var i = 0; i < items.length; i++) {
for (var k = 0; k < items[i].types.length; k++) {
if (/^image\//.test(items[i].types[k])) {
items[i].getType(items[i].types[k]).then(readFile);
return;
}
}
}
toast(G.t('qrs.noImg'));
}).catch(function () {
toast(G.t('qrp.pasteFail'));
});
}
function imageFrom(list) {
if (!list) {
return null;
}
for (var i = 0; i < list.length; i++) {
if (list[i] && /^image\//.test(list[i].type)) {
return list[i];
}
}
return null;
}
function fillAndGo(c) {
if (!c) {
return;
}
showTab('make');
setType(c.type);
var group = document.querySelector('.qp-fields[data-type="' + c.type + '"]');
var i;
if (group) {
var all = group.querySelectorAll('input, textarea, select');
for (i = 0; i < all.length; i++) {
if (all[i].type === 'checkbox') {
all[i].checked = false;
} else if (all[i].tagName === 'SELECT') {
all[i].selectedIndex = 0;
} else {
all[i].value = '';
all[i].dispatchEvent(new Event('input', { bubbles: true }));
}
}
}
for (var id in c.fill) {
var node = $(id);
if (!node) {
continue;
}
var v = c.fill[id];
if (node.type === 'checkbox') {
node.checked = !!v;
node.dispatchEvent(new Event('change', { bubbles: true }));
} else if (node.tagName === 'SELECT') {
node.value = v;
node.dispatchEvent(new Event('change', { bubbles: true }));
} else {
node.value = v === null || v === undefined ? '' : v;
node.dispatchEvent(new Event('input', { bubbles: true }));
}
}
update();
var panel = $('qp-make');
if (panel.scrollIntoView) {
panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
toast(G.t('qrs.filled'));
}
function readImage(img) {
var w0 = img.naturalWidth;
var h0 = img.naturalHeight;
if (!w0 || !h0) {
return '';
}
var sizes = [1600, 1000, 640];
var canvas = $('qp-canvas');
var ctx = canvas.getContext('2d', { willReadFrequently: true });
var last = 0;
for (var i = 0; i < sizes.length; i++) {
var ratio = Math.min(1, sizes[i] / Math.max(w0, h0));
var w = Math.max(1, Math.round(w0 * ratio));
var h = Math.max(1, Math.round(h0 * ratio));
if (w === last) {
continue;
}
last = w;
canvas.width = w;
canvas.height = h;
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, w, h);
ctx.drawImage(img, 0, 0, w, h);
var found = null;
try {
found = window.jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'attemptBoth' });
} catch (e) {
found = null;
}
if (found && found.data) {
return found.data;
}
}
return '';
}
function readFile(file) {
if (!file) {
return;
}
stopCamera();
$('qp-result').hidden = true;
if (G.qrScan) {
G.qrScan.prime();
}
setStatus('qrp.reading');
loadLib(function (ok) {
if (!ok) {
setStatus('qrp.libFail');
return;
}
var url = URL.createObjectURL(file);
var img = new Image();
img.onload = function () {
URL.revokeObjectURL(url);
var text = readImage(img);
if (text) {
setStatus('qrp.found');
showResult(text);
} else {
setStatus('qrp.noQr');
if (G.qrScan) {
G.qrScan.fail();
}
}
};
img.onerror = function () {
URL.revokeObjectURL(url);
setStatus('qrp.badImg');
};
img.src = url;
});
}
G.qrCopy = copyText;
function showTab(name) {
var make = name === 'make';
try {
var hash = window.location.hash || '';
window.history.replaceState(null, '', window.location.pathname + (make ? '' : '?scan=1') + hash);
} catch (e) {
make = make;
}
$('qp-make').hidden = !make;
$('qp-scan').hidden = make;
$('qp-tabs').setAttribute('data-on', make ? 'make' : 'scan');
$('qp-tab-make').classList.toggle('is-on', make);
$('qp-tab-scan').classList.toggle('is-on', !make);
$('qp-tab-make').setAttribute('aria-selected', make ? 'true' : 'false');
$('qp-tab-scan').setAttribute('aria-selected', make ? 'false' : 'true');
if (make) {
stopCamera();
setStatus('');
}
}
G.qrWaNumber = waNumber;
function copyText(text) {
var done = function () {
toast(G.t('qrp.copied'));
};
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(text).then(done, function () {
toast(G.t('qrp.copyFail'));
});
return;
}
var area = document.createElement('textarea');
area.value = text;
area.style.position = 'fixed';
area.style.opacity = '0';
document.body.appendChild(area);
area.select();
var ok = false;
try {
ok = document.execCommand('copy');
} catch (e) {
ok = false;
}
area.remove();
if (ok) {
done();
} else {
toast(G.t('qrp.copyFail'));
}
}
function init() {
var chips = document.querySelectorAll('.qp-chip');
for (var i = 0; i < chips.length; i++) {
chips[i].addEventListener('click', function (e) {
setType(e.currentTarget.getAttribute('data-type'));
});
}
$('qp-form').addEventListener('input', update);
$('qp-form').addEventListener('change', update);
$('qp-dl').addEventListener('click', download);
var split = $('qp-split');
var more = $('qp-dlmore');
var menu = $('qp-dlmenu');
function closeMenu() {
menu.hidden = true;
more.setAttribute('aria-expanded', 'false');
}
var sizeBtn = $('qp-dlsize');
var sizeMenu = $('qp-szmenu');
var sizeInput = $('qp-szin');
function closeSize() {
sizeMenu.hidden = true;
sizeBtn.setAttribute('aria-expanded', 'false');
}
sizeBtn.addEventListener('click', function () {
var open = sizeMenu.hidden;
closeMenu();
sizeMenu.hidden = !open;
sizeBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
if (open) {
$('qp-szc').hidden = !state.custom;
$('qp-szerr').hidden = true;
sizeInput.classList.remove('is-bad');
sizeInput.value = state.custom ? state.size : '';
refreshSize();
}
});
sizeMenu.addEventListener('click', function (e) {
var item = e.target.closest('.qp-szi');
if (!item) {
return;
}
var raw = item.getAttribute('data-size');
if (raw === 'custom') {
$('qp-szc').hidden = false;
sizeInput.focus();
sizeInput.scrollIntoView({ block: 'nearest' });
return;
}
$('qp-szc').hidden = true;
setSize(Number(raw), false);
closeSize();
});
function confirmSize() {
if (applyCustom()) {
closeSize();
sizeBtn.focus();
}
}
$('qp-szok').addEventListener('click', confirmSize);
sizeInput.addEventListener('keydown', function (e) {
if (e.key === 'Enter') {
e.preventDefault();
confirmSize();
}
});
sizeInput.addEventListener('input', function () {
sizeInput.classList.remove('is-bad');
$('qp-szerr').hidden = true;
});
window.addEventListener('pageshow', function (e) {
if (e.persisted) {
resetSize();
}
});
more.addEventListener('click', function () {
closeSize();
var open = menu.hidden;
menu.hidden = !open;
more.setAttribute('aria-expanded', open ? 'true' : 'false');
});
menu.addEventListener('click', function (e) {
var item = e.target.closest('.qp-dli');
if (!item || item.disabled) {
return;
}
state.fmt = item.getAttribute('data-fmt');
refreshDl();
closeMenu();
});
document.addEventListener('click', function (e) {
if (!split.contains(e.target)) {
closeMenu();
closeSize();
}
});
document.addEventListener('keydown', function (e) {
if (e.key === 'Escape' && !sizeMenu.hidden) {
closeSize();
sizeBtn.focus();
}
if (e.key === 'Escape' && !menu.hidden) {
closeMenu();
more.focus();
}
});
var heads = document.querySelectorAll('.qp-card-h');
for (var h = 0; h < heads.length; h++) {
heads[h].addEventListener('click', function (e) {
var head = e.currentTarget;
var open = head.getAttribute('aria-expanded') === 'true';
head.setAttribute('aria-expanded', open ? 'false' : 'true');
$(head.getAttribute('aria-controls')).hidden = open;
});
}
$('qp-tab-make').addEventListener('click', function () {
showTab('make');
});
$('qp-tab-scan').addEventListener('click', function () {
showTab('scan');
});
$('qp-start').addEventListener('click', startCamera);
$('qp-stop').addEventListener('click', function () {
stopCamera();
setStatus('');
});
$('qp-gallery').addEventListener('click', function () {
$('qp-file').click();
});
$('qp-file').addEventListener('change', function (e) {
var file = e.target.files && e.target.files[0];
e.target.value = '';
readFile(file);
});
$('qp-torch').addEventListener('click', toggleTorch);
$('qp-flip').addEventListener('click', flipCamera);
$('qp-dz').addEventListener('click', pasteImage);
$('qp-dz').addEventListener('keydown', function (e) {
if (e.key === 'Enter' || e.key === ' ') {
e.preventDefault();
pasteImage();
}
});
document.addEventListener('paste', function (e) {
if ($('qp-scan').hidden) {
return;
}
var file = imageFrom(e.clipboardData && e.clipboardData.files);
if (file) {
e.preventDefault();
readFile(file);
}
});
function hasFiles(e) {
var t = e.dataTransfer && e.dataTransfer.types;
return !!t && Array.prototype.indexOf.call(t, 'Files') > -1;
}
document.addEventListener('dragover', function (e) {
if (!$('qp-scan').hidden && hasFiles(e)) {
e.preventDefault();
$('qp-dz').classList.add('is-over');
}
});
document.addEventListener('dragleave', function (e) {
if (!e.relatedTarget) {
$('qp-dz').classList.remove('is-over');
}
});
document.addEventListener('drop', function (e) {
$('qp-dz').classList.remove('is-over');
if ($('qp-scan').hidden || !hasFiles(e)) {
return;
}
e.preventDefault();
var file = imageFrom(e.dataTransfer.files);
if (file) {
readFile(file);
} else {
toast(G.t('qrs.noImg'));
}
});
if (G.qrScan) {
G.qrScan.onCreate(fillAndGo);
G.qrScan.onAgain(function () {
var ctl = $('qp-ctl');
if (ctl && ctl.scrollIntoView) {
ctl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
});
}
document.addEventListener('visibilitychange', function () {
if (document.hidden) {
stopCamera();
}
});
window.addEventListener('pagehide', stopCamera);
document.addEventListener('g:langchange', function () {
applyPlaceholders();
refreshTools();
refreshDl();
var preview = $('qp-preview');
var key = preview.getAttribute('data-empty');
if (key) {
preview.textContent = G.t(key);
}
var note = $('qp-note');
if (note.getAttribute('data-key')) {
note.textContent = G.t(note.getAttribute('data-key'));
}
if (statusKey) {
$('qp-scan-status').textContent = G.t(statusKey);
}
});
if (G.qrDesign) {
G.qrDesign.onChange(update);
}
buildGroupSlots();
addTools();
applyPlaceholders();
setType('text');
var deferred = null;
window.addEventListener('beforeinstallprompt', function (e) {
e.preventDefault();
deferred = e;
});
window.addEventListener('appinstalled', function () {
deferred = null;
});
$('qp-inst').addEventListener('click', function () {
if (deferred) {
var ev = deferred;
deferred = null;
ev.prompt();
return;
}
if (!(G.modal && G.modal.open)) {
return;
}
G.modal.open({
title: G.t('qrs.inst'),
build: function (body) {
var list = document.createElement('ol');
list.className = 'qp-steps';
['qrs.inst.a', 'qrs.inst.i', 'qrs.inst.n'].forEach(function (key) {
var li = document.createElement('li');
li.textContent = G.t(key);
list.appendChild(li);
});
body.appendChild(list);
}
});
});
if (/(?:^|[?&])scan=1(?:&|$)/.test(window.location.search)) {
showTab('scan');
window.setTimeout(startCamera, 300);
}
}
G.pageTitle = function () {
return G.t('qrp.seoTitle') + ' - ' + G.t('site.name');
};
document.addEventListener('DOMContentLoaded', init);
})();
