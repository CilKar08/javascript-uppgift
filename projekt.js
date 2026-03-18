// ------------ Setup ------------
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;  // Fast storlek är ofta lättare för speldesign
// göra canvas lite kortare så poänginte täcks av webbläsarfliken
canvas.height = 500;

// Inställningar för svårighetsgrad 
let difficulty = {
    speed: 5,
    enemyCount: 3
};

// speltillstånd
let gameOverFlag = false;
let startTime = 0; // timestamp när spelet körs
let score = 0; // poäng baserat på överlevnadstid

// fiender
let enemies = [];

function createEnemy(x, y, size, speedX, speedY, color) {
    return { x, y, size, speedX, speedY, baseSpeedX: speedX, baseSpeedY: speedY, color };
}

// ------------ Klasser ------------
class Player {
    constructor(x, y, size, color) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.color = color;
        this.speed = difficulty.speed;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
    }

    update(keys) {
        if (keys.ArrowLeft && this.x > 0) this.x -= this.speed;
        if (keys.ArrowRight && this.x + this.size < canvas.width) this.x += this.speed;
        if (keys.ArrowUp && this.y > 0) this.y -= this.speed;
        if (keys.ArrowDown && this.y + this.size < canvas.height) this.y += this.speed;
    }
}

// Skapa spelaren
const player = new Player(canvas.width / 2, canvas.height / 2, 20, "#00f2ff");

// ------------ Kontroller ------------
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    ArrowDown: false
};

window.addEventListener("keydown", (e) => { if (keys.hasOwnProperty(e.key)) keys[e.key] = true; });
window.addEventListener("keyup", (e) => { if (keys.hasOwnProperty(e.key)) keys[e.key] = false; });

// ------------ Gameloop ------------
function animate() {
    // Om spelet är slut, sluta uppdatera men fortsätt rita sista bilden
    if (gameOverFlag) return;

    // 1. Rensa skärmen
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Uppdatera objekt
    player.update(keys);
    updateEnemies();

    // 3. Rita objekt
    player.draw();
    enemies.forEach(e => drawEnemy(e));

    // 4. Rita score
    ctx.fillStyle = '#000';
    ctx.font = '20px Arial';
    ctx.fillText('Poäng: ' + score, 10, 30);

    requestAnimationFrame(animate);
}

// ------------ Menu / start logic ------------
function startGame() {
    // Dölj menyn
    const ui = document.getElementById('ui-layer');
    if (ui) ui.style.display = 'none';

    // uppdatera hastighet baserat på svårighetsval
    const diffSelect = document.getElementById('difficultySelect');
    if (diffSelect) {
        const val = diffSelect.value;
        if (val === 'easy') {
            difficulty.speed = 5;
            difficulty.enemyCount = 3;
        } else if (val === 'hard') {
            difficulty.speed = 10;
            difficulty.enemyCount = 6;
        }
        player.speed = difficulty.speed;
    }

    // skapa fiender enligt svårighetsgrad
    enemies = [];
    for (let i = 0; i < difficulty.enemyCount; i++) {
        enemies.push(createEnemy(
            Math.random() * (canvas.width - 30),
            Math.random() * (canvas.height - 30),
            30,
            (Math.random() - 0.5) * 4,
            (Math.random() - 0.5) * 4,
            'red'
        ));
    }

    gameOverFlag = false;
    startTime = Date.now();
    score = 0;

    // starta loop
    animate();
}

window.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('startBtn');
    if (startBtn) {
        startBtn.addEventListener('click', startGame);
    }

    const restartBtn = document.getElementById('restartBtn');
    if (restartBtn) {
        restartBtn.addEventListener('click', () => {
            const overlay = document.getElementById('gameOverScreen');
            if (overlay) overlay.style.display = 'none';
            // Just show menu, don't start game
        });
    }
});


// uppdatera fiendernas rörelse och kontrollera krockar
function updateEnemies() {
    const elapsed = (Date.now() - startTime) / 1000; // sekunder
    const speedMultiplier = 1 + elapsed * 0.1; // 10 % snabbare per sekund
    enemies.forEach(enemy => {
        // öka hastigheten gradvis baserat på starttid
        enemy.speedX = enemy.baseSpeedX * speedMultiplier;
        enemy.speedY = enemy.baseSpeedY * speedMultiplier;

        enemy.x += enemy.speedX;
        enemy.y += enemy.speedY;
        if (enemy.x < 0 || enemy.x + enemy.size > canvas.width) {
            enemy.baseSpeedX = -enemy.baseSpeedX;
        }
        if (enemy.y < 0 || enemy.y + enemy.size > canvas.height) {
            enemy.baseSpeedY = -enemy.baseSpeedY;
        }
    });

    // uppdatera poäng baserat på överlevnadstid
    score = Math.floor(elapsed * 10); // 10 poäng per sekund

    checkCollisions();
}

function drawEnemy(enemy) {
    ctx.fillStyle = enemy.color;
    ctx.fillRect(enemy.x, enemy.y, enemy.size, enemy.size);
}

// kontrollera om spelaren kolliderar med någon fiende
function checkCollisions() {
    enemies.forEach(enemy => {
        if (player.x < enemy.x + enemy.size &&
            player.x + player.size > enemy.x &&
            player.y < enemy.y + enemy.size &&
            player.y + player.size > enemy.y) {
            gameOver();
        }
    });
}

function gameOver() {
    if (gameOverFlag) return;
    gameOverFlag = true;
    const finalScore = score;
    showGameOver(finalScore);
}

function showGameOver(finalScore) {
    const overlay = document.getElementById('gameOverScreen');
    const scoreText = document.getElementById('finalScoreText');
    if (scoreText) scoreText.textContent = 'Poäng: ' + finalScore;
    if (overlay) overlay.style.display = 'flex';
    // visa även menyn så att svårighetsinställning går att ändra före restart
    const ui = document.getElementById('ui-layer');
    if (ui) ui.style.display = '';
}
