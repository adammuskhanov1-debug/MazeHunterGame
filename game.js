// ============================================================
// 1. НАВИГАЦИЯ И МЕНЮ
// ============================================================
const screens = { main: document.getElementById('screen-main'), campaign: document.getElementById('screen-campaign'), endless: document.getElementById('screen-endless'), shop: document.getElementById('screen-shop'), settings: document.getElementById('screen-settings'), game: document.getElementById('screen-game') };
function showScreen(name) { Object.values(screens).forEach(s => s.classList.remove('active')); if (screens[name]) screens[name].classList.add('active'); }
document.querySelectorAll('[data-goto]').forEach(btn => btn.addEventListener('click', () => showScreen(btn.dataset.goto)));

const WORLDS = [ { emoji:'🏭', name:'Завод', range:'1–20' }, { emoji:'🏥', name:'Клиника', range:'21–40' }, { emoji:'🏙️', name:'Город', range:'41–60' }, { emoji:'🏰', name:'Катакомбы', range:'61–80' }, { emoji:'👾', name:'Станция', range:'81–100' } ];
const worldsList = document.getElementById('worlds-list');
const levelsContainer = document.getElementById('levels-container');
const levelsGrid = document.getElementById('levels-grid');
WORLDS.forEach((w, i) => {
  const card = document.createElement('div'); card.className = 'world-card';
  card.innerHTML = `<span class="emoji">${w.emoji}</span><div class="name">${w.name}</div><div class="range">Уровни ${w.range}</div>`;
  card.addEventListener('click', () => {
    levelsContainer.style.display = 'block'; levelsGrid.innerHTML = '';
    const start = i * 20 + 1; const end = start + 19;
    for (let lvl = start; lvl <= end; lvl++) {
      const b = document.createElement('div'); b.className = 'level-btn';
      if (lvl === end) b.classList.add('boss'); b.textContent = lvl;
      b.addEventListener('click', () => startGame(lvl, i));
      levelsGrid.appendChild(b);
    }
  });
  worldsList.appendChild(card);
});

let selectedDiff = 'easy';
document.querySelectorAll('.diff-btn').forEach(b => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.diff-btn').forEach(x => x.classList.remove('selected'));
    b.classList.add('selected'); selectedDiff = b.dataset.diff;
  });
});
document.getElementById('btn-start-endless').addEventListener('click', () => startGame(1, 0, 'endless', selectedDiff));

// ============================================================
// 2. МАГАЗИН И СОХРАНЕНИЯ
// ============================================================
const DEFAULT_SAVE = { coins: 1500, ownedWeapons: ['Пистолет'], currentWeapon: 'Пистолет', ownedPlayerSkins: ['Стандарт'], currentPlayerSkin: 'Стандарт', upgrades: { hp: 0, speed: 0 } };
function loadSave() { try { const raw = localStorage.getItem('mazeHunterSave2D'); return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(DEFAULT_SAVE)); } catch (e) { return JSON.parse(JSON.stringify(DEFAULT_SAVE)); } }
let SAVE = loadSave();
function persist() { localStorage.setItem('mazeHunterSave2D', JSON.stringify(SAVE)); }

const WEAPONS = {
  'Пистолет': { price:0, dmg:20, rate: 300, color:'#cbd5e1' },
  'Узи': { price:800, dmg:15, rate: 100, color:'#94a3b8' },
  'Дробовик': { price:1200, dmg:60, rate: 700, color:'#78350f' },
  'Снайперка': { price:2500, dmg:150, rate: 1000, color:'#0f172a' },
};
const PLAYER_SKINS = {
  'Стандарт': { price:0, color:'#00e5ff', eye:'#fff' },
  'Ниндзя': { price:700, color:'#1e293b', eye:'#f87171' },
  'Кибер': { price:1200, color:'#a855f7', eye:'#00e5ff' },
  'Золотой': { price:2500, color:'#fbbf24', eye:'#fff' },
};

function refreshCoinDisplays() { const s = document.getElementById('shop-coins'); if(s) s.textContent = '💰 ' + SAVE.coins; const h = document.getElementById('hud-coins'); if(h) h.textContent = '💰 ' + SAVE.coins; }
function spendCoins(n) { if (SAVE.coins < n) return false; SAVE.coins -= n; persist(); refreshCoinDisplays(); return true; }

