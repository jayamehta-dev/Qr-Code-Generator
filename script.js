// ── State ──────────────────────────────────────────
let currentTab = 'url';
let qrInstance = null;
let lastText = '';

// ── Tab Switching ──────────────────────────────────
document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-contaent').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    currentTab = btn.dataset.tab;
    document.getElementById('tab-' + currentTab).classList.add('active');
  });
});

// ── Color Swatch Sync ─────────────────────────────
document.getElementById('qr-color').addEventListener('input', e => {
  e.target.parentElement.style.background = e.target.value;
});
document.getElementById('qr-bg').addEventListener('input', e => {
  e.target.parentElement.style.background = e.target.value;
});

// ── Read Input Based on Active Tab ────────────────
function getInputText() {
  if (currentTab === 'url') {
    return document.getElementById('input-url').value.trim();

  } else if (currentTab === 'text') {
    return document.getElementById('input-text').value.trim();

  } else if (currentTab === 'email') {
    const to   = document.getElementById('input-email-addr').value.trim();
    const subj = document.getElementById('input-email-subj').value.trim();
    const body = document.getElementById('input-email-body').value.trim();
    if (!to) return '';
    let mailto = 'mailto:' + to;
    const params = [];
    if (subj) params.push('subject=' + encodeURIComponent(subj));
    if (body) params.push('body=' + encodeURIComponent(body));
    if (params.length) mailto += '?' + params.join('&');
    return mailto;
  }
  return '';
}

// ── Generate QR Code ──────────────────────────────
document.getElementById('btn-gen').addEventListener('click', generateQR);

document.querySelectorAll('.form-input').forEach(inp => {
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') generateQR(); });
});

function generateQR() {
  const text = getInputText();
  if (!text) { showToast('⚠️ Please enter some text first'); return; }

  const color    = document.getElementById('qr-color').value;
  const bg       = document.getElementById('qr-bg').value;
  const size     = parseInt(document.getElementById('qr-size').value);
  const errLevel = document.getElementById('error-level').value;

  lastText = text;

  // Clear previous QR
  const output = document.getElementById('qr-output');
  output.innerHTML = '';

  // Pulse animation on the frame
  const frame = document.getElementById('qr-frame');
  frame.classList.remove('pulse');
  void frame.offsetWidth; // force reflow to restart animation
  frame.classList.add('pulse');

  // Generate new QR
  qrInstance = new QRCode(output, {
    text: text,
    width: size,
    height: size,
    colorDark: color,
    colorLight: bg,
    correctLevel: QRCode.CorrectLevel[errLevel]
  });

  // Add to history after QR renders
  setTimeout(() => addToHistory(text, color, bg), 300);
}

// ── History Strip ────────────────────────────────
function addToHistory(text, color, bg) {
  const strip = document.getElementById('history-strip');
  const item  = document.createElement('div');
  item.className = 'history-item';
  item.title = text.length > 30 ? text.substring(0, 30) + '...' : text;

  const mini = document.createElement('div');
  new QRCode(mini, {
    text, width: 40, height: 40,
    colorDark: color, colorLight: '#ffffff',
    correctLevel: QRCode.CorrectLevel.L
  });

  item.appendChild(mini);
  item.addEventListener('click', () => showToast('📋 From history'));
  strip.insertBefore(item, strip.firstChild); // newest first

  // Keep max 5 items
  if (strip.children.length > 5) strip.removeChild(strip.lastChild);
}

// ── Download ──────────────────────────────────────
document.getElementById('btn-download').addEventListener('click', () => {
  const canvas = document.querySelector('#qr-output canvas');
  const img    = document.querySelector('#qr-output img');
  if (!canvas && !img) { showToast('⚠️ Generate a QR code first'); return; }

  const link = document.createElement('a');
  link.href     = canvas ? canvas.toDataURL('image/png') : img.src;
  link.download = 'qr-code.png';
  link.click();
  showToast('✅ Downloaded!');
});

// ── Copy to Clipboard ─────────────────────────────
document.getElementById('btn-copy').addEventListener('click', () => {
  if (!lastText) { showToast('⚠️ Nothing to copy yet'); return; }
  navigator.clipboard.writeText(lastText)
    .then(() => showToast('⎘ Copied to clipboard!'))
    .catch(() => showToast('❌ Copy failed'));
});

// ── Toast Notification ────────────────────────────
let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

// ── Auto-generate sample on page load ────────────
window.addEventListener('load', () => {
  document.getElementById('input-url').value = 'https://example.com';
  generateQR();
});