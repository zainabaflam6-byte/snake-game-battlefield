const readline = require('readline');

// 游戏配置
const GRID_WIDTH = 20;
const GRID_HEIGHT = 15;
const CELL_EMPTY = '·';
const CELL_SNAKE = '█';
const CELL_FOOD = '●';
const CELL_WALL = '▓';

// 游戏状态
let snake = [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }];
let direction = { x: 1, y: 0 };
let food = { x: 10, y: 7 };
let score = 0;
let gameOver = false;

// 清屏
function clearScreen() {
  process.stdout.write('\x1B[2J\x1B[0;0H');
}

// 绘制游戏界面
function drawGame() {
  clearScreen();
  
  // 绘制标题
  process.stdout.write('🐍 贪吃蛇游戏 🐍\n');
  process.stdout.write(`分数: ${score}\n\n`);
  
  // 绘制上边界
  process.stdout.write(CELL_WALL.repeat(GRID_WIDTH + 2) + '\n');
  
  // 绘制游戏区域
  for (let y = 0; y < GRID_HEIGHT; y++) {
    process.stdout.write(CELL_WALL);
    for (let x = 0; x < GRID_WIDTH; x++) {
      // 检查是否是蛇身
      let isSnake = false;
      for (let i = 0; i < snake.length; i++) {
        if (snake[i].x === x && snake[i].y === y) {
          isSnake = true;
          break;
        }
      }
      
      // 检查是否是食物
      if (food.x === x && food.y === y) {
        process.stdout.write(CELL_FOOD);
      } else if (isSnake) {
        process.stdout.write(CELL_SNAKE);
      } else {
        process.stdout.write(CELL_EMPTY);
      }
    }
    process.stdout.write(CELL_WALL + '\n');
  }
  
  // 绘制下边界
  process.stdout.write(CELL_WALL.repeat(GRID_WIDTH + 2) + '\n\n');
  
  // 绘制操作说明
  process.stdout.write('操作说明:\n');
  process.stdout.write('W - 上移  S - 下移  A - 左移  D - 右移\n');
  process.stdout.write('Q - 退出游戏  R - 重新开始\n');
  
  if (gameOver) {
    process.stdout.write('\n游戏结束！最终分数: ' + score + '\n');
    process.stdout.write('按R重新开始，Q退出\n');
  } else {
    process.stdout.write('\n请输入方向 (w/a/s/d): ');
  }
}

// 生成食物
function spawnFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * GRID_WIDTH),
      y: Math.floor(Math.random() * GRID_HEIGHT)
    };
  } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
  food = newFood;
}

// 更新游戏状态
function updateGame() {
  if (gameOver) return;
  
  // 计算新头部位置
  const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
  
  // 检查碰撞
  if (head.x < 0 || head.x >= GRID_WIDTH || 
      head.y < 0 || head.y >= GRID_HEIGHT ||
      snake.some(segment => segment.x === head.x && segment.y === head.y)) {
    gameOver = true;
    drawGame();
    return;
  }
  
  // 移动蛇
  snake.unshift(head);
  
  // 检查是否吃到食物
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    spawnFood();
  } else {
    snake.pop();
  }
  
  drawGame();
}

// 设置键盘输入
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// 处理键盘输入
rl.on('line', (input) => {
  const key = input.trim().toLowerCase();
  
  if (gameOver) {
    if (key === 'r') {
      // 重新开始游戏
      snake = [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }];
      direction = { x: 1, y: 0 };
      score = 0;
      gameOver = false;
      spawnFood();
      drawGame();
    } else if (key === 'q') {
      process.exit();
    }
    return;
  }
  
  let directionChanged = false;
  
  switch (key) {
    case 'w':
      if (direction.y !== 1) {
        direction = { x: 0, y: -1 };
        directionChanged = true;
      }
      break;
    case 's':
      if (direction.y !== -1) {
        direction = { x: 0, y: 1 };
        directionChanged = true;
      }
      break;
    case 'a':
      if (direction.x !== 1) {
        direction = { x: -1, y: 0 };
        directionChanged = true;
      }
      break;
    case 'd':
      if (direction.x !== -1) {
        direction = { x: 1, y: 0 };
        directionChanged = true;
      }
      break;
    case 'q':
      process.exit();
      break;
    case 'r':
      // 重新开始游戏
      snake = [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }];
      direction = { x: 1, y: 0 };
      score = 0;
      gameOver = false;
      spawnFood();
      drawGame();
      return;
  }
  
  // 如果方向改变，更新游戏
  if (directionChanged) {
    updateGame();
  }
});

// 开始游戏
function startGame() {
  snake = [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }];
  direction = { x: 1, y: 0 };
  score = 0;
  gameOver = false;
  spawnFood();
  
  drawGame();
}

// 启动游戏
startGame();