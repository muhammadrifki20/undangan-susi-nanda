// ================================================================
// KONFIGURASI DASAR
// ================================================================
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
let W, H;

function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

window.state = {
    started: false,
    gender: null,
    costume: null,
    player: { x: 0, y: 0, speed: 3.2 },
    keys: {},
    activeModal: null,
    nearPoint: null,
};

const POINTS = [
    { id: 'rsvp',      x: 260, y: 380, label: 'Meja RSVP',         icon: '📋', color: '#ffb300' },
    { id: 'ucapan',    x: 620, y: 420, label: 'Kirim Ucapan',      icon: '💌', color: '#e91e63' },
    { id: 'pelaminan', x: 480, y: 180, label: 'Panggung Pelaminan', icon: '💍', color: '#9c27b0' },
];

// ================================================================
// DAFTAR KOSTUM
// ================================================================
const COSTUMES = {
    male: [
        { id: 'batik',    name: 'Kondangan Batik' },
        { id: 'futsal',   name: 'Baju Futsal' },
        { id: 'dino',     name: 'Kostum Dino' },
        { id: 'pangsi',   name: 'Pangsi Sunda' },
        { id: 'santai',   name: 'Kaos Santai' },
    ],
    female: [
        { id: 'kebaya',   name: 'Kebaya Kondangan' },
        { id: 'gamis',    name: 'Gamis / Dress' },
        { id: 'dino',     name: 'Kostum Dino' },
        { id: 'pengantin',name: 'Kebaya Pengantin' },
        { id: 'santai',   name: 'Kaos Santai' },
    ],
};

// ================================================================
// AUDIO
// ================================================================
const bgm = document.getElementById('bgm');
const musicBtn = document.getElementById('music-toggle');

function updateMusicBtn() {
    if (!musicBtn || !bgm) return;
    musicBtn.textContent = bgm.paused ? '🔇' : '🔊';
}
if (musicBtn) {
    musicBtn.addEventListener('click', () => {
        if (!bgm) return;
        if (bgm.paused) bgm.play().catch(() => {});
        else bgm.pause();
        updateMusicBtn();
    });
}

// ================================================================
// COVER → PILIH KARAKTER
// ================================================================
document.getElementById('open-invitation')?.addEventListener('click', () => {
    if (bgm) bgm.play().catch(() => {});
    if (musicBtn) musicBtn.style.display = 'block';
    updateMusicBtn();

    document.getElementById('cover').classList.remove('active');
    document.getElementById('char-modal').classList.add('show');

    renderSpritePreview('sprite-male', 'male', 'batik');
    renderSpritePreview('sprite-female', 'female', 'kebaya');
});

function renderSpritePreview(canvasId, gender, costume) {
    const c = document.getElementById(canvasId);
    if (!c) return;
    const cx = c.getContext('2d');
    cx.clearRect(0, 0, c.width, c.height);
    drawCharacter(cx, c.width / 2, c.height - 10, gender, costume);
}

