// Get the canvas and drawing context
const canvas = document.getElementById("game-board");
const ctx = canvas.getContext("2d");

// Get HTML elements
const scoreElement = document.getElementById("score");
const highScoreElement = document.getElementById("high-score");
const statusElement = document.getElementById("game-status");
const startButton = document.getElementById("start-btn");
const pauseButton = document.getElementById("pause-btn");

// Game settings
const gridSize = 20;
const tileCount = canvas.width / gridSize;

// Snake properties
let snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
];

// Movement direction
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };

// Food properties
let food = { x: 15, y: 10 };

// Score
let score = 0;
let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;

// Game state
let gameInterval = null;
let isRunning = false;
let isGameOver = false;
let speed = 150;

// Display initial high score
highScoreElement.textContent = highScore;


// Generate food randomly
function generateFood() {

    do {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };

    } while (
        snake.some(segment =>
            segment.x === food.x && segment.y === food.y
        )
    );
}


// Draw the game
function drawGame() {

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw food
    ctx.fillStyle = "red";

    ctx.fillRect(
        food.x * gridSize,
        food.y * gridSize,
        gridSize,
        gridSize
    );

    // Draw snake
    snake.forEach((segment, index) => {

        ctx.fillStyle = index === 0 ? "#00ff88" : "#00cc70";

        ctx.fillRect(
            segment.x * gridSize,
            segment.y * gridSize,
            gridSize - 2,
            gridSize - 2
        );

    });
}


// Update game
function updateGame() {

    // Apply new direction
    direction = nextDirection;

    // Calculate new head position
    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    // Check if snake eats food
    const eating = head.x === food.x && head.y === food.y;

    // Check wall collision
    if (
        head.x < 0 ||
        head.x >= tileCount ||
        head.y < 0 ||
        head.y >= tileCount
    ) {
        endGame();
        return;
    }

    // Check collision with snake body
    const bodyToCheck = eating ? snake : snake.slice(0, -1);

    if (
        bodyToCheck.some(segment =>
            segment.x === head.x && segment.y === head.y
        )
    ) {
        endGame();
        return;
    }

    // Move snake
    snake.unshift(head);

    // Eating food
    if (eating) {

        score += 10;

        scoreElement.textContent = score;

        // Update high score
        if (score > highScore) {

            highScore = score;

            highScoreElement.textContent = highScore;

            localStorage.setItem("snakeHighScore", highScore);
        }

        generateFood();

        // Increase speed
        speed = Math.max(60, 150 - score);

        clearInterval(gameInterval);

        gameInterval = setInterval(updateGame, speed);

    } else {

        // Remove tail if food wasn't eaten
        snake.pop();
    }

    drawGame();
}


// Start game
function startGame() {

    clearInterval(gameInterval);

    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };

    score = 0;
    speed = 150;

    scoreElement.textContent = score;

    isGameOver = false;
    isRunning = true;

    generateFood();

    statusElement.textContent = "Game in progress!";

    startButton.textContent = "Restart Game";
    pauseButton.textContent = "Pause";

    drawGame();

    gameInterval = setInterval(updateGame, speed);
}


// End game
function endGame() {

    clearInterval(gameInterval);

    isRunning = false;
    isGameOver = true;

    statusElement.textContent = "GAME OVER! Final Score: " + score;

    startButton.textContent = "Play Again";
}


// Pause game
function pauseGame() {

    if (isGameOver || !isRunning) {
        return;
    }

    clearInterval(gameInterval);

    isRunning = false;

    statusElement.textContent = "Game Paused";

    pauseButton.textContent = "Resume";
}


// Resume game
function resumeGame() {

    if (isGameOver || isRunning) {
        return;
    }

    isRunning = true;

    statusElement.textContent = "Game in progress!";

    pauseButton.textContent = "Pause";

    gameInterval = setInterval(updateGame, speed);
}


// Keyboard controls
document.addEventListener("keydown", function(event) {

    const key = event.key.toLowerCase();

    if ([
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        " "
    ].includes(key)) {
        event.preventDefault();
    }

    if (key === " " ) {

        if (isRunning) {
            pauseGame();
        } else {
            resumeGame();
        }

        return;
    }

    if (!isRunning) {
        return;
    }

    // Move up
    if (
        (key === "arrowup" || key === "w") &&
        direction.y !== 1
    ) {
        nextDirection = { x: 0, y: -1 };
    }

    // Move down
    else if (
        (key === "arrowdown" || key === "s") &&
        direction.y !== -1
    ) {
        nextDirection = { x: 0, y: 1 };
    }

    // Move left
    else if (
        (key === "arrowleft" || key === "a") &&
        direction.x !== 1
    ) {
        nextDirection = { x: -1, y: 0 };
    }

    // Move right
    else if (
        (key === "arrowright" || key === "d") &&
        direction.x !== -1
    ) {
        nextDirection = { x: 1, y: 0 };
    }

});


// Button events
startButton.addEventListener("click", startGame);

pauseButton.addEventListener("click", function() {

    if (isRunning) {
        pauseGame();
    } else {
        resumeGame();
    }

});


// Initial display
drawGame();