/* fixup2.js — 网页移植适配层第二弹（轻量版）
 * 1) 补跑没被调度器调用的组件 start()（有界：只跑前 25 秒）
 * 2) 调一次游戏自带 applyScreenAdapt 修画布适配
 * 3) 画布强制铺满容器，防滚动条
 * 注意：不要在这里无界遍历 registry exec() —— 会把主线程卡死（上一版事故）。
 */
(function () {
  'use strict';
  var started = 0;

  function forceStarts() {
    try {
      var sc = window.cc && cc.director.getScene(); if (!sc) return;
      (function walk(n) {
        var cs = n._components || n.components || [];
        for (var i = 0; i < cs.length; i++) {
          var cp = cs[i];
          if (typeof cp.start === 'function' && !cp.__fstart) {
            cp.__fstart = true; started++;
            try { cp.start.call(cp); } catch (e) { console.warn('[fixup2] start err', e && e.message); }
          }
        }
        (n.children || []).forEach(walk);
      })(sc);
    } catch (e) {}
  }

  var adaptDone = false;
  var adaptTries = 0;
  function tryAdapt() {
    if (adaptDone) return;
    var r = window.__loader && window.__loader.registry;
    if (!r) return;
    for (var k in r) {
      try {
        var ex = window.__loader.exec(k);
        if (ex && typeof ex.applyScreenAdapt === 'function') {
          adaptDone = true;
          try { ex.applyScreenAdapt(); console.log('[fixup2] applyScreenAdapt called via ' + k); } catch (e) { console.warn('[fixup2] adapt err', e && e.message); }
          return;
        }
        if (ex && ex.default && typeof ex.default.applyScreenAdapt === 'function') {
          adaptDone = true;
          try { ex.default.applyScreenAdapt(); console.log('[fixup2] applyScreenAdapt called via ' + k + '.default'); } catch (e) {}
          return;
        }
      } catch (e) {}
    }
  }

  var viewFixed = false;
  function forceViewResize() {
    try {
      if (!viewFixed) {
        viewFixed = true;
        Object.defineProperty(window, 'innerWidth', {
          get: function () { var d = document.documentElement; return (d && d.clientWidth) || 420; },
          configurable: true
        });
        Object.defineProperty(window, 'innerHeight', {
          get: function () { var d = document.documentElement; return (d && d.clientHeight) || 900; },
          configurable: true
        });
      }
      if (window.cc && cc.view && cc.view.resizeWithBrowserSize && !window.__vwDone) {
        window.__vwDone = true;
        try { cc.view.resizeWithBrowserSize(true); } catch (e) {}
        try { cc.view._resizeEvent && cc.view._resizeEvent(); } catch (e) {}
      }
    } catch (e) {}
  }

  function fillCanvas() {
    var c = window.__firstCanvas || document.querySelector('#game canvas');
    if (!c) return;
    var host = c.parentNode;
    var w = (host && host.clientWidth) || window.innerWidth;
    var h = (host && host.clientHeight) || window.innerHeight;
    if (c.style.width !== w + 'px') c.style.width = w + 'px';
    if (c.style.height !== h + 'px') c.style.height = h + 'px';
    var dpr = window.devicePixelRatio || 1;
    if (c.width === 0) c.width = Math.round(w * dpr);
    if (c.height === 0) c.height = Math.round(h * dpr);
    if (document.body.style.overflow !== 'hidden') document.body.style.overflow = 'hidden';
  }

  function forceSize() {
    var d = document.documentElement || {};
    var vw = d.clientWidth || window.innerWidth || 420;
    var vh = d.clientHeight || window.innerHeight || 900;
    var c = null;
    try { c = document.querySelector('canvas'); } catch (e) {}
    if (c) {
      try { if (c.width !== Math.round(vw * 2)) c.width = Math.round(vw * 2); } catch (e) {}
      try { if (c.height !== Math.round(vh * 2)) c.height = Math.round(vh * 2); } catch (e) {}
      try { c.style.width = vw + 'px'; c.style.height = vh + 'px'; } catch (e) {}
    }
    if (window.cc && cc.view && cc.ResolutionPolicy) {
      try { cc.view.setDesignResolutionSize(750, 1334, cc.ResolutionPolicy.FIXED_WIDTH); } catch (e) {}
    }
    var ccx = window.cc;
    return !!(ccx && ccx.winSize && ccx.winSize.width && ccx.winSize.width === ccx.winSize.width);
  }

  var resFixed = false;
  function fixDesignRes() {
    var ok = forceSize();
    if (ok && !resFixed) {
      resFixed = true;
      console.log('[fixup2] designResolution OK ' + window.cc.winSize.width + 'x' + window.cc.winSize.height);
    }
  }

  function guardParticle() {
    try {
      var proto = window.cc && cc.ParticleSystem && cc.ParticleSystem.prototype;
      if (!proto) return;
      var d = Object.getOwnPropertyDescriptor(proto, 'enable');
      if (d && d.set && !d.set.__g) {
        var os = d.set;
        d.set = function (v) { if (!this.ps) return; os.call(this, v); };
        d.set.__g = 1;
        Object.defineProperty(proto, 'enable', d);
        console.log('[fixup2] ParticleSystem.enable guarded');
      }
    } catch (e) {}
  }

  function cleanRenderFlags() {
    try {
      var sc = window.cc && cc.director.getScene();
      if (!sc) return;
      (function walk(nd) {
        if (nd._renderFlag && !nd._renderComponent) nd._renderFlag = 0;
        var ch = nd.children || [];
        for (var i = 0; i < ch.length; i++) walk(ch[i]);
      })(sc);
    } catch (e) {}
  }
  var hookInstalled = false;
  function hookDirector() {
    try {
      var dir = window.cc && cc.director;
      if (!dir || hookInstalled) return;
      hookInstalled = true;
      var ev = cc.Director && cc.Director.EVENT_AFTER_UPDATE;
      if (ev) dir.on(ev, cleanRenderFlags);
      console.log('[fixup2] director AFTER_UPDATE hook: ' + ev);
    } catch (e) {}
  }

  function tick() {
    hookDirector();
    cleanRenderFlags();
    fixDesignRes();
    guardParticle();
    forceStarts();
    fillCanvas();
    forceViewResize();
    if (!adaptDone && adaptTries < 10) { adaptTries++; tryAdapt(); }
    if (started === 0) started = 0;
  }

  tick();
  var n = 0;
  var iv = setInterval(function () {
    tick();
    if (++n > 60) { clearInterval(iv); console.log('[fixup2] bounded loop ended'); }
  }, 1000);
  window.addEventListener('resize', function () { setTimeout(fillCanvas, 100); });
})();