// Pilih gender → tampilkan daftar kostum
document.querySelectorAll('.char-card').forEach(card => {
    card.addEventListener('click', () => {
        const gender = card.dataset.gender;
        window.state.gender = gender;

        const section = document.getElementById('costume-section');
        const list = document.getElementById('costume-list');
        list.innerHTML = '';

        COSTUMES[gender].forEach(c => {
            const btn = document.createElement('button');
            btn.className = 'costume-btn';
            btn.textContent = c.name;
            btn.dataset.costume = c.id;
            btn.addEventListener('click', () => {
                document.querySelectorAll('.costume-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                window.state.costume = c.id;
                renderSpritePreview(`sprite-${gender}`, gender, c.id);
            });
            list.appendChild(btn);
        });

        // Default pilih pertama
        const firstBtn = list.querySelector('.costume-btn');
        if (firstBtn) firstBtn.click();

        section.style.display = 'block';
    });
});

// Konfirmasi masuk desa
document.getElementById('confirm-char')?.addEventListener('click', () => {
    if (!window.state.gender || !window.state.costume) return;
    document.getElementById('char-modal').classList.remove('show');
    document.getElementById('game').classList.add('active');
    window.state.player.x = 350;
    window.state.player.y = 300;
    window.state.started = true;
});

document.getElementById('start-explore')?.addEventListener('click', () => {
    const dlg = document.getElementById('welcome-dialog');
    if (dlg) dlg.style.display = 'none';
});

// ================================================================
// SPRITE KARAKTER USER (BERDASARKAN KOSTUM)
// ================================================================
function drawCharacter(targetCtx, x, y, gender, costume) {
    const px = 4;
    targetCtx.save();
    targetCtx.translate(x, y);

    // Warna kulit & kepala dasar
    const skin = '#ffcc80';
    const hair = '#1a1a1a';

    // Kepala
    targetCtx.fillStyle = skin;
    targetCtx.fillRect(-px * 3, -px * 13, px * 6, px * 5);

    // Mata
    targetCtx.fillStyle = '#000';
    targetCtx.fillRect(-px * 2, -px * 11, px, px);
    targetCtx.fillRect(px * 1, -px * 11, px, px);

    // Kaki
    targetCtx.fillStyle = '#212121';
    targetCtx.fillRect(-px * 3, -px * 2, px * 2, px * 2);
    targetCtx.fillRect(px, -px * 2, px * 2, px * 2);

    // Rambut / penutup kepala
    targetCtx.fillStyle = hair;
    if (gender === 'male') {
        if (costume === 'pangsi') {
            // Ikat kepala sunda (bendo)
            targetCtx.fillStyle = '#b71c1c';
            targetCtx.fillRect(-px * 5, -px * 14, px * 10, px * 3);
            targetCtx.fillStyle = hair;
            targetCtx.fillRect(-px * 3, -px * 15, px * 6, px * 2);
        } else {
            targetCtx.fillRect(-px * 4, -px * 15, px * 8, px * 2);
        }
    } else {
        // Sanggul / rambut wanita
        targetCtx.fillRect(-px * 4, -px * 15, px * 8, px * 2);
        if (costume === 'pengantin' || costume === 'kebaya') {
            // Hiasan bunga di sanggul
            targetCtx.fillStyle = '#ff4081';
            targetCtx.fillRect(-px * 5, -px * 16, px * 2, px * 2);
            targetCtx.fillRect(px * 3, -px * 16, px * 2, px * 2);
        }
    }

    // Baju berdasarkan kostum
    let bodyColor = '#3e2723';
    let detail = null;

    if (gender === 'male') {
        switch (costume) {
            case 'batik':   bodyColor = '#8d6e63'; detail = '#d7ccc8'; break;
            case 'futsal':  bodyColor = '#1e88e5'; detail = '#e53935'; break;
            case 'dino':    bodyColor = '#43a047'; detail = '#1b5e20'; break;
            case 'pangsi':  bodyColor = '#212121'; detail = '#fff';    break;
            default:        bodyColor = '#616161'; detail = null;      break;
        }
    } else {
        switch (costume) {
            case 'kebaya':    bodyColor = '#ec407a'; detail = '#ffd54f'; break;
            case 'gamis':     bodyColor = '#7e57c2'; detail = '#fff';    break;
            case 'dino':      bodyColor = '#43a047'; detail = '#1b5e20'; break;
            case 'pengantin': bodyColor = '#d81b60'; detail = '#ffd700'; break;
            default:          bodyColor = '#90a4ae'; detail = null;      break;
        }
    }

    targetCtx.fillStyle = bodyColor;
    targetCtx.fillRect(-px * 4, -px * 10, px * 8, px * 8);

    // Detail kostum (garis/pita)
    if (detail) {
        targetCtx.fillStyle = detail;
        if (costume === 'pangsi') {
            // Sabuk putih pinggang
            targetCtx.fillRect(-px * 4, -px * 4, px * 8, px * 1.5);
        } else if (costume === 'pengantin') {
            // Hiasan emas di dada
            targetCtx.fillRect(-px * 2, -px * 8, px * 4, px * 1);
            targetCtx.fillRect(-px * 3, -px * 6, px * 6, px * 1);
        } else if (costume === 'dino') {
            // Bintik dinosaurus
            targetCtx.fillRect(-px * 3, -px * 9, px * 1.5, px * 1.5);
            targetCtx.fillRect(px, -px * 7, px * 1.5, px * 1.5);
        } else {
            // Pita/garis vertikal
            targetCtx.fillRect(-px * 1, -px * 10, px * 2, px * 8);
        }
    }

    // Ekor dino (jika kostum dino)
    if (costume === 'dino') {
        targetCtx.fillStyle = '#2e7d32';
        targetCtx.fillRect(-px * 6, -px * 5, px * 3, px * 2);
    }

    targetCtx.restore();
}

// ================================================================
// SPRITE PENGANTIN SUNDA DI PANGGUNG (STATIS)
// ================================================================
function drawPengantinSunda(x, y) {
    const px = 4;

    // ---------- Pengantin Pria (kiri) ----------
    ctx.save();
    ctx.translate(x - 35, y);
    // Badan pangsi hitam
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(-px * 4, -px * 10, px * 8, px * 8);
    // Sabuk putih
    ctx.fillStyle = '#fff';
    ctx.fillRect(-px * 4, -px * 4, px * 8, px * 1.5);
    // Kepala
    ctx.fillStyle = '#ffcc80';
    ctx.fillRect(-px * 3, -px * 13, px * 6, px * 5);
    // Bendo (ikat kepala merah sunda)
    ctx.fillStyle = '#b71c1c';
    ctx.fillRect(-px * 5, -px * 15, px * 10, px * 3);
    // Mata
    ctx.fillStyle = '#000';
    ctx.fillRect(-px * 2, -px * 11, px, px);
    ctx.fillRect(px * 1, -px * 11, px, px);
    // Kaki
    ctx.fillStyle = '#212121';
    ctx.fillRect(-px * 3, -px * 2, px * 2, px * 2);
    ctx.fillRect(px, -px * 2, px * 2, px * 2);
    ctx.restore();

    // ---------- Pengantin Wanita (kanan) ----------
    ctx.save();
    ctx.translate(x + 35, y);
    // Kebaya sunda merah muda/emas
    ctx.fillStyle = '#d81b60';
    ctx.fillRect(-px * 4, -px * 10, px * 8, px * 8);
    // Hiasan emas dada
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(-px * 2, -px * 8, px * 4, px * 1);
    ctx.fillRect(-px * 3, -px * 6, px * 6, px * 1);
    // Kain batik bawahan
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(-px * 4, -px * 4, px * 8, px * 4);
    // Kepala
    ctx.fillStyle = '#ffcc80';
    ctx.fillRect(-px * 3, -px * 13, px * 6, px * 5);
    // Sanggul + bunga
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(-px * 4, -px * 15, px * 8, px * 3);
    ctx.fillStyle = '#ffeb3b';
    ctx.fillRect(-px * 5, -px * 16, px * 2, px * 2);
    ctx.fillRect(px * 3, -px * 16, px * 2, px * 2);
    // Mata
    ctx.fillStyle = '#000';
    ctx.fillRect(-px * 2, -px * 11, px, px);
    ctx.fillRect(px * 1, -px * 11, px, px);
    // Kaki
    ctx.fillStyle = '#212121';
    ctx.fillRect(-px * 3, -px * 2, px * 2, px * 2);
    ctx.fillRect(px, -px * 2, px * 2, px * 2);
    ctx.restore();
}

// ================================================================
// PETA DESA
// ================================================================
function drawMap() {
    ctx.fillStyle = '#7cb342';
    ctx.fillRect(0, 0, W, H);

    // Sawah
    ctx.fillStyle = '#689f38';
    for (let i = 0; i < 5; i++) {
        ctx.fillRect(10, H - 90 + i * 16, 180, 8);
    }

    // Jalan
    ctx.fillStyle = '#c8a165';
    ctx.fillRect(0, 290, W, 80);
    ctx.fillRect(400, 0, 70, H);

    // Sungai
    ctx.fillStyle = '#4fc3f7';
    ctx.beginPath();
    ctx.moveTo(W * 0.78, 0);
    ctx.lineTo(W * 0.86, H);
    ctx.lineTo(W * 0.96, H);
    ctx.lineTo(W * 0.88, 0);
    ctx.fill();

    // Jembatan
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(W * 0.74, 290, W * 0.28, 60);
    ctx.strokeStyle = '#5d4037';
    for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.moveTo(W * 0.74 + i * 22, 290);
        ctx.lineTo(W * 0.74 + i * 22, 350);
        ctx.stroke();
    }

    // Panggung pelaminan + pengantin sunda
    drawPanggung(410, 90);
    drawPengantinSunda(520, 200);

    // Rumah Joglo
    drawJoglo(50, 70);
    drawJoglo(W - 260, H - 180);
    drawJoglo(180, 470);

    // Pohon pisang
    drawBananaTree(160, 250);
    drawBananaTree(320, 250);
    drawBananaTree(W - 120, 200);
    drawBananaTree(W - 80, 430);
    drawBananaTree(60, 450);
    drawBananaTree(350, 560);

    // Lampu taman
    drawLamp(240, 285);
    drawLamp(460, 285);
    drawLamp(580, 370);

    // Warga desa (NPC)
    drawNPC(300, 430, '#1976d2');
    drawNPC(550, 260, '#388e3c');
    drawNPC(700, 500, '#c2185b');
}

