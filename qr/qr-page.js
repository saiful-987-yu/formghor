(function () {
var G = window.G = window.G || {};
var BORDER = 4;
var MAX_BARCODE = 80;
var CODE128 = ['212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213', '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132', '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211', '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313', '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331', '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111', '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214', '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111', '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141', '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141', '114131', '311141', '411131', '211412', '211214', '211232', '2331112'];
var state = { type: 'text', payload: '', matrix: null, barcode: '' };
var scan = { stream: null, timer: 0, busy: false, lib: false };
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
function escWifi(s) {
return s.replace(/([\\;,:"])/g, '\\$1');
}
function escCard(s) {
return s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([;,])/g, '\\$1');
}
function digits(s) {
return s.replace(/[^0-9]/g, '');
}
function buildPayload(type) {
if (type === 'text') {
return val('qp-text');
}
if (type === 'wifi') {
var ssid = val('qp-ssid');
if (!ssid) {
return '';
}
var sec = $('qp-sec').value;
var out = 'WIFI:T:' + (sec === 'nopass' ? 'nopass' : sec) + ';S:' + escWifi(ssid) + ';';
if (sec !== 'nopass' && val('qp-pass')) {
out += 'P:' + escWifi(val('qp-pass')) + ';';
}
if ($('qp-hidden').checked) {
out += 'H:true;';
}
return out + ';';
}
if (type === 'contact') {
var name = val('qp-cname');
var tel = val('qp-cphone').replace(/[\s-]/g, '');
if (!name && !tel) {
return '';
}
var lines = ['BEGIN:VCARD', 'VERSION:3.0', 'N:;' + escCard(name) + ';;;', 'FN:' + escCard(name)];
if (val('qp-corg')) {
lines.push('ORG:' + escCard(val('qp-corg')));
}
if (tel) {
lines.push('TEL;TYPE=CELL:' + escCard(tel));
}
if (val('qp-cemail')) {
lines.push('EMAIL:' + escCard(val('qp-cemail')));
}
if (val('qp-curl')) {
lines.push('URL:' + escCard(val('qp-curl')));
}
lines.push('END:VCARD');
return lines.join('\r\n');
}
if (type === 'phone') {
var phone = val('qp-phone').replace(/[\s-]/g, '');
return /^\+?[0-9]{3,}$/.test(phone) ? 'tel:' + phone : '';
}
if (type === 'email') {
var mail = val('qp-email');
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
return '';
}
var query = [];
if (val('qp-esub')) {
query.push('subject=' + encodeURIComponent(val('qp-esub')));
}
if (val('qp-ebody')) {
query.push('body=' + encodeURIComponent(val('qp-ebody')));
}
return 'mailto:' + mail + (query.length ? '?' + query.join('&') : '');
}
if (type === 'wa') {
var num = digits(val('qp-wanum'));
if (num.length < 6) {
return '';
}
var msg = val('qp-wamsg');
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
var name = base + '-' + stamp();
if (name === lastFile.name) {
lastFile.n++;
name += '-' + lastFile.n;
} else {
lastFile.name = name;
lastFile.n = 1;
}
return name + '.' + ext;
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
function pngDownload(m) {
var full = m.length + BORDER * 2;
var scale = Math.max(4, Math.floor(1024 / full));
var canvas = document.createElement('canvas');
canvas.width = full * scale;
canvas.height = full * scale;
var ctx = canvas.getContext('2d');
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#000000';
var list = runs(m);
for (var i = 0; i < list.length; i++) {
ctx.fillRect((list[i][0] + BORDER) * scale, (list[i][1] + BORDER) * scale, list[i][2] * scale, scale);
}
canvas.toBlob(function (blob) {
if (blob) {
save(blob, fileName('qr-code', 'png'));
}
}, 'image/png');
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
function barcodeDownload(text, bits) {
var quiet = 10;
var total = bits.length + quiet * 2;
var scale = Math.max(2, Math.min(6, Math.floor(1400 / total)));
var barH = 200;
var canvas = document.createElement('canvas');
canvas.width = total * scale;
canvas.height = barH + 90;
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
ctx.fillRect((quiet + start) * scale, 20, (x - start) * scale, barH);
} else {
x++;
}
}
var font = 32;
ctx.textAlign = 'center';
ctx.textBaseline = 'top';
ctx.font = 'bold ' + font + 'px monospace';
while (ctx.measureText(text).width > canvas.width - 40 && font > 10) {
font -= 2;
ctx.font = 'bold ' + font + 'px monospace';
}
ctx.fillText(text, canvas.width / 2, barH + 36);
canvas.toBlob(function (blob) {
if (blob) {
save(blob, fileName('barcode', 'png'));
}
}, 'image/png');
}
function setNote(key) {
var note = $('qp-note');
note.textContent = key ? G.t(key) : '';
note.setAttribute('data-key', key || '');
}
function update() {
var payload = buildPayload(state.type);
var preview = $('qp-preview');
var btns = ['qp-png', 'qp-pdf', 'qp-bar'];
state.payload = payload;
state.matrix = null;
state.barcode = '';
if (!payload) {
preview.innerHTML = '';
preview.setAttribute('data-empty', 'qrp.empty');
preview.textContent = G.t('qrp.empty');
preview.classList.remove('has-qr');
setNote('');
} else {
var m = G.qr && G.qr.matrix ? G.qr.matrix(payload) : null;
if (!m) {
preview.innerHTML = '';
preview.setAttribute('data-empty', 'qrp.long');
preview.textContent = G.t('qrp.long');
preview.classList.remove('has-qr');
setNote('');
} else {
state.matrix = m;
preview.removeAttribute('data-empty');
preview.innerHTML = svgOf(m);
preview.classList.add('has-qr');
if (payload.length <= MAX_BARCODE) {
state.barcode = code128(payload) || '';
}
setNote(state.barcode ? '' : 'qrp.barNote');
}
}
$('qp-png').disabled = !state.matrix;
$('qp-pdf').disabled = !state.matrix;
$('qp-bar').disabled = !state.barcode;
}
function setType(type) {
state.type = type;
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
scan.timer = 0;
if (scan.stream) {
var tracks = scan.stream.getTracks();
for (var i = 0; i < tracks.length; i++) {
tracks[i].stop();
}
scan.stream = null;
}
var video = $('qp-video');
video.pause();
video.srcObject = null;
$('qp-cam').hidden = true;
$('qp-start').hidden = false;
$('qp-stop').hidden = true;
}
function showResult(text) {
$('qp-result-text').textContent = text;
$('qp-result').hidden = false;
var open = $('qp-open');
if (/^https?:\/\//i.test(text)) {
open.href = text;
open.hidden = false;
} else {
open.removeAttribute('href');
open.hidden = true;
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
setStatus('qrp.starting');
loadLib(function (ok) {
if (!ok) {
scan.busy = false;
setStatus('qrp.libFail');
return;
}
navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }).then(function (stream) {
scan.busy = false;
scan.stream = stream;
var video = $('qp-video');
video.srcObject = stream;
video.setAttribute('playsinline', 'true');
video.muted = true;
var played = video.play();
if (played && played.catch) {
played.catch(function () {});
}
$('qp-cam').hidden = false;
$('qp-start').hidden = true;
$('qp-stop').hidden = false;
setStatus('qrp.aim');
tick();
}).catch(function (err) {
scan.busy = false;
setStatus(err && err.name === 'NotAllowedError' ? 'qrp.denied' : 'qrp.camFail');
});
});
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
}
};
img.onerror = function () {
URL.revokeObjectURL(url);
setStatus('qrp.badImg');
};
img.src = url;
});
}
function showTab(name) {
var make = name === 'make';
$('qp-make').hidden = !make;
$('qp-scan').hidden = make;
$('qp-tab-make').classList.toggle('is-on', make);
$('qp-tab-scan').classList.toggle('is-on', !make);
$('qp-tab-make').setAttribute('aria-selected', make ? 'true' : 'false');
$('qp-tab-scan').setAttribute('aria-selected', make ? 'false' : 'true');
if (make) {
stopCamera();
setStatus('');
}
}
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
$('qp-png').addEventListener('click', function () {
if (state.matrix) {
pngDownload(state.matrix);
}
});
$('qp-pdf').addEventListener('click', function () {
if (state.matrix) {
pdfDownload(state.matrix);
}
});
$('qp-bar').addEventListener('click', function () {
if (state.barcode) {
barcodeDownload(state.payload, state.barcode);
}
});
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
$('qp-copy').addEventListener('click', function () {
copyText($('qp-result-text').textContent);
});
$('qp-again').addEventListener('click', function () {
$('qp-result').hidden = true;
startCamera();
});
document.addEventListener('visibilitychange', function () {
if (document.hidden) {
stopCamera();
}
});
window.addEventListener('pagehide', stopCamera);
document.addEventListener('g:langchange', function () {
applyPlaceholders();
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
applyPlaceholders();
setType('text');
}
G.pageTitle = function () {
return G.t('qrp.title') + ' - ' + G.t('site.name');
};
document.addEventListener('DOMContentLoaded', init);
})();
