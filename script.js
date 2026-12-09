// ==============================
// NEON PONG - The code :)
// ==============================
const canvas = document.getElementById("pongCanvas");
const ctx = canvas.getContext("2d");
const confettiCanvas = document.getElementById("confettiCanvas");
const confettiCtx = confettiCanvas.getContext("2d");
let confettiParticles = [];
const confettiColors = [
    "#55B9AD",
    "#8885C5",
    "#A9A4E8",
    "#527FAD",
    "#F0F0F5"
];
function createConfetti() {
    confettiParticles = [];

    for (let i = 0; i < 150; i++) {
        confettiParticles.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * -window.innerHeight,
            size: Math.random() * 8 + 4,
            speedY: Math.random() * 4 + 2,
            speedX: Math.random() * 4 - 2,
            color: confettiColors[
                Math.floor(Math.random() * confettiColors.length)
            ],
            rotation: Math.random() * 360
        });
    }
}
function animateConfetti() {
    confettiCtx.clearRect(
        0, 0,
        confettiCanvas.width,
        confettiCanvas.height
    );

    confettiParticles.forEach((particle, index) => {
        particle.y += particle.speedY;
        particle.x += particle.speedX;
        particle.rotation += 3;

        confettiCtx.save();

        confettiCtx.translate(particle.x, particle.y);
        confettiCtx.rotate(particle.rotation * Math.PI / 180);

        confettiCtx.fillStyle = particle.color;
        confettiCtx.fillRect(
            -particle.size / 2,
            -particle.size / 2,
            particle.size,
            particle.size
        );

        confettiCtx.restore();

        if (particle.y > confettiCanvas.height) {
            confettiParticles.splice(index, 1);
        }
    });

    if (confettiParticles.length > 0) {
        requestAnimationFrame(animateConfetti);
    }
}
// HTML elements
const score1Element = document.getElementById("score1");
const score2Element = document.getElementById("score2");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");
const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");
// ==============================
// GAME MODE SELECTOR(BOT vs HUMAN or HUMAN vs HUMAN, GOT HELP FROM AI)
// ==============================
const modeSelector = document.createElement("div");
modeSelector.style.display = "flex";
modeSelector.style.justifyContent = "center";
modeSelector.style.gap = "15px";
modeSelector.style.margin = "20px 0";
modeSelector.style.flexWrap = "wrap";
function createModeButton(label, mode) {
    const button = document.createElement("button");

    button.textContent = label;

    button.style.padding = "12px 20px";
    button.style.border = "2px solid #8885C5";
    button.style.borderRadius = "8px";
    button.style.background = "#292F55";
    button.style.color = "#F0F0F5";
    button.style.fontWeight = "bold";
    button.style.cursor = "pointer";
    button.style.transition = "0.2s";

    button.addEventListener("click", () => {
        gameMode = mode;

        updateModeButtons();
    });

    modeSelector.appendChild(button);

    return button;
}

const botModeBtn = createModeButton(
    "BOT vs HUMAN",
    "bot"
);

const humanModeBtn = createModeButton(
    "HUMAN vs HUMAN",
    "human"
);

function updateModeButtons() {
    botModeBtn.style.background =
        gameMode === "bot" ? "#8885C5" : "#292F55";

    humanModeBtn.style.background =
        gameMode === "human" ? "#8885C5" : "#292F55";

    botModeBtn.style.borderColor =
        gameMode === "bot" ? "#A9A4E8" : "#8885C5";

    humanModeBtn.style.borderColor =
        gameMode === "human" ? "#A9A4E8" : "#8885C5";
}

