// ── State ──
let stream = null;
let capturedImageData = null;

// ── Start camera on load ──
window.addEventListener('DOMContentLoaded', async () => {
    // Start camera in background (step 2 will show it)
    await startCamera();
});

async function startCamera() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 640 }, height: { ideal: 640 }, facingMode: 'user' },
            audio: false
        });
        const video = document.getElementById('video');
        video.srcObject = stream;
        updateScannerStatus('ready', 'Yuzingizni oval ichiga joylashtiring');
    } catch (err) {
        console.warn('Camera error:', err);
        updateScannerStatus('error', 'Kamera topilmadi yoki ruxsat berilmadi');
    }
}

function updateScannerStatus(type, text) {
    const el = document.getElementById('scanner-status');
    el.querySelector('span').textContent = text;
    if (type === 'ready') {
        el.style.borderColor = 'rgba(0,229,255,0.3)';
        el.style.color = '#00e5ff';
    } else if (type === 'success') {
        el.style.borderColor = 'rgba(0,255,136,0.3)';
        el.style.color = '#00ff88';
    } else if (type === 'error') {
        el.style.borderColor = 'rgba(255,68,102,0.3)';
        el.style.color = '#ff4466';
    }
}

// ── Form validation & step transition ──
function goToFaceID() {
    const name = document.getElementById('name').value.trim();
    const lastname = document.getElementById('lastname').value.trim();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const confirm = document.getElementById('confirm-password').value;
    const errEl = document.getElementById('form-error');

    if (!name || !lastname || !username || !password || !confirm) {
        showError(errEl, "Iltimos, barcha maydonlarni to'ldiring");
        return;
    }
    if (username.length < 3) {
        showError(errEl, "Username kamida 3 ta belgidan iborat bo'lishi kerak");
        return;
    }
    if (password.length < 6) {
        showError(errEl, "Parol kamida 6 ta belgidan iborat bo'lishi kerak");
        return;
    }
    if (password !== confirm) {
        showError(errEl, "Parollar mos kelmadi");
        return;
    }

    errEl.textContent = '';
    showStep(2);
}

function goBack() {
    showStep(1);
}

function showStep(n) {
    document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
    document.getElementById('step-' + n).classList.add('active');

    document.querySelectorAll('.step').forEach((s, i) => {
        s.classList.toggle('active', i + 1 <= n);
    });
}

function showError(el, msg) {
    el.textContent = msg;
    el.parentElement.style.animation = 'none';
    el.parentElement.offsetHeight;
    el.parentElement.style.animation = 'shake 0.4s ease';
}

// ── Capture photo ──
function capturePhoto() {
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');

    if (!video.srcObject) {
        updateScannerStatus('error', 'Kamera mavjud emas');
        return;
    }

    canvas.width = video.videoWidth || 320;
    canvas.height = video.videoHeight || 320;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    capturedImageData = canvas.toDataURL('image/jpeg', 0.8);

    // Show preview
    document.getElementById('captured-img').src = capturedImageData;
    document.getElementById('captured-preview').style.display = 'block';
    document.querySelector('.scanner-frame').style.display = 'none';
    document.getElementById('scanner-status').style.display = 'none';

    document.getElementById('capture-btn').style.display = 'none';
    document.getElementById('retake-btn').style.display = 'flex';
    document.getElementById('submit-btn').disabled = false;

    updateScannerStatus('success', 'Yuz muvaffaqiyatli olindi!');

    // Stop camera
    if (stream) {
        stream.getTracks().forEach(t => t.stop());
        stream = null;
    }
}

function retakePhoto() {
    capturedImageData = null;
    document.getElementById('captured-preview').style.display = 'none';
    document.querySelector('.scanner-frame').style.display = 'block';
    document.getElementById('scanner-status').style.display = 'flex';
    document.getElementById('capture-btn').style.display = 'flex';
    document.getElementById('retake-btn').style.display = 'none';
    document.getElementById('submit-btn').disabled = true;

    startCamera();
}

// ── Submit registration ──
async function submitRegister() {
    const btn = document.getElementById('submit-btn');
    const errEl = document.getElementById('face-error');

    const data = {
        name: document.getElementById('name').value.trim(),
        lastname: document.getElementById('lastname').value.trim(),
        username: document.getElementById('username').value.trim(),
        password: document.getElementById('password').value,
        face_image: capturedImageData || ''
    };

    btn.disabled = true;
    btn.querySelector('span').textContent = "Yuklanmoqda...";

    try {
        const res = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();

        if (result.success) {
            btn.querySelector('span').textContent = "✓ Muvaffaqiyat!";
            btn.style.background = '#00ff88';
            setTimeout(() => { window.location.href = result.redirect; }, 800);
        } else {
            showError(errEl, result.message || "Xatolik yuz berdi");
            btn.disabled = false;
            btn.querySelector('span').textContent = "Ro'yxatdan o'tish";
        }
    } catch (err) {
        showError(errEl, "Server bilan aloqa yo'q");
        btn.disabled = false;
        btn.querySelector('span').textContent = "Ro'yxatdan o'tish";
    }
}

function togglePass(id) {
    const input = document.getElementById(id);
    input.type = input.type === 'password' ? 'text' : 'password';
}

// CSS shake animation
const style = document.createElement('style');
style.textContent = `@keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px)} 75%{transform:translateX(6px)} }`;
document.head.appendChild(style);
