// The six paintings of The Forger's Gallery, drawn procedurally on canvas.
// Every painter takes (ctx, forged) where `forged` is a Set of difference
// indexes: the original panel passes an empty set, the forgery panel passes
// all six, so each numbered difference is one visible change in the scene.
// Panel space is 600 x 360. No images, no fonts, no network: pure canvas.

export const PANEL_W = 600;
export const PANEL_H = 360;

// ---- small drawing helpers -------------------------------------------------

function grad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
function rect(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function circ(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function poly(ctx, pts, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
}
function line(ctx, x0, y0, x1, y1, color, w = 2) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}
function cloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 18], [20, -6, 24], [44, 0, 18], [22, 6, 20]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  }
}
function gull(ctx, x, y, s, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y); ctx.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  ctx.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  ctx.stroke();
}
function pine(ctx, x, y, h, dark, snow) {
  rect(ctx, x - 3, y - h * 0.18, 6, h * 0.18, '#5a3d26');
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1), top = y - h * (0.32 + i * 0.26);
    poly(ctx, [[x - w / 2, top + h * 0.3], [x + w / 2, top + h * 0.3], [x, top]], dark);
    if (snow) poly(ctx, [[x - w * 0.22, top + h * 0.13], [x + w * 0.22, top + h * 0.13], [x, top]], '#eef4f8');
  }
}
function signature(ctx, text, color = 'rgba(40,26,16,0.75)') {
  ctx.fillStyle = color;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(text, 584, 346);
  ctx.textAlign = 'left';
}
function stars(ctx, seed, n, yMax, color = '#f4ecd2') {
  let s = seed;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < n; i++) {
    const x = rnd() * PANEL_W, y = rnd() * yMax, r = 0.8 + rnd() * 1.6;
    circ(ctx, x, y, r, color);
  }
}

// ---- 1. Harbor at Dawn -----------------------------------------------------

function paintHarbor(ctx, f) {
  rect(ctx, 0, 0, 600, 214, grad(ctx, 0, 214, [[0, '#f7c98b'], [0.55, '#f2a56b'], [1, '#e8836b']]));
  circ(ctx, 468, 150, 52, 'rgba(255,214,140,0.45)');
  circ(ctx, 468, 150, 34, '#ffd98c');
  cloud(ctx, 150, 52, 0.9, 'rgba(255,230,200,0.85)');
  cloud(ctx, 330, 34, 0.7, 'rgba(255,222,190,0.8)');
  gull(ctx, 196, 78, 1, '#5b4038');
  gull(ctx, 262, 56, 0.8, '#5b4038');
  if (!f.has(0)) gull(ctx, 338, 96, 1.1, '#5b4038');            // diff 0: a gull is gone
  // distant headland + lighthouse
  poly(ctx, [[0, 214], [0, 168], [120, 150], [210, 214]], '#8a5a52');
  poly(ctx, [[52, 214], [62, 96], [92, 96], [102, 214]], '#f3ead8');
  poly(ctx, [[58, 168], [96, 168], [99, 196], [55, 196]], '#c6453c');
  poly(ctx, [[60, 122], [94, 122], [95, 144], [59, 144]], '#c6453c');
  rect(ctx, 60, 82, 34, 16, '#3d2c2c');
  circ(ctx, 77, 90, 7, f.has(2) ? '#4a3a34' : '#ffe9a3');        // diff 2: lamp lit / dark
  if (!f.has(2)) poly(ctx, [[84, 90], [210, 66], [210, 118]], 'rgba(255,233,163,0.28)');
  poly(ctx, [[56, 82], [98, 82], [77, 64]], '#3d2c2c');
  line(ctx, 77, 64, 77, 44, '#3d2c2c', 3);
  poly(ctx, [[77, 44], [104, 50], [77, 58]], f.has(3) ? '#c6453c' : '#1f7a72'); // diff 3: flag colour
  // sea
  rect(ctx, 0, 214, 600, 146, grad(ctx, 214, 360, [[0, '#e08a63'], [0.25, '#7d6a7e'], [1, '#3e4a6b']]));
  for (let i = 0; i < 26; i++) {
    const y = 224 + i * 5.2, x = 420 + ((i * 37) % 90) - 45, w = 14 + (i % 4) * 9;
    rect(ctx, x, y, w, 2.4, 'rgba(255,205,130,0.55)');
  }
  for (let i = 0; i < 18; i++) rect(ctx, (i * 67) % 580, 232 + (i * 23) % 110, 22, 2, 'rgba(255,255,255,0.18)');
  // sailboats
  const boat = (x, y, s, sail, stripe) => {
    poly(ctx, [[x, y], [x, y - 62 * s], [x + 34 * s, y - 6 * s]], sail);
    poly(ctx, [[x - 4 * s, y], [x - 4 * s, y - 48 * s], [x - 28 * s, y - 4 * s]], '#efe3cc');
    if (stripe) poly(ctx, [[x, y - 40 * s], [x + 20 * s, y - 22 * s], [x, y - 22 * s]], '#c6453c');
    poly(ctx, [[x - 34 * s, y + 4 * s], [x + 40 * s, y + 4 * s], [x + 28 * s, y + 16 * s], [x - 22 * s, y + 16 * s]], '#6b4230');
    line(ctx, x, y - 66 * s, x, y + 4 * s, '#4a2f22', 3 * s);
  };
  boat(214, 262, 1, '#f6ecd6', false);
  boat(368, 288, 1.15, '#f6ecd6', !f.has(1));                   // diff 1: red sail stripe gone
  boat(516, 250, 0.72, '#e9dcc2', false);
  // dock, crates, barrels
  rect(ctx, 0, 322, 240, 38, '#5a3d2a');
  for (let x = 8; x < 240; x += 30) rect(ctx, x, 322, 3, 38, '#46301f');
  const crate = (x, y) => { rect(ctx, x, y, 34, 30, '#a9764a'); rect(ctx, x, y, 34, 5, '#8a5c36'); line(ctx, x, y, x + 34, y + 30, '#8a5c36', 3); };
  crate(118, 292); crate(154, 292);
  if (f.has(4)) crate(136, 262);                                // diff 4: an extra crate appears
  circ(ctx, 216, 306, 15, '#7d4f30'); rect(ctx, 201, 298, 30, 4, '#5f3a22'); rect(ctx, 201, 310, 30, 4, '#5f3a22');
  signature(ctx, f.has(5) ? 'M. Vane.' : 'M. Vane');            // diff 5: signature altered
}

