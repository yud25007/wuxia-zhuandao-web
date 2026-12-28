/* loader.js — 复刻微信小游戏模块系统：define / require / GameGlobal / requirePlugin / 子包按需加载 */
(function () {
  'use strict';
  const W = window;
  W.GameGlobal = W;
  const XHR0 = W.XMLHttpRequest; // 捕获原生构造，防 adapter 后续污染

  const registry = Object.create(null);   // name -> {name, factory, loaded, exports}
  const pending = Object.create(null);    // url -> Promise<text>

  function joinPath(p) {
    const out = [];
    for (const seg of String(p).split('/')) {
      if (seg === '' || seg === '.') continue;
      if (seg === '..') out.pop(); else out.push(seg);
    }
    return out.join('/');
  }

  function candidates(req, fromName) {
    const c = [];
    const add = s => { s = joinPath(s); if (s && c.indexOf(s) < 0) c.push(s); };
    if (req.startsWith('./') || req.startsWith('../')) {
      const dir = fromName ? fromName.slice(0, fromName.lastIndexOf('/') + 1) : '';
      add(dir + req);
      add(dir + req + '.js');
    } else if (req.startsWith('/')) {
      add(req.slice(1));
      add(req.slice(1) + '.js');
    } else {
      add(req);
      add(req + '.js');
      add('__plugin__/' + req);
      add('__plugin__/' + req + '.js');
      // 子包内模块也可能以子包根为前缀被引用
      add('subpackages/' + req);
      add('subpackages/' + req + '.js');
    }
    return c;
  }

  function fetchText(url) {
    if (!(url in pending)) {
      pending[url] = fetch(url).then(r => { if (!r.ok) throw new Error(url + ' -> ' + r.status); return r.text(); });
    }
    return pending[url];
  }

  function exec(name) {
    const m = registry[name];
    if (!m) return undefined;
    if (m.loaded) return m.exports;
    m.loaded = true;
    m.exports = {};
    const mod = { exports: m.exports };
    m.factory(makeRequire(name), mod, m.exports);
    m.exports = mod.exports;
    return m.exports;
  }

  function makeRequire(fromName) {
    return function req(r) {
      for (const cand of candidates(r, fromName)) {
        if (registry[cand]) return exec(cand);
      }
      // 未注册：尝试把对应文件当作模块文件加载（plugin / 独立 js）
      for (const cand of candidates(r, fromName)) {
        const url = cand === fromName ? null : urlFor(cand);
        if (url) {
          // 同步加载不可行 —— 记录并在下一 tick 重试
          break;
        }
      }
      const url = urlFor(r, fromName);
      if (url) {
        // 同步文件加载：用 XHR（加载器在页面启动期使用，可接受同步）
        const xhr = new XHR0();
        xhr.open('GET', url, false);
        xhr.send(null);
        console.log('[loader] fetch', url, xhr.status, 'keys-before', Object.keys(registry).length);
        if (xhr.status === 200) {
          (0, W.eval)(xhr.responseText);
          console.log('[loader] after-eval keys', Object.keys(registry).join(','));
          for (const cand of candidates(r, fromName)) {
            if (registry[cand]) return exec(cand);
          }
        }
      }
      throw new Error('[loader] module not found: ' + r + (fromName ? ' (from ' + fromName + ')' : ''));
    };
  }

  function urlFor(name, fromName) {
    // 已知文件位置映射
    if (name.startsWith('__plugin__/')) {
      const appid = name.split('/')[1];
      return 'plugin/' + appid + '.js';
    }
    if (name.startsWith('subpackages/')) return name;
    if (name === 'cocos2d-js-min.js') return 'cocos2d-js-min.js';
    return null;
  }

  W.define = function (name, factory) {
    if (typeof name !== 'string') { // define(factory) 形式
      factory = name; name = '__anonymous__' + Object.keys(registry).length;
    }
    registry[normalizeDefName(name)] = { name: normalizeDefName(name), factory, loaded: false, exports: undefined };
  };
  function normalizeDefName(n) { return joinPath(n); }

  W.require = makeRequire(null);

  // requirePlugin：alias -> plugin appid（微信运行时注入的那份在这里补上）
  const pluginInfoMap = { cocos: { appid: 'wx7095f7fa398a2f30' } };
  W.requirePlugin = function (path) {
    const pos = path.indexOf('/');
    const alias = pos === -1 ? path : path.substr(0, pos);
    const pagePath = pos === -1 ? '' : path.substr(pos + 1);
    if (!pluginInfoMap.hasOwnProperty(alias)) throw new Error('Plugin ' + alias + ' is not defined.');
    const real = '__plugin__/' + pluginInfoMap[alias].appid + (pagePath ? '/' + pagePath : '');
    return W.require(real);
  };

  // 供调试
  W.__loader = { registry, exec, makeRequire, candidates };
  console.log('[loader] ready');
})();
