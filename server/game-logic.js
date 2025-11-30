const Player = require('./player');

class Game {
    constructor(io) {
        this.io = io;
        this.players = {};
        this.mapWidth = 800;
        this.mapHeight = 600;
        this.tickRate = 60; // 60 updates per second
        this.interval = null;
    }

    start() {
        this.interval = setInterval(() => {
            this.update();
            this.broadcast();
        }, 1000 / this.tickRate);
    }

    addPlayer(socketId) {
        this.players[socketId] = new Player(socketId);
    }

    removePlayer(socketId) {
        delete this.players[socketId];
    }

    handleInput(socketId, input) {
        const player = this.players[socketId];
        if (!player) return;

        // Basic movement logic
        // In a real authoritative server, we'd validate the delta time and speed
        // For this simple version, we trust the input direction but enforce speed

        let dx = 0;
        let dy = 0;

        if (input.left) dx -= player.speed;
        if (input.right) dx += player.speed;
        if (input.up) dy -= player.speed;
        if (input.down) dy += player.speed;

        // Normalize diagonal movement
        if (dx !== 0 && dy !== 0) {
            const factor = 1 / Math.sqrt(2);
            dx *= factor;
            dy *= factor;
        }

        player.x += dx;
        player.y += dy;

        // Boundary checks
        player.x = Math.max(0, Math.min(this.mapWidth - player.size, player.x));
        player.y = Math.max(0, Math.min(this.mapHeight - player.size, player.y));
    }

    update() {
        // Check collisions
        const playerIds = Object.keys(this.players);
        for (let i = 0; i < playerIds.length; i++) {
            for (let j = i + 1; j < playerIds.length; j++) {
                const p1 = this.players[playerIds[i]];
                const p2 = this.players[playerIds[j]];

                if (this.checkCollision(p1, p2)) {
                    this.handleTag(p1, p2);
                }
            }
        }
    }

    checkCollision(p1, p2) {
        return (
            p1.x < p2.x + p2.size &&
            p1.x + p1.size > p2.x &&
            p1.y < p2.y + p2.size &&
            p1.y + p1.size > p2.y
        );
    }

    handleTag(p1, p2) {
        // Randomly decide who tagged who if it's a head-on collision, 
        // or maybe based on velocity? For simplicity, let's say the moving player tags the stationary one,
        // or just random if both moving.
        // Actually, let's make it so the one who moved LAST (attacker) wins? 
        // Or simpler: Random for now to avoid complexity, or just p1 tags p2.

        // Better mechanic: Cooldowns?
        // Let's just respawn BOTH if they collide head on? 
        // Or p1 tags p2.

        // Let's implement a simple "It" mechanic? No, the prompt says "tag each other".
        // Let's just give point to p1 and respawn p2 for now.

        p1.score++;
        p2.respawn();

        this.io.emit('tag', { tagger: p1.id, tagged: p2.id });
    }

    broadcast() {
        this.io.emit('state', { players: this.players });
    }
}

module.exports = Game;