// Place the selector above the Play button.
playBtn.parentElement.insertBefore(
    modeSelector,
    playBtn
);
// Canvas dimensions
const WIDTH = canvas.width;
const HEIGHT = canvas.height;
// Game settings
const WINNING_SCORE = 10;
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 100;
const PADDLE_SPEED = 420;
const BALL_RADIUS = 9;
const BOOST_MULTIPLIER = 1.5;
const BOOST_DURATION = 3000;
const BOOST_COOLDOWN = 10000;
const FAKE_BALL_DURATION = 4000;
const FAKE_BALL_COOLDOWN = 10000;
// BOT SETTINGS(IMPORTANT: DO NOT CHANGE THESE VALUES)
const BOT_SPEED = 300;
const BOT_REACTION_INTERVAL = 0.15;
const BOT_ERROR = 65;
// Game state
let score1 = 0;
let score2 = 0;
let gameState = "ready";
let gameMode = null;
// Bot state
let botDecisionTimer = 0;
let botTargetY = HEIGHT / 2;
let lastTime = 0;
let animationId = null;
let boostActive = false;
let boostCooldown = false;
let boostTimer = 0;
let boostCooldownTimer = 0;
let originalBallSpeed = 0;
let fakeBallTimer = 0;
let fakeBallCooldownTimer = 0;
let fakeBallCooldown = false;
// Keyboard input
const keys = {};
// Paddle objects
const player1 = {
x: 30,
y: HEIGHT / 2 - PADDLE_HEIGHT / 2,
width: PADDLE_WIDTH,
height: PADDLE_HEIGHT,
color: "#55B9AD"
};
const player2 = {
x: WIDTH - 30 - PADDLE_WIDTH,
y: HEIGHT / 2 - PADDLE_HEIGHT / 2,
width: PADDLE_WIDTH,
height: PADDLE_HEIGHT,
color: "#ffffff"
};
// Ball object
const ball = {
x: WIDTH / 2,
y: HEIGHT / 2,
radius: BALL_RADIUS,
speed: 380,
velocityX: 380,
velocityY: 160,
color: "#39ff88"
};
 // Fake Ball (Decoy)