let currentShopTab = 'weapons';
function renderShop(tab) {
  currentShopTab = tab || currentShopTab;
  const grid = document.getElementById('shop-grid'); grid.innerHTML = '';
  if (currentShopTab === 'weapons') {
    for (const [name, w] of Object.entries(WEAPONS)) {
      const owned = SAVE.ownedWeapons.includes(name), equipped = SAVE.currentWeapon === name;
      const item = document.createElement('div'); item.className = 'shop-item' + (owned ? ' owned' : '');
      item.innerHTML = `<div class="iname">${name}</div><div class="istat">Урон: ${w.dmg}</div><div class="price">${w.price === 0 ? 'Бесплатно' : '💰 ' + w.price}</div><button ${owned ? (equipped ? 'disabled' : '') : ''}>${owned ? (equipped ? 'Экипировано' : 'Выбрать') : 'Купить'}</button>`;
      item.querySelector('button').addEventListener('click', () => {
        if (owned) { SAVE.currentWeapon = name; persist(); renderShop(); }
        else if (spendCoins(w.price)) { SAVE.ownedWeapons.push(name); SAVE.currentWeapon = name; persist(); renderShop(); }
      });
      grid.appendChild(item);
    }
  } else if (currentShopTab === 'skins-player') {
    for (const [name, s] of Object.entries(PLAYER_SKINS)) {
      const owned = SAVE.ownedPlayerSkins.includes(name), equipped = SAVE.currentPlayerSkin === name;
      const item = document.createElement('div'); item.className = 'shop-item' + (owned ? ' owned' : '');
      item.innerHTML = `<div class="iname" style="color:${s.color}">${name}</div><div class="istat">Скин</div><div class="price">💰 ${s.price}</div><button ${owned ? (equipped ? 'disabled' : '') : ''}>${owned ? (equipped ? 'Активен' : 'Выбрать') : 'Купить'}</button>`;
      item.querySelector('button').addEventListener('click', () => {
        if (owned) { SAVE.currentPlayerSkin = name; persist(); renderShop(); }
        else if (spendCoins(s.price)) { SAVE.ownedPlayerSkins.push(name); SAVE.currentPlayerSkin = name; persist(); renderShop(); }
      });
      grid.appendChild(item);
    }
  }
  refreshCoinDisplays();
}
document.querySelectorAll('.shop-tab').forEach(tab => {
  tab.addEventListener('click', () => { document.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active')); tab.classList.add('active'); renderShop(tab.dataset.tab); });
});
document.getElementById('btn-reset')?.addEventListener('click', () => { if (confirm('Сброс?')) { localStorage.removeItem('mazeHunterSave2D'); SAVE = loadSave(); renderShop(); refreshCoinDisplays(); } });
renderShop('weapons'); refreshCoinDisplays();

// ============================================================
// 3. 2D ИГРА (ЛАБИРИНТ, ЗОМБИ, ЛУТ)
// ============================================================
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const hud = document.getElementById('hud');
const hpBar = document.getElementById('hp-bar');
const hpText = document.getElementById('hp-text');
const hudWeapon = document.getElementById('hud-weapon');
const btnPause = document.getElementById('btn-pause');

let G = null;
let reqId = null;
const TILE = 80; 
const FOV = Math.PI / 2.5; 

function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener('resize', resizeCanvas); resizeCanvas();

// Генератор лабиринта
function generateMaze(w, h) {
  const grid = Array(h).fill().map(() => Array(w).fill(1));
  const stack = []; let cx = 1, cy = 1; grid[cy][cx] = 0;
  const dirs = [ [0, -2], [2, 0], [0, 2], [-2, 0] ];
  while (true) {
    const neighbors = [];
    for (const [dx, dy] of dirs) {
      const nx = cx + dx, ny = cy + dy;
      if (nx > 0 && nx < w-1 && ny > 0 && ny < h-1 && grid[ny][nx] === 1) neighbors.push({ x: nx, y: ny, dx, dy });
    }
    if (neighbors.length > 0) {
      const next = neighbors[Math.floor(Math.random() * neighbors.length)];
      grid[cy + next.dy/2][cx + next.dx/2] = 0; grid[next.y][next.x] = 0;
      stack.push({ x: cx, y: cy }); cx = next.x; cy = next.y;
    } else if (stack.length > 0) { const last = stack.pop(); cx = last.x; cy = last.y; } else break;
  }
  return grid;
}

function startGame(level, worldIndex, mode = 'campaign', diff = 'easy') {
  showScreen('game'); hud.classList.add('active'); btnPause.style.display = 'block';
  
  const mapW = 15 + Math.floor(level / 5); 
  const mapH = 15 + Math.floor(level / 5);
  const maze = generateMaze(mapW, mapH);

  G = {
    level, mode, diff, mapW, mapH, maze,
    player: { x: 1.5*TILE, y: 1.5*TILE, r: 20, hp: 200, maxHp: 200, speed: 300, angle: 0, lastShot: 0 },
    keys: {}, mouse: { x: 0, y: 0, down: false },
    camera: { x: 0, y: 0 }, bullets: [], enemies: [], loot: [], particles: [],
    time: 0, lastTime: performance.now()
  };

  // Спавн врагов
  const enemyCount = 2 + Math.floor(level / 2);
  for (let i = 0; i < enemyCount; i++) {
    let ex, ey;
    do { ex = Math.floor(Math.random()*(mapW-2))+1; ey = Math.floor(Math.random()*(mapH-2))+1; } while(maze[ey][ex] === 1 || (ex < 4 && ey < 4));
    G.enemies.push({ x: ex*TILE+TILE/2, y: ey*TILE+TILE/2, r: 18, hp: 100, speed: 100, type: 'zombie', lastAttack: 0 });
  }
  // Спавн лута (аптечки, монеты, щиты)
  for (let i = 0; i < 10; i++) {
    let lx, ly;
    do { lx = Math.floor(Math.random()*(mapW-2))+1; ly = Math.floor(Math.random()*(mapH-2))+1; } while(maze[ly][lx] === 1);
    const type = Math.random() < 0.5 ? 'coin' : (Math.random() < 0.5 ? 'medkit' : 'shield');
    G.loot.push({ x: lx*TILE+TILE/2, y: ly*TILE+TILE/2, type: type, r: 15 });
  }

  // Управление
  window.onkeydown = (e) => { G.keys[e.code] = true; };
  window.onkeyup = (e) => { G.keys[e.code] = false; };
  canvas.onmousemove = (e) => { const rect = canvas.getBoundingClientRect(); G.mouse.x = e.clientX - rect.left; G.mouse.y = e.clientY - rect.top; };
  canvas.onmousedown = () => { G.mouse.down = true; };
  canvas.onmouseup = () => { G.mouse.down = false; };
  
  btnPause.onclick = () => { cancelAnimationFrame(reqId); showScreen('main'); hud.classList.remove('active'); btnPause.style.display = 'none'; };
  
  G.lastTime = performance.now();
  if (reqId) cancelAnimationFrame(reqId);
  requestAnimationFrame(gameLoop);
}

function gameLoop(time) {
  if (!G) return;
  const dt = Math.min((time - G.lastTime) / 1000, 0.05);
  G.lastTime = time;
  update(dt, time);
  draw();
  reqId = requestAnimationFrame(gameLoop);
}

function update(dt, time) {
  const p = G.player;
  
  // Движение (WASD)
  let dx = 0, dy = 0;
  if (G.keys['KeyW'] || G.keys['ArrowUp']) dy -= 1;
  if (G.keys['KeyS'] || G.keys['ArrowDown']) dy += 1;
  if (G.keys['KeyA'] || G.keys['ArrowLeft']) dx -= 1;
  if (G.keys['KeyD'] || G.keys['ArrowRight']) dx += 1;
  
  if (dx !== 0 && dy !== 0) { dx *= 0.707; dy *= 0.707; }
  
  const nextX = p.x + dx * p.speed * dt;
  const nextY = p.y + dy * p.speed * dt;
  // Коллизии со стенами (по центрам клеток)
  if (G.maze[Math.floor(nextY/TILE)]?.[Math.floor(p.x/TILE)] !== 1) p.y = nextY;
  if (G.maze[Math.floor(p.y/TILE)]?.[Math.floor(nextX/TILE)] !== 1) p.x = nextX;

  // Поворот к мыши
  const worldMouseX = G.mouse.x + G.camera.x;
  const worldMouseY = G.mouse.y + G.camera.y;
  p.angle = Math.atan2(worldMouseY - p.y, worldMouseX - p.x);

  // Стрельба
  if (G.mouse.down && time > p.lastShot) {
    const w = WEAPONS[SAVE.currentWeapon];
    p.lastShot = time + w.rate;
    G.bullets.push({ x: p.x + Math.cos(p.angle)*p.r, y: p.y + Math.sin(p.angle)*p.r, vx: Math.cos(p.angle)*1000, vy: Math.sin(p.angle)*1000, r: 5, life: 2, dmg: w.dmg, color: w.color });
  }

  // Обновление пуль
  for (let i = G.bullets.length-1; i >= 0; i--) {
    const b = G.bullets[i]; b.x += b.vx*dt; b.y += b.vy*dt; b.life -= dt;
    if (b.life <= 0 || G.maze[Math.floor(b.y/TILE)]?.[Math.floor(b.x/TILE)] === 1) {
      createParticles(b.x, b.y, b.color, 5); G.bullets.splice(i, 1);
    }
  }

  // Обновление врагов
  for (let enemy of G.enemies) {
    const ex = p.x - enemy.x; const ey = p.y - enemy.y; const dist = Math.hypot(ex, ey);
    if (dist > 0) {
      const angle = Math.atan2(ey, ex);
      const nx = enemy.x + Math.cos(angle) * enemy.speed * dt;
      const ny = enemy.y + Math.sin(angle) * enemy.speed * dt;
      if (G.maze[Math.floor(ny/TILE)]?.[Math.floor(enemy.x/TILE)] !== 1) enemy.y = ny;
      if (G.maze[Math.floor(enemy.y/TILE)]?.[Math.floor(nx/TILE)] !== 1) enemy.x = nx;
    }
    // Атака
    if (dist < p.r + enemy.r + 5 && time > enemy.lastAttack + 1000) {
      enemy.lastAttack = time;
      p.hp -= 15; createParticles(p.x, p.y, '#ff2d75', 10);
    }
    // Попадание пуль во врага
    for (let i = G.bullets.length-1; i >= 0; i--) {
      const b = G.bullets[i];
      if (Math.hypot(b.x - enemy.x, b.y - enemy.y) < enemy.r + b.r) {
        enemy.hp -= b.dmg; createParticles(b.x, b.y, '#ff2d75', 8);
        G.bullets.splice(i, 1);
        if (enemy.hp <= 0) { enemy.dead = true; SAVE.coins += 20; persist(); refreshCoinDisplays(); }
      }
    }
  }
  G.enemies = G.enemies.filter(e => !e.dead);

  // Сбор лута
  for (let i = G.loot.length-1; i >= 0; i--) {
    const l = G.loot[i];
    if (Math.hypot(p.x - l.x, p.y - l.y) < p.r + l.r) {
      if (l.type === 'coin') { SAVE.coins += 50; persist(); refreshCoinDisplays(); }
      if (l.type === 'medkit') { p.hp = Math.min(p.maxHp, p.hp + 50); }
      if (l.type === 'shield') { p.shield = true; setTimeout(()=>p.shield=false, 5000); }
      G.loot.splice(i, 1);
    }
  }

  // Частицы
  for (let i = G.particles.length-1; i >= 0; i--) {
    const pt = G.particles[i];
    pt.x += pt.vx*dt; pt.y += pt.vy*dt; pt.life -= dt;
    if (pt.life <= 0) G.particles.splice(i, 1);
  }

  // Камера
  G.camera.x = p.x - canvas.width / 2;
  G.camera.y = p.y - canvas.height / 2;

  // HUD
  hpBar.style.width = Math.max(0, (p.hp / p.maxHp * 100)) + '%';
  hpText.textContent = `${Math.max(0, Math.ceil(p.hp))} / ${p.maxHp}`;
  hudWeapon.textContent = SAVE.currentWeapon;

  if (p.hp <= 0) {
    cancelAnimationFrame(reqId); alert('Ты съеден зомби!'); showScreen('main'); hud.classList.remove('active'); btnPause.style.display='none'; G = null;
  }
}

function createParticles(x, y, color, count) {
  for(let i=0; i<count; i++) {
    G.particles.push({ x, y, vx: (Math.random()-0.5)*200, vy: (Math.random()-0.5)*200, life: Math.random()*0.5+0.2, color, r: Math.random()*3+1 });
  }
}

// ============================================================
// 4. ОТРИСОВКА 2D
// ============================================================
function draw() {
  ctx.fillStyle = '#05070d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(-G.camera.x, -G.camera.y);

  // Отрисовка карты
  const startCol = Math.max(0, Math.floor(G.camera.x / TILE) - 1);
  const endCol = Math.min(G.mapW - 1, Math.ceil((G.camera.x + canvas.width) / TILE));
  const startRow = Math.max(0, Math.floor(G.camera.y / TILE) - 1);
  const endRow = Math.min(G.mapH - 1, Math.ceil((G.camera.y + canvas.height) / TILE));

  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      if (G.maze[r][c] === 1) {
        ctx.fillStyle = '#0f172a'; // Темный пол
        ctx.fillRect(c*TILE, r*TILE, TILE, TILE);
        ctx.strokeStyle = '#1e293b'; // Неоновая обводка
        ctx.lineWidth = 4;
        ctx.strokeRect(c*TILE+2, r*TILE+2, TILE-4, TILE-4);
      } else {
        ctx.fillStyle = '#05070d'; // Коридор
        ctx.fillRect(c*TILE, r*TILE, TILE, TILE);
        // Сетка пола
        ctx.strokeStyle = 'rgba(0,229,255,0.05)';
        ctx.lineWidth = 1;
        ctx.strokeRect(c*TILE, r*TILE, TILE, TILE);
      }
    }
  }

  // Отрисовка лута
  for (let l of G.loot) {
    ctx.save(); ctx.translate(l.x, l.y);
    if (l.type === 'medkit') {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-12, -12, 24, 24);
      ctx.fillStyle = '#fff';
      ctx.fillRect(-3, -10, 6, 20); ctx.fillRect(-10, -3, 20, 6);
    } else if (l.type === 'coin') {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI*2); ctx.fill();
    } else if (l.type === 'shield') {
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(12, 0); ctx.lineTo(0, 12); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // Отрисовка пуль
  for (let b of G.bullets) {
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI*2); ctx.fill();
  }

  // Отрисовка зомби
  for (let e of G.enemies) {
    ctx.save(); ctx.translate(e.x, e.y);
    
    // Тело зомби
    ctx.fillStyle = '#4ade80';
    ctx.beginPath(); ctx.arc(0, 0, e.r, 0, Math.PI*2); ctx.fill();
    
    // Красные глаза
    ctx.fillStyle = '#ff0000';
    ctx.beginPath(); ctx.arc(-6, -6, 4, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -6, 4, 0, Math.PI*2); ctx.fill();
    
    // Кровь капает
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-8, 12, 16, 4);
    
    ctx.restore();
  }

  // Отрисовка игрока
  const p = G.player;
  const skin = PLAYER_SKINS[SAVE.currentPlayerSkin] || PLAYER_SKINS['Стандарт'];
  
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
  
  // Щит
  if (p.shield) {
    ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, p.r + 10, 0, Math.PI*2); ctx.stroke();
  }

  // Тело
  ctx.fillStyle = skin.color;
  ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI*2); ctx.fill();
  
  // Глаза
  ctx.fillStyle = skin.eye;
  ctx.beginPath(); ctx.arc(-6, -6, 4, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -6, 4, 0, Math.PI*2); ctx.fill();

  // Оружие
  const w = WEAPONS[SAVE.currentWeapon];
  ctx.fillStyle = w.color;
  ctx.fillRect(p.r, -5, 25, 10);

  ctx.restore();

  // Частицы (поверх всего)
  for (let pt of G.particles) {
    ctx.globalAlpha = pt.life * 2;
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  ctx.restore();
}
