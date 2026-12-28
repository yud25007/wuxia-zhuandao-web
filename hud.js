/* hud.js — 屏幕状态条：把启动链卡在哪直接显示出来
 * 1) 包 console.log/warn/error，留最近 14 条
 * 2) 包 requestAnimationFrame 计帧
 * 3) 每秒刷新：cc / scene / 帧数 / 日志尾巴
 */
(function () {
  'use strict';
  var W = window;

  // rAF 计数（最早的包装，adapter 恢复原生时会拿到这个）
  W.__rafCount = 0;
  var nativeRaf = W.requestAnimationFrame;
  W.requestAnimationFrame = function (cb) {
    W.__rafCount++;
    return nativeRaf.call(W, cb);
  };

  var lines = [];
  W.__hist = [];
  function push(tag, s) {
    W.__hist.push(tag + ' ' + s);
    if (W.__hist.length > 80) W.__hist.shift();
    lines.push(tag + ' ' + s);
    if (lines.length > 14) lines.shift();
    render();
  }
  ['log', 'warn', 'error'].forEach(function (k) {
    var oc = console[k].bind(console);
    console[k] = function () {
      var s = Array.prototype.map.call(arguments, function (a) {
        return (a && a.stack) ? String(a.message || a) : String(a);
      }).join(' ').slice(0, 160);
      push(k === 'log' ? '·' : (k === 'warn' ? 'w' : 'E'), s);
      oc.apply(null, arguments);
    };
  });
  W.addEventListener('error', function (e) { push('E', (e.message || '') + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
  W.addEventListener('unhandledrejection', function (e) { push('P', String((e.reason && e.reason.message) || e.reason).slice(0, 120)); });

  var box = null;
  function ensureBox() {
    if (box && box.parentNode) return;
    box = W.document.getElementById('hud') || W.document.createElement('div');
    box.id = 'hud';
    box.style.cssText = 'position:fixed;left:6px;top:6px;z-index:99;max-width:70%;max-height:46%;overflow:hidden;' +
      'font:10px/1.45 ui-monospace,Menlo,monospace;color:#7CFC9A;background:rgba(0,0,0,.62);' +
      'padding:5px 8px;border-radius:6px;white-space:pre-wrap;pointer-events:none;';
    (W.document.body || W.document.documentElement).appendChild(box);
  }
  function render() {
    ensureBox();
    var st = [];
    try {
      st.push('cc=' + (typeof W.cc));
      if (W.cc && W.cc.director) {
        var sc = W.cc.director.getScene();
        st.push('scene=' + (sc ? sc.name : '-'));
      }
      st.push('raf=' + W.__rafCount);
      if (W.cc && W.cc.game) st.push('gp=' + W.cc.game._paused + ' iid=' + W.cc.game._intervalId + ' prep=' + W.cc.game._prepared);
    } catch (e) { st.push('probe-err'); }
    box.textContent = st.join(' | ') + '\n' + lines.join('\n');
  }
  // 包 adapter.init / drawImage 抓 boot 期真错误
  (function () {
    var wrapped = false;
    setInterval(function () {
      var a = window.__globalAdapter;
      if (a && !a.__hw) {
        a.__hw = true; wrapped = true;
        var oi = a.init;
        a.init = function () {
          try { return oi.apply(this, arguments); }
          catch (e) {
            push('E', 'adapter.init throw: ' + e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' ~ ').slice(0, 220));
            throw e;
          }
        };
        push('>', 'adapter.init wrapped');
      }
    }, 120);
  })();

  // XHR 全生命周期探针
  (function () {
    var P = W.XMLHttpRequest.prototype;
    var oOpen = P.open, oSend = P.send;
    P.open = function (m, u) { this.__u = u; push('X>', m + ' ' + String(u).slice(-56)); return oOpen.apply(this, arguments); };
    P.send = function (b) {
      var self = this;
      push('Xs', String(self.__u).slice(-40));
      var oc2 = function () { push('Xd', self.readyState + ' ' + String(self.__u).slice(-40)); };
      self.addEventListener('load', oc2); self.addEventListener('error', oc2); self.addEventListener('timeout', oc2);
      return oSend.apply(this, arguments);
    };
  })();

  // 同步 XHR 探针：主线程冻结的嫌疑犯
  (function () {
    var oOpen = W.XMLHttpRequest.prototype.open;
    W.XMLHttpRequest.prototype.open = function (m, u, async) {
      if (async === false) push('X', 'sync-xhr ' + String(u).slice(-60));
      return oOpen.apply(this, arguments);
    };
  })();

  // 钉死 boot 链：包装 assetManager.loadScript / loadBundle，记 start+cb
  var amWrapped = false;
  function wrapAM() {
    try {
      var am = W.cc && W.cc.assetManager;
      if (!am || amWrapped || am.__hw) return;
      am.__hw = true; amWrapped = true;
      var ols = am.loadScript.bind(am);
      am.loadScript = function (list, cb) {
        push('>', 'loadScript ' + (list && list.length) + ' ' + String((list || [])[0]).slice(0, 40));
        var done = false;
        setTimeout(function () { if (!done) { done = true; push('>', 'loadScript TIMEOUT-fire cb'); cb && cb(null); } }, 900);
        return ols(list, function () { if (!done) { done = true; push('<', 'loadScript cb'); } cb && cb.apply(null, arguments); });
      };
      var olb = am.loadBundle.bind(am);
      am.loadBundle = function (name, o, cb) {
        if (typeof o === 'function') { cb = o; o = null; }
        push('>', 'loadBundle ' + name);
        var done = false;
        setTimeout(function () { if (!done) { done = true; push('>', 'loadBundle TIMEOUT ' + name); cb && cb(null, am.getBundle(name)); } }, 1200);
        return olb(name, o, function () { if (!done) { done = true; push('<', 'loadBundle cb ' + name); } cb && cb.apply(null, arguments); });
      };
      push('>', 'assetManager wrapped');
    } catch (e) {}
  }
  var lastBeat = Date.now();
  setInterval(function () {
    var g = Date.now() - lastBeat; lastBeat = Date.now();
    try { W.document.title = 'beat=' + Math.round(Date.now() / 1000) + ' raf=' + W.__rafCount + (g > 1200 ? ' GAP' + g : ''); } catch (e) {}
    if (g > 1200) console.log('BEAT GAP ' + g + 'ms raf=' + W.__rafCount + ' t=' + Math.round(Date.now() / 1000));
  }, 200);
  setInterval(wrapAM, 2500);
  setTimeout(function () {
    try { console.log('KEYS:: ' + Object.keys(W.cc || {}).slice(0, 30).join(',') + ' || game=' + (W.cc && W.cc.game ? Object.keys(W.cc.game).slice(0,12).join(',') : '-')); } catch (e) { console.log('KEYS err ' + e.message); }
  }, 25000);

  // 自愈：帧计数 3 秒不动且循环该活 → 重新kick主循环
  var lastCount = -1, lastMove = Date.now();
  setInterval(function () {
    render();
    try {
      if (W.__rafCount !== lastCount) { lastCount = W.__rafCount; lastMove = Date.now(); return; }
      if (Date.now() - lastMove > 3000 && W.__entryInit && !W.__nudged && (W.__rafCount || 0) <= 2) {
        W.__nudged = true;
        push('!', 'nudge entry-init (raf=' + W.__rafCount + ')');
        try { W.__entryInit(); } catch (e9) { push('E', 'nudge throw ' + e9.message); }
        lastMove = Date.now();
      }
      if (Date.now() - lastMove > 3000 && W.cc && W.cc.game && W.cc.game._prepared && !W.cc.game._paused) {
        lastMove = Date.now();
        W.cc.game._runMainLoop && W.cc.game._runMainLoop();
        push('!', 'loop re-kicked at raf=' + W.__rafCount);
      }
    } catch (e) {}
  }, 1000);
  render();
})();
