import React, { useEffect, useRef, useState } from "react";

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const SPEED = 150; // ms per move

const directions = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};

function getRandomFood(snake) {
  let food;
  do {
    food = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (snake.some((s) => s.x === food.x && s.y === food.y));
  return food;
}

export default function SnakeGame() {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState(getRandomFood([{ x: 10, y: 10 }]));
  const [dir, setDir] = useState(directions.ArrowRight);
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const canvasRef = useRef(null);
  const intervalRef = useRef(null);

  // Keyboard controls
  useEffect(() => {
    const handleKey = (e) => {
      if (directions[e.key]) {
        setDir((prev) => {
          // Prevent reversing into itself
          if (
            prev.x + directions[e.key].x === 0 &&
            prev.y + directions[e.key].y === 0
          ) {
            return prev;
          }
          return directions[e.key];
        });
      }
      if (e.key === " ") {
        setRunning((r) => !r);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // Game loop
  useEffect(() => {
    if (!running || gameOver) {
      clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setSnake((prevSnake) => {
        const newHead = {
          x: (prevSnake[0].x + dir.x + GRID_SIZE) % GRID_SIZE,
          y: (prevSnake[0].y + dir.y + GRID_SIZE) % GRID_SIZE,
        };

        // Game over if head hits body
        if (prevSnake.some((s) => s.x === newHead.x && s.y === newHead.y)) {
          setGameOver(true);
          setRunning(false);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];
        if (newHead.x === food.x && newHead.y === food.y) {
          setFood(getRandomFood(newSnake));
          setScore((s) => s + 1);
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    }, SPEED);

    return () => clearInterval(intervalRef.current);
  }, [dir, running, gameOver, food]);

  // Draw snake + food
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // Background
    ctx.fillStyle = "#111";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Food
    ctx.fillStyle = "red";
    ctx.fillRect(food.x * CELL_SIZE, food.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);

    // Snake
    snake.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? "#4ade80" : "#22c55e"; // head brighter
      ctx.fillRect(s.x * CELL_SIZE, s.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      ctx.strokeStyle = "#000";
      ctx.strokeRect(s.x * CELL_SIZE, s.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
    });
  }, [snake, food]);

  const restart = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDir(directions.ArrowRight);
    setFood(getRandomFood([{ x: 10, y: 10 }]));
    setScore(0);
    setGameOver(false);
    setRunning(true);
  };

  return (
    <div style={{ textAlign: "center", color: "white" }}>
      <h1 style={{ color: "#4ade80" }}>🐍 Snake Game</h1>
      <p>Score: {score}</p>

      <canvas
        ref={canvasRef}
        width={GRID_SIZE * CELL_SIZE}
        height={GRID_SIZE * CELL_SIZE}
        style={{
          border: "3px solid #4ade80",
          background: "#1e293b",
          marginBottom: "1rem",
        }}
      />

      {gameOver && (
        <div style={{ color: "red", marginBottom: "1rem" }}>
          <h2>Game Over! Final Score: {score}</h2>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
        <button
          onClick={() => setRunning((r) => !r)}
          style={{
            padding: "10px 20px",
            background: running ? "#f87171" : "#4ade80",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          {running ? "Pause" : "Play"}
        </button>
        <button
          onClick={restart}
          style={{
            padding: "10px 20px",
            background: "#60a5fa",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Restart
        </button>
      </div>
    </div>
  );
}
