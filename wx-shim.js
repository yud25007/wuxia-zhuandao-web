/* wx-shim.js — 在浏览器里模拟微信小程序运行时 API（最小可用集） */
(function () {
  'use strict';
  const W = window;
  const DOC = W.document; // 提前捕获：adapter 之后可能替换 window.document
  const DOC_CREATE = DOC.createElement.bind(DOC); // 原生 createElement（adapter 会改成返回 polyfill 画布）
  const LS = W.localStorage;   // 同上：adapter 会把它换成递归 polyfill
  const IMG0 = W.Image;        // 原生 Image（adapter 之后会换 polyfill）
  const AUDIO0 = W.Audio;      // 原生 Audio
  const canvasPool = [];
  let firstCanvas = null;

  function makeCanvas() {
    if (firstCanvas) return firstCanvas;
    const c = DOC_CREATE('canvas');
    c.id = 'GameCanvas';
    c.width = W.innerWidth; c.height = W.innerHeight;
    c.style.cssText = 'display:block;width:100%;height:100%;';
    if (!firstCanvas) {
      firstCanvas = c;
      const host = DOC.getElementById('game') || DOC.body;
    W.__bridgeReady = true; W.__bridgeHost = host && host.tagName + '#' + host.id;
      host.appendChild(c);
    }
    return c;
  }

  // 引擎靠 document.getElementById('GameCanvas') 找画布 → 提前立好（fake document 也认它）
  (function ensureGameCanvas() {
    const host = DOC.getElementById('game') || DOC.body;
    let c = DOC.getElementById('GameCanvas');
    if (!c) {
      c = DOC_CREATE('canvas');
      c.id = 'GameCanvas';
      c.style.cssText = 'display:block;width:100%;height:100%;';
      (host || DOC.body).appendChild(c);
    }
    firstCanvas = c;
    try { W.canvas = c; } catch (e) {}   // 引擎/Firs_scene 认 window.canvas
  })();

  const touchShim = {};
  function bindTouch(name) {
    if (touchShim[name]) return touchShim[name];
    const fns = [];
    touchShim[name] = fns;
    return fns;
  }
  ['onTouchStart', 'onTouchMove', 'onTouchEnd', 'onTouchCancel'].forEach(n => bindTouch(n));

  function touchEvent(list) {
    return list.map(t => ({ clientX: t.clientX, clientY: t.clientY, pageX: t.pageX, pageY: t.pageY, identifier: t.identifier }));
  }

  const wx = {
    // ---- 基础 ----
    createCanvas() { const c = makeCanvas(); canvasPool.push(c); return c; },
    getCanvas() { return firstCanvas || makeCanvas(); },
    get firstCanvas() { return firstCanvas; },
    createImage() { return new IMG0(); },
    createInnerAudioContext() {
      const a = new AUDIO0();
      const ctx = {
        src: '', loop: false, volume: 1, autoplay: false,
        _handlers: {},
        onCanplay(f) { (ctx._handlers.canplay = ctx._handlers.canplay || []).push(f); a.addEventListener('canplay', () => f()); },
        onPlay(f) { a.addEventListener('playing', () => f()); },
        onPause(f) { a.addEventListener('pause', () => f()); },
        onStop(f) { a.addEventListener('ended', () => f()); },
        onWaiting(f) { a.addEventListener('waiting', () => f()); },
        onSeeking(f) { a.addEventListener('seeking', () => f()); },
        onSeeked(f) { a.addEventListener('seeked', () => f()); },
        onLoadedTime(f) { a.addEventListener('durationchange', () => f({ duration: a.duration })); },
        onEnded(f) { (ctx._handlers.ended = ctx._handlers.ended || []).push(f); a.addEventListener('ended', () => f()); },
        onError(f) { a.addEventListener('error', () => f({})); },
        onTimeUpdate(f) { a.addEventListener('timeupdate', () => f({ currentTime: a.currentTime })); },
        play() { return a.play().catch(() => {}); },
        pause() { a.pause(); }, seek(t) { a.currentTime = t; }, stop() { a.pause(); a.currentTime = 0; },
        destroy() { a.src = ''; },
        get duration() { return a.duration; }, get currentTime() { return a.currentTime; },
        get paused() { return a.paused; }, set paused(v) { v ? a.pause() : a.play().catch(() => {}); },
      };
      return ctx;
    },
    // ---- 系统信息 ----
    getSystemInfoSync() {
      return {
        windowWidth: W.innerWidth, windowHeight: W.innerHeight,
        screenWidth: W.screen.width, screenHeight: W.screen.height,
        pixelRatio: W.devicePixelRatio, devicePixelRatio: W.devicePixelRatio,
        platform: 'devtools', system: 'macOS 14', model: 'web',
        brand: 'web', language: 'zh_CN', version: '3.8.7',
        SDKVersion: '3.8.7', benchmarkLevel: -1,
        safeArea: { left: 0, top: 0, right: W.innerWidth, bottom: W.innerHeight, width: W.innerWidth, height: W.innerHeight },
        statusBarHeight: 0, safeAreaInsets: { top: 0, right: 0, bottom: 0, left: 0 },
      };
    },
    getSystemInfo(o) { const r = wx.getSystemInfoSync(); (o && o.success || (() => {}))(r); },
    // ---- 环境 ----
    env: { USER_DATA_PATH: '/user-data', VERSION: '3.8.7' },
    // ---- 存储 ----
    getStorageSync(k) { const v = LS.getItem(k); try { return JSON.parse(v); } catch (e) { return v == null ? '' : v; } },
    setStorageSync(k, v) { LS.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); },
    removeStorageSync(k) { LS.removeItem(k); },
    getStorageInfoSync() { const keys = Object.keys(LS); return { keys, currentSize: 0, limitSize: 10240 }; },
    getStorage(o) { const v = wx.getStorageSync(o.key); (o.success || (() => {}))({ data: v }); },
    setStorage(o) { wx.setStorageSync(o.key, o.data); (o.success || (() => {}))({}); },
    // ---- 生命周期/事件 ----
    onShow(f) { DOC.addEventListener('visibilitychange', () => { if (!DOC.hidden) f(); }); f && f(); },
    onHide(f) { DOC.addEventListener('visibilitychange', () => { if (DOC.hidden) f(); }); },
    onError(f) { W.addEventListener('error', e => f({ message: e.message, error: e.error, promiseReject: e.reason })); },
    offError() {},
    onWindowResize(f) { W.addEventListener('resize', () => f({ windowWidth: W.innerWidth, windowHeight: W.innerHeight, sizeChanged: true })); },
    offWindowResize() {},
    onDeviceOrientationChange(f) { W.addEventListener('orientationchange', () => f({})); },
    onNetworkStatusChange(f) { W.addEventListener('online', () => f({ isConnected: true, networkType: 'wifi' })); f({ isConnected: true, networkType: 'wifi' }); },
    offNetworkStatusChange() {},
    onAccelerometerChange(f) { /* no sensor */ },
    startAccelerometer() {}, stopAccelerometer() {},
    onKeyboardInput(f) {}, offKeyboardInput() {},
    // ---- 触摸 ----
    onTouchStart(f) { touchShim.onTouchStart.push(f); },
    onTouchMove(f) { touchShim.onTouchMove.push(f); },
    onTouchEnd(f) { touchShim.onTouchEnd.push(f); },
    onTouchCancel(f) { touchShim.onTouchCancel.push(f); },
    // ---- 广告/上下文 ----
    onDirectAdStatusChange() {}, getDirectAdStatusSync() { return 0; },
    getOpenDataContext() { return { postMessage() {}, canvas: firstCanvas }; },
    getSharedCanvas() { return firstCanvas || makeCanvas(); },
    getGameServerManager() { return null; },
    // ---- 文件 ----
    getFileSystemManager() {
      const KEY = p => 'fs:' + p;
      const store = () => { try { return JSON.parse(LS.getItem('__fs') || '{}'); } catch (e) { return {}; } };
      const save = m => LS.setItem('__fs', JSON.stringify(m));
      const noop = () => {};
      const fm = {
        readFile(a, b, c) {
          // 双风格：readFile({filePath,encoding,success,fail}) 与 readFile(path, enc, cb(err,data))
          let o, cb = null;
          if (typeof a === 'string') { o = { filePath: a, encoding: b }; cb = c; }
          else o = a;
          const p = o.filePath || o.path || o.url;
          if (p === undefined && !W.__undefLogged) { W.__undefLogged = 1; console.log('[shim] readFile undefined-path stack: ' + (new Error()).stack.split('\n').slice(2, 6).join(' ~ ').slice(0, 400)); }
          const enc = o.encoding || 'utf8';
          const done = (err, data) => {
            if (cb) { cb(err || null, err ? null : data); return; }
            if (err) (o.fail || noop)({ errMsg: 'readFile:fail ' + p + ' ' + err });
            else (o.success || noop)({ data });
          };
          const DL = W.__dlStore || (W.__dlStore = {});
          const BIN = /\.(zip|bin|png|jpg|jpeg|webp|gif|unity3d|dat|mp3|ogg|wav)$/i;
          if (typeof p === 'string' && DL[p] && (p.indexOf('dl/') === 0 || p.indexOf('blob:') === 0)) {
            const rec = DL[p];
            const useText = enc && !BIN.test(p) && rec.isText;
            done(null, useText ? rec.text : rec.buf); return;
          }
          const m = store(); const k = KEY(p);
          if (k in m) { done(null, m[k]); return; }
          const wantBin = !enc || BIN.test(String(p));
          if (W.__fetchLog !== 0) { W.__fetchLog = (W.__fetchLog || 0); if (W.__fetchLog < 60) console.log('[shim] fetch ' + String(p).slice(-60)); }
          fetch(fixUrl(p)).then(r => { if (!r.ok) throw new Error(r.status); return wantBin ? r.arrayBuffer() : r.text(); })
            .then(x => { if ((W.__fdone = (W.__fdone||0) + 1) <= 40) console.log('[shim] fetch-done ' + String(p).slice(-44) + ' ' + (x.byteLength || (x && x.length))); return x; })
            .then(txt => done(null, txt))
            .catch(e => done(e.message || String(e), null));
        },
        readFileSync(p, enc) {
          const m = store(); const k = KEY(p);
          if (!(k in m)) { const e = new Error('readFileSync:fail ENOENT ' + p); e.code = 'ENOENT'; throw e; }
          return m[k];
        },
        writeFileSync(p, d) { const m = store(); m[KEY(p)] = typeof d === 'string' ? d : d; save(m); },
        writeFile(o) {
          const p = o.filePath || o.path;
          const m = store(); m[KEY(p)] = typeof o.data === 'string' ? o.data : o.data;
          save(m); (o.success || noop)({});
        },
        writeFileAsync(o) { fm.writeFile(o); },
        appendFileSync(p, d) { const m = store(); const k = KEY(p); m[k] = (m[k] || '') + d; save(m); },
        mkdir(o) { (o.success || noop)({}); },
        mkdirSync() {},
        access(o) { (o.success || noop)({}); },
        accessSync() { return true; },
        unlink(o) { (o.success || noop)({}); },
        unlinkSync() {},
        readdir(o) { (o.success || noop)({ files: [] }); },
        readdirSync() { return []; },
        stat(o) { (o.success || noop)({ stats: { isFile: () => true, isDirectory: () => false, size: 0 } }); },
        statSync() { return { isFile: () => true, isDirectory: () => false, size: 0 }; },
        rmSync() {}, saveSync() {},
        copyFile(o) {
          const m = store(); const src = m[KEY(o.srcPath || o.src)];
          if (src !== undefined) { m[KEY(o.destPath || o.dest)] = src; save(m); (o.success || noop)({}); }
          else (o.success || noop)({});
        },
        copyFileSync(s, d2) { const m = store(); const src = m[KEY(s)]; if (src !== undefined) { m[KEY(d2)] = src; save(m); } },
        getSavedFilePath(p) { return p; },
      };
      return fm;
    },
    downloadFile(o) {
      const DL = W.__dlStore || (W.__dlStore = {});
      console.log('[shim] dl START ' + String(o.url).slice(-48));
      fetch(fixUrl(o.url)).then(r => {
        if (!r.ok && (r.status === 404 || r.status === 502)) {
          const fb = localFallback(o.url);
          if (fb) {
            const hit = fb.find(x => localExists(x));
            if (hit) { console.log('[shim] dl 404->local ' + hit); return fetch(fixUrl(hit)).then(r2 => r2.arrayBuffer()); }
          }
        }
        if (!r.ok) throw new Error(r.status);
        return r.arrayBuffer();
      }).then(b => {
        console.log('[shim] dl DONE ' + String(o.url).slice(-48) + ' ' + b.byteLength);
        const key = 'dl/' + o.url;
        const isText = o.responseType === 'text' || /\.(json|txt|xml|csv|js)$/i.test(o.url);
        DL[key] = { buf: b, text: new TextDecoder().decode(b), isText };
        W.__dlCount = (W.__dlCount || 0) + 1;
        if (/zip|EData/i.test(o.url)) console.log('[shim] dl ' + o.url.split('/').pop() + ' bytes=' + b.byteLength);
        // 引擎会把 tempFilePath 当 image src 用 → 给 blob URL
        let objUrl = key;
        try { objUrl = W.URL.createObjectURL(new Blob([b], { type: o.responseType === 'text' ? 'text/plain' : 'application/octet-stream' })); } catch (e) {}
        DL[objUrl] = DL[key]; // blob URL 也挂记录，readFile 靠 isText 决定 text/buf
        (o.success || (() => {}))({ data: b, tempFilePath: objUrl, filePath: objUrl, statusCode: 200 });
      }).catch(e => (o.fail || (() => {}))({ errMsg: String(e) }));
      return { onProgressUpdate(f) {}, onHeadersReceive(f) {}, offProgressUpdate() {}, abort() {} };
    },
    // ---- 网络 ----
    request(o) {
      if (typeof wlog !== 'undefined' && wlog.length < 400) wlog.push('req:' + String(o.url).slice(-36));
      fetch(fixUrl(o.url), { method: o.method || 'GET', headers: o.header, body: o.data ? (typeof o.data === 'string' ? o.data : JSON.stringify(o.data)) : undefined })
        .then(function (r) {
          if (typeof wlog !== 'undefined' && wlog.length < 400) wlog.push('reqok:' + r.status);
          return r.text().then(function (t) { return { t: t, st: r.status, hdr: Object.fromEntries(r.headers) }; });
        })
        .then(function (x) {
          let data = x.t; try { data = JSON.parse(x.t); } catch (e) {}
          (o.success || function () {})({ data: data, statusCode: x.st, header: x.hdr });
        })
        .catch(function (e) { (o.fail || function () {})({ errMsg: String(e) }); });
      return { abort() {}, onHeadersReceive() {}, offHeadersReceive() {} };
    },
    connectSocket(o) {
      console.log('[wx] connectSocket ' + o.url);
      let ws = null;
      const api = {
        send(m) { ws && ws.send(typeof m.data === 'string' ? m.data : JSON.stringify(m.data)); },
        close() { ws && ws.close(); },
        onOpen(f) { ws = new W.WebSocket(o.url); ws.onopen = () => { console.log('[wx] ws open'); f({}); }; ws.onmessage = e => (api._onMessage || (() => {}))(e); ws.onclose = () => (api._onClose || (() => {}))({}); ws.onerror = e => (api._onError || (() => {}))(e); },
        onMessage(f) { api._onMessage = e => f({ data: e.data }); if (ws) ws.onmessage = api._onMessage; },
        onClose(f) { api._onClose = f; }, onError(f) { api._onError = f; },
      };
      return api;
    },
    // ---- 子包 ----
    loadSubpackage(o) {
      const name = o.name;
      console.log('[shim] loadSubpackage ' + name);
      fetch('subpackages/' + name + '/game.js')
        .then(r => r.text())
        .then(t => { (0, W.eval)(t); (o.success || (() => {}))({}); })
        .catch(e => { console.error('loadSubpackage fail', name, e); (o.fail || (() => {}))(e); });
      return { then(ok) { return ok(); }, catch() {} };
    },
    // ---- 杂项 ----
    setUserCloudStorage() {}, getUserCloudStorage(o) { (o.success || (() => {}))({}); },
    reportAnalytics() {}, reportEvent() {},
    preloadSubpackage(o) { (o.success || (() => {}))({}); },
    initGLTexture() {},
    getPerformance() { return { memoryUsage: () => ({}) }; },
    onTouchmove(f) { wx.onTouchMove(f); },
  };

  // 触摸事件桥：window capture 捕获真实触摸/鼠标 → wx 回调
  // （adapter 会 polyfill document/canvas/Event，冒泡路径不可靠，capture 最稳）
  W.__touchCounts = W.__touchCounts || {};
  const fire = (name, ev) => {
    W.__touchCounts[name] = (W.__touchCounts[name] || 0) + 1;
    const pts = ev.touches || (ev.type === 'mousedown' ? [ev] : (ev.changedTouches && ev.changedTouches.length ? ev.changedTouches : [ev]));
    const list = touchEvent(Array.from(pts).map(t => ({ clientX: t.clientX, clientY: t.clientY, pageX: t.pageX, pageY: t.pageY, identifier: t.identifier || 0 })));
    const e = { touches: list, changedTouches: list, timestamp: Date.now() };
    touchShim[name].forEach(f => f(e));
  };
  // 跨域 https 在部分浏览器 fetch 悬挂 → 走同源 /proxy?url=
  function fixUrl(u) {
    if (typeof u !== 'string' || !/^https?:\/\//.test(u)) return u;
    try { if (new URL(u).host === W.location.host) return u; } catch (e) {}
    return '/proxy?url=' + encodeURIComponent(u);
  }
  W.__fixUrl = fixUrl;

  // CDN 404 的远程 bundle 文件 → 回退本地包镜像（remote/<b>/x → subpackages/<b>/x 或 assets/<b>/x）
  function localExists(p) {
    try {
      var x = new (W.XMLHttpRequest || XMLHttpRequest)();
      x.open('HEAD', p, false); x.send(null);
      return x.status === 200;
    } catch (e) { return false; }
  }
  function localFallback(u) {
    var m = /remote\/([^/]+)\/(.+)$/.exec(String(u));
    if (!m) return null;
    return ['subpackages/' + m[1] + '/' + m[2], 'assets/' + m[1] + '/' + m[2]];
  }

  W.__fire = fire;
  const capBind = (target, type, name, prevent) => {
    target.addEventListener(type, ev => { fire(name, ev); if (prevent) ev.preventDefault(); }, true);
  };
  W.addEventListener('mousedown', ev => fire('onTouchStart', ev), true);
  W.addEventListener('mousemove', ev => { if (ev.buttons) fire('onTouchMove', ev); }, true);
  W.addEventListener('mouseup', ev => fire('onTouchEnd', ev), true);
  W.addEventListener('touchstart', ev => { fire('onTouchStart', ev); ev.preventDefault(); }, true);
  W.addEventListener('touchmove', ev => { fire('onTouchMove', ev); ev.preventDefault(); }, true);
  W.addEventListener('touchend', ev => fire('onTouchEnd', ev), true);
  W.addEventListener('touchcancel', ev => fire('onTouchCancel', ev), true);
  // host 兜底（capture 已覆盖，双保险）
  const host0 = W.document.getElementById('game') || W.document.body;
  if (host0 && host0.addEventListener) {
    W.__bridgeReady = true;
    ['mousedown', 'touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(t => {
      const name = t === 'mousedown' ? 'onTouchStart' : t === 'touchmove' ? 'onTouchMove' : t === 'touchend' ? 'onTouchEnd' : t === 'touchcancel' ? 'onTouchCancel' : 'onTouchStart';
      host0.addEventListener(t, ev => fire(name, ev), true);
    });
  }

  // Cocos 主循环依赖 window.requestAnimFrame（legacy alias），adapter 会吞掉它 —— 提前立好
  (function ensureAnimFrame() {
    var native = W.requestAnimationFrame || W.webkitRequestAnimationFrame ||
      function (cb) { return setTimeout(function () { cb(Date.now()); }, 16); };
    var nativeCancel = W.cancelAnimationFrame || W.cancelRequestAnimationFrame ||
      function (id) { clearTimeout(id); };
    if (typeof W.requestAnimFrame !== 'function') {
      try {
        Object.defineProperty(W, 'requestAnimFrame',
          { value: function (cb) { return native.call(W, cb); }, configurable: true, writable: true });
      } catch (e) { W.requestAnimFrame = native; }
    }
    if (typeof W.cancelAnimFrame !== 'function') {
      try {
        Object.defineProperty(W, 'cancelAnimFrame',
          { value: function (id) { return nativeCancel.call(W, id); }, configurable: true, writable: true });
      } catch (e) { W.cancelAnimFrame = nativeCancel; }
    }
  })();

  // 每个 wx 方法加调用痕迹（抓悬挂前最后一个调用）
  var wlog = [];
  Object.keys(wx).forEach(function (k) {
    var v = wx[k];
    if (typeof v === 'function') {
      wx[k] = function () {
        if (wlog.length < 400) {
          wlog.push(k);
          try { W.__wlog = wlog; } catch (e) {}
        }
        return v.apply(wx, arguments);
      };
    }
  });

  W.wx = wx;
  console.log('[wx-shim] ready');
})();
