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
  function push(tag, s) {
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
    } catch (e) { st.push('probe-err'); }
    box.textContent = st.join(' | ') + '\n' + lines.join('\n');
  }
  setInterval(render, 1000);
  render();
})();