function drawJoglo(x, y) {
    ctx.fillStyle = '#5d4037';
    ctx.beginPath();
    ctx.moveTo(x, y + 55);
    ctx.lineTo(x + 45, y);
    ctx.lineTo(x + 125, y);
    ctx.lineTo(x + 170, y + 55);
    ctx.fill();

    ctx.fillStyle = '#d7ccc8';
    ctx.fillRect(x + 20, y + 55, 130, 70);
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(x + 70, y + 75, 30, 50);
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(x + 35, y + 80, 20, 20);
    ctx.fillRect(x + 115, y + 80, 20, 20);
}

function drawPanggung(x, y) {
    // Atap pendopo
    ctx.fillStyle = '#bf360c';
    ctx.beginPath();
    ctx.moveTo(x, y + 45);
    ctx.lineTo(x + 40, y);
    ctx.lineTo(x + 180, y);
    ctx.lineTo(x + 220, y + 45);
    ctx.fill();

    // Tiang
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(x + 15, y + 45, 8, 55);
    ctx.fillRect(x + 197, y + 45, 8, 55);
    ctx.fillRect(x + 100, y + 45, 8, 55);

    // Lantai panggung
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(x + 10, y + 90, 200, 12);

    // Hiasan bunga & pelaminan
    ctx.fillStyle = '#e91e63';
    ctx.fillRect(x + 70, y + 50, 80, 40);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 95, y + 55, 30, 30);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PELAMINAN SUNDA', x + 110, y - 8);
}