const fakeBall = {
    x: WIDTH * 0.25,
    y: HEIGHT * 0.5,
    radius: BALL_RADIUS,
    velocityX: 0,
    velocityY: 0,
    color: ball.color,
    active: false,
    activated: false
};
// Speedup Boost Power-Up
const speedBoost = {
    x: WIDTH * 0.25,
    y: HEIGHT * 0.25,
    radius: 14,
    active: false
};
function randomizePowerUpPositions() {
    speedBoost.x = Math.random() * (WIDTH - 160) + 80;
    speedBoost.y = Math.random() * (HEIGHT - 120) + 60;

    fakeBall.x = Math.random() * (WIDTH - 160) + 80;
    fakeBall.y = Math.random() * (HEIGHT - 120) + 60;

    const dx = fakeBall.x - speedBoost.x;
    const dy = fakeBall.y - speedBoost.y;

    if (Math.sqrt(dx * dx + dy * dy) < 120) {
        fakeBall.x = WIDTH * 0.75;
        fakeBall.y = HEIGHT * 0.75;
    }
}
function drawSpeedBoost() {
    if (!speedBoost.active) return;

    ctx.save();

    // Glowing circular background
    ctx.shadowColor = "#A9A4E8";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "#8885C5";

    ctx.beginPath();
    ctx.arc(
        speedBoost.x,
        speedBoost.y,
        speedBoost.radius,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Lightning bolt
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#F0F0F5";
    ctx.beginPath();
    ctx.moveTo(speedBoost.x + 3, speedBoost.y - 10);
    ctx.lineTo(speedBoost.x - 5, speedBoost.y + 1);
    ctx.lineTo(speedBoost.x, speedBoost.y + 1);
    ctx.lineTo(speedBoost.x - 3, speedBoost.y + 10);
    ctx.lineTo(speedBoost.x + 6, speedBoost.y - 2);
    ctx.lineTo(speedBoost.x + 1, speedBoost.y - 2);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}
// ==============================
// DRAWING FUNCTIONS
// ==============================
function drawCourt() {
ctx.clearRect(0, 0, WIDTH, HEIGHT);
// Background
ctx.fillStyle = "#292F55";
ctx.fillRect(0, 0, WIDTH, HEIGHT);
// Subtle court border
ctx.strokeStyle = "rgba(85, 185, 173, 0.15)";
ctx.lineWidth = 2;
ctx.strokeRect(15, 15, WIDTH - 30, HEIGHT - 30);
// Center dividing line
ctx.save();
ctx.setLineDash([12, 14]);
ctx.strokeStyle = "rgba(85, 185, 173, 0.45)";
ctx.lineWidth = 3;
ctx.beginPath();
ctx.moveTo(WIDTH / 2, 15);
ctx.lineTo(WIDTH / 2, HEIGHT - 15);
ctx.stroke();
ctx.restore();
// Center circle
ctx.beginPath();
ctx.arc(WIDTH / 2, HEIGHT / 2, 65, 0, Math.PI * 2);
ctx.strokeStyle = "rgba(136, 133, 197, 0.2)";
ctx.lineWidth = 2;
ctx.stroke();
}
function drawPaddle(paddle) {
ctx.save();
ctx.shadowColor = paddle.color;
ctx.shadowBlur = 18;
ctx.fillStyle = paddle.color;
ctx.beginPath();
ctx.roundRect(
paddle.x,
paddle.y,
paddle.width,
paddle.height,
5
);
ctx.fill();
ctx.restore();
}
function drawBall() {
ctx.save();
ctx.shadowColor = ball.color;
ctx.shadowBlur = 25;
ctx.fillStyle = ball.color;
ctx.beginPath();
ctx.arc(
ball.x,
ball.y,
ball.radius,
0,
Math.PI * 2
);
ctx.fill();
ctx.restore();
}
function drawFakeBall() {
    if (!fakeBall.active) return;

    ctx.save();

    ctx.shadowColor = fakeBall.color;
    ctx.shadowBlur = 25;
    ctx.fillStyle = fakeBall.color;

    ctx.beginPath();
    ctx.arc(
        fakeBall.x,
        fakeBall.y,
        fakeBall.radius,
        0,
        Math.PI * 2
    );

    ctx.fill();
    ctx.restore();
}
function drawGame() {
    drawCourt();
    drawPaddle(player1);
    drawPaddle(player2);
    drawSpeedBoost();
    drawFakeBall();
    drawBall();
}
// ==============================
// BALL MOVEMENT
// ==============================
function resetBall(direction = 1) {
ball.x = WIDTH / 2;
ball.y = HEIGHT / 2;
ball.speed = 380;
// Serve toward the player who conceded a point.
ball.velocityX = ball.speed * direction;
// Randomize the vertical angle slightly.
ball.velocityY = (Math.random() * 2 - 1) * 180;
}
function activateSpeedBoost() {
    if (!speedBoost.active || boostCooldown) return;

    speedBoost.active = false;
    boostActive = true;
    boostTimer = BOOST_DURATION / 1000;

    boostCooldown = true;
    boostCooldownTimer = BOOST_COOLDOWN / 1000;

    ball.velocityX *= BOOST_MULTIPLIER;
    ball.velocityY *= BOOST_MULTIPLIER;
}
function updateSpeedBoost(deltaTime) {
    // Check whether the ball collected the power-up.
    if (speedBoost.active) {
        const dx = ball.x - speedBoost.x;
        const dy = ball.y - speedBoost.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < ball.radius + speedBoost.radius) {
            activateSpeedBoost();
        }
    }

    // Update the temporary speed boost.
    if (boostActive) {
        boostTimer -= deltaTime;

        if (boostTimer <= 0) {
            boostActive = false;
            ball.velocityX /= BOOST_MULTIPLIER;
            ball.velocityY /= BOOST_MULTIPLIER;
        }
    }

    // Respawn the power-up after its cooldown.
    if (boostCooldown) {
        boostCooldownTimer -= deltaTime;

    if (boostCooldownTimer <= 0) {
        boostCooldown = false;
        speedBoost.x = Math.random() * (WIDTH - 120) + 60;
        speedBoost.y = Math.random() * (HEIGHT - 90) + 45;
        speedBoost.active = true;
}
        }
    }