// ---- 2. Market Square ------------------------------------------------------

function paintMarket(ctx, f) {
  rect(ctx, 0, 0, 600, 360, grad(ctx, 0, 300, [[0, '#bfe0ea'], [0.6, '#e8ecd2'], [1, '#d9c9a3']]));
  circ(ctx, 84, 56, 26, '#ffdf8e');
  cloud(ctx, 400, 40, 0.9, 'rgba(255,255,255,0.9)');
  cloud(ctx, 180, 66, 0.65, 'rgba(255,255,255,0.85)');
  // houses
  const house = (x, w, h, wall, roof) => {
    rect(ctx, x, 250 - h, w, h, wall);
    poly(ctx, [[x - 6, 250 - h], [x + w + 6, 250 - h], [x + w / 2, 250 - h - 34]], roof);
    for (let wy = 250 - h + 18; wy < 226; wy += 34)
      for (let wx = x + 12; wx < x + w - 16; wx += 30) {
        rect(ctx, wx, wy, 16, 20, '#f7e8b0'); rect(ctx, wx, wy, 16, 3, '#8a6a44');
      }
  };
  house(16, 104, 128, '#e8b48c', '#a84a3c');
  house(452, 128, 142, '#dcc7a0', '#7d5a8c');
  if (f.has(5)) rect(ctx, 28, 140, 16, 20, '#4a4238');          // diff 5: a lit window goes dark
  // clock tower
  rect(ctx, 262, 96, 76, 154, '#cbb490');
  poly(ctx, [[254, 96], [346, 96], [300, 44]], '#5d7a72');
  circ(ctx, 300, 128, 27, '#f7efda');
  ctx.strokeStyle = '#6b5230'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(300, 128, 27, 0, Math.PI * 2); ctx.stroke();
  const hourA = f.has(0) ? -0.5 : -2.2;                          // diff 0: clock tells another time
  line(ctx, 300, 128, 300 + Math.sin(hourA) * 15, 128 - Math.cos(hourA) * 15, '#3d2c1c', 4);
  line(ctx, 300, 128, 300 + 17, 128 - 10, '#3d2c1c', 3);
  rect(ctx, 288, 206, 24, 44, '#6b4230');
  // bunting
  const bunt = (x0, y0, x1, y1, skip) => {
    ctx.strokeStyle = '#7a5c3a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 34, x1, y1); ctx.stroke();
    const cols = ['#c6453c', '#e9a13b', '#1f7a72', '#5d7a9c', '#c46a9c'];
    for (let i = 0; i < 9; i++) {
      if (i === skip) continue;
      const t = (i + 0.5) / 9;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 26;
      poly(ctx, [[x - 8, y], [x + 8, y], [x, y + 16]], cols[i % cols.length]);
    }
  };
  bunt(120, 118, 262, 104, f.has(2) ? 4 : -1);                   // diff 2: a bunting flag is missing
  bunt(338, 104, 470, 116, -1);
  // square + fountain
  rect(ctx, 0, 250, 600, 110, '#c9b088');
  for (let i = 0; i < 12; i++) rect(ctx, i * 52, 250, 2, 110, 'rgba(120,90,55,0.25)');
  circ(ctx, 300, 316, 46, '#9db8bc'); circ(ctx, 300, 316, 38, '#7fb2c4');
  rect(ctx, 294, 272, 12, 34, '#8a9aa0'); circ(ctx, 300, 268, 9, '#aebfc4');
  for (const dx of [-26, -12, 12, 26]) line(ctx, 300, 272, 300 + dx, 308, 'rgba(190,225,240,0.9)', 3);
  // stalls
  const stall = (x, awnA, awnB) => {
    rect(ctx, x, 258, 108, 8, '#7a5230');
    rect(ctx, x + 6, 266, 8, 52, '#6b4230'); rect(ctx, x + 94, 266, 8, 52, '#6b4230');
    for (let i = 0; i < 6; i++) poly(ctx, [[x - 6 + i * 20, 258], [x + 14 + i * 20, 258], [x + 8 + i * 20, 226], [x - 2 + i * 20, 226]], i % 2 ? awnA : awnB);
    rect(ctx, x + 4, 292, 100, 26, '#8a5c36');
  };
  stall(56, f.has(1) ? '#5d7a9c' : '#c6453c', '#f3ead8');        // diff 1: awning stripes change colour
  stall(436, '#1f7a72', '#f3ead8');
  // fruit piles
  const pile = (x, y, color) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) circ(ctx, x + i * 15 + r * 7, y - r * 12, 8, color); };
  pile(76, 288, '#d94f3d'); pile(122, 288, '#e9a13b');
  pile(458, 288, f.has(4) ? '#e9822e' : '#d94f3d');              // diff 4: apples become oranges
  pile(504, 288, '#8fbf5a');
  // cat on the fountain rim
  if (!f.has(3)) {                                               // diff 3: the cat has vanished
    circ(ctx, 348, 300, 11, '#3d3436'); circ(ctx, 360, 290, 8, '#3d3436');
    poly(ctx, [[354, 285], [356, 276], [360, 284]], '#3d3436');
    poly(ctx, [[362, 284], [366, 276], [368, 285]], '#3d3436');
    ctx.strokeStyle = '#3d3436'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(338, 302); ctx.quadraticCurveTo(326, 292, 330, 280); ctx.stroke();
  }
  signature(ctx, 'M. Vane', 'rgba(60,44,24,0.8)');
}