function drawBananaTree(x, y) {
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(x - 3, y - 40, 6, 40);
    ctx.fillStyle = '#43a047';
    for (let i = 0; i < 5; i++) {
        const ang = (i - 2) * 0.5;
        ctx.save();
        ctx.translate(x, y - 40);
        ctx.rotate(ang);
        ctx.fillRect(-4, -35, 8, 35);
        ctx.restore();
    }
}

function drawLamp(x, y) {
    ctx.fillStyle = '#455a64';
    ctx.fillRect(x - 2, y - 25, 4, 25);
    ctx.fillStyle = '#ffeb3b';
    ctx.beginPath();
    ctx.arc(x, y - 28, 6, 0, Math.PI * 2);
    ctx.fill();
}

function drawNPC(x, y, color) {
    const px = 3;
    ctx.fillStyle = color;
    ctx.fillRect(x - px * 3, y - px * 8, px * 6, px * 7);
    ctx.fillStyle = '#ffcc80';
    ctx.fillRect(x - px * 2, y - px * 11, px * 4, px * 4);
}

// ================================================================
// GAME LOOP
// ================================================================
function render() {
    if (!window.state.started) {
        requestAnimationFrame(render);
        return;
    }

    updatePosition();
    drawMap();

    const INTERACT_RADIUS = 110;

    POINTS.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 28, 0, Math.PI * 2);
        ctx.fillStyle = p.color + 'cc';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();

        if (window.state.nearPoint && window.state.nearPoint.id === p.id) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, INTERACT_RADIUS, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(255,255,255,0.35)';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        ctx.font = '26px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.icon, p.x, p.y);

        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(p.x - 65, p.y + 32, 130, 22);
        ctx.fillStyle = '#fff';
        ctx.font = '15px VT323, monospace';
        ctx.fillText(p.label, p.x, p.y + 43);
    });

    // Karakter user dengan kostum pilihan
    drawCharacter(ctx, window.state.player.x, window.state.player.y, window.state.gender, window.state.costume);

    let found = null;
    POINTS.forEach(p => {
        const dx = p.x - window.state.player.x;
        const dy = p.y - window.state.player.y;
        if (Math.hypot(dx, dy) < INTERACT_RADIUS) found = p;
    });
    window.state.nearPoint = found;

    const interactBtn = document.getElementById('interact-btn');
    if (interactBtn) {
        if (found && !window.state.activeModal) {
            interactBtn.style.display = 'block';
            interactBtn.textContent = `🚪 Buka ${found.label}`;
        } else {
            interactBtn.style.display = 'none';
        }
    }

    requestAnimationFrame(render);
}

