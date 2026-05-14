const character = document.getElementById("character");
const block = document.getElementById("block");
const circle = document.getElementById("circle");
const scoreElement = document.getElementById("score");
const gameContainer = document.getElementById("game");

let score = 0;
let gameSpeed = 4; // Velocidad inicial más equilibrada
let charLeft = 50;
let charTop = 160;
let isGameOver = false;

// Estado de las teclas para movimiento fluido
const keys = {};

function gameLoop() {
    if (isGameOver) return;

    // 1. Movimiento del Jugador (Suave)
    handlePlayerMovement();

    // 2. Mover obstáculos con lógica de persecución
    // Pasamos el elemento, la posición Y inicial y la intensidad de persecución
    updateObstacle(block, 160, 0.01); 
    updateObstacle(circle, 120, 0.05); // El círculo persigue más rápido

    // 3. Detección de colisiones
    if (checkCollision(character, block) || checkCollision(character, circle)) {
        endGame();
    }

    requestAnimationFrame(gameLoop);
}

function handlePlayerMovement() {
    // Derecha e Izquierda
    if (keys["ArrowRight"] && charLeft < 560) charLeft += 5;
    if (keys["ArrowLeft"] && charLeft > 0) charLeft -= 5;
    
    character.style.left = charLeft + "px";
}

function updateObstacle(element, baseTop, attraction) {
    let left = parseInt(window.getComputedStyle(element).getPropertyValue("left"));
    let top = parseInt(window.getComputedStyle(element).getPropertyValue("top"));

    if (left <= -40) {
        // Reiniciar obstáculo fuera de pantalla con un ligero retraso aleatorio
        element.style.left = (600 + Math.random() * 300) + "px";
        element.style.top = baseTop + "px";
        
        score++;
        scoreElement.innerText = "Puntos: " + score;
        gameSpeed += 0.05; // Aumento de velocidad más sutil

        // Sorpresa: Cambio de color de fondo
        if (score % 15 === 0) {
            gameContainer.style.backgroundColor = `hsl(${Math.random() * 360}, 30%, 80%)`;
        }
    } else {
        // MOVIMIENTO HACIA LA IZQUIERDA
        element.style.left = (left - gameSpeed) + "px";

        // LÓGICA DE PERSECUCIÓN: El obstáculo intenta igualar la altura del jugador
        let targetTop = charTop; 
        let diffY = targetTop - top;
        element.style.top = (top + diffY * attraction) + "px";
    }
}

function checkCollision(player, obstacle) {
    const p = player.getBoundingClientRect();
    const o = obstacle.getBoundingClientRect();

    return !(
        p.top > o.bottom ||
        p.bottom < o.top ||
        p.right < o.left ||
        p.left > o.right
    );
}

function endGame() {
    isGameOver = true;
    alert("¡Atrapado! Puntaje final: " + score);
    location.reload();
}

// Eventos de Teclado
document.addEventListener("keydown", (e) => {
    keys[e.key] = true;

    // Salto
    if ((e.key === "ArrowUp" || e.key === " ") && !character.classList.contains("animate")) {
        character.classList.add("animate");
        charTop = 80; // Altura aproximada durante el salto
        setTimeout(() => {
            character.classList.remove("animate");
            charTop = 160;
        }, 500);
    }

    // Agacharse (Bajar de la plataforma)
    if (e.key === "ArrowDown") {
        charTop = 220;
        character.style.top = "220px";
    }
});

document.addEventListener("keyup", (e) => {
    keys[e.key] = false;
    if (e.key === "ArrowDown") {
        charTop = 160;
        character.style.top = "160px";
    }
});

gameLoop();