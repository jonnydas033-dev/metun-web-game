const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 400;
canvas.height = 600;

// Game State
let score = 0;
let lives = 3;
let gameOver = false;
let isPlaying = false;
let soundOn = true;
let speedMultiplier = 1;
let items = [];
let particles = [];

// 📸 সঞ্জয়ের ছবি লোড
const sanjoyImg = new Image();
sanjoyImg.src = 'sanjoy.png';

// Player (Sanjoy)
const player = {
    x: canvas.width / 2 - 35,
    y: canvas.height - 80,
    width: 70,  // সাইজ প্রয়োজন অনুযায়ী ছোট/বড় করতে পারেন
    height: 70
};

// Item Types with Probabilities
const itemTypes = [
    { type: 'cig', emoji: '🚬', points: 10, life: 0 },
    { type: 'apple', emoji: '🍎', points: 0, life: -1 },
    { type: 'banana', emoji: '🍌', points: 0, life: -1 }
];

// Controls (Mouse & Touch)
function movePlayer(e) {
    if (!isPlaying) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    player.x = clientX - rect.left - player.width / 2;
    
    // Canvas Border Restriction
    if (player.x < 0) player.x = 0;
    if (player.x > canvas.width - player.width) player.x = canvas.width - player.width;
}

canvas.addEventListener("mousemove", movePlayer);
canvas.addEventListener("touchmove", movePlayer);

// Random Item Generator based on percentage
function getRandomItem() {
    const rand = Math.random() * 100;
    if (rand < 50) return itemTypes[0];      // 50% Cigarette
    else if (rand < 75) return itemTypes[1]; // 25% Apple
    else return itemTypes[2];               // 25% Banana
}

// Spawn Items
function spawnItem() {
    if (!isPlaying || gameOver) return;
    const itemData = getRandomItem();
    items.push({
        ...itemData,
        x: Math.random() * (canvas.width - 30),
        y: -30,
        speed: (2.5 + Math.random() * 2) * speedMultiplier
    });
    
    let spawnRate = Math.max(400, 1000 - score * 5);
    setTimeout(spawnItem, spawnRate);
}

// Particle Effect
function createParticles(x, y, color) {
    for (let i = 0; i < 10; i++) {
        particles.push({
            x: x, y: y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            radius: Math.random() * 4 + 2,
            color: color,
            alpha: 1
        });
    }
}

// Update UI
function updateUI() {
    document.getElementById("score").innerText = `Score: ${score}`;
    document.getElementById("lives").innerText = "❤️ ".repeat(Math.max(0, lives));
}

// Game Loop
function update() {
    if (!isPlaying || gameOver) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 🎨 ব্যাকগ্রাউন্ড ওয়াটারমার্ক (Developer: Ni_Loy)
    ctx.save();
    ctx.font = "bold 20px Arial";
    ctx.fillStyle = "rgba(255, 255, 255, 0.15)"; // হালকা ঝাপসা স্টাইল
    ctx.textAlign = "center";
    ctx.fillText("Developer: Ni_Loy", canvas.width / 2, canvas.height / 2);
    ctx.restore();

    // 📸 Draw Player Image (ইমোজির বদলে ছবি)
    ctx.drawImage(sanjoyImg, player.x, player.y, player.width, player.height);

    // Items Logic
    for (let i = items.length - 1; i >= 0; i--) {
        let item = items[i];
        item.y += item.speed;

        // Draw Item
        ctx.font = "30px Arial";
        ctx.fillText(item.emoji, item.x, item.y);

        // Collision Check
        if (
            item.y >= player.y - 10 &&
            item.x + 30 >= player.x &&
            item.x <= player.x + player.width
        ) {
            if (item.type === 'cig') {
                score += item.points;
                createParticles(item.x, item.y, "#f39c12");
            } else {
                lives += item.life;
                createParticles(item.x, item.y, "#e74c3c");
            }

            speedMultiplier = 1 + (score / 100) * 0.3;
            updateUI();
            items.splice(i, 1);

            if (lives <= 0) endGame();
            continue;
        }

        if (item.y > canvas.height) items.splice(i, 1);
    }

    // Particles Render
    particles.forEach((p, index) => {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.03;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        if (p.alpha <= 0) particles.splice(index, 1);
    });

    requestAnimationFrame(update);
}

// Game States Control
function startGame() {
    score = 0;
    lives = 3;
    speedMultiplier = 1;
    items = [];
    particles = [];
    gameOver = false;
    isPlaying = true;

    updateUI();
    document.getElementById("start-screen").classList.add("hide");
    document.getElementById("game-over-screen").classList.add("hide");

    spawnItem();
    requestAnimationFrame(update);
}

function endGame() {
    gameOver = true;
    isPlaying = false;
    document.getElementById("final-score").innerText = `Your Score: ${score}`;
    document.getElementById("game-over-screen").classList.remove("hide");
}

// Sound Toggle Button
document.getElementById("sound-btn").addEventListener("click", () => {
    soundOn = !soundOn;
    document.getElementById("sound-btn").innerText = `🔊 Sound: ${soundOn ? 'ON' : 'OFF'}`;
});

document.getElementById("start-btn").addEventListener("click", startGame);
document.getElementById("restart-btn").addEventListener("click", startGame);