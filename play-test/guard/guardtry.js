// 畫線護寵試玩記錄：選關、把每局畫的線記在這支手機、按「複製紀錄」貼給 Claude。不會自己把資料傳出去
(function () {
  var KEY = 'guardTry3', plays = [];
  try { plays = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { plays = []; }
  var css = document.createElement('style');
  css.textContent = '#gt{position:fixed;left:0;right:0;bottom:0;z-index:99999;display:none;gap:5px;padding:6px 6px calc(6px + env(safe-area-inset-bottom));background:#0006;font:15px sans-serif;box-sizing:border-box}#gt>*{flex:1 1 auto;min-width:0;height:42px;border:0;border-radius:10px;background:#fff;color:#333;font-size:15px;padding:0 4px;text-align:center}#gt .c{background:#ff8c3c;color:#fff;font-weight:bold}#gm{position:fixed;inset:0;z-index:100000;display:none;background:#000a;padding:16px;font:16px sans-serif}#gm div{background:#fff;border-radius:14px;padding:14px;max-width:480px;margin:8vh auto;color:#333}#gm textarea{width:100%;height:34vh;box-sizing:border-box;font-size:12px}#gm button{width:100%;height:46px;margin-top:8px;border:0;border-radius:10px;background:#ff8c3c;color:#fff;font-size:16px}';
  document.head.appendChild(css);
  var bar = document.createElement('div'); bar.id = 'gt'; document.body.appendChild(bar);
  var gm = document.createElement('div'); gm.id = 'gm'; gm.innerHTML = '<div><b id="gh"></b><textarea readonly></textarea><button id="gx">關閉</button></div>'; document.body.appendChild(gm);
  // 遊戲會吃掉觸控：按鈕列上的觸控不要傳下去
  [bar, gm].forEach(function (n) { ['touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'pointerdown', 'pointerup'].forEach(function (e) { n.addEventListener(e, function (v) { v.stopPropagation(); }); }); });
  var find = function (n) { var c = n.getComponent('PetGuard'); if (c) return c; for (var i = 0; i < n.children.length; i++) { c = find(n.children[i]); if (c) return c; } return null; };
  var G = function () { var s = window.cc && cc.director && cc.director.getScene(); return s && s.name === 'PetGuard' ? find(s) : null; };
  var MAX = 70, auto = false, lv = 3;
  var go = function (n) { var g = G(); if (!g) return; lv = (n - 1 + MAX) % MAX + 1; g.losses = 0; g.debugLevel(lv); sel.value = lv; };
  var add = function (t, f, c) { var b = document.createElement('button'); b.textContent = t; if (c) b.className = c; b.onclick = f; bar.appendChild(b); return b; };
  add('◀', function () { go(lv - 1); });
  var sel = document.createElement('select'); for (var i = 1; i <= MAX; i++) { var o = document.createElement('option'); o.value = i; o.textContent = '第' + i + '關'; sel.appendChild(o); } sel.onchange = function () { go(+sel.value); }; bar.appendChild(sel);
  add('▶', function () { go(lv + 1); });
  add('再玩', function () { go(lv); });
  add('答案', function () { go(lv); setTimeout(function () { var g = G(); if (g) { auto = true; g.debugSolve(); } }, 700); });
  // 少留幾個點：離直線 3 點以內的拿掉
  var thin = function (p) { if (p.length < 3) return p; var a = p[0], b = p[p.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), m = 0, k = 0; for (var i = 1; i < p.length - 1; i++) { var d = L < 1 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs(dx * (p[i][1] - a[1]) - dy * (p[i][0] - a[0])) / L; if (d > m) { m = d; k = i; } } return m < 3 ? [a, b] : thin(p.slice(0, k + 1)).slice(0, -1).concat(thin(p.slice(k))); };
  var text = function () { return '護寵紀錄 大力撞版1\n' + plays.map(function (o) { return [o.l, o.e === 'win' ? 'W' : 'L', o.s, o.st, 'r' + o.r, 'h' + o.h].join(',') + '|' + o.p.map(function (r) { return r.map(function (q) { return q.join(','); }).join(' '); }).join('/'); }).join('\n'); };
  var copy = add('', function () {
    if (!plays.length) { return; }
    var t = text(), ta = gm.querySelector('textarea'); ta.value = t; gm.style.display = 'block';
    var h = document.getElementById('gh'); h.textContent = '長按下面的字 → 全選 → 複製，貼給 Claude';
    var ok = function () { h.textContent = '已複製！貼給 Claude 就好'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () {}); else { ta.select(); try { if (document.execCommand('copy')) ok(); } catch (e) {} }
  }, 'c');
  document.getElementById('gx').onclick = function () { gm.style.display = 'none'; };
  var mark = function () { copy.textContent = '複製(' + plays.length + ')'; }; mark();
  // 清除要按兩下，免得按錯
  var gc = add('清除', null), sure = 0; gc.id = 'gc';
  gc.onclick = function () {
    if (!plays.length) return;
    if (!sure) { gc.textContent = '確定?'; gc.style.background = '#ffb3b3'; sure = setTimeout(function () { sure = 0; gc.textContent = '清除'; gc.style.background = ''; }, 3000); return; }
    clearTimeout(sure); sure = 0; gc.textContent = '清除'; gc.style.background = ''; plays = []; try { localStorage.removeItem(KEY); } catch (e) {}
    mark(); gm.style.display = 'none';
  };
  var rec = null, last = '';
  setInterval(function () {
    var g = G(); bar.style.display = g ? 'flex' : 'none'; if (!g || !g.def) return;
    var ph = g.phase, cur = g.levelIndex + 1;
    if (cur !== lv) { lv = cur; sel.value = lv; }
    if (rec) { var hold = g.swarm.stepNow === 'hold'; if (hold && !rec.on) rec.h++; rec.on = hold; }
    if (ph === last) return;
    if (ph === 'draw') rec = null;
    if ((ph === 'flash' || ph === 'survive') && !rec) { rec = { l: cur, h: 0, on: false, a: auto, p: [].concat.apply([], g.lines.map(function (l) { return g.lineRuns(l).map(function (r) { return thin(r.map(function (p) { return [Math.round(p.x), Math.round(p.y)]; })); }); })) }; auto = false; }
    if ((ph === 'win' || ph === 'lose') && rec) { rec.e = ph; rec.s = +g.held.toFixed(1); rec.st = ph === 'win' ? g.stars : 0; rec.r = g.swarm.rams || 0; if (!rec.a) { delete rec.on; delete rec.a; plays.push(rec); plays = plays.slice(-200); try { localStorage.setItem(KEY, JSON.stringify(plays)); } catch (e) {} mark(); } rec = null; }
    last = ph;
  }, 40);
  var asked = false, t = setInterval(function () {
    var s = window.cc && cc.director && cc.director.getScene(); if (!s) return;
    if (s.name === 'Lobby' && !asked) { asked = true; setTimeout(function () { cc.director.loadScene('PetGuard'); }, 1500); }
    var g = G(); if (g && g.def) { clearInterval(t); setTimeout(function () { go(3); window.TRY_OK = 1; }, 900); }
  }, 300);
})();