function updatePosition() {
    if (!window.state.started || window.state.activeModal) return;
    const p = window.state.player;
    let dx = 0, dy = 0;
    if (window.state.keys['arrowup'] || window.state.keys['w']) dy -= 1;
    if (window.state.keys['arrowdown'] || window.state.keys['s']) dy += 1;
    if (window.state.keys['arrowleft'] || window.state.keys['a']) dx -= 1;
    if (window.state.keys['arrowright'] || window.state.keys['d']) dx += 1;
    if (dx || dy) {
        const len = Math.hypot(dx, dy);
        p.x += (dx / len) * p.speed;
        p.y += (dy / len) * p.speed;
        p.x = Math.max(30, Math.min(W - 30, p.x));
        p.y = Math.max(60, Math.min(H - 80, p.y));
    }
}

// Tombol interaksi
const interactBtn = document.createElement('button');
interactBtn.id = 'interact-btn';
interactBtn.className = 'btn-pixel';
interactBtn.style.cssText = 'position:absolute; bottom:180px; left:50%; transform:translateX(-50%); z-index:30; display:none;';
document.getElementById('game').appendChild(interactBtn);

interactBtn.addEventListener('click', () => {
    if (window.state.nearPoint) {
        openModal(window.state.nearPoint.id === 'pelaminan' ? 'profil' : window.state.nearPoint.id);
    }
});

// Keyboard
document.addEventListener('keydown', e => {
    window.state.keys[e.key.toLowerCase()] = true;
    if (e.key.toLowerCase() === 'e' && window.state.nearPoint && !window.state.activeModal) {
        openModal(window.state.nearPoint.id === 'pelaminan' ? 'profil' : window.state.nearPoint.id);
    }
    if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase())) {
        e.preventDefault();
    }
});
document.addEventListener('keyup', e => {
    window.state.keys[e.key.toLowerCase()] = false;
});

// Joystick
const joy = document.getElementById('joystick');
const stick = document.getElementById('joystick-stick');
let joyActive = false, joyCenter = { x: 0, y: 0 };

function joyStart(e) {
    joyActive = true;
    const rect = joy.getBoundingClientRect();
    joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    joyMove(e);
}
function joyMove(e) {
    if (!joyActive) return;
    if (e.cancelable) e.preventDefault();
    const t = e.touches ? e.touches[0] : e;
    const dx = t.clientX - joyCenter.x;
    const dy = t.clientY - joyCenter.y;
    const maxR = 40;
    const dist = Math.min(Math.hypot(dx, dy), maxR);
    const ang = Math.atan2(dy, dx);
    const sx = Math.cos(ang) * dist;
    const sy = Math.sin(ang) * dist;
    stick.style.transform = `translate(calc(-50% + ${sx}px), calc(-50% + ${sy}px))`;
    const nx = dx / maxR, ny = dy / maxR;
    window.state.keys['arrowright'] = nx > 0.4;
    window.state.keys['arrowleft']  = nx < -0.4;
    window.state.keys['arrowdown']  = ny > 0.4;
    window.state.keys['arrowup']    = ny < -0.4;
}
function joyEnd() {
    joyActive = false;
    stick.style.transform = 'translate(-50%, -50%)';
    window.state.keys['arrowup'] = window.state.keys['arrowdown'] = false;
    window.state.keys['arrowleft'] = window.state.keys['arrowright'] = false;
}
if (joy) {
    joy.addEventListener('touchstart', joyStart, { passive: false });
    joy.addEventListener('touchmove', joyMove, { passive: false });
    joy.addEventListener('touchend', joyEnd);
    joy.addEventListener('mousedown', joyStart);
    joy.addEventListener('mousemove', joyMove);
    joy.addEventListener('mouseup', joyEnd);
}

