import React, { useEffect, useState, useRef } from "react";

const GRID_SIZE = 20;
const CELL_SIZE = 20;

const directions = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};

function getRandomFood(snake) {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (snake.some((s) => s.x === newFood.x && s.y === newFood.y));
  return newFood;
}

function rotateLeft(dir) {
  return { x: -dir.y, y: dir.x };
}

function rotateRight(dir) {
  return { x: dir.y, y: -dir.x };
}

export default function DrunkenSnake() {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState(getRandomFood([{ x: 10, y: 10 }]));
  const [dir, setDir] = useState(directions.ArrowRight);
  const [running, setRunning] = useState(true);
  const [score, setScore] = useState(0);

  const intervalRef = useRef(null);

  useEffect(() => {
    const handleKey = (e) => {
      if (directions[e.key]) {
        setDir(directions[e.key]);
      }
      if (e.key === " ") {
        setRunning((r) => !r);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    if (!running) {
      clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(gameLoop, 200);
    return () => clearInterval(intervalRef.current);
  });

  const gameLoop = () => {
    setSnake((prevSnake) => {
      let newDir = dir;

      // drunkenness effect: random wobble
      if (Math.random() < 0.2) {
        newDir = Math.random() < 0.5 ? rotateLeft(dir) : rotateRight(dir);
        setDir(newDir);
      }

      const newHead = {
        x: (prevSnake[0].x + newDir.x + GRID_SIZE) % GRID_SIZE,
        y: (prevSnake[0].y + newDir.y + GRID_SIZE) % GRID_SIZE,
      };

      if (prevSnake.some((s) => s.x === newHead.x && s.y === newHead.y)) {
        setRunning(false);
        alert("Game Over! Final Score: " + score);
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
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h1>🐍 Drunken Snake</h1>
      <p>Score: {score}</p>
      <canvas
        width={GRID_SIZE * CELL_SIZE}
        height={GRID_SIZE * CELL_SIZE}
        style={{ border: "2px solid black", background: "#222" }}
        ref={(canvas) => {
          if (canvas) {
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "green";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Clear
            ctx.fillStyle = "#222";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Food
            ctx.fillStyle = "red";
            ctx.fillRect(food.x * CELL_SIZE, food.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);

            // Snake
            ctx.fillStyle = "lime";
            snake.forEach((s) =>
              ctx.fillRect(s.x * CELL_SIZE, s.y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
            );
          }
        }}
      />
      <div>
        <button onClick={() => setRunning((r) => !r)}>
          {running ? "Pause" : "Resume"}
        </button>
        <button
          onClick={() => {
            setSnake([{ x: 10, y: 10 }]);
            setFood(getRandomFood([{ x: 10, y: 10 }]));
            setDir(directions.ArrowRight);
            setRunning(true);
            setScore(0);
          }}
        >
          Restart
        </button>
      </div>
    </div>
  );
}