// ---- 3. Mountain Cabin -----------------------------------------------------

function paintCabin(ctx, f) {
  rect(ctx, 0, 0, 600, 360, grad(ctx, 0, 260, [[0, '#2e4470'], [0.6, '#7d94b8'], [1, '#cfdcea']]));
  stars(ctx, 42, 46, 130);
  circ(ctx, 516, 58, 24, '#f2ead2'); circ(ctx, 506, 50, 20, '#3a5280');
  // peaks
  poly(ctx, [[-20, 250], [120, 84], [260, 250]], '#5d7496');
  poly(ctx, [[120, 84], [86, 128], [112, 118], [128, 134], [152, 120]], '#eef4f8');
  poly(ctx, [[300, 250], [452, 66], [620, 250]], '#4c6488');
  poly(ctx, [[452, 66], [414, 116], [442, 104], [460, 124], [488, 108]], '#eef4f8');
  rect(ctx, 0, 246, 600, 114, grad(ctx, 246, 360, [[0, '#e8f0f6'], [1, '#b9cddd']]));
  // frozen lake sheen
  poly(ctx, [[330, 330], [600, 306], [600, 360], [380, 360]], 'rgba(160,195,220,0.55)');
  for (let i = 0; i < 7; i++) line(ctx, 400 + i * 26, 332 + (i % 3) * 7, 436 + i * 26, 330 + (i % 3) * 7, 'rgba(255,255,255,0.7)', 2);
  pine(ctx, 52, 292, 120, '#2c4a3e', true);
  pine(ctx, 96, 306, 92, '#33584a', true);
  if (!f.has(1)) pine(ctx, 540, 300, 128, '#2c4a3e', true);      // diff 1: a pine is gone
  pine(ctx, 580, 318, 88, '#33584a', true);
  // cabin
  rect(ctx, 168, 216, 148, 84, '#7a5238');
  for (let y = 228; y < 300; y += 14) rect(ctx, 168, y, 148, 3, '#63422c');
  poly(ctx, [[156, 218], [328, 218], [242, 162]], '#5a3d2a');
  poly(ctx, [[156, 218], [328, 218], [310, 200], [174, 200]], '#eef4f8');
  rect(ctx, 282, 150, 20, 40, '#8a6a58'); rect(ctx, 278, 144, 28, 10, '#6e5546');
  const puffs = f.has(0) ? 2 : 4;                                // diff 0: chimney smoke thins out
  for (let i = 0; i < puffs; i++) circ(ctx, 292 + i * 13, 132 - i * 17, 9 + i * 4, 'rgba(240,244,248,0.85)');
  rect(ctx, 196, 238, 34, 34, f.has(2) ? '#3a3430' : '#ffd98c');  // diff 2: cabin window dark
  rect(ctx, 210, 238, 4, 34, '#5a3d2a'); rect(ctx, 196, 253, 34, 4, '#5a3d2a');
  rect(ctx, 262, 244, 34, 56, '#5f3d26'); circ(ctx, 288, 274, 3.4, '#e9c46a');
  // woodpile
  for (let r = 0; r < 3; r++) for (let i = 0; i < (f.has(4) && r === 2 ? 2 : 4 - (r === 2 ? 1 : 0)); i++)
    circ(ctx, 336 + i * 17 + r * 8, 292 - r * 15, 8, '#a9764a'), circ(ctx, 336 + i * 17 + r * 8, 292 - r * 15, 3.6, '#c99a68');
  // deer at the treeline
  if (!f.has(5)) {                                               // diff 5: the deer has wandered off
    const dx = 452, dy = 292;
    ctx.fillStyle = '#8a6248';
    ctx.beginPath(); ctx.ellipse(dx, dy - 22, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
    line(ctx, dx + 20, dy - 30, dx + 34, dy - 52, '#8a6248', 9);
    circ(ctx, dx + 38, dy - 56, 8, '#8a6248');
    line(ctx, dx + 38, dy - 62, dx + 30, dy - 78, '#6e4c34', 3);
    line(ctx, dx + 42, dy - 62, dx + 48, dy - 80, '#6e4c34', 3);
    for (const lx of [-16, -8, 12, 20]) line(ctx, dx + lx, dy - 12, dx + lx, dy + 14, '#7a543c', 5);
    circ(ctx, dx - 26, dy - 28, 6, '#e8dcc8');
  }
  // sled
  const sled = f.has(3) ? '#1f7a72' : '#c6453c';                 // diff 3: sled repainted
  rect(ctx, 120, 322, 62, 7, sled);
  line(ctx, 124, 336, 190, 336, '#6e5546', 4);
  line(ctx, 188, 336, 198, 328, '#6e5546', 4);
  line(ctx, 132, 329, 132, 336, '#6e5546', 4); line(ctx, 170, 329, 170, 336, '#6e5546', 4);
  signature(ctx, 'M. Vane', 'rgba(46,60,84,0.85)');
}

// ---- 4. Night Train --------------------------------------------------------

function paintTrain(ctx, f) {
  rect(ctx, 0, 0, 600, 360, grad(ctx, 0, 300, [[0, '#141c38'], [0.65, '#2c3a63'], [1, '#46538a']]));
  stars(ctx, 7, 90, 170);
  if (f.has(0)) { circ(ctx, 96, 60, 3, '#ffe9a3'); circ(ctx, 118, 44, 2.4, '#ffe9a3'); circ(ctx, 132, 66, 2.8, '#ffe9a3'); } // diff 0: new stars
  circ(ctx, 520, 56, 26, '#f2ead2'); circ(ctx, 508, 48, 22, '#1c2749');
  poly(ctx, [[0, 252], [140, 196], [300, 252]], '#232f52');
  poly(ctx, [[330, 252], [500, 188], [600, 252]], '#1e2949');
  // station building + sign
  rect(ctx, 24, 168, 150, 92, '#3a3350');
  poly(ctx, [[16, 170], [182, 170], [99, 132]], '#2a2440');
  rect(ctx, 44, 148, 110, 24, '#e9dcc0');
  ctx.fillStyle = '#2c2440'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(f.has(3) ? 'ELMBRIDGE' : 'ELMBRIDGE', 99, 165);
  ctx.textAlign = 'left';
  circ(ctx, 150, 200, 15, '#f7efda');
  line(ctx, 150, 200, 150, 189, '#2c2440', 3);
  line(ctx, 150, 200, 150 + (f.has(3) ? -9 : 9), 200 + 5, '#2c2440', 3); // diff 3: station clock
  rect(ctx, 52, 206, 26, 34, '#ffd98c'); rect(ctx, 92, 206, 26, 34, '#ffd98c');
  // platform + lamps + luggage
  rect(ctx, 0, 292, 600, 68, '#2c2c3e');
  rect(ctx, 0, 292, 600, 6, '#c9b088');
  const lamp = (x) => {
    line(ctx, x, 292, x, 224, '#191926', 5);
    circ(ctx, x, 216, 17, 'rgba(255,217,140,0.3)'); circ(ctx, x, 216, 8, '#ffe9a3');
  };
  lamp(214); lamp(566);
  if (!f.has(4)) {                                               // diff 4: suitcases missing
    rect(ctx, 238, 262, 40, 28, '#8a5c36'); rect(ctx, 238, 272, 40, 4, '#6e4526');
    rect(ctx, 246, 240, 28, 22, '#a84a3c'); rect(ctx, 246, 248, 28, 4, '#7d362c');
  }
  // train: locomotive + two carriages
  const carriage = (x, darkWindow) => {
    rect(ctx, x, 196, 128, 62, '#5d2f3a');
    rect(ctx, x, 188, 128, 12, '#3a2430');
    rect(ctx, x, 246, 128, 6, '#c9a24a');
    for (let i = 0; i < 4; i++) {
      const wx = x + 12 + i * 30;
      rect(ctx, wx, 208, 20, 26, i === darkWindow ? '#2c2c3e' : '#ffd98c');
      if (i !== darkWindow && i % 2 === 0) circ(ctx, wx + 10, 226, 5, '#8a5a44');
    }
    circ(ctx, x + 24, 268, 11, '#191926'); circ(ctx, x + 104, 268, 11, '#191926');
  };
  carriage(300, f.has(1) ? 2 : -1);                              // diff 1: a carriage window goes dark
  carriage(162, -1);
  // locomotive
  rect(ctx, 436, 204, 118, 54, '#26343e');
  rect(ctx, 500, 168, 54, 90, '#2e404c');
  rect(ctx, 508, 178, 34, 28, '#ffd98c');
  rect(ctx, 448, 178, 16, 28, '#26343e');
  poly(ctx, [[436, 258], [410, 282], [436, 282]], '#8a3a34');
  rect(ctx, 436, 246, 118, 6, '#c9a24a');
  circ(ctx, 462, 270, 14, '#191926'); circ(ctx, 516, 270, 16, '#191926');
  circ(ctx, 428, 222, 9, 'rgba(255,233,163,0.35)'); circ(ctx, 428, 222, 5, '#ffe9a3');
  ctx.fillStyle = '#e9dcc0'; ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(f.has(5) ? '9' : '6', 478, 232);                  // diff 5: engine number changed
  for (let i = 0; i < 4; i++) circ(ctx, 456 - i * 6, 158 - i * 16, 10 + i * 5, 'rgba(220,228,240,0.5)');
  // signal
  line(ctx, 96, 292, 96, 238, '#191926', 5);
  rect(ctx, 86, 206, 20, 36, '#191926');
  circ(ctx, 96, 216, 6, f.has(2) ? '#57c46a' : '#e04a3a');       // diff 2: signal turns green
  circ(ctx, 96, 232, 6, f.has(2) ? '#3a4a3e' : '#57c46a');
  // rails
  rect(ctx, 0, 282, 600, 4, '#8a93a8'); rect(ctx, 0, 306, 600, 4, '#6e7794');
  for (let x = 6; x < 600; x += 34) rect(ctx, x, 284, 18, 24, '#3a3350');
  signature(ctx, 'M. Vane', 'rgba(220,222,240,0.8)');
}

// ---- 5. Lighthouse Storm ---------------------------------------------------

function paintStorm(ctx, f) {
  rect(ctx, 0, 0, 600, 360, grad(ctx, 0, 240, [[0, '#232c42'], [0.6, '#3d4c6e'], [1, '#5d718e']]));
  cloud(ctx, 60, 36, 1.3, 'rgba(38,46,68,0.95)');
  cloud(ctx, 300, 22, 1.5, 'rgba(44,54,78,0.95)');
  cloud(ctx, 470, 48, 1.1, 'rgba(38,46,68,0.9)');
  // rain
  ctx.strokeStyle = 'rgba(190,210,235,0.4)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 70; i++) {
    const x = (i * 83) % 620 - 10, y = (i * 47) % 300;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 18); ctx.stroke();
  }
  // sea + waves
  rect(ctx, 0, 226, 600, 134, grad(ctx, 226, 360, [[0, '#2e4a66'], [1, '#16283e']]));
  const wave = (x, y, s, foam) => {
    ctx.fillStyle = '#3d6488';
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30 * s, y - 26 * s, x + 62 * s, y);
    ctx.quadraticCurveTo(x + 90 * s, y + 10 * s, x + 120 * s, y);
    ctx.lineTo(x + 120 * s, y + 16 * s); ctx.lineTo(x, y + 16 * s); ctx.closePath(); ctx.fill();
    if (foam) for (let i = 0; i < 5; i++) circ(ctx, x + 22 * s + i * 13 * s, y - 12 * s + (i % 2) * 6, 5 * s, 'rgba(240,248,252,0.9)');
  };
  wave(-10, 262, 1.1, true);
  wave(180, 292, 1.25, !f.has(1));                               // diff 1: foam crest smoothed away
  wave(360, 268, 1.0, true);
  wave(60, 322, 1.35, true);
  wave(420, 324, 1.3, true);
  // distant ship
  const sx = 128, sy = 238;
  poly(ctx, [[sx - 34, sy], [sx + 38, sy], [sx + 26, sy + 13], [sx - 22, sy + 13]], '#2a2118');
  line(ctx, sx, sy, sx, sy - 52, '#2a2118', 3);
  if (!f.has(2)) poly(ctx, [[sx + 3, sy - 50], [sx + 3, sy - 6], [sx + 30, sy - 8]], '#d8cfb8'); // diff 2: sail torn away
  poly(ctx, [[sx - 3, sy - 44], [sx - 3, sy - 6], [sx - 24, sy - 8]], '#c4b89e');
  circ(ctx, sx + 14, sy - 2, 3, '#ffd98c');
  // rocks + lighthouse
  poly(ctx, [[392, 360], [430, 282], [486, 262], [548, 300], [580, 360]], '#2c3038');
  poly(ctx, [[430, 282], [486, 262], [512, 300], [452, 316]], '#3d434e');
  if (f.has(4)) poly(ctx, [[330, 360], [356, 316], [392, 330], [400, 360]], '#2c3038'); // diff 4: extra rock
  poly(ctx, [[452, 282], [464, 118], [500, 118], [512, 282]], '#e8e0cc');
  poly(ctx, [[458, 216], [506, 216], [509, 248], [455, 248]], '#b03a32');
  poly(ctx, [[461, 152], [503, 152], [505, 182], [459, 182]], '#b03a32');
  rect(ctx, 460, 100, 44, 20, '#22262e');
  circ(ctx, 482, 110, 9, '#ffe9a3');
  const beamY = f.has(0) ? 52 : 128;                             // diff 0: beam sweeps higher
  poly(ctx, [[474, 110], [120, beamY], [120, beamY + 64]], 'rgba(255,233,163,0.20)');
  poly(ctx, [[456, 100], [508, 100], [482, 78]], '#22262e');
  // keeper's cottage
  rect(ctx, 516, 262, 64, 44, '#d8cfb8');
  poly(ctx, [[510, 264], [586, 264], [548, 238]], '#7d3a34');
  rect(ctx, 536, 278, 16, 16, f.has(3) ? '#33302c' : '#ffd98c');  // diff 3: cottage window dark
  rect(ctx, 560, 282, 13, 24, '#5a4230');
  gull(ctx, 250, 84, 1, '#cfdcea');
  if (!f.has(5)) gull(ctx, 318, 62, 0.85, '#cfdcea');            // diff 5: a gull is missing
  signature(ctx, 'M. Vane', 'rgba(220,228,240,0.85)');
}

