const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 1000;
canvas.height = 500;

// ================= CONTROLE DE ESTADO =================
let gameStarted = false;

function startGame() {
    document.getElementById("startScreen").classList.add("hidden");
    gameStarted = true;
}

// ================= IMAGENS =================
const playerImg = new Image();
playerImg.src = "player.png";

const enemyImg = new Image();
enemyImg.src = "enemy.png";

const ringImg = new Image();
ringImg.src = "ring.png";

const flowerImg = new Image();
flowerImg.src = "flower.png";

const heartImg = new Image();
heartImg.src = "heart.png";

// ================= MUNDO =================
const worldWidth = 3000;
const groundY = 420;

// ================= PLAYER =================
const player = {
    x: 200,
    y: groundY,
    w: 70,
    h: 70,
    speed: 5,
    dx: 0,
    dy: 0,
    jumping: false
};

const gravity = 0.8;

// ================= CAMERA =================
let cameraX = 0;

// ================= CONTROLES =================
let keys = {};

document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// MOBILE
function moveLeft() { player.dx = -player.speed * 2; }
function moveRight() { player.dx = player.speed * 2; }
function jump() {
    if (!player.jumping && gameStarted) {
        player.dy = -15;
        player.jumping = true;
    }
}

// ================= ITENS =================
let items = [
    { x: 600, y: groundY, type: "flower", collected: false },
    { x: 1400, y: groundY, type: "heart", collected: false },
    { x: 2500, y: groundY, type: "ring", collected: false }
];

// ================= INIMIGOS =================
let enemies = [
    { x: 1000, y: groundY, w: 60, h: 60, dir: 1 },
    { x: 2000, y: groundY, w: 60, h: 60, dir: -1 }
];

// ================= GAME =================
let collected = 0;
let gameOver = false;
let win = false;

// ================= UPDATE =================
function update() {
    if (!gameStarted) return;
    if (gameOver || win) return;

    // teclado
    if (keys["ArrowLeft"]) player.dx = -player.speed;
    else if (keys["ArrowRight"]) player.dx = player.speed;
    else player.dx = 0;

    // movimento
    player.x += player.dx;
    player.y += player.dy;
    player.dy += gravity;

    if (player.y >= groundY) {
        player.y = groundY;
        player.dy = 0;
        player.jumping = false;
    }

    // limites
    if (player.x < 0) player.x = 0;
    if (player.x > worldWidth - player.w) {
        player.x = worldWidth - player.w;
    }

    // CAMERA SUAVE
    let target = player.x - canvas.width / 2;
    cameraX += (target - cameraX) * 0.1;

    if (cameraX < 0) cameraX = 0;
    if (cameraX > worldWidth - canvas.width) {
        cameraX = worldWidth - canvas.width;
    }

    // itens
    items.forEach(item => {
        if (!item.collected &&
            player.x < item.x + 50 &&
            player.x + player.w > item.x &&
            player.y < item.y + 50 &&
            player.y + player.h > item.y) {

            item.collected = true;
            collected++;
            showItem(item.type);

            if (item.type === "ring") win = true;
        }
    });

    // inimigos
    enemies.forEach(e => {
        e.x += e.dir * 2;

        if (e.x < 0 || e.x > worldWidth - e.w) {
            e.dir *= -1;
        }

        if (
            player.x < e.x + e.w &&
            player.x + player.w > e.x &&
            player.y < e.y + e.h &&
            player.y + player.h > e.y
        ) {
            gameOver = true;
        }
    });
}

// ================= EFEITO ITEM =================
function showItem(type) {
    const img = document.createElement("img");
    img.src = type + ".png";

    img.style.position = "fixed";
    img.style.top = "50%";
    img.style.left = "50%";
    img.style.transform = "translate(-50%, -50%) scale(0)";
    img.style.transition = "0.3s";
    img.style.width = "200px";
    img.style.zIndex = "999";

    document.body.appendChild(img);

    setTimeout(() => img.style.transform = "translate(-50%, -50%) scale(1)", 50);
    setTimeout(() => img.remove(), 1500);
}

// ================= DRAW =================
function draw() {
    if (!gameStarted) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // fundo
    ctx.fillStyle = "#0b1d3a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // chão
    ctx.fillStyle = "#2c3e50";
    ctx.fillRect(0, groundY + 70, canvas.width, 50);

    ctx.save();
    ctx.translate(-cameraX, 0);

    // player
    ctx.drawImage(playerImg, player.x, player.y, player.w, player.h);

    // itens
    items.forEach(item => {
        if (!item.collected) {
            let img = item.type === "flower" ? flowerImg :
                      item.type === "heart" ? heartImg : ringImg;

            ctx.drawImage(img, item.x, item.y, 50, 50);
        }
    });

    // inimigos
    enemies.forEach(e => {
        ctx.drawImage(enemyImg, e.x, e.y, e.w, e.h);
    });

    ctx.restore();

    // HUD
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("Itens: " + collected, 20, 30);

    if (gameOver) {
        ctx.fillStyle = "red";
        ctx.font = "40px Arial";
        ctx.fillText("Game Over 💔", 350, 250);
    }

    if (win) {
        ctx.fillStyle = "pink";
        ctx.font = "40px Arial";
        ctx.fillText("Final feliz 💍❤️", 320, 250);
    }
}

// ================= LOOP =================
function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

loop();