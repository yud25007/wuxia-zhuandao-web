/* fixup.js — 修复 adapter canvas polyfill 的 dispatchEvent 黑洞
 * adapter 里: canvas.addEventListener → 路由到 fake document（emitter 注册表）
 *            canvas.dispatchEvent → 只 console.log，事件丢失
 * 这里把 dispatchEvent 接回 fake document，让 wx 触摸 → Cocos 输入链路打通。
 * 必须在 game.js 之后加载；canvas 对象可能晚出现，故轮询补patch。
 */
(function () {
  'use strict';
  // fixup 在 game.js 之后执行：此时 adapter 已换掉 window.XMLHttpRequest；
  // 原生构造器从 hud/更早的引用拿不到 → 用 iframe 的 contentWindow.XMLHttpRequest
  try { window.__nativeXHR0 = document.createElement('iframe').contentWindow.XMLHttpRequest; } catch (e) {}
  function patchCanvas(c) {
    if (!c || c.__rtPatched) return;
    c.__rtPatched = true;
    var orig = c.dispatchEvent;
    c.dispatchEvent = function (ev) {
      var r;
      try { r = orig.call(c, ev); } catch (e) {}
      try {
        var d = window.document;               // adapter 的 fake document（emitter）
        if (d && typeof d.dispatchEvent === 'function') d.dispatchEvent(ev);
      } catch (e) {}
      return r;
    };
    console.log('[fixup] canvas patched: dispatchEvent -> document');
  }
  function ensureAnimFrame() {
    var native = window.requestAnimationFrame || window.webkitRequestAnimationFrame ||
      function (cb) { return setTimeout(function () { cb(Date.now()); }, 16); };
    var nativeCancel = window.cancelAnimationFrame || window.cancelRequestAnimationFrame ||
      function (id) { clearTimeout(id); };
    if (typeof window.requestAnimFrame !== 'function') {
      try {
        Object.defineProperty(window, 'requestAnimFrame',
          { value: function (cb) { return native.call(window, cb); }, configurable: true, writable: true });
      } catch (e) { window.requestAnimFrame = native; }
      console.log('[fixup] requestAnimFrame alias restored');
    }
    if (typeof window.cancelAnimFrame !== 'function') {
      try {
        Object.defineProperty(window, 'cancelAnimFrame',
          { value: function (id) { return nativeCancel.call(window, id); }, configurable: true, writable: true });
      } catch (e) { window.cancelAnimFrame = nativeCancel; }
    }
  }
  // __cocos_require__ 的 moduleMap 认不得子包脚本名 → throw → bundle 链静默挂死。
  // 包一层兜底：registry 里找 → 同步 XHR 拉文件 eval → 再找。
  function wrapCocosRequire() {
    var oc = window.__cocos_require__;
    if (!oc || oc.__wrapped) return;
    oc.__wrapped = true;
    window.__cocos_require__ = function (moduleName) {
      try { return oc(moduleName); } catch (e) {
        var L = window.__loader;
        if (L && L.registry[moduleName]) return L.exec(moduleName);
        var urls = [moduleName];
        if (moduleName.indexOf('subpackages/') !== 0 && /Scripts|Scence|main/.test(moduleName)) {
          urls.push('subpackages/' + moduleName);
        }
        if (!/\.js$/.test(moduleName)) urls = urls.map(function (u) { return u; });
        for (var i = 0; i < urls.length; i++) {
          var u = urls[i];
          if (!/\.js$/.test(u)) u += '.js';
          try {
            var x = new XMLHttpRequest(); x.open('GET', u, false); x.send(null);
            if (x.status === 200) { (0, window.eval)(x.responseText); if (L && L.registry[u]) return L.exec(u); if (L && L.registry[moduleName]) return L.exec(moduleName); }
          } catch (e2) {}
        }
        throw e;
      }
    };
    console.log('[fixup] __cocos_require__ wrapped with fallbacks');
  }
  // 引擎用 document.getElementById('GameCanvas') 找画布；
  // 页面 document 被 adapter 换成 fake → 回退真 document
  function patchDoc() {
    try {
      var fake = window.document;
      var c = (fake.querySelector && fake.querySelector('canvas')) ||
              (document.querySelector && document.querySelector('canvas'));
      var real = (c && c.ownerDocument) || (window.__realDoc) || null;
      if (real && fake !== real && !fake.__realPatched) {
        fake.__realPatched = true;
        var oge = fake.getElementById ? fake.getElementById.bind(fake) : function () { return null; };
        fake.getElementById = function (id) { return real.getElementById(id) || oge(id); };
        if (fake.querySelector && !fake.__qsPatched) {
          fake.__qsPatched = true;
          var oqs = fake.querySelector.bind(fake), oqsa = fake.querySelectorAll.bind(fake);
          // 真节点优先：引擎要拿真 canvas，不是 polyfill wrapper
          fake.querySelector = function (s) { return real.querySelector(s) || oqs(s); };
          fake.querySelectorAll = function (s) { var r = real.querySelectorAll(s); return (r && r.length) ? r : oqsa(s); };
        }
        window.__realDoc = real;
        console.log('[fixup] fake document.getElementById -> real fallback');
      }
    } catch (e) {}
  }
  setInterval(patchDoc, 500);
  patchDoc();

  // adapter 的 XHR polyfill 在 web 上回调不灵 → 换回原生
  function restoreXHR() {
    try {
      if (!window.__nativeXHR0) window.__nativeXHR0 = window.__firstCapturedXHR || window.XMLHttpRequest;
      var cur = window.XMLHttpRequest;
      if (window.__nativeXHR0 && cur !== window.__nativeXHR0) {
        Object.defineProperty(window, 'XMLHttpRequest', { value: window.__nativeXHR0, configurable: true, writable: true });
        console.log('[fixup] XMLHttpRequest -> native');
      }
    } catch (e) {}
  }
  function patchAll() {
    wrapCocosRequire();
    restoreXHR();
    ensureAnimFrame();
    patchCanvas(window.screencanvas);
    patchCanvas(window.canvas);
    patchCanvas(window.__firstCanvas);
    try { if (window.cc && cc.game && cc.game.canvas) patchCanvas(cc.game.canvas); } catch (e) {}
  }
  patchAll();
  [300, 1000, 3000, 6000].forEach(function (ms) { setTimeout(patchAll, ms); });
  setInterval(patchAll, 4000);
})();