// ---- 6. Desert Caravan -----------------------------------------------------

function paintDesert(ctx, f) {
  rect(ctx, 0, 0, 600, 360, grad(ctx, 0, 240, [[0, '#f2b879'], [0.6, '#f7d9a0'], [1, '#f9e8c4']]));
  circ(ctx, 96, 72, 40, 'rgba(255,190,110,0.5)');
  circ(ctx, 96, 72, 28, '#ffb45e');
  gull(ctx, 420, 60, 0.9, '#8a5a3a');
  gull(ctx, 486, 84, 0.75, '#8a5a3a');
  // dunes
  poly(ctx, [[0, 250], [180, 196], [420, 238], [600, 210], [600, 360], [0, 360]], '#e9c184');
  poly(ctx, [[0, 300], [220, 252], [460, 292], [600, 272], [600, 360], [0, 360]], '#dfae6e');
  poly(ctx, [[0, 340], [300, 306], [600, 332], [600, 360], [0, 360]], '#d29c58');
  // oasis pool + palms
  ctx.fillStyle = '#5fa8a0';
  ctx.beginPath(); ctx.ellipse(492, 322, 74, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(472, 318, 34, 6, 0, 0, Math.PI * 2); ctx.fill();
  const palm = (x, y, h, fronds) => {
    ctx.strokeStyle = '#8a6242'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - h * 0.6, x + 20, y - h); ctx.stroke();
    ctx.strokeStyle = '#4a7d4e'; ctx.lineWidth = 5;
    for (let i = 0; i < fronds; i++) {
      const a = -0.25 - i * (Math.PI / Math.max(fronds - 1, 1)) * 0.95;
      ctx.beginPath(); ctx.moveTo(x + 20, y - h);
      ctx.quadraticCurveTo(x + 20 + Math.cos(a) * 34, y - h + Math.sin(a) * 30 - 12,
        x + 20 + Math.cos(a) * 52, y - h + Math.sin(a) * 44 + 14);
      ctx.stroke();
    }
    circ(ctx, x + 14, y - h + 6, 5, '#7a5230'); circ(ctx, x + 26, y - h + 8, 5, '#7a5230');
  };
  palm(452, 322, 104, f.has(1) ? 4 : 7);                         // diff 1: palm loses fronds
  palm(540, 330, 82, 7);
  // tents
  const tent = (x, y, s, flagColor) => {
    poly(ctx, [[x, y], [x + 84 * s, y], [x + 42 * s, y - 58 * s]], '#c98a5a');
    poly(ctx, [[x + 42 * s, y - 58 * s], [x + 84 * s, y], [x + 58 * s, y]], '#b87848');
    poly(ctx, [[x + 30 * s, y], [x + 54 * s, y], [x + 42 * s, y - 34 * s]], '#5a3a26');
    if (flagColor) {
      line(ctx, x + 42 * s, y - 58 * s, x + 42 * s, y - 76 * s, '#5a3a26', 3);
      poly(ctx, [[x + 42 * s, y - 76 * s], [x + 64 * s, y - 70 * s], [x + 42 * s, y - 63 * s]], flagColor);
    }
  };
  tent(56, 306, 1.1, f.has(2) ? '#1f7a72' : '#c6453c');          // diff 2: tent flag changes colour
  tent(196, 322, 0.9, null);
  // camels
  const camel = (x, y, s, blanket) => {
    ctx.fillStyle = '#b98a5e';
    ctx.beginPath(); ctx.ellipse(x, y - 34 * s, 34 * s, 17 * s, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, x - 10 * s, y - 52 * s, 13 * s, '#b98a5e');
    circ(ctx, x + 14 * s, y - 50 * s, 11 * s, '#b98a5e');
    line(ctx, x + 30 * s, y - 40 * s, x + 46 * s, y - 68 * s, '#b98a5e', 10 * s);
    ctx.beginPath(); ctx.ellipse(x + 52 * s, y - 70 * s, 11 * s, 7 * s, 0.4, 0, Math.PI * 2); ctx.fill();
    for (const lx of [-22, -12, 16, 26]) {
      line(ctx, x + lx * s, y - 20 * s, x + (lx + 3) * s, y, '#a87c52', 6 * s);
    }
    line(ctx, x - 34 * s, y - 40 * s, x - 42 * s, y - 14 * s, '#a87c52', 4 * s);
    rect(ctx, x - 16 * s, y - 58 * s, 34 * s, 16 * s, blanket);
    rect(ctx, x - 16 * s, y - 46 * s, 34 * s, 4 * s, '#e9c46a');
  };
  camel(330, 316, 1, f.has(0) ? '#5d7a9c' : '#a83a5c');          // diff 0: saddle blanket recoloured
  camel(240, 338, 0.82, '#1f7a72');
  camel(424, 300, 0.7, '#c46a2e');
  // pots + lantern by the tents
  if (!f.has(3)) {                                               // diff 3: a clay pot is gone
    ctx.fillStyle = '#a85c3a';
    ctx.beginPath(); ctx.ellipse(168, 312, 12, 15, 0, 0, Math.PI * 2); ctx.fill();
    rect(ctx, 161, 292, 14, 7, '#8a4a2e');
  }
  ctx.fillStyle = '#8a4a2e';
  ctx.beginPath(); ctx.ellipse(196, 318, 10, 12, 0, 0, Math.PI * 2); ctx.fill();
  line(ctx, 288, 322, 288, 288, '#5a3a26', 4);
  rect(ctx, 280, 272, 16, 18, '#3a2c1c');
  circ(ctx, 288, 281, 5.5, f.has(4) ? '#4a3a2c' : '#ffd98c');    // diff 4: lantern unlit
  if (!f.has(4)) circ(ctx, 288, 281, 13, 'rgba(255,217,140,0.3)');
  // cactus with a flower
  rect(ctx, 36, 252, 13, 52, '#4a7d4e');
  rect(ctx, 20, 268, 10, 22, '#4a7d4e'); rect(ctx, 20, 282, 18, 9, '#4a7d4e');
  if (!f.has(5)) circ(ctx, 42, 248, 7, '#e86a9c');               // diff 5: cactus flower missing
  signature(ctx, 'M. Vane', 'rgba(90,58,32,0.85)');
}

