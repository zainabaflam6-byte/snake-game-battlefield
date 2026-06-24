/**
 * 贪吃蛇 AI 外挂
 *
 * 用法: 打开 opencode-snake.html，按 F12 打开控制台，
 *       粘贴此脚本回车，点击页面的 "🤖 AI模式" 按钮即可
 */

(function () {
  // 防止重复注入
  if (window.__snakeHackInjected) return;
  window.__snakeHackInjected = true;

  const GRID = 20, COLS = 20, ROWS = 20;

  // ========== 可视化开关 ==========
  const toggleBtn = document.createElement('button');
  toggleBtn.textContent = '🤖 AI 自动模式';
  toggleBtn.style.cssText = `
    position: fixed; top: 12px; right: 12px; z-index: 999;
    padding: 10px 18px; font-size: 15px; font-family: 'Courier New', monospace;
    border: 2px solid #00ff88; border-radius: 8px;
    background: rgba(0,255,136,0.1); color: #00ff88;
    cursor: pointer; transition: all 0.2s;
  `;
  toggleBtn.addEventListener('mouseenter', () => {
    toggleBtn.style.background = 'rgba(0,255,136,0.25)';
    toggleBtn.style.boxShadow = '0 0 20px rgba(0,255,136,0.4)';
  });
  toggleBtn.addEventListener('mouseleave', () => {
    if (!aiActive) toggleBtn.style.background = 'rgba(0,255,136,0.1)';
    toggleBtn.style.boxShadow = 'none';
  });

  let aiActive = false;
  toggleBtn.addEventListener('click', () => {
    aiActive = !aiActive;
    if (aiActive) {
      toggleBtn.textContent = '🤖 AI 运行中... (点击停止)';
      toggleBtn.style.background = 'rgba(255,68,68,0.2)';
      toggleBtn.style.borderColor = '#ff4444';
      toggleBtn.style.color = '#ff4444';
      startAI();
    } else {
      toggleBtn.textContent = '🤖 AI 自动模式';
      toggleBtn.style.background = 'rgba(0,255,136,0.1)';
      toggleBtn.style.borderColor = '#00ff88';
      toggleBtn.style.color = '#00ff88';
    }
  });
  document.body.appendChild(toggleBtn);

  // ========== BFS 寻路 ==========
  function bfs(start, target, obstacles) {
    const visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    const parent = Array.from({ length: ROWS }, () => Array(COLS).fill(null));

    for (const o of obstacles) visited[o.y][o.x] = true;
    // 起点本身不算障碍（蛇头就在那）
    visited[start.y][start.x] = false;

    const queue = [start];
    visited[start.y][start.x] = true;

    while (queue.length > 0) {
      const cur = queue.shift();
      if (cur.x === target.x && cur.y === target.y) {
        // 回溯路径
        const path = [];
        let p = cur;
        while (p && !(p.x === start.x && p.y === start.y)) {
          path.unshift(p);
          p = parent[p.y][p.x];
        }
        return path;
      }
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
        const nx = cur.x + dx, ny = cur.y + dy;
        if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS && !visited[ny][nx]) {
          visited[ny][nx] = true;
          parent[ny][nx] = cur;
          queue.push({ x: nx, y: ny });
        }
      }
    }
    return null; // 无路可走
  }

  // ========== 模拟（吃食物后蛇尾是否会消失） ==========
  function simulateAfterEating(snake, path) {
    // path[0] 是第一步，path[path.length-1] 是食物位置
    const newSnake = path.slice(); // 新蛇头路径
    const tail = snake.slice(0, snake.length - 1); // 旧蛇身（去掉尾）
    // 合并：路径上的点 + 旧蛇身
    const body = [...newSnake, ...tail];
    return body;
  }

  // ========== 判断是否能到达蛇尾（安全逃生） ==========
  function canReachTail(snake, path) {
    const newSnake = path.slice(); // 沿路径走完后的新蛇头
    const headAfterEating = newSnake[newSnake.length - 1]; // 食物位置 = 新头
    const oldTail = snake[snake.length - 1]; // 旧的尾巴会消失

    // 新蛇身 = path + 原蛇身（去掉尾）
    const newBody = [...newSnake.slice(0, -1), ...snake];
    newBody.pop(); // 去掉旧尾

    // 从新头 BFS 到旧尾
    const obstacles = newBody.filter((_, i) => i !== 0); // 排除头
    const escape = bfs(headAfterEating, oldTail, obstacles);
    return escape !== null;
  }

  // ========== 决策主函数 ==========
  function decideDirection(snake, food) {
    const head = snake[0];
    const obstacles = snake.slice(1); // 蛇身（不含头）

    // 1. BFS 找最短路径到食物
    const pathToFood = bfs(head, food, obstacles);

    if (pathToFood && pathToFood.length > 0) {
      // 2. 安全检查：沿路吃完后能否到达蛇尾
      const survivorSnake = simulateAfterEating(snake, pathToFood);
      const newHead = pathToFood[pathToFood.length - 1];
      const tail = survivorSnake[survivorSnake.length - 1];
      const escape = bfs(newHead, tail, survivorSnake.slice(0, -1));

      if (escape !== null && survivorSnake.length < COLS * ROWS * 0.7) {
        // 安全 → 走最短路径
        return { x: pathToFood[0].x - head.x, y: pathToFood[0].y - head.y };
      }
    }

    // 3. 不安全 → 跟随蛇尾保持存活
    const tailTarget = snake[snake.length - 1];
    const pathToTail = bfs(head, tailTarget, snake.slice(1).filter(s => !(s.x === tailTarget.x && s.y === tailTarget.y)));

    if (pathToTail && pathToTail.length > 0) {
      return { x: pathToTail[0].x - head.x, y: pathToTail[0].y - head.y };
    }

    // 4. 绝望模式 → 随便走，避开碰撞
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const nx = head.x + dx, ny = head.y + dy;
      if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS &&
        !snake.some(s => s.x === nx && s.y === ny)) {
        return { x: dx, y: dy };
      }
    }

    return null; // 彻底无路
  }

  // ========== 可视化调试（画 BFS 路径在 canvas 上） ==========
  let debugPath = [];
  function drawDebug() {
    const canvas = document.getElementById('game');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    for (const p of debugPath) {
      ctx.fillStyle = 'rgba(0,255,136,0.15)';
      ctx.fillRect(p.x * GRID + 3, p.y * GRID + 3, GRID - 6, GRID - 6);
    }
  }

  // 劫持 requestAnimationFrame，在绘制后加入调试信息
  const _origRAF = window.requestAnimationFrame;
  window.requestAnimationFrame = function (cb) {
    const wrapped = (time) => {
      cb(time);
      if (aiActive && debugPath.length > 0) drawDebug();
    };
    return _origRAF(wrapped);
  };

  // ========== AI 主循环 ==========
  let aiTimer = null;

  function startAI() {
    if (aiTimer) clearInterval(aiTimer);

    aiTimer = setInterval(() => {
      if (!aiActive) { clearInterval(aiTimer); aiTimer = null; return; }
      if (window.gameOver) return;

      // 读取当前游戏状态（依赖 opencode-snake.html 的全局变量）
      if (typeof snake === 'undefined' || typeof food === 'undefined') return;

      const result = decideDirection(snake, food);
      if (result) {
        debugPath = []; // BFS 路径在这里不可用，只画最终决策方向的一个箭头
        window.nextDir = result;
        window.dir = result; // 直接设置，跳过反方向检查
      }
    }, 30); // 每 30ms 决策一次，足够快
  }

  // ========== 拦截键盘防止手动操作冲突 ==========
  const _origAddEventListener = document.addEventListener.bind(document);
  document.addEventListener = function (type, handler, options) {
    if (type === 'keydown') {
      const wrapped = (e) => {
        if (aiActive) {
          // AI 模式下仍允许空格暂停等
          if (e.key === 'Escape' || e.key === ' ') return handler(e);
          return; // 吞掉方向键
        }
        return handler(e);
      };
      return _origAddEventListener(type, wrapped, options);
    }
    return _origAddEventListener(type, handler, options);
  };

  console.log('🐍 贪吃蛇 AI 外挂已注入！');
  console.log('   点击右上角 "🤖 AI 自动模式" 按钮开始');
  console.log('   BFS 寻路 + 安全逃生 + 尾随保命');
  console.log('   按 Escape 可呼出/关闭控制台查看实时策略');
})();
