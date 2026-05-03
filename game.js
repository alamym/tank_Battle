const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const startBtn = document.getElementById('start-btn');

let score = 0;
let lives = 3;
let gameRunning = false;

const TANK_SIZE = 40;
const BULLET_SIZE = 5;
const ENEMY_SPEED = 2;
const PLAYER_SPEED = 3;

class Bullet {
    constructor(x, y, dx, dy, color) {
        this.x = x;
        this.y = y;
        this.dx = dx;
        this.dy = dy;
        this.color = color;
        this.active = true;
    }

    update() {
        this.x += this.dx;
        this.y += this.dy;
        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
            this.active = false;
        }
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, BULLET_SIZE, 0, Math.PI * 2);
        ctx.fill();
    }
}

class Tank {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.direction = 'up';
        this.bullets = [];
    }

    draw() {
        ctx.fillStyle = this.color;
        // Body
        ctx.fillRect(this.x, this.y, TANK_SIZE, TANK_SIZE);

        // Barrel
        ctx.fillStyle = '#999';
        switch(this.direction) {
            case 'up':
                ctx.fillRect(this.x + TANK_SIZE/2 - 2, this.y - 10, 4, 15);
                break;
            case 'down':
                ctx.fillRect(this.x + TANK_SIZE/2 - 2, this.y + TANK_SIZE - 5, 4, 15);
                break;
            case 'left':
                ctx.fillRect(this.x - 10, this.y + TANK_SIZE/2 - 2, 15, 4);
                break;
            case 'right':
                ctx.fillRect(this.x + TANK_SIZE - 5, this.y + TANK_SIZE/2 - 2, 15, 4);
                break;
        }

        this.bullets.forEach(b => b.draw());
    }

    shoot() {
        let dx = 0, dy = 0;
        let bx = this.x + TANK_SIZE/2;
        let by = this.y + TANK_SIZE/2;

        switch(this.direction) {
            case 'up': dy = -5; break;
            case 'down': dy = 5; break;
            case 'left': dx = -5; break;
            case 'right': dx = 5; break;
        }
        this.bullets.push(new Bullet(bx, by, dx, dy, this.color === 'green' ? 'white' : 'red'));
    }
}

const player = new Tank(canvas.width / 2, canvas.height - 60, 'green');
let enemies = [];

function spawnEnemy() {
    if (enemies.length < 5) {
        const x = Math.random() * (canvas.width - TANK_SIZE);
        enemies.push(new Tank(x, 20, 'red'));
    }
}

const keys = {};
window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

function update() {
    if (!gameRunning) return;

    if (keys['ArrowUp'] || keys['KeyW']) {
        player.y -= PLAYER_SPEED;
        player.direction = 'up';
    } else if (keys['ArrowDown'] || keys['KeyS']) {
        player.y += PLAYER_SPEED;
        player.direction = 'down';
    } else if (keys['ArrowLeft'] || keys['KeyA']) {
        player.x -= PLAYER_SPEED;
        player.direction = 'left';
    } else if (keys['ArrowRight'] || keys['KeyD']) {
        player.x += PLAYER_SPEED;
        player.direction = 'right';
    }

    if (keys['Space']) {
        if (player.bullets.length < 3) {
            player.shoot();
            keys['Space'] = false; // Prevent rapid fire
        }
    }

    // Keep player in bounds
    player.x = Math.max(0, Math.min(canvas.width - TANK_SIZE, player.x));
    player.y = Math.max(0, Math.min(canvas.height - TANK_SIZE, player.y));

    player.bullets.forEach((b, index) => {
        b.update();
        if (!b.active) player.bullets.splice(index, 1);
    });

    enemies.forEach((enemy, eIndex) => {
        // Simple AI: move down and random turn
        enemy.y += ENEMY_SPEED / 2;
        if (Math.random() < 0.01) {
            const dirs = ['up', 'down', 'left', 'right'];
            enemy.direction = dirs[Math.floor(Math.random() * dirs.length)];
        }

        if (enemy.y > canvas.height) {
            enemies.splice(eIndex, 1);
            return;
        }

        // Bullet collisions
        player.bullets.forEach((b, bIndex) => {
            if (b.x > enemy.x && b.x < enemy.x + TANK_SIZE &&
                b.y > enemy.y && b.y < enemy.y + TANK_SIZE) {
                enemies.splice(eIndex, 1);
                player.bullets.splice(bIndex, 1);
                score += 10;
                scoreElement.textContent = score;
            }
        });
    });

    if (Math.random() < 0.02) spawnEnemy();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    player.draw();
    enemies.forEach(e => e.draw());
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

startBtn.addEventListener('click', () => {
    gameRunning = true;
    startBtn.style.display = 'none';
    gameLoop();
});
