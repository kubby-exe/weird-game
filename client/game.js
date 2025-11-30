const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const leaderboard = document.getElementById('leaderboard');

let players = {};
const inputs = { up: false, down: false, left: false, right: false };

// Input handling
document.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    switch (e.key.toLowerCase()) {
        case 'w': case 'arrowup': inputs.up = true; break;
        case 's': case 'arrowdown': inputs.down = true; break;
        case 'a': case 'arrowleft': inputs.left = true; break;
        case 'd': case 'arrowright': inputs.right = true; break;
    }
    sendInput(inputs);
});

document.addEventListener('keyup', (e) => {
    switch (e.key.toLowerCase()) {
        case 'w': case 'arrowup': inputs.up = false; break;
        case 's': case 'arrowdown': inputs.down = false; break;
        case 'a': case 'arrowleft': inputs.left = false; break;
        case 'd': case 'arrowright': inputs.right = false; break;
    }
    sendInput(inputs);
});

// Socket events
socket.on('state', (state) => {
    for (const id in state.players) {
        const serverPlayer = state.players[id];
        if (!players[id]) {
            players[id] = serverPlayer;
        } else {
            // Update target properties for interpolation
            players[id].targetX = serverPlayer.x;
            players[id].targetY = serverPlayer.y;
            players[id].score = serverPlayer.score;
            players[id].color = serverPlayer.color;
            players[id].username = serverPlayer.username;

            // If the jump is too large (respawn), snap immediately
            const dist = Math.hypot(players[id].x - serverPlayer.x, players[id].y - serverPlayer.y);
            if (dist > 100) {
                players[id].x = serverPlayer.x;
                players[id].y = serverPlayer.y;
            }
        }
    }

    // Remove disconnected players
    for (const id in players) {
        if (!state.players[id]) {
            delete players[id];
        }
    }

    updateLeaderboard();
});

// Particle System
const particles = [];

function createParticles(x, y, color) {
    for (let i = 0; i < 10; i++) {
        particles.push({
            x: x + 10,
            y: y + 10,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 1.0,
            color: color
        });
    }
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.05;
        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }
}

function drawParticles() {
    for (const p of particles) {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 4, 4);
        ctx.globalAlpha = 1.0;
    }
}

socket.on('tag', (data) => {
    // Hit flash
    if (data.tagged === socket.id) {
        canvas.classList.add('hit-flash');
        setTimeout(() => canvas.classList.remove('hit-flash'), 100);
    }

    // Particles
    const taggedPlayer = players[data.tagged];
    if (taggedPlayer) {
        createParticles(taggedPlayer.x, taggedPlayer.y, taggedPlayer.color);
    }
});

function updateLeaderboard() {
    const sortedPlayers = Object.values(players).sort((a, b) => b.score - a.score);
    leaderboard.innerHTML = sortedPlayers.map(p => `
    <li>
      <span style="color: ${p.color}">${p.username}</span>
      <span>${p.score}</span>
    </li>
  `).join('');
}

// Render loop
function render() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    updateParticles();
    drawParticles();

    for (const id in players) {
        const p = players[id];

        // Interpolation
        if (p.targetX !== undefined) {
            p.x += (p.targetX - p.x) * 0.2;
            p.y += (p.targetY - p.y) * 0.2;
        }

        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 20, 20);

        // Draw username
        ctx.fillStyle = '#fff';
        ctx.font = '10px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.fillText(p.username, p.x + 10, p.y - 10);

        // Draw "Me" indicator
        if (id === socket.id) {
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.strokeRect(p.x - 2, p.y - 2, 24, 24);
        }
    }

    requestAnimationFrame(render);
}

render();