function updateBall(deltaTime) {
ball.x += ball.velocityX * deltaTime;
ball.y += ball.velocityY * deltaTime;
// Bounce off top and bottom walls.
if (
ball.y - ball.radius <= 15 ||
ball.y + ball.radius >= HEIGHT - 15
) {
ball.velocityY *= -1;
// Keep ball inside the court.
ball.y = Math.max(
15 + ball.radius,
Math.min(HEIGHT - 15 - ball.radius, ball.y)
);
}
// Paddle collision: Player 1.
if (
ball.velocityX < 0 &&
ball.x - ball.radius <= player1.x + player1.width &&
ball.x + ball.radius >= player1.x &&
ball.y + ball.radius >= player1.y &&
ball.y - ball.radius <= player1.y + player1.height
) {
bounceOffPaddle(player1);
}
// Paddle collision: Player 2.
if (
ball.velocityX > 0 &&
ball.x + ball.radius >= player2.x &&
ball.x - ball.radius <= player2.x + player2.width &&
ball.y + ball.radius >= player2.y &&
ball.y - ball.radius <= player2.y + player2.height
) {
bounceOffPaddle(player2);
}
// Player 2 scores when Player 1 misses.
if (ball.x + ball.radius < 0) {
score2++;
updateScoreboard();
if (checkWinner()) return;
resetBall(-1);
}
// Player 1 scores when Player 2 misses.
if (ball.x - ball.radius > WIDTH) {
score1++;
updateScoreboard();
if (checkWinner()) return;
resetBall(1);
}
}
function updateFakeBall(deltaTime) {

    // Wait for the fake ball's cooldown.
    if (!fakeBall.active) {
        if (fakeBallCooldown) {
            fakeBallCooldownTimer -= deltaTime;

            if (fakeBallCooldownTimer <= 0) {
                fakeBallCooldown = false;

                fakeBall.x = Math.random() * (WIDTH - 120) + 60;
                fakeBall.y = Math.random() * (HEIGHT - 90) + 45;

                // Avoid spawning directly on the real ball.
                const dx = ball.x - fakeBall.x;
                const dy = ball.y - fakeBall.y;

                if (Math.sqrt(dx * dx + dy * dy) < 100) {
                    fakeBall.x = WIDTH * 0.75;
                    fakeBall.y = HEIGHT * 0.25;
                }

                fakeBall.active = true;
                fakeBall.activated = false;
            }
        }

        return;
    }

    // Check whether the real ball collected the fake ball.
    if (!fakeBall.activated) {
        const dx = ball.x - fakeBall.x;
        const dy = ball.y - fakeBall.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < ball.radius + fakeBall.radius) {
            fakeBall.activated = true;
            fakeBallTimer = FAKE_BALL_DURATION / 1000;

            fakeBall.velocityX = ball.velocityX;
            fakeBall.velocityY = ball.velocityY;
        }

        return;
    }

    // Update the decoy's active duration.
    fakeBallTimer -= deltaTime;

    if (fakeBallTimer <= 0) {
        fakeBall.active = false;
        fakeBall.activated = false;

        fakeBallCooldown = true;
        fakeBallCooldownTimer = FAKE_BALL_COOLDOWN / 1000;

        return;
    }

    // Move the fake ball.
    fakeBall.x += fakeBall.velocityX * deltaTime;
    fakeBall.y += fakeBall.velocityY * deltaTime;

    // Keep it relatively close to the real ball.
    const dx = ball.x - fakeBall.x;
    const dy = ball.y - fakeBall.y;

    fakeBall.velocityX += dx * 2 * deltaTime;
    fakeBall.velocityY += dy * 2 * deltaTime;

    // Limit the distance between the two balls.
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 65) {
        fakeBall.x = ball.x - (dx / distance) * 65;
        fakeBall.y = ball.y - (dy / distance) * 65;
    }
}
// Calculate the angle of the ball after hitting a paddle.
function bounceOffPaddle(paddle) {
const paddleCenter = paddle.y + paddle.height / 2;
const hitPosition =
(ball.y - paddleCenter) / (paddle.height / 2);
// Maximum bounce angle is approximately 60 degrees.
const angle = hitPosition * (Math.PI / 3);
// Increase speed slightly with each successful hit.
ball.speed = Math.min(ball.speed + 25, 850);
const direction = paddle === player1 ? 1 : -1;
const currentSpeed = ball.speed *
    (boostActive ? BOOST_MULTIPLIER : 1);

ball.velocityX =
    direction * currentSpeed * Math.cos(angle);
ball.velocityY =
    currentSpeed * Math.sin(angle);
// Move the ball outside the paddle to prevent
// repeated collision detection.
if (paddle === player1) {
ball.x = paddle.x + paddle.width + ball.radius;
} else {
ball.x = paddle.x - ball.radius;
}
}
// ==============================
// PADDLE MOVEMENT(FOR SOME REASON THE MOST CONFUSING PART OF THE CODE)
// ==============================
function updatePaddles(deltaTime) {

    // BOT vs HUMAN
    if (gameMode === "bot") {

        // Bot controls Player 1 (left paddle).
        botDecisionTimer -= deltaTime;

        if (botDecisionTimer <= 0) {
            botDecisionTimer = BOT_REACTION_INTERVAL;

            if (ball.velocityX < 0) {
                botTargetY =
                    ball.y -
                    player1.height / 2 +
                    (Math.random() * 2 - 1) * BOT_ERROR;
            } else {
                botTargetY =
                    HEIGHT / 2 - player1.height / 2;
            }
        }

        const difference = botTargetY - player1.y;

        if (Math.abs(difference) > 5) {
            player1.y +=
                Math.sign(difference) *
                Math.min(
                    Math.abs(difference),
                    BOT_SPEED * deltaTime
                );
        }

        // Human controls Player 2 (right paddle).
        if (keys["arrowup"]) {
            player2.y -= PADDLE_SPEED * deltaTime;
        }

        if (keys["arrowdown"]) {
            player2.y += PADDLE_SPEED * deltaTime;
        }

    }

    // HUMAN vs HUMAN
    else if (gameMode === "human") {

        // Player 1: W and S.
        if (keys["w"]) {
            player1.y -= PADDLE_SPEED * deltaTime;
        }

        if (keys["s"]) {
            player1.y += PADDLE_SPEED * deltaTime;
        }

        // Player 2: Arrow Up and Arrow Down.
        if (keys["arrowup"]) {
            player2.y -= PADDLE_SPEED * deltaTime;
        }

        if (keys["arrowdown"]) {
            player2.y += PADDLE_SPEED * deltaTime;
        }
    }

    // Keep both paddles inside the court.
    player1.y = Math.max(
        15,
        Math.min(HEIGHT - PADDLE_HEIGHT - 15, player1.y)
    );

    player2.y = Math.max(
        15,
        Math.min(HEIGHT - PADDLE_HEIGHT - 15, player2.y)
    );
}
// ==============================
// SCOREBOARD AND WINNER
// ==============================
function updateScoreboard() {
score1Element.textContent = score1;
score2Element.textContent = score2;
}
function checkWinner() {

    if (score1 >= WINNING_SCORE) {
        endGame(
            gameMode === "bot"
                ? "BOT WINS!"
                : "PLAYER 01 WINS!"
        );
        return true;
    }

    if (score2 >= WINNING_SCORE) {
        endGame(
            gameMode === "bot"
                ? "HUMAN WINS!"
                : "PLAYER 02 WINS!"
        );
        return true;
    }

    return false;
}
function endGame(winner) {
gameState = "over";
confettiCanvas.width = window.innerWidth;
confettiCanvas.height = window.innerHeight;
createConfetti();
animateConfetti();
pauseBtn.disabled = true;
pauseBtn.innerHTML = "<span>Ⅱ</span> PAUSE";
overlayTitle.textContent = winner;
overlayMessage.textContent =
"GAME OVER! Ready for another challenge?";
playBtn.textContent = "PLAY AGAIN ↻";
overlay.classList.remove("hidden");
}
// ==============================
// GAME LOOP
// ==============================
function gameLoop(timestamp) {
if (gameState !== "running") return;
// Calculate frame-independent movement.
let deltaTime = (timestamp - lastTime) / 1000;
lastTime = timestamp;
// Prevent large jumps if the browser lags.
deltaTime = Math.min(deltaTime, 0.033);
updatePaddles(deltaTime);
updateBall(deltaTime);
updateSpeedBoost(deltaTime);
updateFakeBall(deltaTime);
drawGame();
if (gameState === "running") {
animationId = requestAnimationFrame(gameLoop);
}
}
// ==============================
// GAME CONTROLS
// ==============================
function startGame() {
    if (gameMode === null) {
    overlayTitle.textContent = "CHOOSE YOUR GAME MODE";
    overlayMessage.textContent =
        "Select a game mode before starting!";
    overlay.classList.remove("hidden");
    return;
}
if (gameState === "over") {
resetGame();
}
if (gameState === "running") return;
gameState = "running";
overlay.classList.add("hidden");
pauseBtn.disabled = false;
pauseBtn.innerHTML = "<span>Ⅱ</span> PAUSE";
playBtn.textContent = "PLAY GAME ▶";
lastTime = performance.now();
cancelAnimationFrame(animationId);
animationId = requestAnimationFrame(gameLoop);
}
function pauseGame() {
if (gameState === "running") {
gameState = "paused";
cancelAnimationFrame(animationId);
overlayTitle.textContent = "GAME PAUSED";
overlayMessage.textContent =
"Take a break. Your score is safe!";
playBtn.textContent = "RESUME GAME ▶";
overlay.classList.remove("hidden");
pauseBtn.innerHTML = "<span>▶</span> RESUME";
} else if (gameState === "paused") {
startGame();
}
}
function resetGame() {
cancelAnimationFrame(animationId);
score1 = 0;
score2 = 0;
botDecisionTimer = 0;
botTargetY = HEIGHT / 2 - PADDLE_HEIGHT / 2;
// Reset Speed Boost
boostActive = false;
boostCooldown = true;
boostTimer = 0;
boostCooldownTimer = BOOST_COOLDOWN / 1000;

speedBoost.active = false;

// Reset Fake Ball
fakeBall.active = false;
fakeBall.activated = false;
fakeBallTimer = 0;
fakeBallCooldown = true;
fakeBallCooldownTimer = FAKE_BALL_COOLDOWN / 1000;
fakeBall.velocityX = 0;
fakeBall.velocityY = 0;

randomizePowerUpPositions();
player1.y = HEIGHT / 2 - PADDLE_HEIGHT / 2;
player2.y = HEIGHT / 2 - PADDLE_HEIGHT / 2;
resetBall(Math.random() < 0.5 ? -1 : 1);
updateScoreboard();
gameState = "ready";
pauseBtn.disabled = true;
pauseBtn.innerHTML = "<span>Ⅱ</span> PAUSE";
overlayTitle.textContent = "NEON PONG";
overlayMessage.textContent =
"First player to score 10 points wins!";
playBtn.textContent = "PLAY GAME ▶";
overlay.classList.remove("hidden");
drawGame();
}
// ==============================
// KEYBOARD INPUT
// ==============================
window.addEventListener("keydown", (event) => {
const key = event.key.toLowerCase();
if (
key === "arrowup" ||
key === "arrowdown" ||
key === " "
) {
event.preventDefault();
}
keys[key] = true;
// Press Escape to pause or resume.
if (key === "escape") {
if (gameState === "running" || gameState === "paused") {
pauseGame();
}
}
});
window.addEventListener("keyup", (event) => {
keys[event.key.toLowerCase()] = false;
});
// Prevent stuck keys when browser loses focus.
window.addEventListener("blur", () => {
Object.keys(keys).forEach(key => {
keys[key] = false;
});
});
// ==============================
// BUTTON EVENT LISTENERS
// ==============================
playBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", pauseGame);
restartBtn.addEventListener("click", () => {
resetGame();
startGame();
});
// ==============================
// INITIALIZE GAME(remember, this is the most important part of the code, without this, the game won't work(I think))
// ==============================
function initializeGame() {
    updateScoreboard();
    resetBall(1);
    randomizePowerUpPositions();

    // Hide power-ups initially.
    speedBoost.active = false;
    fakeBall.active = false;

    // Start their 10-second cooldowns.
    boostCooldown = true;
    boostCooldownTimer = BOOST_COOLDOWN / 1000;

    fakeBallCooldown = true;
    fakeBallCooldownTimer = FAKE_BALL_COOLDOWN / 1000;

    drawGame();
}
initializeGame();