// ================================================================
// MODAL MANAGEMENT
// ================================================================
function openModal(id) {
    if (window.state.activeModal) return;
    window.state.activeModal = id;
    const modal = document.getElementById(`${id}-modal`);
    if (!modal) return;
    modal.classList.add('show');
    if (id === 'ucapan') loadUcapan();
}

document.querySelectorAll('.btn-close').forEach(btn => {
    btn.addEventListener('click', () => {
        const modal = btn.closest('.modal');
        if (modal) {
            modal.classList.remove('show');
            window.state.activeModal = null;
        }
    });
});

document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
            window.state.activeModal = null;
        }
    });
});

// ================================================================
// RSVP
// ================================================================
document.getElementById('rsvp-submit')?.addEventListener('click', async () => {
    const nama = document.getElementById('rsvp-nama').value.trim();
    const jumlah = parseInt(document.getElementById('rsvp-jumlah').value) || 1;
    const status = document.getElementById('rsvp-status').value;
    const msg = document.getElementById('rsvp-msg');
    if (!nama) {
        msg.textContent = 'Nama wajib diisi!';
        msg.classList.add('error');
        return;
    }
    try {
        const res = await fetch('/api/rsvp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nama, jumlah, status }),
        });
        const data = await res.json();
        msg.textContent = data.message;
        msg.classList.toggle('error', !data.success);
    } catch (err) {
        msg.textContent = 'Gagal mengirim RSVP.';
        msg.classList.add('error');
    }
});

// ================================================================
// UCAPAN
// ================================================================
document.getElementById('ucapan-submit')?.addEventListener('click', async () => {
    const nama = document.getElementById('ucapan-nama').value.trim();
    const pesan = document.getElementById('ucapan-pesan').value.trim();
    const msg = document.getElementById('ucapan-msg');
    if (!nama || !pesan) {
        msg.textContent = 'Nama dan pesan wajib diisi!';
        msg.classList.add('error');
        return;
    }
    try {
        const res = await fetch('/api/ucapan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nama, pesan }),
        });
        const data = await res.json();
        msg.textContent = data.message;
        msg.classList.toggle('error', !data.success);
        if (data.success) {
            document.getElementById('ucapan-nama').value = '';
            document.getElementById('ucapan-pesan').value = '';
            loadUcapan();
        }
    } catch (err) {
        msg.textContent = 'Gagal mengirim ucapan.';
        msg.classList.add('error');
    }
});

async function loadUcapan() {
    const list = document.getElementById('ucapan-list');
    if (!list) return;
    list.innerHTML = '<p>Memuat...</p>';
    try {
        const res = await fetch('/api/ucapan');
        const data = await res.json();
        if (!data.length) {
            list.innerHTML = '<p style="text-align:center;">Belum ada ucapan.</p>';
            return;
        }
        list.innerHTML = data.map(u => `<div class="ucapan-item"><b>${u.nama}:</b> ${u.pesan}</div>`).join('');
    } catch (err) {
        list.innerHTML = '<p>Gagal memuat ucapan.</p>';
    }
}

// ================================================================
// COUNTDOWN (Kamis, 31 Desember 2025 - 09.00 WIB)
// ================================================================
const TARGET_DATE = new Date('2026-12-31T09:00:00+07:00');

function updateCountdown() {
    const el = document.getElementById('countdown');
    if (!el) return;

    const now = new Date();
    const diff = TARGET_DATE - now;

    if (diff <= 0) {
        el.textContent = 'Selamat menikah! 🎉';
        return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    el.textContent = `${d} Hari : ${h} Jam : ${m} Menit : ${s} Detik`;
}

setInterval(updateCountdown, 1000);
updateCountdown();
// ================================================================
// START
// ================================================================
render();