// ---- the gallery catalogue --------------------------------------------------
// diffs: [x, y, radius, label] in panel space, in the painter's index order.

export const PAINTINGS = [
  {
    id: 'harbor', title: 'I. Harbor at Dawn', artist: 'after M. Vane, 1911', paint: paintHarbor,
    diffs: [
      [338, 96, 34, 'a gull has flown'],
      [368, 252, 40, 'the red sail stripe is gone'],
      [77, 90, 36, 'the lighthouse lamp is dark'],
      [90, 50, 32, 'the harbour flag changed colour'],
      [153, 277, 36, 'an extra crate appeared'],
      [548, 340, 38, 'the signature was altered'],
    ],
  },
  {
    id: 'market', title: 'II. Market Square', artist: 'after M. Vane, 1913', paint: paintMarket,
    diffs: [
      [300, 128, 40, 'the clock tells another time'],
      [104, 240, 44, 'the awning stripes changed'],
      [191, 128, 36, 'a bunting flag is missing'],
      [352, 296, 36, 'the cat has vanished'],
      [480, 272, 38, 'apples became oranges'],
      [36, 150, 34, 'a lit window went dark'],
    ],
  },
  {
    id: 'cabin', title: 'III. Mountain Cabin', artist: 'after M. Vane, 1915', paint: paintCabin,
    diffs: [
      [306, 104, 44, 'the chimney smoke thinned'],
      [540, 252, 44, 'a pine tree is gone'],
      [213, 255, 36, 'the cabin window is dark'],
      [150, 328, 40, 'the sled was repainted'],
      [352, 272, 40, 'logs are missing from the pile'],
      [452, 262, 46, 'the deer has wandered off'],
    ],
  },
  {
    id: 'train', title: 'IV. Night Train', artist: 'after M. Vane, 1919', paint: paintTrain,
    diffs: [
      [114, 56, 40, 'new stars appeared'],
      [372, 221, 36, 'a carriage window went dark'],
      [96, 224, 36, 'the signal turned green'],
      [150, 200, 36, 'the station clock moved'],
      [252, 258, 42, 'the suitcases are missing'],
      [482, 224, 34, 'the engine number changed'],
    ],
  },
  {
    id: 'storm', title: 'V. Lighthouse Storm', artist: 'after M. Vane, 1922', paint: paintStorm,
    diffs: [
      [250, 92, 52, 'the beam sweeps higher'],
      [262, 282, 48, 'the foam crest was smoothed away'],
      [140, 216, 42, 'the ship lost its sail'],
      [544, 286, 36, 'the cottage window is dark'],
      [364, 336, 40, 'an extra rock appeared'],
      [318, 62, 34, 'a gull is missing'],
    ],
  },
  {
    id: 'desert', title: 'VI. Desert Caravan', artist: 'after M. Vane, 1926', paint: paintDesert,
    diffs: [
      [330, 266, 42, 'the saddle blanket was recoloured'],
      [482, 196, 46, 'the palm lost its fronds'],
      [116, 228, 36, 'the tent flag changed colour'],
      [168, 306, 36, 'a clay pot is gone'],
      [288, 281, 34, 'the lantern is unlit'],
      [42, 252, 36, 'the cactus flower is missing'],
    ],
  },
];
