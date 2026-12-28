
	define("@swc/runtime/_class_call_check.js", function(require, module, exports){ 			
"use strict";function _class_call_check(c,a){if(!(c instanceof a))throw TypeError("Cannot call a class as a function")}exports._=_class_call_check; 
 			});
 		define("@swc/runtime/_create_class.js", function(require, module, exports){ 			
"use strict";function _defineProperties(e,r){for(var t=0;t<r.length;t++){var n=r[t];n.enumerable=n.enumerable||!1,n.configurable=!0,"value"in n&&(n.writable=!0),Object.defineProperty(e,n.key,n)}}function _create_class(e,r,t){return r&&_defineProperties(e.prototype,r),t&&_defineProperties(e,t),e}exports._=_create_class; 
 			});
 		define("@swc/runtime/_define_property.js", function(require, module, exports){ 			
"use strict";function _define_property(e,r,t){return r in e?Object.defineProperty(e,r,{value:t,enumerable:!0,configurable:!0,writable:!0}):e[r]=t,e}exports._=_define_property; 
 			});
 		define("@swc/runtime/_instanceof.js", function(require, module, exports){ 			
"use strict";function _instanceof(n,t){return null!=t&&"u">typeof Symbol&&t[Symbol.hasInstance]?!!t[Symbol.hasInstance](n):n instanceof t}exports._=_instanceof; 
 			});
 		define("@swc/runtime/_type_of.js", function(require, module, exports){ 			
"use strict";function _type_of(o){return o&&"u">typeof Symbol&&o.constructor===Symbol?"symbol":typeof o}exports._=_type_of; 
 			});
 		define("Firs_scene.js", function(require, module, exports){ 			
"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
var _class_call_check = require("@swc/runtime/_class_call_check");
var _create_class = require("@swc/runtime/_create_class");
var _define_property = require("@swc/runtime/_define_property");
var WebGLImageRenderer = /*#__PURE__*/ function() {
    "use strict";
    function WebGLImageRenderer() {
        _class_call_check._(this, WebGLImageRenderer);
        _define_property._(this, "firstcanvas", null);
        this.VSHADER_SOURCE = "\n          attribute vec4 a_Position;\n          attribute vec2 a_TexCoord;\n          varying vec2 v_TexCoord;\n          void main() {\n            gl_Position = a_Position;\n            v_TexCoord = a_TexCoord;\n          }\n        ";
        this.FSHADER_SOURCE = "\n          #ifdef GL_ES\n          precision mediump float;\n          #endif\n          uniform sampler2D u_Sampler;\n          varying vec2 v_TexCoord;\n          void main() {\n            gl_FragColor = texture2D(u_Sampler, v_TexCoord);\n          }\n        ";
        this.gl = null;
        this.program = null;
        this.texture = null;
        this.vertexBuffer = null;
        this.initialized = false;
        // 显示模式：
        // 'contain' —— 图片完整显示，保持原比例，居中（四周留黑）
        // 'cover'   —— 图片铺满屏幕，居中裁掉溢出的部分
        this.fit = 'contain';
    }
    _create_class._(WebGLImageRenderer, [
        {
            key: "setFit",
            value: function setFit(mode) {
                this.fit = mode === 'cover' ? 'cover' : 'contain';
            }
        },
        {
            key: "init",
            value: function init(gl) {
                if (this.initialized) return true;
                this.gl = gl;
                // Initialize shaders
                this.program = this._createProgram(gl, this.VSHADER_SOURCE, this.FSHADER_SOURCE);
                if (!this.program) {
                    console.error('Failed to initialize shaders');
                    return false;
                }
                gl.useProgram(this.program);
                // 顶点数据依赖图片真实尺寸与显示模式，改为在图片 onload之后再计算
                this.vertexBuffer = gl.createBuffer();
                if (!this.vertexBuffer) {
                    console.error('Failed to create vertex buffer');
                    return false;
                }
                var a_Position = gl.getAttribLocation(this.program, 'a_Position');
                var a_TexCoord = gl.getAttribLocation(this.program, 'a_TexCoord');
                if (a_Position < 0 || a_TexCoord < 0) {
                    console.error('Failed to get attribute locations');
                    return false;
                }
                this.a_Position = a_Position;
                this.a_TexCoord = a_TexCoord;
                gl.clearColor(0.0, 0.0, 0.0, 1.0);
                this.initialized = true;
                return true;
            }
        },
        {
            /**
     * 依据图片真实尺寸 + 画布尺寸 + fit 模式计算顶点。
     *
     * 两个关键点，缺一不可：
     * 1) UV 必须始终落在 [0, 1]。越界后 CLAMP_TO_EDGE 会把纹理首/末行的
     *    像素拉成贯穿整屏的竖线。
     * 2) 四边形在 NDC 中的半宽/半高必须等于缩放后尺寸占屏幕的比例。
     *    若顶点固定写 ±1，图片就会被拉伸铺满整个屏幕（contain 模式尤甚）。
     */ key: "_buildVertices",
            value: function _buildVertices(imgWidth, imgHeight) {
                var canvas = this.firstcanvas;
                var d_w = canvas.width;
                var d_h = canvas.height;
                var t_w = imgWidth;
                var t_h = imgHeight;
                if (!t_w || !t_h || !d_w || !d_h) return null;
                if (this.fit === 'cover') {
                    // 铺满屏幕并居中裁切：四边形占满全屏，UV 映射到居中的等比区域
                    var scale = Math.max(d_w / t_w, d_h / t_h);
                    var visibleRatioX = d_w / (t_w * scale);
                    var visibleRatioY = d_h / (t_h * scale);
                    var u0 = (1 - visibleRatioX) / 2;
                    var v0 = (1 - visibleRatioY) / 2;
                    return new Float32Array([
                        // 顶点坐标          // 纹理坐标
                        -1,
                        1,
                        u0,
                        1 - v0,
                        -1,
                        -1,
                        u0,
                        v0,
                        1,
                        1,
                        1 - u0,
                        1 - v0,
                        1,
                        -1,
                        1 - u0,
                        v0
                    ]);
                }
                // contain：完整显示不裁切。四边形按缩放后尺寸收缩，保证不拉伸变形
                var scale1 = Math.min(d_w / t_w, d_h / t_h);
                var scaled_w = t_w * scale1;
                var scaled_h = t_h * scale1;
                // NDC 半宽/半高 = 缩放后尺寸 / 屏幕尺寸（图片小于屏幕时 < 1，四周留黑）
                var halfW = scaled_w / d_w;
                var halfH = scaled_h / d_h;
                return new Float32Array([
                    // 顶点坐标          // 纹理坐标
                    -halfW,
                    halfH,
                    0,
                    1,
                    -halfW,
                    -halfH,
                    0,
                    0,
                    halfW,
                    halfH,
                    1,
                    1,
                    halfW,
                    -halfH,
                    1,
                    0
                ]);
            }
        },
        {
            key: "_uploadVertices",
            value: function _uploadVertices(vertices) {
                var gl = this.gl;
                var FSIZE = vertices.BYTES_PER_ELEMENT;
                gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
                gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
                gl.vertexAttribPointer(this.a_Position, 2, gl.FLOAT, false, FSIZE * 4, 0);
                gl.enableVertexAttribArray(this.a_Position);
                gl.vertexAttribPointer(this.a_TexCoord, 2, gl.FLOAT, false, FSIZE * 4, FSIZE * 2);
                gl.enableVertexAttribArray(this.a_TexCoord);
            }
        },
        {
            key: "drawImage",
            value: function drawImage(imgPath, callback1) {
                var _this = this;
                if (!this.firstcanvas) {
                    this.firstcanvas = window.canvas;
                }
                if (!this.initialized) {
                    var canvas = this.firstcanvas;
                    var gl = canvas.getContext('webgl', {
                        stencil: true
                    });
                    if (!gl || !this.init(gl)) {
                        callback1 && callback1(new Error('WebGL initialization failed'));
                        return;
                    }
                }
                var gl1 = this.gl;
                var u_Sampler = gl1.getUniformLocation(this.program, 'u_Sampler');
                if (!u_Sampler) {
                    callback1 && callback1(new Error('Failed to get sampler location'));
                    return;
                }
                var image = wx.createImage();
                image.onload = function() {
                    _this._loadTexture(gl1, image, u_Sampler);
                    callback1 && callback1(null);
                };
                image.onerror = function(err) {
                    callback1 && callback1(new Error('Image load failed: ' + err));
                };
                image.src = imgPath;
            }
        },
        {
            key: "_loadTexture",
            value: function _loadTexture(gl, image, u_Sampler) {
                if (this.texture) {
                    gl.deleteTexture(this.texture);
                }
                this.texture = gl.createTexture();
                gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
                gl.activeTexture(gl.TEXTURE0);
                gl.bindTexture(gl.TEXTURE_2D, this.texture);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                // Try RGBA first, fallback to RGB if needed
                try {
                    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
                } catch (e) {
                    console.warn('RGBA texture failed, trying RGB:', e);
                    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
                }
                // 用图片真实尺寸重建顶点，保证 UV 落在 [0,1]
                var vertices = this._buildVertices(image.width, image.height);
                if (!vertices) {
                    callback && callback(new Error('Failed to build vertices'));
                    return;
                }
                this._uploadVertices(vertices);
                gl.uniform1i(u_Sampler, 0);
                gl.clear(gl.COLOR_BUFFER_BIT);
                gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            }
        },
        {
            key: "_createProgram",
            value: function _createProgram(gl, vshader, fshader) {
                var vertexShader = this._loadShader(gl, gl.VERTEX_SHADER, vshader);
                var fragmentShader = this._loadShader(gl, gl.FRAGMENT_SHADER, fshader);
                if (!vertexShader || !fragmentShader) return null;
                var program = gl.createProgram();
                if (!program) return null;
                gl.attachShader(program, vertexShader);
                gl.attachShader(program, fragmentShader);
                gl.linkProgram(program);
                if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
                    console.error('Program link error:', gl.getProgramInfoLog(program));
                    gl.deleteProgram(program);
                    return null;
                }
                return program;
            }
        },
        {
            key: "_loadShader",
            value: function _loadShader(gl, type, source) {
                var shader = gl.createShader(type);
                if (!shader) {
                    console.error('Unable to create shader');
                    return null;
                }
                gl.shaderSource(shader, source);
                gl.compileShader(shader);
                if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
                    console.error('Shader compile error:', gl.getShaderInfoLog(shader));
                    gl.deleteShader(shader);
                    return null;
                }
                return shader;
            }
        },
        {
            key: "cleanup",
            value: function cleanup() {
                if (!this.gl) return;
                if (this.texture) {
                    this.gl.deleteTexture(this.texture);
                    this.texture = null;
                }
                if (this.vertexBuffer) {
                    this.gl.deleteBuffer(this.vertexBuffer);
                    this.vertexBuffer = null;
                }
                if (this.program) {
                    this.gl.deleteProgram(this.program);
                    this.program = null;
                }
                this.gl = null;
                this.initialized = false;
            }
        }
    ]);
    return WebGLImageRenderer;
}();
module.exports = new WebGLImageRenderer(); // // 使用示例
 // const renderer = new WebGLImageRenderer();
 // exports.drawImg = (imgPath, callback) => {
 //     renderer.drawImage(imgPath, callback);
 // };
 // exports.cleanup = () => {
 //     renderer.cleanup();
 // };
 
 			});
 		define("adapter-min.js", function(require, module, exports){ 			
"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
var _instanceof = require("@swc/runtime/_instanceof");
var _type_of = require("@swc/runtime/_type_of");
!function r(o, i, a) {
    function c(t, e) {
        if (!i[t]) {
            if (!o[t]) {
                var n = "function" == typeof require && require;
                if (!e && n) return n(t, !0);
                if (u) return u(t, !0);
                throw (e = new Error("Cannot find module '" + t + "'")).code = "MODULE_NOT_FOUND", e;
            }
            n = i[t] = {
                exports: {}
            }, o[t][0].call(n.exports, function(e) {
                return c(o[t][1][e] || e);
            }, n, n.exports, r, o, i, a);
        }
        return i[t].exports;
    }
    for(var u = "function" == typeof require && require, e = 0; e < a.length; e++)c(a[e]);
    return c;
}({
    1: [
        function(e, t, n) {},
        {}
    ],
    2: [
        function(e, t, n) {
            "use strict";
            function l(e) {
                return (l = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            var r = window.fsUtils, o = r.getUserDataPath, i = r.readJsonSync, c = r.makeDirSync, a = r.writeFileSync, f = r.copyFile, d = r.downloadFile, u = r.writeFile, s = r.deleteFile, p = r.rmdirSync, h = r.unzip, m = r.isOutOfStorage, y = !1, b = null, g = !1, v = [], w = [], _ = !1, E = 0, S = /^https?:\/\/.*/;
            cc.assetManager.cacheManager = t.exports = {
                cacheDir: "gamecaches",
                cachedFileName: "cacheList.json",
                cacheEnabled: !0,
                autoClear: !0,
                cacheInterval: 500,
                deleteInterval: 500,
                writeFileInterval: 2e3,
                outOfStorage: !1,
                tempFiles: null,
                cachedFiles: null,
                cacheQueue: {},
                version: "1.0",
                getCache: function getCache(e) {
                    return this.cachedFiles.has(e) ? this.cachedFiles.get(e).url : "";
                },
                getTemp: function getTemp(e) {
                    return this.tempFiles.has(e) ? this.tempFiles.get(e) : "";
                },
                init: function init() {
                    this.cacheDir = o() + "/" + this.cacheDir;
                    var e = this.cacheDir + "/" + this.cachedFileName, _$t = i(e);
                    _instanceof._(_$t, Error) || !_$t.version ? (_instanceof._(_$t, Error) || p(this.cacheDir, !0), this.cachedFiles = new cc.AssetManager.Cache, c(this.cacheDir, !0), a(e, JSON.stringify({
                        files: this.cachedFiles._map,
                        version: this.version
                    }), "utf8")) : this.cachedFiles = new cc.AssetManager.Cache(_$t.files), this.tempFiles = new cc.AssetManager.Cache;
                },
                updateLastTime: function updateLastTime(e) {
                    this.cachedFiles.has(e) && (this.cachedFiles.get(e).lastTime = Date.now());
                },
                _write: function _write() {
                    g = !(b = null), u(this.cacheDir + "/" + this.cachedFileName, JSON.stringify({
                        files: this.cachedFiles._map,
                        version: this.version
                    }), "utf8", function() {
                        g = !1;
                        for(var e = 0, _$t = w.length; e < _$t; e++)w[e]();
                        w.length = 0, w.push.apply(w, v), v.length = 0;
                    });
                },
                writeCacheFile: function writeCacheFile(e) {
                    !b && (b = setTimeout(this._write.bind(this), this.writeFileInterval), !0 === g) ? e && v.push(e) : e && w.push(e);
                },
                _cache: function _cache() {
                    var _$t, e, n = this, r = this;
                    for(_$t in this.cacheQueue){
                        s = void 0, e = function e(e) {
                            if (y = !1, e) {
                                if (m(e.message)) return r.outOfStorage = !0, void (r.autoClear && r.clearLRU());
                            } else r.cachedFiles.add(_$t, {
                                bundle: a,
                                url: u,
                                lastTime: c
                            }), delete r.cacheQueue[_$t], r.writeCacheFile();
                            cc.js.isEmptyObject(r.cacheQueue) || (y = !0, setTimeout(r._cache.bind(r), r.cacheInterval));
                        }, s = n.cacheQueue[_$t], o = s.srcUrl, i = s.isCopy, a = s.cacheBundleRoot, c = Date.now().toString(), u = "", u = (a ? "".concat(n.cacheDir, "/").concat(a, "/") : "".concat(n.cacheDir, "/")).concat(c).concat(E++).concat(cc.path.extname(_$t)), i ? f(o, u, e) : d(o, u, null, e);
                        var o, i, a, c, u, s = {
                            v: void 0
                        };
                        if ("object" === l(s)) return s.v;
                    }
                    y = !1;
                },
                cacheFile: function cacheFile(e, t, n, r, o) {
                    !(n = void 0 !== n ? n : this.cacheEnabled) || this.cacheQueue[e] || this.cachedFiles.has(e) || (this.cacheQueue[e] = {
                        srcUrl: t,
                        cacheBundleRoot: r,
                        isCopy: o
                    }, y) || (y = !0, this.outOfStorage ? y = !1 : setTimeout(this._cache.bind(this), this.cacheInterval));
                },
                clearCache: function clearCache() {
                    var _$t = this, e = (p(this.cacheDir, !0), this.cachedFiles = new cc.AssetManager.Cache, c(this.cacheDir, !0), this.cacheDir + "/" + this.cachedFileName);
                    this.outOfStorage = !1, a(e, JSON.stringify({
                        files: this.cachedFiles._map,
                        version: this.version
                    }), "utf8"), cc.assetManager.bundles.forEach(function(e) {
                        S.test(e.base) && _$t.makeBundleFolder(e.name);
                    });
                },
                clearLRU: function clearLRU() {
                    if (!_) {
                        _ = !0;
                        var n = [], r = this;
                        if (this.cachedFiles.forEach(function(t, e) {
                            "internal" === t.bundle || r._isZipFile(e) && cc.assetManager.bundles.find(function(e) {
                                return -1 !== e.base.indexOf(t.url);
                            }) || n.push({
                                originUrl: e,
                                url: t.url,
                                lastTime: t.lastTime
                            });
                        }), n.sort(function(e, t) {
                            return e.lastTime - t.lastTime;
                        }), n.length = Math.floor(n.length / 3), 0 !== n.length) {
                            for(var e = 0, _$t = n.length; e < _$t; e++)this.cachedFiles.remove(n[e].originUrl);
                            this.writeCacheFile(function() {
                                setTimeout(function e() {
                                    var _$t = n.pop();
                                    r._isZipFile(_$t.originUrl) ? (p(_$t.url, !0), r._deleteFileCB()) : s(_$t.url, r._deleteFileCB.bind(r)), 0 < n.length ? setTimeout(e, r.deleteInterval) : _ = !1;
                                }, r.deleteInterval);
                            });
                        }
                    }
                },
                removeCache: function removeCache(e) {
                    var _$t, n;
                    this.cachedFiles.has(e) && (n = (_$t = this).cachedFiles.remove(e).url, this.writeCacheFile(function() {
                        _$t._isZipFile(e) ? (p(n, !0), _$t._deleteFileCB()) : s(n, _$t._deleteFileCB.bind(_$t));
                    }));
                },
                _deleteFileCB: function _deleteFileCB(e) {
                    e || (this.outOfStorage = !1);
                },
                makeBundleFolder: function makeBundleFolder(e) {
                    c(this.cacheDir + "/" + e, !0);
                },
                unzipAndCacheBundle: function unzipAndCacheBundle(t, e, n, r) {
                    var o = Date.now().toString(), i = "".concat(this.cacheDir, "/").concat(n, "/").concat(o).concat(E++), a = this;
                    c(i, !0), h(e, i, function(e) {
                        e ? (p(i, !0), m(e.message) && (a.outOfStorage = !0, a.autoClear) && a.clearLRU(), r && r(e)) : (a.cachedFiles.add(t, {
                            bundle: n,
                            url: i,
                            lastTime: o
                        }), a.writeCacheFile(), r && r(null, i));
                    });
                },
                _isZipFile: function _isZipFile(e) {
                    return ".zip" === e.slice(-4);
                }
            };
        },
        {}
    ],
    3: [
        function(e, L, F) {
            "use strict";
            var r, f, d = e("../cache-manager"), e = window.fsUtils, p = e.fs, h = e.downloadFile, o = e.readText, i = e.readArrayBuffer, a = e.readJson, m = e.loadSubpackage, y = e.getUserDataPath, c = e.exists, b = /^https?:\/\/.*/, g = {}, e = cc.assetManager.downloader, t = cc.assetManager.parser, n = cc.assetManager.presets, v = __globalAdapter.isSubContext, w = (e.maxConcurrency = 8, e.maxRequestsPerFrame = 64, n.scene.maxConcurrency = 10, n.scene.maxRequestsPerFrame = 64, {}), _ = {};
            function u(e, t, n) {
                "function" == typeof t && (n = t, t = null), b.test(e) ? n && n(new Error("Can not load remote scripts")) : (__cocos_require__(e), n && n(null));
            }
            function s(e, t, n) {
                "function" == typeof t && (n = t, t = null);
                t = cc.sys, t = (t.platform === t.TAOBAO || t.platform === t.TAOBAO_MINIGAME ? window.document : document).createElement("audio");
                t.src = e, n && n(null, t);
            }
            function l(r, t, o, e, i) {
                var n = R(r, o);
                n.inLocal ? t(n.url, o, i) : n.inCache ? (d.updateLastTime(r), t(n.url, o, function(e, t) {
                    e && d.removeCache(r), i(e, t);
                })) : h(r, null, o.header, e, function(e, n) {
                    e ? i(e, null) : t(n, o, function(e, t) {
                        e || (d.tempFiles.add(r, n), d.cacheFile(r, n, o.cacheEnabled, o.__cacheBundleRoot__, !0)), i(e, t);
                    });
                });
            }
            function E(e, t, n) {
                i(e, n);
            }
            function S(e, t, n) {
                o(e, n);
            }
            function x(e, t, n) {
                a(e, n);
            }
            var O = v ? function(e, t, n) {
                e = (e = R(e, t).url).slice(r.length + 1);
                t = __cocos_require__(cc.path.changeExtname(e, ".js"));
                n && n(null, t);
            } : function(e, t, n) {
                l(e, x, t, t.onFileProgress, n);
            }, n = v ? function(e, t, n) {
                n(null, "Arial");
            } : function(e, t, n) {
                n(null, __globalAdapter.loadFont(e) || "Arial");
            };
            function T(t, e, n) {
                c(t, function(e) {
                    e ? n(null, t) : n(new Error("file ".concat(t, " does not exist!")));
                });
            }
            function N(e, t, n) {
                l(e, T, t, t.onFileProgress, n);
            }
            function A(e, n, r) {
                i(e, function(e, t) {
                    if (e) return r(e);
                    P(t, n, r);
                });
            }
            function M(e, n, r) {
                i(e, function(e, t) {
                    if (e) return r(e);
                    D(t, n, r);
                });
            }
            function C(e, n, r) {
                i(e, function(e, t) {
                    if (e) return r(e);
                    k(t, n, r);
                });
            }
            var P = t.parsePVRTex, D = t.parseASTCTex, k = t.parsePKMTex;
            var j, I = v ? function(e, t, n) {
                n(null, e = R(e, t).url);
            } : N, R = (e.downloadDomAudio = s, e.downloadScript = u, t.parsePVRTex = A, t.parsePKMTex = C, t.parseASTCTex = M, e.register({
                ".js": u,
                ".mp3": N,
                ".ogg": N,
                ".wav": N,
                ".m4a": N,
                ".png": I,
                ".jpg": I,
                ".bmp": I,
                ".jpeg": I,
                ".gif": I,
                ".ico": I,
                ".tiff": I,
                ".image": I,
                ".webp": I,
                ".pvr": N,
                ".pkm": N,
                ".astc": N,
                ".font": N,
                ".eot": N,
                ".ttf": N,
                ".woff": N,
                ".svg": N,
                ".ttc": N,
                ".txt": N,
                ".xml": N,
                ".vsh": N,
                ".fsh": N,
                ".atlas": N,
                ".tmx": N,
                ".tsx": N,
                ".plist": N,
                ".fnt": N,
                ".json": O,
                ".ExportJson": N,
                ".binary": N,
                ".bin": N,
                ".dbbin": N,
                ".skel": N,
                ".mp4": N,
                ".avi": N,
                ".mov": N,
                ".mpg": N,
                ".mpeg": N,
                ".rm": N,
                ".rmvb": N,
                bundle: function bundle(e, t, a) {
                    var n, o = cc.path.basename(e), r = t.version || cc.assetManager.downloader.bundleVers[o], i = r ? "".concat(r, ".") : "";
                    if (w[o]) {
                        var c = ((n = cc.sys).platform === n.TAOBAO_MINIGAME ? "" : "subpackages/").concat(o, "/config.").concat(i, "json"), _$u = function u() {
                            O(c, t, function(e, t) {
                                var n, r;
                                (n = t) && ((r = cc.sys).platform === r.TAOBAO_MINIGAME ? n.base = "".concat(o, "/") : n.base = "subpackages/".concat(o, "/")), a(e, t);
                            });
                        };
                        if (g[o]) return _$u();
                        m(o, t.onFileProgress, function(e) {
                            e ? a(e, null) : (g[o] = !0, _$u());
                        });
                    } else {
                        b.test(e) || !v && e.startsWith(y()) ? (l = e, _$s = "src/scripts/".concat(o, "/index.js"), d.makeBundleFolder(o)) : _[o] ? (l = "".concat(f, "remote/").concat(o), _$s = "src/scripts/".concat(o, "/index.js"), d.makeBundleFolder(o)) : (l = "assets/".concat(o), _$s = "assets/".concat(o, "/index.js")), __cocos_require__(_$s), t.__cacheBundleRoot__ = o;
                        var _$s, l, c = "".concat(l, "/config.").concat(r ? r + "." : "", "json");
                        O(c, t, function(e, n) {
                            var r, o, i;
                            e ? a && a(e) : n.isZip ? (e = n.zipVersion, e = "".concat(l, "/res.").concat(e ? e + "." : "", "zip"), r = e, o = t, i = function i(e, t) {
                                e ? a && a(e) : (n.base = t + "/res/", (e = cc.sys).platform === e.ALIPAY_GAME && e.os === e.OS_ANDROID && p.accessSync({
                                    path: e = t + "res/"
                                }).success && (n.base = e), a && a(null, n));
                            }, (e = d.cachedFiles.get(r)) ? (d.updateLastTime(r), i && i(null, e.url)) : b.test(r) ? h(r, null, o.header, o.onFileProgress, function(e, t) {
                                e ? i && i(e) : d.unzipAndCacheBundle(r, t, o.__cacheBundleRoot__, i);
                            }) : d.unzipAndCacheBundle(r, r, o.__cacheBundleRoot__, i)) : (n.base = l + "/", a && a(null, n));
                        });
                    }
                },
                default: function _default(e, t, n) {
                    l(e, S, t, t.onFileProgress, n);
                }
            }), t.register({
                ".png": e.downloadDomImage,
                ".jpg": e.downloadDomImage,
                ".bmp": e.downloadDomImage,
                ".jpeg": e.downloadDomImage,
                ".gif": e.downloadDomImage,
                ".ico": e.downloadDomImage,
                ".tiff": e.downloadDomImage,
                ".image": e.downloadDomImage,
                ".webp": e.downloadDomImage,
                ".pvr": A,
                ".pkm": C,
                ".astc": M,
                ".font": n,
                ".eot": n,
                ".ttf": n,
                ".woff": n,
                ".svg": n,
                ".ttc": n,
                ".mp3": s,
                ".ogg": s,
                ".wav": s,
                ".m4a": s,
                ".txt": S,
                ".xml": S,
                ".vsh": S,
                ".fsh": S,
                ".atlas": S,
                ".tmx": S,
                ".tsx": S,
                ".fnt": S,
                ".plist": function(e, t, r) {
                    o(e, function(e, t) {
                        var n = null;
                        e || (n = cc.plistParser.parse(t)) || (e = new Error("parse failed")), r && r(e, n);
                    });
                },
                ".binary": E,
                ".bin": E,
                ".dbbin": E,
                ".skel": E,
                ".ExportJson": x
            }), v ? function(e, t) {
                return {
                    url: e = b.test(e) ? e : r + "/" + e
                };
            } : function(e, t) {
                var n = !1, r = !1;
                return !e.startsWith(y()) && b.test(e) ? t.reload || ((t = d.cachedFiles.get(e)) ? (r = !0, e = t.url) : (t = d.tempFiles.get(e)) && (n = !0, e = t)) : n = !0, {
                    url: e,
                    inLocal: n,
                    inCache: r
                };
            });
            v ? (j = cc.assetManager.init, cc.assetManager.init = function(e) {
                j.call(cc.assetManager, e), r = e.subContextRoot || "";
            }) : (cc.assetManager.transformPipeline.append(function(e) {
                for(var t = e.output = e.input, n = 0, r = t.length; n < r; n++){
                    var o = t[n], i = o.options;
                    o.config ? i.__cacheBundleRoot__ = o.config.name : "bundle" !== o.ext && (i.cacheEnabled = void 0 !== i.cacheEnabled && i.cacheEnabled);
                }
            }), j = cc.assetManager.init, cc.assetManager.init = function(e) {
                j.call(cc.assetManager, e), e.subpackages && e.subpackages.forEach(function(e) {
                    return w[e] = "subpackages/" + e;
                }), e.remoteBundles && e.remoteBundles.forEach(function(e) {
                    return _[e] = !0;
                }), (f = e.server || "") && !f.endsWith("/") && (f += "/"), d.init();
            });
        },
        {
            "../cache-manager": 2
        }
    ],
    4: [
        function(e, t, n) {
            "use strict";
            var r, o = cc._Audio;
            o && (r = o.prototype.getDuration, Object.assign(o.prototype, {
                _createElement: function _createElement() {
                    var e = this._src._nativeAsset;
                    this._element || (this._element = __globalAdapter.createInnerAudioContext()), this._element.src = e.src;
                },
                destroy: function destroy() {
                    this._element && (this._element.destroy(), this._element = null);
                },
                setCurrentTime: function setCurrentTime(e) {
                    var t = this;
                    this._src && this._src._ensureLoaded(function() {
                        t._element.seek(e);
                    });
                },
                stop: function stop() {
                    var e = this;
                    this._src && this._src._ensureLoaded(function() {
                        e._element.seek(0), e._element.stop(), e._unbindEnded(), e.emit("stop"), e._state = o.State.STOPPED;
                    });
                },
                _bindEnded: function _bindEnded() {
                    var e = this._element;
                    e && e.onEnded && !this._onended._binded && (this._onended._binded = !0, e.onEnded(this._onended));
                },
                _unbindEnded: function _unbindEnded() {
                    var e = this._element;
                    e && e.offEnded && this._onended._binded && (this._onended._binded = !1, e.offEnded) && e.offEnded(this._onended);
                },
                getDuration: function getDuration() {
                    return r.call(this) || (this._element ? this._element.duration : 0);
                },
                _touchToPlay: function _touchToPlay() {},
                _forceUpdatingState: function _forceUpdatingState() {}
            }));
        },
        {}
    ],
    5: [
        function(e, t, n) {
            "use strict";
            cc && cc.audioEngine && (cc.audioEngine._maxAudioInstance = 10);
        },
        {}
    ],
    6: [
        function(e, t, n) {
            "use strict";
            var r = cc.internal.inputManager, o = window.__globalAdapter;
            Object.assign(r, {
                setAccelerometerEnabled: function setAccelerometerEnabled(e) {
                    var t = cc.director.getScheduler();
                    t.enableForTarget(this), e ? (this._registerAccelerometerEvent(), t.scheduleUpdate(this)) : (this._unregisterAccelerometerEvent(), t.unscheduleUpdate(this));
                },
                _registerAccelerometerEvent: function _registerAccelerometerEvent() {
                    this._accelCurTime = 0;
                    var t = this;
                    this._acceleration = new cc.Acceleration, o.startAccelerometer(function(e) {
                        t._acceleration.x = e.x, t._acceleration.y = e.y, t._acceleration.z = e.y;
                    });
                },
                _unregisterAccelerometerEvent: function _unregisterAccelerometerEvent() {
                    this._accelCurTime = 0, o.stopAccelerometer();
                }
            });
        },
        {}
    ],
    7: [
        function(e, t, n) {
            "use strict";
            function r() {
                s.call(this), this._eventListeners = {
                    onKeyboardInput: null,
                    onKeyboardConfirm: null,
                    onKeyboardComplete: null
                };
            }
            var o, i, a, c, u, s;
            cc && cc.EditBox && (o = cc.EditBox, i = cc.js, a = o.KeyboardReturnType, u = c = null, s = o._ImplClass, i.extend(r, s), o._ImplClass = r, Object.assign(r.prototype, {
                init: function init(e) {
                    e ? this._delegate = e : cc.error("EditBox init failed");
                },
                beginEditing: function beginEditing() {
                    var t = this;
                    this._editing || this._ensureKeyboardHide(function() {
                        var e = t._delegate;
                        t._showKeyboard(), t._registerKeyboardEvent(), t._editing = !0, u = t, e.editBoxEditingDidBegan();
                    });
                },
                endEditing: function endEditing() {
                    this._hideKeyboard();
                    var e = this._eventListeners;
                    e.onKeyboardComplete && e.onKeyboardComplete();
                },
                _registerKeyboardEvent: function _registerKeyboardEvent() {
                    var n = this, _$r = this._delegate, e = this._eventListeners;
                    e.onKeyboardInput = function(e) {
                        _$r._string !== e.value && _$r.editBoxTextChanged(e.value);
                    }, e.onKeyboardConfirm = function(e) {
                        _$r.editBoxEditingReturn();
                        var t = n._eventListeners;
                        t.onKeyboardComplete && t.onKeyboardComplete(e);
                    }, e.onKeyboardComplete = function(e) {
                        n._editing = !1, u = null, n._unregisterKeyboardEvent(), e && e.value && _$r._string !== e.value && _$r.editBoxTextChanged(e.value), _$r.editBoxEditingDidEnded();
                    }, __globalAdapter.onKeyboardInput(e.onKeyboardInput), __globalAdapter.onKeyboardConfirm(e.onKeyboardConfirm), __globalAdapter.onKeyboardComplete(e.onKeyboardComplete);
                },
                _unregisterKeyboardEvent: function _unregisterKeyboardEvent() {
                    var e = this._eventListeners;
                    e.onKeyboardInput && (__globalAdapter.offKeyboardInput(e.onKeyboardInput), e.onKeyboardInput = null), e.onKeyboardConfirm && (__globalAdapter.offKeyboardConfirm(e.onKeyboardConfirm), e.onKeyboardConfirm = null), e.onKeyboardComplete && (__globalAdapter.offKeyboardComplete(e.onKeyboardComplete), e.onKeyboardComplete = null);
                },
                _otherEditing: function _otherEditing() {
                    return !!u && u !== this && u._editing;
                },
                _ensureKeyboardHide: function _ensureKeyboardHide(e) {
                    var t = this._otherEditing();
                    if (!t && !c) return e();
                    c && clearTimeout(c), t && u.endEditing(), c = setTimeout(function() {
                        c = null, e();
                    }, 600);
                },
                _showKeyboard: function _showKeyboard() {
                    var e = this._delegate, t = e.inputMode === o.InputMode.ANY, n = e.maxLength < 0 ? 65535 : e.maxLength;
                    __globalAdapter.showKeyboard({
                        defaultValue: e._string,
                        maxLength: n,
                        multiple: t,
                        confirmHold: !1,
                        confirmType: function(e) {
                            switch(e){
                                case a.DEFAULT:
                                case a.DONE:
                                    return "done";
                                case a.SEND:
                                    return "send";
                                case a.SEARCH:
                                    return "search";
                                case a.GO:
                                    return "go";
                                case a.NEXT:
                                    return "next";
                            }
                            return "done";
                        }(e.returnType),
                        success: function success(e) {},
                        fail: function fail(e) {
                            cc.warn(e.errMsg);
                        }
                    });
                },
                _hideKeyboard: function _hideKeyboard() {
                    __globalAdapter.hideKeyboard({
                        success: function success(e) {},
                        fail: function fail(e) {
                            cc.warn(e.errMsg);
                        }
                    });
                }
            }));
        },
        {}
    ],
    8: [
        function(e, t, n) {
            "use strict";
            var r = cc.internal.inputManager, o = cc.renderer, i = cc.game, a = cc.dynamicAtlasManager, c = i.run;
            Object.assign(i, {
                _banRunningMainLoop: __globalAdapter.isSubContext,
                _firstSceneLaunched: !1,
                run: function run() {
                    var e = this;
                    cc.director.once(cc.Director.EVENT_AFTER_SCENE_LAUNCH, function() {
                        e._firstSceneLaunched = !0;
                    }), c.apply(this, arguments);
                },
                setFrameRate: function setFrameRate(e) {
                    this.config.frameRate = e, __globalAdapter.setPreferredFramesPerSecond ? __globalAdapter.setPreferredFramesPerSecond(e) : (this._intervalId && window.cancelAnimFrame(this._intervalId), this._intervalId = 0, this._paused = !0, this._setAnimFrame(), this._runMainLoop());
                },
                _runMainLoop: function _runMainLoop() {
                    var e, t, n, r, o, i;
                    this._banRunningMainLoop || (n = (e = this).config, r = cc.director, o = !0, i = n.frameRate, cc.debug.setDisplayStats(n.showFPS), t = function() {
                        e._paused || (e._intervalId = window.requestAnimFrame(t), 30 === i && !__globalAdapter.setPreferredFramesPerSecond && (o = !o)) || r.mainLoop();
                    }, e._intervalId = window.requestAnimFrame(t), e._paused = !1);
                },
                _initRenderer: function _initRenderer() {
                    var e, t;
                    this._rendererInitialized || ((e = cc.sys).platform === e.TAOBAO || e.platform === e.TAOBAO_MINIGAME ? this.frame = this.container = window.document.createElement("DIV") : this.frame = this.container = document.createElement("DIV"), e = __globalAdapter.isSubContext ? window.sharedCanvas || __globalAdapter.getSharedCanvas() : e.platform === e.TAOBAO || e.platform === e.TAOBAO_MINIGAME ? window.canvas : canvas, this.canvas = e, this._determineRenderType(), this.renderType === this.RENDER_TYPE_WEBGL && (t = {
                        stencil: !0,
                        antialias: cc.macro.ENABLE_WEBGL_ANTIALIAS,
                        alpha: cc.macro.ENABLE_TRANSPARENT_CANVAS,
                        preserveDrawingBuffer: !1
                    }, o.initWebGL(e, t), this._renderContext = o.device._gl, !cc.macro.CLEANUP_IMAGE_CACHE) && a && (a.enabled = !0), this._renderContext || (this.renderType = this.RENDER_TYPE_CANVAS, o.initCanvas(e), this._renderContext = o.device._ctx), this._rendererInitialized = !0);
                },
                _initEvents: function _initEvents() {
                    var e = cc.sys, t = (this.config.registerSystemEvent && r.registerSystemEvent(this.canvas), !1);
                    e.platform !== e.BYTEDANCE_GAME && (__globalAdapter.onAudioInterruptionEnd && __globalAdapter.onAudioInterruptionEnd(function() {
                        cc.audioEngine && cc.audioEngine._restore();
                    }), __globalAdapter.onAudioInterruptionBegin) && __globalAdapter.onAudioInterruptionBegin(function() {
                        cc.audioEngine && cc.audioEngine._break();
                    }), __globalAdapter.onShow && __globalAdapter.onShow(function(e) {
                        t && (t = !1, i.renderType === i.RENDER_TYPE_WEBGL && i._renderContext.finish(), i.emit(i.EVENT_SHOW, e));
                    }), __globalAdapter.onHide && __globalAdapter.onHide(function() {
                        t || (t = !0, i.emit(i.EVENT_HIDE));
                    }), this.on(i.EVENT_HIDE, function() {
                        i.pause();
                    }), this.on(i.EVENT_SHOW, function() {
                        i.resume();
                    });
                },
                end: function end() {}
            });
        },
        {}
    ],
    9: [
        function(e, t, n) {
            "use strict";
            var r = cc.internal.inputManager, o = {
                left: 0,
                top: 0,
                width: window.innerWidth,
                height: window.innerHeight
            };
            r && Object.assign(r, {
                _updateCanvasBoundingRect: function _updateCanvasBoundingRect() {},
                registerSystemEvent: function registerSystemEvent(e) {
                    if (!this._isRegisterEvent) {
                        this._glView = cc.view;
                        var t, n = this, r = {
                            onTouchStart: this.handleTouchesBegin,
                            onTouchMove: this.handleTouchesMove,
                            onTouchEnd: this.handleTouchesEnd,
                            onTouchCancel: this.handleTouchesCancel
                        };
                        for(t in r)!function(e) {
                            var t = r[e];
                            __globalAdapter[e](function(e) {
                                e.changedTouches && t.call(n, n.getTouchesByEvent(e, o));
                            });
                        }(t);
                        this._isRegisterEvent = !0;
                    }
                }
            });
        },
        {}
    ],
    10: [
        function(e, t, n) {
            "use strict";
            Object.assign(cc.screen, {
                autoFullScreen: function autoFullScreen(e, t) {}
            });
        },
        {}
    ],
    11: [
        function(e, t, n) {
            "use strict";
            var r = cc.Texture2D;
            r && Object.assign(r.prototype, {
                initWithElement: function initWithElement(e) {
                    e && (this._image = e, this.handleLoadedTexture());
                }
            });
        },
        {}
    ],
    12: [
        function(e, t, n) {
            "use strict";
            t.exports = function(e, _$t) {
                var n = (_$t = _$t || __globalAdapter.getSystemInfoSync()).language || "", r = _$t.system || "iOS", o = _$t.platform || "iOS", n = (e.isNative = !1, e.isBrowser = !1, e.isMobile = !0, e.language = n.substr(0, 2), e.languageCode = n.toLowerCase(), "android" === (o = o.toLowerCase()) ? e.os = e.OS_ANDROID : "ios" === o && (e.os = e.OS_IOS), r = r.toLowerCase(), /[\d\.]+/.exec(r = "android p" === r ? "android p 9.0" : r)), o = (e.osVersion = n ? n[0] : r, e.osMainVersion = parseInt(e.osVersion), e.browserType = null, e.browserVersion = null, _$t.windowWidth), n = _$t.windowHeight, r = _$t.pixelRatio || 1, _$t = (e.windowPixelResolution = {
                    width: r * o,
                    height: r * n
                }, e.localStorage = window.localStorage, !__globalAdapter.isSubContext), o = !1;
                try {
                    o = document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp");
                } catch (e) {}
                e.capabilities = {
                    canvas: !0,
                    opengl: !!_$t,
                    webp: o
                }, e.__audioSupport = {
                    ONLY_ONE: !1,
                    WEB_AUDIO: !1,
                    DELAY_CREATE_CTX: !1,
                    format: [
                        ".mp3"
                    ]
                };
            };
        },
        {}
    ],
    13: [
        function(e, t, n) {
            "use strict";
            t.exports = function(e) {
                e._setupContainer = function(e, t, n) {
                    var r = e._devicePixelRatio = 1;
                    e.isRetinaEnabled() && (r = e._devicePixelRatio = Math.min(e._maxPixelRatio, window.devicePixelRatio || 1)), __globalAdapter.isSubContext || (n *= r, (e = cc.game.canvas).width === (t *= r) && e.height === n) || (e.width = t, e.height = n);
                };
            };
        },
        {}
    ],
    14: [
        function(e, t, n) {
            "use strict";
            t.exports = function(e) {
                Object.assign(e, {
                    _adjustViewportMeta: function _adjustViewportMeta() {},
                    setRealPixelResolution: function setRealPixelResolution(e, t, n) {
                        this.setDesignResolutionSize(e, t, n);
                    },
                    enableAutoFullScreen: function enableAutoFullScreen(e) {
                        cc.warn("cc.view.enableAutoFullScreen() is not supported on minigame platform.");
                    },
                    isAutoFullScreenEnabled: function isAutoFullScreenEnabled() {
                        return !1;
                    },
                    setCanvasSize: function setCanvasSize() {
                        cc.warn("cc.view.setCanvasSize() is not supported on minigame platform.");
                    },
                    setFrameSize: function setFrameSize() {
                        cc.warn("frame size is readonly on minigame platform.");
                    },
                    _initFrameSize: function _initFrameSize() {
                        var _$e, _$t = this._frameSize;
                        __globalAdapter.isSubContext ? (_$e = window.sharedCanvas || __globalAdapter.getSharedCanvas(), _$t.width = _$e.width, _$t.height = _$e.height) : (_$t.width = window.innerWidth, _$t.height = window.innerHeight);
                    }
                });
            };
        },
        {}
    ],
    15: [
        function(e, t, n) {
            "use strict";
            var r = window.__globalAdapter;
            Object.assign(r, {
                adaptSys: e("./BaseSystemInfo"),
                adaptView: e("./View"),
                adaptContainerStrategy: e("./ContainerStrategy")
            });
        },
        {
            "./BaseSystemInfo": 12,
            "./ContainerStrategy": 13,
            "./View": 14
        }
    ],
    16: [
        function(e, t, n) {
            "use strict";
            e("./Audio"), e("./AudioEngine"), e("./DeviceMotionEvent"), e("./Editbox"), e("./Game"), e("./InputManager"), e("./AssetManager"), e("./Screen"), e("./Texture2D"), e("./misc");
        },
        {
            "./AssetManager": 3,
            "./Audio": 4,
            "./AudioEngine": 5,
            "./DeviceMotionEvent": 6,
            "./Editbox": 7,
            "./Game": 8,
            "./InputManager": 9,
            "./Screen": 10,
            "./Texture2D": 11,
            "./misc": 17
        }
    ],
    17: [
        function(e, t, n) {
            "use strict";
            cc.macro.DOWNLOAD_MAX_CONCURRENT = 10;
        },
        {}
    ],
    18: [
        function(e, t, n) {
            "use strict";
            var r = {
                cloneMethod: function cloneMethod(e, t, n, r) {
                    t[n] && (e[r = r || n] = t[n].bind(t));
                },
                encode: function encode(e) {
                    for(var _$t = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=", n = String(e), r = "", o = 0, i = void 0; n.charAt(0 | o) || (_$t = "=", o % 1);){
                        o += .75;
                        var a = n.charCodeAt(o);
                        if (255 < a) throw new Error('"btoa" failed');
                        i = i << 8 | a;
                        r += _$t.charAt(63 & i >> 8 - o % 1 * 8);
                    }
                    return r;
                },
                decode: function decode(e) {
                    for(var _$t, n, r = "", o = String(e).replace(/[=]+$/, ""), i = 0, a = 0; n = o.charAt(a);)a += 1, ~(n = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".indexOf(n)) && (_$t = i % 4 ? 64 * _$t + n : n, i++ % 4) && (r += String.fromCharCode(255 & _$t >> (-2 * i & 6)));
                    return r;
                },
                arrayBufferToBase64: function arrayBufferToBase64(e) {
                    return r.encode(r.arrayBufferToString(e));
                },
                base64ToArrayBuffer: function base64ToArrayBuffer(e) {
                    return r.stringToArrayBuffer(r.decode(e));
                },
                arrayBufferToString: function arrayBufferToString(e) {
                    for(var _$t = "", n = new Uint8Array(e), r = n.byteLength, o = 0; o < r; o++)_$t += String.fromCharCode(n[o]);
                    return _$t;
                },
                stringToArrayBuffer: function stringToArrayBuffer(e) {
                    for(var _$t = e.length, n = new Uint8Array(_$t), r = 0; r < _$t; r++)n[r] = e.charCodeAt(r);
                    return n.buffer;
                }
            };
            t.exports = r;
        },
        {}
    ],
    19: [
        function(e, t, n) {
            "use strict";
            function r(e) {
                this.options = e || {
                    locator: {}
                };
            }
            function s() {
                this.cdata = !1;
            }
            function l(e, t) {
                t.lineNumber = e.lineNumber, t.columnNumber = e.columnNumber;
            }
            function f(e) {
                if (e) return "\n@" + (e.systemId || "") + "#[line:" + e.lineNumber + ",col:" + e.columnNumber + "]";
            }
            function o(e, t, n) {
                return "string" == typeof e ? e.substr(t, n) : e.length >= t + n || t ? new java.lang.String(e, t, n) + "" : e;
            }
            function d(e, t) {
                (e.currentElement || e.doc).appendChild(t);
            }
            r.prototype.parseFromString = function(e, t) {
                var _$n = this.options, _$r = new h, o = _$n.domBuilder || new s, i = _$n.errorHandler, a = _$n.locator, c = _$n.xmlns || {}, t = /\/x?html?$/.test(t), u = t ? p.entityMap : {
                    lt: "<",
                    gt: ">",
                    amp: "&",
                    quot: '"',
                    apos: "'"
                };
                return a && o.setDocumentLocator(a), _$r.errorHandler = function(r, e, o) {
                    if (!r) {
                        if (_instanceof._(e, s)) return e;
                        r = e;
                    }
                    var i = {}, a = _instanceof._(r, Function);
                    function t(t) {
                        var _$n = r[t];
                        !_$n && a && (_$n = 2 == r.length ? function(e) {
                            r(t, e);
                        } : r), i[t] = _$n ? function(e) {
                            _$n("[xmldom " + t + "]\t" + e + f(o));
                        } : function() {};
                    }
                    return o = o || {}, t("warning"), t("error"), t("fatalError"), i;
                }(i, o, a), _$r.domBuilder = _$n.domBuilder || o, t && (c[""] = "http://www.w3.org/1999/xhtml"), c.xml = c.xml || "http://www.w3.org/XML/1998/namespace", e ? _$r.parse(e, c, u) : _$r.errorHandler.error("invalid doc source"), o.doc;
            }, s.prototype = {
                startDocument: function startDocument() {
                    this.doc = (new i).createDocument(null, null, null), this.locator && (this.doc.documentURI = this.locator.systemId);
                },
                startElement: function startElement(_$e, t, _$n, r) {
                    var o = this.doc, i = o.createElementNS(_$e, _$n || t), a = r.length;
                    d(this, i), this.currentElement = i, this.locator && l(this.locator, i);
                    for(var c = 0; c < a; c++){
                        var _$e = r.getURI(c), u = r.getValue(c), _$n = r.getQName(c), _$s = o.createAttributeNS(_$e, _$n);
                        this.locator && l(r.getLocator(c), _$s), _$s.value = _$s.nodeValue = u, i.setAttributeNode(_$s);
                    }
                },
                endElement: function endElement(e, t, n) {
                    var _$r = this.currentElement;
                    _$r.tagName;
                    this.currentElement = _$r.parentNode;
                },
                startPrefixMapping: function startPrefixMapping(e, t) {},
                endPrefixMapping: function endPrefixMapping(e) {},
                processingInstruction: function processingInstruction(e, t) {
                    e = this.doc.createProcessingInstruction(e, t);
                    this.locator && l(this.locator, e), d(this, e);
                },
                ignorableWhitespace: function ignorableWhitespace(e, t, n) {},
                characters: function characters(e, t, n) {
                    var _$r;
                    (e = o.apply(this, arguments)) && (_$r = this.cdata ? this.doc.createCDATASection(e) : this.doc.createTextNode(e), this.currentElement ? this.currentElement.appendChild(_$r) : /^\s*$/.test(e) && this.doc.appendChild(_$r), this.locator) && l(this.locator, _$r);
                },
                skippedEntity: function skippedEntity(e) {},
                endDocument: function endDocument() {
                    this.doc.normalize();
                },
                setDocumentLocator: function setDocumentLocator(e) {
                    (this.locator = e) && (e.lineNumber = 0);
                },
                comment: function comment(e, t, n) {
                    e = o.apply(this, arguments);
                    e = this.doc.createComment(e);
                    this.locator && l(this.locator, e), d(this, e);
                },
                startCDATA: function startCDATA() {
                    this.cdata = !0;
                },
                endCDATA: function endCDATA() {
                    this.cdata = !1;
                },
                startDTD: function startDTD(e, t, n) {
                    var _$r = this.doc.implementation;
                    _$r && _$r.createDocumentType && (_$r = _$r.createDocumentType(e, t, n), this.locator && l(this.locator, _$r), d(this, _$r));
                },
                warning: function warning(e) {
                    console.warn("[xmldom warning]\t" + e, f(this.locator));
                },
                error: function error(e) {
                    console.error("[xmldom error]\t" + e, f(this.locator));
                },
                fatalError: function fatalError(e) {
                    throw console.error("[xmldom fatalError]\t" + e, f(this.locator)), e;
                }
            }, "endDTD,startEntity,endEntity,attributeDecl,elementDecl,externalEntityDecl,internalEntityDecl,resolveEntity,getExternalSubset,notationDecl,unparsedEntityDecl".replace(/\w+/g, function(e) {
                s.prototype[e] = function() {
                    return null;
                };
            });
            var p = e("./entities"), h = e("./sax").XMLReader, i = n.DOMImplementation = e("./dom").DOMImplementation;
            n.XMLSerializer = e("./dom").XMLSerializer, n.DOMParser = r;
        },
        {
            "./dom": 20,
            "./entities": 21,
            "./sax": 22
        }
    ],
    20: [
        function(L, F, e) {
            "use strict";
            function d(e) {
                return (d = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            function t(e, t) {
                for(var _$n in e)t[_$n] = e[_$n];
            }
            function n(e, t) {
                var _$n = e.prototype;
                if (!_instanceof._(_$n, t)) {
                    var r, o = function o() {};
                    for(r in o.prototype = t.prototype, o = new o, _$n)o[r] = _$n[r];
                    e.prototype = _$n = o;
                }
                _$n.constructor != e && ("function" != typeof e && console.error("unknow Class:" + e), _$n.constructor = e);
            }
            var r, o = {}, i = (o.ELEMENT_NODE = 1, o.ATTRIBUTE_NODE = 2, o.TEXT_NODE = 3, o.CDATA_SECTION_NODE = 4, o.ENTITY_REFERENCE_NODE = 5, o.ENTITY_NODE = 6, o.PROCESSING_INSTRUCTION_NODE = 7, o.COMMENT_NODE = 8, o.DOCUMENT_NODE = 9, o.DOCUMENT_TYPE_NODE = 10, o.DOCUMENT_FRAGMENT_NODE = 11, o.NOTATION_NODE = 12, {}), a = {};
            i.INDEX_SIZE_ERR = (a[1] = "Index size error", 1), i.DOMSTRING_SIZE_ERR = (a[2] = "DOMString size error", 2), i.HIERARCHY_REQUEST_ERR = (a[3] = "Hierarchy request error", 3), i.WRONG_DOCUMENT_ERR = (a[4] = "Wrong document", 4), i.INVALID_CHARACTER_ERR = (a[5] = "Invalid character", 5), i.NO_DATA_ALLOWED_ERR = (a[6] = "No data allowed", 6), i.NO_MODIFICATION_ALLOWED_ERR = (a[7] = "No modification allowed", 7), i.NOT_FOUND_ERR = (a[8] = "Not found", 8), i.NOT_SUPPORTED_ERR = (a[9] = "Not supported", 9), i.INUSE_ATTRIBUTE_ERR = (a[10] = "Attribute in use", 10), i.INVALID_STATE_ERR = (a[11] = "Invalid state", 11), i.SYNTAX_ERR = (a[12] = "Syntax error", 12), i.INVALID_MODIFICATION_ERR = (a[13] = "Invalid modification", 13), i.NAMESPACE_ERR = (a[14] = "Invalid namespace", 14), i.INVALID_ACCESS_ERR = (a[15] = "Invalid access", 15);
            function c(e, t) {
                var _$n;
                return _instanceof._(t, Error) ? _$n = t : (_$n = this, Error.call(this, a[e]), this.message = a[e], Error.captureStackTrace && Error.captureStackTrace(this, c)), _$n.code = e, t && (this.message = this.message + ": " + t), _$n;
            }
            function p() {}
            function u(e, t) {
                this._node = e, this._refresh = t, s(this);
            }
            function s(e) {
                var _$t = e._node._inc || e._node.ownerDocument._inc;
                if (e._inc != _$t) {
                    var _$n, r = e._refresh(e._node);
                    for(_$n in V(e, "length", r.length), r)e[_$n] = r[_$n];
                    e._inc = _$t;
                }
            }
            function h() {}
            function l(e, t) {
                for(var _$n = e.length; _$n--;)if (e[_$n] === t) return _$n;
            }
            function f(e, t, n, r) {
                r ? t[l(t, r)] = n : t[t.length++] = n, e && (t = (n.ownerElement = e).ownerDocument) && (r && _(t, e, r), r = e, e = n, (n = t) && n._inc++, "http://www.w3.org/2000/xmlns/" == e.namespaceURI) && (r._nsMap[e.prefix ? e.localName : ""] = e.value);
            }
            function m(e, t, n) {
                var r = l(t, n);
                if (!(0 <= r)) throw c(8, new Error(e.tagName + "@" + n));
                for(var o, i = t.length - 1; r < i;)t[r] = t[++r];
                t.length = i, e && (o = e.ownerDocument) && (_(o, e, n), n.ownerElement = null);
            }
            function y(e) {
                if (this._features = {}, e) for(var _$t in e)this._features = e[_$t];
            }
            function b() {}
            function g(e) {
                return ("<" == e ? "&lt;" : ">" == e && "&gt;") || ("&" == e ? "&amp;" : '"' == e && "&quot;") || "&#" + e.charCodeAt() + ";";
            }
            function v(e, t) {
                if (t(e)) return 1;
                if (e = e.firstChild) do {
                    if (v(e, t)) return 1;
                }while (e = e.nextSibling);
            }
            function w() {}
            function _(e, t, n) {
                e && e._inc++, "http://www.w3.org/2000/xmlns/" == n.namespaceURI && delete t._nsMap[n.prefix ? n.localName : ""];
            }
            function E(e, t, n) {
                if (e && e._inc) {
                    e._inc++;
                    var r = t.childNodes;
                    if (n) r[r.length++] = n;
                    else {
                        for(var o = t.firstChild, i = 0; o;)o = (r[i++] = o).nextSibling;
                        r.length = i;
                    }
                }
            }
            function S(e, t) {
                var _$n = t.previousSibling, r = t.nextSibling;
                return _$n ? _$n.nextSibling = r : e.firstChild = r, r ? r.previousSibling = _$n : e.lastChild = _$n, E(e.ownerDocument, e), t;
            }
            function x(e, t, n) {
                var r = t.parentNode;
                if (r && r.removeChild(t), 11 === t.nodeType) {
                    var o = t.firstChild;
                    if (null == o) return t;
                    var i = t.lastChild;
                } else o = i = t;
                r = n ? n.previousSibling : e.lastChild;
                for(o.previousSibling = r, i.nextSibling = n, r ? r.nextSibling = o : e.firstChild = o, null == n ? e.lastChild = i : n.previousSibling = i; o.parentNode = e, o !== i && (o = o.nextSibling););
                return E(e.ownerDocument || e, e), 11 == t.nodeType && (t.firstChild = t.lastChild = null), t;
            }
            function O() {
                this._nsMap = {};
            }
            function T() {}
            function N() {}
            function A() {}
            function M() {}
            function C() {}
            function P() {}
            function k() {}
            function B() {}
            function D() {}
            function j() {}
            function I() {}
            function H() {}
            function U(e, t) {
                var _$n, r = [], o = 9 == this.nodeType && this.documentElement || this, i = o.prefix, a = o.namespaceURI;
                return R(this, r, e, t, _$n = a && null == i && null == o.lookupPrefix(a) ? [
                    {
                        namespace: a,
                        prefix: null
                    }
                ] : _$n), r.join("");
            }
            function W(e, t, n) {
                var r = e.prefix || "", o = e.namespaceURI;
                if ((r || o) && ("xml" !== r || "http://www.w3.org/XML/1998/namespace" !== o) && "http://www.w3.org/2000/xmlns/" != o) {
                    for(var i = n.length; i--;){
                        var a = n[i];
                        if (a.prefix == r) return a.namespace != o;
                    }
                    return 1;
                }
            }
            function R(e, t, n, r, o) {
                if (r) {
                    if (!(e = r(e))) return;
                    if ("string" == typeof e) return void t.push(e);
                }
                switch(e.nodeType){
                    case 1:
                        o = o || [];
                        var i = e.attributes, a = i.length, _$c = e.firstChild, _$u = e.tagName;
                        n = "http://www.w3.org/1999/xhtml" === e.namespaceURI || n, t.push("<", _$u);
                        for(var s = 0; s < a; s++)"xmlns" == (l = i.item(s)).prefix ? o.push({
                            prefix: l.localName,
                            namespace: l.value
                        }) : "xmlns" == l.nodeName && o.push({
                            prefix: "",
                            namespace: l.value
                        });
                        for(var l, f, d, s = 0; s < a; s++)W(l = i.item(s), 0, o) && (f = l.prefix || "", d = l.namespaceURI, t.push(f ? " xmlns:" + f : " xmlns", '="', d, '"'), o.push({
                            prefix: f,
                            namespace: d
                        })), R(l, t, n, r, o);
                        if (W(e, 0, o) && (f = e.prefix || "", d = e.namespaceURI, t.push(f ? " xmlns:" + f : " xmlns", '="', d, '"'), o.push({
                            prefix: f,
                            namespace: d
                        })), _$c || n && !/^(?:meta|link|img|br|hr|input)$/i.test(_$u)) {
                            if (t.push(">"), n && /^script$/i.test(_$u)) for(; _$c;)_$c.data ? t.push(_$c.data) : R(_$c, t, n, r, o), _$c = _$c.nextSibling;
                            else for(; _$c;)R(_$c, t, n, r, o), _$c = _$c.nextSibling;
                            t.push("</", _$u, ">");
                        } else t.push("/>");
                        return;
                    case 9:
                    case 11:
                        for(_$c = e.firstChild; _$c;)R(_$c, t, n, r, o), _$c = _$c.nextSibling;
                        return;
                    case 2:
                        return t.push(" ", e.name, '="', e.value.replace(/[<&"]/g, g), '"');
                    case 3:
                        return t.push(e.data.replace(/[<&]/g, g));
                    case 4:
                        return t.push("<![CDATA[", e.data, "]]>");
                    case 8:
                        return t.push("\x3c!--", e.data, "--\x3e");
                    case 10:
                        var _$u = e.publicId, _$p = e.systemId;
                        return t.push("<!DOCTYPE ", e.name), void (_$u ? (t.push(' PUBLIC "', _$u), _$p && "." != _$p && t.push('" "', _$p), t.push('">')) : _$p && "." != _$p ? t.push(' SYSTEM "', _$p, '">') : ((_$u = e.internalSubset) && t.push(" [", _$u, "]"), t.push(">")));
                    case 7:
                        return t.push("<?", e.target, " ", e.data, "?>");
                    case 5:
                        return t.push("&", e.nodeName, ";");
                    default:
                        t.push("??", e.nodeName);
                }
            }
            function V(e, t, n) {
                e[t] = n;
            }
            c.prototype = Error.prototype, t(i, c), p.prototype = {
                length: 0,
                item: function item(e) {
                    return this[e] || null;
                },
                toString: function toString(e, t) {
                    for(var _$n = [], r = 0; r < this.length; r++)R(this[r], _$n, e, t);
                    return _$n.join("");
                }
            }, u.prototype.item = function(e) {
                return s(this), this[e];
            }, n(u, p), h.prototype = {
                length: 0,
                item: p.prototype.item,
                getNamedItem: function getNamedItem(e) {
                    for(var _$t = this.length; _$t--;){
                        var _$n = this[_$t];
                        if (_$n.nodeName == e) return _$n;
                    }
                },
                setNamedItem: function setNamedItem(e) {
                    var _$t = e.ownerElement;
                    if (_$t && _$t != this._ownerElement) throw new c(10);
                    _$t = this.getNamedItem(e.nodeName);
                    return f(this._ownerElement, this, e, _$t), _$t;
                },
                setNamedItemNS: function setNamedItemNS(e) {
                    var _$t = e.ownerElement;
                    if (_$t && _$t != this._ownerElement) throw new c(10);
                    return _$t = this.getNamedItemNS(e.namespaceURI, e.localName), f(this._ownerElement, this, e, _$t), _$t;
                },
                removeNamedItem: function removeNamedItem(e) {
                    e = this.getNamedItem(e);
                    return m(this._ownerElement, this, e), e;
                },
                removeNamedItemNS: function removeNamedItemNS(e, t) {
                    e = this.getNamedItemNS(e, t);
                    return m(this._ownerElement, this, e), e;
                },
                getNamedItemNS: function getNamedItemNS(e, t) {
                    for(var _$n = this.length; _$n--;){
                        var r = this[_$n];
                        if (r.localName == t && r.namespaceURI == e) return r;
                    }
                    return null;
                }
            }, y.prototype = {
                hasFeature: function hasFeature(e, t) {
                    e = this._features[e.toLowerCase()];
                    return !(!e || t && !(t in e));
                },
                createDocument: function createDocument(e, t, n) {
                    var r = new w;
                    return r.implementation = this, r.childNodes = new p, (r.doctype = n) && r.appendChild(n), t && (n = r.createElementNS(e, t), r.appendChild(n)), r;
                },
                createDocumentType: function createDocumentType(e, t, n) {
                    var r = new P;
                    return r.name = e, r.nodeName = e, r.publicId = t, r.systemId = n, r;
                }
            }, b.prototype = {
                firstChild: null,
                lastChild: null,
                previousSibling: null,
                nextSibling: null,
                attributes: null,
                parentNode: null,
                childNodes: null,
                ownerDocument: null,
                nodeValue: null,
                namespaceURI: null,
                prefix: null,
                localName: null,
                insertBefore: function insertBefore(e, t) {
                    return x(this, e, t);
                },
                replaceChild: function replaceChild(e, t) {
                    this.insertBefore(e, t), t && this.removeChild(t);
                },
                removeChild: function removeChild(e) {
                    return S(this, e);
                },
                appendChild: function appendChild(e) {
                    return this.insertBefore(e, null);
                },
                hasChildNodes: function hasChildNodes() {
                    return null != this.firstChild;
                },
                cloneNode: function cloneNode(e) {
                    return function e(t, n, r) {
                        var o = new n.constructor;
                        for(var i in n){
                            var a = n[i];
                            "object" != d(a) && a != o[i] && (o[i] = a);
                        }
                        n.childNodes && (o.childNodes = new p);
                        o.ownerDocument = t;
                        switch(o.nodeType){
                            case 1:
                                var _$c = n.attributes, _$u = o.attributes = new h, s = _$c.length;
                                _$u._ownerElement = o;
                                for(var l = 0; l < s; l++)o.setAttributeNode(e(t, _$c.item(l), !0));
                                break;
                            case 2:
                                r = !0;
                        }
                        if (r) for(var f = n.firstChild; f;)o.appendChild(e(t, f, r)), f = f.nextSibling;
                        return o;
                    }(this.ownerDocument || this, this, e);
                },
                normalize: function normalize() {
                    for(var _$e = this.firstChild; _$e;){
                        var _$t = _$e.nextSibling;
                        _$t && 3 == _$t.nodeType && 3 == _$e.nodeType ? (this.removeChild(_$t), _$e.appendData(_$t.data)) : (_$e.normalize(), _$e = _$t);
                    }
                },
                isSupported: function isSupported(e, t) {
                    return this.ownerDocument.implementation.hasFeature(e, t);
                },
                hasAttributes: function hasAttributes() {
                    return 0 < this.attributes.length;
                },
                lookupPrefix: function lookupPrefix(e) {
                    for(var _$t = this; _$t;){
                        var _$n = _$t._nsMap;
                        if (_$n) {
                            for(var r in _$n)if (_$n[r] == e) return r;
                        }
                        _$t = 2 == _$t.nodeType ? _$t.ownerDocument : _$t.parentNode;
                    }
                    return null;
                },
                lookupNamespaceURI: function lookupNamespaceURI(e) {
                    for(var _$t = this; _$t;){
                        var _$n = _$t._nsMap;
                        if (_$n && e in _$n) return _$n[e];
                        _$t = 2 == _$t.nodeType ? _$t.ownerDocument : _$t.parentNode;
                    }
                    return null;
                },
                isDefaultNamespace: function isDefaultNamespace(e) {
                    return null == this.lookupPrefix(e);
                }
            }, t(o, b), t(o, b.prototype), w.prototype = {
                nodeName: "#document",
                nodeType: 9,
                doctype: null,
                documentElement: null,
                _inc: 1,
                insertBefore: function insertBefore(e, t) {
                    if (11 == e.nodeType) for(var _$n = e.firstChild; _$n;){
                        var r = _$n.nextSibling;
                        this.insertBefore(_$n, t), _$n = r;
                    }
                    else null == this.documentElement && 1 == e.nodeType && (this.documentElement = e), x(this, e, t), e.ownerDocument = this;
                    return e;
                },
                removeChild: function removeChild(e) {
                    return this.documentElement == e && (this.documentElement = null), S(this, e);
                },
                importNode: function importNode(e, t) {
                    return function e(t, n, r) {
                        var o;
                        switch(n.nodeType){
                            case 1:
                                (o = n.cloneNode(!1)).ownerDocument = t;
                            case 11:
                                break;
                            case 2:
                                r = !0;
                        }
                        o = o || n.cloneNode(!1);
                        o.ownerDocument = t;
                        o.parentNode = null;
                        if (r) for(var i = n.firstChild; i;)o.appendChild(e(t, i, r)), i = i.nextSibling;
                        return o;
                    }(this, e, t);
                },
                getElementById: function getElementById(t) {
                    var _$n = null;
                    return v(this.documentElement, function(e) {
                        if (1 == e.nodeType && e.getAttribute("id") == t) return _$n = e, !0;
                    }), _$n;
                },
                createElement: function createElement(e) {
                    var _$t = new O;
                    return _$t.ownerDocument = this, _$t.nodeName = e, _$t.tagName = e, _$t.childNodes = new p, (_$t.attributes = new h)._ownerElement = _$t;
                },
                createDocumentFragment: function createDocumentFragment() {
                    var _$e = new j;
                    return _$e.ownerDocument = this, _$e.childNodes = new p, _$e;
                },
                createTextNode: function createTextNode(e) {
                    var _$t = new A;
                    return _$t.ownerDocument = this, _$t.appendData(e), _$t;
                },
                createComment: function createComment(e) {
                    var _$t = new M;
                    return _$t.ownerDocument = this, _$t.appendData(e), _$t;
                },
                createCDATASection: function createCDATASection(e) {
                    var _$t = new C;
                    return _$t.ownerDocument = this, _$t.appendData(e), _$t;
                },
                createProcessingInstruction: function createProcessingInstruction(e, t) {
                    var _$n = new I;
                    return _$n.ownerDocument = this, _$n.tagName = _$n.target = e, _$n.nodeValue = _$n.data = t, _$n;
                },
                createAttribute: function createAttribute(e) {
                    var _$t = new T;
                    return _$t.ownerDocument = this, _$t.name = e, _$t.nodeName = e, _$t.localName = e, _$t.specified = !0, _$t;
                },
                createEntityReference: function createEntityReference(e) {
                    var _$t = new D;
                    return _$t.ownerDocument = this, _$t.nodeName = e, _$t;
                },
                createElementNS: function createElementNS(e, t) {
                    var _$n = new O, r = t.split(":"), o = _$n.attributes = new h;
                    return _$n.childNodes = new p, _$n.ownerDocument = this, _$n.nodeName = t, _$n.tagName = t, _$n.namespaceURI = e, 2 == r.length ? (_$n.prefix = r[0], _$n.localName = r[1]) : _$n.localName = t, o._ownerElement = _$n;
                },
                createAttributeNS: function createAttributeNS(e, t) {
                    var _$n = new T, r = t.split(":");
                    return _$n.ownerDocument = this, _$n.nodeName = t, _$n.name = t, _$n.namespaceURI = e, _$n.specified = !0, 2 == r.length ? (_$n.prefix = r[0], _$n.localName = r[1]) : _$n.localName = t, _$n;
                }
            }, n(w, b), w.prototype.getElementsByTagName = (O.prototype = {
                nodeType: 1,
                hasAttribute: function hasAttribute(e) {
                    return null != this.getAttributeNode(e);
                },
                getAttribute: function getAttribute(e) {
                    e = this.getAttributeNode(e);
                    return e && e.value || "";
                },
                getAttributeNode: function getAttributeNode(e) {
                    return this.attributes.getNamedItem(e);
                },
                setAttribute: function setAttribute(e, t) {
                    e = this.ownerDocument.createAttribute(e);
                    e.value = e.nodeValue = "" + t, this.setAttributeNode(e);
                },
                removeAttribute: function removeAttribute(e) {
                    e = this.getAttributeNode(e);
                    e && this.removeAttributeNode(e);
                },
                appendChild: function appendChild(e) {
                    return 11 === e.nodeType ? this.insertBefore(e, null) : (_$t = this, (_$n = (e = e).parentNode) && (r = _$t.lastChild, _$n.removeChild(e), r = _$t.lastChild), r = _$t.lastChild, e.parentNode = _$t, e.previousSibling = r, e.nextSibling = null, r ? r.nextSibling = e : _$t.firstChild = e, _$t.lastChild = e, E(_$t.ownerDocument, _$t, e), e);
                    var _$t, _$n, r;
                },
                setAttributeNode: function setAttributeNode(e) {
                    return this.attributes.setNamedItem(e);
                },
                setAttributeNodeNS: function setAttributeNodeNS(e) {
                    return this.attributes.setNamedItemNS(e);
                },
                removeAttributeNode: function removeAttributeNode(e) {
                    return this.attributes.removeNamedItem(e.nodeName);
                },
                removeAttributeNS: function removeAttributeNS(e, t) {
                    e = this.getAttributeNodeNS(e, t);
                    e && this.removeAttributeNode(e);
                },
                hasAttributeNS: function hasAttributeNS(e, t) {
                    return null != this.getAttributeNodeNS(e, t);
                },
                getAttributeNS: function getAttributeNS(e, t) {
                    e = this.getAttributeNodeNS(e, t);
                    return e && e.value || "";
                },
                setAttributeNS: function setAttributeNS(e, t, n) {
                    e = this.ownerDocument.createAttributeNS(e, t);
                    e.value = e.nodeValue = "" + n, this.setAttributeNode(e);
                },
                getAttributeNodeNS: function getAttributeNodeNS(e, t) {
                    return this.attributes.getNamedItemNS(e, t);
                },
                getElementsByTagName: function getElementsByTagName(r) {
                    return new u(this, function(t) {
                        var _$n = [];
                        return v(t, function(e) {
                            e === t || 1 != e.nodeType || "*" !== r && e.tagName != r || _$n.push(e);
                        }), _$n;
                    });
                },
                getElementsByTagNameNS: function getElementsByTagNameNS(r, o) {
                    return new u(this, function(t) {
                        var _$n = [];
                        return v(t, function(e) {
                            e === t || 1 !== e.nodeType || "*" !== r && e.namespaceURI !== r || "*" !== o && e.localName != o || _$n.push(e);
                        }), _$n;
                    });
                }
            }).getElementsByTagName, w.prototype.getElementsByTagNameNS = O.prototype.getElementsByTagNameNS, n(O, b), T.prototype.nodeType = 2, n(T, b), N.prototype = {
                data: "",
                substringData: function substringData(e, t) {
                    return this.data.substring(e, e + t);
                },
                appendData: function appendData(e) {
                    e = this.data + e, this.nodeValue = this.data = e, this.length = e.length;
                },
                insertData: function insertData(e, t) {
                    this.replaceData(e, 0, t);
                },
                appendChild: function appendChild(e) {
                    throw new Error(a[3]);
                },
                deleteData: function deleteData(e, t) {
                    this.replaceData(e, t, "");
                },
                replaceData: function replaceData(_$e, t, n) {
                    var r = this.data.substring(0, _$e), _$e = this.data.substring(_$e + t);
                    this.nodeValue = this.data = n = r + n + _$e, this.length = n.length;
                }
            }, n(N, b), A.prototype = {
                nodeName: "#text",
                nodeType: 3,
                splitText: function splitText(_$e) {
                    var _$t = (_$n = this.data).substring(_$e), _$n = _$n.substring(0, _$e), _$e = (this.data = this.nodeValue = _$n, this.length = _$n.length, this.ownerDocument.createTextNode(_$t));
                    return this.parentNode && this.parentNode.insertBefore(_$e, this.nextSibling), _$e;
                }
            }, n(A, N), M.prototype = {
                nodeName: "#comment",
                nodeType: 8
            }, n(M, N), C.prototype = {
                nodeName: "#cdata-section",
                nodeType: 4
            }, n(C, N), P.prototype.nodeType = 10, n(P, b), k.prototype.nodeType = 12, n(k, b), B.prototype.nodeType = 6, n(B, b), D.prototype.nodeType = 5, n(D, b), j.prototype.nodeName = "#document-fragment", j.prototype.nodeType = 11, n(j, b), I.prototype.nodeType = 7, n(I, b), H.prototype.serializeToString = function(e, t, n) {
                return U.call(e, t, n);
            }, b.prototype.toString = U;
            try {
                Object.defineProperty && (r = function e(t) {
                    switch(t.nodeType){
                        case 1:
                        case 11:
                            var _$n = [];
                            for(t = t.firstChild; t;)7 !== t.nodeType && 8 !== t.nodeType && _$n.push(e(t)), t = t.nextSibling;
                            return _$n.join("");
                        default:
                            return t.nodeValue;
                    }
                }, Object.defineProperty(u.prototype, "length", {
                    get: function get() {
                        return s(this), this.$$length;
                    }
                }), Object.defineProperty(b.prototype, "textContent", {
                    get: function get() {
                        return r(this);
                    },
                    set: function set(e) {
                        switch(this.nodeType){
                            case 1:
                            case 11:
                                for(; this.firstChild;)this.removeChild(this.firstChild);
                                (e || String(e)) && this.appendChild(this.ownerDocument.createTextNode(e));
                                break;
                            default:
                                this.data = e, this.value = e, this.nodeValue = e;
                        }
                    }
                }), V = function V(e, t, n) {
                    e["$$" + t] = n;
                });
            } catch (e) {}
            e.DOMImplementation = y, e.XMLSerializer = H;
        },
        {}
    ],
    21: [
        function(e, t, n) {
            "use strict";
            n.entityMap = {
                lt: "<",
                gt: ">",
                amp: "&",
                quot: '"',
                apos: "'",
                Agrave: "À",
                Aacute: "Á",
                Acirc: "Â",
                Atilde: "Ã",
                Auml: "Ä",
                Aring: "Å",
                AElig: "Æ",
                Ccedil: "Ç",
                Egrave: "È",
                Eacute: "É",
                Ecirc: "Ê",
                Euml: "Ë",
                Igrave: "Ì",
                Iacute: "Í",
                Icirc: "Î",
                Iuml: "Ï",
                ETH: "Ð",
                Ntilde: "Ñ",
                Ograve: "Ò",
                Oacute: "Ó",
                Ocirc: "Ô",
                Otilde: "Õ",
                Ouml: "Ö",
                Oslash: "Ø",
                Ugrave: "Ù",
                Uacute: "Ú",
                Ucirc: "Û",
                Uuml: "Ü",
                Yacute: "Ý",
                THORN: "Þ",
                szlig: "ß",
                agrave: "à",
                aacute: "á",
                acirc: "â",
                atilde: "ã",
                auml: "ä",
                aring: "å",
                aelig: "æ",
                ccedil: "ç",
                egrave: "è",
                eacute: "é",
                ecirc: "ê",
                euml: "ë",
                igrave: "ì",
                iacute: "í",
                icirc: "î",
                iuml: "ï",
                eth: "ð",
                ntilde: "ñ",
                ograve: "ò",
                oacute: "ó",
                ocirc: "ô",
                otilde: "õ",
                ouml: "ö",
                oslash: "ø",
                ugrave: "ù",
                uacute: "ú",
                ucirc: "û",
                uuml: "ü",
                yacute: "ý",
                thorn: "þ",
                yuml: "ÿ",
                nbsp: " ",
                iexcl: "¡",
                cent: "¢",
                pound: "£",
                curren: "¤",
                yen: "¥",
                brvbar: "¦",
                sect: "§",
                uml: "¨",
                copy: "©",
                ordf: "ª",
                laquo: "«",
                not: "¬",
                shy: "­­",
                reg: "®",
                macr: "¯",
                deg: "°",
                plusmn: "±",
                sup2: "²",
                sup3: "³",
                acute: "´",
                micro: "µ",
                para: "¶",
                middot: "·",
                cedil: "¸",
                sup1: "¹",
                ordm: "º",
                raquo: "»",
                frac14: "¼",
                frac12: "½",
                frac34: "¾",
                iquest: "¿",
                times: "×",
                divide: "÷",
                forall: "∀",
                part: "∂",
                exist: "∃",
                empty: "∅",
                nabla: "∇",
                isin: "∈",
                notin: "∉",
                ni: "∋",
                prod: "∏",
                sum: "∑",
                minus: "−",
                lowast: "∗",
                radic: "√",
                prop: "∝",
                infin: "∞",
                ang: "∠",
                and: "∧",
                or: "∨",
                cap: "∩",
                cup: "∪",
                int: "∫",
                there4: "∴",
                sim: "∼",
                cong: "≅",
                asymp: "≈",
                ne: "≠",
                equiv: "≡",
                le: "≤",
                ge: "≥",
                sub: "⊂",
                sup: "⊃",
                nsub: "⊄",
                sube: "⊆",
                supe: "⊇",
                oplus: "⊕",
                otimes: "⊗",
                perp: "⊥",
                sdot: "⋅",
                Alpha: "Α",
                Beta: "Β",
                Gamma: "Γ",
                Delta: "Δ",
                Epsilon: "Ε",
                Zeta: "Ζ",
                Eta: "Η",
                Theta: "Θ",
                Iota: "Ι",
                Kappa: "Κ",
                Lambda: "Λ",
                Mu: "Μ",
                Nu: "Ν",
                Xi: "Ξ",
                Omicron: "Ο",
                Pi: "Π",
                Rho: "Ρ",
                Sigma: "Σ",
                Tau: "Τ",
                Upsilon: "Υ",
                Phi: "Φ",
                Chi: "Χ",
                Psi: "Ψ",
                Omega: "Ω",
                alpha: "α",
                beta: "β",
                gamma: "γ",
                delta: "δ",
                epsilon: "ε",
                zeta: "ζ",
                eta: "η",
                theta: "θ",
                iota: "ι",
                kappa: "κ",
                lambda: "λ",
                mu: "μ",
                nu: "ν",
                xi: "ξ",
                omicron: "ο",
                pi: "π",
                rho: "ρ",
                sigmaf: "ς",
                sigma: "σ",
                tau: "τ",
                upsilon: "υ",
                phi: "φ",
                chi: "χ",
                psi: "ψ",
                omega: "ω",
                thetasym: "ϑ",
                upsih: "ϒ",
                piv: "ϖ",
                OElig: "Œ",
                oelig: "œ",
                Scaron: "Š",
                scaron: "š",
                Yuml: "Ÿ",
                fnof: "ƒ",
                circ: "ˆ",
                tilde: "˜",
                ensp: " ",
                emsp: " ",
                thinsp: " ",
                zwnj: "‌",
                zwj: "‍",
                lrm: "‎",
                rlm: "‏",
                ndash: "–",
                mdash: "—",
                lsquo: "‘",
                rsquo: "’",
                sbquo: "‚",
                ldquo: "“",
                rdquo: "”",
                bdquo: "„",
                dagger: "†",
                Dagger: "‡",
                bull: "•",
                hellip: "…",
                permil: "‰",
                prime: "′",
                Prime: "″",
                lsaquo: "‹",
                rsaquo: "›",
                oline: "‾",
                euro: "€",
                trade: "™",
                larr: "←",
                uarr: "↑",
                rarr: "→",
                darr: "↓",
                harr: "↔",
                crarr: "↵",
                lceil: "⌈",
                rceil: "⌉",
                lfloor: "⌊",
                rfloor: "⌋",
                loz: "◊",
                spades: "♠",
                clubs: "♣",
                hearts: "♥",
                diams: "♦"
            };
        },
        {}
    ],
    22: [
        function(e, t, n) {
            "use strict";
            var r = /[A-Z_a-z\xC0-\xD6\xD8-\xF6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, o = new RegExp("[\\-\\.0-9" + r.source.slice(1, -1) + "\\u00B7\\u0300-\\u036F\\u203F-\\u2040]"), i = new RegExp("^" + r.source + o.source + "*(?::" + r.source + o.source + "*)?$"), C = 0, P = 1, D = 2, j = 3, I = 4, R = 5, L = 6, F = 7;
            function a() {}
            function k(e, t) {
                return t.lineNumber = e.lineNumber, t.columnNumber = e.columnNumber, t;
            }
            function B(e, t, n) {
                for(var r = e.tagName, o = null, i = e.length; i--;){
                    var _$a = e[i], c = _$a.qName, u = _$a.value, c = 0 < (l = c.indexOf(":")) ? (s = _$a.prefix = c.slice(0, l), f = c.slice(l + 1), "xmlns" === s && f) : (s = null, "xmlns" === (f = c) && "");
                    _$a.localName = f, !1 !== c && (null == o && (o = {}, p(n, n = {})), n[c] = o[c] = u, _$a.uri = "http://www.w3.org/2000/xmlns/", t.startPrefixMapping(c, u));
                }
                for(var s, i = e.length; i--;)(s = (_$a = e[i]).prefix) && ("xml" === s && (_$a.uri = "http://www.w3.org/XML/1998/namespace"), "xmlns" !== s) && (_$a.uri = n[s || ""]);
                var l, f = 0 < (l = r.indexOf(":")) ? (s = e.prefix = r.slice(0, l), e.localName = r.slice(l + 1)) : (s = null, e.localName = r), d = e.uri = n[s || ""];
                if (t.startElement(d, f, r, e), !e.closed) return e.currentNSMap = n, e.localNSMap = o, 1;
                if (t.endElement(d, f, r), o) for(s in o)t.endPrefixMapping(s);
            }
            function p(e, t) {
                for(var _$n in e)t[_$n] = e[_$n];
            }
            function H(e) {}
            a.prototype = {
                parse: function parse(e, t, n) {
                    var r = this.domBuilder;
                    r.startDocument(), p(t, t = {}), function(n, e, r, o, i) {
                        function a(e) {
                            var _$t = e.slice(1, -1);
                            return _$t in r ? r[_$t] : "#" === _$t.charAt(0) ? 65535 < (_$t = parseInt(_$t.substr(1).replace("x", "0x"))) ? (_$t -= 65536, String.fromCharCode(55296 + (_$t >> 10), 56320 + (1023 & _$t))) : String.fromCharCode(_$t) : (i.error("entity not found:" + e), e);
                        }
                        function t(e) {
                            var _$t;
                            h < e && (_$t = n.substring(h, e).replace(/&#?\w+;/g, a), f && c(h), o.characters(_$t, 0, e - h), h = e);
                        }
                        function c(e, t) {
                            for(; s <= e && (t = l.exec(n));)u = t.index, s = u + t[0].length, f.lineNumber++;
                            f.columnNumber = e - u + 1;
                        }
                        var u = 0, s = 0, l = /.*(?:\r\n?|\n)|.*$/g, f = o.locator, d = [
                            {
                                currentNSMap: e
                            }
                        ], _$p = {}, h = 0;
                        for(;;){
                            try {
                                var m, y, b = n.indexOf("<", h);
                                if (b < 0) return n.substr(h).match(/^\s*$/) || (m = o.doc, y = m.createTextNode(n.substr(h)), m.appendChild(y), o.currentElement = y);
                                switch(h < b && t(b), n.charAt(b + 1)){
                                    case "/":
                                        var g = n.indexOf(">", b + 3), v = n.substring(b + 2, g), w = d.pop(), _ = (g < 0 ? (v = n.substring(b + 2).replace(/[\s<].*/, ""), i.error("end tag name: " + v + " is not complete:" + w.tagName), g = b + 1 + v.length) : v.match(/\s</) && (v = v.replace(/[\s<].*/, ""), i.error("end tag name: " + v + " maybe not complete"), g = b + 1 + v.length), w.localNSMap), E = w.tagName == v;
                                        if (E || w.tagName && w.tagName.toLowerCase() == v.toLowerCase()) {
                                            if (o.endElement(w.uri, w.localName, v), _) for(var S in _)o.endPrefixMapping(S);
                                            E || i.fatalError("end tag name: " + v + " is not match the current start tagName:" + w.tagName);
                                        } else d.push(w);
                                        g++;
                                        break;
                                    case "?":
                                        f && c(b), g = function(e, t, n) {
                                            var _$r = e.indexOf("?>", t);
                                            if (_$r) {
                                                e = e.substring(t, _$r).match(/^<\?(\S*)\s*([\s\S]*?)\s*$/);
                                                if (e) return e[0].length, n.processingInstruction(e[1], e[2]), _$r + 2;
                                            }
                                            return -1;
                                        }(n, b, o);
                                        break;
                                    case "!":
                                        f && c(b), g = function(e, t, n, _$r) {
                                            {
                                                if ("-" === e.charAt(t + 2)) return "-" === e.charAt(t + 3) ? (_$i = e.indexOf("--\x3e", t + 4), t < _$i ? (n.comment(e, t + 4, _$i - t - 4), _$i + 3) : (_$r.error("Unclosed comment"), -1)) : -1;
                                                if ("CDATA[" == e.substr(t + 3, 6)) return _$i = e.indexOf("]]>", t + 9), n.startCDATA(), n.characters(e, t + 9, _$i - t - 9), n.endCDATA(), _$i + 3;
                                                var _$o, _$r = function(e, t) {
                                                    var _$n, _$r = [], _$o = /'[^']+'|"[^"]+"|[^\s<>\/=]+=?|(\/?\s*>|<)/g;
                                                    _$o.lastIndex = t, _$o.exec(e);
                                                    for(; _$n = _$o.exec(e);)if (_$r.push(_$n), _$n[1]) return _$r;
                                                }(e, t), _$i = _$r.length;
                                                if (1 < _$i && /!doctype/i.test(_$r[0][0])) return e = _$r[1][0], t = 3 < _$i && /^public$/i.test(_$r[2][0]) && _$r[3][0], _$o = 4 < _$i && _$r[4][0], _$r = _$r[_$i - 1], n.startDTD(e, t && t.replace(/^(['"])(.*?)\1$/, "$2"), _$o && _$o.replace(/^(['"])(.*?)\1$/, "$2")), n.endDTD(), _$r.index + _$r[0].length;
                                            }
                                            return -1;
                                        }(n, b, o, i);
                                        break;
                                    default:
                                        f && c(b);
                                        var x = new H, O = d[d.length - 1].currentNSMap, g = function(e, t, n, r, o, i) {
                                            var _$a, _$c = ++t, u = C;
                                            for(;;){
                                                var s = e.charAt(_$c);
                                                switch(s){
                                                    case "=":
                                                        if (u === P) _$a = e.slice(t, _$c);
                                                        else if (u !== D) throw new Error("attribute equal must after attrName");
                                                        u = j;
                                                        break;
                                                    case "'":
                                                    case '"':
                                                        if (u === j || u === P) {
                                                            if (u === P && (i.warning('attribute value must after "="'), _$a = e.slice(t, _$c)), t = _$c + 1, !(0 < (_$c = e.indexOf(s, t)))) throw new Error("attribute value no end '" + s + "' match");
                                                            l = e.slice(t, _$c).replace(/&#?\w+;/g, o), n.add(_$a, l, t - 1);
                                                        } else {
                                                            if (u != I) throw new Error('attribute value must after "="');
                                                            l = e.slice(t, _$c).replace(/&#?\w+;/g, o), n.add(_$a, l, t), i.warning('attribute "' + _$a + '" missed start quot(' + s + ")!!"), t = _$c + 1;
                                                        }
                                                        u = R;
                                                        break;
                                                    case "/":
                                                        switch(u){
                                                            case C:
                                                                n.setTagName(e.slice(t, _$c));
                                                            case R:
                                                            case L:
                                                            case F:
                                                                u = F, n.closed = !0;
                                                            case I:
                                                            case P:
                                                            case D:
                                                                break;
                                                            default:
                                                                throw new Error("attribute invalid close char('/')");
                                                        }
                                                        break;
                                                    case "":
                                                        return i.error("unexpected end of input"), u == C && n.setTagName(e.slice(t, _$c)), _$c;
                                                    case ">":
                                                        switch(u){
                                                            case C:
                                                                n.setTagName(e.slice(t, _$c));
                                                            case R:
                                                            case L:
                                                            case F:
                                                                break;
                                                            case I:
                                                            case P:
                                                                "/" === (l = e.slice(t, _$c)).slice(-1) && (n.closed = !0, l = l.slice(0, -1));
                                                            case D:
                                                                u === D && (l = _$a), u == I ? (i.warning('attribute "' + l + '" missed quot(")!!'), n.add(_$a, l.replace(/&#?\w+;/g, o), t)) : ("http://www.w3.org/1999/xhtml" === r[""] && l.match(/^(?:disabled|checked|selected)$/i) || i.warning('attribute "' + l + '" missed value!! "' + l + '" instead!!'), n.add(l, l, t));
                                                                break;
                                                            case j:
                                                                throw new Error("attribute value missed!!");
                                                        }
                                                        return _$c;
                                                    case "":
                                                        s = " ";
                                                    default:
                                                        if (s <= " ") switch(u){
                                                            case C:
                                                                n.setTagName(e.slice(t, _$c)), u = L;
                                                                break;
                                                            case P:
                                                                _$a = e.slice(t, _$c), u = D;
                                                                break;
                                                            case I:
                                                                var l = e.slice(t, _$c).replace(/&#?\w+;/g, o);
                                                                i.warning('attribute "' + l + '" missed quot(")!!'), n.add(_$a, l, t);
                                                            case R:
                                                                u = L;
                                                        }
                                                        else switch(u){
                                                            case D:
                                                                n.tagName;
                                                                "http://www.w3.org/1999/xhtml" === r[""] && _$a.match(/^(?:disabled|checked|selected)$/i) || i.warning('attribute "' + _$a + '" missed value!! "' + _$a + '" instead2!!'), n.add(_$a, _$a, t), t = _$c, u = P;
                                                                break;
                                                            case R:
                                                                i.warning('attribute space is required"' + _$a + '"!!');
                                                            case L:
                                                                u = P, t = _$c;
                                                                break;
                                                            case j:
                                                                u = I, t = _$c;
                                                                break;
                                                            case F:
                                                                throw new Error("elements closed character '/' and '>' must be connected to");
                                                        }
                                                }
                                                _$c++;
                                            }
                                        }(n, b, x, O, a, i), T = x.length;
                                        if (!x.closed && function(e, t, n, r) {
                                            var _$o = r[n];
                                            null == _$o && ((_$o = e.lastIndexOf("</" + n + ">")) < t && (_$o = e.lastIndexOf("</" + n)), r[n] = _$o);
                                            return _$o < t;
                                        }(n, g, x.tagName, _$p) && (x.closed = !0, r.nbsp || i.warning("unclosed xml attribute")), f && T) {
                                            for(var N = k(f, {}), A = 0; A < T; A++){
                                                var M = x[A];
                                                c(M.offset), M.locator = k(f, {});
                                            }
                                            o.locator = N, B(x, o, O) && d.push(x), o.locator = f;
                                        } else B(x, o, O) && d.push(x);
                                        "http://www.w3.org/1999/xhtml" !== x.uri || x.closed ? g++ : g = function(_$e, t, n, r, o) {
                                            if (/^(?:script|textarea)$/i.test(n)) {
                                                var _$i = _$e.indexOf("</" + n + ">", t), _$e = _$e.substring(t + 1, _$i);
                                                if (/[&<]/.test(_$e)) return /^script$/i.test(n) ? o.characters(_$e, 0, _$e.length) : (_$e = _$e.replace(/&#?\w+;/g, r), o.characters(_$e, 0, _$e.length)), _$i;
                                            }
                                            return t + 1;
                                        }(n, g, x.tagName, a, o);
                                }
                            } catch (e) {
                                i.error("element parse error: " + e), g = -1;
                            }
                            h < g ? h = g : t(Math.max(b, h) + 1);
                        }
                    }(e, t, n, r, this.errorHandler), r.endDocument();
                }
            }, H.prototype = {
                setTagName: function setTagName(e) {
                    if (!i.test(e)) throw new Error("invalid tagName:" + e);
                    this.tagName = e;
                },
                add: function add(e, t, n) {
                    if (!i.test(e)) throw new Error("invalid attribute:" + e);
                    this[this.length++] = {
                        qName: e,
                        value: t,
                        offset: n
                    };
                },
                length: 0,
                getLocalName: function getLocalName(e) {
                    return this[e].localName;
                },
                getLocator: function getLocator(e) {
                    return this[e].locator;
                },
                getQName: function getQName(e) {
                    return this[e].qName;
                },
                getURI: function getURI(e) {
                    return this[e].uri;
                },
                getValue: function getValue(e) {
                    return this[e].value;
                }
            }, n.XMLReader = a;
        },
        {}
    ],
    23: [
        function(e, t, n) {
            "use strict";
            var r = GameGlobal, o = r.__globalAdapter = {};
            Object.assign(o, {
                init: function init() {
                    e("./wrapper/builtin"), r.DOMParser = e("../../common/xmldom/dom-parser").DOMParser, e("./wrapper/unify"), e("./wrapper/fs-utils"), e("../../common/engine/globalAdapter"), e("./wrapper/systemInfo");
                },
                adaptEngine: function adaptEngine() {
                    e("./wrapper/error-reporter"), e("../../common/engine"), e("./wrapper/engine"), e("./wrapper/sub-context-adapter");
                }
            });
        },
        {
            "../../common/engine": 16,
            "../../common/engine/globalAdapter": 15,
            "../../common/xmldom/dom-parser": 19,
            "./wrapper/builtin": 46,
            "./wrapper/engine": 53,
            "./wrapper/error-reporter": 55,
            "./wrapper/fs-utils": 56,
            "./wrapper/sub-context-adapter": 1,
            "./wrapper/systemInfo": 57,
            "./wrapper/unify": 58
        }
    ],
    24: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            e = (e = e("./HTMLAudioElement")) && e.__esModule ? e : {
                default: e
            };
            function i(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            function a() {
                return (a = "undefined" != typeof Reflect && Reflect.get ? Reflect.get.bind() : function(e, t, n) {
                    var r = function(e, t) {
                        for(; !Object.prototype.hasOwnProperty.call(e, t) && null !== (e = s(e)););
                        return e;
                    }(e, t);
                    if (r) return (r = Object.getOwnPropertyDescriptor(r, t)).get ? r.get.call(arguments.length < 3 ? e : n) : r.value;
                }).apply(this, arguments);
            }
            function c(e, t) {
                return (c = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
                    return e.__proto__ = t, e;
                })(e, t);
            }
            function u(n) {
                var r = function() {
                    if ("undefined" == typeof Reflect || !Reflect.construct) return !1;
                    if (Reflect.construct.sham) return !1;
                    if ("function" == typeof Proxy) return !0;
                    try {
                        return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
                    } catch (e) {
                        return !1;
                    }
                }();
                return function() {
                    var e, _$t = s(n), _$t = (e = r ? (e = s(this).constructor, Reflect.construct(_$t, arguments, e)) : _$t.apply(this, arguments), this);
                    if (e && ("object" === o(e) || "function" == typeof e)) return e;
                    if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined");
                    if (void 0 !== _$t) return _$t;
                    throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
                };
            }
            function s(e) {
                return (s = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
                    return e.__proto__ || Object.getPrototypeOf(e);
                })(e);
            }
            var l = 1, f = {}, e = function(e) {
                var _$t = o;
                if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
                _$t.prototype = Object.create(e && e.prototype, {
                    constructor: {
                        value: _$t,
                        writable: !0,
                        configurable: !0
                    }
                }), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), e && c(_$t, e);
                var _$n, r = u(o);
                function o(e) {
                    var _$t;
                    if (!_instanceof._(this, o)) throw new TypeError("Cannot call a class as a function");
                    (_$t = r.call(this))._$sn = l++, _$t.HAVE_NOTHING = 0, _$t.HAVE_METADATA = 1, _$t.HAVE_CURRENT_DATA = 2, _$t.HAVE_FUTURE_DATA = 3, _$t.HAVE_ENOUGH_DATA = 4, _$t.readyState = 0;
                    var _$n = wx.createInnerAudioContext();
                    return f[_$t._$sn] = _$n, _$t._canplayEvents = [
                        "load",
                        "loadend",
                        "canplay",
                        "canplaythrough",
                        "loadedmetadata"
                    ], _$n.onCanplay(function() {
                        _$t._loaded = !0, _$t.readyState = _$t.HAVE_CURRENT_DATA, _$t._canplayEvents.forEach(function(e) {
                            _$t.dispatchEvent({
                                type: e
                            });
                        });
                    }), _$n.onPlay(function() {
                        _$t._paused = f[_$t._$sn].paused, _$t.dispatchEvent({
                            type: "play"
                        });
                    }), _$n.onPause(function() {
                        _$t._paused = f[_$t._$sn].paused, _$t.dispatchEvent({
                            type: "pause"
                        });
                    }), _$n.onEnded(function() {
                        _$t._paused = f[_$t._$sn].paused, !1 === f[_$t._$sn].loop && _$t.dispatchEvent({
                            type: "ended"
                        }), _$t.readyState = 4;
                    }), _$n.onError(function() {
                        _$t._paused = f[_$t._$sn].paused, _$t.dispatchEvent({
                            type: "error"
                        });
                    }), e ? _$t.src = e : _$t._src = "", _$t._loop = _$n.loop, _$t._autoplay = _$n.autoplay, _$t._paused = _$n.paused, _$t._volume = _$n.volume, _$t._muted = !1, _$t;
                }
                return _$t = o, (e = [
                    {
                        key: "addEventListener",
                        value: function value(e, t) {
                            var _$n = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : {};
                            a(s(o.prototype), "addEventListener", this).call(this, e, t, _$n), e = String(e).toLowerCase(), this._loaded && -1 !== this._canplayEvents.indexOf(e) && this.dispatchEvent({
                                type: e
                            });
                        }
                    },
                    {
                        key: "load",
                        value: function value() {}
                    },
                    {
                        key: "play",
                        value: function value() {
                            f[this._$sn].play();
                        }
                    },
                    {
                        key: "resume",
                        value: function value() {
                            f[this._$sn].resume();
                        }
                    },
                    {
                        key: "pause",
                        value: function value() {
                            f[this._$sn].pause();
                        }
                    },
                    {
                        key: "stop",
                        value: function value() {
                            f[this._$sn].stop();
                        }
                    },
                    {
                        key: "destroy",
                        value: function value() {
                            f[this._$sn].destroy();
                        }
                    },
                    {
                        key: "canPlayType",
                        value: function value() {
                            var _$e = 0 < arguments.length && void 0 !== arguments[0] ? arguments[0] : "";
                            return "string" == typeof _$e && (-1 < _$e.indexOf("audio/mpeg") || _$e.indexOf("audio/mp4")) ? "probably" : "";
                        }
                    },
                    {
                        key: "currentTime",
                        get: function get() {
                            return f[this._$sn].currentTime;
                        },
                        set: function set(e) {
                            f[this._$sn].seek(e);
                        }
                    },
                    {
                        key: "duration",
                        get: function get() {
                            return f[this._$sn].duration;
                        }
                    },
                    {
                        key: "src",
                        get: function get() {
                            return this._src;
                        },
                        set: function set(e) {
                            this._src = e, this._loaded = !1, this.readyState = this.HAVE_NOTHING, f[this._$sn].src = e;
                        }
                    },
                    {
                        key: "loop",
                        get: function get() {
                            return this._loop;
                        },
                        set: function set(e) {
                            this._loop = e, f[this._$sn].loop = e;
                        }
                    },
                    {
                        key: "autoplay",
                        get: function get() {
                            return this.autoplay;
                        },
                        set: function set(e) {
                            this._autoplay = e, f[this._$sn].autoplay = e;
                        }
                    },
                    {
                        key: "paused",
                        get: function get() {
                            return this._paused;
                        }
                    },
                    {
                        key: "volume",
                        get: function get() {
                            return this._volume;
                        },
                        set: function set(e) {
                            this._volume = e, this._muted || (f[this._$sn].volume = e);
                        }
                    },
                    {
                        key: "muted",
                        get: function get() {
                            return this._muted;
                        },
                        set: function set(e) {
                            this._muted = e, f[this._$sn].volume = e ? 0 : this._volume;
                        }
                    },
                    {
                        key: "cloneNode",
                        value: function value() {
                            var _$e = new o;
                            return _$e.loop = this.loop, _$e.autoplay = this.autoplay, _$e.src = this.src, _$e;
                        }
                    }
                ]) && i(_$t.prototype, e), _$n && i(_$t, _$n), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), o;
            }(e.default);
            n.default = e, t.exports = n.default;
        },
        {
            "./HTMLAudioElement": 32
        }
    ],
    25: [
        function(e, t, n) {
            "use strict";
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = function() {
                var _$e = wx.createCanvas();
                _$e.type = "canvas", _$e.getContext;
                return _$e.getBoundingClientRect = function() {
                    return {
                        top: 0,
                        left: 0,
                        width: window.innerWidth,
                        height: window.innerHeight
                    };
                }, _$e.style = {
                    top: "0px",
                    left: "0px",
                    width: r.innerWidth + "px",
                    height: r.innerHeight + "px"
                }, _$e.addEventListener = function(e, t) {
                    document.addEventListener(e, t, 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : {});
                }, _$e.removeEventListener = function(e, t) {
                    document.removeEventListener(e, t);
                }, _$e.dispatchEvent = function() {
                    var _$e = 0 < arguments.length && void 0 !== arguments[0] ? arguments[0] : {};
                    console.log("canvas.dispatchEvent", _$e.type, _$e);
                }, Object.defineProperty(_$e, "clientWidth", {
                    enumerable: !0,
                    get: function get() {
                        return r.innerWidth;
                    }
                }), Object.defineProperty(_$e, "clientHeight", {
                    enumerable: !0,
                    get: function get() {
                        return r.innerHeight;
                    }
                }), _$e;
            };
            var r = e("./WindowProperties");
            t.exports = n.default;
        },
        {
            "./WindowProperties": 43
        }
    ],
    26: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            function a(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            function c(e, t) {
                return (c = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
                    return e.__proto__ = t, e;
                })(e, t);
            }
            function u(n) {
                var r = function() {
                    if ("undefined" == typeof Reflect || !Reflect.construct) return !1;
                    if (Reflect.construct.sham) return !1;
                    if ("function" == typeof Proxy) return !0;
                    try {
                        return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
                    } catch (e) {
                        return !1;
                    }
                }();
                return function() {
                    var _$e, _$t = i(n), _$t = (_$e = r ? (_$e = i(this).constructor, Reflect.construct(_$t, arguments, _$e)) : _$t.apply(this, arguments), this);
                    if (_$e && ("object" === o(_$e) || "function" == typeof _$e)) return _$e;
                    if (void 0 !== _$e) throw new TypeError("Derived constructors may only return object or undefined");
                    if (void 0 !== _$t) return _$t;
                    throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
                };
            }
            function i(e) {
                return (i = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
                    return e.__proto__ || Object.getPrototypeOf(e);
                })(e);
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            e = function(e) {
                var _$t = i;
                if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
                _$t.prototype = Object.create(e && e.prototype, {
                    constructor: {
                        value: _$t,
                        writable: !0,
                        configurable: !0
                    }
                }), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), e && c(_$t, e);
                var _$n, r, o = u(i);
                function i() {
                    var _$e;
                    if (_instanceof._(this, i)) return (_$e = o.call(this)).className = "", _$e.children = [], _$e;
                    throw new TypeError("Cannot call a class as a function");
                }
                return _$t = i, _$n && a(_$t.prototype, _$n), r && a(_$t, r), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), _$t;
            }(((e = e("./Node")) && e.__esModule ? e : {
                default: e
            }).default);
            n.default = e, t.exports = n.default;
        },
        {
            "./Node": 40
        }
    ],
    27: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            function r(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            function i(e, t, n) {
                return t && r(e.prototype, t), n && r(e, n), Object.defineProperty(e, "prototype", {
                    writable: !1
                }), e;
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0, n.default = i(function e() {
                if (!_instanceof._(this, e)) throw new TypeError("Cannot call a class as a function");
            }), t.exports = n.default;
        },
        {}
    ],
    28: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var r = e("../util/index.js");
            function i(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            function a(e, t, n) {
                return t && i(e.prototype, t), n && i(e, n), Object.defineProperty(e, "prototype", {
                    writable: !1
                }), e;
            }
            var c = a(function e(t) {
                if (!_instanceof._(this, e)) throw new TypeError("Cannot call a class as a function");
                this.touches = [], this.targetTouches = [], this.changedTouches = [], this.preventDefault = r.noop, this.stopPropagation = r.noop, this.type = t, this.target = window.canvas, this.currentTarget = window.canvas;
            });
            function u(n) {
                return function(e) {
                    var _$t = new c(n);
                    _$t.touches = e.touches, _$t.targetTouches = Array.prototype.slice.call(e.touches), _$t.changedTouches = e.changedTouches, _$t.timeStamp = e.timeStamp, document.dispatchEvent(_$t);
                };
            }
            n.default = c, wx.onTouchStart(u("touchstart")), wx.onTouchMove(u("touchmove")), wx.onTouchEnd(u("touchend")), wx.onTouchCancel(u("touchcancel")), t.exports = n.default;
        },
        {
            "../util/index.js": 50
        }
    ],
    29: [
        function(e, t, n) {
            "use strict";
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), Object.defineProperty(n, "MouseEvent", {
                enumerable: !0,
                get: function get() {
                    return o.default;
                }
            }), Object.defineProperty(n, "TouchEvent", {
                enumerable: !0,
                get: function get() {
                    return r.default;
                }
            });
            var r = i(e("./TouchEvent")), o = i(e("./MouseEvent"));
            function i(e) {
                return e && e.__esModule ? e : {
                    default: e
                };
            }
        },
        {
            "./MouseEvent": 27,
            "./TouchEvent": 28
        }
    ],
    30: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            function i(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var a = new WeakMap, r = function() {
                function e() {
                    if (!_instanceof._(this, e)) throw new TypeError("Cannot call a class as a function");
                    a.set(this, {});
                }
                var _$t, _$n, r;
                return _$t = e, (_$n = [
                    {
                        key: "addEventListener",
                        value: function value(e, t) {
                            var _$n = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : {}, r = a.get(this);
                            r || a.set(this, r = {}), r[e] || (r[e] = []), r[e].push(t), _$n.capture, _$n.once, _$n.passive;
                        }
                    },
                    {
                        key: "removeEventListener",
                        value: function value(e, t) {
                            var _$n = a.get(this);
                            if (_$n) {
                                var r = _$n[e];
                                if (r && 0 < r.length) {
                                    for(var o = r.length; o--;)if (r[o] === t) {
                                        r.splice(o, 1);
                                        break;
                                    }
                                }
                            }
                        }
                    },
                    {
                        key: "dispatchEvent",
                        value: function value() {
                            var _$e = 0 < arguments.length && void 0 !== arguments[0] ? arguments[0] : {}, _$t = a.get(this)[_$e.type];
                            if (_$t) for(var _$n = 0; _$n < _$t.length; _$n++)_$t[_$n](_$e);
                        }
                    }
                ]) && i(_$t.prototype, _$n), r && i(_$t, r), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), e;
            }();
            n.default = r, t.exports = n.default;
        },
        {}
    ],
    31: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            function i(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var r = function() {
                function e() {
                    if (!_instanceof._(this, e)) throw new TypeError("Cannot call a class as a function");
                }
                var _$t, _$n, r;
                return _$t = e, (_$n = [
                    {
                        key: "construct",
                        value: function value() {}
                    }
                ]) && i(_$t.prototype, _$n), r && i(_$t, r), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), e;
            }();
            n.default = r, t.exports = n.default;
        },
        {}
    ],
    32: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            function a(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            function c(e, t) {
                return (c = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
                    return e.__proto__ = t, e;
                })(e, t);
            }
            function u(n) {
                var r = function() {
                    if ("undefined" == typeof Reflect || !Reflect.construct) return !1;
                    if (Reflect.construct.sham) return !1;
                    if ("function" == typeof Proxy) return !0;
                    try {
                        return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
                    } catch (e) {
                        return !1;
                    }
                }();
                return function() {
                    var _$e, _$t = i(n), _$t = (_$e = r ? (_$e = i(this).constructor, Reflect.construct(_$t, arguments, _$e)) : _$t.apply(this, arguments), this);
                    if (_$e && ("object" === o(_$e) || "function" == typeof _$e)) return _$e;
                    if (void 0 !== _$e) throw new TypeError("Derived constructors may only return object or undefined");
                    if (void 0 !== _$t) return _$t;
                    throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
                };
            }
            function i(e) {
                return (i = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
                    return e.__proto__ || Object.getPrototypeOf(e);
                })(e);
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            e = function(e) {
                var _$t = i;
                if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
                _$t.prototype = Object.create(e && e.prototype, {
                    constructor: {
                        value: _$t,
                        writable: !0,
                        configurable: !0
                    }
                }), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), e && c(_$t, e);
                var _$n, r, o = u(i);
                function i() {
                    if (_instanceof._(this, i)) return o.call(this, "audio");
                    throw new TypeError("Cannot call a class as a function");
                }
                return _$t = i, _$n && a(_$t.prototype, _$n), r && a(_$t, r), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), _$t;
            }(((e = e("./HTMLMediaElement")) && e.__esModule ? e : {
                default: e
            }).default);
            n.default = e, t.exports = n.default;
        },
        {
            "./HTMLMediaElement": 36
        }
    ],
    33: [
        function(e, t, n) {
            "use strict";
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var r = o(e("./Canvas"));
            o(e("./HTMLElement"));
            function o(e) {
                return e && e.__esModule ? e : {
                    default: e
                };
            }
            GameGlobal.screencanvas = GameGlobal.screencanvas || new r.default;
            e = GameGlobal.screencanvas.constructor;
            n.default = e, t.exports = n.default;
        },
        {
            "./Canvas": 25,
            "./HTMLElement": 34
        }
    ],
    34: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var r = (r = e("./Element")) && r.__esModule ? r : {
                default: r
            }, i = e("./util/index.js"), a = e("./WindowProperties");
            function c(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            function u(e, t) {
                return (u = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
                    return e.__proto__ = t, e;
                })(e, t);
            }
            function s(n) {
                var r = function() {
                    if ("undefined" == typeof Reflect || !Reflect.construct) return !1;
                    if (Reflect.construct.sham) return !1;
                    if ("function" == typeof Proxy) return !0;
                    try {
                        return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
                    } catch (e) {
                        return !1;
                    }
                }();
                return function() {
                    var _$e, _$t = l(n), _$t = (_$e = r ? (_$e = l(this).constructor, Reflect.construct(_$t, arguments, _$e)) : _$t.apply(this, arguments), this);
                    if (_$e && ("object" === o(_$e) || "function" == typeof _$e)) return _$e;
                    if (void 0 !== _$e) throw new TypeError("Derived constructors may only return object or undefined");
                    if (void 0 !== _$t) return _$t;
                    throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
                };
            }
            function l(e) {
                return (l = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
                    return e.__proto__ || Object.getPrototypeOf(e);
                })(e);
            }
            e = function(e) {
                var _$t = o;
                if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
                _$t.prototype = Object.create(e && e.prototype, {
                    constructor: {
                        value: _$t,
                        writable: !0,
                        configurable: !0
                    }
                }), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), e && u(_$t, e);
                var _$n, r = s(o);
                function o() {
                    var _$e = 0 < arguments.length && void 0 !== arguments[0] ? arguments[0] : "", _$t = this, _$n = o;
                    if (_instanceof._(_$t, _$n)) return (_$t = r.call(this)).className = "", _$t.childern = [], _$t.style = {
                        width: "".concat(a.innerWidth, "px"),
                        height: "".concat(a.innerHeight, "px")
                    }, _$t.insertBefore = i.noop, _$t.innerHTML = "", _$t.tagName = _$e.toUpperCase(), _$t;
                    throw new TypeError("Cannot call a class as a function");
                }
                return _$t = o, (e = [
                    {
                        key: "setAttribute",
                        value: function value(e, t) {
                            this[e] = t;
                        }
                    },
                    {
                        key: "getAttribute",
                        value: function value(e) {
                            return this[e];
                        }
                    },
                    {
                        key: "clientWidth",
                        get: function get() {
                            var _$e = parseInt(this.style.fontSize, 10) * this.innerHTML.length;
                            return Number.isNaN(_$e) ? 0 : _$e;
                        }
                    },
                    {
                        key: "clientHeight",
                        get: function get() {
                            var _$e = parseInt(this.style.fontSize, 10);
                            return Number.isNaN(_$e) ? 0 : _$e;
                        }
                    },
                    {
                        key: "getBoundingClientRect",
                        value: function value() {
                            return {
                                top: 0,
                                left: 0,
                                width: a.innerWidth,
                                height: a.innerHeight
                            };
                        }
                    },
                    {
                        key: "focus",
                        value: function value() {}
                    }
                ]) && c(_$t.prototype, e), _$n && c(_$t, _$n), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), o;
            }(r.default);
            n.default = e, t.exports = n.default;
        },
        {
            "./Element": 26,
            "./WindowProperties": 43,
            "./util/index.js": 50
        }
    ],
    35: [
        function(e, t, n) {
            "use strict";
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            (e = e("./HTMLElement")) && e.__esModule;
            e = wx.createImage().constructor;
            n.default = e, t.exports = n.default;
        },
        {
            "./HTMLElement": 34
        }
    ],
    36: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            function i(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            function a(e, t) {
                return (a = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
                    return e.__proto__ = t, e;
                })(e, t);
            }
            function c(n) {
                var r = function() {
                    if ("undefined" == typeof Reflect || !Reflect.construct) return !1;
                    if (Reflect.construct.sham) return !1;
                    if ("function" == typeof Proxy) return !0;
                    try {
                        return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
                    } catch (e) {
                        return !1;
                    }
                }();
                return function() {
                    var _$e, _$t = u(n), _$t = (_$e = r ? (_$e = u(this).constructor, Reflect.construct(_$t, arguments, _$e)) : _$t.apply(this, arguments), this);
                    if (_$e && ("object" === o(_$e) || "function" == typeof _$e)) return _$e;
                    if (void 0 !== _$e) throw new TypeError("Derived constructors may only return object or undefined");
                    if (void 0 !== _$t) return _$t;
                    throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
                };
            }
            function u(e) {
                return (u = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
                    return e.__proto__ || Object.getPrototypeOf(e);
                })(e);
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            e = function(e) {
                var _$t = o;
                if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
                _$t.prototype = Object.create(e && e.prototype, {
                    constructor: {
                        value: _$t,
                        writable: !0,
                        configurable: !0
                    }
                }), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), e && a(_$t, e);
                var _$n, r = c(o);
                function o(e) {
                    if (_instanceof._(this, o)) return r.call(this, e);
                    throw new TypeError("Cannot call a class as a function");
                }
                return _$t = o, (e = [
                    {
                        key: "addTextTrack",
                        value: function value() {}
                    },
                    {
                        key: "captureStream",
                        value: function value() {}
                    },
                    {
                        key: "fastSeek",
                        value: function value() {}
                    },
                    {
                        key: "load",
                        value: function value() {}
                    },
                    {
                        key: "pause",
                        value: function value() {}
                    },
                    {
                        key: "play",
                        value: function value() {}
                    }
                ]) && i(_$t.prototype, e), _$n && i(_$t, _$n), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), o;
            }(((e = e("./HTMLElement")) && e.__esModule ? e : {
                default: e
            }).default);
            n.default = e, t.exports = n.default;
        },
        {
            "./HTMLElement": 34
        }
    ],
    37: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            function a(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            function c(e, t) {
                return (c = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
                    return e.__proto__ = t, e;
                })(e, t);
            }
            function u(n) {
                var r = function() {
                    if ("undefined" == typeof Reflect || !Reflect.construct) return !1;
                    if (Reflect.construct.sham) return !1;
                    if ("function" == typeof Proxy) return !0;
                    try {
                        return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
                    } catch (e) {
                        return !1;
                    }
                }();
                return function() {
                    var _$e, _$t = i(n), _$t = (_$e = r ? (_$e = i(this).constructor, Reflect.construct(_$t, arguments, _$e)) : _$t.apply(this, arguments), this);
                    if (_$e && ("object" === o(_$e) || "function" == typeof _$e)) return _$e;
                    if (void 0 !== _$e) throw new TypeError("Derived constructors may only return object or undefined");
                    if (void 0 !== _$t) return _$t;
                    throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
                };
            }
            function i(e) {
                return (i = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
                    return e.__proto__ || Object.getPrototypeOf(e);
                })(e);
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            e = function(e) {
                var _$t = i;
                if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
                _$t.prototype = Object.create(e && e.prototype, {
                    constructor: {
                        value: _$t,
                        writable: !0,
                        configurable: !0
                    }
                }), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), e && c(_$t, e);
                var _$n, r, o = u(i);
                function i() {
                    if (_instanceof._(this, i)) return o.call(this, "video");
                    throw new TypeError("Cannot call a class as a function");
                }
                return _$t = i, _$n && a(_$t.prototype, _$n), r && a(_$t, r), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), _$t;
            }(((e = e("./HTMLMediaElement")) && e.__esModule ? e : {
                default: e
            }).default);
            n.default = e, t.exports = n.default;
        },
        {
            "./HTMLMediaElement": 36
        }
    ],
    38: [
        function(e, t, n) {
            "use strict";
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = function() {
                return wx.createImage();
            };
            (e = e("./HTMLImageElement")) && e.__esModule;
            t.exports = n.default;
        },
        {
            "./HTMLImageElement": 35
        }
    ],
    39: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            function r(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            function i(e, t, n) {
                return t && r(e.prototype, t), n && r(e, n), Object.defineProperty(e, "prototype", {
                    writable: !1
                }), e;
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0, n.default = i(function e() {
                if (!_instanceof._(this, e)) throw new TypeError("Cannot call a class as a function");
            }), t.exports = n.default;
        },
        {}
    ],
    40: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            function i(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            function a(e, t) {
                return (a = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
                    return e.__proto__ = t, e;
                })(e, t);
            }
            function c(n) {
                var r = function() {
                    if ("undefined" == typeof Reflect || !Reflect.construct) return !1;
                    if (Reflect.construct.sham) return !1;
                    if ("function" == typeof Proxy) return !0;
                    try {
                        return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
                    } catch (e) {
                        return !1;
                    }
                }();
                return function() {
                    var _$e, _$t = u(n), _$t = (_$e = r ? (_$e = u(this).constructor, Reflect.construct(_$t, arguments, _$e)) : _$t.apply(this, arguments), this);
                    if (_$e && ("object" === o(_$e) || "function" == typeof _$e)) return _$e;
                    if (void 0 !== _$e) throw new TypeError("Derived constructors may only return object or undefined");
                    if (void 0 !== _$t) return _$t;
                    throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
                };
            }
            function u(e) {
                return (u = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
                    return e.__proto__ || Object.getPrototypeOf(e);
                })(e);
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            e = function(e) {
                var _$t = o;
                if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
                _$t.prototype = Object.create(e && e.prototype, {
                    constructor: {
                        value: _$t,
                        writable: !0,
                        configurable: !0
                    }
                }), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), e && a(_$t, e);
                var _$n, r = c(o);
                function o() {
                    var _$e;
                    if (_instanceof._(this, o)) return (_$e = r.call(this)).childNodes = [], _$e;
                    throw new TypeError("Cannot call a class as a function");
                }
                return _$t = o, (e = [
                    {
                        key: "appendChild",
                        value: function value(e) {
                            this.childNodes.push(e);
                        }
                    },
                    {
                        key: "cloneNode",
                        value: function value() {
                            var _$e = Object.create(this);
                            return Object.assign(_$e, this), _$e;
                        }
                    },
                    {
                        key: "removeChild",
                        value: function value(t) {
                            var _$e = this.childNodes.findIndex(function(e) {
                                return e === t;
                            });
                            return -1 < _$e ? this.childNodes.splice(_$e, 1) : null;
                        }
                    }
                ]) && i(_$t.prototype, e), _$n && i(_$t, _$n), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), o;
            }(((e = e("./EventTarget.js")) && e.__esModule ? e : {
                default: e
            }).default);
            n.default = e, t.exports = n.default;
        },
        {
            "./EventTarget.js": 30
        }
    ],
    41: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            function r(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            function i(e, t, n) {
                return t && r(e.prototype, t), n && r(e, n), Object.defineProperty(e, "prototype", {
                    writable: !1
                }), e;
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0, n.default = i(function e() {
                if (!_instanceof._(this, e)) throw new TypeError("Cannot call a class as a function");
            }), t.exports = n.default;
        },
        {}
    ],
    42: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            function r(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var a = new WeakMap, i = function() {
                function i(e) {
                    var _$t = this, _$n = 1 < arguments.length && void 0 !== arguments[1] ? arguments[1] : [], _$r = this, o = i;
                    if (!_instanceof._(_$r, o)) throw new TypeError("Cannot call a class as a function");
                    if (this.binaryType = "", this.bufferedAmount = 0, this.extensions = "", this.onclose = null, this.onerror = null, this.onmessage = null, this.onopen = null, this.protocol = "", this.readyState = 3, "string" != typeof e || !/(^ws:\/\/)|(^wss:\/\/)/.test(e)) throw new TypeError("Failed to construct 'WebSocket': The URL '".concat(e, "' is invalid"));
                    this.url = e, this.readyState = i.CONNECTING;
                    _$r = wx.connectSocket({
                        url: e,
                        protocols: Array.isArray(_$n) ? _$n : [
                            _$n
                        ],
                        tcpNoDelay: !0
                    });
                    return a.set(this, _$r), _$r.onClose(function(e) {
                        _$t.readyState = i.CLOSED, "function" == typeof _$t.onclose && _$t.onclose(e);
                    }), _$r.onMessage(function(e) {
                        "function" == typeof _$t.onmessage && _$t.onmessage(e);
                    }), _$r.onOpen(function() {
                        _$t.readyState = i.OPEN, "function" == typeof _$t.onopen && _$t.onopen();
                    }), _$r.onError(function(e) {
                        "function" == typeof _$t.onerror && _$t.onerror(new Error(e.errMsg));
                    }), this;
                }
                var e, _$t, _$n;
                return e = i, (_$t = [
                    {
                        key: "close",
                        value: function value(e, t) {
                            this.readyState = i.CLOSING, a.get(this).close({
                                code: e,
                                reason: t
                            });
                        }
                    },
                    {
                        key: "send",
                        value: function value(e) {
                            if (!("string" == typeof e || _instanceof._(e, ArrayBuffer) || ArrayBuffer.isView(e))) throw new TypeError("Failed to send message: The data ".concat(e, " is invalid"));
                            a.get(this).send({
                                data: e
                            });
                        }
                    }
                ]) && r(e.prototype, _$t), _$n && r(e, _$n), Object.defineProperty(e, "prototype", {
                    writable: !1
                }), i;
            }();
            (n.default = i).CONNECTING = 0, i.OPEN = 1, i.CLOSING = 2, i.CLOSED = 3, t.exports = n.default;
        },
        {}
    ],
    43: [
        function(e, t, n) {
            "use strict";
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.screen = n.performance = n.ontouchstart = n.ontouchmove = n.ontouchend = n.innerWidth = n.innerHeight = n.devicePixelRatio = void 0;
            var r = wx.getSystemInfoSync(), o = r.screenWidth, i = r.screenHeight, r = r.devicePixelRatio, r = (n.devicePixelRatio = r, o), a = i, o = {
                width: o,
                height: i,
                availWidth: n.innerWidth = r,
                availHeight: n.innerHeight = a,
                availLeft: 0,
                availTop: 0
            }, i = (n.screen = o, {
                now: Date.now
            });
            n.performance = i, n.ontouchstart = null, n.ontouchmove = null;
            n.ontouchend = null;
        },
        {}
    ],
    44: [
        function(e, t, n) {
            "use strict";
            function o(e) {
                return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            e = (e = e("./EventTarget.js")) && e.__esModule ? e : {
                default: e
            };
            function i(e, t) {
                for(var _$n = 0; _$n < t.length; _$n++){
                    var r = t[_$n];
                    r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, function(e) {
                        e = function(e, t) {
                            if ("object" !== o(e) || null === e) return e;
                            var _$n = e[Symbol.toPrimitive];
                            if (void 0 === _$n) return ("string" === t ? String : Number)(e);
                            _$n = _$n.call(e, t || "default");
                            if ("object" !== o(_$n)) return _$n;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e, "string");
                        return "symbol" === o(e) ? e : String(e);
                    }(r.key), r);
                }
            }
            function a(e, t) {
                return (a = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
                    return e.__proto__ = t, e;
                })(e, t);
            }
            function u(n) {
                var r = function() {
                    if ("undefined" == typeof Reflect || !Reflect.construct) return !1;
                    if (Reflect.construct.sham) return !1;
                    if ("function" == typeof Proxy) return !0;
                    try {
                        return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
                    } catch (e) {
                        return !1;
                    }
                }();
                return function() {
                    var _$e, _$t = c(n), _$t = (_$e = r ? (_$e = c(this).constructor, Reflect.construct(_$t, arguments, _$e)) : _$t.apply(this, arguments), this);
                    if (_$e && ("object" === o(_$e) || "function" == typeof _$e)) return _$e;
                    if (void 0 !== _$e) throw new TypeError("Derived constructors may only return object or undefined");
                    return s(_$t);
                };
            }
            function s(e) {
                if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
                return e;
            }
            function c(e) {
                return (c = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
                    return e.__proto__ || Object.getPrototypeOf(e);
                })(e);
            }
            var l = new WeakMap, f = new WeakMap, d = new WeakMap, p = new WeakMap, h = new WeakMap;
            function m(e) {
                if ("function" == typeof this["on".concat(e)]) {
                    for(var _$t = arguments.length, _$n = new Array(1 < _$t ? _$t - 1 : 0), r = 1; r < _$t; r++)_$n[r - 1] = arguments[r];
                    this["on".concat(e)].apply(this, _$n);
                }
            }
            function y(e) {
                this.readyState = e, m.call(this, "readystatechange");
            }
            e = function(e) {
                var _$t = c;
                if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
                _$t.prototype = Object.create(e && e.prototype, {
                    constructor: {
                        value: _$t,
                        writable: !0,
                        configurable: !0
                    }
                }), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), e && a(_$t, e);
                var _$n, r = u(c);
                function c() {
                    var _$e;
                    if (_instanceof._(this, c)) return (_$e = r.call(this)).timeout = 0, _$e.onabort = null, _$e.onerror = null, _$e.onload = null, _$e.onloadstart = null, _$e.onprogress = null, _$e.ontimeout = null, _$e.onloadend = null, _$e.onreadystatechange = null, _$e.readyState = 0, _$e.response = null, _$e.responseText = null, _$e.responseType = "", _$e.responseXML = null, _$e.status = 0, _$e.statusText = "", _$e.upload = {}, _$e.withCredentials = !1, d.set(s(_$e), {
                        "content-type": "application/x-www-form-urlencoded"
                    }), p.set(s(_$e), {}), _$e;
                    throw new TypeError("Cannot call a class as a function");
                }
                return _$t = c, (e = [
                    {
                        key: "abort",
                        value: function value() {
                            var _$e = h.get(this);
                            _$e && _$e.abort();
                        }
                    },
                    {
                        key: "getAllResponseHeaders",
                        value: function value() {
                            var _$t = p.get(this);
                            return Object.keys(_$t).map(function(e) {
                                return "".concat(e, ": ").concat(_$t[e]);
                            }).join("\n");
                        }
                    },
                    {
                        key: "getResponseHeader",
                        value: function value(e) {
                            return p.get(this)[e];
                        }
                    },
                    {
                        key: "open",
                        value: function value(e, t) {
                            f.set(this, e), l.set(this, t), y.call(this, c.OPENED);
                        }
                    },
                    {
                        key: "overrideMimeType",
                        value: function value() {}
                    },
                    {
                        key: "send",
                        value: function value() {
                            var _$a = this, _$e = 0 < arguments.length && void 0 !== arguments[0] ? arguments[0] : "";
                            if (this.readyState !== c.OPENED) throw new Error("Failed to execute 'send' on 'XMLHttpRequest': The object's state must be OPENED.");
                            _$e = wx.request({
                                data: _$e,
                                url: l.get(this),
                                method: f.get(this),
                                header: d.get(this),
                                dataType: "other",
                                responseType: "arraybuffer" === this.responseType ? "arraybuffer" : "text",
                                timeout: this.timeout || void 0,
                                success: function success(_$e) {
                                    var _$t = _$e.data, _$n = _$e.statusCode, _$e = _$e.header;
                                    switch(_$a.status = _$n, p.set(_$a, _$e), m.call(_$a, "loadstart"), y.call(_$a, c.HEADERS_RECEIVED), y.call(_$a, c.LOADING), _$a.responseType){
                                        case "json":
                                            _$a.responseText = _$t;
                                            try {
                                                _$a.response = JSON.parse(_$t);
                                            } catch (e) {
                                                _$a.response = null;
                                            }
                                            break;
                                        case "":
                                        case "text":
                                            _$a.responseText = _$a.response = _$t;
                                            break;
                                        case "arraybuffer":
                                            _$a.response = _$t, _$a.responseText = "";
                                            for(var r = new Uint8Array(_$t), o = r.byteLength, _$i = 0; _$i < o; _$i++)_$a.responseText += String.fromCharCode(r[_$i]);
                                            break;
                                        default:
                                            _$a.response = null;
                                    }
                                    y.call(_$a, c.DONE), m.call(_$a, "load"), m.call(_$a, "loadend");
                                },
                                fail: function fail(e) {
                                    e = e.errMsg;
                                    -1 !== e.indexOf("abort") ? m.call(_$a, "abort") : -1 !== e.indexOf("timeout") ? m.call(_$a, "timeout") : m.call(_$a, "error", e), m.call(_$a, "loadend");
                                }
                            });
                            h.set(this, _$e);
                        }
                    },
                    {
                        key: "setRequestHeader",
                        value: function value(e, t) {
                            var _$n = d.get(this);
                            _$n[e] = t, d.set(this, _$n);
                        }
                    },
                    {
                        key: "addEventListener",
                        value: function value(e, t) {
                            var _$n;
                            "function" == typeof t && (_$n = this, this["on" + e] = function(e) {
                                t.call(_$n, e);
                            });
                        }
                    }
                ]) && i(_$t.prototype, e), _$n && i(_$t, _$n), Object.defineProperty(_$t, "prototype", {
                    writable: !1
                }), c;
            }(e.default);
            (n.default = e).UNSEND = 0, e.OPENED = 1, e.HEADERS_RECEIVED = 2, e.LOADING = 3, e.DONE = 4, t.exports = n.default;
        },
        {
            "./EventTarget.js": 30
        }
    ],
    45: [
        function(e, t, n) {
            "use strict";
            function a(e) {
                return (a = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var r = function(e, t) {
                if (!t && e && e.__esModule) return e;
                if (null === e || "object" !== a(e) && "function" != typeof e) return {
                    default: e
                };
                t = f(t);
                if (t && t.has(e)) return t.get(e);
                var _$n, r = {}, o = Object.defineProperty && Object.getOwnPropertyDescriptor;
                for(_$n in e){
                    var i;
                    "default" !== _$n && Object.prototype.hasOwnProperty.call(e, _$n) && ((i = o ? Object.getOwnPropertyDescriptor(e, _$n) : null) && (i.get || i.set) ? Object.defineProperty(r, _$n, i) : r[_$n] = e[_$n]);
                }
                r.default = e, t && t.set(e, r);
                return r;
            }(e("./window")), o = l(e("./HTMLElement")), i = l(e("./HTMLVideoElement")), c = l(e("./Image")), u = l(e("./Audio")), s = l(e("./Canvas"));
            function l(e) {
                return e && e.__esModule ? e : {
                    default: e
                };
            }
            function f(e) {
                var _$t, _$n;
                return "function" != typeof WeakMap ? null : (_$t = new WeakMap, _$n = new WeakMap, (f = function f(e) {
                    return e ? _$n : _$t;
                })(e));
            }
            e("./EventIniter/index.js");
            var d = {}, p = {
                readyState: "complete",
                visibilityState: "visible",
                documentElement: r,
                hidden: !1,
                style: {},
                location: r.location,
                ontouchstart: null,
                ontouchmove: null,
                ontouchend: null,
                head: new o.default("head"),
                body: new o.default("body"),
                createElement: function createElement(e) {
                    return "canvas" === e ? new s.default : "audio" === e ? new u.default : "img" === e ? new c.default : "video" === e ? new i.default : new o.default(e);
                },
                createElementNS: function createElementNS(e, t) {
                    return this.createElement(t);
                },
                getElementById: function getElementById(e) {
                    return e === r.canvas.id ? r.canvas : null;
                },
                getElementsByTagName: function getElementsByTagName(e) {
                    return "head" === e ? [
                        p.head
                    ] : "body" === e ? [
                        p.body
                    ] : "canvas" === e ? [
                        r.canvas
                    ] : [];
                },
                getElementsByName: function getElementsByName(e) {
                    return "head" === e ? [
                        p.head
                    ] : "body" === e ? [
                        p.body
                    ] : "canvas" === e ? [
                        r.canvas
                    ] : [];
                },
                querySelector: function querySelector(e) {
                    return "head" === e ? p.head : "body" === e ? p.body : "canvas" === e || e === "#".concat(r.canvas.id) ? r.canvas : null;
                },
                querySelectorAll: function querySelectorAll(e) {
                    return "head" === e ? [
                        p.head
                    ] : "body" === e ? [
                        p.body
                    ] : "canvas" === e ? [
                        r.canvas
                    ] : [];
                },
                addEventListener: function addEventListener(e, t) {
                    d[e] || (d[e] = []), d[e].push(t);
                },
                removeEventListener: function removeEventListener(e, t) {
                    var _$n = d[e];
                    if (_$n && 0 < _$n.length) {
                        for(var r = _$n.length; r--;)if (_$n[r] === t) {
                            _$n.splice(r, 1);
                            break;
                        }
                    }
                },
                dispatchEvent: function dispatchEvent(e) {
                    var _$t = d[e.type];
                    if (_$t) for(var _$n = 0; _$n < _$t.length; _$n++)_$t[_$n](e);
                }
            };
            n.default = p, t.exports = n.default;
        },
        {
            "./Audio": 24,
            "./Canvas": 25,
            "./EventIniter/index.js": 29,
            "./HTMLElement": 34,
            "./HTMLVideoElement": 37,
            "./Image": 38,
            "./window": 51
        }
    ],
    46: [
        function(e, t, n) {
            "use strict";
            function a(e) {
                return (a = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                    return typeof e === "undefined" ? "undefined" : _type_of._(e);
                } : function(e) {
                    return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                })(e);
            }
            var r = function(e, t) {
                if (!t && e && e.__esModule) return e;
                if (null === e || "object" !== a(e) && "function" != typeof e) return {
                    default: e
                };
                t = c(t);
                if (t && t.has(e)) return t.get(e);
                var n, r = {}, o = Object.defineProperty && Object.getOwnPropertyDescriptor;
                for(n in e){
                    var _$i;
                    "default" !== n && Object.prototype.hasOwnProperty.call(e, n) && ((_$i = o ? Object.getOwnPropertyDescriptor(e, n) : null) && (_$i.get || _$i.set) ? Object.defineProperty(r, n, _$i) : r[n] = e[n]);
                }
                r.default = e, t && t.set(e, r);
                return r;
            }(e("./window")), o = i(e("./document"));
            i(e("./HTMLElement"));
            function i(e) {
                return e && e.__esModule ? e : {
                    default: e
                };
            }
            function c(e) {
                var t, n;
                return "function" != typeof WeakMap ? null : (t = new WeakMap, n = new WeakMap, (c = function c(e) {
                    return e ? n : t;
                })(e));
            }
            var u = GameGlobal;
            if (!GameGlobal.__isAdapterInjected) {
                GameGlobal.__isAdapterInjected = !0, r.document = o.default, r.addEventListener = function(e, t) {
                    r.document.addEventListener(e, t);
                }, r.removeEventListener = function(e, t) {
                    r.document.removeEventListener(e, t);
                }, r.dispatchEvent = r.document.dispatchEvent;
                e = wx.getSystemInfoSync().platform;
                if ("undefined" == typeof __devtoolssubcontext && "devtools" === e) {
                    for(var s in r){
                        var l = Object.getOwnPropertyDescriptor(u, s);
                        l && !0 !== l.configurable || Object.defineProperty(window, s, {
                            value: r[s]
                        });
                    }
                    for(var f in r.document){
                        var d = Object.getOwnPropertyDescriptor(u.document, f);
                        d && !0 !== d.configurable || Object.defineProperty(u.document, f, {
                            value: r.document[f]
                        });
                    }
                    window.parent = window;
                } else {
                    for(var p in r)u[p] = r[p];
                    u.window = r, (window = u).top = window.parent = window;
                }
            }
        },
        {
            "./HTMLElement": 34,
            "./document": 45,
            "./window": 51
        }
    ],
    47: [
        function(e, t, n) {
            "use strict";
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0, n.default = {
                get length () {
                    return wx.getStorageInfoSync().keys.length;
                },
                key: function key(e) {
                    return wx.getStorageInfoSync().keys[e];
                },
                getItem: function getItem(e) {
                    return wx.getStorageSync(e);
                },
                setItem: function setItem(e, t) {
                    return wx.setStorageSync(e, t);
                },
                removeItem: function removeItem(e) {
                    wx.removeStorageSync(e);
                },
                clear: function clear() {
                    wx.clearStorageSync();
                }
            }, t.exports = n.default;
        },
        {}
    ],
    48: [
        function(e, t, n) {
            "use strict";
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            n.default = {
                href: "game.js",
                reload: function reload() {}
            }, t.exports = n.default;
        },
        {}
    ],
    49: [
        function(e, t, n) {
            "use strict";
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var e = e("./util/index.js"), r = wx.getSystemInfoSync(), o = (console.log(r), r.system), i = r.platform, a = r.language, r = r.version, o = !!o && -1 !== o.toLowerCase().indexOf("android") ? "Android; CPU ".concat(o) : "iPhone; CPU iPhone OS ".concat(o, " like Mac OS X"), r = "Mozilla/5.0 (".concat(o, ") AppleWebKit/603.1.30 (KHTML, like Gecko) Mobile/14E8301 MicroMessenger/").concat(r, " MiniGame NetType/WIFI Language/").concat(a), c = {
                platform: i,
                language: a,
                appVersion: "5.0 (".concat(o, ") AppleWebKit/601.1.46 (KHTML, like Gecko) Version/9.0 Mobile/13B143 Safari/601.1"),
                userAgent: r,
                onLine: !0,
                geolocation: {
                    getCurrentPosition: e.noop,
                    watchPosition: e.noop,
                    clearWatch: e.noop
                }
            };
            wx.onNetworkStatusChange && wx.onNetworkStatusChange(function(e) {
                c.onLine = e.isConnected;
            }), n.default = c, t.exports = n.default;
        },
        {
            "./util/index.js": 50
        }
    ],
    50: [
        function(e, t, n) {
            "use strict";
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.noop = function() {};
        },
        {}
    ],
    51: [
        function(e, t, n) {
            "use strict";
            Object.defineProperty(n, "__esModule", {
                value: !0
            });
            var r = {
                canvas: !0,
                setTimeout: !0,
                setInterval: !0,
                clearTimeout: !0,
                clearInterval: !0,
                requestAnimationFrame: !0,
                cancelAnimationFrame: !0,
                navigator: !0,
                XMLHttpRequest: !0,
                WebSocket: !0,
                Image: !0,
                ImageBitmap: !0,
                Audio: !0,
                FileReader: !0,
                HTMLElement: !0,
                HTMLImageElement: !0,
                HTMLCanvasElement: !0,
                HTMLMediaElement: !0,
                HTMLAudioElement: !0,
                HTMLVideoElement: !0,
                WebGLRenderingContext: !0,
                TouchEvent: !0,
                MouseEvent: !0,
                DeviceMotionEvent: !0,
                localStorage: !0,
                location: !0
            }, o = (Object.defineProperty(n, "Audio", {
                enumerable: !0,
                get: function get() {
                    return l.default;
                }
            }), Object.defineProperty(n, "DeviceMotionEvent", {
                enumerable: !0,
                get: function get() {
                    return v.DeviceMotionEvent;
                }
            }), Object.defineProperty(n, "FileReader", {
                enumerable: !0,
                get: function get() {
                    return f.default;
                }
            }), Object.defineProperty(n, "HTMLAudioElement", {
                enumerable: !0,
                get: function get() {
                    return y.default;
                }
            }), Object.defineProperty(n, "HTMLCanvasElement", {
                enumerable: !0,
                get: function get() {
                    return h.default;
                }
            }), Object.defineProperty(n, "HTMLElement", {
                enumerable: !0,
                get: function get() {
                    return d.default;
                }
            }), Object.defineProperty(n, "HTMLImageElement", {
                enumerable: !0,
                get: function get() {
                    return p.default;
                }
            }), Object.defineProperty(n, "HTMLMediaElement", {
                enumerable: !0,
                get: function get() {
                    return m.default;
                }
            }), Object.defineProperty(n, "HTMLVideoElement", {
                enumerable: !0,
                get: function get() {
                    return b.default;
                }
            }), Object.defineProperty(n, "Image", {
                enumerable: !0,
                get: function get() {
                    return u.default;
                }
            }), Object.defineProperty(n, "ImageBitmap", {
                enumerable: !0,
                get: function get() {
                    return s.default;
                }
            }), Object.defineProperty(n, "MouseEvent", {
                enumerable: !0,
                get: function get() {
                    return v.MouseEvent;
                }
            }), Object.defineProperty(n, "TouchEvent", {
                enumerable: !0,
                get: function get() {
                    return v.TouchEvent;
                }
            }), Object.defineProperty(n, "WebGLRenderingContext", {
                enumerable: !0,
                get: function get() {
                    return g.default;
                }
            }), Object.defineProperty(n, "WebSocket", {
                enumerable: !0,
                get: function get() {
                    return c.default;
                }
            }), Object.defineProperty(n, "XMLHttpRequest", {
                enumerable: !0,
                get: function get() {
                    return a.default;
                }
            }), n.clearTimeout = n.clearInterval = n.canvas = n.cancelAnimationFrame = void 0, Object.defineProperty(n, "localStorage", {
                enumerable: !0,
                get: function get() {
                    return w.default;
                }
            }), Object.defineProperty(n, "location", {
                enumerable: !0,
                get: function get() {
                    return _.default;
                }
            }), Object.defineProperty(n, "navigator", {
                enumerable: !0,
                get: function get() {
                    return i.default;
                }
            }), n.setTimeout = n.setInterval = n.requestAnimationFrame = void 0, S(e("./Canvas"))), i = S(e("./navigator")), a = S(e("./XMLHttpRequest")), c = S(e("./WebSocket")), u = S(e("./Image")), s = S(e("./ImageBitmap")), l = S(e("./Audio")), f = S(e("./FileReader")), d = S(e("./HTMLElement")), p = S(e("./HTMLImageElement")), h = S(e("./HTMLCanvasElement")), m = S(e("./HTMLMediaElement")), y = S(e("./HTMLAudioElement")), b = S(e("./HTMLVideoElement")), g = S(e("./WebGLRenderingContext")), v = e("./EventIniter/index.js"), w = S(e("./localStorage")), _ = S(e("./location")), E = e("./WindowProperties");
            function S(e) {
                return e && e.__esModule ? e : {
                    default: e
                };
            }
            Object.keys(E).forEach(function(e) {
                "default" === e || "__esModule" === e || Object.prototype.hasOwnProperty.call(r, e) || e in n && n[e] === E[e] || Object.defineProperty(n, e, {
                    enumerable: !0,
                    get: function get() {
                        return E[e];
                    }
                });
            }), GameGlobal.screencanvas = GameGlobal.screencanvas || new o.default;
            var e = GameGlobal.screencanvas, o = (n.canvas = e, GameGlobal), e = o.setTimeout, x = o.setInterval, O = o.clearTimeout, T = o.clearInterval, N = o.requestAnimationFrame, o = o.cancelAnimationFrame;
            n.cancelAnimationFrame = o, n.requestAnimationFrame = N, n.clearInterval = T, n.clearTimeout = O, n.setInterval = x, n.setTimeout = e;
        },
        {
            "./Audio": 24,
            "./Canvas": 25,
            "./EventIniter/index.js": 29,
            "./FileReader": 31,
            "./HTMLAudioElement": 32,
            "./HTMLCanvasElement": 33,
            "./HTMLElement": 34,
            "./HTMLImageElement": 35,
            "./HTMLMediaElement": 36,
            "./HTMLVideoElement": 37,
            "./Image": 38,
            "./ImageBitmap": 39,
            "./WebGLRenderingContext": 41,
            "./WebSocket": 42,
            "./WindowProperties": 43,
            "./XMLHttpRequest": 44,
            "./localStorage": 47,
            "./location": 48,
            "./navigator": 49
        }
    ],
    52: [
        function(e, t, n) {
            "use strict";
            cc.Texture2D && (cc.Texture2D.prototype._checkPackable = function() {
                var e, t, n = cc.dynamicAtlasManager;
                n && (this._isCompressed() || (e = this.width, t = this.height, !this._image) || e > n.maxFrameSize || t > n.maxFrameSize || this._getHash() !== n.Atlas.DEFAULT_HASH ? this._packable = !1 : this._image && this._image.getContext && (this._packable = !0));
            });
        },
        {}
    ],
    53: [
        function(e, t, n) {
            "use strict";
            e("./VideoPlayer"), e("./pc-adapter"), e("./Texture2D");
        },
        {
            "./Texture2D": 52,
            "./VideoPlayer": 1,
            "./pc-adapter": 54
        }
    ],
    54: [
        function(e, t, n) {
            "use strict";
            var r = wx.getSystemInfoSync(), i = cc.internal.inputManager, a = cc.internal.eventManager, c = cc.Event.EventKeyboard, u = cc.Event.EventMouse, o = {
                backspace: 8,
                tab: 9,
                enter: 13,
                shift: 16,
                control: 17,
                alt: 18,
                pause: 19,
                capslock: 20,
                escape: 27,
                " ": 32,
                pageup: 33,
                pagedown: 34,
                end: 35,
                home: 36,
                arrowleft: 37,
                arrowup: 38,
                arrowright: 39,
                arrowdown: 40,
                insert: 45,
                a: 65,
                b: 66,
                c: 67,
                d: 68,
                e: 69,
                f: 70,
                g: 71,
                h: 72,
                i: 73,
                j: 74,
                k: 75,
                l: 76,
                m: 77,
                n: 78,
                o: 79,
                p: 80,
                q: 81,
                r: 82,
                s: 83,
                t: 84,
                u: 85,
                v: 86,
                w: 87,
                x: 88,
                y: 89,
                z: 90,
                "*": 106,
                "+": 107,
                "-": 109,
                "/": 111,
                f1: 112,
                f2: 113,
                f3: 114,
                f4: 115,
                f5: 116,
                f6: 117,
                f7: 118,
                f8: 119,
                f9: 120,
                f10: 121,
                f11: 122,
                f12: 123,
                numlock: 144,
                scrolllock: 145,
                ";": 186,
                "=": 187,
                ",": 188,
                ".": 190,
                "`": 192,
                "[": 219,
                "\\": 220,
                "]": 221,
                "'": 222
            }, s = {
                Delete: 46,
                Digit0: 48,
                Digit1: 49,
                Digit2: 50,
                Digit3: 51,
                Digit4: 52,
                Digit5: 53,
                Digit6: 54,
                Digit7: 55,
                Digit8: 56,
                Digit9: 57,
                Numpad0: 96,
                Numpad1: 97,
                Numpad2: 98,
                Numpad3: 99,
                Numpad4: 100,
                Numpad5: 101,
                Numpad6: 102,
                Numpad7: 103,
                Numpad8: 104,
                Numpad9: 105,
                NumpadDecimal: 110
            };
            function l(e) {
                var t = e.key.toLowerCase(), e = e.code;
                return /^\d$/.test(t) || "delete" === t ? s[e] : o[t] || 0;
            }
            __globalAdapter.isSubContext || "windows" !== r.platform || (i.registerSystemEvent = function() {
                var o;
                function e(e, n, r) {
                    wx[e](function(e) {
                        var t = i.getMouseEvent(e, o, n);
                        t.setButton(e.button || 0), r(e, t), a.dispatchEvent(t);
                    });
                }
                this._isRegisterEvent || (this._glView = cc.view, wx.onKeyDown(function(e) {
                    return a.dispatchEvent(new c(l(e), !0));
                }), wx.onKeyUp(function(e) {
                    return a.dispatchEvent(new c(l(e), !1));
                }), o = {
                    top: 0,
                    left: 0,
                    width: window.innerWidth,
                    height: window.innerHeight
                }, e("onMouseDown", u.DOWN, function(e, t) {
                    i._mousePressed = !0, i.handleTouchesBegin([
                        i.getTouchByXY(e.x, e.y, o)
                    ]);
                }), e("onMouseUp", u.UP, function(e, t) {
                    i._mousePressed = !1, i.handleTouchesEnd([
                        i.getTouchByXY(e.x, e.y, o)
                    ]);
                }), e("onMouseMove", u.MOVE, function(e, t) {
                    i.handleTouchesMove([
                        i.getTouchByXY(e.x, e.y, o)
                    ]), i._mousePressed || t.setButton(null);
                }), e("onWheel", u.SCROLL, function(e, t) {
                    t.setScrollData(0, -e.deltaY);
                }), this._isRegisterEvent = !0);
            });
        },
        {}
    ],
    55: [
        function(e, t, n) {
            "use strict";
            wx.onError && wx.onError(function e(t) {
                wx.offError && wx.offError(e);
                var n, r, o, i = Math.random() < .01;
                !__globalAdapter.isSubContext && (i = i && wx.getSystemInfoSync()) && cc.Canvas.instance && (n = cc.Canvas.instance.node) && ((r = new cc.Node).color = cc.Color.BLACK, o = r.addComponent(cc.Label), r.height = n.height - 60, r.width = n.width - 60, o.overflow = cc.Label.Overflow.SHRINK, o.horizontalAlign = cc.Label.HorizontalAlign.LEFT, o.verticalAlign = cc.Label.VerticalAlign.TOP, o.fontSize = 24, o.string = "出错了，请截屏发送给游戏开发者（Please send this screenshot to the game developer）\nPlatform: WeChat " + i.version + "\nEngine: Cocos Creator v" + window.CocosEngine + "\nDevice: " + i.brand + " " + i.model + " System: " + i.system + "\nError:\n" + t.message, cc.LabelOutline && (r.addComponent(cc.LabelOutline).color = cc.Color.WHITE), r.once("touchend", function() {
                    r.destroy(), setTimeout(function() {
                        cc.director.resume();
                    }, 1e3);
                }), r.parent = n, cc.director.pause());
            });
        },
        {}
    ],
    56: [
        function(e, t, n) {
            "use strict";
            var o = wx.getFileSystemManager ? wx.getFileSystemManager() : null, r = /the maximum size of the file storage/, a = {
                fs: o,
                isOutOfStorage: function isOutOfStorage(e) {
                    return r.test(e);
                },
                getUserDataPath: function getUserDataPath() {
                    return wx.env.USER_DATA_PATH;
                },
                checkFsValid: function checkFsValid() {
                    return !!o || (console.warn("can not get the file system!"), !1);
                },
                deleteFile: function deleteFile(t, n) {
                    o.unlink({
                        filePath: t,
                        success: function success() {
                            n && n(null);
                        },
                        fail: function fail(e) {
                            console.warn("Delete file failed: path: ".concat(t, " message: ").concat(e.errMsg)), n && n(new Error(e.errMsg));
                        }
                    });
                },
                downloadFile: function downloadFile(t, e, n, r, o) {
                    var i = {
                        url: t,
                        success: function success(e) {
                            200 === e.statusCode ? o && o(null, e.tempFilePath || e.filePath) : (e.filePath && a.deleteFile(e.filePath), console.warn("Download file failed: path: ".concat(t, " message: ").concat(e.statusCode)), o && o(new Error(e.statusCode), null));
                        },
                        fail: function fail(e) {
                            console.warn("Download file failed: path: ".concat(t, " message: ").concat(e.errMsg)), o && o(new Error(e.errMsg), null);
                        }
                    }, e = (e && (i.filePath = e), n && (i.header = n), wx.downloadFile(i));
                    r && e.onProgressUpdate(r);
                },
                saveFile: function saveFile(t, e, n) {
                    wx.saveFile({
                        tempFilePath: t,
                        filePath: e,
                        success: function success(e) {
                            n && n(null);
                        },
                        fail: function fail(e) {
                            console.warn("Save file failed: path: ".concat(t, " message: ").concat(e.errMsg)), n && n(new Error(e.errMsg));
                        }
                    });
                },
                copyFile: function copyFile(t, e, n) {
                    o.copyFile({
                        srcPath: t,
                        destPath: e,
                        success: function success() {
                            n && n(null);
                        },
                        fail: function fail(e) {
                            console.warn("Copy file failed: path: ".concat(t, " message: ").concat(e.errMsg)), n && n(new Error(e.errMsg));
                        }
                    });
                },
                writeFile: function writeFile(t, e, n, r) {
                    o.writeFile({
                        filePath: t,
                        encoding: n,
                        data: e,
                        success: function success() {
                            r && r(null);
                        },
                        fail: function fail(e) {
                            console.warn("Write file failed: path: ".concat(t, " message: ").concat(e.errMsg)), r && r(new Error(e.errMsg));
                        }
                    });
                },
                writeFileSync: function writeFileSync(t, e, n) {
                    try {
                        return o.writeFileSync(t, e, n), null;
                    } catch (e) {
                        return console.warn("Write file failed: path: ".concat(t, " message: ").concat(e.message)), new Error(e.message);
                    }
                },
                readFile: function readFile(t, e, n) {
                    o.readFile({
                        filePath: t,
                        encoding: e,
                        success: function success(e) {
                            n && n(null, e.data);
                        },
                        fail: function fail(e) {
                            console.warn("Read file failed: path: ".concat(t, " message: ").concat(e.errMsg)), n && n(new Error(e.errMsg), null);
                        }
                    });
                },
                readDir: function readDir(t, n) {
                    o.readdir({
                        dirPath: t,
                        success: function success(e) {
                            n && n(null, e.files);
                        },
                        fail: function fail(e) {
                            console.warn("Read directory failed: path: ".concat(t, " message: ").concat(e.errMsg)), n && n(new Error(e.errMsg), null);
                        }
                    });
                },
                readText: function readText(e, t) {
                    a.readFile(e, "utf8", t);
                },
                readArrayBuffer: function readArrayBuffer(e, t) {
                    a.readFile(e, "", t);
                },
                readJson: function readJson(r, o) {
                    a.readFile(r, "utf8", function(t, e) {
                        var n = null;
                        if (!t) try {
                            n = JSON.parse(e);
                        } catch (e) {
                            console.warn("Read json failed: path: ".concat(r, " message: ").concat(e.message)), t = new Error(e.message);
                        }
                        o && o(t, n);
                    });
                },
                readJsonSync: function readJsonSync(t) {
                    try {
                        var _$e = o.readFileSync(t, "utf8");
                        return JSON.parse(_$e);
                    } catch (e) {
                        return console.warn("Read json failed: path: ".concat(t, " message: ").concat(e.message)), new Error(e.message);
                    }
                },
                makeDirSync: function makeDirSync(t, e) {
                    try {
                        return o.mkdirSync(t, e), null;
                    } catch (e) {
                        return console.warn("Make directory failed: path: ".concat(t, " message: ").concat(e.message)), new Error(e.message);
                    }
                },
                rmdirSync: function rmdirSync(t, e) {
                    try {
                        o.rmdirSync(t, e);
                    } catch (e) {
                        return console.warn("rm directory failed: path: ".concat(t, " message: ").concat(e.message)), new Error(e.message);
                    }
                },
                exists: function exists(e, t) {
                    o.access({
                        path: e,
                        success: function success() {
                            t && t(!0);
                        },
                        fail: function fail() {
                            t && t(!1);
                        }
                    });
                },
                loadSubpackage: function loadSubpackage(t, e, n) {
                    var r = wx.loadSubpackage({
                        name: t,
                        success: function success() {
                            n && n();
                        },
                        fail: function fail(e) {
                            console.warn("Load Subpackage failed: path: ".concat(t, " message: ").concat(e.errMsg)), n && n(new Error("Failed to load subpackage ".concat(t, ": ").concat(e.errMsg)));
                        }
                    });
                    return e && r.onProgressUpdate(e), r;
                },
                unzip: function unzip(t, e, n) {
                    o.unzip({
                        zipFilePath: t,
                        targetPath: e,
                        success: function success() {
                            n && n(null);
                        },
                        fail: function fail(e) {
                            console.warn("unzip failed: path: ".concat(t, " message: ").concat(e.errMsg)), n && n(new Error("unzip failed: " + e.errMsg));
                        }
                    });
                }
            };
            window.fsUtils = t.exports = a;
        },
        {}
    ],
    57: [
        function(e, t, n) {
            "use strict";
            var o = window.__globalAdapter, r = wx.getSystemInfoSync(), i = o.adaptSys;
            Object.assign(o, {
                adaptSys: function adaptSys(e) {
                    var t;
                    i.call(this, e), "windows" === r.platform ? (e.isMobile = !1, e.os = e.OS_WINDOWS) : o.isDevTool && (-1 < (t = r.system.toLowerCase()).indexOf("android") ? e.os = e.OS_ANDROID : -1 < t.indexOf("ios") && (e.os = e.OS_IOS)), wx.getOpenDataContext ? e.platform = e.WECHAT_GAME : e.platform = e.WECHAT_GAME_SUB, e.getSafeAreaRect = function() {
                        var _$e = cc.view, t = o.getSafeArea(), n = _$e.getFrameSize(), r = new cc.Vec2(t.left, t.bottom), t = new cc.Vec2(t.right, t.top), n = {
                            left: 0,
                            top: 0,
                            width: n.width,
                            height: n.height
                        };
                        return _$e.convertToLocationInView(r.x, r.y, n, r), _$e.convertToLocationInView(t.x, t.y, n, t), _$e._convertPointWithScale(r), _$e._convertPointWithScale(t), cc.rect(r.x, r.y, t.x - r.x, t.y - r.y);
                    };
                }
            });
        },
        {}
    ],
    58: [
        function(e, t, n) {
            "use strict";
            var r, f, d, p, h, o, a, e = e("../../../common/utils");
            window.__globalAdapter && (r = function r(e) {
                p = wx.getSystemInfoSync(), setTimeout(function() {
                    p = wx.getSystemInfoSync(), h = !0;
                }, e || 5e3);
            }, f = function f() {
                return p.deviceOrientation ? "landscape" === p.deviceOrientation : p.screenWidth > p.screenHeight;
            }, d = window.__globalAdapter, h = !1, r(), d.isSubContext = void 0 === wx.getOpenDataContext, d.isDevTool = "devtools" === p.platform, e.cloneMethod(d, wx, "getSystemInfoSync"), e.cloneMethod(d, wx, "onTouchStart"), e.cloneMethod(d, wx, "onTouchMove"), e.cloneMethod(d, wx, "onTouchEnd"), e.cloneMethod(d, wx, "onTouchCancel"), e.cloneMethod(d, wx, "createInnerAudioContext"), e.cloneMethod(d, wx, "onAudioInterruptionEnd"), e.cloneMethod(d, wx, "onAudioInterruptionBegin"), e.cloneMethod(d, wx, "createVideo"), e.cloneMethod(d, wx, "setPreferredFramesPerSecond"), e.cloneMethod(d, wx, "showKeyboard"), e.cloneMethod(d, wx, "hideKeyboard"), e.cloneMethod(d, wx, "updateKeyboard"), e.cloneMethod(d, wx, "onKeyboardInput"), e.cloneMethod(d, wx, "onKeyboardConfirm"), e.cloneMethod(d, wx, "onKeyboardComplete"), e.cloneMethod(d, wx, "offKeyboardInput"), e.cloneMethod(d, wx, "offKeyboardConfirm"), e.cloneMethod(d, wx, "offKeyboardComplete"), e.cloneMethod(d, wx, "getOpenDataContext"), e.cloneMethod(d, wx, "onMessage"), e.cloneMethod(d, wx, "getSharedCanvas"), e.cloneMethod(d, wx, "loadFont"), e.cloneMethod(d, wx, "onShow"), e.cloneMethod(d, wx, "onHide"), e.cloneMethod(d, wx, "onError"), e.cloneMethod(d, wx, "offError"), o = !1, a = 1, wx.onDeviceOrientationChange && wx.onDeviceOrientationChange(function(e) {
                r(), "landscape" === e.value ? a = 1 : "landscapeReverse" === e.value && (a = -1);
            }), wx.onWindowResize && wx.onWindowResize(function() {
                r(), window.dispatchEvent("resize");
            }), Object.assign(d, {
                startAccelerometer: function startAccelerometer(i) {
                    o ? wx.startAccelerometer && wx.startAccelerometer({
                        fail: function fail(e) {
                            console.error("start accelerometer failed", e);
                        }
                    }) : (o = !0, wx.onAccelerometerChange && wx.onAccelerometerChange(function(e) {
                        var t, n = {}, r = e.x, o = e.y;
                        f() && (t = r, r = -o, o = t), n.x = r * a, n.y = o * a, n.z = e.z, i && i(n);
                    }));
                },
                stopAccelerometer: function stopAccelerometer() {
                    wx.stopAccelerometer && wx.stopAccelerometer({
                        fail: function fail(e) {
                            console.error("stop accelerometer failed", e);
                        }
                    });
                }
            }), d.getSafeArea = function() {
                var e, t, n, r = (p = h ? p : wx.getSystemInfoSync()).windowWidth, o = p.windowHeight, i = p.safeArea, a = i.top, c = i.left, u = i.bottom, s = i.right, l = i.width, i = i.height;
                return "ios" === p.platform && !d.isDevTool && f() && (t = a, e = c, n = i, a = o - s, c = t, u = o - e - (o = r - (t = u)), s = t, i = l - o, l = n), {
                    top: a,
                    left: c,
                    bottom: u,
                    right: s,
                    width: l,
                    height: i
                };
            });
        },
        {
            "../../../common/utils": 18
        }
    ]
}, {}, [
    23
]);
 
 			});
 		define("assets/homeland/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("assets/internal/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("assets/rider/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("assets/shipin/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("assets/start-scene/index.js", function(require, module, exports){ 			
"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
var _instanceof = require("../../@swc/runtime/_instanceof");
var _type_of = require("../../@swc/runtime/_type_of");
window.__require = function e(t, n, i) {
    function r(a, s) {
        if (!n[a]) {
            if (!t[a]) {
                var c = a.split("/");
                if (c = c[c.length - 1], !t[c]) {
                    var u = "function" == typeof __require && __require;
                    if (!s && u) return u(c, !0);
                    if (o) return o(c, !0);
                    throw new Error("Cannot find module '" + a + "'");
                }
                a = c;
            }
            var l = n[a] = {
                exports: {}
            };
            t[a][0].call(l.exports, function(e) {
                return r(t[a][1][e] || e);
            }, l, l.exports, e, t, n, i);
        }
        return n[a].exports;
    }
    for(var o = "function" == typeof __require && __require, a = 0; a < i.length; a++)r(i[a]);
    return r;
}({
    1: [
        function(e, t, n) {
            "use strict";
            n.byteLength = function(e) {
                var t = u(e), _$n = t[0], i = t[1];
                return 3 * (_$n + i) / 4 - i;
            }, n.toByteArray = function(e) {
                var t, _$n, i = u(e), a = i[0], s = i[1], c = new o(l(0, a, s)), f = 0, h = s > 0 ? a - 4 : a;
                for(_$n = 0; _$n < h; _$n += 4)t = r[e.charCodeAt(_$n)] << 18 | r[e.charCodeAt(_$n + 1)] << 12 | r[e.charCodeAt(_$n + 2)] << 6 | r[e.charCodeAt(_$n + 3)], c[f++] = t >> 16 & 255, c[f++] = t >> 8 & 255, c[f++] = 255 & t;
                return 2 === s && (t = r[e.charCodeAt(_$n)] << 2 | r[e.charCodeAt(_$n + 1)] >> 4, c[f++] = 255 & t), 1 === s && (t = r[e.charCodeAt(_$n)] << 10 | r[e.charCodeAt(_$n + 1)] << 4 | r[e.charCodeAt(_$n + 2)] >> 2, c[f++] = t >> 8 & 255, c[f++] = 255 & t), c;
            }, n.fromByteArray = function(e) {
                for(var t, _$n = e.length, r = _$n % 3, o = [], a = 0, s = _$n - r; a < s; a += 16383)o.push(f(e, a, a + 16383 > s ? s : a + 16383));
                return 1 === r ? (t = e[_$n - 1], o.push(i[t >> 2] + i[t << 4 & 63] + "==")) : 2 === r && (t = (e[_$n - 2] << 8) + e[_$n - 1], o.push(i[t >> 10] + i[t >> 4 & 63] + i[t << 2 & 63] + "=")), o.join("");
            };
            for(var i = [], r = [], o = "undefined" != typeof Uint8Array ? Uint8Array : Array, a = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", s = 0, c = a.length; s < c; ++s)i[s] = a[s], r[a.charCodeAt(s)] = s;
            function u(e) {
                var t = e.length;
                if (t % 4 > 0) throw new Error("Invalid string. Length must be a multiple of 4");
                var _$n = e.indexOf("=");
                return -1 === _$n && (_$n = t), [
                    _$n,
                    _$n === t ? 0 : 4 - _$n % 4
                ];
            }
            function l(e, t, n) {
                return 3 * (t + n) / 4 - n;
            }
            function f(e, t, n) {
                for(var r, o, a = [], s = t; s < n; s += 3)r = (e[s] << 16 & 16711680) + (e[s + 1] << 8 & 65280) + (255 & e[s + 2]), a.push(i[(o = r) >> 18 & 63] + i[o >> 12 & 63] + i[o >> 6 & 63] + i[63 & o]);
                return a.join("");
            }
            r["-".charCodeAt(0)] = 62, r["_".charCodeAt(0)] = 63;
        },
        {}
    ],
    2: [
        function(e, t, n) {
            (function(t) {
                "use strict";
                var i = e("base64-js"), r = e("ieee754"), o = e("isarray");
                function a() {
                    return c.TYPED_ARRAY_SUPPORT ? 2147483647 : 1073741823;
                }
                function s(e, t) {
                    if (a() < t) throw new RangeError("Invalid typed array length");
                    return c.TYPED_ARRAY_SUPPORT ? (e = new Uint8Array(t)).__proto__ = c.prototype : (null === e && (e = new c(t)), e.length = t), e;
                }
                function c(e, t, n) {
                    if (!(c.TYPED_ARRAY_SUPPORT || _instanceof._(this, c))) return new c(e, t, n);
                    if ("number" == typeof e) {
                        if ("string" == typeof t) throw new Error("If encoding is specified then the first argument must be a string");
                        return h(this, e);
                    }
                    return u(this, e, t, n);
                }
                function u(e, t, n, i) {
                    if ("number" == typeof t) throw new TypeError('"value" argument must not be a number');
                    return "undefined" != typeof ArrayBuffer && _instanceof._(t, ArrayBuffer) ? v(e, t, n, i) : "string" == typeof t ? p(e, t, n) : g(e, t);
                }
                function l(e) {
                    if ("number" != typeof e) throw new TypeError('"size" argument must be a number');
                    if (e < 0) throw new RangeError('"size" argument must not be negative');
                }
                function f(e, t, n, i) {
                    return l(t), t <= 0 ? s(e, t) : void 0 !== n ? "string" == typeof i ? s(e, t).fill(n, i) : s(e, t).fill(n) : s(e, t);
                }
                function h(e, t) {
                    if (l(t), e = s(e, t < 0 ? 0 : 0 | m(t)), !c.TYPED_ARRAY_SUPPORT) for(var _$n = 0; _$n < t; ++_$n)e[_$n] = 0;
                    return e;
                }
                function p(e, t, n) {
                    if ("string" == typeof n && "" !== n || (n = "utf8"), !c.isEncoding(n)) throw new TypeError('"encoding" must be a valid string encoding');
                    var i = 0 | y(t, n), r = (e = s(e, i)).write(t, n);
                    return r !== i && (e = e.slice(0, r)), e;
                }
                function d(e, t) {
                    var _$n = t.length < 0 ? 0 : 0 | m(t.length);
                    e = s(e, _$n);
                    for(var i = 0; i < _$n; i += 1)e[i] = 255 & t[i];
                    return e;
                }
                function v(e, t, n, i) {
                    if (t.byteLength, n < 0 || t.byteLength < n) throw new RangeError("'offset' is out of bounds");
                    if (t.byteLength < n + (i || 0)) throw new RangeError("'length' is out of bounds");
                    return t = void 0 === n && void 0 === i ? new Uint8Array(t) : void 0 === i ? new Uint8Array(t, n) : new Uint8Array(t, n, i), c.TYPED_ARRAY_SUPPORT ? (e = t).__proto__ = c.prototype : e = d(e, t), e;
                }
                function g(e, t) {
                    if (c.isBuffer(t)) {
                        var _$n = 0 | m(t.length);
                        return 0 === (e = s(e, _$n)).length ? e : (t.copy(e, 0, 0, _$n), e);
                    }
                    if (t) {
                        if ("undefined" != typeof ArrayBuffer && _instanceof._(t.buffer, ArrayBuffer) || "length" in t) return "number" != typeof t.length || (i = t.length) != i ? s(e, 0) : d(e, t);
                        if ("Buffer" === t.type && o(t.data)) return d(e, t.data);
                    }
                    var i;
                    throw new TypeError("First argument must be a string, Buffer, ArrayBuffer, Array, or array-like object.");
                }
                function m(e) {
                    if (e >= a()) throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + a().toString(16) + " bytes");
                    return 0 | e;
                }
                function y(e, t) {
                    if (c.isBuffer(e)) return e.length;
                    if ("undefined" != typeof ArrayBuffer && "function" == typeof ArrayBuffer.isView && (ArrayBuffer.isView(e) || _instanceof._(e, ArrayBuffer))) return e.byteLength;
                    "string" != typeof e && (e = "" + e);
                    var _$n = e.length;
                    if (0 === _$n) return 0;
                    for(var i = !1;;)switch(t){
                        case "ascii":
                        case "latin1":
                        case "binary":
                            return _$n;
                        case "utf8":
                        case "utf-8":
                        case void 0:
                            return H(e).length;
                        case "ucs2":
                        case "ucs-2":
                        case "utf16le":
                        case "utf-16le":
                            return 2 * _$n;
                        case "hex":
                            return _$n >>> 1;
                        case "base64":
                            return Q(e).length;
                        default:
                            if (i) return H(e).length;
                            t = ("" + t).toLowerCase(), i = !0;
                    }
                }
                function _(e, t, n) {
                    var i = !1;
                    if ((void 0 === t || t < 0) && (t = 0), t > this.length) return "";
                    if ((void 0 === n || n > this.length) && (n = this.length), n <= 0) return "";
                    if ((n >>>= 0) <= (t >>>= 0)) return "";
                    for(e || (e = "utf8");;)switch(e){
                        case "hex":
                            return M(this, t, n);
                        case "utf8":
                        case "utf-8":
                            return N(this, t, n);
                        case "ascii":
                            return D(this, t, n);
                        case "latin1":
                        case "binary":
                            return x(this, t, n);
                        case "base64":
                            return O(this, t, n);
                        case "ucs2":
                        case "ucs-2":
                        case "utf16le":
                        case "utf-16le":
                            return L(this, t, n);
                        default:
                            if (i) throw new TypeError("Unknown encoding: " + e);
                            e = (e + "").toLowerCase(), i = !0;
                    }
                }
                function k(e, t, n) {
                    var i = e[t];
                    e[t] = e[n], e[n] = i;
                }
                function b(e, t, n, i, r) {
                    if (0 === e.length) return -1;
                    if ("string" == typeof n ? (i = n, n = 0) : n > 2147483647 ? n = 2147483647 : n < -2147483648 && (n = -2147483648), n = +n, isNaN(n) && (n = r ? 0 : e.length - 1), n < 0 && (n = e.length + n), n >= e.length) {
                        if (r) return -1;
                        n = e.length - 1;
                    } else if (n < 0) {
                        if (!r) return -1;
                        n = 0;
                    }
                    if ("string" == typeof t && (t = c.from(t, i)), c.isBuffer(t)) return 0 === t.length ? -1 : S(e, t, n, i, r);
                    if ("number" == typeof t) return t &= 255, c.TYPED_ARRAY_SUPPORT && "function" == typeof Uint8Array.prototype.indexOf ? r ? Uint8Array.prototype.indexOf.call(e, t, n) : Uint8Array.prototype.lastIndexOf.call(e, t, n) : S(e, [
                        t
                    ], n, i, r);
                    throw new TypeError("val must be string, number or Buffer");
                }
                function S(e, t, n, i, r) {
                    var o, _$a = 1, s = e.length, _$c = t.length;
                    if (void 0 !== i && ("ucs2" === (i = String(i).toLowerCase()) || "ucs-2" === i || "utf16le" === i || "utf-16le" === i)) {
                        if (e.length < 2 || t.length < 2) return -1;
                        _$a = 2, s /= 2, _$c /= 2, n /= 2;
                    }
                    function u(e, t) {
                        return 1 === _$a ? e[t] : e.readUInt16BE(t * _$a);
                    }
                    if (r) {
                        var l = -1;
                        for(o = n; o < s; o++)if (u(e, o) === u(t, -1 === l ? 0 : o - l)) {
                            if (-1 === l && (l = o), o - l + 1 === _$c) return l * _$a;
                        } else -1 !== l && (o -= o - l), l = -1;
                    } else for(n + _$c > s && (n = s - _$c), o = n; o >= 0; o--){
                        for(var f = !0, h = 0; h < _$c; h++)if (u(e, o + h) !== u(t, h)) {
                            f = !1;
                            break;
                        }
                        if (f) return o;
                    }
                    return -1;
                }
                function w(e, t, n, i) {
                    n = Number(n) || 0;
                    var r = e.length - n;
                    i ? (i = Number(i)) > r && (i = r) : i = r;
                    var o = t.length;
                    if (o % 2 != 0) throw new TypeError("Invalid hex string");
                    i > o / 2 && (i = o / 2);
                    for(var _$a = 0; _$a < i; ++_$a){
                        var s = parseInt(t.substr(2 * _$a, 2), 16);
                        if (isNaN(s)) return _$a;
                        e[n + _$a] = s;
                    }
                    return _$a;
                }
                function A(e, t, n, i) {
                    return K(H(t, e.length - n), e, n, i);
                }
                function E(e, t, n, i) {
                    return K(Y(t), e, n, i);
                }
                function I(e, t, n, i) {
                    return E(e, t, n, i);
                }
                function T(e, t, n, i) {
                    return K(Q(t), e, n, i);
                }
                function P(e, t, n, i) {
                    return K(z(t, e.length - n), e, n, i);
                }
                function O(e, t, n) {
                    return 0 === t && n === e.length ? i.fromByteArray(e) : i.fromByteArray(e.slice(t, n));
                }
                function N(e, t, n) {
                    n = Math.min(e.length, n);
                    for(var i = [], r = t; r < n;){
                        var o, _$a, s, _$c, u = e[r], l = null, f = u > 239 ? 4 : u > 223 ? 3 : u > 191 ? 2 : 1;
                        if (r + f <= n) switch(f){
                            case 1:
                                u < 128 && (l = u);
                                break;
                            case 2:
                                128 == (192 & (o = e[r + 1])) && (_$c = (31 & u) << 6 | 63 & o) > 127 && (l = _$c);
                                break;
                            case 3:
                                o = e[r + 1], _$a = e[r + 2], 128 == (192 & o) && 128 == (192 & _$a) && (_$c = (15 & u) << 12 | (63 & o) << 6 | 63 & _$a) > 2047 && (_$c < 55296 || _$c > 57343) && (l = _$c);
                                break;
                            case 4:
                                o = e[r + 1], _$a = e[r + 2], s = e[r + 3], 128 == (192 & o) && 128 == (192 & _$a) && 128 == (192 & s) && (_$c = (15 & u) << 18 | (63 & o) << 12 | (63 & _$a) << 6 | 63 & s) > 65535 && _$c < 1114112 && (l = _$c);
                        }
                        null === l ? (l = 65533, f = 1) : l > 65535 && (l -= 65536, i.push(l >>> 10 & 1023 | 55296), l = 56320 | 1023 & l), i.push(l), r += f;
                    }
                    return C(i);
                }
                n.Buffer = c, n.SlowBuffer = function(e) {
                    return +e != e && (e = 0), c.alloc(+e);
                }, n.INSPECT_MAX_BYTES = 50, c.TYPED_ARRAY_SUPPORT = void 0 !== t.TYPED_ARRAY_SUPPORT ? t.TYPED_ARRAY_SUPPORT : function() {
                    try {
                        var _$e = new Uint8Array(1);
                        return _$e.__proto__ = {
                            __proto__: Uint8Array.prototype,
                            foo: function foo() {
                                return 42;
                            }
                        }, 42 === _$e.foo() && "function" == typeof _$e.subarray && 0 === _$e.subarray(1, 1).byteLength;
                    } catch (t) {
                        return !1;
                    }
                }(), n.kMaxLength = a(), c.poolSize = 8192, c._augment = function(e) {
                    return e.__proto__ = c.prototype, e;
                }, c.from = function(e, t, n) {
                    return u(null, e, t, n);
                }, c.TYPED_ARRAY_SUPPORT && (c.prototype.__proto__ = Uint8Array.prototype, c.__proto__ = Uint8Array, "undefined" != typeof Symbol && Symbol.species && c[Symbol.species] === c && Object.defineProperty(c, Symbol.species, {
                    value: null,
                    configurable: !0
                })), c.alloc = function(e, t, n) {
                    return f(null, e, t, n);
                }, c.allocUnsafe = function(e) {
                    return h(null, e);
                }, c.allocUnsafeSlow = function(e) {
                    return h(null, e);
                }, c.isBuffer = function(e) {
                    return !(null == e || !e._isBuffer);
                }, c.compare = function(e, t) {
                    if (!c.isBuffer(e) || !c.isBuffer(t)) throw new TypeError("Arguments must be Buffers");
                    if (e === t) return 0;
                    for(var _$n = e.length, i = t.length, r = 0, o = Math.min(_$n, i); r < o; ++r)if (e[r] !== t[r]) {
                        _$n = e[r], i = t[r];
                        break;
                    }
                    return _$n < i ? -1 : i < _$n ? 1 : 0;
                }, c.isEncoding = function(e) {
                    switch(String(e).toLowerCase()){
                        case "hex":
                        case "utf8":
                        case "utf-8":
                        case "ascii":
                        case "latin1":
                        case "binary":
                        case "base64":
                        case "ucs2":
                        case "ucs-2":
                        case "utf16le":
                        case "utf-16le":
                            return !0;
                        default:
                            return !1;
                    }
                }, c.concat = function(e, t) {
                    if (!o(e)) throw new TypeError('"list" argument must be an Array of Buffers');
                    if (0 === e.length) return c.alloc(0);
                    var _$n;
                    if (void 0 === t) for(t = 0, _$n = 0; _$n < e.length; ++_$n)t += e[_$n].length;
                    var i = c.allocUnsafe(t), r = 0;
                    for(_$n = 0; _$n < e.length; ++_$n){
                        var _$a = e[_$n];
                        if (!c.isBuffer(_$a)) throw new TypeError('"list" argument must be an Array of Buffers');
                        _$a.copy(i, r), r += _$a.length;
                    }
                    return i;
                }, c.byteLength = y, c.prototype._isBuffer = !0, c.prototype.swap16 = function() {
                    var _$e = this.length;
                    if (_$e % 2 != 0) throw new RangeError("Buffer size must be a multiple of 16-bits");
                    for(var _$t = 0; _$t < _$e; _$t += 2)k(this, _$t, _$t + 1);
                    return this;
                }, c.prototype.swap32 = function() {
                    var _$e = this.length;
                    if (_$e % 4 != 0) throw new RangeError("Buffer size must be a multiple of 32-bits");
                    for(var _$t = 0; _$t < _$e; _$t += 4)k(this, _$t, _$t + 3), k(this, _$t + 1, _$t + 2);
                    return this;
                }, c.prototype.swap64 = function() {
                    var _$e = this.length;
                    if (_$e % 8 != 0) throw new RangeError("Buffer size must be a multiple of 64-bits");
                    for(var _$t = 0; _$t < _$e; _$t += 8)k(this, _$t, _$t + 7), k(this, _$t + 1, _$t + 6), k(this, _$t + 2, _$t + 5), k(this, _$t + 3, _$t + 4);
                    return this;
                }, c.prototype.toString = function() {
                    var _$e = 0 | this.length;
                    return 0 === _$e ? "" : 0 === arguments.length ? N(this, 0, _$e) : _.apply(this, arguments);
                }, c.prototype.equals = function(e) {
                    if (!c.isBuffer(e)) throw new TypeError("Argument must be a Buffer");
                    return this === e || 0 === c.compare(this, e);
                }, c.prototype.inspect = function() {
                    var _$e = "", _$t = n.INSPECT_MAX_BYTES;
                    return this.length > 0 && (_$e = this.toString("hex", 0, _$t).match(/.{2}/g).join(" "), this.length > _$t && (_$e += " ... ")), "<Buffer " + _$e + ">";
                }, c.prototype.compare = function(e, t, n, i, r) {
                    if (!c.isBuffer(e)) throw new TypeError("Argument must be a Buffer");
                    if (void 0 === t && (t = 0), void 0 === n && (n = e ? e.length : 0), void 0 === i && (i = 0), void 0 === r && (r = this.length), t < 0 || n > e.length || i < 0 || r > this.length) throw new RangeError("out of range index");
                    if (i >= r && t >= n) return 0;
                    if (i >= r) return -1;
                    if (t >= n) return 1;
                    if (this === e) return 0;
                    for(var o = (r >>>= 0) - (i >>>= 0), _$a = (n >>>= 0) - (t >>>= 0), s = Math.min(o, _$a), u = this.slice(i, r), l = e.slice(t, n), f = 0; f < s; ++f)if (u[f] !== l[f]) {
                        o = u[f], _$a = l[f];
                        break;
                    }
                    return o < _$a ? -1 : _$a < o ? 1 : 0;
                }, c.prototype.includes = function(e, t, n) {
                    return -1 !== this.indexOf(e, t, n);
                }, c.prototype.indexOf = function(e, t, n) {
                    return b(this, e, t, n, !0);
                }, c.prototype.lastIndexOf = function(e, t, n) {
                    return b(this, e, t, n, !1);
                }, c.prototype.write = function(e, t, n, i) {
                    if (void 0 === t) i = "utf8", n = this.length, t = 0;
                    else if (void 0 === n && "string" == typeof t) i = t, n = this.length, t = 0;
                    else {
                        if (!isFinite(t)) throw new Error("Buffer.write(string, encoding, offset[, length]) is no longer supported");
                        t |= 0, isFinite(n) ? (n |= 0, void 0 === i && (i = "utf8")) : (i = n, n = void 0);
                    }
                    var r = this.length - t;
                    if ((void 0 === n || n > r) && (n = r), e.length > 0 && (n < 0 || t < 0) || t > this.length) throw new RangeError("Attempt to write outside buffer bounds");
                    i || (i = "utf8");
                    for(var o = !1;;)switch(i){
                        case "hex":
                            return w(this, e, t, n);
                        case "utf8":
                        case "utf-8":
                            return A(this, e, t, n);
                        case "ascii":
                            return E(this, e, t, n);
                        case "latin1":
                        case "binary":
                            return I(this, e, t, n);
                        case "base64":
                            return T(this, e, t, n);
                        case "ucs2":
                        case "ucs-2":
                        case "utf16le":
                        case "utf-16le":
                            return P(this, e, t, n);
                        default:
                            if (o) throw new TypeError("Unknown encoding: " + i);
                            i = ("" + i).toLowerCase(), o = !0;
                    }
                }, c.prototype.toJSON = function() {
                    return {
                        type: "Buffer",
                        data: Array.prototype.slice.call(this._arr || this, 0)
                    };
                };
                var R = 4096;
                function C(e) {
                    var _$t = e.length;
                    if (_$t <= R) return String.fromCharCode.apply(String, e);
                    for(var _$n = "", i = 0; i < _$t;)_$n += String.fromCharCode.apply(String, e.slice(i, i += R));
                    return _$n;
                }
                function D(e, t, n) {
                    var i = "";
                    n = Math.min(e.length, n);
                    for(var r = t; r < n; ++r)i += String.fromCharCode(127 & e[r]);
                    return i;
                }
                function x(e, t, n) {
                    var i = "";
                    n = Math.min(e.length, n);
                    for(var r = t; r < n; ++r)i += String.fromCharCode(e[r]);
                    return i;
                }
                function M(e, t, n) {
                    var i, r = e.length;
                    (!t || t < 0) && (t = 0), (!n || n < 0 || n > r) && (n = r);
                    for(var o = "", _$a = t; _$a < n; ++_$a)o += (i = e[_$a]) < 16 ? "0" + i.toString(16) : i.toString(16);
                    return o;
                }
                function L(e, t, n) {
                    for(var i = e.slice(t, n), r = "", o = 0; o < i.length; o += 2)r += String.fromCharCode(i[o] + 256 * i[o + 1]);
                    return r;
                }
                function U(e, t, n) {
                    if (e % 1 != 0 || e < 0) throw new RangeError("offset is not uint");
                    if (e + t > n) throw new RangeError("Trying to access beyond buffer length");
                }
                function q(e, t, n, i, r, o) {
                    if (!c.isBuffer(e)) throw new TypeError('"buffer" argument must be a Buffer instance');
                    if (t > r || t < o) throw new RangeError('"value" argument is out of bounds');
                    if (n + i > e.length) throw new RangeError("Index out of range");
                }
                function F(e, t, n, i) {
                    t < 0 && (t = 65535 + t + 1);
                    for(var r = 0, o = Math.min(e.length - n, 2); r < o; ++r)e[n + r] = (t & 255 << 8 * (i ? r : 1 - r)) >>> 8 * (i ? r : 1 - r);
                }
                function j(e, t, n, i) {
                    t < 0 && (t = 4294967295 + t + 1);
                    for(var r = 0, o = Math.min(e.length - n, 4); r < o; ++r)e[n + r] = t >>> 8 * (i ? r : 3 - r) & 255;
                }
                function $(e, t, n, i) {
                    if (n + i > e.length) throw new RangeError("Index out of range");
                    if (n < 0) throw new RangeError("Index out of range");
                }
                function G(e, t, n, i, o) {
                    return o || $(e, 0, n, 4), r.write(e, t, n, i, 23, 4), n + 4;
                }
                function B(e, t, n, i, o) {
                    return o || $(e, 0, n, 8), r.write(e, t, n, i, 52, 8), n + 8;
                }
                c.prototype.slice = function(e, t) {
                    var _$n, i = this.length;
                    if ((e = ~~e) < 0 ? (e += i) < 0 && (e = 0) : e > i && (e = i), (t = void 0 === t ? i : ~~t) < 0 ? (t += i) < 0 && (t = 0) : t > i && (t = i), t < e && (t = e), c.TYPED_ARRAY_SUPPORT) (_$n = this.subarray(e, t)).__proto__ = c.prototype;
                    else {
                        var r = t - e;
                        _$n = new c(r, void 0);
                        for(var o = 0; o < r; ++o)_$n[o] = this[o + e];
                    }
                    return _$n;
                }, c.prototype.readUIntLE = function(e, t, n) {
                    e |= 0, t |= 0, n || U(e, t, this.length);
                    for(var i = this[e], r = 1, o = 0; ++o < t && (r *= 256);)i += this[e + o] * r;
                    return i;
                }, c.prototype.readUIntBE = function(e, t, n) {
                    e |= 0, t |= 0, n || U(e, t, this.length);
                    for(var i = this[e + --t], r = 1; t > 0 && (r *= 256);)i += this[e + --t] * r;
                    return i;
                }, c.prototype.readUInt8 = function(e, t) {
                    return t || U(e, 1, this.length), this[e];
                }, c.prototype.readUInt16LE = function(e, t) {
                    return t || U(e, 2, this.length), this[e] | this[e + 1] << 8;
                }, c.prototype.readUInt16BE = function(e, t) {
                    return t || U(e, 2, this.length), this[e] << 8 | this[e + 1];
                }, c.prototype.readUInt32LE = function(e, t) {
                    return t || U(e, 4, this.length), (this[e] | this[e + 1] << 8 | this[e + 2] << 16) + 16777216 * this[e + 3];
                }, c.prototype.readUInt32BE = function(e, t) {
                    return t || U(e, 4, this.length), 16777216 * this[e] + (this[e + 1] << 16 | this[e + 2] << 8 | this[e + 3]);
                }, c.prototype.readIntLE = function(e, t, n) {
                    e |= 0, t |= 0, n || U(e, t, this.length);
                    for(var i = this[e], r = 1, o = 0; ++o < t && (r *= 256);)i += this[e + o] * r;
                    return i >= (r *= 128) && (i -= Math.pow(2, 8 * t)), i;
                }, c.prototype.readIntBE = function(e, t, n) {
                    e |= 0, t |= 0, n || U(e, t, this.length);
                    for(var i = t, r = 1, o = this[e + --i]; i > 0 && (r *= 256);)o += this[e + --i] * r;
                    return o >= (r *= 128) && (o -= Math.pow(2, 8 * t)), o;
                }, c.prototype.readInt8 = function(e, t) {
                    return t || U(e, 1, this.length), 128 & this[e] ? -1 * (255 - this[e] + 1) : this[e];
                }, c.prototype.readInt16LE = function(e, t) {
                    t || U(e, 2, this.length);
                    var _$n = this[e] | this[e + 1] << 8;
                    return 32768 & _$n ? 4294901760 | _$n : _$n;
                }, c.prototype.readInt16BE = function(e, t) {
                    t || U(e, 2, this.length);
                    var _$n = this[e + 1] | this[e] << 8;
                    return 32768 & _$n ? 4294901760 | _$n : _$n;
                }, c.prototype.readInt32LE = function(e, t) {
                    return t || U(e, 4, this.length), this[e] | this[e + 1] << 8 | this[e + 2] << 16 | this[e + 3] << 24;
                }, c.prototype.readInt32BE = function(e, t) {
                    return t || U(e, 4, this.length), this[e] << 24 | this[e + 1] << 16 | this[e + 2] << 8 | this[e + 3];
                }, c.prototype.readFloatLE = function(e, t) {
                    return t || U(e, 4, this.length), r.read(this, e, !0, 23, 4);
                }, c.prototype.readFloatBE = function(e, t) {
                    return t || U(e, 4, this.length), r.read(this, e, !1, 23, 4);
                }, c.prototype.readDoubleLE = function(e, t) {
                    return t || U(e, 8, this.length), r.read(this, e, !0, 52, 8);
                }, c.prototype.readDoubleBE = function(e, t) {
                    return t || U(e, 8, this.length), r.read(this, e, !1, 52, 8);
                }, c.prototype.writeUIntLE = function(e, t, n, i) {
                    e = +e, t |= 0, n |= 0, i || q(this, e, t, n, Math.pow(2, 8 * n) - 1, 0);
                    var r = 1, o = 0;
                    for(this[t] = 255 & e; ++o < n && (r *= 256);)this[t + o] = e / r & 255;
                    return t + n;
                }, c.prototype.writeUIntBE = function(e, t, n, i) {
                    e = +e, t |= 0, n |= 0, i || q(this, e, t, n, Math.pow(2, 8 * n) - 1, 0);
                    var r = n - 1, o = 1;
                    for(this[t + r] = 255 & e; --r >= 0 && (o *= 256);)this[t + r] = e / o & 255;
                    return t + n;
                }, c.prototype.writeUInt8 = function(e, t, n) {
                    return e = +e, t |= 0, n || q(this, e, t, 1, 255, 0), c.TYPED_ARRAY_SUPPORT || (e = Math.floor(e)), this[t] = 255 & e, t + 1;
                }, c.prototype.writeUInt16LE = function(e, t, n) {
                    return e = +e, t |= 0, n || q(this, e, t, 2, 65535, 0), c.TYPED_ARRAY_SUPPORT ? (this[t] = 255 & e, this[t + 1] = e >>> 8) : F(this, e, t, !0), t + 2;
                }, c.prototype.writeUInt16BE = function(e, t, n) {
                    return e = +e, t |= 0, n || q(this, e, t, 2, 65535, 0), c.TYPED_ARRAY_SUPPORT ? (this[t] = e >>> 8, this[t + 1] = 255 & e) : F(this, e, t, !1), t + 2;
                }, c.prototype.writeUInt32LE = function(e, t, n) {
                    return e = +e, t |= 0, n || q(this, e, t, 4, 4294967295, 0), c.TYPED_ARRAY_SUPPORT ? (this[t + 3] = e >>> 24, this[t + 2] = e >>> 16, this[t + 1] = e >>> 8, this[t] = 255 & e) : j(this, e, t, !0), t + 4;
                }, c.prototype.writeUInt32BE = function(e, t, n) {
                    return e = +e, t |= 0, n || q(this, e, t, 4, 4294967295, 0), c.TYPED_ARRAY_SUPPORT ? (this[t] = e >>> 24, this[t + 1] = e >>> 16, this[t + 2] = e >>> 8, this[t + 3] = 255 & e) : j(this, e, t, !1), t + 4;
                }, c.prototype.writeIntLE = function(e, t, n, i) {
                    if (e = +e, t |= 0, !i) {
                        var r = Math.pow(2, 8 * n - 1);
                        q(this, e, t, n, r - 1, -r);
                    }
                    var o = 0, _$a = 1, s = 0;
                    for(this[t] = 255 & e; ++o < n && (_$a *= 256);)e < 0 && 0 === s && 0 !== this[t + o - 1] && (s = 1), this[t + o] = (e / _$a >> 0) - s & 255;
                    return t + n;
                }, c.prototype.writeIntBE = function(e, t, n, i) {
                    if (e = +e, t |= 0, !i) {
                        var r = Math.pow(2, 8 * n - 1);
                        q(this, e, t, n, r - 1, -r);
                    }
                    var o = n - 1, _$a = 1, s = 0;
                    for(this[t + o] = 255 & e; --o >= 0 && (_$a *= 256);)e < 0 && 0 === s && 0 !== this[t + o + 1] && (s = 1), this[t + o] = (e / _$a >> 0) - s & 255;
                    return t + n;
                }, c.prototype.writeInt8 = function(e, t, n) {
                    return e = +e, t |= 0, n || q(this, e, t, 1, 127, -128), c.TYPED_ARRAY_SUPPORT || (e = Math.floor(e)), e < 0 && (e = 255 + e + 1), this[t] = 255 & e, t + 1;
                }, c.prototype.writeInt16LE = function(e, t, n) {
                    return e = +e, t |= 0, n || q(this, e, t, 2, 32767, -32768), c.TYPED_ARRAY_SUPPORT ? (this[t] = 255 & e, this[t + 1] = e >>> 8) : F(this, e, t, !0), t + 2;
                }, c.prototype.writeInt16BE = function(e, t, n) {
                    return e = +e, t |= 0, n || q(this, e, t, 2, 32767, -32768), c.TYPED_ARRAY_SUPPORT ? (this[t] = e >>> 8, this[t + 1] = 255 & e) : F(this, e, t, !1), t + 2;
                }, c.prototype.writeInt32LE = function(e, t, n) {
                    return e = +e, t |= 0, n || q(this, e, t, 4, 2147483647, -2147483648), c.TYPED_ARRAY_SUPPORT ? (this[t] = 255 & e, this[t + 1] = e >>> 8, this[t + 2] = e >>> 16, this[t + 3] = e >>> 24) : j(this, e, t, !0), t + 4;
                }, c.prototype.writeInt32BE = function(e, t, n) {
                    return e = +e, t |= 0, n || q(this, e, t, 4, 2147483647, -2147483648), e < 0 && (e = 4294967295 + e + 1), c.TYPED_ARRAY_SUPPORT ? (this[t] = e >>> 24, this[t + 1] = e >>> 16, this[t + 2] = e >>> 8, this[t + 3] = 255 & e) : j(this, e, t, !1), t + 4;
                }, c.prototype.writeFloatLE = function(e, t, n) {
                    return G(this, e, t, !0, n);
                }, c.prototype.writeFloatBE = function(e, t, n) {
                    return G(this, e, t, !1, n);
                }, c.prototype.writeDoubleLE = function(e, t, n) {
                    return B(this, e, t, !0, n);
                }, c.prototype.writeDoubleBE = function(e, t, n) {
                    return B(this, e, t, !1, n);
                }, c.prototype.copy = function(e, t, n, i) {
                    if (n || (n = 0), i || 0 === i || (i = this.length), t >= e.length && (t = e.length), t || (t = 0), i > 0 && i < n && (i = n), i === n) return 0;
                    if (0 === e.length || 0 === this.length) return 0;
                    if (t < 0) throw new RangeError("targetStart out of bounds");
                    if (n < 0 || n >= this.length) throw new RangeError("sourceStart out of bounds");
                    if (i < 0) throw new RangeError("sourceEnd out of bounds");
                    i > this.length && (i = this.length), e.length - t < i - n && (i = e.length - t + n);
                    var r, o = i - n;
                    if (this === e && n < t && t < i) for(r = o - 1; r >= 0; --r)e[r + t] = this[r + n];
                    else if (o < 1e3 || !c.TYPED_ARRAY_SUPPORT) for(r = 0; r < o; ++r)e[r + t] = this[r + n];
                    else Uint8Array.prototype.set.call(e, this.subarray(n, n + o), t);
                    return o;
                }, c.prototype.fill = function(e, t, n, i) {
                    if ("string" == typeof e) {
                        if ("string" == typeof t ? (i = t, t = 0, n = this.length) : "string" == typeof n && (i = n, n = this.length), 1 === e.length) {
                            var r = e.charCodeAt(0);
                            r < 256 && (e = r);
                        }
                        if (void 0 !== i && "string" != typeof i) throw new TypeError("encoding must be a string");
                        if ("string" == typeof i && !c.isEncoding(i)) throw new TypeError("Unknown encoding: " + i);
                    } else "number" == typeof e && (e &= 255);
                    if (t < 0 || this.length < t || this.length < n) throw new RangeError("Out of range index");
                    if (n <= t) return this;
                    var o;
                    if (t >>>= 0, n = void 0 === n ? this.length : n >>> 0, e || (e = 0), "number" == typeof e) for(o = t; o < n; ++o)this[o] = e;
                    else {
                        var _$a = c.isBuffer(e) ? e : H(new c(e, i).toString()), s = _$a.length;
                        for(o = 0; o < n - t; ++o)this[o + t] = _$a[o % s];
                    }
                    return this;
                };
                var J = /[^+\/0-9A-Za-z-_]/g;
                function V(e) {
                    if ((e = W(e).replace(J, "")).length < 2) return "";
                    for(; e.length % 4 != 0;)e += "=";
                    return e;
                }
                function W(e) {
                    return e.trim ? e.trim() : e.replace(/^\s+|\s+$/g, "");
                }
                function H(e, t) {
                    var _$n;
                    t = t || 1 / 0;
                    for(var i = e.length, r = null, o = [], _$a = 0; _$a < i; ++_$a){
                        if ((_$n = e.charCodeAt(_$a)) > 55295 && _$n < 57344) {
                            if (!r) {
                                if (_$n > 56319) {
                                    (t -= 3) > -1 && o.push(239, 191, 189);
                                    continue;
                                }
                                if (_$a + 1 === i) {
                                    (t -= 3) > -1 && o.push(239, 191, 189);
                                    continue;
                                }
                                r = _$n;
                                continue;
                            }
                            if (_$n < 56320) {
                                (t -= 3) > -1 && o.push(239, 191, 189), r = _$n;
                                continue;
                            }
                            _$n = 65536 + (r - 55296 << 10 | _$n - 56320);
                        } else r && (t -= 3) > -1 && o.push(239, 191, 189);
                        if (r = null, _$n < 128) {
                            if ((t -= 1) < 0) break;
                            o.push(_$n);
                        } else if (_$n < 2048) {
                            if ((t -= 2) < 0) break;
                            o.push(_$n >> 6 | 192, 63 & _$n | 128);
                        } else if (_$n < 65536) {
                            if ((t -= 3) < 0) break;
                            o.push(_$n >> 12 | 224, _$n >> 6 & 63 | 128, 63 & _$n | 128);
                        } else {
                            if (!(_$n < 1114112)) throw new Error("Invalid code point");
                            if ((t -= 4) < 0) break;
                            o.push(_$n >> 18 | 240, _$n >> 12 & 63 | 128, _$n >> 6 & 63 | 128, 63 & _$n | 128);
                        }
                    }
                    return o;
                }
                function Y(e) {
                    for(var _$t = [], _$n = 0; _$n < e.length; ++_$n)_$t.push(255 & e.charCodeAt(_$n));
                    return _$t;
                }
                function z(e, t) {
                    for(var _$n, i, r, o = [], _$a = 0; _$a < e.length && !((t -= 2) < 0); ++_$a)i = (_$n = e.charCodeAt(_$a)) >> 8, r = _$n % 256, o.push(r), o.push(i);
                    return o;
                }
                function Q(e) {
                    return i.toByteArray(V(e));
                }
                function K(e, t, n, i) {
                    for(var r = 0; r < i && !(r + n >= t.length || r >= e.length); ++r)t[r + n] = e[r];
                    return r;
                }
            }).call(this, "undefined" != typeof global ? global : "undefined" != typeof self ? self : "undefined" != typeof window ? window : {});
        },
        {
            "base64-js": 1,
            ieee754: 4,
            isarray: 3
        }
    ],
    3: [
        function(e, t) {
            var n = {}.toString;
            t.exports = Array.isArray || function(e) {
                return "[object Array]" == n.call(e);
            };
        },
        {}
    ],
    4: [
        function(e, t, n) {
            n.read = function(e, t, n, i, r) {
                var o, a, s = 8 * r - i - 1, c = (1 << s) - 1, u = c >> 1, l = -7, f = n ? r - 1 : 0, h = n ? -1 : 1, p = e[t + f];
                for(f += h, o = p & (1 << -l) - 1, p >>= -l, l += s; l > 0; o = 256 * o + e[t + f], f += h, l -= 8);
                for(a = o & (1 << -l) - 1, o >>= -l, l += i; l > 0; a = 256 * a + e[t + f], f += h, l -= 8);
                if (0 === o) o = 1 - u;
                else {
                    if (o === c) return a ? NaN : 1 / 0 * (p ? -1 : 1);
                    a += Math.pow(2, i), o -= u;
                }
                return (p ? -1 : 1) * a * Math.pow(2, o - i);
            }, n.write = function(e, t, n, i, r, o) {
                var a, s, c, u = 8 * o - r - 1, l = (1 << u) - 1, f = l >> 1, h = 23 === r ? Math.pow(2, -24) - Math.pow(2, -77) : 0, p = i ? 0 : o - 1, d = i ? 1 : -1, v = t < 0 || 0 === t && 1 / t < 0 ? 1 : 0;
                for(t = Math.abs(t), isNaN(t) || t === 1 / 0 ? (s = isNaN(t) ? 1 : 0, a = l) : (a = Math.floor(Math.log(t) / Math.LN2), t * (c = Math.pow(2, -a)) < 1 && (a--, c *= 2), (t += a + f >= 1 ? h / c : h * Math.pow(2, 1 - f)) * c >= 2 && (a++, c /= 2), a + f >= l ? (s = 0, a = l) : a + f >= 1 ? (s = (t * c - 1) * Math.pow(2, r), a += f) : (s = t * Math.pow(2, f - 1) * Math.pow(2, r), a = 0)); r >= 8; e[n + p] = 255 & s, p += d, s /= 256, r -= 8);
                for(a = a << r | s, u += r; u > 0; e[n + p] = 255 & a, p += d, a /= 256, u -= 8);
                e[n + p - d] |= 128 * v;
            };
        },
        {}
    ],
    FistShowAndLoadBundle: [
        function(e, t, n) {
            "use strict";
            cc._RF.push(t, "50ab8Jer4VA07TTYfusJZz/", "FistShowAndLoadBundle");
            var i, r = this && this.__extends || (i = function(e, t) {
                return (i = Object.setPrototypeOf || _instanceof._({
                    __proto__: []
                }, Array) && function(e, t) {
                    e.__proto__ = t;
                } || function(e, t) {
                    for(var _$n in t)Object.prototype.hasOwnProperty.call(t, _$n) && (e[_$n] = t[_$n]);
                })(e, t);
            }, function(e, t) {
                function n() {
                    this.constructor = e;
                }
                i(e, t), e.prototype = null === t ? Object.create(t) : (n.prototype = t.prototype, new n);
            }), o = this && this.__decorate || function(e, t, n, i) {
                var r, o = arguments.length, a = o < 3 ? t : null === i ? i = Object.getOwnPropertyDescriptor(t, n) : i;
                if ("object" == (typeof Reflect === "undefined" ? "undefined" : _type_of._(Reflect)) && "function" == typeof Reflect.decorate) a = Reflect.decorate(e, t, n, i);
                else for(var s = e.length - 1; s >= 0; s--)(r = e[s]) && (a = (o < 3 ? r(a) : o > 3 ? r(t, n, a) : r(t, n)) || a);
                return o > 3 && a && Object.defineProperty(t, n, a), a;
            };
            Object.defineProperty(n, "__esModule", {
                value: !0
            });
            var a = e("../GameVersionMng"), s = cc._decorator, c = s.ccclass, u = s.property, l = function(e) {
                function t() {
                    var _$t = null !== e && e.apply(this, arguments) || this;
                    return _$t.gameVerJson = null, _$t.ProgressBar = null, _$t.Sprite = null, _$t._requiredBundles = [
                        "RemoteResource",
                        "Scripts",
                        "Scence"
                    ], _$t._warmBundles = [
                        "ui"
                    ], _$t._bundleProgress = {}, _$t._requiredDone = 0, _$t._perfStart = 0, _$t;
                }
                return r(t, e), t.prototype.start = function() {
                    var _$e = this;
                    this._perfStart = Date.now(), this._reportPerf("firstScene_start", 0), a.default.Instance.loadconfig(function() {
                        _$e.toStart();
                    }, this.gameVerJson.json);
                }, t.prototype.toStart = function() {
                    for(var _$e, _$t = this, _$n = this._requiredBundles.concat(this._warmBundles), i = function i(i) {
                        var r = _$n[i];
                        _$e = a.default.Instance.bundleMd5.get(r), cc.assetManager.loadBundle(r, {
                            version: _$e || ""
                        }, function(e) {
                            if (e) cc.error(e);
                            else if (console.log(_$t._requiredBundles), -1 !== _$t._requiredBundles.indexOf(r) && (_$t._requiredDone++, _$t._requiredDone === _$t._requiredBundles.length)) {
                                var _$n = Date.now() - _$t._perfStart;
                                _$t._reportPerf("firstScene_bundle_done", _$n), cc.director.loadScene("GameLaunch");
                            }
                        });
                    }, r = 0; r < _$n.length; r++)i(r);
                }, t.prototype._refreshProgressBar = function() {
                    if (this.ProgressBar) {
                        for(var _$e = 0, _$t = 0, _$n = this._requiredBundles.concat(this._warmBundles), i = 0; i < _$n.length; i++){
                            var r = this._bundleProgress[_$n[i]];
                            r && (_$e += r.loaded, _$t += r.total);
                        }
                        _$t > 0 && (this.ProgressBar.progress = Math.min(1, _$e / _$t));
                    }
                }, t.prototype._reportPerf = function(e, t) {
                    var _$n;
                    console.log("[StartupPerf] " + e + " " + t + "ms");
                    var i = globalThis.wx;
                    i && "function" == typeof i.reportPerformance && i.reportPerformance(null !== (_$n = ({
                        firstScene_start: 2001,
                        firstScene_bundle_done: 2002
                    })[e]) && void 0 !== _$n ? _$n : 2099, t);
                }, t.prototype.update = function() {}, o([
                    u(cc.JsonAsset)
                ], t.prototype, "gameVerJson", void 0), o([
                    u(cc.ProgressBar)
                ], t.prototype, "ProgressBar", void 0), o([
                    u({
                        type: cc.Sprite,
                        displayName: "\u52a0\u8f7d\u56fe\u7247"
                    })
                ], t.prototype, "Sprite", void 0), o([
                    c
                ], t);
            }(cc.Component);
            n.default = l, cc._RF.pop();
        },
        {
            "../GameVersionMng": "GameVersionMng"
        }
    ],
    GameVersionMng: [
        function(e, t, n) {
            "use strict";
            cc._RF.push(t, "b9fbb0DvcJGbqyz4jCH9Pya", "GameVersionMng"), Object.defineProperty(n, "__esModule", {
                value: !0
            });
            var i = function() {
                function e() {
                    this.bundleMd5 = new Map, this._version = null;
                }
                return Object.defineProperty(e, "Instance", {
                    get: function get() {
                        return this._instance || (this._instance = new e), this._instance;
                    },
                    enumerable: !1,
                    configurable: !0
                }), e.prototype.loadconfig = function(t, n) {
                    var i = "";
                    cc.sys.isNative || cc.sys.isBrowser || (this.gameVersion = n, i = cc.assetManager.downloader.remoteServerAddress + "/remote/" + this.gameVersion.configname + this.version + ".json", console.log("RemoteResourceUrl=", i)), "" != i ? cc.assetManager.loadRemote(i, {
                        cacheEnabled: !1
                    }, function(n, i) {
                        if (n) console.log(n);
                        else {
                            console.log(i.json);
                            var r = i.json;
                            for(var o in r)e.Instance.bundleMd5.set(o, r[o]);
                            t && t();
                        }
                    }) : t && t();
                }, Object.defineProperty(e.prototype, "version", {
                    get: function get() {
                        return this._version || (this._version = this.gameVersion.version[this.platformName].replace(/\./g, "")), this._version;
                    },
                    enumerable: !1,
                    configurable: !0
                }), Object.defineProperty(e.prototype, "platformName", {
                    get: function get() {
                        var _$e = "";
                        return cc.sys.platform == cc.sys.WECHAT_GAME ? _$e = "wechatgame" : cc.sys.platform == cc.sys.BYTEDANCE_GAME && (_$e = "bytedance"), _$e;
                    },
                    enumerable: !1,
                    configurable: !0
                }), e._instance = null, e;
            }();
            n.default = i, cc._RF.pop();
        },
        {}
    ],
    "gravityengine.mg.cocoscreator.min": [
        function(e, t, n) {
            (function(e, i) {
                "use strict";
                cc._RF.push(t, "9f9cf6vB2lM1oXzeaoi0v12", "gravityengine.mg.cocoscreator.min"), function(e, i) {
                    "object" == (typeof n === "undefined" ? "undefined" : _type_of._(n)) && void 0 !== t ? t.exports = i() : "function" == typeof define && define.amd ? define(i) : (e = e || self).gravityengine = i();
                }(void 0, function() {
                    function t(e, t) {
                        var n, _$i = Object.keys(e);
                        return Object.getOwnPropertySymbols && (n = Object.getOwnPropertySymbols(e), t && (n = n.filter(function(t) {
                            return Object.getOwnPropertyDescriptor(e, t).enumerable;
                        })), _$i.push.apply(_$i, n)), _$i;
                    }
                    function n(e) {
                        for(var n = 1; n < arguments.length; n++){
                            var _$i = null != arguments[n] ? arguments[n] : {};
                            n % 2 ? t(Object(_$i), !0).forEach(function(t) {
                                f(e, t, _$i[t]);
                            }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(_$i)) : t(Object(_$i)).forEach(function(t) {
                                Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(_$i, t));
                            });
                        }
                        return e;
                    }
                    function r() {
                        r = function r() {
                            return _$e;
                        };
                        var _$e = {}, _$t = Object.prototype, n = _$t.hasOwnProperty, _$i = Object.defineProperty || function(e, t, n) {
                            e[t] = n.value;
                        }, _$o = (v = "function" == typeof Symbol ? Symbol : {}).iterator || "@@iterator", a = v.asyncIterator || "@@asyncIterator", s = v.toStringTag || "@@toStringTag";
                        function c(e, t, n) {
                            return Object.defineProperty(e, t, {
                                value: n,
                                enumerable: !0,
                                configurable: !0,
                                writable: !0
                            }), e[t];
                        }
                        try {
                            c({}, "");
                        } catch (t) {
                            c = function c(e, t, n) {
                                return e[t] = n;
                            };
                        }
                        function u(e, t, n, r) {
                            var _$o, a, s, _$c;
                            return t = t && _instanceof._(t.prototype, h) ? t : h, t = Object.create(t.prototype), r = new S(r || []), _$i(t, "_invoke", {
                                value: (_$o = e, a = n, s = r, _$c = "suspendedStart", function(e, t) {
                                    if ("executing" === _$c) throw new Error("Generator is already running");
                                    if ("completed" === _$c) {
                                        if ("throw" === e) throw t;
                                        return {
                                            value: void 0,
                                            done: !0
                                        };
                                    }
                                    for(s.method = e, s.arg = t;;){
                                        var _$n = s.delegate;
                                        if (_$n && (_$n = function e(t, n) {
                                            var _$i = n.method, _$r = t.iterator[_$i];
                                            return void 0 === _$r ? (n.delegate = null, "throw" === _$i && t.iterator.return && (n.method = "return", n.arg = void 0, e(t, n), "throw" === n.method) || "return" !== _$i && (n.method = "throw", n.arg = new TypeError("The iterator does not provide a '" + _$i + "' method")), f) : "throw" === (_$i = l(_$r, t.iterator, n.arg)).type ? (n.method = "throw", n.arg = _$i.arg, n.delegate = null, f) : (_$r = _$i.arg) ? _$r.done ? (n[t.resultName] = _$r.value, n.next = t.nextLoc, "return" !== n.method && (n.method = "next", n.arg = void 0), n.delegate = null, f) : _$r : (n.method = "throw", n.arg = new TypeError("iterator result is not an object"), n.delegate = null, f);
                                        }(_$n, s))) {
                                            if (_$n === f) continue;
                                            return _$n;
                                        }
                                        if ("next" === s.method) s.sent = s._sent = s.arg;
                                        else if ("throw" === s.method) {
                                            if ("suspendedStart" === _$c) throw _$c = "completed", s.arg;
                                            s.dispatchException(s.arg);
                                        } else "return" === s.method && s.abrupt("return", s.arg);
                                        if (_$c = "executing", "normal" === (_$n = l(_$o, a, s)).type) {
                                            if (_$c = s.done ? "completed" : "suspendedYield", _$n.arg === f) continue;
                                            return {
                                                value: _$n.arg,
                                                done: s.done
                                            };
                                        }
                                        "throw" === _$n.type && (_$c = "completed", s.method = "throw", s.arg = _$n.arg);
                                    }
                                })
                            }), t;
                        }
                        function l(e, t, n) {
                            try {
                                return {
                                    type: "normal",
                                    arg: e.call(t, n)
                                };
                            } catch (e) {
                                return {
                                    type: "throw",
                                    arg: e
                                };
                            }
                        }
                        _$e.wrap = u;
                        var f = {};
                        function h() {}
                        function p() {}
                        function d() {}
                        var v, g, m = (c(v = {}, _$o, function() {
                            return this;
                        }), (g = (g = Object.getPrototypeOf) && g(g(w([])))) && g !== _$t && n.call(g, _$o) && (v = g), d.prototype = h.prototype = Object.create(v));
                        function y(e) {
                            [
                                "next",
                                "throw",
                                "return"
                            ].forEach(function(t) {
                                c(e, t, function(e) {
                                    return this._invoke(t, e);
                                });
                            });
                        }
                        function _(e, t) {
                            var _$r;
                            _$i(this, "_invoke", {
                                value: function value(i, o) {
                                    function a() {
                                        return new t(function(r, a) {
                                            !function i(r, o, a, s) {
                                                var _$c;
                                                if ("throw" !== (r = l(e[r], e, o)).type) return (o = (_$c = r.arg).value) && "object" == (typeof o === "undefined" ? "undefined" : _type_of._(o)) && n.call(o, "__await") ? t.resolve(o.__await).then(function(e) {
                                                    i("next", e, a, s);
                                                }, function(e) {
                                                    i("throw", e, a, s);
                                                }) : t.resolve(o).then(function(e) {
                                                    _$c.value = e, a(_$c);
                                                }, function(e) {
                                                    return i("throw", e, a, s);
                                                });
                                                s(r.arg);
                                            }(i, o, r, a);
                                        });
                                    }
                                    return _$r = _$r ? _$r.then(a, a) : a();
                                }
                            });
                        }
                        function k(e) {
                            var _$t = {
                                tryLoc: e[0]
                            };
                            1 in e && (_$t.catchLoc = e[1]), 2 in e && (_$t.finallyLoc = e[2], _$t.afterLoc = e[3]), this.tryEntries.push(_$t);
                        }
                        function b(e) {
                            var _$t = e.completion || {};
                            _$t.type = "normal", delete _$t.arg, e.completion = _$t;
                        }
                        function S(e) {
                            this.tryEntries = [
                                {
                                    tryLoc: "root"
                                }
                            ], e.forEach(k, this), this.reset(!0);
                        }
                        function w(e) {
                            if (e) {
                                var _$t, _$i = e[_$o];
                                if (_$i) return _$i.call(e);
                                if ("function" == typeof e.next) return e;
                                if (!isNaN(e.length)) return _$t = -1, (_$i = function i() {
                                    for(; ++_$t < e.length;)if (n.call(e, _$t)) return i.value = e[_$t], i.done = !1, i;
                                    return i.value = void 0, i.done = !0, i;
                                }).next = _$i;
                            }
                            return {
                                next: A
                            };
                        }
                        function A() {
                            return {
                                value: void 0,
                                done: !0
                            };
                        }
                        return _$i(m, "constructor", {
                            value: p.prototype = d,
                            configurable: !0
                        }), _$i(d, "constructor", {
                            value: p,
                            configurable: !0
                        }), p.displayName = c(d, s, "GeneratorFunction"), _$e.isGeneratorFunction = function(e) {
                            return !!(e = "function" == typeof e && e.constructor) && (e === p || "GeneratorFunction" === (e.displayName || e.name));
                        }, _$e.mark = function(e) {
                            return Object.setPrototypeOf ? Object.setPrototypeOf(e, d) : (e.__proto__ = d, c(e, s, "GeneratorFunction")), e.prototype = Object.create(m), e;
                        }, _$e.awrap = function(e) {
                            return {
                                __await: e
                            };
                        }, y(_.prototype), c(_.prototype, a, function() {
                            return this;
                        }), _$e.AsyncIterator = _, _$e.async = function(t, n, i, r, o) {
                            void 0 === o && (o = Promise);
                            var a = new _(u(t, n, i, r), o);
                            return _$e.isGeneratorFunction(n) ? a : a.next().then(function(e) {
                                return e.done ? e.value : a.next();
                            });
                        }, y(m), c(m, s, "Generator"), c(m, _$o, function() {
                            return this;
                        }), c(m, "toString", function() {
                            return "[object Generator]";
                        }), _$e.keys = function(e) {
                            var _$t, n = Object(e), _$i = [];
                            for(_$t in n)_$i.push(_$t);
                            return _$i.reverse(), function e() {
                                for(; _$i.length;){
                                    var _$t = _$i.pop();
                                    if (_$t in n) return e.value = _$t, e.done = !1, e;
                                }
                                return e.done = !0, e;
                            };
                        }, _$e.values = w, S.prototype = {
                            constructor: S,
                            reset: function reset(e) {
                                if (this.prev = 0, this.next = 0, this.sent = this._sent = void 0, this.done = !1, this.delegate = null, this.method = "next", this.arg = void 0, this.tryEntries.forEach(b), !e) for(var _$t in this)"t" === _$t.charAt(0) && n.call(this, _$t) && !isNaN(+_$t.slice(1)) && (this[_$t] = void 0);
                            },
                            stop: function stop() {
                                this.done = !0;
                                var _$e = this.tryEntries[0].completion;
                                if ("throw" === _$e.type) throw _$e.arg;
                                return this.rval;
                            },
                            dispatchException: function dispatchException(e) {
                                if (this.done) throw e;
                                var _$t = this;
                                function i(n, i) {
                                    return a.type = "throw", a.arg = e, _$t.next = n, i && (_$t.method = "next", _$t.arg = void 0), !!i;
                                }
                                for(var _$r = this.tryEntries.length - 1; 0 <= _$r; --_$r){
                                    var _$o = this.tryEntries[_$r], a = _$o.completion;
                                    if ("root" === _$o.tryLoc) return i("end");
                                    if (_$o.tryLoc <= this.prev) {
                                        var s = n.call(_$o, "catchLoc"), _$c = n.call(_$o, "finallyLoc");
                                        if (s && _$c) {
                                            if (this.prev < _$o.catchLoc) return i(_$o.catchLoc, !0);
                                            if (this.prev < _$o.finallyLoc) return i(_$o.finallyLoc);
                                        } else if (s) {
                                            if (this.prev < _$o.catchLoc) return i(_$o.catchLoc, !0);
                                        } else {
                                            if (!_$c) throw new Error("try statement without catch or finally");
                                            if (this.prev < _$o.finallyLoc) return i(_$o.finallyLoc);
                                        }
                                    }
                                }
                            },
                            abrupt: function abrupt(e, t) {
                                for(var _$i = this.tryEntries.length - 1; 0 <= _$i; --_$i){
                                    var _$r = this.tryEntries[_$i];
                                    if (_$r.tryLoc <= this.prev && n.call(_$r, "finallyLoc") && this.prev < _$r.finallyLoc) {
                                        var _$o = _$r;
                                        break;
                                    }
                                }
                                var a = (_$o = _$o && ("break" === e || "continue" === e) && _$o.tryLoc <= t && t <= _$o.finallyLoc ? null : _$o) ? _$o.completion : {};
                                return a.type = e, a.arg = t, _$o ? (this.method = "next", this.next = _$o.finallyLoc, f) : this.complete(a);
                            },
                            complete: function complete(e, t) {
                                if ("throw" === e.type) throw e.arg;
                                return "break" === e.type || "continue" === e.type ? this.next = e.arg : "return" === e.type ? (this.rval = this.arg = e.arg, this.method = "return", this.next = "end") : "normal" === e.type && t && (this.next = t), f;
                            },
                            finish: function finish(e) {
                                for(var _$t = this.tryEntries.length - 1; 0 <= _$t; --_$t){
                                    var n = this.tryEntries[_$t];
                                    if (n.finallyLoc === e) return this.complete(n.completion, n.afterLoc), b(n), f;
                                }
                            },
                            catch: function _catch(e) {
                                for(var _$t = this.tryEntries.length - 1; 0 <= _$t; --_$t){
                                    var n, _$i, _$r = this.tryEntries[_$t];
                                    if (_$r.tryLoc === e) return "throw" === (n = _$r.completion).type && (_$i = n.arg, b(_$r)), _$i;
                                }
                                throw new Error("illegal catch attempt");
                            },
                            delegateYield: function delegateYield(e, t, n) {
                                return this.delegate = {
                                    iterator: w(e),
                                    resultName: t,
                                    nextLoc: n
                                }, "next" === this.method && (this.arg = void 0), f;
                            }
                        }, _$e;
                    }
                    function o(e) {
                        return (o = "function" == typeof Symbol && "symbol" == _type_of._(Symbol.iterator) ? function(e) {
                            return typeof e === "undefined" ? "undefined" : _type_of._(e);
                        } : function(e) {
                            return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e === "undefined" ? "undefined" : _type_of._(e);
                        })(e);
                    }
                    function a(e, t, n, i, r, o, a) {
                        try {
                            var s = e[o](a), c = s.value;
                        } catch (e) {
                            return void n(e);
                        }
                        s.done ? t(c) : Promise.resolve(c).then(i, r);
                    }
                    function s(e) {
                        return function() {
                            var _$t = this, n = arguments;
                            return new Promise(function(i, r) {
                                var _$o = e.apply(_$t, n);
                                function s(e) {
                                    a(_$o, i, r, s, c, "next", e);
                                }
                                function c(e) {
                                    a(_$o, i, r, s, c, "throw", e);
                                }
                                s(void 0);
                            });
                        };
                    }
                    function c(e, t) {
                        if (!_instanceof._(e, t)) throw new TypeError("Cannot call a class as a function");
                    }
                    function u(e, t) {
                        for(var n = 0; n < t.length; n++){
                            var _$i = t[n];
                            _$i.enumerable = _$i.enumerable || !1, _$i.configurable = !0, "value" in _$i && (_$i.writable = !0), Object.defineProperty(e, m(_$i.key), _$i);
                        }
                    }
                    function l(e, t, n) {
                        return t && u(e.prototype, t), n && u(e, n), Object.defineProperty(e, "prototype", {
                            writable: !1
                        }), e;
                    }
                    function f(e, t, n) {
                        return (t = m(t)) in e ? Object.defineProperty(e, t, {
                            value: n,
                            enumerable: !0,
                            configurable: !0,
                            writable: !0
                        }) : e[t] = n, e;
                    }
                    function h(e, t) {
                        return function(e) {
                            if (Array.isArray(e)) return e;
                        }(e) || function(e, t) {
                            var n = null == e ? null : "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"];
                            if (null != n) {
                                var _$i, r, _$o, a, s = [], c = !0, u = !1;
                                try {
                                    if (_$o = (n = n.call(e)).next, 0 === t) {
                                        if (Object(n) !== n) return;
                                        c = !1;
                                    } else for(; !(c = (_$i = _$o.call(n)).done) && (s.push(_$i.value), s.length !== t); c = !0);
                                } catch (e) {
                                    u = !0, r = e;
                                } finally{
                                    try {
                                        if (!c && null != n.return && (a = n.return(), Object(a) !== a)) return;
                                    } finally{
                                        if (u) throw r;
                                    }
                                }
                                return s;
                            }
                        }(e, t) || d(e, t) || function() {
                            throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
                        }();
                    }
                    function p(e) {
                        return function(e) {
                            if (Array.isArray(e)) return v(e);
                        }(e) || function(e) {
                            if ("undefined" != typeof Symbol && null != e[Symbol.iterator] || null != e["@@iterator"]) return Array.from(e);
                        }(e) || d(e) || function() {
                            throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
                        }();
                    }
                    function d(e, t) {
                        var n;
                        if (e) return "string" == typeof e ? v(e, t) : "Map" === (n = "Object" === (n = Object.prototype.toString.call(e).slice(8, -1)) && e.constructor ? e.constructor.name : n) || "Set" === n ? Array.from(e) : "Arguments" === n || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? v(e, t) : void 0;
                    }
                    function v(e, t) {
                        (null == t || t > e.length) && (t = e.length);
                        for(var n = 0, _$i = new Array(t); n < t; n++)_$i[n] = e[n];
                        return _$i;
                    }
                    function g(e, t) {
                        var n, _$i, r, _$o, a = "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"];
                        if (a) return _$i = !(n = !0), {
                            s: function s() {
                                a = a.call(e);
                            },
                            n: function n1() {
                                var _$e = a.next();
                                return n = _$e.done, _$e;
                            },
                            e: function e(e) {
                                _$i = !0, r = e;
                            },
                            f: function f() {
                                try {
                                    n || null == a.return || a.return();
                                } finally{
                                    if (_$i) throw r;
                                }
                            }
                        };
                        if (Array.isArray(e) || (a = d(e)) || t && e && "number" == typeof e.length) return a && (e = a), _$o = 0, {
                            s: t = function t() {},
                            n: function n() {
                                return _$o >= e.length ? {
                                    done: !0
                                } : {
                                    done: !1,
                                    value: e[_$o++]
                                };
                            },
                            e: function e(e) {
                                throw e;
                            },
                            f: t
                        };
                        throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
                    }
                    function m(e) {
                        return "symbol" == _type_of._(e = function(e) {
                            if ("object" != (typeof e === "undefined" ? "undefined" : _type_of._(e)) || null === e) return e;
                            var _$t = e[Symbol.toPrimitive];
                            if (void 0 === _$t) return String(e);
                            if ("object" != _type_of._(_$t = _$t.call(e, "string"))) return _$t;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e)) ? e : String(e);
                    }
                    var y = {
                        LIB_VERSION: "6.0.9",
                        LIB_NAME: "MG",
                        LIB_STACK: "cocoscreator",
                        BASE_URL: "https://api.gravity-engine.com/event_center/api/v1"
                    }, _ = function() {
                        function e() {
                            c(this, e), this.config = {
                                persistenceName: "GravityEngine",
                                persistenceNameOld: "GravityEngine_web"
                            };
                        }
                        return l(e, [
                            {
                                key: "getConfig",
                                value: function value() {
                                    return this.config;
                                }
                            },
                            {
                                key: "getStorage",
                                value: function value(e, t, n) {
                                    if (e = localStorage.getItem(e), !t) return O.isJSONString(e) ? JSON.parse(e) : {};
                                    O.isJSONString(e) ? n(JSON.parse(e)) : n({});
                                }
                            },
                            {
                                key: "setStorage",
                                value: function value(e, t) {
                                    localStorage.setItem(e, t);
                                }
                            },
                            {
                                key: "removeStorage",
                                value: function value(e) {
                                    localStorage.removeItem(e);
                                }
                            },
                            {
                                key: "_setSystemProxy",
                                value: function value(e) {
                                    this._sysCallback = e;
                                }
                            },
                            {
                                key: "getSystemInfo",
                                value: function value(e) {
                                    var _$t = {
                                        mp_platform: "web",
                                        system: _$t = this._getOs(),
                                        platform: _$t,
                                        screenWidth: window.screen.width,
                                        screenHeight: window.screen.height,
                                        systemLanguage: navigator.language
                                    };
                                    this._sysCallback && (_$t = O.extend(_$t, this._sysCallback(e))), e.success(_$t), e.complete();
                                }
                            },
                            {
                                key: "_getOs",
                                value: function value() {
                                    var _$e = navigator.userAgent;
                                    return /Windows/i.test(_$e) ? /Phone/.test(_$e) || /WPDesktop/.test(_$e) ? "Windows Phone" : "Windows" : /(iPhone|iPad|iPod)/.test(_$e) ? "iOS" : /Android/.test(_$e) ? "Android" : /(BlackBerry|PlayBook|BB10)/i.test(_$e) ? "BlackBerry" : /Mac/i.test(_$e) ? "MacOS" : /Linux/.test(_$e) ? "Linux" : /CrOS/.test(_$e) ? "ChromeOS" : "";
                                }
                            },
                            {
                                key: "getNetworkType",
                                value: function value(e) {
                                    e.complete();
                                }
                            },
                            {
                                key: "onNetworkStatusChange",
                                value: function value() {}
                            },
                            {
                                key: "request",
                                value: function value(e) {
                                    var _$t = {}, n = new XMLHttpRequest;
                                    if (n.open(e.method, e.url), e.header) for(var _$i in e.header)n.setRequestHeader(_$i, e.header[_$i]);
                                    return n.onreadystatechange = function() {
                                        4 === n.readyState && 200 === n.status ? (_$t.statusCode = 200, O.isJSONString(n.responseText) && (_$t.data = JSON.parse(n.responseText)), e.success(_$t)) : 200 !== n.status && (_$t.errMsg = "network error", e.fail(_$t));
                                    }, n.ontimeout = function() {
                                        _$t.errMsg = "timeout", e.fail(_$t);
                                    }, n.send(e.data), n;
                                }
                            },
                            {
                                key: "initAutoTrackInstance",
                                value: function value(e, t) {
                                    this.instance = e, this.autoTrack = t.autoTrack;
                                    var n = this;
                                    "onpagehide" in window ? window.onpagehide = function() {
                                        n.onPageHide(!0);
                                    } : window.onbeforeunload = function() {
                                        n.onPageHide(!0);
                                    }, n.onPageShow(), n.autoTrack.appHide && n.instance.timeEvent("ta_page_hide"), "onvisibilitychange" in document && (document.onvisibilitychange = function() {
                                        document.hidden ? n.onPageHide(!1) : (n.onPageShow(), n.autoTrack.appHide && n.instance.timeEvent("ta_page_hide"));
                                    });
                                }
                            },
                            {
                                key: "setGlobal",
                                value: function value(e, t) {
                                    window[t] = e;
                                }
                            },
                            {
                                key: "getAppOptions",
                                value: function value() {}
                            },
                            {
                                key: "showToast",
                                value: function value() {}
                            },
                            {
                                key: "onPageShow",
                                value: function value() {
                                    var _$e;
                                    this.autoTrack.appShow && (O.extend(_$e = {}, this.autoTrack.properties), O.isFunction(this.autoTrack.callback) && O.extend(_$e, this.autoTrack.callback("appShow")), this.instance._internalTrack("$WebPageView", _$e), this.instance.flush());
                                }
                            },
                            {
                                key: "onPageHide",
                                value: function value(e) {
                                    var _$t;
                                    this.autoTrack.appHide && (O.extend(_$t = {}, this.autoTrack.properties), O.isFunction(this.autoTrack.callback) && O.extend(_$t, this.autoTrack.callback("appHide")), this.instance._internalTrack("$WebPageHide", _$t, new Date, null, e), this.instance.flush());
                                }
                            }
                        ], [
                            {
                                key: "createInstance",
                                value: function value() {
                                    return new e;
                                }
                            }
                        ]), e;
                    }(), k = function() {
                        function e(t, n) {
                            c(this, e), this.taInstance = t, this.config = n || {}, this.referrer = "Directly open", this.config.isPlugin ? (t.App = function() {
                                App.apply(this, arguments);
                            }, inension(t.Page)) : (n = App, App = this._initAppExtention(n), t = Page, Page = this._initPageExtension(t));
                        }
                        return l(e, [
                            {
                                key: "_initPageExtension",
                                value: function value(e) {
                                    var _$t = this;
                                    return function(n) {
                                        var _$i = n.onLoad, r = n.onShow, _$o = (n.onShareAppMessage, {});
                                        return n.onLoad = function(e) {
                                            _$o = e || {}, "function" == typeof _$i && _$i.call(this, e);
                                        }, n.onShow = function(e) {
                                            _$t.onPageShow(_$o), "function" == typeof r && r.call(this, e);
                                        }, e(n);
                                    };
                                }
                            },
                            {
                                key: "_initAppExtention",
                                value: function value(e) {
                                    var _$t = this;
                                    return function(n) {
                                        var _$i = n.onLaunch, r = n.onShow, _$o = n.onHide;
                                        return n.onLaunch = function(e) {
                                            _$t.onAppLaunch(e, this), "function" == typeof _$i && _$i.call(this, e);
                                        }, n.onShow = function(e) {
                                            _$t.onAppShow(e), "function" == typeof r && r.call(this, e);
                                        }, n.onHide = function() {
                                            _$t.onAppHide(), "function" == typeof _$o && _$o.call(this);
                                        }, e(n);
                                    };
                                }
                            },
                            {
                                key: "onAppLaunch",
                                value: function value(e, t) {
                                    this._setAutoTrackProperties(e), O.isUndefined(t) || (t[this.taInstance.name] = this.taInstance), this.config.appLaunch && (t = {}, e && e.path && (t.$url_query = O.setQuery(e.query), t.$scene = String(e.scene || e.from)), this.taInstance._internalTrack("$MPLaunch", t), this.taInstance.flush());
                                }
                            },
                            {
                                key: "onAppShow",
                                value: function value(e) {
                                    var _$t;
                                    this.config.appHide && this.taInstance.timeEvent("$MPHide"), this._setAutoTrackProperties(e), this.config.appShow && (_$t = {}, e && e.path && (_$t.$url_path = this._getPath(e.path), _$t.$url_query = O.setQuery(e.query), _$t.$scene = String(e.scene || e.from)), O.extend(_$t, this.config.properties), O.isFunction(this.config.callback) && O.extend(_$t, this.config.callback("appShow")), this.taInstance._internalTrack("$MPShow", _$t), this.taInstance.flush());
                                }
                            },
                            {
                                key: "onAppHide",
                                value: function value() {
                                    var _$e;
                                    this.config.appHide && (O.extend(_$e = {}, this.config.properties), O.isFunction(this.config.callback) && O.extend(_$e, this.config.callback("appHide")), this.taInstance._internalTrack("$MPHide", _$e), this.taInstance.flush());
                                }
                            },
                            {
                                key: "_getCurrentPath",
                                value: function value() {
                                    var _$e = "Not to get";
                                    try {
                                        var _$t = getCurrentPages();
                                        _$e = _$t[_$t.length - 1].route;
                                    } catch (e) {
                                        j.info(e);
                                    }
                                    return _$e;
                                }
                            },
                            {
                                key: "_setAutoTrackProperties",
                                value: function value() {
                                    this.taInstance._setAutoTrackProperties({});
                                }
                            },
                            {
                                key: "_getPath",
                                value: function value(e) {
                                    return "string" == typeof e ? e.replace(/^\//, "") : "Abnormal values";
                                }
                            },
                            {
                                key: "onPageShare",
                                value: function value(e) {
                                    if (this.config.pageShare) {
                                        var _$t = 1;
                                        try {
                                            _$t = getCurrentPages().length;
                                        } catch (e) {
                                            _$t = 1;
                                        }
                                        this.taInstance._internalTrack("$MPShare", {
                                            $share_method: "\u8f6c\u53d1\u6d88\u606f\u5361\u7247",
                                            $share_depth: _$t,
                                            $url_path: this._getCurrentPath()
                                        }), this.taInstance.flush();
                                    }
                                    return O.isObject(e) ? e : {};
                                }
                            },
                            {
                                key: "onPageShow",
                                value: function value(e) {
                                    var _$t;
                                    this.config.pageShow && (e = {
                                        $url_path: (_$t = this._getCurrentPath()) || "The system did not get a value",
                                        $url_query: O.setQuery(e)
                                    }, this.referrer = _$t, this.taInstance._internalTrack("$MPViewScreen", e), this.taInstance.flush());
                                }
                            }
                        ]), e;
                    }(), b = function() {
                        function e(t, n, i) {
                            var r = this;
                            c(this, e), this.taInstance = t, this.config = n || {}, t = {};
                            try {
                                t = i.getLaunchOptionsSync();
                            } catch (n) {
                                t = {};
                            }
                            this._onShow(t), this.startTracked = !0, i.onShow(function(e) {
                                r._onShow(e);
                            }), i.onHide(function() {
                                var _$e;
                                r.startTracked = !1, r.config.appHide && (O.extend(_$e = {}, r.config.properties), O.isFunction(r.config.callback) && O.extend(_$e, r.config.callback("appHide")), r.taInstance._internalTrack("$MPHide", _$e), r.taInstance.flush());
                            });
                        }
                        return l(e, [
                            {
                                key: "_onShow",
                                value: function value(e) {
                                    var _$t;
                                    O.isObject(e) || (e = {}), this.startTracked || (this.config.appHide && this.taInstance.timeEvent("$MPHide"), this.config.appShow && (O.extend(_$t = {}, this.config.properties), O.isFunction(this.config.callback) && O.extend(_$t, this.config.callback("appShow")), this.taInstance._internalTrack("$MPShow", n(n({}, _$t), {}, {
                                        $scene: String((null == (_$t = e) ? void 0 : _$t.scene) || (null == (_$t = e) ? void 0 : _$t.from)),
                                        $url_query: O.setQuery((null == (e = P.getAppOptions()) ? void 0 : e.query) || {})
                                    })), this.taInstance.flush()));
                                }
                            }
                        ]), e;
                    }(), S = function() {
                        function e(t, n, i) {
                            c(this, e), this.api = t, this.config = n, this._config = i;
                        }
                        return l(e, [
                            {
                                key: "getConfig",
                                value: function value() {
                                    return this.config;
                                }
                            },
                            {
                                key: "getStorage",
                                value: function value(e, t, n) {
                                    if (t) this.api.getStorage({
                                        key: e,
                                        success: function success(e) {
                                            e = O.isJSONString(e.data) ? JSON.parse(e.data) : {}, n(e);
                                        },
                                        fail: function fail() {
                                            n({});
                                        }
                                    });
                                    else try {
                                        var _$i, r;
                                        return [
                                            "dd_mp",
                                            "ali_mp",
                                            "ali_mg",
                                            "goofish_mg",
                                            "taobao_mg"
                                        ].includes(this._config.platform) ? (_$i = this.api.getStorageSync({
                                            key: e
                                        }), O.isJSONString(_$i.data) ? JSON.parse(_$i.data) : {}) : (r = this.api.getStorageSync(e), O.isJSONString(r) ? JSON.parse(r) : O.isObject(r) ? r : {});
                                    } catch (e) {
                                        return {};
                                    }
                                }
                            },
                            {
                                key: "setStorage",
                                value: function value(e, t) {
                                    try {
                                        [
                                            "ali_mp",
                                            "tb_mp",
                                            "dd_mp",
                                            "ali_mg",
                                            "goofish_mg",
                                            "taobao_mg"
                                        ].includes(this._config.platform) ? this.api.setStorageSync({
                                            key: e,
                                            data: t
                                        }) : this.api.setStorageSync(e, t);
                                    } catch (e) {}
                                }
                            },
                            {
                                key: "removeStorage",
                                value: function value(e) {
                                    try {
                                        O.isFunction(this.api.removeStorage) ? this.api.removeStorage({
                                            key: e
                                        }) : O.isFunction(this.api.deleteStorage) && this.api.deleteStorage({
                                            key: e
                                        });
                                    } catch (e) {}
                                }
                            },
                            {
                                key: "_getPlatform",
                                value: function value() {
                                    return "";
                                }
                            },
                            {
                                key: "getSystemInfo",
                                value: function value(e) {
                                    var _$t, n, _$i, r, _$o, a = this._config.mpPlatform;
                                    "wechat" === a && O.isFunction(this.api.getAppBaseInfo) && O.isFunction(this.api.getWindowInfo) && O.isFunction(this.api.getDeviceInfo) && O.isFunction(this.api.getAppAuthorizeSetting) && O.isFunction(this.api.getSystemSetting) ? (_$o = this.api.getAppBaseInfo(), _$t = this.api.getWindowInfo(), n = this.api.getDeviceInfo(), _$i = this.api.getAppAuthorizeSetting(), r = this.api.getSystemSetting(), _$o = O.extend({}, _$o), _$o = O.extend(_$o, _$t), _$o = O.extend(_$o, n), _$o = O.extend(_$o, _$i), _$o = O.extend(_$o, r), e.success(_$o), e.complete()) : this.api.getSystemInfo({
                                        success: function success(t) {
                                            O.isFunction(a) ? t.mp_platform = a(t) : t.mp_platform = a, e.success(t), "wechat" === a && e.complete();
                                        },
                                        complete: function complete() {
                                            e.complete();
                                        }
                                    });
                                }
                            },
                            {
                                key: "getNetworkType",
                                value: function value(e) {
                                    O.isFunction(this.api.getNetworkType) ? this.api.getNetworkType({
                                        success: function success(t) {
                                            e.success(t);
                                        },
                                        complete: function complete() {
                                            e.complete();
                                        }
                                    }) : (e.success({}), e.complete());
                                }
                            },
                            {
                                key: "onNetworkStatusChange",
                                value: function value(e) {
                                    O.isFunction(this.api.onNetworkStatusChange) ? this.api.onNetworkStatusChange(e) : e({});
                                }
                            },
                            {
                                key: "request",
                                value: function value(e) {
                                    var _$t;
                                    if ("ali_mp" === this._config.platform || "ali_mg" === this._config.platform || "goofish_mg" === this._config.platform || "dd_mp" === this._config.platform) return (_$t = O.extend({}, e)).headers = e.header, _$t.success = function(t) {
                                        t.statusCode = t.status, e.success(t);
                                    }, _$t.fail = function(t) {
                                        t.errMsg = t.errorMessage, e.fail(t);
                                    }, "dd_mp" === this._config.platform ? this.api.httpRequest(_$t) : this.api.request(_$t);
                                    try {
                                        if ("taobao_mg" !== this._config.platform) return this.api.request(e);
                                        var n = e, _$i = {}, r = new XMLHttpRequest;
                                        if (r.open(n.method, n.url), n.header) for(var _$o in n.header)r.setRequestHeader(_$o, n.header[_$o]);
                                        return r.onreadystatechange = function() {
                                            4 === r.readyState && 200 === r.status ? (_$i.statusCode = 200, O.isJSONString(r.responseText) && (_$i.data = JSON.parse(r.responseText)), n.success(_$i)) : 200 !== r.status && (_$i.errMsg = "network error", n.fail(_$i));
                                        }, r.ontimeout = function() {
                                            _$i.errMsg = "timeout", n.fail(_$i);
                                        }, r.send(JSON.parse(n.data)), r;
                                    } catch (t) {}
                                }
                            },
                            {
                                key: "initAutoTrackInstance",
                                value: function value(e, t) {
                                    return O.isObject(t.autoTrack) && (t.autoTrack.isPlugin = t.is_plugin), new (this._config.mp ? k : b)(e, t.autoTrack, this.api);
                                }
                            },
                            {
                                key: "setGlobal",
                                value: function value(e, t) {
                                    if (this._config.mp) j.warn("GravityAnalytics: we do not set global name for GE instance when you do not enable auto track.");
                                    else if ("ali_mg" !== this._config.platform) try {
                                        GameGlobal[t] = e;
                                    } catch (e) {}
                                }
                            },
                            {
                                key: "getAppOptions",
                                value: function value(e) {
                                    var _$t = {};
                                    try {
                                        _$t = this.api.getLaunchOptionsSync();
                                    } catch (e) {
                                        _$t = {};
                                    }
                                    if (O.isFunction(e)) try {
                                        this._config.mp ? this.api.onAppShow(e) : this.api.onShow(e);
                                    } catch (e) {
                                        j.warn("Cannot register onShow callback.");
                                    }
                                    return _$t;
                                }
                            },
                            {
                                key: "showToast",
                                value: function value(e) {
                                    var _$t;
                                    O.isFunction(this.api.showToast) && (_$t = {
                                        title: e
                                    }, "dd_mp" !== this._config.platform && "ali_mp" !== this._config.platform || (_$t.content = e), this.api.showToast(_$t));
                                }
                            },
                            {
                                key: "getDirectAdStatusSync",
                                value: function value() {
                                    return "wechat_mg" === this._config.platform && O.isFunction(this.api.getDirectAdStatusSync) ? this.api.getDirectAdStatusSync() : {
                                        isInMask: !1
                                    };
                                }
                            },
                            {
                                key: "onDirectAdStatusChange",
                                value: function value(e) {
                                    "wechat_mg" === this._config.platform && O.isFunction(this.api.onDirectAdStatusChange) && O.isFunction(e) ? this.api.onDirectAdStatusChange(e) : O.isFunction(e) && e({
                                        isInMask: !1
                                    });
                                }
                            }
                        ], [
                            {
                                key: "createInstance",
                                value: function value() {
                                    return this._createInstance("R_CURRENT_PLATFORM");
                                }
                            },
                            {
                                key: "_createInstance",
                                value: function value(t) {
                                    switch(t){
                                        case "wechat_mp":
                                            return new e(wx, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_wechat"
                                            }, {
                                                mpPlatform: "wechat",
                                                mp: !0,
                                                platform: t
                                            });
                                        case "wechat_mg":
                                            return new e(wx, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_wechat_game"
                                            }, {
                                                mpPlatform: "wechat",
                                                platform: t
                                            });
                                        case "qq_mp":
                                            return new e(qq, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_qq"
                                            }, {
                                                mpPlatform: "qq",
                                                mp: !0,
                                                platform: t
                                            });
                                        case "qq_mg":
                                            return new e(qq, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_qq_game"
                                            }, {
                                                mpPlatform: "qq",
                                                platform: t
                                            });
                                        case "baidu_mp":
                                            return new e(swan, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_swan"
                                            }, {
                                                mpPlatform: function mpPlatform(e) {
                                                    return e.host;
                                                },
                                                mp: !0,
                                                platform: t
                                            });
                                        case "baidu_mg":
                                            return new e(swan, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_swan_game"
                                            }, {
                                                mpPlatform: function mpPlatform(e) {
                                                    return e.host;
                                                },
                                                platform: t
                                            });
                                        case "taobao_mg":
                                            return new e(my, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_taobao_game"
                                            }, {
                                                mpPlatform: "taobao",
                                                platform: t
                                            });
                                        case "tt_mg":
                                            return new e(tt, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_tt_game"
                                            }, {
                                                mpPlatform: function mpPlatform(e) {
                                                    return e.appName;
                                                },
                                                platform: t
                                            });
                                        case "tt_mp":
                                            return new e(tt, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_tt"
                                            }, {
                                                mpPlatform: function mpPlatform(e) {
                                                    return e.appName;
                                                },
                                                mp: !0,
                                                platform: t
                                            });
                                        case "ali_mp":
                                            return new e(my, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_ali"
                                            }, {
                                                mpPlatform: function mpPlatform(e) {
                                                    return e.app;
                                                },
                                                mp: !0,
                                                platform: t
                                            });
                                        case "ali_mg":
                                            return new e(my, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_ali_game"
                                            }, {
                                                mpPlatform: function mpPlatform(e) {
                                                    return e.app;
                                                },
                                                platform: t
                                            });
                                        case "goofish_mg":
                                            return new e(my, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_goofish_game"
                                            }, {
                                                mpPlatform: function mpPlatform(e) {
                                                    return e.app;
                                                },
                                                platform: t
                                            });
                                        case "dd_mp":
                                            return new e(dd, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_dd"
                                            }, {
                                                mpPlatform: "dingding",
                                                mp: !0,
                                                platform: t
                                            });
                                        case "bl_mg":
                                            return new e(bl, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_bl_game"
                                            }, {
                                                mpPlatform: "bilibili",
                                                platform: t
                                            });
                                        case "kuaishou_mp":
                                            return new e(ks, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_kuaishou_program"
                                            }, {
                                                mpPlatform: "kuaishou",
                                                mp: !0,
                                                platform: t
                                            });
                                        case "kuaishou_mg":
                                            return new e(ks, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_kuaishou_game"
                                            }, {
                                                mpPlatform: "kuaishou_game",
                                                platform: t
                                            });
                                        case "qh360_mg":
                                            return new e(qh, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_qh360"
                                            }, {
                                                mpPlatform: "qh360",
                                                platform: t
                                            });
                                        case "taptap_mg":
                                            return new e(tap, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_taptap"
                                            }, {
                                                mpPlatform: "taptap",
                                                mp: !0,
                                                platform: t
                                            });
                                        case "tb_mp":
                                            return new e(my, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_tb"
                                            }, {
                                                mpPlatform: "tb",
                                                mp: !0,
                                                platform: t
                                            });
                                        case "jd_mp":
                                            return new e(jd, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_jd"
                                            }, {
                                                mpPlatform: "jd",
                                                mp: !0,
                                                platform: t
                                            });
                                        case "qh360_mp":
                                            return new e(qh, {
                                                persistenceName: "GravityEngine",
                                                persistenceNameOld: "GravityEngine_qh360"
                                            }, {
                                                mpPlatform: "qh360",
                                                mp: !0,
                                                platform: t
                                            });
                                        case "WEB":
                                            return new _.createInstance;
                                    }
                                }
                            }
                        ]), e;
                    }(), w = l(function e(t, n) {
                        var _$i = this;
                        c(this, e), this.taInstance = t, this.config = n || {}, this.config.appShow && (this.taInstance._internalTrack("$MPShow"), this.taInstance.flush()), this.config.appHide && this.taInstance.timeEvent("$MPHide"), qg.onShow(function() {
                            var _$e;
                            _$i.config.appHide && _$i.taInstance.timeEvent("$MPHide"), _$i.config.appShow && (O.extend(_$e = {}, _$i.config.properties), O.isFunction(_$i.config.callback) && O.extend(_$e, _$i.config.callback("appShow")), _$i.taInstance._internalTrack("$MPShow"), _$i.taInstance.flush());
                        }), qg.onHide(function() {
                            var _$e;
                            _$i.config.appHide && (O.extend(_$e = {}, _$i.config.properties), O.isFunction(_$i.config.callback) && O.extend(_$e, _$i.config.callback("appHide")), _$i.taInstance._internalTrack("$MPHide"), _$i.taInstance.flush());
                        });
                    }), A = function() {
                        function e() {
                            c(this, e), this.config = {
                                persistenceName: "gravityengine",
                                persistenceNameOld: "gravityengine_qg_vivo_game",
                                asyncPersistence: !0
                            };
                        }
                        return l(e, [
                            {
                                key: "getConfig",
                                value: function value() {
                                    return this.config || {};
                                }
                            },
                            {
                                key: "getStorage",
                                value: function value(e, t, n) {
                                    if (!t) return t = qg.getStorageSync({
                                        key: e
                                    }), O.isJSONString(t) ? JSON.parse(t) : {};
                                    qg.getStorage({
                                        key: e,
                                        success: function success(e) {
                                            e = O.isJSONString(e) ? JSON.parse(e) : {}, n(e);
                                        },
                                        fail: function fail() {
                                            n({});
                                        }
                                    });
                                }
                            },
                            {
                                key: "setStorage",
                                value: function value(e, t) {
                                    qg.setStorage({
                                        key: e,
                                        value: t
                                    });
                                }
                            },
                            {
                                key: "removeStorage",
                                value: function value(e) {
                                    qg.deleteStorage({
                                        key: e
                                    });
                                }
                            },
                            {
                                key: "getSystemInfo",
                                value: function value(e) {
                                    qg.getSystemInfo({
                                        success: function success(t) {
                                            var n = t, _$i = [
                                                t.osType,
                                                t.osVersionName
                                            ].join(" ");
                                            n.brand = t.manufacturer, n.system = _$i, n.mp_platform = "vivo_qg", e.success(n);
                                        },
                                        complete: function complete() {
                                            e.complete();
                                        }
                                    });
                                }
                            },
                            {
                                key: "getQuickDevice",
                                value: function value(e) {
                                    var _$t = {
                                        os_name: "android",
                                        android_id: "",
                                        imei: "",
                                        oaid: "",
                                        mac: "",
                                        android_version: "",
                                        api_version: 0,
                                        rom: {
                                            gravityengine_qg_huawei_game: "EMUI",
                                            gravityengine_qg: "MIUI",
                                            gravityengine_qg_oppo_game: "ColorOS",
                                            gravityengine_qg_vivo_game: "FuntouchOS",
                                            gravityengine_qg_mz_game: "Flyme"
                                        }[e.platform],
                                        rom_version: "",
                                        phone_brand: "",
                                        phone_model: ""
                                    };
                                    qg.getSystemInfo({
                                        success: function success(n) {
                                            var _$i;
                                            _$t.android_version = n.system, _$t.api_version = n.platformVersionCode, _$t.rom_version = n.COREVersion, _$t.phone_brand = n.brand, _$t.phone_model = n.model, qg.getOAID && (n = null != (_$i = null == (_$i = (n = qg).getOAID) ? void 0 : _$i.call(n).oaid) ? _$i : "", _$t.android_id = n, _$t.imei = n, _$t.oaid = n), e.success(_$t);
                                        }
                                    });
                                }
                            },
                            {
                                key: "getNetworkType",
                                value: function value(e) {
                                    qg.getNetworkType({
                                        success: function success(t) {
                                            var n = t;
                                            n.networkType = t.type, e.success(n);
                                        },
                                        complete: function complete() {
                                            e.complete();
                                        }
                                    });
                                }
                            },
                            {
                                key: "onNetworkStatusChange",
                                value: function value(e) {
                                    qg.subscribeNetworkStatus({
                                        callback: function callback(t) {
                                            var n = t;
                                            n.networkType = t.type, e(n);
                                        }
                                    });
                                }
                            },
                            {
                                key: "request",
                                value: function value(e) {
                                    return qg.request({
                                        url: e.url,
                                        data: e.data,
                                        method: e.method,
                                        header: e.header,
                                        success: function success(t) {
                                            e.success(t);
                                        },
                                        fail: function fail(t) {
                                            e.fail(t);
                                        }
                                    });
                                }
                            },
                            {
                                key: "initAutoTrackInstance",
                                value: function value(e, t) {
                                    return new w(e, t.autoTrack);
                                }
                            },
                            {
                                key: "setGlobal",
                                value: function value(e, t) {
                                    globalThis[t] = e;
                                }
                            },
                            {
                                key: "getAppOptions",
                                value: function value() {
                                    try {
                                        if (!qg.getLaunchOptionsSync) return {};
                                        var _$e = qg.getLaunchOptionsSync(), _$t = _$e.referrerInfo.extraData, n = _$e.query.internal, _$i = n && n.channel ? n.channel : "";
                                        if (_$t) return {
                                            query: _$t,
                                            scene: ""
                                        };
                                        if ("deeplink" !== _$i) return {};
                                        var r, _$o = n.custom_params, a = JSON.parse(_$o).cus_origin_uri, s = new URLSearchParams(a.split("?")[1]), c = {}, u = g(s);
                                        try {
                                            for(u.s(); !(r = u.n()).done;){
                                                var _$l = h(r.value, 2), f = _$l[0], p = _$l[1];
                                                c[f] = p;
                                            }
                                        } catch (e) {
                                            u.e(e);
                                        } finally{
                                            u.f();
                                        }
                                        return {
                                            query: c,
                                            scene: ""
                                        };
                                    } catch (e) {
                                        return {};
                                    }
                                }
                            },
                            {
                                key: "showToast",
                                value: function value(e) {
                                    qg.showToast({
                                        message: e,
                                        duration: 0
                                    });
                                }
                            }
                        ], [
                            {
                                key: "createInstance",
                                value: function value() {
                                    return new e;
                                }
                            }
                        ]), e;
                    }(), E = l(function e(t, n, i) {
                        var r = this;
                        c(this, e), this.taInstance = t, this.config = n || {}, this.config.appShow && (O.extend(t = {}, this.config.properties), O.isFunction(this.config.callback) && O.extend(t, this.config.callback("appShow")), this.taInstance._internalTrack("$MPShow", t), this.taInstance.flush()), this.config.appHide && this.taInstance.timeEvent("$MPHide"), i.onShow(function() {
                            var _$e;
                            r.config.appHide && r.taInstance.timeEvent("$MPHide"), r.config.appShow && (O.extend(_$e = {}, r.config.properties), O.isFunction(r.config.callback) && O.extend(_$e, r.config.callback("appShow")), r.taInstance._internalTrack("$MPShow", _$e), r.taInstance.flush());
                        }), i.onHide(function() {
                            var _$e;
                            r.config.appHide && (O.extend(_$e = {}, r.config.properties), O.isFunction(r.config.callback) && O.extend(_$e, r.config.callback("appHide")), r.taInstance._internalTrack("$MPHide", _$e), r.taInstance.flush());
                        });
                    }), I = function() {
                        function e(t, n, i) {
                            c(this, e), this.api = t, this.config = n, this._config = i;
                        }
                        return l(e, [
                            {
                                key: "getConfig",
                                value: function value() {
                                    return this.config || {};
                                }
                            },
                            {
                                key: "getStorage",
                                value: function value(e, t, n) {
                                    if (e = localStorage.getItem(e), !t) return O.isJSONString(e) ? JSON.parse(e) : {};
                                    O.isJSONString(e) ? n(JSON.parse(e)) : n({});
                                }
                            },
                            {
                                key: "setStorage",
                                value: function value(e, t) {
                                    localStorage.setItem(e, t);
                                }
                            },
                            {
                                key: "removeStorage",
                                value: function value(e) {
                                    localStorage.removeItem(e);
                                }
                            },
                            {
                                key: "getSystemInfo",
                                value: function value(e) {
                                    var _$t = this._config.mpPlatform;
                                    this.api.getSystemInfo({
                                        success: function success(n) {
                                            n.mp_platform = _$t, e.success(n), e.complete();
                                        },
                                        fail: function fail() {
                                            e.complete();
                                        },
                                        complete: function complete() {
                                            e.complete();
                                        }
                                    });
                                }
                            },
                            {
                                key: "getQuickDevice",
                                value: function value(e) {
                                    var _$t = {
                                        os_name: "android",
                                        android_id: "",
                                        imei: "",
                                        oaid: "",
                                        mac: "",
                                        android_version: "",
                                        api_version: 0,
                                        rom: {
                                            gravityengine_qg_huawei_game: "EMUI",
                                            gravityengine_qg: "MIUI",
                                            gravityengine_qg_oppo_game: "ColorOS",
                                            gravityengine_qg_vivo_game: "FuntouchOS",
                                            gravityengine_qg_mz_game: "Flyme"
                                        }[e.platform],
                                        rom_version: "",
                                        phone_brand: "",
                                        phone_model: ""
                                    }, n = this;
                                    this.api.getSystemInfo({
                                        success: function success(i) {
                                            function r() {
                                                e.success(_$t);
                                            }
                                            _$t.android_version = i.system, _$t.api_version = i.platformVersionCode, _$t.rom_version = i.COREVersion, _$t.phone_brand = i.brand, _$t.phone_model = i.model, n.api.getDeviceId ? n.api.getDeviceId({
                                                success: function success(e) {
                                                    _$t.android_id = e.deviceId, _$t.imei = e.deviceId, _$t.oaid = e.deviceId, r();
                                                },
                                                fail: function fail(e, t) {
                                                    console.log("getDeviceId fail, code = ".concat(t, ", data = ").concat(e)), r();
                                                }
                                            }) : n.api.getOAID ? n.api.getOAID({
                                                success: function success(e) {
                                                    _$t.android_id = e.oaid, _$t.imei = e.oaid, _$t.oaid = e.oaid, r();
                                                },
                                                fail: function fail(e, t) {
                                                    console.log("getOAID fail " + t + ": " + e), r();
                                                }
                                            }) : r();
                                        }
                                    });
                                }
                            },
                            {
                                key: "getNetworkType",
                                value: function value(e) {
                                    this.api.getNetworkType({
                                        success: function success(t) {
                                            e.success(t);
                                        },
                                        complete: function complete() {
                                            e.complete();
                                        }
                                    });
                                }
                            },
                            {
                                key: "onNetworkStatusChange",
                                value: function value(e) {
                                    this.api.onNetworkStatusChange({
                                        callback: function callback(t) {
                                            e(t);
                                        }
                                    });
                                }
                            },
                            {
                                key: "request",
                                value: function value(e) {
                                    var _$t = {}, n = new XMLHttpRequest;
                                    if (n.open(e.method, e.url), e.header) for(var _$i in e.header)n.setRequestHeader(_$i, e.header[_$i]);
                                    return n.onreadystatechange = function() {
                                        4 === n.readyState && 200 === n.status ? (_$t.statusCode = 200, O.isJSONString(n.responseText) && (_$t.data = JSON.parse(n.responseText)), e.success(_$t)) : 200 !== n.status && (_$t.errMsg = "network error", e.fail(_$t));
                                    }, n.ontimeout = function() {
                                        _$t.errMsg = "timeout", e.fail(_$t);
                                    }, n.send(e.data), n;
                                }
                            },
                            {
                                key: "initAutoTrackInstance",
                                value: function value(e, t) {
                                    return new E(e, t.autoTrack, this.api);
                                }
                            },
                            {
                                key: "setGlobal",
                                value: function value(e, t) {
                                    globalThis[t] = e;
                                }
                            },
                            {
                                key: "getAppOptions",
                                value: function value() {
                                    var _$e = this._config.mpPlatform;
                                    if ("oppo_qg" === _$e) return this.api.getEnterOptionsSync();
                                    var _$t = this.api.getLaunchOptionsSync();
                                    if ("huawei_qg" !== _$e) return _$t;
                                    if (O.isObject(_$t)) return _$t;
                                    if (O.isString(_$t)) try {
                                        return JSON.parse(_$t);
                                    } catch (e) {}
                                    return {};
                                }
                            },
                            {
                                key: "showToast",
                                value: function value(e) {
                                    this.api.showToast({
                                        title: e,
                                        icon: "none",
                                        duration: 2e3
                                    });
                                }
                            }
                        ], [
                            {
                                key: "createInstance",
                                value: function value() {
                                    return this._createInstance("R_CURRENT_PLATFORM");
                                }
                            },
                            {
                                key: "_createInstance",
                                value: function value(t) {
                                    switch(t){
                                        case "oppo":
                                            return new e(qg, {
                                                persistenceName: "gravityengine",
                                                persistenceNameOld: "gravityengine_qg_oppo_game"
                                            }, {
                                                mpPlatform: "oppo_qg"
                                            });
                                        case "honor":
                                            return new e(qg, {
                                                persistenceName: "gravityengine",
                                                persistenceNameOld: "gravityengine_qg_honor_game"
                                            }, {
                                                mpPlatform: "honor_qg"
                                            });
                                        case "huawei":
                                            return new e(hbs, {
                                                persistenceName: "gravityengine",
                                                persistenceNameOld: "gravityengine_qg_huawei_game"
                                            }, {
                                                mpPlatform: "huawei_qg"
                                            });
                                        case "mz":
                                            return new e(qg, {
                                                persistenceName: "gravityengine",
                                                persistenceNameOld: "gravityengine_qg_mz_game"
                                            }, {
                                                mpPlatform: "mz"
                                            });
                                        case "xiaomi":
                                            return new e(qg, {
                                                persistenceName: "gravityengine",
                                                persistenceNameOld: "gravityengine_qg_xiaomi_game"
                                            }, {
                                                mpPlatform: "xiaomi"
                                            });
                                    }
                                }
                            }
                        ]), e;
                    }(), T = function() {
                        function e() {
                            c(this, e);
                        }
                        return l(e, null, [
                            {
                                key: "createInstance",
                                value: function value() {
                                    var _$e, _$t = Object.freeze({
                                        WECHAT_GAME: 104,
                                        QQ_PLAY: 105,
                                        BAIDU_GAME: 107,
                                        VIVO_GAME: 108,
                                        OPPO_GAME: 109,
                                        HUAWEI_GAME: 110,
                                        XIAOMI_GAME: 111,
                                        BYTEDANCE_GAME: 117,
                                        QTT_GAME: 116,
                                        LINKSURE: 119,
                                        ALIPAY_GAME: 113,
                                        HONOR_MINIGAME: 123,
                                        TAOBAO_MINIGAME: 121,
                                        TAOBAO_MINI_GAME: "TAOBAO_MINI_GAME",
                                        WECHAT_MINI_GAME: "WECHAT_GAME",
                                        HONOR_MINI_GAME: "HONOR_MINI_GAME",
                                        BAIDU_MINI_GAME: "BAIDU_MINI_GAME",
                                        XIAOMI_QUICK_GAME: "XIAOMI_QUICK_GAME",
                                        OPPO_MINI_GAME: "OPPO_MINI_GAME",
                                        VIVO_MINI_GAME: "VIVO_MINI_GAME",
                                        HUAWEI_QUICK_GAME: "HUAWEI_QUICK_GAME",
                                        BYTEDANCE_MINI_GAME: "BYTEDANCE_MINI_GAME",
                                        QTT_MINI_GAME: "QTT_MINI_GAME",
                                        LINKSURE_MINI_GAME: "LINKSURE_MINI_GAME",
                                        ALIPAY_MINI_GAME: "ALIPAY_MINI_GAME"
                                    });
                                    if (console.log("cocos-platform:" + cc.sys.platform), cc.sys.platform === _$t.WECHAT_GAME || cc.sys.platform === _$t.WECHAT_MINI_GAME) return S._createInstance("wechat_mg");
                                    if (cc.sys.platform === _$t.BAIDU_GAME || cc.sys.platform === _$t.BAIDU_MIN_GAME) return S._createInstance("baidu_mg");
                                    if (cc.sys.platform === _$t.TAOBAO_MINI_GAME || cc.sys.platform === _$t.TAOBAO_MINIGAME) return S._createInstance("taobao_mg");
                                    if (cc.sys.platform !== _$t.VIVO_GAME && cc.sys.platform !== _$t.VIVO_MINI_GAME) return cc.sys.platform === _$t.QQ_PLAY ? S._createInstance("qq_mg") : cc.sys.platform === _$t.OPPO_GAME || cc.sys.platform === _$t.OPPO_MINI_GAME ? I._createInstance("oppo") : cc.sys.platform === _$t.HUAWEI_GAME || cc.sys.platform === _$t.HUAWEI_QUICK_GAME ? I._createInstance("huawei") : cc.sys.platform === _$t.HONOR_MINIGAME || cc.sys.platform === _$t.HONOR_MINI_GAME ? I._createInstance("honor") : cc.sys.platform === _$t.XIAOMI_GAME || cc.sys.platform === _$t.XIAOMI_QUICK_GAME ? I._createInstance("xiaomi") : cc.sys.platform === _$t.ALIPAY_GAME || cc.sys.platform === _$t.ALIPAY_MINI_GAME ? S._createInstance("ali_mg") : cc.sys.platform === _$t.BYTEDANCE_GAME || cc.sys.platform === _$t.BYTEDANCE_MINI_GAME ? S._createInstance("tt_mg") : ((_$e = _.createInstance())._sysCallback = function() {
                                        return {
                                            system: cc.sys.os.replace(" ", "") + " " + cc.sys.osVersion
                                        };
                                    }, _$e.getNetworkType = function(e) {
                                        var _$t = {};
                                        switch(cc.sys.getNetworkType()){
                                            case cc.sys.NetworkType.LAN:
                                                _$t.networkType = "WIFI";
                                                break;
                                            case cc.sys.NetworkType.WWAN:
                                                _$t.networkType = "WWAN";
                                                break;
                                            default:
                                                _$t.networkType = "NONE";
                                        }
                                        e.success(_$t), e.complete();
                                    }, _$e.getSystemInfo = function(t) {
                                        var n = {
                                            mp_platform: cc.sys.platform.toString(),
                                            system: _$e._getOs(),
                                            screenWidth: window.screen.width,
                                            screenHeight: window.screen.height
                                        };
                                        _$e._sysCallback && (n = O.extend(n, _$e._sysCallback(t))), t.success(n), t.complete();
                                    }, _$e);
                                    try {
                                        var n = window.qg.getProvider().toLowerCase() || "";
                                        return console.log("cocos-vivo-platform:" + n), n.includes("vivo") ? A.createInstance() : n.includes("oppo") ? I._createInstance("oppo") : n.includes("honor") ? I._createInstance("honor") : n.includes("mi") ? I._createInstance("xiaomi") : A.createInstance();
                                    } catch (t) {
                                        return A.createInstance();
                                    }
                                }
                            }
                        ]), e;
                    }(), P = function() {
                        function e() {
                            c(this, e);
                        }
                        return l(e, null, [
                            {
                                key: "_getCurrentPlatform",
                                value: function value() {
                                    return this.currentPlatform || (this.currentPlatform = T.createInstance());
                                }
                            },
                            {
                                key: "getConfig",
                                value: function value() {
                                    return this._getCurrentPlatform().getConfig();
                                }
                            },
                            {
                                key: "getStorage",
                                value: function value(e, t, n) {
                                    return this._getCurrentPlatform().getStorage(e, t, n);
                                }
                            },
                            {
                                key: "setStorage",
                                value: function value(e, t) {
                                    return this._getCurrentPlatform().setStorage(e, t);
                                }
                            },
                            {
                                key: "removeStorage",
                                value: function value(e) {
                                    return this._getCurrentPlatform().removeStorage(e);
                                }
                            },
                            {
                                key: "getSystemInfo",
                                value: function value(e) {
                                    return this._getCurrentPlatform().getSystemInfo(e);
                                }
                            },
                            {
                                key: "getNetworkType",
                                value: function value(e) {
                                    return this._getCurrentPlatform().getNetworkType(e);
                                }
                            },
                            {
                                key: "getQuickDevice",
                                value: function value(e) {
                                    return this._getCurrentPlatform().getQuickDevice(e);
                                }
                            },
                            {
                                key: "onNetworkStatusChange",
                                value: function value(e) {
                                    this._getCurrentPlatform().onNetworkStatusChange(e);
                                }
                            },
                            {
                                key: "request",
                                value: function value(e) {
                                    return this._getCurrentPlatform().request(e);
                                }
                            },
                            {
                                key: "initAutoTrackInstance",
                                value: function value(e, t) {
                                    return this._getCurrentPlatform().initAutoTrackInstance(e, t);
                                }
                            },
                            {
                                key: "setGlobal",
                                value: function value(e, t) {
                                    e && t && this._getCurrentPlatform().setGlobal(e, t);
                                }
                            },
                            {
                                key: "getAppOptions",
                                value: function value(e) {
                                    return this._getCurrentPlatform().getAppOptions(e);
                                }
                            },
                            {
                                key: "showDebugToast",
                                value: function value(e) {
                                    this._getCurrentPlatform().showToast(e);
                                }
                            },
                            {
                                key: "getDirectAdStatusSync",
                                value: function value() {
                                    return this._getCurrentPlatform().getDirectAdStatusSync();
                                }
                            },
                            {
                                key: "onDirectAdStatusChange",
                                value: function value(e) {
                                    this._getCurrentPlatform().onDirectAdStatusChange(e);
                                }
                            }
                        ]), e;
                    }(), O = {}, N = Array.prototype, R = Object.prototype, C = N.slice, D = R.toString, x = Object.prototype.hasOwnProperty, M = N.forEach, L = (R = Array.isArray, {});
                    function U() {
                        return new RegExp(/(.*?)\.?([^.]*?)\.(com|net|org|biz|ws|in|me|co\.uk|co|org\.uk|ltd\.uk|plc\.uk|me\.uk|edu|mil|br\.com|cn\.com|eu\.com|hu\.com|no\.com|qc\.com|sa\.com|se\.com|se\.net|us\.com|uy\.com|ac|co\.ac|gv\.ac|or\.ac|ac\.ac|af|am|as|at|ac\.at|co\.at|gv\.at|or\.at|asn\.au|com\.au|edu\.au|org\.au|net\.au|id\.au|be|ac\.be|adm\.br|adv\.br|am\.br|arq\.br|art\.br|bio\.br|cng\.br|cnt\.br|com\.br|ecn\.br|eng\.br|esp\.br|etc\.br|eti\.br|fm\.br|fot\.br|fst\.br|g12\.br|gov\.br|ind\.br|inf\.br|jor\.br|lel\.br|med\.br|mil\.br|net\.br|nom\.br|ntr\.br|odo\.br|org\.br|ppg\.br|pro\.br|psc\.br|psi\.br|rec\.br|slg\.br|tmp\.br|tur\.br|tv\.br|vet\.br|zlg\.br|br|ab\.ca|bc\.ca|mb\.ca|nb\.ca|nf\.ca|ns\.ca|nt\.ca|on\.ca|pe\.ca|qc\.ca|sk\.ca|yk\.ca|ca|cc|ac\.cn|net\.cn|com\.cn|edu\.cn|gov\.cn|org\.cn|bj\.cn|sh\.cn|tj\.cn|cq\.cn|he\.cn|nm\.cn|ln\.cn|jl\.cn|hl\.cn|js\.cn|zj\.cn|ah\.cn|gd\.cn|gx\.cn|hi\.cn|sc\.cn|gz\.cn|yn\.cn|xz\.cn|sn\.cn|gs\.cn|qh\.cn|nx\.cn|xj\.cn|tw\.cn|hk\.cn|mo\.cn|cn|cx|cz|de|dk|fo|com\.ec|tm\.fr|com\.fr|asso\.fr|presse\.fr|fr|gf|gs|co\.il|net\.il|ac\.il|k12\.il|gov\.il|muni\.il|ac\.in|co\.in|org\.in|ernet\.in|gov\.in|net\.in|res\.in|is|it|ac\.jp|co\.jp|go\.jp|or\.jp|ne\.jp|ac\.kr|co\.kr|go\.kr|ne\.kr|nm\.kr|or\.kr|li|lt|lu|asso\.mc|tm\.mc|com\.mm|org\.mm|net\.mm|edu\.mm|gov\.mm|ms|nl|no|nu|pl|ro|org\.ro|store\.ro|tm\.ro|firm\.ro|www\.ro|arts\.ro|rec\.ro|info\.ro|nom\.ro|nt\.ro|se|si|com\.sg|org\.sg|net\.sg|gov\.sg|sk|st|tf|ac\.th|co\.th|go\.th|mi\.th|net\.th|or\.th|tm|to|com\.tr|edu\.tr|gov\.tr|k12\.tr|net\.tr|org\.tr|com\.tw|org\.tw|net\.tw|ac\.uk|uk\.com|uk\.net|gb\.com|gb\.net|vg|sh|kz|ch|info|ua|gov|name|pro|ie|hk|com\.hk|org\.hk|net\.hk|edu\.hk|us|tk|cd|by|ad|lv|eu\.lv|bz|es|jp|cl|ag|mobi|eu|co\.nz|org\.nz|net\.nz|maori\.nz|iwi\.nz|io|la|md|sc|sg|vc|tw|travel|my|se|tv|pt|com\.pt|edu\.pt|asia|fi|com\.ve|net\.ve|fi|org\.ve|web\.ve|info\.ve|co\.ve|tel|im|gr|ru|net\.ru|org\.ru|hr|com\.hr|ly|xyz)$/);
                    }
                    function q(e, t) {
                        var n = e.charAt(0);
                        return t = t.split(n), n === e ? t : t[(e = parseInt(e.substring(1), 10)) < 0 ? t.length + e : e - 1];
                    }
                    function F(e, t) {
                        for(var n, _$i = e.charAt(0), r = t.split("&"), _$o = [], a = {}, s = e.substring(1), c = 0, u = r.length; c < u; c++)if ("" !== (_$o = (_$o = r[c].match(/(.*?)=(.*)/)) || [
                            r[c],
                            r[c],
                            ""
                        ])[1].replace(/\s/g, "")) {
                            if (_$o[2] = (n = _$o[2] || "", O.decodeURIComponent(n.replace(/\+/g, " "))), s === _$o[1]) return _$o[2];
                            (n = _$o[1].match(/(.*)\[([0-9]+)\]/)) ? (a[n[1]] = a[n[1]] || [], a[n[1]][n[2]] = _$o[2]) : a[_$o[1]] = _$o[2];
                        }
                        return _$i === e ? a : a[s];
                    }
                    O.isNumber = function(e) {
                        return "number" == typeof e ? 0 == e - e : "string" == typeof e && "" !== e.trim() && (Number.isFinite ? Number.isFinite(+e) : isFinite(+e));
                    }, O.each = function(e, t, n) {
                        if (null == e) return !1;
                        if (M && e.forEach === M) e.forEach(t, n);
                        else if (e.length === +e.length) {
                            for(var _$i = 0, r = e.length; _$i < r; _$i++)if (_$i in e && t.call(n, e[_$i], _$i, e) === L) return !1;
                        } else for(var _$o in e)if (x.call(e, _$o) && t.call(n, e[_$o], _$o, e) === L) return !1;
                    }, O.sleep = function(e) {
                        return new Promise(function(t) {
                            return setTimeout(t, e);
                        });
                    }, O.extend = function(e) {
                        return O.each(C.call(arguments, 1), function(t) {
                            for(var n in t)void 0 !== t[n] && (e[n] = t[n]);
                        }), e;
                    }, O.extend2Layers = function(e) {
                        return O.each(C.call(arguments, 1), function(t) {
                            for(var n in t)void 0 !== t[n] && (O.isObject(t[n]) && O.isObject(e[n]) ? O.extend(e[n], t[n]) : e[n] = t[n]);
                        }), e;
                    }, O.isArray = R || function(e) {
                        return "[object Array]" === D.call(e);
                    }, O.isFunction = function(e) {
                        try {
                            return "function" == typeof e;
                        } catch (e) {
                            return !1;
                        }
                    }, O.isPromise = function(e) {
                        return "[object Promise]" === D.call(e) && null != e;
                    }, O.isObject = function(e) {
                        return "[object Object]" === D.call(e) && null != e;
                    }, O.isEmptyObject = function(e) {
                        if (O.isObject(e)) {
                            for(var _$t in e)if (x.call(e, _$t)) return !1;
                            return !0;
                        }
                        return !1;
                    }, O.isUndefined = function(e) {
                        return void 0 === e;
                    }, O.isString = function(e) {
                        return "[object String]" === D.call(e);
                    }, O.isDate = function(e) {
                        return "[object Date]" === D.call(e);
                    }, O.isBoolean = function(e) {
                        return "[object Boolean]" === D.call(e);
                    }, O.isNumber = function(e) {
                        return "[object Number]" === D.call(e) && /[\d\.]+/.test(String(e));
                    }, O.isJSONString = function(e) {
                        try {
                            JSON.parse(e);
                        } catch (e) {
                            return !1;
                        }
                        return !0;
                    }, O.decodeURIComponent = function(e) {
                        var _$t = "";
                        try {
                            _$t = decodeURIComponent(e);
                        } catch (N) {
                            _$t = e;
                        }
                        return _$t;
                    }, O.encodeURIComponent = function(e) {
                        var _$t = "";
                        try {
                            _$t = encodeURIComponent(e);
                        } catch (N) {
                            _$t = e;
                        }
                        return _$t;
                    }, O.utf8Encode = function(e) {
                        for(var _$t, n = "", _$i = _$t = 0, r = (e = (e + "").replace(/\r\n/g, "\n").replace(/\r/g, "\n")).length, _$o = 0; _$o < r; _$o++){
                            var a = e.charCodeAt(_$o), s = null;
                            a < 128 ? _$t++ : s = 127 < a && a < 2048 ? String.fromCharCode(a >> 6 | 192, 63 & a | 128) : String.fromCharCode(a >> 12 | 224, a >> 6 & 63 | 128, 63 & a | 128), null !== s && (_$i < _$t && (n += e.substring(_$i, _$t)), n += s, _$i = _$t = _$o + 1);
                        }
                        return _$i < _$t && (n += e.substring(_$i, e.length)), n;
                    }, O.base64Encode = function(e) {
                        var _$t, n, _$i, r, _$o = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=", a = 0, s = 0, c = "", u = [];
                        if (!e) return e;
                        for(e = O.utf8Encode(e); _$t = (r = e.charCodeAt(a++) << 16 | e.charCodeAt(a++) << 8 | e.charCodeAt(a++)) >> 12 & 63, n = r >> 6 & 63, _$i = 63 & r, u[s++] = _$o.charAt(r >> 18 & 63) + _$o.charAt(_$t) + _$o.charAt(n) + _$o.charAt(_$i), a < e.length;);
                        switch(c = u.join(""), e.length % 3){
                            case 1:
                                c = c.slice(0, -2) + "==";
                                break;
                            case 2:
                                c = c.slice(0, -1) + "=";
                        }
                        return c;
                    }, O.encodeDates = function(e) {
                        return O.each(e, function(t, n) {
                            if (O.isDate(t)) e[n] = O.formatDate(t);
                            else if (O.isObject(t)) e[n] = O.encodeDates(t);
                            else if (O.isArray(t)) for(var _$i = 0; _$i < t.length; _$i++)O.isDate(t[_$i]) && (e[n][_$i] = O.formatDate(t[_$i]));
                        }), e;
                    }, O.formatDate = function(e) {
                        function t(e) {
                            return e < 10 ? "0" + e : e;
                        }
                        return e.getFullYear() + "-" + t(e.getMonth() + 1) + "-" + t(e.getDate()) + " " + t(e.getHours()) + ":" + t(e.getMinutes()) + ":" + t(e.getSeconds()) + "." + ((e = e.getMilliseconds()) < 100 && 9 < e ? "0" + e : e < 10 ? "00" + e : e);
                    }, O.searchObjDate = function(e) {
                        try {
                            (O.isObject(e) || O.isArray(e)) && O.each(e, function(t, n) {
                                O.isObject(t) || O.isArray(t) ? O.searchObjDate(e[n]) : O.isDate(t) && (e[n] = O.formatDate(t));
                            });
                        } catch (N) {
                            j.warn(N);
                        }
                    }, O.UUID = function() {
                        var _$e = (new Date).getTime();
                        return String(Math.random()).replace(".", "").slice(1, 11) + "-" + _$e;
                    }, O.UUIDv4 = function() {
                        return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(e) {
                            var _$t = 16 * Math.random() | 0;
                            return ("x" === e ? _$t : 3 & _$t | 8).toString(16);
                        });
                    }, O.setMpPlatform = function(e) {
                        O.mpPlatform = e;
                    }, O.getMpPlatform = function() {
                        return O.mpPlatform;
                    }, O.createExtraHeaders = function(e) {
                        return {
                            GE_LIB: y.LIB_NAME,
                            GE_LIB_VERSION: y.LIB_VERSION,
                            GE_TOKEN: e
                        };
                    }, O.checkAppId = function(e) {
                        if ("number" == typeof e) e = String(e);
                        else if ("string" != typeof e) return "";
                        return e.replace(/\s*/g, "");
                    }, O.checkUrl = function(e) {
                        return e = e.replace(/\s*/g, ""), O.url("basic", e);
                    }, O.url = function(e, t) {
                        var n, _$i = {};
                        if ("tld?" === e) return U();
                        if (t = t || window.location.toString(), !e) return t;
                        if (e = e.toString(), t.match(/^mailto:([^/].+)/)) n = t.match(/^mailto:([^/].+)/), _$i.protocol = "mailto", _$i.email = n[1];
                        else {
                            if ((t = t.match(/(.*?)\/#!(.*)/) ? (n = t.match(/(.*?)\/#!(.*)/))[1] + n[2] : t).match(/(.*?)#(.*)/) && (n = t.match(/(.*?)#(.*)/), _$i.hash = n[2], t = n[1]), _$i.hash && e.match(/^#/)) return F(e, _$i.hash);
                            if (t.match(/(.*?)\?(.*)/) && (n = t.match(/(.*?)\?(.*)/), _$i.query = n[2], t = n[1]), _$i.query && e.match(/^\?/)) return F(e, _$i.query);
                            if (t.match(/(.*?):?\/\/(.*)/) && (n = t.match(/(.*?):?\/\/(.*)/), _$i.protocol = n[1].toLowerCase(), t = n[2]), t.match(/(.*?)(\/.*)/) && (n = t.match(/(.*?)(\/.*)/), _$i.path = n[2], t = n[1]), _$i.path = (_$i.path || "").replace(/^([^/])/, "/$1").replace(/\/$/, ""), (e = e.match(/^[-0-9]+$/) ? e.replace(/^([^/])/, "/$1") : e).match(/^\//)) return q(e, _$i.path.substring(1));
                            if ((n = (n = q("/-1", _$i.path.substring(1))) && n.match(/(.*?)\.(.*)/)) && (_$i.file = n[0], _$i.filename = n[1], _$i.fileext = n[2]), t.match(/(.*):([0-9]+)$/) && (n = t.match(/(.*):([0-9]+)$/), _$i.port = n[2], t = n[1]), t.match(/(.*?)@(.*)/) && (n = t.match(/(.*?)@(.*)/), _$i.auth = n[1], t = n[2]), _$i.auth && (n = _$i.auth.match(/(.*):(.*)/), _$i.user = n ? n[1] : _$i.auth, _$i.pass = n ? n[2] : void 0), _$i.hostname = t.toLowerCase(), "." === e.charAt(0)) return q(e, _$i.hostname);
                            U() && (n = _$i.hostname.match(U())) && (_$i.tld = n[3], _$i.domain = n[2] ? n[2] + "." + n[3] : void 0, _$i.sub = n[1] || void 0), t = _$i.port ? ":" + _$i.port : "", _$i.protocol = _$i.protocol || window.location.protocol.replace(":", ""), _$i.port = _$i.port || ("https" === _$i.protocol ? "443" : "80"), _$i.protocol = _$i.protocol || ("443" === _$i.port ? "https" : "http"), _$i.basic = _$i.protocol + "://" + _$i.hostname + t;
                        }
                        return e in _$i ? _$i[e] : "{}" === e ? _$i : "";
                    }, O.createString = function(e) {
                        for(var _$t = e, n = Math.random().toString(36).substr(2); n.length < _$t;)n += Math.random().toString(36).substr(2);
                        return n.substr(0, e);
                    }, O.createAesKey = function() {
                        return O.createString(16);
                    }, O.reSetAdParams = function(e) {
                        var _$t = e.ad_params;
                        if (_$t) try {
                            var n = O.decodeURIComponent(_$t), _$i = JSON.parse(n), r = {
                                log_extra: {}
                            };
                            try {
                                var _$o = _$i.log_extra.req_id;
                                r.log_extra.req_id = _$o;
                            } catch (e) {}
                            try {
                                var a = _$i.log_extra.advertiser_id;
                                r.log_extra.advertiser_id = a;
                            } catch (e) {}
                            var s = JSON.stringify(r), c = O.encodeURIComponent(s);
                            e.ad_params = c;
                        } catch (e) {}
                    }, O.setQuery = function(e) {
                        try {
                            if (!O.isObject(e)) return "";
                            O.reSetAdParams(e);
                            var _$t, n = P.getConfig().persistenceNameOld.includes("GravityEngine_ali"), _$i = [];
                            for(_$t in e)(n || e.hasOwnProperty(_$t)) && _$i.push(encodeURIComponent(_$t) + "=" + encodeURIComponent(e[_$t]));
                            return _$i.join("&");
                        } catch (e) {
                            return "";
                        }
                    }, O.generateEncryptyData = function(e, t) {
                        if (void 0 !== t) {
                            var n = t.publicKey;
                            if (t = t.version, void 0 !== n && void 0 !== t && "undefined" != typeof CryptoJS && "undefined" != typeof JSEncrypt) {
                                var _$i = O.createAesKey();
                                try {
                                    var r = CryptoJS.enc.Utf8.parse(_$i), _$o = CryptoJS.enc.Utf8.parse(JSON.stringify(e)), a = O.isUndefined(CryptoJS.pad.Pkcs7) ? CryptoJS.pad.PKCS7 : CryptoJS.pad.Pkcs7, s = CryptoJS.AES.encrypt(_$o, r, {
                                        mode: CryptoJS.mode.ECB,
                                        padding: a
                                    }).toString(), c = new JSEncrypt, u = (c.setPublicKey(n), c.encrypt(_$i));
                                    return !1 === u ? (j.warn("\u79c1\u94a5\u52a0\u5bc6\u5931\u8d25\uff0c\u8fd4\u56de\u539f\u6570\u636e"), e) : {
                                        pkv: t,
                                        ekey: u,
                                        payload: s
                                    };
                                } catch (e) {
                                    j.warn("\u6570\u636e\u52a0\u5bc6\u5931\u8d25\uff0c\u8fd4\u56de\u539f\u6570\u636e: " + e);
                                }
                            }
                        }
                        return e;
                    }, O.normalizeError = function(e) {
                        try {
                            return _instanceof._(e, Error) ? e.stack || e.message || JSON.stringify(e) : "string" == typeof e ? e : "number" == typeof e || "boolean" == typeof e || "bigint" == (typeof e === "undefined" ? "undefined" : _type_of._(e)) || null == e ? String(e) : JSON.stringify(e);
                        } catch (N) {
                            try {
                                return Object.prototype.toString.call(e) + " (stringify failed)";
                            } catch (N) {
                                return "Unknown error";
                            }
                        }
                    };
                    var j = "object" === o(j) ? j : {}, $ = (j.info = function() {
                        if ("object" === ("undefined" == typeof console ? "undefined" : o(console)) && console.log && j.enabled) try {
                            return console.log.apply(console, arguments);
                        } catch (N) {
                            console.log(arguments[0]);
                        }
                    }, j.warn = function() {
                        if ("object" === ("undefined" == typeof console ? "undefined" : o(console)) && console.log && j.enabled) try {
                            return console.warn.apply(console, arguments);
                        } catch (N) {
                            console.warn(arguments[0]);
                        }
                    }, j.tencentSdkLog = function(e) {
                        console.log("\u89e6\u53d1tencentSDK\uff1a", e);
                    }, /^\$?[a-zA-Z][a-zA-Z0-9_]{0,49}$/), G = function() {
                        function e() {
                            c(this, e);
                        }
                        return l(e, null, [
                            {
                                key: "stripProperties",
                                value: function value(e) {
                                    return O.isObject(e) && O.each(e, function(e, t) {
                                        O.isString(e) || O.isNumber(e) || O.isDate(e) || O.isBoolean(e) || O.isArray(e) || O.isObject(e) || j.warn("Your data -", t, e, "- format does not meet requirements and may not be stored correctly. Attribute values only support String, Number, Date, Boolean, Array, Object");
                                    }), e;
                                }
                            },
                            {
                                key: "_checkPropertiesKey",
                                value: function value(e) {
                                    var _$t = !0;
                                    return O.each(e, function(e, n) {
                                        $.test(n) || (j.warn("Invalid KEY: " + n), _$t = !1);
                                    }), _$t;
                                }
                            },
                            {
                                key: "event",
                                value: function value(e) {
                                    return !(!O.isString(e) || !$.test(e)) || (j.warn("Check the parameter format. The eventName must start with an English letter and contain no more than 50 characters including letters, digits, and underscores: " + e), !1);
                                }
                            },
                            {
                                key: "propertyName",
                                value: function value(e) {
                                    return !(!O.isString(e) || !$.test(e)) || (j.warn("Check the parameter format. PropertyName must start with a letter and contain letters, digits, and underscores (_). The value is a string of no more than 50 characters: " + e), !1);
                                }
                            },
                            {
                                key: "properties",
                                value: function value(e) {
                                    return this.stripProperties(e), !(e && (O.isObject(e) ? !this._checkPropertiesKey(e) && (j.warn("Check the parameter format. The properties key must start with a letter, contain digits, letters, and underscores (_), and contain a maximum of 50 characters"), 1) : (j.warn("properties can be none, but it must be an object"), 1)));
                                }
                            },
                            {
                                key: "propertiesMust",
                                value: function value(e) {
                                    return this.stripProperties(e), void 0 === e || !O.isObject(e) || O.isEmptyObject(e) ? (j.warn("properties must be an object with a value"), !1) : !!this._checkPropertiesKey(e) || (j.warn("Check the parameter format. The properties key must start with a letter, contain digits, letters, and underscores (_), and contain a maximum of 50 characters"), !1);
                                }
                            },
                            {
                                key: "userId",
                                value: function value(e) {
                                    return !(!O.isString(e) || !/^.{1,64}$/.test(e)) || (j.warn("The user ID must be a string of less than 64 characters and cannot be null"), !1);
                                }
                            },
                            {
                                key: "userAddProperties",
                                value: function value(e) {
                                    if (!this.propertiesMust(e)) return !1;
                                    for(var _$t in e)if (!O.isNumber(e[_$t])) return j.warn("The attributes of userAdd need to be Number"), !1;
                                    return !0;
                                }
                            },
                            {
                                key: "userAppendProperties",
                                value: function value(e) {
                                    if (!this.propertiesMust(e)) return !1;
                                    for(var _$t in e)if (!O.isArray(e[_$t])) return j.warn("The attribute of userAppend must be Array"), !1;
                                    return !0;
                                }
                            }
                        ]), e;
                    }();
                    function B(e, t, n) {
                        return (t = ie(t)) in e ? Object.defineProperty(e, t, {
                            value: n,
                            enumerable: !0,
                            configurable: !0,
                            writable: !0
                        }) : e[t] = n, e;
                    }
                    function J(e) {
                        return function(e) {
                            if (Array.isArray(e)) return W(e);
                        }(e) || function() {
                            if ("undefined" != typeof Symbol && null != e[Symbol.iterator] || null != e["@@iterator"]) return Array.from(e);
                        }() || V(e) || function() {
                            throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
                        }();
                    }
                    function V(e, t) {
                        var n;
                        if (e) return "string" == typeof e ? W(e, t) : "Map" === (n = "Object" === (n = Object.prototype.toString.call(e).slice(8, -1)) && e.constructor ? e.constructor.name : n) || "Set" === n ? Array.from(e) : "Arguments" === n || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? W(e, t) : void 0;
                    }
                    function W(e, t) {
                        (null == t || t > e.length) && (t = e.length);
                        for(var n = 0, _$i = new Array(t); n < t; n++)_$i[n] = e[n];
                        return _$i;
                    }
                    function H(e, t) {
                        if ("function" != typeof t && null !== t) throw new TypeError("Super expression must either be null or a function");
                        e.prototype = Object.create(t && t.prototype, {
                            constructor: {
                                value: e,
                                writable: !0,
                                configurable: !0
                            }
                        }), Object.defineProperty(e, "prototype", {
                            writable: !1
                        }), t && Y(e, t);
                    }
                    function Y(e, t) {
                        return (Y = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
                            return e.__proto__ = t, e;
                        })(e, t);
                    }
                    function z(e) {
                        var _$t = function() {
                            if ("undefined" == typeof Reflect || !Reflect.construct) return !1;
                            if (Reflect.construct.sham) return !1;
                            if ("function" == typeof Proxy) return !0;
                            try {
                                return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
                            } catch (N) {
                                return !1;
                            }
                        }();
                        return function() {
                            var n, _$i = X(e);
                            return Q(this, _$t ? (n = X(this).constructor, Reflect.construct(_$i, arguments, n)) : _$i.apply(this, arguments));
                        };
                    }
                    function Q(e, t) {
                        if (t && ("object" === Z(t) || "function" == typeof t)) return t;
                        if (void 0 !== t) throw new TypeError("Derived constructors may only return object or undefined");
                        return K(e);
                    }
                    function K(e) {
                        if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
                        return e;
                    }
                    function X(e) {
                        return (X = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
                            return e.__proto__ || Object.getPrototypeOf(e);
                        })(e);
                    }
                    function Z(e) {
                        return (Z = "function" == typeof Symbol && "symbol" == o(Symbol.iterator) ? function(e) {
                            return o(e);
                        } : function(e) {
                            return e && "function" == typeof Symbol && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : o(e);
                        })(e);
                    }
                    function ee(e, t) {
                        if (!_instanceof._(e, t)) throw new TypeError("Cannot call a class as a function");
                    }
                    function te(e, t) {
                        for(var n = 0; n < t.length; n++){
                            var _$i = t[n];
                            _$i.enumerable = _$i.enumerable || !1, _$i.configurable = !0, "value" in _$i && (_$i.writable = !0), Object.defineProperty(e, ie(_$i.key), _$i);
                        }
                    }
                    function ne(e, t, n) {
                        return t && te(e.prototype, t), n && te(e, n), Object.defineProperty(e, "prototype", {
                            writable: !1
                        }), e;
                    }
                    function ie(e) {
                        return e = function(e) {
                            if ("object" !== Z(e) || null === e) return e;
                            var _$t = e[Symbol.toPrimitive];
                            if (void 0 === _$t) return String(e);
                            if ("object" !== Z(_$t = _$t.call(e, "string"))) return _$t;
                            throw new TypeError("@@toPrimitive must return a primitive value.");
                        }(e), "symbol" === Z(e) ? e : String(e);
                    }
                    var _$re, oe, ae, se, ce, ue, le, fe, he = "LOCAL_ID", pe = "CLICK_ID", de = "QUEUE_LOST_MAP", ve = "REMOTE_CONFIG", ge = "REMOTE_COMMON_CONFIG", me = "OPENID", ye = {
                        init: "init",
                        reporting: "reporting",
                        fail: "fail"
                    }, _e = {
                        maxSdkInstance: 4,
                        maxQueueLength: 500,
                        actionParamMaxLength: 1e4,
                        autoTrack: !0,
                        reportThreshold: 5,
                        reportDelay: 1,
                        inspectDelay: 30,
                        cgiBatchSize: 50,
                        requestConcurrency: 4,
                        requestTimeout: 1e4,
                        signVersion: "1.0",
                        realTimeActionList: [
                            "START_APP",
                            "REGISTER",
                            "PURCHASE"
                        ]
                    }, ke = {
                        JS_RUN_ERROR: "JS_RUN_ERROR",
                        REQUEST_ERROR: "REQUEST_ERROR",
                        REQUEST_CONFIG_ERROR: "REQUEST_CONFIG_ERROR",
                        JS_QUEUE_LOG: "JS_QUEUE_LOG",
                        PROXY_ERROR: "PROXY_ERROR",
                        PROXY_POLYFILL: "PROXY_POLYFILL",
                        QUEUE_LOST_NUM: "QUEUE_LOST_NUM",
                        REQ_TOTAL: "REQ_TOTAL",
                        SIGN_ERROR: "SIGN_ERROR"
                    }, be = "UNKNOWN", Se = "TRUE", we = "FALSE", Ae = "TICKET_INTERVAL_CHANGE", Ee = (oe = function oe(e) {
                        return "".concat("@dn-sdk/minigame", "_").concat("production", "_").concat(e);
                    }, {
                        getSync: function getSync(e) {
                            var _$t;
                            try {
                                _$t = wx.getStorageSync(oe(e));
                            } catch (e) {
                                console.error("storage get error", e);
                            }
                            return _$t;
                        },
                        setSync: function setSync(e, t) {
                            try {
                                wx.setStorageSync(oe(e), t);
                            } catch (e) {
                                return console.error("storage set error", e), !1;
                            }
                            return !0;
                        }
                    }), Ie = function Ie() {
                        var _$e, _$t, n;
                        return se || (n = (n = (_$t = (null == (_$t = void 0 === (_$t = (_$e = function() {
                            if (_$re) return _$re;
                            try {
                                return _$re = wx.getSystemInfoSync();
                            } catch (e) {
                                return {};
                            }
                        }()).system) ? "" : _$t) ? void 0 : _$t.split(" ")) || [])[0]) ? -1 < (n = (null == n ? void 0 : n.toUpperCase()) || "").indexOf("ANDROID") ? "ANDROID" : -1 < n.indexOf("IOS") ? "IOS" : -1 < n.indexOf("MAC") ? "OSX" : -1 < n.indexOf("WINDOWS") ? "WINDOWS" : be : be, _$t = !(_$t = _$t) || _$t.length <= 0 ? "" : 2 === _$t.length ? _$t[1] : 3 === _$t.length && "Windows" === _$t[0] ? "".concat(_$t[1], " ").concat(_$t[2]) : _$t[_$t.length - 1], se = {
                            benchmark_level: _$e.benchmarkLevel,
                            device_brand: _$e.brand,
                            screen_height: Math.floor(_$e.screenHeight),
                            screen_width: Math.floor(_$e.screenWidth),
                            wx_lib_version: _$e.SDKVersion,
                            wx_version: _$e.version,
                            wx_platform: _$e.platform,
                            device_model: _$e.model,
                            os: n,
                            os_version: _$t
                        }), se;
                    }, Te = function Te() {
                        try {
                            if (ae) return ae;
                            (ae = ae || Ee.getSync(he) || "") || (ae = Be(), Ee.setSync(he, ae));
                        } catch (N) {}
                        return ae;
                    }, Pe = (ue = !(ce = "unknown"), function() {
                        if (!ue) try {
                            wx.getNetworkType({
                                success: function success(e) {
                                    ce = e.networkType;
                                },
                                fail: function fail() {
                                    ce = "unknown";
                                }
                            }), wx.onNetworkStatusChange(function(e) {
                                ce = e.networkType;
                            }), ue = !0;
                        } catch (N) {}
                        return ce;
                    }), Oe = (Pe(), fe = "", function() {
                        return fe = fe || Ee.getSync(me) || "";
                    }), Ne = function Ne() {
                        if (le) return le;
                        try {
                            var _$e = wx.getAccountInfoSync();
                            return $e(_$e.miniProgram) ? le = _$e.miniProgram : {};
                        } catch (e) {
                            return {};
                        }
                    };
                    function Re(e, t) {
                        try {
                            var _$n = Ie(), _$i = Ne(), r = {
                                sdk_version: "1.5.7",
                                sdk_name: "@dn-sdk/minigame",
                                device_brand: null == _$n ? void 0 : _$n.device_brand,
                                device_model: null == _$n ? void 0 : _$n.device_model,
                                wx_version: null == _$n ? void 0 : _$n.wx_version,
                                wx_lib_version: null == _$n ? void 0 : _$n.wx_lib_version,
                                wx_platform: null == _$n ? void 0 : _$n.wx_platform,
                                os: null == _$n ? void 0 : _$n.os,
                                os_version: null == _$n ? void 0 : _$n.os_version,
                                local_id: Te(),
                                env_version: null == _$i ? void 0 : _$i.envVersion,
                                appid: null == _$i ? void 0 : _$i.appId
                            }, _$o = Object.assign(r, e);
                            wx.request({
                                url: "https://api.datanexus.qq.com/data-nexus-trace/log",
                                data: _$o,
                                method: "POST",
                                timeout: _e.requestTimeout,
                                success: function success(e) {
                                    "function" == typeof t && 200 === (null == e ? void 0 : e.statusCode) && t();
                                }
                            });
                        } catch (n) {
                            Qe.error(n);
                        }
                    }
                    ne(De, null, [
                        {
                            key: "revise",
                            value: function value(e) {
                                0 < e && !this.isRevised && (this.offsetTime = e - Date.now(), this.isRevised = !0);
                            }
                        },
                        {
                            key: "getRevisedcurrentTimeMillis",
                            value: function value() {
                                return this.isRevised ? Date.now() + this.offsetTime : -1;
                            }
                        }
                    ]);
                    var Ce = De;
                    function De() {
                        ee(this, De);
                    }
                    function xe(e) {
                        return new Promise(function(t, n) {
                            wx.request({
                                method: "POST",
                                url: "https://api.datanexus.qq.com/data-nexus-config/v1/sdk/config/get",
                                data: e,
                                timeout: _e.requestTimeout,
                                success: function success(e) {
                                    Me(e, t, "config/get", n), Ue(e);
                                },
                                fail: function fail(e) {
                                    Le(e, "config/get", n);
                                }
                            });
                        });
                    }
                    function Me(e, t, n, i) {
                        var r, _$o = null == e ? void 0 : e.statusCode, a = null == (a = null == e ? void 0 : e.data) ? void 0 : a.code;
                        200 !== _$o || 0 !== a ? (r = 200 !== _$o ? "number" == typeof _$o ? -1 * _$o : -888 : a, Re({
                            log_type: ke.REQUEST_CONFIG_ERROR,
                            message: "cgiName: ".concat(n, ", statusCode: ").concat(_$o, ", code: ").concat(a, ", traceid: ").concat(null == (n = null == e ? void 0 : e.data) ? void 0 : n.trace_id),
                            code: r
                        }), null != i && i(null == (_$o = null == e ? void 0 : e.data) ? void 0 : _$o.data)) : t(null == (a = e.data) ? void 0 : a.data);
                    }
                    function Le(e, t, n) {
                        Re({
                            log_type: ke.REQUEST_CONFIG_ERROR,
                            message: "cgiName: ".concat(t, " , message: ").concat(null == e ? void 0 : e.errMsg, " "),
                            code: "number" == typeof (null == e ? void 0 : e.errno) ? -1 * e.errno : -999
                        }), null != n && n(e);
                    }
                    function Ue(e) {
                        17266752e5 < (e = +(null == (e = null == e ? void 0 : e.header) ? void 0 : e["Server-Time"])) && Ce.revise(e);
                    }
                    function qe(e) {
                        return "[object Array]" === je.call(e);
                    }
                    function Fe(e) {
                        return "[object Function]" === je.call(e);
                    }
                    Ce.offsetTime = 0, Ce.isRevised = !1;
                    var je = Object.prototype.toString, $e = function $e(e) {
                        return "[object Object]" === je.call(e);
                    }, Ge = (new Date).getTime();
                    function Be() {
                        var _$e = (new Date).getTime(), _$t = Math.abs(1e3 * (_$e - Ge));
                        return "xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx".replace(/[xy]/g, function(n) {
                            var _$i = 16 * Math.random();
                            return 0 < _$e ? (_$i = (_$e + _$i) % 16 | 0, _$e = Math.floor(_$e / 16)) : (_$i = (_$t + _$i) % 16 | 0, _$t = Math.floor(_$t / 16)), ("x" === n ? _$i : 3 & _$i | 8).toString(16).replace(/-/g, "");
                        });
                    }
                    function Je(e, t) {
                        [
                            e,
                            t
                        ].forEach(We);
                        for(var n = Ye(e), _$i = Ye(t), r = 0; r < Math.max(n.length - 1, _$i.length - 1); r++){
                            var _$o = parseInt(n[r] || "0", 10), a = parseInt(_$i[r] || "0", 10);
                            if (a < _$o) return 1;
                            if (_$o < a) return -1;
                        }
                        if (e = n[n.length - 1], t = _$i[_$i.length - 1], e && t) for(var s = e.split(".").map(He), c = t.split(".").map(He), u = 0; u < Math.max(s.length, c.length); u++){
                            if (void 0 === s[u] || "string" == typeof c[u] && "number" == typeof s[u]) return -1;
                            if (void 0 === c[u] || "string" == typeof s[u] && "number" == typeof c[u] || s[u] > c[u]) return 1;
                            if (c[u] > s[u]) return -1;
                        }
                        else if (e || t) return e ? -1 : 1;
                        return 0;
                    }
                    var Ve = /^v?(?:\d+)(\.(?:[x*]|\d+)(\.(?:[x*]|\d+)(\.(?:[x*]|\d+))?(?:-[\da-z\-]+(?:\.[\da-z\-]+)*)?(?:\+[\da-z\-]+(?:\.[\da-z\-]+)*)?)?)?$/i, We = function We(e) {
                        if ("string" != typeof e) throw new TypeError("Invalid argument expected string");
                        if (!Ve.test(e)) throw new Error("Invalid argument not valid semver ('".concat(e, "' received)"));
                    }, He = function He(e) {
                        return isNaN(Number(e)) ? e : Number(e);
                    }, Ye = function Ye(e) {
                        var _$t = -1 === (_$t = e = e.replace(/^v/, "").replace(/\+.*$/, "")).indexOf("-") ? _$t.length : _$t.indexOf("-"), n = e.substring(0, _$t).split(".");
                        return n.push(e.substring(_$t + 1)), n;
                    };
                    function ze(e, t) {
                        return Object.prototype.hasOwnProperty.call(e, t);
                    }
                    ne(Ke, null, [
                        {
                            key: "error",
                            value: function value(e) {
                                for(var _$t, n = arguments.length, _$i = new Array(1 < n ? n - 1 : 0), r = 1; r < n; r++)_$i[r - 1] = arguments[r];
                                (_$t = console).error.apply(_$t, [
                                    "".concat("[@dn-sdk/minigame v1.5.7]", ": ").concat(e)
                                ].concat(_$i));
                            }
                        },
                        {
                            key: "info",
                            value: function value(e) {
                                for(var _$t, n = arguments.length, _$i = new Array(1 < n ? n - 1 : 0), r = 1; r < n; r++)_$i[r - 1] = arguments[r];
                                Ke.debug && (_$t = console).info.apply(_$t, [
                                    "".concat("[@dn-sdk/minigame v1.5.7]", ": ").concat(e)
                                ].concat(_$i));
                            }
                        },
                        {
                            key: "log",
                            value: function value(e) {
                                for(var _$t, n = arguments.length, _$i = new Array(1 < n ? n - 1 : 0), r = 1; r < n; r++)_$i[r - 1] = arguments[r];
                                Ke.debug && (_$t = console).log.apply(_$t, [
                                    "".concat("[@dn-sdk/minigame v1.5.7]", ": ").concat(e)
                                ].concat(_$i));
                            }
                        },
                        {
                            key: "warn",
                            value: function value(e) {
                                for(var _$t, n = arguments.length, _$i = new Array(1 < n ? n - 1 : 0), r = 1; r < n; r++)_$i[r - 1] = arguments[r];
                                (_$t = console).warn.apply(_$t, [
                                    "".concat("[@dn-sdk/minigame v1.5.7]", ": ").concat(e)
                                ].concat(_$i));
                            }
                        },
                        {
                            key: "devLog",
                            value: function value(e) {
                                for(var _$t, n = arguments.length, _$i = new Array(1 < n ? n - 1 : 0), r = 1; r < n; r++)_$i[r - 1] = arguments[r];
                                Ke.isDev && (_$t = console).log.apply(_$t, [
                                    "".concat("[@dn-sdk/minigame v1.5.7]", ": ").concat(e)
                                ].concat(_$i));
                            }
                        }
                    ]);
                    var Qe = Ke;
                    function Ke() {
                        ee(this, Ke);
                    }
                    Qe.debug = !1, Qe.isDev = !1;
                    var Xe, Ze = ne(function e() {
                        ee(this, e);
                    }), et = (Ze.hasDirectGameMask = !1, Ze.activeDuration = 0, function() {
                        if (!Xe) try {
                            var _$e = wx.getLaunchOptionsSync(), _$t = _$e.query.gdt_vid || "", n = (_$t ? Ze.hasDirectGameMask || Ee.setSync(pe, _$t) : _$t = Ee.getSync(pe) || "", JSON.stringify(_$e));
                            1e4 < n.length && (n = JSON.stringify({
                                cut: 1,
                                scene: _$e.scene
                            })), Xe = {
                                source_scene: _$e.scene,
                                pkg_channel_id: _$e.query.wxgamepro || "",
                                ad_trace_id: _$t,
                                launch_options: n,
                                channel: (_$o = null == (_$i = _$e) ? void 0 : _$i.query, $e(_$o) ? (r = "", _$o.gdt_vid || -1 < [
                                    1045,
                                    1046,
                                    1084
                                ].indexOf(null == _$i ? void 0 : _$i.scene) ? r = "TENCENT" : _$o.clue_token || _$o.clickid && _$o.item_id ? r = "BYTEDANCE" : _$o.callback && "kuaishou" === _$o.ksChannel ? r = "KUAISHOU" : _$o.bd_vid || _$o.ai && _$o.d && _$o.q && _$o.c ? r = "BAIDU" : _$o.uctrackid ? r = "ALIBABA" : (_$o.trackid || _$o.imp || -1 < [
                                    1065,
                                    1069,
                                    1194
                                ].indexOf(null == _$i ? void 0 : _$i.scene) && (_$o.callback || _$o.u)) && (r = "OTHERS"), r) : "")
                            };
                        } catch (e) {
                            Xe = {}, Qe.log("\u83b7\u53d6\u573a\u666f\u503c\u548c\u6e20\u9053\u53f7\u5931\u8d25", e);
                        }
                        var _$i, r, _$o;
                        return Xe;
                    });
                    function nt(e, t, n) {
                        var _$i = n.value;
                        return n.value = function() {
                            for(var _$n = arguments.length, r = new Array(_$n), _$o = 0; _$o < _$n; _$o++)r[_$o] = arguments[_$o];
                            try {
                                return _$i.apply(this, r);
                            } catch (n) {
                                try {
                                    Qe.error.apply(Qe, [
                                        "calling ".concat(e.constructor.name, ".").concat(t, " error with arguments")
                                    ].concat(r)), Qe.error(n);
                                    var a = {
                                        log_type: ke.JS_RUN_ERROR,
                                        message: "[safeExcutable] ".concat(e.constructor.name, ".").concat(t, ": ").concat(null == n ? void 0 : n.message),
                                        err_stack: null == n ? void 0 : n.stack
                                    };
                                    Fe(this.reportLog) ? this.reportLog(a) : Re(a);
                                } catch (a) {}
                            }
                        }, n;
                    }
                    function it(e, t, n, i) {
                        for(var r, _$o = 1 < i ? void 0 : i ? ot(t, n) : t, a = e.length - 1; 0 <= a; a--)(r = e[a]) && (_$o = (i ? r(t, n, _$o) : r(_$o)) || _$o);
                        i && _$o && rt(t, n, _$o);
                    }
                    var rt = Object.defineProperty, ot = Object.getOwnPropertyDescriptor;
                    function at(e) {
                        var _$t = e.userActionSetId;
                        e = void 0 === (e = e.maxLength) ? 500 : e, ee(this, at), this.lostActionMaps = {}, this.stack = [], this.localStorageKey = "", this.localStorageKey = "".concat("QUEUE_ACTIONS", "_").concat(null == _$t ? void 0 : _$t.toString()), this.maxLength = e, this.userActionSetId = _$t, this.setTimeStamp(), this.init();
                    }
                    function st(e, t, n, i) {
                        for(var r, _$o = 1 < i ? void 0 : i ? lt(t, n) : t, a = e.length - 1; 0 <= a; a--)(r = e[a]) && (_$o = (i ? r(t, n, _$o) : r(_$o)) || _$o);
                        i && _$o && ut(t, n, _$o);
                    }
                    ne(at, [
                        {
                            key: "getItems",
                            value: function value() {
                                return this.stack;
                            }
                        },
                        {
                            key: "getStorage",
                            value: function value() {
                                var _$e = (null == Ee ? void 0 : Ee.getSync(this.localStorageKey)) || "[]";
                                return JSON.parse(_$e);
                            }
                        },
                        {
                            key: "reportLostNum",
                            value: function value() {
                                var _$e, _$t = this, n = Object.assign({}, this.lostActionMaps), _$i = [];
                                for(_$e in n){
                                    var r = null == _$e ? void 0 : _$e.split("_");
                                    _$i.push({
                                        queue_lost_session_id: r[0],
                                        queue_lost_timestamp: r[1],
                                        queue_lost_num: n[_$e]
                                    });
                                }
                                _$i.length && (this.setTimeStamp(), _$i.forEach(function(e) {
                                    var n = Object.assign({}, {
                                        user_action_set_id: _$t.userActionSetId,
                                        log_type: ke.QUEUE_LOST_NUM
                                    }, e), _$i = null == e ? void 0 : e.queue_lost_session_id, r = (e = null == e ? void 0 : e.queue_lost_timestamp, "".concat(_$i, "_").concat(e));
                                    Re(n, function() {
                                        ze(_$t.lostActionMaps, r) && (delete _$t.lostActionMaps[r], Ee.setSync(de, JSON.stringify(_$t.lostActionMaps)));
                                    });
                                }));
                            }
                        },
                        {
                            key: "getLostMaps",
                            value: function value() {
                                return this.lostActionMaps;
                            }
                        },
                        {
                            key: "init",
                            value: function value() {
                                var _$e = this, _$t = null == (_$t = this.getStorage()) ? void 0 : _$t.map(function(e) {
                                    return e.inner_status === (null == ye ? void 0 : ye.reporting) ? Object.assign({}, e, {
                                        inner_status: null == ye ? void 0 : ye.fail,
                                        is_retry: !0,
                                        retry_count: e.retry_count + 1
                                    }) : e;
                                });
                                this.stack = _$t, this.lostActionMaps = JSON.parse(Ee.getSync(de) || "{}"), setTimeout(function() {
                                    _$e.reportLostNum();
                                }, 1e3);
                            }
                        },
                        {
                            key: "addItem",
                            value: function value(e) {
                                var _$t;
                                null != (_$t = null == this ? void 0 : this.stack) && _$t.push(e);
                            }
                        },
                        {
                            key: "removeItems",
                            value: function value(e) {
                                var _$t = null == (_$t = null == this ? void 0 : this.stack) ? void 0 : _$t.filter(function(t) {
                                    return !(null != e && e.includes(null == t ? void 0 : t.action_id));
                                });
                                this.stack = _$t;
                            }
                        },
                        {
                            key: "updateForReportFail",
                            value: function value(e) {
                                var _$t;
                                this.stack = null == (_$t = this.stack) ? void 0 : _$t.map(function(t) {
                                    return null != e && e.includes(null == t ? void 0 : t.action_id) ? Object.assign({}, t, {
                                        inner_status: null == ye ? void 0 : ye.fail,
                                        retry_count: t.retry_count + 1,
                                        is_retry: !0
                                    }) : t;
                                });
                            }
                        },
                        {
                            key: "updateForReporting",
                            value: function value(e) {
                                var _$t;
                                this.stack = null == (_$t = this.stack) ? void 0 : _$t.map(function(t) {
                                    return null != e && e.includes(null == t ? void 0 : t.action_id) ? Object.assign({}, t, {
                                        inner_status: null == ye ? void 0 : ye.reporting
                                    }) : t;
                                });
                            }
                        },
                        {
                            key: "updateAllStack",
                            value: function value(e) {
                                this.stack = e;
                            }
                        },
                        {
                            key: "updateToStorage",
                            value: function value() {
                                Ee.setSync(this.localStorageKey, JSON.stringify(this.stack));
                            }
                        },
                        {
                            key: "updateLostAction",
                            value: function value(e) {
                                var _$t;
                                e && (e = "".concat(e, "_").concat(this.timeStamp), _$t = this.lostActionMaps[e] || 0, this.lostActionMaps[e] = _$t + 1, Ee.setSync(de, JSON.stringify(this.lostActionMaps)));
                            }
                        },
                        {
                            key: "setTimeStamp",
                            value: function value() {
                                this.timeStamp = Date.now().toString();
                            }
                        }
                    ]), it([
                        nt
                    ], (N = at).prototype, "getItems", 1), it([
                        nt
                    ], N.prototype, "getStorage", 1), it([
                        nt
                    ], N.prototype, "reportLostNum", 1), it([
                        nt
                    ], N.prototype, "getLostMaps", 1), it([
                        nt
                    ], N.prototype, "init", 1), it([
                        nt
                    ], N.prototype, "addItem", 1), it([
                        nt
                    ], N.prototype, "removeItems", 1), it([
                        nt
                    ], N.prototype, "updateForReportFail", 1), it([
                        nt
                    ], N.prototype, "updateForReporting", 1), it([
                        nt
                    ], N.prototype, "updateAllStack", 1), it([
                        nt
                    ], N.prototype, "updateToStorage", 1), it([
                        nt
                    ], N.prototype, "updateLostAction", 1);
                    var ct, ut = Object.defineProperty, lt = Object.getOwnPropertyDescriptor, ft = (H(ht, N), ct = z(ht), ne(ht, [
                        {
                            key: "getReportableActions",
                            value: function value() {
                                var _$e = 0 < arguments.length && void 0 !== arguments[0] ? arguments[0] : 100, _$t = this.getItems(), n = [];
                                return null != _$t && _$t.forEach(function(t) {
                                    (null == n ? void 0 : n.length) < _$e && (null == t ? void 0 : t.inner_status) !== (null == ye ? void 0 : ye.reporting) && null != n && n.push(t);
                                }), n;
                            }
                        },
                        {
                            key: "addAction",
                            value: function value(e) {
                                var _$t, n = {
                                    code: 0,
                                    message: "\u6210\u529f",
                                    actionId: e.action_id
                                }, _$i = this.getItems();
                                return (null == _$i ? void 0 : _$i.length) >= this.maxLength ? (_$t = "\u961f\u5217\u957f\u5ea6\u8d85\u8fc7\u6700\u5927\u9650\u5236".concat(this.maxLength, "\u6761\uff0cSDK\u5c06\u6309\u7167\u884c\u4e3a\u4f18\u5148\u7ea7\u6392\u5e8f\uff0c\u4e22\u5f03\u4f18\u5148\u7ea7\u6700\u4f4e\u7684\u884c\u4e3a\u4e8b\u4ef6"), Qe.warn(_$t), Re({
                                    user_action_set_id: this.userActionSetId,
                                    log_type: ke.JS_QUEUE_LOG,
                                    message: "\u961f\u5217\u957f\u5ea6\u8d85\u8fc7\u9650\u5236"
                                }), _$t = this.sortQueue(e, _$i), Qe.debug && Qe.info("\u8d85\u8fc7".concat(this.maxLength, "\u6761\u6309\u4f18\u5148\u7ea7\u6392\u5e8f\u7684\u961f\u5217\uff1a"), _$t.concat([])), _$i = _$t.pop(), this.updateAllStack(_$t), this.updateLostAction((null == _$i ? void 0 : _$i.session_id) || ""), (null == _$i ? void 0 : _$i.action_id) === e.action_id && (n = {
                                    code: 103,
                                    message: "\u7f13\u5b58\u961f\u5217\u5df2\u6ee1\uff0c\u4e3b\u52a8\u4e22\u5f03\u884c\u4e3a"
                                })) : this.addItem(e), Ze.hasDirectGameMask || this.updateToStorage(), n;
                            }
                        },
                        {
                            key: "removeActions",
                            value: function value(e) {
                                this.removeItems(e), this.updateToStorage();
                            }
                        },
                        {
                            key: "updateActionsForReportFail",
                            value: function value(e) {
                                this.updateForReportFail(e), this.updateToStorage();
                            }
                        },
                        {
                            key: "updateActionsForReporting",
                            value: function value(e) {
                                this.updateForReporting(e), this.updateToStorage();
                            }
                        },
                        {
                            key: "getReportableActionsLength",
                            value: function value() {
                                var _$e = this.getItems().filter(function(e) {
                                    return (null == e ? void 0 : e.inner_status) !== (null == ye ? void 0 : ye.reporting);
                                });
                                return null == _$e ? void 0 : _$e.length;
                            }
                        },
                        {
                            key: "sortQueue",
                            value: function value(e, t) {
                                function n(e) {
                                    return r[e.action_id] || (r[e.action_id] = _$i.caculateWeight(_$o, e)), r[e.action_id];
                                }
                                var _$i = this, r = {}, _$o = null == e ? void 0 : e.action_time;
                                return (t = t.concat([
                                    e
                                ])).sort(function(e, t) {
                                    return n(t) - n(e);
                                });
                            }
                        },
                        {
                            key: "caculateWeight",
                            value: function value(e, t) {
                                var n = 0, _$i = (_$o = this.formatWeight(e, null == t ? void 0 : t.action_time)).ogWeight, r = _$o.sdkWeight, _$o = _$o.userWeight, a = (null != (a = this.ogEvents) && a.includes(null == t ? void 0 : t.action_type) && (n += _$i), null != t && t.is_sdk_auto_track ? n += r : n += _$o, e - (null == t ? void 0 : t.action_time) + 1);
                                return 0 < a ? n + 1 / a : n;
                            }
                        },
                        {
                            key: "formatWeight",
                            value: function value(e, t) {
                                var n = 1e3, _$i = 10, r = 100;
                                return 2592e6 < e - t && (n /= 100, _$i /= 100, r /= 100), {
                                    ogWeight: n,
                                    sdkWeight: _$i,
                                    userWeight: r
                                };
                            }
                        }
                    ]), ht);
                    function ht(e) {
                        var _$t = e.userActionSetId, n = void 0 === (n = e.maxLength) ? 500 : n;
                        return e = void 0 === (e = e.ogEvents) ? [] : e, ee(this, ht), (_$t = ct.call(this, {
                            userActionSetId: _$t,
                            maxLength: n
                        })).ogEvents = e, _$t;
                    }
                    function pt() {
                        ee(this, pt), this.events = {};
                    }
                    st([
                        nt
                    ], ft.prototype, "getReportableActions", 1), st([
                        nt
                    ], ft.prototype, "addAction", 1), st([
                        nt
                    ], ft.prototype, "removeActions", 1), st([
                        nt
                    ], ft.prototype, "updateActionsForReportFail", 1), st([
                        nt
                    ], ft.prototype, "updateActionsForReporting", 1), st([
                        nt
                    ], ft.prototype, "getReportableActionsLength", 1), st([
                        nt
                    ], ft.prototype, "sortQueue", 1), st([
                        nt
                    ], ft.prototype, "caculateWeight", 1), st([
                        nt
                    ], ft.prototype, "formatWeight", 1), ne(pt, [
                        {
                            key: "subscribe",
                            value: function value(e, t) {
                                pt.checkCallback(t), qe(this.events[e]) ? this.events[e].push(t) : this.events[e] = [
                                    t
                                ];
                            }
                        },
                        {
                            key: "once",
                            value: function value(e, t) {
                                pt.checkCallback(t), this.subscribe(this.onceEventName(e), t);
                            }
                        },
                        {
                            key: "unsubscribe",
                            value: function value(e, t) {
                                pt.checkCallback(t), qe(this.events[e]) && (this.events[e] = this.events[e].filter(function(e) {
                                    return e !== t;
                                })), qe(this.events[this.onceEventName(e)]) && (this.events[this.onceEventName(e)] = this.events[this.onceEventName(e)].filter(function(e) {
                                    return e !== t;
                                }));
                            }
                        },
                        {
                            key: "publish",
                            value: function value(e) {
                                for(var _$t = arguments.length, n = new Array(1 < _$t ? _$t - 1 : 0), _$i = 1; _$i < _$t; _$i++)n[_$i - 1] = arguments[_$i];
                                var r = Date.now();
                                qe(this.events[e]) && this.events[e].forEach(function(e) {
                                    return e.apply(void 0, [
                                        r
                                    ].concat(n));
                                }), qe(this.events[this.onceEventName(e)]) && (this.events[this.onceEventName(e)].forEach(function(e) {
                                    return e.apply(void 0, [
                                        r
                                    ].concat(n));
                                }), this.events[this.onceEventName(e)] = []);
                            }
                        },
                        {
                            key: "onceEventName",
                            value: function value(e) {
                                return "once_event_prefix_".concat(e);
                            }
                        }
                    ], [
                        {
                            key: "checkCallback",
                            value: function value(e) {
                                Fe(e) || Qe.error(pt.ERROR_CALLBACK_IS_NOT_A_FUNCTION);
                            }
                        }
                    ]), (R = pt).ERROR_CALLBACK_IS_NOT_A_FUNCTION = "callback \u4e0d\u662f\u51fd\u6570";
                    var dt = new R, vt = [
                        "REGISTER",
                        "VIEW_CONTENT",
                        "ADD_TO_CART",
                        "PURCHASE",
                        "COMPLETE_ORDER",
                        "ADD_TO_WISHLIST",
                        "START_APP",
                        "CREATE_ROLE",
                        "AUTHORIZE",
                        "TUTORIAL_FINISH",
                        "START_PAY",
                        "FINISH_PAY"
                    ], gt = (N = "FINISH_PAY", R = "START_PAY", [
                        "REGISTER",
                        "START_APP",
                        "RE_ACTIVE"
                    ]), mt = [
                        "TICKET",
                        "ENTER_FOREGROUND",
                        "ENTER_BACKGROUND"
                    ];
                    ne(Tt, [
                        {
                            key: "getChannelClaimActionList",
                            value: function value() {
                                return this.channelClaimActionList;
                            }
                        },
                        {
                            key: "getNoClaimActionList",
                            value: function value() {
                                return this.noClaimActionList;
                            }
                        },
                        {
                            key: "getRealTimeActionList",
                            value: function value() {
                                return this.realTimeActionList;
                            }
                        },
                        {
                            key: "getTicketInterval",
                            value: function value() {
                                return this.ticketInterval;
                            }
                        },
                        {
                            key: "getRequestTimeout",
                            value: function value() {
                                return this.requestTimeout;
                            }
                        },
                        {
                            key: "loadConfig",
                            value: function value() {
                                var _$e, _$t = this;
                                try {
                                    "undefined" != typeof wx && ((_$e = Ee.getSync(ge)) && this.updateConfig(_$e), xe({
                                        conf_name: "mini_game_sdk_common",
                                        conf_key: "config"
                                    }).then(function(e) {
                                        e && $e(e) && (_$t.updateConfig(e), Ee.setSync(ge, e));
                                    }));
                                } catch (e) {
                                    console.error(e);
                                }
                            }
                        },
                        {
                            key: "updateConfig",
                            value: function value(e) {
                                e.channelClaimActionList && qe(e.channelClaimActionList) && (this.channelClaimActionList = e.channelClaimActionList), e.noClaimActionList && qe(e.noClaimActionList) && (this.noClaimActionList = e.noClaimActionList), e.realTimeActionList && qe(e.realTimeActionList) && (this.realTimeActionList = e.realTimeActionList), e.ticketInterval && "number" == typeof e.ticketInterval && 1 < e.ticketInterval && e.ticketInterval !== this.ticketInterval && (this.ticketInterval = e.ticketInterval, dt.publish(Ae)), e.requestTimeout && "number" == typeof e.requestTimeout && 5e3 < e.requestTimeout && (this.requestTimeout = e.requestTimeout);
                            }
                        }
                    ]);
                    var yt, _t, kt, bt, St, wt, At = new Tt, Et = (wt = !(St = bt = kt = _t = yt = !0), function() {
                        var _$e, _$t, n;
                        wt || (wt = !0, (null == (_$e = Ee.getSync(ve)) ? void 0 : _$e.bg) === Se ? yt = !0 : (null == _$e ? void 0 : _$e.bg) === we && (yt = !1), (null == _$e ? void 0 : _$e.fg) === Se ? _t = !0 : (null == _$e ? void 0 : _$e.fg) === we && (_t = !1), (null == _$e ? void 0 : _$e.st) === Se ? kt = !0 : (null == _$e ? void 0 : _$e.st) === we && (kt = !1), (null == _$e ? void 0 : _$e.ti) === Se ? bt = !0 : (null == _$e ? void 0 : _$e.ti) === we && (bt = !1), Qe.devLog("\u5f53\u524d\u7f13\u5b58\u5f00\u5173 bgOn\uff0cfgOn\uff0cstOn\uff0ctiOn\uff1a", yt, _t, kt, bt), kt && dt.publish("START_APP"), bt && (_$t = function t() {
                            St && dt.publish("TICKET");
                        }, n = setInterval(_$t, 1e3 * At.getTicketInterval()), dt.subscribe(Ae, function() {
                            n && clearInterval(n), n = setInterval(_$t, 1e3 * At.getTicketInterval());
                        })), wx.onShow(function(e) {
                            if (St = !0, _t) {
                                var _$t = "";
                                try {
                                    1e4 < (_$t = JSON.stringify(e)).length && (_$t = JSON.stringify({
                                        cut: 1,
                                        scene: e.scene
                                    }));
                                } catch (e) {}
                                dt.publish("ENTER_FOREGROUND", {
                                    enter_options: _$t
                                });
                            }
                        }), wx.onHide(function() {
                            var _$e;
                            St = !1, yt && ((_$e = 0) !== Ze.activeDuration && (_$e = Date.now() - Ze.activeDuration, Ze.activeDuration = 0), dt.publish("ENTER_BACKGROUND", {
                                duration: 0 < _$e ? _$e : 0
                            }));
                        }));
                    }), It = "undefined" != typeof globalThis ? globalThis : "undefined" != typeof window ? window : void 0 !== e ? e : "undefined" != typeof self ? self : {};
                    function Tt() {
                        ee(this, Tt), this.channelClaimActionList = gt, this.noClaimActionList = mt, this.realTimeActionList = _e.realTimeActionList, this.ticketInterval = 60, this.requestTimeout = _e.requestTimeout, this.loadConfig();
                    }
                    function Pt(e) {
                        return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
                    }
                    var Ot, Nt = Pt(function() {
                        var _$e = null;
                        function t(e) {
                            return e && ("object" == Z(e) || "function" == typeof e);
                        }
                        function n(e) {
                            if (null !== e && !t(e)) throw new TypeError("Object prototype may only be an Object or null: " + e);
                        }
                        function i() {
                            return null;
                        }
                        var r, _$o = Object, a = !(!_$o.create && _instanceof._({
                            __proto__: null
                        }, _$o)), s = _$o.create || (a ? function(e) {
                            return n(e), {
                                __proto__: e
                            };
                        } : function(e) {
                            if (n(e), null === e) throw new SyntaxError("Native Object.create is required to create objects with null prototype");
                            function t() {}
                            return t.prototype = e, new t;
                        }), c = _$o.getPrototypeOf || ([].__proto__ === Array.prototype ? function(e) {
                            return t(e = e.__proto__) ? e : null;
                        } : i);
                        return (r = function(u, l) {
                            if (void 0 === (this && _instanceof._(this, r) ? this.constructor : void 0)) throw new TypeError("Constructor Proxy requires 'new'");
                            if (!t(u) || !t(l)) throw new TypeError("Cannot create proxy with a non-object as target or handler");
                            var f, h = function h() {}, p = (_$e = function e() {
                                u = null, h = function h(e) {
                                    throw new TypeError("Cannot perform '".concat(e, "' on a proxy that has been revoked"));
                                };
                            }, setTimeout(function() {
                                _$e = null;
                            }, 0), l);
                            for(f in l = {
                                get: null,
                                set: null,
                                apply: null,
                                construct: null
                            }, p){
                                if (!(f in l)) throw new TypeError("Proxy polyfill does not support trap '".concat(f, "'"));
                                l[f] = p[f];
                            }
                            "function" == typeof p && (l.apply = p.apply.bind(p));
                            var d, v, g = c(u), m = !1, y = !1, _ = ("function" == typeof u ? (d = function() {
                                var _$e = this && this.constructor === d, _$t = Array.prototype.slice.call(arguments);
                                return h(_$e ? "construct" : "apply"), _$e && l.construct ? l.construct.call(this, u, _$t) : !_$e && l.apply ? l.apply(u, this, _$t) : _$e ? (_$t.unshift(u), new (u.bind.apply(u, _$t))) : u.apply(this, _$t);
                            }, m = !0) : _instanceof._(u, Array) ? (d = [], y = !0) : d = a || null !== g ? s(g) : {}, l.get ? function(e) {
                                return h("get"), l.get(this, e, d);
                            } : function(e) {
                                return h("get"), this[e];
                            }), k = l.set ? function(e, t) {
                                h("set"), l.set(this, e, t, d);
                            } : function(e, t) {
                                h("set"), this[e] = t;
                            }, b = _$o.getOwnPropertyNames(u), S = {};
                            if (b.forEach(function(e) {
                                var _$t;
                                (m || y) && e in d || (_$t = {
                                    enumerable: !!_$o.getOwnPropertyDescriptor(u, e).enumerable,
                                    get: _.bind(u, e),
                                    set: k.bind(u, e)
                                }, _$o.defineProperty(d, e, _$t), S[e] = !0);
                            }), b = !0, (m || y) && (v = _$o.setPrototypeOf || ([].__proto__ === Array.prototype ? function(e, t) {
                                return n(t), e.__proto__ = t, e;
                            } : i), g && v(d, g) || (b = !1)), l.get || !b) for(var w in u)S[w] || _$o.defineProperty(d, w, {
                                get: _.bind(u, w)
                            });
                            return _$o.seal(u), _$o.seal(d), d;
                        }).revocable = function(t, n) {
                            return {
                                proxy: new r(t, n),
                                revoke: _$e
                            };
                        }, r;
                    }), Rt = {};
                    try {
                        Ot = Ot || Nt();
                    } catch (re) {
                        Lt(re);
                    }
                    function Ct(e, t, n, i) {
                        try {
                            Ot && null != e && e[t] && (e[t] = new Ot(e[t], {
                                apply: function apply(e, t, r) {
                                    i && Mt(function() {
                                        i.apply(void 0, J(r));
                                    });
                                    var _$o = !!(null != (_$o = r[0]) && _$o.success || null != (_$o = r[0]) && _$o.fail);
                                    return _$o && [
                                        "success",
                                        "fail"
                                    ].forEach(function(e) {
                                        if (r[0][e]) try {
                                            r[0][e] = new Ot(r[0][e], {
                                                apply: function apply(t, i, o) {
                                                    return Mt(function() {
                                                        n.apply(void 0, [
                                                            e,
                                                            r[0]
                                                        ].concat(J(o)));
                                                    }), t.apply(i, o);
                                                }
                                            });
                                        } catch (e) {
                                            Lt(e);
                                        }
                                    }), e = e.apply(t, r), !_$o && e && "[object Promise]" === Object.prototype.toString.call(e) ? e.then(function(e) {
                                        return Mt(function() {
                                            n("success", r[0], e);
                                        }), e;
                                    }).catch(function(e) {
                                        throw Mt(function() {
                                            n("fail", r[0], e);
                                        }), e;
                                    }) : e;
                                }
                            }));
                        } catch (e) {
                            Lt(e);
                        }
                    }
                    function Dt(e, t, n) {
                        try {
                            Ot && null != e && e[t] && (e[t] = new Ot(e[t], {
                                apply: function apply(e, t, i) {
                                    var r = "function" == typeof i[0];
                                    if (r) try {
                                        i[0] = new Ot(i[0], {
                                            apply: function apply(e, t, i) {
                                                var r = e.call.apply(e, [
                                                    t
                                                ].concat(J(i)));
                                                return Mt(function() {
                                                    n(r);
                                                }), r;
                                            }
                                        });
                                    } catch (e) {
                                        Lt(e);
                                    }
                                    var _$o = e.call.apply(e, [
                                        t
                                    ].concat(J(i)));
                                    return r || Mt(function() {
                                        n(_$o);
                                    }), _$o;
                                }
                            }));
                        } catch (e) {
                            Lt(e);
                        }
                    }
                    function xt(e, t, n, i, r) {
                        var _$o = 1 < arguments.length && void 0 !== t ? t : "", a = 2 < arguments.length ? n : void 0, s = 3 < arguments.length && void 0 !== i ? i : [], c = 4 < arguments.length ? r : void 0;
                        try {
                            Ot && null != e && e[_$o] && (e[_$o] = new Ot(e[_$o], {
                                apply: function apply(e, t, n) {
                                    var _$i = e.call.apply(e, [
                                        t
                                    ].concat(J(n)));
                                    return a && Rt[_$o] || (Mt(function() {
                                        null != c && c(_$i);
                                    }), s.forEach(function(e) {
                                        var _$t = e.eventName, _$n = e.isAsync;
                                        e = e.proxyEvent, (_$n ? Ct : Dt)(_$i, _$t, e);
                                    })), a && (Rt[_$o] = !0), _$i;
                                }
                            }));
                        } catch (e) {
                            Lt(e);
                        }
                    }
                    function Mt(e) {
                        try {
                            e();
                        } catch (e) {
                            Lt(e);
                        }
                    }
                    function Lt(e) {
                        Re({
                            log_type: ke.PROXY_ERROR,
                            message: null == e ? void 0 : e.message,
                            err_stack: null == e ? void 0 : e.stack
                        });
                    }
                    var Ut = "SHARE", qt = R, Ft = N, jt = (Jt = !1, function() {
                        Jt || (Jt = !0, Ct(wx, "login", function(e) {
                            "success" === e && dt.publish("LOGIN");
                        }), Dt(wx, "onAddToFavorites", function() {
                            dt.publish("ADD_TO_WISHLIST");
                        }), Dt(wx, "onShareTimeline", function() {
                            dt.publish(Ut, {
                                target: "TIME_LINE",
                                trigger: "MENU"
                            });
                        }), Dt(wx, "onShareAppMessage", function() {
                            dt.publish(Ut, {
                                target: "APP_MESSAGE",
                                trigger: "MENU"
                            });
                        }), Dt(wx, "shareAppMessage", function() {
                            dt.publish(Ut, {
                                target: "APP_MESSAGE",
                                trigger: "BUTTON"
                            });
                        }), xt(wx, "createGameClubButton", !1, [
                            {
                                isAsync: !1,
                                eventName: "onTap",
                                proxyEvent: function proxyEvent() {
                                    dt.publish("TAP_GAME_CLUB");
                                }
                            }
                        ], function() {
                            dt.publish("CREATE_GAME_CLUB");
                        }), xt(wx, "getGameServerManager", !0, [
                            {
                                isAsync: !0,
                                eventName: "createRoom",
                                proxyEvent: function proxyEvent(e) {
                                    "success" === e && dt.publish("CREATE_GAME_ROOM");
                                }
                            },
                            {
                                isAsync: !0,
                                eventName: "joinRoom",
                                proxyEvent: function proxyEvent(e) {
                                    "success" === e && dt.publish("JOIN_GAME_ROOM");
                                }
                            }
                        ]), Ct(wx, "requestMidasPayment", function(e, t) {
                            dt.publish(Ft, {
                                status: "success" === e ? "SUCCESS" : "FAIL",
                                quantity: (null == t ? void 0 : t.buyQuantity) || 0,
                                mode: (null == t ? void 0 : t.mode) || "",
                                platform: (null == t ? void 0 : t.platform) || "",
                                no: (null == t ? void 0 : t.outTradeNo) || "",
                                payType: "Midas"
                            });
                        }, function(e) {
                            dt.publish(qt, {
                                quantity: (null == e ? void 0 : e.buyQuantity) || 0,
                                mode: (null == e ? void 0 : e.mode) || "",
                                platform: (null == e ? void 0 : e.platform) || "",
                                no: (null == e ? void 0 : e.outTradeNo) || "",
                                payType: "Midas"
                            });
                        }), Ct(wx, "requestMidasPaymentGameItem", function(e, t) {
                            t = (t || {}).signData, dt.publish(Ft, {
                                status: "success" === e ? "SUCCESS" : "FAIL",
                                quantity: (null == t ? void 0 : t.buyQuantity) || 0,
                                mode: (null == t ? void 0 : t.mode) || "",
                                platform: (null == t ? void 0 : t.platform) || "",
                                no: (null == t ? void 0 : t.outTradeNo) || "",
                                p: (null == t ? void 0 : t.goodsPrice) || 0,
                                productId: (null == t ? void 0 : t.productId) || "",
                                payType: "MidasGameItem"
                            });
                        }, function(e) {
                            e = (e || {}).signData, dt.publish(qt, {
                                quantity: (null == e ? void 0 : e.buyQuantity) || 0,
                                mode: (null == e ? void 0 : e.mode) || "",
                                platform: (null == e ? void 0 : e.platform) || "",
                                no: (null == e ? void 0 : e.outTradeNo) || "",
                                p: (null == e ? void 0 : e.goodsPrice) || 0,
                                productId: (null == e ? void 0 : e.productId) || "",
                                payType: "MidasGameItem"
                            });
                        }));
                    }), $t = (ne(Ht, null, [
                        {
                            key: "isEmpty",
                            value: function value(e) {
                                return null == e || "string" == typeof e && "" === e.trim();
                            }
                        },
                        {
                            key: "format",
                            value: function value(e) {
                                for(var _$t = arguments.length, n = new Array(1 < _$t ? _$t - 1 : 0), _$i = 1; _$i < _$t; _$i++)n[_$i - 1] = arguments[_$i];
                                return e.replace(/\${(\d+)}/g, function(e, t) {
                                    return n[t];
                                });
                            }
                        },
                        {
                            key: "customStringify",
                            value: function value(e) {
                                var _$t = [];
                                try {
                                    return JSON.stringify(e, function(e, n) {
                                        if (void 0 === n) return "undefined";
                                        if ("object" == Z(n) && null !== n) {
                                            if (-1 !== _$t.indexOf(n)) return "[Circular]";
                                            _$t.push(n);
                                        }
                                        return "bigint" == (typeof n === "undefined" ? "undefined" : _type_of._(n)) ? n.toString() : n;
                                    });
                                } catch (e) {
                                    return "[Param Error]";
                                }
                            }
                        }
                    ]), Ht), Gt = /^([a-zA-Z][a-zA-Z\d_]{0,63})$/i, Bt = /^ams_reserved_(.*)/i;
                    ne(Wt, null, [
                        {
                            key: "validateActionType",
                            value: function value(e) {
                                return $t.isEmpty(e) ? (Qe.error(Wt.ERROR_ACTION_TYPE_NULL), !1) : !!Gt.test(e) || (Qe.error(Wt.ERROR_ACTION_TYPE_INVALID), !1);
                            }
                        },
                        {
                            key: "validateActionParam",
                            value: function value(e) {
                                if (e) {
                                    if (!$e(e)) return Qe.error(Wt.ERROR_ACTION_PARAM_IS_NOT_OBJECT), !1;
                                    for(var _$t in e){
                                        if ($t.isEmpty(_$t)) return Qe.error(Wt.ERROR_ACTION_PARAM_KEY_NULL), !1;
                                        if (!Gt.test(_$t)) return Qe.error(Wt.ERROR_ACTION_PARAM_KEY_INVALID), !1;
                                        Bt.test(_$t) && Qe.warn(Wt.WARN_ACTION_PARAM_KEY_RESERVED);
                                        var n = e[_$t];
                                        if (!Wt.isValidValue(n)) return Qe.error($t.format(Wt.ERROR_ACTION_PARAM_VALUE_INVALID, _$t, n)), !1;
                                        if (qe(n)) {
                                            if (!Wt.isValidArrayValue(n)) {
                                                for(var _$i = 0; _$i < n.length; _$i++)Qe.error($t.format(Wt.ERROR_ACTION_PARAM_VALUE_ARRAY_INVALID, _$t, $t.customStringify(n), _$i, n[_$i]));
                                                return !1;
                                            }
                                            if (!Wt.checkArrayElementTypes(n)) return Qe.error(Wt.ERROR_ACTION_PARAM_VALUE_ARRAY_TYPE_UNUNIQUE), !1;
                                        }
                                    }
                                }
                                return !0;
                            }
                        },
                        {
                            key: "isValidValue",
                            value: function value(e) {
                                return null == e || "string" == typeof e || "number" == typeof e || "boolean" == typeof e || qe(e);
                            }
                        },
                        {
                            key: "isValidArrayValue",
                            value: function value(e) {
                                for(var _$t = 0; _$t < e.length; _$t++){
                                    var n = e[_$t];
                                    if ("string" != typeof n && "number" != typeof n && "boolean" != typeof n) return !1;
                                }
                                return !0;
                            }
                        },
                        {
                            key: "checkArrayElementTypes",
                            value: function value(e) {
                                if (e && !(e.length <= 1)) {
                                    for(var _$t = Z(e[0]), n = 1; n < e.length; n++)if (Z(e[n]) !== _$t) return !1;
                                }
                                return !0;
                            }
                        }
                    ]);
                    var Jt, Vt = Wt;
                    function Wt() {
                        ee(this, Wt);
                    }
                    function Ht() {
                        ee(this, Ht);
                    }
                    function Yt(e, t) {
                        var n = (65535 & e) + (65535 & t);
                        return (e >> 16) + (t >> 16) + (n >> 16) << 16 | 65535 & n;
                    }
                    function zt(e, t, n, i, r, o) {
                        return Yt((t = Yt(Yt(t, e), Yt(i, o))) << r | t >>> 32 - r, n);
                    }
                    function Qt(e, t, n, i, r, o, a) {
                        return zt(t & n | ~t & i, e, t, r, o, a);
                    }
                    function Kt(e, t, n, i, r, o, a) {
                        return zt(t & i | n & ~i, e, t, r, o, a);
                    }
                    function Xt(e, t, n, i, r, o, a) {
                        return zt(t ^ n ^ i, e, t, r, o, a);
                    }
                    function Zt(e, t, n, i, r, o, a) {
                        return zt(n ^ (t | ~i), e, t, r, o, a);
                    }
                    function en(e, t) {
                        e[t >> 5] |= 128 << t % 32, e[14 + (t + 64 >>> 9 << 4)] = t;
                        for(var n, _$i, r, _$o, a = 1732584193, s = -271733879, c = -1732584194, u = 271733878, _$l = 0; _$l < e.length; _$l += 16)a = Qt(n = a, _$i = s, r = c, _$o = u, e[_$l], 7, -680876936), u = Qt(u, a, s, c, e[_$l + 1], 12, -389564586), c = Qt(c, u, a, s, e[_$l + 2], 17, 606105819), s = Qt(s, c, u, a, e[_$l + 3], 22, -1044525330), a = Qt(a, s, c, u, e[_$l + 4], 7, -176418897), u = Qt(u, a, s, c, e[_$l + 5], 12, 1200080426), c = Qt(c, u, a, s, e[_$l + 6], 17, -1473231341), s = Qt(s, c, u, a, e[_$l + 7], 22, -45705983), a = Qt(a, s, c, u, e[_$l + 8], 7, 1770035416), u = Qt(u, a, s, c, e[_$l + 9], 12, -1958414417), c = Qt(c, u, a, s, e[_$l + 10], 17, -42063), s = Qt(s, c, u, a, e[_$l + 11], 22, -1990404162), a = Qt(a, s, c, u, e[_$l + 12], 7, 1804603682), u = Qt(u, a, s, c, e[_$l + 13], 12, -40341101), c = Qt(c, u, a, s, e[_$l + 14], 17, -1502002290), a = Kt(a, s = Qt(s, c, u, a, e[_$l + 15], 22, 1236535329), c, u, e[_$l + 1], 5, -165796510), u = Kt(u, a, s, c, e[_$l + 6], 9, -1069501632), c = Kt(c, u, a, s, e[_$l + 11], 14, 643717713), s = Kt(s, c, u, a, e[_$l], 20, -373897302), a = Kt(a, s, c, u, e[_$l + 5], 5, -701558691), u = Kt(u, a, s, c, e[_$l + 10], 9, 38016083), c = Kt(c, u, a, s, e[_$l + 15], 14, -660478335), s = Kt(s, c, u, a, e[_$l + 4], 20, -405537848), a = Kt(a, s, c, u, e[_$l + 9], 5, 568446438), u = Kt(u, a, s, c, e[_$l + 14], 9, -1019803690), c = Kt(c, u, a, s, e[_$l + 3], 14, -187363961), s = Kt(s, c, u, a, e[_$l + 8], 20, 1163531501), a = Kt(a, s, c, u, e[_$l + 13], 5, -1444681467), u = Kt(u, a, s, c, e[_$l + 2], 9, -51403784), c = Kt(c, u, a, s, e[_$l + 7], 14, 1735328473), a = Xt(a, s = Kt(s, c, u, a, e[_$l + 12], 20, -1926607734), c, u, e[_$l + 5], 4, -378558), u = Xt(u, a, s, c, e[_$l + 8], 11, -2022574463), c = Xt(c, u, a, s, e[_$l + 11], 16, 1839030562), s = Xt(s, c, u, a, e[_$l + 14], 23, -35309556), a = Xt(a, s, c, u, e[_$l + 1], 4, -1530992060), u = Xt(u, a, s, c, e[_$l + 4], 11, 1272893353), c = Xt(c, u, a, s, e[_$l + 7], 16, -155497632), s = Xt(s, c, u, a, e[_$l + 10], 23, -1094730640), a = Xt(a, s, c, u, e[_$l + 13], 4, 681279174), u = Xt(u, a, s, c, e[_$l], 11, -358537222), c = Xt(c, u, a, s, e[_$l + 3], 16, -722521979), s = Xt(s, c, u, a, e[_$l + 6], 23, 76029189), a = Xt(a, s, c, u, e[_$l + 9], 4, -640364487), u = Xt(u, a, s, c, e[_$l + 12], 11, -421815835), c = Xt(c, u, a, s, e[_$l + 15], 16, 530742520), a = Zt(a, s = Xt(s, c, u, a, e[_$l + 2], 23, -995338651), c, u, e[_$l], 6, -198630844), u = Zt(u, a, s, c, e[_$l + 7], 10, 1126891415), c = Zt(c, u, a, s, e[_$l + 14], 15, -1416354905), s = Zt(s, c, u, a, e[_$l + 5], 21, -57434055), a = Zt(a, s, c, u, e[_$l + 12], 6, 1700485571), u = Zt(u, a, s, c, e[_$l + 3], 10, -1894986606), c = Zt(c, u, a, s, e[_$l + 10], 15, -1051523), s = Zt(s, c, u, a, e[_$l + 1], 21, -2054922799), a = Zt(a, s, c, u, e[_$l + 8], 6, 1873313359), u = Zt(u, a, s, c, e[_$l + 15], 10, -30611744), c = Zt(c, u, a, s, e[_$l + 6], 15, -1560198380), s = Zt(s, c, u, a, e[_$l + 13], 21, 1309151649), a = Zt(a, s, c, u, e[_$l + 4], 6, -145523070), u = Zt(u, a, s, c, e[_$l + 11], 10, -1120210379), c = Zt(c, u, a, s, e[_$l + 2], 15, 718787259), s = Zt(s, c, u, a, e[_$l + 9], 21, -343485551), a = Yt(a, n), s = Yt(s, _$i), c = Yt(c, r), u = Yt(u, _$o);
                        return [
                            a,
                            s,
                            c,
                            u
                        ];
                    }
                    function tn(e) {
                        for(var _$t = "", n = 32 * e.length, _$i = 0; _$i < n; _$i += 8)_$t += String.fromCharCode(e[_$i >> 5] >>> _$i % 32 & 255);
                        return _$t;
                    }
                    function nn(e) {
                        var _$t = [];
                        for(_$t[(e.length >> 2) - 1] = void 0, _$i = 0; _$i < _$t.length; _$i += 1)_$t[_$i] = 0;
                        for(var n = 8 * e.length, _$i = 0; _$i < n; _$i += 8)_$t[_$i >> 5] |= (255 & e.charCodeAt(_$i / 8)) << _$i % 32;
                        return _$t;
                    }
                    function rn(e) {
                        for(var _$t, n = "0123456789abcdef", _$i = "", r = 0; r < e.length; r += 1)_$t = e.charCodeAt(r), _$i += n.charAt(_$t >>> 4 & 15) + n.charAt(15 & _$t);
                        return _$i;
                    }
                    function on(e) {
                        return unescape(encodeURIComponent(e));
                    }
                    function an(e) {
                        return tn(en(nn(e = on(e)), 8 * e.length));
                    }
                    function sn(e, t) {
                        e = on(e), t = on(t);
                        var n, _$i = nn(e), r = [], _$o = [];
                        for(r[15] = _$o[15] = void 0, 16 < _$i.length && (_$i = en(_$i, 8 * e.length)), n = 0; n < 16; n += 1)r[n] = 909522486 ^ _$i[n], _$o[n] = 1549556828 ^ _$i[n];
                        return e = en(r.concat(nn(t)), 512 + 8 * t.length), tn(en(_$o.concat(e), 640));
                    }
                    function cn(e, t, n) {
                        return t ? n ? sn(t, e) : rn(sn(t, e)) : n ? an(e) : rn(an(e));
                    }
                    Vt.ERROR_ACTION_TYPE_NULL = "\u5728track\u65b9\u6cd5\u4e2d\uff0caction_type\u53c2\u6570\u4e0d\u80fd\u4e3a\u7a7a\uff01", Vt.ERROR_ACTION_TYPE_INVALID = "\u5728track\u65b9\u6cd5\u4e2d\uff0caction_type\u53c2\u6570\u53ea\u80fd\u5305\u542b\u5b57\u6bcd\u3001\u6570\u5b57\u548c\u4e0b\u5212\u7ebf\uff0c\u4e14\u53ea\u80fd\u4ee5\u5b57\u6bcd\u5f00\u5934\uff0c\u957f\u5ea6\u4e0d\u80fd\u8d85\u8fc764\u4e2a\u5b57\u7b26\uff01", Vt.ERROR_ACTION_PARAM_KEY_NULL = "\u5728track\u65b9\u6cd5\u4e2d\uff0caction_param\u53c2\u6570\u7684key\u4e0d\u80fd\u4e3a\u7a7a\uff01", Vt.ERROR_ACTION_PARAM_KEY_INVALID = "\u5728track\u65b9\u6cd5\u4e2d\uff0caction_param\u53c2\u6570\u7684key\u53ea\u80fd\u5305\u542b\u5b57\u6bcd\u3001\u6570\u5b57\u548c\u4e0b\u5212\u7ebf\uff0c\u4e14\u4e0d\u80fd\u4ee5\u6570\u5b57\u5f00\u5934\uff0c\u957f\u5ea6\u4e0d\u80fd\u8d85\u8fc764\u4e2a\u5b57\u7b26\uff01", Vt.WARN_ACTION_PARAM_KEY_RESERVED = "SDK\u5185\u90e8\u9884\u7559\u53c2\u6570\u7684key\u5747\u4ee5'ams_reserved_'\u5f00\u5934\uff0c\u8be5\u53c2\u6570\u7684\u503c\u4f1a\u88abSDK\u5185\u90e8\u8986\u76d6\uff0c\u8bf7\u4e0d\u8981\u4f7f\u7528\uff01", Vt.ERROR_ACTION_PARAM_VALUE_INVALID = "\u5728track\u65b9\u6cd5\u4e2d\uff0caction_param\u53c2\u6570\u7684value\u5fc5\u987b\u662fString/Number/Boolean/Array\u4e2d\u7684\u4e00\u79cd\uff01[key=${0}, value=${1}]", Vt.ERROR_ACTION_PARAM_VALUE_ARRAY_INVALID = "\u5728track\u65b9\u6cd5\u4e2d\uff0c\u5982\u679caction_param\u53c2\u6570\u4e2d\u7684\u67d0\u4e2a\u5143\u7d20\u7684value\u662fArray\uff0c\u90a3\u4e48\u8fd9\u4e2aArray\u4e2d\u7684\u6bcf\u4e2a\u5143\u7d20\u5fc5\u987b\u662fString/Number/Boolean\u4e2d\u7684\u4e00\u79cd\uff01[key=${0}, value=${1}, \u6570\u7ec4\u7684\u7b2c${2}\u4e2a\u5143\u7d20\u4e3a${3}]", Vt.ERROR_ACTION_PARAM_VALUE_ARRAY_TYPE_UNUNIQUE = "\u5728track\u65b9\u6cd5\u4e2d\uff0c\u5982\u679caction_param\u53c2\u6570\u4e2d\u7684\u67d0\u4e2a\u5143\u7d20\u7684value\u662fArray\uff0c\u90a3\u4e48\u8fd9\u4e2aArray\u4e2d\u6240\u6709\u5143\u7d20\u7684\u7c7b\u578b\u5fc5\u987b\u662f\u540c\u4e00\u79cd\uff01", Vt.ERROR_ACTION_PARAM_IS_NOT_OBJECT = "action_param \u53c2\u6570\u4e0d\u662fObject", R = It, (N = Nt = {
                        exports: {}
                    }).exports ? N.exports = cn : R.md5 = cn;
                    var un = Pt(Nt.exports);
                    function ln(e) {
                        var _$t;
                        return e.length < 2 ? (_$t = e.charCodeAt(0)) < 128 ? e : _$t < 2048 ? dn(192 | _$t >>> 6) + dn(128 | 63 & _$t) : dn(224 | _$t >>> 12 & 15) + dn(128 | _$t >>> 6 & 63) + dn(128 | 63 & _$t) : (_$t = 65536 + 1024 * (e.charCodeAt(0) - 55296) + (e.charCodeAt(1) - 56320), dn(240 | _$t >>> 18 & 7) + dn(128 | _$t >>> 12 & 63) + dn(128 | _$t >>> 6 & 63) + dn(128 | 63 & _$t));
                    }
                    function fn(e, t, n, i) {
                        for(var r, _$o = 1 < i ? void 0 : i ? kn(t, n) : t, a = e.length - 1; 0 <= a; a--)(r = e[a]) && (_$o = (i ? r(t, n, _$o) : r(_$o)) || _$o);
                        i && _$o && _n(t, n, _$o);
                    }
                    It = "function" == typeof btoa, N = "function" == typeof i, "function" == typeof TextDecoder && new TextDecoder;
                    var hn = "function" == typeof TextEncoder ? new TextEncoder : void 0, pn = Array.prototype.slice.call("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/="), dn = (pn.forEach(function(e, t) {
                        return t;
                    }), String.fromCharCode.bind(String)), vn = ("function" == typeof Uint8Array.from && Uint8Array.from.bind(Uint8Array), It ? function(e) {
                        return btoa(e);
                    } : N ? function(e) {
                        return i.from(e, "binary").toString("base64");
                    } : function(e) {
                        for(var _$t, n, _$i, r = "", _$o = e.length % 3, a = 0; a < e.length;){
                            if (255 < (_$t = e.charCodeAt(a++)) || 255 < (n = e.charCodeAt(a++)) || 255 < (_$i = e.charCodeAt(a++))) throw new TypeError("invalid character found");
                            r += pn[(_$t = _$t << 16 | n << 8 | _$i) >> 18 & 63] + pn[_$t >> 12 & 63] + pn[_$t >> 6 & 63] + pn[63 & _$t];
                        }
                        return _$o ? r.slice(0, _$o - 3) + "===".substring(_$o) : r;
                    }), gn = N ? function(e) {
                        return i.from(e).toString("base64");
                    } : function(e) {
                        for(var _$t = [], n = 0, _$i = e.length; n < _$i; n += 4096)_$t.push(dn.apply(null, e.subarray(n, n + 4096)));
                        return vn(_$t.join(""));
                    }, mn = /[\uD800-\uDBFF][\uDC00-\uDFFFF]|[^\x00-\x7F]/g, yn = N ? function(e) {
                        return i.from(e, "utf8").toString("base64");
                    } : hn ? function(e) {
                        return gn(hn.encode(e));
                    } : function(e) {
                        return vn(e.replace(mn, ln));
                    }, _n = Object.defineProperty, kn = Object.getOwnPropertyDescriptor;
                    ne(Sn, [
                        {
                            key: "batchSend",
                            value: function value() {
                                var _$e, _$t, n = this.queueManager.getReportableActions(this.reportThreshold);
                                n.length >= this.reportThreshold || (_$t = (null == (_$e = this.configManager) ? void 0 : _$e.getRealTimeActionList()) || _e.realTimeActionList, n.some(function(e) {
                                    return -1 < _$t.indexOf(e.action_type) && !e.is_retry;
                                })) ? this.executeSend() : this.triggerExecuteSend(), this.startInspectTimer();
                            }
                        },
                        {
                            key: "flushSend",
                            value: function value() {
                                this.executeSend();
                            }
                        },
                        {
                            key: "executeSend",
                            value: function value() {
                                var _$e = this;
                                if (!Ze.hasDirectGameMask) if (Sn.requestConcurrency <= Sn.currentRequestCount) this.isNeedContinueSend = !0;
                                else {
                                    this.isNeedContinueSend = !1;
                                    var _$t = (Sn.requestConcurrency - Sn.currentRequestCount) * this.cgiBatchSize, n = this.queueManager.getReportableActions(_$t), _$i = this.getBaseInfo();
                                    if (_$i.openid || _$i.unionid || (Qe.warn("\u8bf7\u5c3d\u5feb\u8c03\u7528 setOpenId \u6216 setUnionId \u65b9\u6cd5\u8bbe\u7f6e\u7528\u6237ID\uff01"), n = n.filter(function(e) {
                                        return null == e ? void 0 : e.ad_trace_id;
                                    })), !(n.length <= 0)) {
                                        _$t < this.queueManager.getReportableActionsLength() && (this.isNeedContinueSend = !0), Sn.currentRequestCount += Math.ceil(n.length / this.cgiBatchSize);
                                        for(var r = [], _$o = 0; _$o < n.length; _$o += this.cgiBatchSize){
                                            var a = this.generateActionReportParams(n.slice(_$o, _$o + this.cgiBatchSize));
                                            r.push(this.report(a));
                                        }
                                        Promise.all(r).then(function(t) {
                                            t = t.some(function(e) {
                                                return 0 <= e;
                                            }), _$e.isNeedContinueSend && t && _$e.executeSend();
                                        }).catch(function(t) {
                                            Qe.error(t), _$e.reportLog({
                                                message: "executeSend catch: ".concat(t.message),
                                                log_type: ke.JS_RUN_ERROR,
                                                err_stack: t.stack
                                            });
                                        });
                                    }
                                }
                            }
                        },
                        {
                            key: "generateActionReportParams",
                            value: function value(e) {
                                var _$t = [], n = [], _$i = this.getBaseInfo();
                                return e.forEach(function(e) {
                                    n.push(e.action_id), delete (e = Object.assign({}, e)).inner_status, _$t.push(e);
                                }), {
                                    data: {
                                        info: _$i,
                                        actions: _$t
                                    },
                                    actionIdList: n
                                };
                            }
                        },
                        {
                            key: "dealSuccessData",
                            value: function value(e, t, n) {
                                -1 < [
                                    51001,
                                    51003
                                ].indexOf(null == e ? void 0 : e.code) ? this.queueManager.updateActionsForReportFail(t) : this.queueManager.removeActions(t), 0 !== (null == e ? void 0 : e.code) && (this.reportLog({
                                    log_type: ke.REQUEST_ERROR,
                                    code: null == e ? void 0 : e.code,
                                    message: "trace_id: ".concat(null == e ? void 0 : e.trace_id, "\uff0cmsg: ").concat(null == e ? void 0 : e.message)
                                }), Qe.error("\u4e0a\u62a5\u5931\u8d25\uff1a", e)), this.doTrackCallbackFn(this.onReportComplete, e, n), -1 === [
                                    0,
                                    51001,
                                    51003
                                ].indexOf(null == e ? void 0 : e.code) && this.doTrackCallbackFn(this.onReportFail, e, n);
                            }
                        },
                        {
                            key: "dealFailData",
                            value: function value(e, t, n) {
                                this.queueManager.updateActionsForReportFail(t), this.reportLog({
                                    log_type: ke.REQUEST_ERROR,
                                    code: e.code,
                                    message: e.message
                                }), Qe.error("\u4e0a\u62a5\u5931\u8d25\uff1a", e), this.doTrackCallbackFn(this.onReportComplete, e, n);
                            }
                        },
                        {
                            key: "report",
                            value: function value(e) {
                                var _$t = this, n = e.data, _$i = e.actionIdList;
                                return this.queueManager.updateActionsForReporting(_$i), Qe.debug && (Qe.info("\u4e0a\u62a5\u884c\u4e3a\u7c7b\u578b: ", "\u3010".concat(n.actions.map(function(e) {
                                    return e.action_type;
                                }).join("\u3001"), "\u3011")), Qe.info("\u4e0a\u62a5\u8bf7\u6c42\u53c2\u6570: ", n)), new Promise(function(e) {
                                    var r, _$o, a, s, c, u = Date.now();
                                    try {
                                        var _$l = function(e) {
                                            var _$t = "", n = null == e ? void 0 : e.appid, _$i = null == e ? void 0 : e.secret_key, r = null == e ? void 0 : e.sdk_version;
                                            if (e = null == e ? void 0 : e.timestamp, n && _$i && r && e && 32 === _$i.length) for(var _$o = un(r + n + e), a = 0; a < 32; a++)_$t += (a % 2 == 0 ? _$i : _$o)[a];
                                            return _$t;
                                        }({
                                            appid: null == (c = null == n ? void 0 : n.info) ? void 0 : c.appid,
                                            secret_key: null == (r = null == n ? void 0 : n.info) ? void 0 : r.secret_key,
                                            sdk_version: null == (_$o = null == n ? void 0 : n.info) ? void 0 : _$o.sdk_version,
                                            timestamp: u
                                        }), f = function(e, t) {
                                            return 1 < arguments.length && void 0 !== t && t ? yn(e).replace(/=/g, "").replace(/[+\/]/g, function(e) {
                                                return "+" == e ? "-" : "_";
                                            }) : yn(e);
                                        }(JSON.stringify(n)), h = {
                                            "Client-Time": u,
                                            "Sign-Value": un(f + (null == (a = null == n ? void 0 : n.info) ? void 0 : a.user_action_set_id) + (null == (s = null == n ? void 0 : n.info) ? void 0 : s.secret_key) + _$l),
                                            "Sign-Version": _e.signVersion,
                                            "content-type": "text/plain;charset=UTF-8"
                                        }, p = f;
                                    } catch (l) {
                                        h = {
                                            "Client-Time": u
                                        }, p = n, _$t.reportLog({
                                            log_type: ke.SIGN_ERROR,
                                            message: "sign error msg: ".concat(null == l ? void 0 : l.message),
                                            err_stack: null == l ? void 0 : l.stack
                                        }), Qe.error(l);
                                    }
                                    wx.request({
                                        url: "https://api.datanexus.qq.com/data-nexus-cgi/miniprogram",
                                        method: "POST",
                                        timeout: (null == (c = _$t.configManager) ? void 0 : c.getRequestTimeout()) || _e.requestTimeout,
                                        header: h,
                                        data: p,
                                        success: function success(r) {
                                            Qe.devLog("\u4e0a\u62a5\u63a5\u53e3\u8fd4\u56de\u7801:", null == (_$o = null == r ? void 0 : r.data) ? void 0 : _$o.code);
                                            var _$o = (null == (_$o = null == r ? void 0 : r.header) ? void 0 : _$o["Server-Time"]) || -1;
                                            if (Ce.revise(_$o), --Sn.currentRequestCount, 200 === (null == r ? void 0 : r.statusCode)) _$t.dealSuccessData(null == r ? void 0 : r.data, _$i, n), e((null == r ? void 0 : r.data).code);
                                            else {
                                                _$o = "";
                                                try {
                                                    _$o = "object" == Z(null == r ? void 0 : r.data) ? JSON.stringify(null == r ? void 0 : r.data) : null == r ? void 0 : r.data;
                                                } catch (r) {
                                                    Qe.error(r);
                                                }
                                                r = {
                                                    code: "number" == typeof (null == r ? void 0 : r.statusCode) ? -1 * r.statusCode : -888,
                                                    message: "statusCode: ".concat(null == r ? void 0 : r.statusCode, ", data: ").concat(_$o)
                                                }, _$t.dealFailData(r, _$i, n), e(r.code);
                                            }
                                        },
                                        fail: function fail(r) {
                                            Qe.devLog("\u4e0a\u62a5\u5931\u8d25:", r), --Sn.currentRequestCount, r = {
                                                code: "number" == typeof (null == r ? void 0 : r.errno) ? -1 * r.errno : -999,
                                                message: null == r ? void 0 : r.errMsg
                                            }, _$t.dealFailData(r, _$i, n), e(r.code);
                                        }
                                    });
                                });
                            }
                        },
                        {
                            key: "startInspectTimer",
                            value: function value() {
                                var _$e = this;
                                clearTimeout(this.inspectTimer), this.inspectTimer = setTimeout(function() {
                                    Sn.requestConcurrency <= Sn.currentRequestCount && (Sn.currentRequestCount = Sn.requestConcurrency - 1), _$e.executeSend(), _$e.startInspectTimer();
                                }, 1e3 * this.inspectDelay);
                            }
                        },
                        {
                            key: "doTrackCallbackFn",
                            value: function value(e, t, n) {
                                if ("function" == typeof e) try {
                                    for(var _$i, r, _$o, a, s, c, u, _$l, f, h, p, _$d = [], v = 0; v < n.actions.length; v++)n.actions[v].is_sdk_auto_track || (r = (_$i = n.actions[v]).action_type, _$o = _$i.action_param, a = _$i.action_id, s = _$i.action_time, _$d.push({
                                        action_type: r,
                                        action_param: _$o,
                                        action_id: a,
                                        action_time: s
                                    }));
                                    _$d.length && (u = (c = n.info).user_action_set_id, _$l = c.appid, f = c.openid, h = c.unionid, p = c.user_unique_id, e({
                                        code: null == t ? void 0 : t.code,
                                        message: null == t ? void 0 : t.message,
                                        data: {
                                            actions: _$d,
                                            info: {
                                                user_action_set_id: u,
                                                appid: _$l,
                                                openid: f,
                                                unionid: h,
                                                user_unique_id: p
                                            }
                                        }
                                    }));
                                } catch (d) {
                                    Qe.error("\u8fd4\u56de\u4e0a\u62a5\u56de\u8c03\u6570\u636e\u5f02\u5e38\uff1a", d);
                                }
                            }
                        }
                    ], [
                        {
                            key: "setRequestConcurrency",
                            value: function value(e) {
                                "number" == typeof e ? e < 1 ? Qe.error("\u7f51\u7edc\u8bf7\u6c42\u6700\u5927\u5e76\u53d1\u91cf\u4e0d\u80fd\u5c0f\u4e8e1") : 10 < e ? Qe.error("\u7f51\u7edc\u8bf7\u6c42\u6700\u5927\u5e76\u53d1\u91cf\u4e0d\u80fd\u5927\u4e8e10") : Sn.requestConcurrency = e : Qe.error("\u7f51\u7edc\u8bf7\u6c42\u6700\u5927\u5e76\u53d1\u91cf\u9700\u8bbe\u7f6e\u4e3a\u6570\u5b57");
                            }
                        }
                    ]);
                    var bn = Sn;
                    function Sn(e) {
                        var _$t = this;
                        ee(this, Sn), this.cgiBatchSize = _e.cgiBatchSize, this.reportThreshold = _e.reportThreshold, this.reportDelay = _e.reportDelay, this.triggerExecuteSend = function(e, t) {
                            var n, _$i = 1 < arguments.length && void 0 !== t ? t : 0, r = [];
                            return function() {
                                for(var _$t = arguments.length, _$o = new Array(_$t), a = 0; a < _$t; a++)_$o[a] = arguments[a];
                                return clearTimeout(n), n = setTimeout(function() {
                                    var _$t = e.apply(void 0, _$o);
                                    r.forEach(function(e) {
                                        return e(_$t);
                                    }), r = [];
                                }, _$i), new Promise(function(e) {
                                    return r.push(e);
                                });
                            };
                        }(function() {
                            _$t.executeSend();
                        }, 1e3 * this.reportDelay), this.inspectDelay = _e.inspectDelay, this.inspectTimer = void 0, this.isNeedContinueSend = !1, this.getBaseInfo = e.getBaseInfo, this.reportLog = e.reportLog, this.queueManager = e.queueManager, this.configManager = e.configManager, this.onReportComplete = e.onReportComplete, this.onReportFail = e.onReportFail, this.flushSend(), this.startInspectTimer();
                    }
                    bn.currentRequestCount = 0, bn.requestConcurrency = _e.requestConcurrency, fn([
                        nt
                    ], bn.prototype, "batchSend", 1), fn([
                        nt
                    ], bn.prototype, "flushSend", 1), fn([
                        nt
                    ], bn.prototype, "executeSend", 1), ne(Nn, [
                        {
                            key: "install",
                            value: function value(e, t) {
                                function n(t) {
                                    dt.subscribe(t, function(t, n) {
                                        var _$i = 1 < arguments.length && void 0 !== n ? n : {};
                                        return function(n) {
                                            var r = 1 < arguments.length && void 0 !== arguments[1] ? arguments[1] : {};
                                            Ze.hasDirectGameMask || ("ENTER_FOREGROUND" === t && (Ze.activeDuration = Date.now()), e.track(t, Object.assign(_$i || {}, r, B(B({}, Un, !0), qn, n))));
                                        };
                                    }(t));
                                }
                                n("TICKET"), n("START_APP"), n("ENTER_FOREGROUND"), n("ENTER_BACKGROUND"), "all" === t && (n("LOGIN"), n("ADD_TO_WISHLIST"), n("SHARE"), n("CREATE_GAME_CLUB"), n("TAP_GAME_CLUB"), n("CREATE_GAME_ROOM"), n("JOIN_GAME_ROOM"), n("START_PAY"), n("FINISH_PAY"));
                            }
                        }
                    ]);
                    var wn = Nn;
                    ne(On, [
                        {
                            key: "onPurchase",
                            value: function value(e) {
                                return "number" != typeof e && Qe.warn("\u4ed8\u8d39\u91d1\u989d\u9700\u8981\u4e3a\u6570\u5b57"), e <= 0 && Qe.warn("\u4ed8\u8d39\u91d1\u989d\u9700\u8981\u5927\u4e8e0"), this.wrapTrack("PURCHASE", {
                                    value: e
                                });
                            }
                        },
                        {
                            key: "onEnterForeground",
                            value: function value() {
                                return this.wrapTrack("ENTER_FOREGROUND");
                            }
                        },
                        {
                            key: "onEnterBackground",
                            value: function value() {
                                return this.wrapTrack("ENTER_BACKGROUND");
                            }
                        },
                        {
                            key: "onAppStart",
                            value: function value() {
                                return this.wrapTrack("START_APP");
                            }
                        },
                        {
                            key: "onAppQuit",
                            value: function value() {
                                return this.wrapTrack("APP_QUIT");
                            }
                        },
                        {
                            key: "onAddToWishlist",
                            value: function value() {
                                return this.wrapTrack("ADD_TO_WISHLIST");
                            }
                        },
                        {
                            key: "wrapTrack",
                            value: function value(e, t) {
                                return this.track(e, Object.assign(t || {}, B({}, this.special_method_symbol, 1)));
                            }
                        }
                    ]), H(Pn, On), En = z(Pn), ne(Pn, [
                        {
                            key: "onRegister",
                            value: function value() {
                                return this.wrapTrack("REGISTER");
                            }
                        },
                        {
                            key: "onCreateRole",
                            value: function value(e) {
                                return e && "string" != typeof e && Qe.warn("\u89d2\u8272\u540d\u79f0\u9700\u8981\u4e3a\u5b57\u7b26\u4e32"), this.wrapTrack("CREATE_ROLE", e ? {
                                    name: e
                                } : {});
                            }
                        },
                        {
                            key: "onTutorialFinish",
                            value: function value() {
                                return this.wrapTrack("TUTORIAL_FINISH");
                            }
                        }
                    ]), R = Pn;
                    var An, En, In = "\uff08\u5982\u679c\u786e\u8ba4\u65e0\u8bef\uff0c\u8bf7\u5ffd\u7565\u8be5\u63d0\u793a\uff09", Tn = (An = [], {
                        requestActionList: function requestActionList() {
                            try {
                                xe({
                                    conf_name: "data_nexus_common",
                                    conf_key: "action_types"
                                }).then(function(e) {
                                    qe(e) && (An = e);
                                });
                            } catch (N) {
                                Qe.error(N);
                            }
                        },
                        getActionList: function getActionList() {
                            return An;
                        }
                    });
                    function Pn() {
                        return ee(this, Pn), En.apply(this, arguments);
                    }
                    function On() {
                        ee(this, On), this.special_method_symbol = Symbol("special_method_symbol");
                    }
                    function Nn() {
                        ee(this, Nn);
                    }
                    function Rn(e, t) {
                        try {
                            if (!e.is_sdk_auto_track) {
                                var _$n = e.action_type;
                                try {
                                    var _$i = Tn.getActionList();
                                    if (!_$i.includes(_$n)) {
                                        var r, _$o = function(e) {
                                            var _$t, _$n, _$i, r, _$o, a = "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"];
                                            if (a) return _$i = !(_$n = !0), {
                                                s: function s() {
                                                    a = a.call(e);
                                                },
                                                n: function n() {
                                                    var _$e = a.next();
                                                    return _$n = _$e.done, _$e;
                                                },
                                                e: function e(e) {
                                                    _$i = !0, _$t = e;
                                                },
                                                f: function f() {
                                                    try {
                                                        _$n || null == a.return || a.return();
                                                    } finally{
                                                        if (_$i) throw _$t;
                                                    }
                                                }
                                            };
                                            if (Array.isArray(e) || (a = V(e))) return a && (e = a), r = 0, {
                                                s: _$o = function o() {},
                                                n: function n() {
                                                    return r >= e.length ? {
                                                        done: !0
                                                    } : {
                                                        done: !1,
                                                        value: e[r++]
                                                    };
                                                },
                                                e: function e(e) {
                                                    throw e;
                                                },
                                                f: _$o
                                            };
                                            throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
                                        }(_$i);
                                        try {
                                            for(_$o.s(); !(r = _$o.n()).done;){
                                                var a = r.value;
                                                if (function(e, t) {
                                                    try {
                                                        if (0 === e.length) return t.length;
                                                        if (0 === t.length) return e.length;
                                                        for(var _$n = [], _$i = 0; _$i <= t.length; _$i++)_$n[_$i] = [
                                                            _$i
                                                        ];
                                                        for(var r = 0; r <= e.length; r++)_$n[0][r] = r;
                                                        for(var _$o = 1; _$o <= t.length; _$o++)for(var a = 1; a <= e.length; a++)t.charAt(_$o - 1) === e.charAt(a - 1) ? _$n[_$o][a] = _$n[_$o - 1][a - 1] : _$n[_$o][a] = Math.min(_$n[_$o - 1][a - 1] + 1, _$n[_$o][a - 1] + 1, _$n[_$o - 1][a] + 1);
                                                        return _$n[t.length][e.length];
                                                    } catch (n) {
                                                        Qe.error(n);
                                                    }
                                                }(a, _$n) <= parseInt((.3 * a.length).toString())) {
                                                    Qe.warn("\u901a\u8fc7SDK\u4e0a\u62a5\u7684".concat(_$n, "\u884c\u4e3a\u540d\u79f0\u53ef\u80fd\u6709\u8bef\uff0c\u8bf7\u68c0\u67e5\u8be5\u884c\u4e3a\u7c7b\u578b\u662f\u5426\u4e3a\u817e\u8baf\u5e7f\u544a\u63d0\u4f9b\u7684\u6807\u51c6\u884c\u4e3a\uff01").concat(In));
                                                    break;
                                                }
                                            }
                                        } catch (n) {
                                            _$o.e(n);
                                        } finally{
                                            _$o.f();
                                        }
                                    }
                                } catch (i) {
                                    Qe.error(i);
                                }
                                if ("minigame" === t) {
                                    var s, c, u, _$l = e, f = t;
                                    try {
                                        [
                                            "PURCHASE",
                                            "ADD_TO_CART"
                                        ].includes(_$l.action_type) && _$l.action_param && ze(_$l.action_param, "value") && ("number" != typeof (null == (s = _$l.action_param) ? void 0 : s.value) ? Qe.warn("\u901a\u8fc7SDK\u4e0a\u62a5\u7684".concat(_$l.action_type, "\u884c\u4e3a\u643a\u5e26\u7684\u91d1\u989d\u53c2\u6570\u9700\u8981\u4e3a\u6570\u5b57\uff01")) : (null == (c = _$l.action_param) ? void 0 : c.value) <= 0 ? Qe.warn("\u901a\u8fc7SDK\u4e0a\u62a5\u7684".concat(_$l.action_type, "\u884c\u4e3a\u643a\u5e26\u7684\u91d1\u989d\u53c2\u6570\u9700\u8981\u5927\u4e8e0\uff01")) : "minigame" === f && (null == (u = _$l.action_param) ? void 0 : u.value) < 100 && Qe.warn("\u901a\u8fc7SDK\u4e0a\u62a5\u7684".concat(_$l.action_type, "\u884c\u4e3a\u643a\u5e26\u7684\u91d1\u989d\u53c2\u6570\u53ef\u80fd\u6709\u8bef\uff0c\u91d1\u989d\u7684\u5355\u4f4d\u4e3a\u2018\u5206\u2019\uff0c\u8bf7\u68c0\u67e5\u91d1\u989d\u662f\u5426\u6b63\u786e\uff01").concat(In)));
                                    } catch (l) {
                                        Qe.error(l);
                                    }
                                } else if ("miniprogram" === t) {
                                    var h = e;
                                    try {
                                        var _$p = null == h ? void 0 : h.action_type, d = (null == h ? void 0 : h.action_param) || {};
                                        "PURCHASE" === _$p && ze(d, "value") && ("number" != typeof (null == d ? void 0 : d.value) ? Qe.warn("\u901a\u8fc7SDK\u4e0a\u62a5\u7684".concat(_$p, "\u884c\u4e3a\u643a\u5e26\u7684\u91d1\u989d\u53c2\u6570\u9700\u8981\u4e3a\u6570\u5b57\uff01")) : (null == d ? void 0 : d.value) <= 0 && Qe.warn("\u901a\u8fc7SDK\u4e0a\u62a5\u7684".concat(_$p, "\u884c\u4e3a\u643a\u5e26\u7684\u91d1\u989d\u53c2\u6570\u9700\u8981\u5927\u4e8e0\uff01")));
                                    } catch (p) {
                                        Qe.error(p);
                                    }
                                }
                            }
                        } catch (e) {
                            Qe.error(e);
                        }
                    }
                    function Cn(e) {
                        try {
                            e && !/^[a-zA-Z0-9_\-]+$/.test(e) && Qe.warn("\u901a\u8fc7SDK\u4e0a\u62a5\u7684openid\uff1a".concat(e, "\u53ef\u80fd\u6709\u8bef\uff0c\u8bf7\u68c0\u67e5openid\u662f\u5426\u6b63\u786e\uff01").concat(In));
                        } catch (e) {
                            Qe.error(e);
                        }
                    }
                    function Dn(e, t, n, i) {
                        for(var r, _$o = 1 < i ? void 0 : i ? Mn(t, n) : t, a = e.length - 1; 0 <= a; a--)(r = e[a]) && (_$o = (i ? r(t, n, _$o) : r(_$o)) || _$o);
                        i && _$o && xn(t, n, _$o);
                    }
                    var xn = Object.defineProperty, Mn = Object.getOwnPropertyDescriptor, Ln = Symbol("initializedInstance"), Un = Symbol("autoTrack"), qn = Symbol("actionTime");
                    H($n, R), Fn = z($n), ne($n, [
                        {
                            key: "getInitResult",
                            value: function value() {
                                return {
                                    inited: this.inited,
                                    initErrMsg: this.initErrMsg
                                };
                            }
                        },
                        {
                            key: "track",
                            value: function value(e, t) {
                                var n, _$i;
                                return this.inited && this.queueManage ? (_$i = Vt.validateActionType(e), n = Vt.validateActionParam(t), _$i && n ? (this.openid || this.unionid || Qe.warn("\u7f3a\u5c11 openid \u6216 unionid"), _$i = _e.actionParamMaxLength, JSON.stringify(t || {}).length > _$i ? (Qe.error("\u76d1\u6d4b\u5230\u8d85\u8fc7".concat(_$i, "\u7684\u4e0a\u62a5\u65e5\u5fd7\uff1a").concat(e, " ").concat(t)), {
                                    code: 102,
                                    message: "action_param \u53c2\u6570\u8fc7\u5927\uff0c\u4e0d\u80fd\u8d85\u8fc7 ".concat(_$i, " \u5b57\u7b26")
                                }) : (n = !(null == t || !t[Un]), _$i = this.createAction(e, t || {}, n), "release" !== (null == (e = Ne()) ? void 0 : e.envVersion) && Rn(_$i, "minigame"), t = this.queueManage.addAction(_$i), null != (n = this.actionReporter) && n.batchSend(), t)) : {
                                    code: 101,
                                    message: "action_type \u6216 action_param \u53c2\u6570\u9519\u8bef"
                                }) : (Qe.error("\u4e0a\u62a5\u5931\u8d25\uff0c\u8bf7\u5148\u5b8c\u6210\u521d\u59cb\u5316"), {
                                    code: 100,
                                    message: "\u672a\u5b8c\u6210\u521d\u59cb\u5316\u6216\u91cd\u590d\u521d\u59cb\u5316\u5bfc\u81f4\u521d\u59cb\u5316\u5931\u8d25\uff0c\u8bf7\u5148\u5b8c\u6210\u521d\u59cb\u5316"
                                });
                            }
                        },
                        {
                            key: "flush",
                            value: function value() {
                                var _$e;
                                null != (_$e = this.actionReporter) && _$e.flushSend();
                            }
                        },
                        {
                            key: "setOpenId",
                            value: function value(e) {
                                var _$t;
                                return e && "string" == typeof e ? (this.openid = e, this.gameInfo.ad_trace_id && !Ee.getSync(me) && dt.publish("START_APP"), this.flush(), this.saveValidOpenidToStorage(), "release" !== (null == (_$t = Ne()) ? void 0 : _$t.envVersion) && Cn(e), {
                                    code: 0,
                                    message: "\u6210\u529f"
                                }) : (Qe.error(_$t = "openid \u683c\u5f0f\u9519\u8bef"), {
                                    code: 101,
                                    message: _$t
                                });
                            }
                        },
                        {
                            key: "setUnionId",
                            value: function value(e) {
                                return e && "string" == typeof e ? (this.unionid = e, this.flush(), {
                                    code: 0,
                                    message: "\u6210\u529f"
                                }) : (Qe.error(e = "unionid \u683c\u5f0f\u9519\u8bef"), {
                                    code: 101,
                                    message: e
                                });
                            }
                        },
                        {
                            key: "setUserUniqueId",
                            value: function value(e) {
                                return e && "string" == typeof e ? (this.user_unique_id = e, {
                                    code: 0,
                                    message: "\u6210\u529f"
                                }) : (Qe.error(e = "user_unique_id \u683c\u5f0f\u9519\u8bef"), {
                                    code: 101,
                                    message: e
                                });
                            }
                        },
                        {
                            key: "doReportOnEnterBackground",
                            value: function value() {
                                var _$e = this;
                                wx.onHide(function() {
                                    var _$t;
                                    null != (_$t = _$e.actionReporter) && _$t.flushSend(), null != (_$t = _$e.queueManage) && _$t.reportLostNum();
                                });
                            }
                        },
                        {
                            key: "getTrackBaseInfo",
                            value: function value() {
                                var _$e, _$t, n = Ne();
                                return Object.assign({}, this.deviceInfo, (_$e = this.config, _$t = {}, [
                                    "user_action_set_id",
                                    "appid",
                                    "openid",
                                    "secret_key",
                                    "user_unique_id",
                                    "unionid"
                                ].forEach(function(n) {
                                    ze(_$e, n) && (_$t[n] = _$e[n]);
                                }), _$t), {
                                    local_id: Te(),
                                    sdk_name: this.sdk_name,
                                    sdk_version: this.sdk_version,
                                    openid: this.openid || Oe(),
                                    unionid: this.unionid,
                                    user_unique_id: this.user_unique_id,
                                    inner_param: {
                                        app_env_version: n.envVersion,
                                        app_version: n.version
                                    }
                                });
                            }
                        },
                        {
                            key: "createAction",
                            value: function value(e, t) {
                                var n = 2 < arguments.length && void 0 !== arguments[2] && arguments[2], _$i = (null != t && t[Un] && delete t[Un], Date.now());
                                return null != t && t[qn] && (_$i = null == t ? void 0 : t[qn], delete t[qn]), _$i = {
                                    action_id: Be(),
                                    action_param: t,
                                    action_time: _$i,
                                    action_type: e,
                                    is_retry: !1,
                                    is_sdk_auto_track: n,
                                    retry_count: 0,
                                    revised_action_time: Ce.getRevisedcurrentTimeMillis(),
                                    log_id: ++this.log_id,
                                    session_id: this.session_id,
                                    pkg_channel_id: this.gameInfo.pkg_channel_id,
                                    source_scene: this.gameInfo.source_scene,
                                    network_type: Pe(),
                                    ad_trace_id: this.gameInfo.ad_trace_id,
                                    channel: this.getChannelByActionType(e)
                                }, null != t && t[this.special_method_symbol] && (this.addActionInnerParam(_$i, "is_special_method", !0), delete t[this.special_method_symbol]), -1 < At.getChannelClaimActionList().indexOf(e) && this.gameInfo.launch_options && this.addActionInnerParam(_$i, "launch_options", this.gameInfo.launch_options), _$i;
                            }
                        },
                        {
                            key: "addActionInnerParam",
                            value: function value(e, t, n) {
                                e.inner_param && $e(e.inner_param) ? e.inner_param[t] = n : e.inner_param = B({}, t, n);
                            }
                        },
                        {
                            key: "getChannelByActionType",
                            value: function value(e) {
                                var _$t = "";
                                return -1 < At.getChannelClaimActionList().indexOf(e) ? _$t = this.gameInfo.channel || "" : -1 < At.getNoClaimActionList().indexOf(e) && (_$t = "UNKNOWN"), _$t;
                            }
                        },
                        {
                            key: "reportLog",
                            value: function value(e) {
                                var _$t = {
                                    user_action_set_id: null == (_$t = this.config) ? void 0 : _$t.user_action_set_id,
                                    appid: null == (_$t = this.config) ? void 0 : _$t.appid,
                                    session_id: this.session_id
                                };
                                Re(Object.assign(_$t, e));
                            }
                        },
                        {
                            key: "useAutoTrack",
                            value: function value() {
                                var _$e, _$t;
                                null != (_$e = this.config) && _$e.auto_track && (_$e = !0, (null == (_$t = Ee.getSync(ve)) ? void 0 : _$t.ap) === Se ? _$e = !0 : (null == _$t ? void 0 : _$t.ap) === we && (_$e = !1), "devtools" === Ie().wx_platform && (_$e = !0), (new wn).install(this, _$e ? "all" : "lifecycle"), Et(), _$e && jt(), this.getAutoProxyRemoteConfig());
                            }
                        },
                        {
                            key: "getAutoProxyRemoteConfig",
                            value: function value() {
                                var _$e, _$t, n = Ie();
                                n.os && n.os_version && null != (_$e = this.config) && _$e.user_action_set_id && (_$t = {
                                    conf_name: "MG",
                                    conf_param: {
                                        user_action_set_id: null == (_$e = this.config) ? void 0 : _$e.user_action_set_id,
                                        sdk_version: this.sdk_version,
                                        os_type: (null == n ? void 0 : n.os) || "",
                                        os_version: function(t) {
                                            try {
                                                return t && "string" == typeof t ? -1 === (t = t.replace(/\s/g, "")).indexOf(".") ? t : t.split(".").slice(0, 2).join(".") : "";
                                            } catch (e) {
                                                return t;
                                            }
                                        }(n.os_version),
                                        device_brand: (null == n ? void 0 : n.device_brand) || "",
                                        weixin_lib_version: (null == n ? void 0 : n.wx_lib_version) || "",
                                        weixin_version: (null == n ? void 0 : n.wx_version) || ""
                                    }
                                }, new Promise(function(e) {
                                    wx.request({
                                        method: "POST",
                                        url: "https://api.datanexus.qq.com/data-nexus-config/v1/sdk/minigame/get",
                                        data: _$t,
                                        timeout: _e.requestTimeout,
                                        success: function success(t) {
                                            Me(t, e, "minigame/get"), Ue(t);
                                        },
                                        fail: function fail(e) {
                                            Le(e, "minigame/get");
                                        }
                                    });
                                }).then(function(e) {
                                    $e(e) && Ee.setSync(ve, e);
                                }));
                            }
                        },
                        {
                            key: "saveValidOpenidToStorage",
                            value: function value() {
                                this.openid && /^[a-zA-Z0-9_-]{28,30}$/.test(this.openid) && Ee.setSync(me, this.openid);
                            }
                        },
                        {
                            key: "initDirectGameConfig",
                            value: function value() {
                                try {
                                    var _$e;
                                    Qe.log("wx.getDirectAdStatusSync\u65b9\u6cd5\u662f\u5426\u5b58\u5728\uff1a", wx.getDirectAdStatusSync), wx.getDirectAdStatusSync && (_$e = wx.getDirectAdStatusSync(), Qe.log("wx.getDirectAdStatusSync\u65b9\u6cd5\u8fd4\u56de\u7684\u503cinfo\uff1a", _$e), _$e.isInMask) && _$e.isInDirectGameAd && (Ze.hasDirectGameMask = !0, Qe.log("SDK\u521d\u59cb\u83b7\u53d6\u7684\u76f4\u73a9\u8499\u5c42\u72b6\u6001\u503c\uff1a", Ze.hasDirectGameMask));
                                } catch (e) {
                                    Qe.log("\u83b7\u53d6\u76f4\u73a9\u72b6\u6001\u5f02\u5e38\uff1a", e);
                                }
                            }
                        },
                        {
                            key: "addDirectGameStatusListener",
                            value: function value() {
                                var _$e = this;
                                try {
                                    Qe.log("wx.onDirectAdStatusChange\u65b9\u6cd5\u662f\u5426\u5b58\u5728\uff1a", wx.onDirectAdStatusChange), wx.onDirectAdStatusChange && wx.onDirectAdStatusChange(function(t) {
                                        var n = t.isInMask, _$i = t.isEndByAbnormal;
                                        Qe.log("wx.onDirectAdStatusChange\u65b9\u6cd5\u8fd4\u56de\u7684\u503cres\uff1a", t), Qe.log("\u72b6\u6001\u5207\u6362\u524d\uff0cSDK\u7684\u76f4\u73a9\u8499\u5c42\u72b6\u6001\u503c\uff1a", Ze.hasDirectGameMask), Ze.hasDirectGameMask && !n && (Ze.hasDirectGameMask = !1, Qe.log("\u72b6\u6001\u5207\u6362\u540e\uff0cSDK\u7684\u76f4\u73a9\u8499\u5c42\u72b6\u6001\u503c\uff1a", Ze.hasDirectGameMask), _$e.gameInfo.ad_trace_id && Ee.setSync(pe, _$e.gameInfo.ad_trace_id), dt.publish("START_APP", {
                                            isEndByAbnormal: !!_$i
                                        }), dt.publish("ENTER_FOREGROUND"));
                                    });
                                } catch (e) {
                                    Qe.log("\u76d1\u542c\u76f4\u73a9\u72b6\u6001\u5f02\u5e38\uff1a", e);
                                }
                            }
                        }
                    ], [
                        {
                            key: "setRequestConcurrency",
                            value: function value(e) {
                                bn.setRequestConcurrency(e);
                            }
                        },
                        {
                            key: "setDebug",
                            value: function value(e) {
                                Qe.debug = e;
                            }
                        }
                    ]);
                    var Fn, jn = $n;
                    function $n(e) {
                        var _$t, n, _$i, r, _$o, a, s;
                        return ee(this, $n), (_$t = Fn.call(this)).env = "production", _$t.sdk_version = "1.5.7", _$t.sdk_name = "@dn-sdk/minigame", _$t.deviceInfo = {}, _$t.gameInfo = {}, _$t.session_id = "", _$t.log_id = 0, _$t.inited = !1, _$t.initErrMsg = "", null != wx && wx.createCanvas ? (r = _e, $n[Ln].length >= r.maxSdkInstance ? (_$t.initErrMsg = "\u521d\u59cb\u5316\u8d85\u8fc7\u4e0a\u9650", Qe.error(_$t.initErrMsg)) : (_$i = function(e) {
                            if ($e(e)) {
                                var _$t, n = [
                                    "user_action_set_id",
                                    "secret_key",
                                    "appid",
                                    "openid",
                                    "unionid",
                                    "user_unique_id",
                                    "auto_track",
                                    "auto_attr",
                                    "on_report_fail",
                                    "on_report_complete"
                                ];
                                for(_$t in e)n.includes(_$t) || Qe.warn("Invalid property '".concat(_$t, "' found in config"));
                                return "number" != typeof e.user_action_set_id ? "user_action_set_id \u53c2\u6570\u9700\u4e3a number \u7c7b\u578b" : e.user_action_set_id <= 0 ? "user_action_set_id \u53c2\u6570\u9700\u5927\u4e8e 0" : "string" != typeof e.secret_key ? "secret_key \u53c2\u6570\u9700\u4e3a string \u7c7b\u578b" : "" === e.secret_key.trim() ? "\u7f3a\u5c11 secret_key \u53c2\u6570" : 32 !== e.secret_key.length ? "secret_key \u53c2\u6570\u9700\u4e3a 32 \u4f4d\u5b57\u7b26\u4e32" : "string" != typeof e.appid ? "appid \u53c2\u6570\u9700\u4e3a string \u7c7b\u578b" : "" !== e.appid.trim() || "\u7f3a\u5c11 appid";
                            }
                            return "\u521d\u59cb\u5316\u53c2\u6570\u9700\u4e3a object \u7c7b\u578b";
                        }(e), n = Ne(), !0 !== _$i ? (_$t.initErrMsg = _$i, Qe.error(_$i)) : (_$i = null == n ? void 0 : n.appId) && _$i !== e.appid ? (_$t.initErrMsg = "\u521d\u59cb\u5316\u4f20\u5165\u7684appid\u4e0e\u5f53\u524d\u5c0f\u6e38\u620fappid\u4e0d\u4e00\u81f4", Qe.error(_$t.initErrMsg)) : (ze(_$t.config = e, "auto_track") || (_$t.config.auto_track = _e.autoTrack), _$t.openid = e.openid, _$t.unionid = e.unionid, _$t.user_unique_id = e.user_unique_id, _$t.onReportComplete = e.on_report_complete, _$t.onReportFail = e.on_report_fail, _$t.saveValidOpenidToStorage(), _$i = e.user_action_set_id, $n[Ln].includes(_$i) ? (_$t.initErrMsg = "\u540c\u4e2a\u6570\u636e\u6e90[".concat(_$i, "]\u53ea\u80fd\u521d\u59cb\u5316\u4e00\u6b21"), Qe.error(_$t.initErrMsg), _$t.reportLog({
                            log_type: ke.JS_RUN_ERROR,
                            message: _$t.initErrMsg
                        })) : (_$t.reportLog = _$t.reportLog.bind(K(_$t)), _$t.getTrackBaseInfo = _$t.getTrackBaseInfo.bind(K(_$t)), Ze.activeDuration = Date.now(), _$t.initDirectGameConfig(), _$t.deviceInfo = Ie(), _$t.gameInfo = et(), _$t.session_id = Be(), _$t.queueManage = new ft({
                            userActionSetId: _$i,
                            maxLength: r.maxQueueLength,
                            ogEvents: vt
                        }), _$t.actionReporter = new bn({
                            getBaseInfo: _$t.getTrackBaseInfo,
                            reportLog: _$t.reportLog,
                            queueManager: _$t.queueManage,
                            configManager: At,
                            onReportComplete: _$t.onReportComplete,
                            onReportFail: _$t.onReportFail
                        }), _$t.inited = !0, $n[Ln].push(_$i), _$t.useAutoTrack(), _$t.addDirectGameStatusListener(), _$t.doReportOnEnterBackground(), "release" === (null == n ? void 0 : n.envVersion) ? Qe.info("\u521d\u59cb\u5316\u6210\u529f") : (r = {
                            conf_name: "mini_game_sdk_common",
                            conf_key: "version",
                            sdk_version: _$t.sdk_version,
                            default_download_url: "https://sr-home-1257214331.cos.ap-guangzhou.myqcloud.com/sdk/dn-sdk-minigame/dn-sdk-minigame.zip",
                            fail_handler: function fail_handler() {
                                _$t.inited = !1;
                            }
                        }, _$o = r.sdk_version, a = r.default_download_url, s = r.fail_handler, xe({
                            conf_name: r.conf_name,
                            conf_key: r.conf_key
                        }).then(function(e) {
                            var _$t, n, _$i, r;
                            if ($e(e)) return _$t = null == e ? void 0 : e.blackVersions, n = null == e ? void 0 : e.minVersion, _$i = null == e ? void 0 : e.bestVersion, e = null == e ? void 0 : e.downloadUrl, r = a, e && /^https/.test(e) && (r = e), qe(_$t) && -1 < (null == _$t ? void 0 : _$t.indexOf(_$o)) ? (null != s && s(), void Qe.error("\u521d\u59cb\u5316\u5931\u8d25\uff01\u5f53\u524dSDK\u7248\u672c\u5b58\u5728\u517c\u5bb9\u95ee\u9898\uff0c\u8bf7\u5c3d\u5feb\u5347\u7ea7\u81f3\u6700\u65b0\u7248\uff01\u4e0b\u8f7d\u5730\u5740\uff1a".concat(r))) : n && Je(_$o, n) < 0 ? (null != s && s(), void Qe.error("\u521d\u59cb\u5316\u5931\u8d25\uff01\u5f53\u524dSDK\u7248\u672c\u8fc7\u4f4e\uff0c\u8bf7\u5c3d\u5feb\u5347\u7ea7\u81f3\u6700\u65b0\u7248\uff01\u4e0b\u8f7d\u5730\u5740\uff1a".concat(r))) : (_$i && Je(_$o, _$i) < 0 && Qe.warn("\u65b0\u7248\u672cSDK\u5df2\u4e0a\u7ebf\uff0c\u5f3a\u70c8\u5efa\u8bae\u60a8\u5347\u7ea7\u81f3\u6700\u65b0\u7248\uff0c\u5c3d\u65e9\u4eab\u53d7\u65b0\u7279\u6027\uff01\u4e0b\u8f7d\u5730\u5740\uff1a".concat(r)), void Qe.info("\u521d\u59cb\u5316\u6210\u529f"));
                            Qe.info("\u521d\u59cb\u5316\u6210\u529f");
                        }).catch(function() {
                            Qe.info("\u521d\u59cb\u5316\u6210\u529f");
                        }), Tn.requestActionList(), Cn(e.openid)))))) : (_$t.initErrMsg = "\u4e0d\u652f\u6301\u975e\u5fae\u4fe1\u5c0f\u6e38\u620f\u4e2d\u4f7f\u7528", Qe.error(_$t.initErrMsg)), Q(_$t);
                    }
                    jn[Ln] = [], Dn([
                        nt
                    ], jn.prototype, "track", 1), Dn([
                        nt,
                        function(e, t, n) {
                            var _$i = n.value;
                            return n.value = function() {
                                if (this.inited) {
                                    for(var _$e = arguments.length, _$t = new Array(_$e), _$n = 0; _$n < _$e; _$n++)_$t[_$n] = arguments[_$n];
                                    return _$i.apply(this, _$t);
                                }
                                Qe.error("\u4e0a\u62a5\u5931\u8d25\uff0c\u8bf7\u5148\u5b8c\u6210\u521d\u59cb\u5316");
                            }, n;
                        }
                    ], jn.prototype, "flush", 1), Dn([
                        nt
                    ], jn.prototype, "setOpenId", 1), Dn([
                        nt
                    ], jn.prototype, "setUnionId", 1), Dn([
                        nt
                    ], jn.prototype, "setUserUniqueId", 1), Dn([
                        nt
                    ], jn.prototype, "doReportOnEnterBackground", 1), Dn([
                        nt
                    ], jn.prototype, "getTrackBaseInfo", 1), Dn([
                        nt
                    ], jn.prototype, "useAutoTrack", 1), Dn([
                        nt
                    ], jn.prototype, "initDirectGameConfig", 1), Dn([
                        nt
                    ], jn.prototype, "addDirectGameStatusListener", 1);
                    var Gn = new (function() {
                        function e() {
                            c(this, e);
                        }
                        return l(e, [
                            {
                                key: "EnqueueTrackingData",
                                value: function value(e) {
                                    var _$t = "gravity_event_" + this.EventAutoIncrementingID();
                                    return P.setStorage(_$t, JSON.stringify(e)), this.IncreaseTrackingDataID(), _$t;
                                }
                            },
                            {
                                key: "EventNumber",
                                value: function value() {
                                    return this.EventAutoIncrementingID() - this.EventIndexID();
                                }
                            },
                            {
                                key: "EventAutoIncrementingID",
                                value: function value() {
                                    var _$e = P.getStorage("Gravity_EventAutoIncrementingID") || {
                                        index: 0
                                    };
                                    return _$e && _$e.index ? _$e.index : 0;
                                }
                            },
                            {
                                key: "IncreaseTrackingDataID",
                                value: function value() {
                                    var _$e = this.EventAutoIncrementingID();
                                    _$e += 1, P.setStorage("Gravity_EventAutoIncrementingID", JSON.stringify({
                                        index: _$e
                                    }));
                                }
                            },
                            {
                                key: "EventIndexID",
                                value: function value() {
                                    var _$e = P.getStorage("Gravity_EventIndexID") || {
                                        index: 0
                                    };
                                    return _$e && _$e.index ? _$e.index : 0;
                                }
                            },
                            {
                                key: "SaveEventIndexID",
                                value: function value(e) {
                                    P.setStorage("Gravity_EventIndexID", JSON.stringify({
                                        index: e
                                    }));
                                }
                            },
                            {
                                key: "DequeueBatchTrackingData",
                                value: function value(e) {
                                    for(var _$t = [], n = this.EventIndexID(), _$i = this.EventAutoIncrementingID() - 1; _$t.length < e && n <= _$i;){
                                        var r = P.getStorage("gravity_event_" + n) || void 0;
                                        r && (r.event_list || void 0) && _$t.push(r), n++;
                                    }
                                    return _$t;
                                }
                            },
                            {
                                key: "DeleteBatchTrackingData",
                                value: function value(e) {
                                    for(var _$t = 0, n = this.EventIndexID(), _$i = this.EventAutoIncrementingID() - 1; _$t < e && n <= _$i;)P.removeStorage("gravity_event_" + n), _$t++, n++;
                                    return this.SaveEventIndexID(n), this.EventNumber();
                                }
                            },
                            {
                                key: "DeleteAllTrackingData",
                                value: function value() {
                                    var _$e = this.EventAutoIncrementingID() - this.EventIndexID();
                                    return this.DeleteBatchTrackingData(_$e), this.SaveEventIndexID(0), 0;
                                }
                            }
                        ]), e;
                    }()), Bn = function() {
                        function e(t, n, i, r, o, a, s, u) {
                            c(this, e), this.data = t, this.serverUrl = n, this.accessToken = i, this.callback = u, this.debugMode = a, this.platFormName = s, this.tryCount = O.isNumber(r) ? r : 1, this.permissionTryCount = 6, this.timeout = O.isNumber(o) ? o : 3e3, this.taClassName = "HttpTask";
                        }
                        return l(e, [
                            {
                                key: "run",
                                value: function value() {
                                    var _$e, _$t = this, n = O.createExtraHeaders(this.accessToken), _$i = (n["content-type"] = "application/json", "debug" === this.debugMode && (n["Turbo-Debug-Mode"] = 1), "GravityEngine_ali_game" === this.platFormName ? "headers" : "header"), r = (j.info("GravityAnalytics: request begin:" + this.serverUrl + "\n" + this.data), P.request((f(_$e = {
                                        url: this.serverUrl,
                                        method: "POST",
                                        data: this.data
                                    }, _$i, n), f(_$e, "success", function(e) {
                                        var n;
                                        j.info("GravityAnalytics: request end:" + _$t.serverUrl + "\n" + JSON.stringify(e)), 0 === (null == e || null == (n = e.data) ? void 0 : n.code) ? _$t.onSuccess(e) : _$t.onFailed(e);
                                    }), f(_$e, "fail", function(e) {
                                        _$t.onFailed(e);
                                    }), _$e)));
                                    setTimeout(function() {
                                        if ((O.isObject(r) || O.isPromise(r)) && O.isFunction(r.abort)) try {
                                            r.abort();
                                        } catch (e) {}
                                    }, this.timeout);
                                }
                            },
                            {
                                key: "onSuccess",
                                value: function value(e) {
                                    var _$t, n;
                                    200 === e.statusCode || 200 === e.status ? (n = "Data Verified", null != e && null != (_$t = e.data) && null != (_$t = _$t.extra) && null != (_$t = _$t.errors) && _$t.length && (n = e.data.extra.errors), this.callback({
                                        code: null == e || null == (_$t = e.data) ? void 0 : _$t.code,
                                        msg: n
                                    })) : this.callback({
                                        code: (null == e ? void 0 : e.statusCode) || -3,
                                        msg: e.statusCode
                                    });
                                }
                            },
                            {
                                key: "onFailed",
                                value: function value(e) {
                                    var _$t, n = this;
                                    0 < --this.tryCount ? setTimeout(function() {
                                        n.run();
                                    }, 1e3) : this.callback({
                                        code: -3,
                                        msg: "".concat(null == e || null == (_$t = e.data) ? void 0 : _$t.msg, "\uff1a").concat(null == e || null == (_$t = e.data) || null == (e = _$t.extra) ? void 0 : e.error)
                                    });
                                }
                            }
                        ]), e;
                    }(), Jn = new (function() {
                        function e() {
                            var _$t = this;
                            c(this, e), this.isRunning = !1, this.needNextFlush = !1, this.serverUrl = void 0, this.config = void 0, this.appId = void 0, this.hasInit = !1, this.callBackConfig = {}, this.lastSendTime = Date.now(), this.flushTimer = setInterval(function() {
                                _$t._checkFlush();
                            }, 3e4);
                        }
                        return l(e, [
                            {
                                key: "_initDefaultConfig",
                                value: function value(e, t, n) {
                                    this.serverUrl = e, this.config = n, this.appId = t, this._flush();
                                }
                            },
                            {
                                key: "_updateAppId",
                                value: function value(e) {
                                    this.appId = e, this._flush();
                                }
                            },
                            {
                                key: "_checkFlush",
                                value: function value() {
                                    var _$e, _$t = Gn.EventNumber();
                                    0 < _$t ? (_$e = !1, 3e4 <= Date.now() - this.lastSendTime && (_$e = !0), (_$e = 20 <= _$t || _$e) ? this._flush() : j.info("will up after check")) : j.info("no data need up");
                                }
                            },
                            {
                                key: "_hasInit",
                                value: function value() {
                                    return !!this.hasInit || "Y" === (P.getStorage("is_ge_registered") || "") && (this.hasInit = !0);
                                }
                            },
                            {
                                key: "_flush",
                                value: function value() {
                                    this.config && this.serverUrl && this.appId && this._hasInit() && this._runNext();
                                }
                            },
                            {
                                key: "enqueue",
                                value: function value(e, t, n, i) {
                                    this.serverUrl = t, this.config = i, this.appId = n, t = Gn.EnqueueTrackingData(e), O.isFunction(i.callback) && (this.callBackConfig[t] = i.callback), "debug" === i.debugMode || O.isFunction(i.callback) ? this._flush() : this._checkFlush();
                                }
                            },
                            {
                                key: "_runNext",
                                value: function value() {
                                    var _$e = this;
                                    if (this.isRunning) this.needNextFlush = !0;
                                    else if (this.needNextFlush = !1, !((_$o = Gn.EventNumber()) <= 0)) {
                                        this.isRunning = !0;
                                        var _$t = Gn.DequeueBatchTrackingData(50);
                                        if (0 == _$t.length) this.isRunning = !1;
                                        else {
                                            this.lastSendTime = Date.now();
                                            for(var n = _$t[0], _$i = 1; _$i < _$t.length; _$i++){
                                                var r = _$t[_$i];
                                                n.event_list = n.event_list.concat(r.event_list);
                                            }
                                            var _$o = ((_$o = (new Date).getTime()) && (n.$flush_time = _$o), n.client_id = this.appId, this.mergeCommonFields(n.event_list)), a = (n.event_list = _$o.list, n.common_properties = _$o.commonJson, this);
                                            new Bn(JSON.stringify(n), this.serverUrl, this.config.accessToken, this.config.maxRetries, this.config.sendTimeout, this.config.debugMode, this.config.platFormName, function(n) {
                                                for(var _$i = Gn.EventIndexID(), r = _$i + _$t.length - 1, _$o = _$i; _$o <= r; _$o++){
                                                    var s = "gravity_event_" + _$o, c = a.callBackConfig[s];
                                                    c && O.isFunction(c) && c(n), delete a.callBackConfig[s];
                                                }
                                                _$e.isRunning = !1, 0 === n.code && (_$i = Gn.DeleteBatchTrackingData(_$t.length), 50 == _$t.length || a.needNextFlush) && 0 < _$i && a._runNext(), j.info("code ".concat(n.code, " and msg is,"), n.msg);
                                            }).run();
                                        }
                                    }
                                }
                            },
                            {
                                key: "mergeCommonFields",
                                value: function value(e) {
                                    var _$t = {};
                                    if (Array.isArray(e) && !(e.length <= 1)) {
                                        var n, _$i = null, r = g(e);
                                        try {
                                            for(r.s(); !(n = r.n()).done;)(function() {
                                                if ((_$e = n.value) && _$e.properties) {
                                                    var _$e = Object.keys(_$e.properties), _$t = new Set(_$e);
                                                    _$i = null == _$i ? _$t : new Set(p(_$i).filter(function(e) {
                                                        return _$t.has(e);
                                                    }));
                                                }
                                            })();
                                        } catch (e) {
                                            r.e(e);
                                        } finally{
                                            r.f();
                                        }
                                        if (_$i && 0 !== _$i.size) {
                                            var _$o, a = g(e);
                                            try {
                                                for(a.s(); !(_$o = a.n()).done;){
                                                    var s = _$o.value;
                                                    if (s && s.properties) {
                                                        var c, u = g(_$i);
                                                        try {
                                                            for(u.s(); !(c = u.n()).done;){
                                                                var _$l, f, h = c.value;
                                                                h in s.properties && (_$l = s.properties[h], h in _$t ? (f = _$t[h], this.isEqual(f, _$l) && delete s.properties[h]) : (_$t[h] = _$l, delete s.properties[h]));
                                                            }
                                                        } catch (e) {
                                                            u.e(e);
                                                        } finally{
                                                            u.f();
                                                        }
                                                    }
                                                }
                                            } catch (e) {
                                                a.e(e);
                                            } finally{
                                                a.f();
                                            }
                                        }
                                    }
                                    return {
                                        commonJson: _$t,
                                        list: e
                                    };
                                }
                            },
                            {
                                key: "isEqual",
                                value: function value(e, t) {
                                    return e === t || "object" === o(e) && "object" === o(t) && JSON.stringify(e) === JSON.stringify(t);
                                }
                            }
                        ]), e;
                    }()), Vn = {
                        name: "GravityEngine",
                        is_plugin: !1,
                        maxRetries: 3,
                        sendTimeout: 5e3,
                        enablePersistence: !0,
                        asyncPersistence: !1,
                        strict: !1,
                        debugMode: "none",
                        isChina: !0,
                        autoCheckDirectAdGameStatus: !1
                    }, Wn = {
                        name: "",
                        properties: {
                            $lib_version: y.LIB_VERSION,
                            $lib: y.LIB_STACK,
                            $scene: "",
                            $today_first_scene: "",
                            $os_version: ""
                        },
                        tryToRefreshTodayFirstSceneAndResetToStorage: function tryToRefreshTodayFirstSceneAndResetToStorage() {
                            var _$e = P.getStorage(Wn.name, !1) || {}, _$t = null == _$e ? void 0 : _$e.current_first_scene_date, n = null == _$e ? void 0 : _$e.current_first_scene, _$i = (new Date).toLocaleDateString();
                            n && _$t && _$t === _$i ? Wn.properties.$today_first_scene = String(n) : (_$t = String((null == (_$t = P.getAppOptions()) ? void 0 : _$t.scene) || (null == (n = P.getAppOptions()) ? void 0 : n.from)), Wn.properties.$today_first_scene = _$t, _$e.current_first_scene = _$t, _$e.current_first_scene_date = _$i, P.setStorage(Wn.name, _$e));
                        },
                        getProperties: function getProperties() {
                            return Wn.tryToRefreshTodayFirstSceneAndResetToStorage(), this.properties;
                        },
                        getSystemInfo: function getSystemInfo(e) {
                            var _$t = this;
                            P.onNetworkStatusChange(function(e) {
                                _$t.properties.$network_type = e.networkType;
                            }), P.getNetworkType({
                                success: function success(e) {
                                    _$t.properties.$network_type = e.networkType;
                                },
                                complete: function complete() {
                                    P.getSystemInfo({
                                        success: function success(e) {
                                            j.info(JSON.stringify(e, null, 4));
                                            var n = {
                                                $manufacturer: e.brand,
                                                $brand: e.brand,
                                                $model: e.model,
                                                $screen_width: Number(e.screenWidth),
                                                $screen_height: Number(e.screenHeight),
                                                $system_language: e.language,
                                                $os: e.platform,
                                                $os_version: e.system
                                            };
                                            O.extend(_$t.properties, n), O.setMpPlatform(e.mp_platform);
                                        },
                                        complete: function complete() {
                                            e();
                                        }
                                    });
                                }
                            });
                        }
                    }, Hn = function() {
                        function e(t, n) {
                            var _$i = this;
                            c(this, e), this.enabled = t.enablePersistence, this.enabled ? (t.isChildInstance ? (this.name = t.persistenceName + "_" + t.name, this.nameOld = t.persistenceNameOld + "_" + t.name) : (this.name = t.persistenceName, this.nameOld = t.persistenceNameOld), Wn.name = this.name, t.asyncPersistence ? (this._state = {}, P.getStorage(this.name, !0, function(e) {
                                O.isEmptyObject(e) ? P.getStorage(_$i.nameOld, !0, function(e) {
                                    _$i._state = O.extend2Layers({}, e, _$i._state), _$i._init(t, n), _$i._save();
                                }) : (_$i._state = O.extend2Layers({}, e, _$i._state), _$i._init(t, n), _$i._save());
                            })) : (this._state = P.getStorage(this.name) || {}, O.isEmptyObject(this._state) && (this._state = P.getStorage(this.nameOld) || {}), this._init(t, n))) : (this._state = {}, this._init(t, n));
                        }
                        return l(e, [
                            {
                                key: "_init",
                                value: function value(e, t) {
                                    this.getDistinctId() || this.setDistinctId(O.UUID()), e.isChildInstance || this.getDeviceId() || this._setDeviceId(O.UUID()), this.initComplete = !0, "function" == typeof t && t(), this._save();
                                }
                            },
                            {
                                key: "_save",
                                value: function value() {
                                    this.enabled && this.initComplete && P.setStorage(this.name, JSON.stringify(this._state));
                                }
                            },
                            {
                                key: "_set",
                                value: function value(e, t) {
                                    var n, _$i = this;
                                    "string" == typeof e ? (n = {})[e] = t : "object" === o(e) && (n = e), O.each(n, function(e, t) {
                                        _$i._state[t] = e;
                                    }), this._save();
                                }
                            },
                            {
                                key: "_get",
                                value: function value(e) {
                                    return this._state[e];
                                }
                            },
                            {
                                key: "setEventTimer",
                                value: function value(e, t) {
                                    var n = this._state.event_timers || {};
                                    n[e] = t, this._set("event_timers", n);
                                }
                            },
                            {
                                key: "removeEventTimer",
                                value: function value(e) {
                                    var _$t = (this._state.event_timers || {})[e];
                                    return O.isUndefined(_$t) || (delete this._state.event_timers[e], this._save()), _$t;
                                }
                            },
                            {
                                key: "getDeviceId",
                                value: function value() {
                                    return this._state.device_id;
                                }
                            },
                            {
                                key: "_setDeviceId",
                                value: function value(e) {
                                    this.getDeviceId() ? j.warn("cannot modify the device id.") : this._set("device_id", e);
                                }
                            },
                            {
                                key: "getDistinctId",
                                value: function value() {
                                    return this._state.distinct_id;
                                }
                            },
                            {
                                key: "setDistinctId",
                                value: function value(e) {
                                    this._set("distinct_id", e);
                                }
                            },
                            {
                                key: "getAccountId",
                                value: function value() {
                                    return this._state.account_id;
                                }
                            },
                            {
                                key: "setAccountId",
                                value: function value(e) {
                                    this._set("account_id", e);
                                }
                            },
                            {
                                key: "getSuperProperties",
                                value: function value() {
                                    return this._state.props || {};
                                }
                            },
                            {
                                key: "setSuperProperties",
                                value: function value(e, t) {
                                    t = t ? e : O.extend(this.getSuperProperties(), e), this._set("props", t);
                                }
                            }
                        ]), e;
                    }();
                    function Yn() {
                        return P.getConfig().persistenceNameOld;
                    }
                    var zn = function() {
                        function e(t) {
                            c(this, e), t.appId = O.checkAppId((null == t ? void 0 : t.clientId) || ""), t.accessToken = t.accessToken, t.accessToken || console.warn("GravityAnalytics: accessToken must be required"), t.autoTrack = {
                                appLaunch: !0,
                                appShow: !0,
                                appHide: !0,
                                pageShare: !0,
                                pageShow: !0
                            };
                            var n = O.extend({}, Vn, P.getConfig());
                            O.isObject(t) ? this.config = O.extend(n, t) : this.config = n, n = this.config.isChina, y.BASE_URL = n ? "https://api.gravity-engine.com/event_center/api/v1" : "https://global-api.gravity-engine.com/event_center/api/v1", this.config.serverUrl = "".concat(y.BASE_URL, "/event/collect/?access_token=").concat(t.accessToken), this._init(this.config);
                        }
                        var _$t, _$i, _$o, a;
                        return l(e, [
                            {
                                key: "_init",
                                value: function value(e) {
                                    var _$t = this, n = (this.name = e.name, this.appId = e.clientId, this.accessToken = e.accessToken, this.platFormName = Yn(), O.isObject(e.tencentSdkData) && "GravityEngine_wechat_game" === this.platFormName && (null != (n = e.tencentSdkData) && n.enableDebug && (jn.setDebug(!0), j.tencentSdkLog("setDebug")), this.sdk = new jn({
                                        user_action_set_id: e.tencentSdkData.user_action_set_id,
                                        secret_key: e.tencentSdkData.secret_key,
                                        appid: e.tencentSdkData.appid,
                                        on_report_fail: function on_report_fail(n) {
                                            var _$i;
                                            O.isFunction(null == (_$i = e.tencentSdkData) ? void 0 : _$i.onReportFail) && e.tencentSdkData.onReportFail(n), null != n && n.code && null != n && n.message && null != n && null != (_$i = n.data) && _$i.actions && _$t._tencentSdkLog({
                                                code: n.code,
                                                msg: n.message,
                                                action: null != (_$i = n.data.actions) && _$i.length ? n.data.actions[0] : {}
                                            });
                                        },
                                        on_report_complete: function on_report_complete(t) {
                                            var n;
                                            O.isFunction(null == (n = e.tencentSdkData) ? void 0 : n.onReportComplete) && e.tencentSdkData.onReportComplete(t);
                                        }
                                    }), n = this.sdk.onAppStart(), this._tencentSdkTrackErrorTrack("onAppStart", n), j.tencentSdkLog("track onAppStart")), e.serverUrl || e.server_url), _$i = "GravityEngine_quick_mp" === (this.serverUrl = n, this.serverDebugUrl = n, this.configUrl = n + "/config", this.autoTrackProperties = {}, this._queue = [], this.config.syncBatchSize = 100, this.config.syncInterval = 60, Jn._initDefaultConfig(this.serverUrl, this.appId, {
                                        maxRetries: this.config.maxRetries,
                                        sendTimeout: this.config.sendTimeout,
                                        accessToken: this.config.accessToken,
                                        callback: null,
                                        debugMode: this.config.debugMode,
                                        platFormName: this.platFormName
                                    }), e.isChildInstance ? this._state = {} : ("debug" !== e.debugMode && !e.enableLog || (j.enabled = !0), this.instances = [], this._state = {
                                        getSystemInfo: !1,
                                        initComplete: !1,
                                        startCalled: !1
                                    }, Wn.getSystemInfo(function() {
                                        _$t._updateState({
                                            getSystemInfo: !0
                                        });
                                    }), P.setGlobal(this, this.name)), Wn.properties.$scene = String((null == (n = P.getAppOptions()) ? void 0 : n.scene) || (null == (n = P.getAppOptions()) ? void 0 : n.from)), this.store = new Hn(e, function() {
                                        _$t.config.asyncPersistence && O.isFunction(_$t.config.persistenceComplete) && _$t.config.persistenceComplete(_$t), _$t._updateState();
                                    }), this.enabled = !O.isBoolean(this.store._get("ge_enabled")) || this.store._get("ge_enabled"), this.isOptOut = !!O.isBoolean(this.store._get("ge_isOptOut")) && this.store._get("ge_isOptOut"), n = Yn());
                                    (_$i || "GravityEngine_wechat_game" === n || "GravityEngine_taobao_game" === n || "GravityEngine_tt_game" === n || "GravityEngine_ali_game" === n || n.includes("gravityengine_qg")) && (this.track(_$i ? "$AppStart" : "$MPLaunch", {
                                        $url_query: O.setQuery(this.getQueryForGravity(null == e ? void 0 : e.gravityQuery))
                                    }), this.flush()), e.isChildInstance || (this.autoTrack = P.initAutoTrackInstance(this, e));
                                }
                            },
                            {
                                key: "updateConfig",
                                value: function value() {}
                            },
                            {
                                key: "initInstance",
                                value: function value(t, n) {
                                    if (!this.config.isChildInstance) return O.isString(t) && t !== this.name && O.isUndefined(this[t]) ? (n = new e(O.extend({}, this.config, {
                                        enablePersistence: !1,
                                        isChildInstance: !0,
                                        name: t
                                    }, n)), this[t] = n, this.instances.push(t), this[t]._state = this._state, n) : void j.warn("initInstance() failed due to the name is invalid: " + t);
                                    j.warn("initInstance() cannot be called on child instance");
                                }
                            },
                            {
                                key: "lightInstance",
                                value: function value(e) {
                                    return this[e];
                                }
                            },
                            {
                                key: "_setAutoTrackProperties",
                                value: function value(e) {
                                    O.extend(this.autoTrackProperties, e);
                                }
                            },
                            {
                                key: "_tencentSdkOpenIdErrorTrack",
                                value: function value(e) {
                                    0 !== (null == e ? void 0 : e.code) && null != e && e.message && this._tencentSdkLog({
                                        code: e.code,
                                        msg: e.message,
                                        action: {
                                            action_type: "setOpenId",
                                            action_param: {
                                                openId: this.openId
                                            },
                                            action_time: Date.now()
                                        }
                                    });
                                }
                            },
                            {
                                key: "_tencentSdkTrackErrorTrack",
                                value: function value(e, t) {
                                    var n = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : {};
                                    O.isUndefined(t) || 0 !== (null == t ? void 0 : t.code) && null != t && t.message && this._tencentSdkLog({
                                        code: t.code,
                                        msg: t.message,
                                        action: {
                                            action_type: e,
                                            action_param: n,
                                            action_time: Date.now()
                                        }
                                    });
                                }
                            },
                            {
                                key: "_needCheckWechatDirect",
                                value: function value() {
                                    return this.config.autoCheckDirectAdGameStatus && "GravityEngine_wechat_game" === this.platFormName;
                                }
                            },
                            {
                                key: "setupAndStart",
                                value: function value(e) {
                                    var _$t = this;
                                    null != e && e.autoCheckDirectAdGameStatus && (this.config.autoCheckDirectAdGameStatus = e.autoCheckDirectAdGameStatus), this._updateState({
                                        startCalled: !0
                                    }), this._needCheckWechatDirect() && P.getDirectAdStatusSync().isInMask ? (this.hasDirectCallBack = !1, P.onDirectAdStatusChange(function(n) {
                                        n.isInMask || _$t.hasDirectCallBack || (_$t.hasDirectCallBack = !0, _$t._realSetupAndStart(e));
                                    })) : this._realSetupAndStart(e);
                                }
                            },
                            {
                                key: "_realSetupAndStart",
                                value: function value(e) {
                                    var _$t, n = this;
                                    if (null != e && e.clientId && (this.config.appId = e.clientId, this.appId = e.clientId, Jn._updateAppId(this.appId)), this.openId = (null == e ? void 0 : e.openId) || this.appId, this.sdk && (_$t = this.sdk.setOpenId(this.openId), j.tencentSdkLog("setOpenId"), P.getStorage("is_ge_registered", !0, function(e) {
                                        "Y" === e ? (n._tencentSdkOpenIdErrorTrack(_$t), n._tencentSdkEventTrack()) : 0 !== (null == _$t ? void 0 : _$t.code) && null != _$t && _$t.message && n.store._set("setopenid_result", _$t);
                                    })), this._state.initComplete) return !1;
                                    this._updateState({
                                        initComplete: !0
                                    });
                                }
                            },
                            {
                                key: "preInit",
                                value: (a = s(r().mark(function e() {
                                    var _$t, n;
                                    return r().wrap(function(e) {
                                        for(;;)switch(e.prev = e.next){
                                            case 0:
                                                if ((_$t = null !== (_$t = P.getStorage("gravity_pre_cache", !1) || {}) && _$t.latest_cache_time ? Number(null === _$t ? void 0 : _$t.latest_cache_time) : 0) && Date.now() - _$t < 864e5) return e.abrupt("return");
                                                e.next = 4;
                                                break;
                                            case 4:
                                                _$t = P.getAppOptions(), n = this.getQuery(), n = {
                                                    latest_cache_time: Date.now(),
                                                    gravity_query_cache: n,
                                                    gravity_scene_cache: (null == _$t ? void 0 : _$t.scene) || ""
                                                }, P.setStorage("gravity_pre_cache", JSON.stringify(n));
                                            case 8:
                                            case "end":
                                                return e.stop();
                                        }
                                    }, e, this);
                                })), function() {
                                    return a.apply(this, arguments);
                                })
                            },
                            {
                                key: "_getPreCache",
                                value: function value() {
                                    var _$e, _$t = {
                                        cache_query: {},
                                        cache_scene: ""
                                    };
                                    try {
                                        var n, _$i = P.getStorage("gravity_pre_cache", !1) || {};
                                        return !O.isObject(_$i) || O.isEmptyObject(_$i) ? _$t : (n = null !== _$i && _$i.latest_cache_time ? Number(null === _$i ? void 0 : _$i.latest_cache_time) : 0) && 864e5 < Date.now() - n ? _$t : (_$e = (null === _$i ? void 0 : _$i.gravity_query_cache) || {}, {
                                            cache_query: O.isObject(_$e) && !O.isEmptyObject(_$e) ? _$e : {},
                                            cache_scene: (null === _$i ? void 0 : _$i.gravity_scene_cache) || ""
                                        });
                                    } catch (e) {
                                        return _$t;
                                    }
                                }
                            },
                            {
                                key: "_isReady",
                                value: function value() {
                                    return this._state.getSystemInfo && this._state.initComplete && this.store.initComplete && this.config.appId && this.config.accessToken;
                                }
                            },
                            {
                                key: "_canTrackEvent",
                                value: function value() {
                                    return this._state.getSystemInfo && this.store.initComplete && this.config.accessToken;
                                }
                            },
                            {
                                key: "_updateState",
                                value: function value(e) {
                                    var _$t = this;
                                    O.isObject(e) && O.extend(this._state, e), this._onStateChange(), O.each(this.instances, function(e) {
                                        _$t[e]._onStateChange();
                                    });
                                }
                            },
                            {
                                key: "_onStateChange",
                                value: function value() {
                                    var _$e = this;
                                    this._isReady() && this._queue && 0 < this._queue.length && (O.each(this._queue, function(t) {
                                        _$e[t[0]].apply(_$e, C.call(t[1]));
                                    }), this._queue = []);
                                }
                            },
                            {
                                key: "_hasDisabled",
                                value: function value() {
                                    var _$e = !this.enabled || this.isOptOut;
                                    return _$e && j.info("GravityEngine is Pause or Stop!"), _$e;
                                }
                            },
                            {
                                key: "_sendRequest",
                                value: function value(e, t, n) {
                                    if (!this._hasDisabled()) if (!O.isUndefined(this.config.disableEventList) && this.config.disableEventList.includes(e.eventName)) j.info("disabled Event : " + e.eventName);
                                    else {
                                        t = O.isDate(t) ? t : new Date;
                                        var _$i = ((t = {
                                            event_list: [
                                                {
                                                    type: e.type,
                                                    time: new Date(t).getTime()
                                                }
                                            ]
                                        }).event_list[0].event = e.eventName, "track" === e.type ? (t.event_list[0].properties = this.getSendProperties(), _$i = this.store.removeEventTimer(e.eventName), O.isUndefined(_$i) || (_$i = (new Date).getTime() - _$i, 86400 < (_$i = parseFloat((_$i / 1e3).toFixed(3))) ? _$i = 86400 : _$i < 0 && (_$i = 0), t.event_list[0].properties.$event_duration = _$i)) : t.event_list[0].properties = {}, O.isObject(e.properties) && !O.isEmptyObject(e.properties) && O.extend(t.event_list[0].properties, e.properties), O.searchObjDate(t.event_list[0]), j.info(JSON.stringify(t, null, 4)), this.serverUrl);
                                        if (O.isBoolean(this.config.enableEncrypt) && 1 == this.config.enableEncrypt && (t.event_list[0] = O.generateEncryptyData(t.event_list[0], void 0)), n) {
                                            var _$r;
                                            n = new FormData, "debug" === this.config.debugMode ? (n.append("source", "client"), n.append("appid", this.appId), n.append("deviceId", this.getDeviceId()), n.append("data", JSON.stringify(t.event_list[0]))) : (_$r = O.base64Encode(JSON.stringify(t)), n.append("data", _$r));
                                            try {
                                                navigator.sendBeacon(_$i, n);
                                            } catch (e) {}
                                            O.isFunction(e.onComplete) && e.onComplete({
                                                statusCode: 200
                                            });
                                        } else Jn.enqueue(t, _$i, this.appId, {
                                            maxRetries: this.config.maxRetries,
                                            sendTimeout: this.config.sendTimeout,
                                            accessToken: this.config.accessToken,
                                            callback: e.onComplete,
                                            debugMode: this.config.debugMode,
                                            platFormName: this.platFormName
                                        });
                                    }
                                }
                            },
                            {
                                key: "_isObjectParams",
                                value: function value(e) {
                                    return O.isObject(e) && O.isFunction(e.onComplete);
                                }
                            },
                            {
                                key: "track",
                                value: function value(e, t, n, i) {
                                    var _$r;
                                    this._hasDisabled() || (this._isObjectParams(e) && (e = (_$r = e).eventName, t = _$r.properties, n = _$r.time, i = _$r.onComplete), null != (_$r = t = O.isObject(t) ? t : {}) && _$r.$trace_id || (t.$trace_id = O.UUID()), G.event(e) && G.properties(t) || !this.config.strict ? this._internalTrack(e, t, n, i) : O.isFunction(i) && i({
                                        code: -1,
                                        msg: "invalid parameters"
                                    }));
                                }
                            },
                            {
                                key: "_internalTrack",
                                value: function value(e, t, n, i, r) {
                                    this._hasDisabled() || (n = O.isDate(n) ? n : new Date, this._canTrackEvent() ? this._sendRequest({
                                        type: "track",
                                        eventName: e,
                                        properties: t,
                                        onComplete: i
                                    }, n, r) : this._queue.push([
                                        "_internalTrack",
                                        [
                                            e,
                                            t,
                                            n,
                                            i
                                        ]
                                    ]));
                                }
                            },
                            {
                                key: "flush",
                                value: function value() {
                                    this._isReady() ? Jn._flush() : this._queue.push([
                                        "flush",
                                        []
                                    ]);
                                }
                            },
                            {
                                key: "userSet",
                                value: function value(e, t, n) {
                                    var _$i;
                                    this._hasDisabled() || (this._isObjectParams(e) && (e = (_$i = e).properties, t = _$i.time, n = _$i.onComplete), G.propertiesMust(e) || !this.config.strict ? (t = O.isDate(t) ? t : new Date, this._isReady() ? this._sendRequest({
                                        type: "profile",
                                        eventName: "profile_set",
                                        properties: e,
                                        onComplete: n
                                    }, t) : this._queue.push([
                                        "userSet",
                                        [
                                            e,
                                            t,
                                            n
                                        ]
                                    ])) : (j.warn("calling userSet failed due to invalid arguments"), O.isFunction(n) && n({
                                        code: -1,
                                        msg: "invalid parameters"
                                    })));
                                }
                            },
                            {
                                key: "userSetOnce",
                                value: function value(e, t, n) {
                                    var _$i;
                                    this._hasDisabled() || (this._isObjectParams(e) && (e = (_$i = e).properties, t = _$i.time, n = _$i.onComplete), G.propertiesMust(e) || !this.config.strict ? (t = O.isDate(t) ? t : new Date, this._isReady() ? this._sendRequest({
                                        type: "profile",
                                        eventName: "profile_set_once",
                                        properties: e,
                                        onComplete: n
                                    }, t) : this._queue.push([
                                        "userSetOnce",
                                        [
                                            e,
                                            t,
                                            n
                                        ]
                                    ])) : (j.warn("calling userSetOnce failed due to invalid arguments"), O.isFunction(n) && n({
                                        code: -1,
                                        msg: "invalid parameters"
                                    })));
                                }
                            },
                            {
                                key: "userAdd",
                                value: function value(e, t, n) {
                                    var _$i;
                                    this._hasDisabled() || (this._isObjectParams(e) && (e = (_$i = e).properties, t = _$i.time, n = _$i.onComplete), G.propertiesMust(e) || !this.config.strict ? (t = O.isDate(t) ? t : new Date, this._isReady() ? this._sendRequest({
                                        type: "profile",
                                        eventName: "profile_increment",
                                        properties: e,
                                        onComplete: n
                                    }, t) : this._queue.push([
                                        "userAdd",
                                        [
                                            e,
                                            t,
                                            n
                                        ]
                                    ])) : (j.warn("calling userAdd failed due to invalid arguments"), O.isFunction(n) && n({
                                        code: -1,
                                        msg: "invalid parameters"
                                    })));
                                }
                            },
                            {
                                key: "userNumberMax",
                                value: function value(e, t, n) {
                                    if (!this._hasDisabled()) {
                                        var _$i, _$r, _$o;
                                        for(_$r in this._isObjectParams(e) && (e = (_$i = e).properties, t = _$i.time, n = _$i.onComplete), e)if ("number" != typeof e[_$r]) return _$o = "The key ".concat(_$r, " must be type of number"), console.warn(_$o), void (O.isFunction(n) && n({
                                            code: -1,
                                            msg: _$o
                                        }));
                                        G.propertiesMust(e) || !this.config.strict ? (t = O.isDate(t) ? t : new Date, this._isReady() ? this._sendRequest({
                                            type: "profile",
                                            eventName: "profile_number_max",
                                            properties: e,
                                            onComplete: n
                                        }, t) : this._queue.push([
                                            "userNumberMax",
                                            [
                                                e,
                                                t,
                                                n
                                            ]
                                        ])) : (j.warn("calling userNumberMax failed due to invalid arguments"), O.isFunction(n) && n({
                                            code: -1,
                                            msg: "invalid parameters"
                                        }));
                                    }
                                }
                            },
                            {
                                key: "userNumberMin",
                                value: function value(e, t, n) {
                                    if (!this._hasDisabled()) {
                                        var _$i, _$r, _$o;
                                        for(_$r in this._isObjectParams(e) && (e = (_$i = e).properties, t = _$i.time, n = _$i.onComplete), e)if ("number" != typeof e[_$r]) return _$o = "The key ".concat(_$r, " must be type of number"), console.warn(_$o), void (O.isFunction(n) && n({
                                            code: -1,
                                            msg: _$o
                                        }));
                                        G.propertiesMust(e) || !this.config.strict ? (t = O.isDate(t) ? t : new Date, this._isReady() ? this._sendRequest({
                                            type: "profile",
                                            eventName: "profile_number_min",
                                            properties: e,
                                            onComplete: n
                                        }, t) : this._queue.push([
                                            "userNumberMin",
                                            [
                                                e,
                                                t,
                                                n
                                            ]
                                        ])) : (j.warn("calling userNumberMin failed due to invalid arguments"), O.isFunction(n) && n({
                                            code: -1,
                                            msg: "invalid parameters"
                                        }));
                                    }
                                }
                            },
                            {
                                key: "userDel",
                                value: function value(e, t) {
                                    var n, _$i = {};
                                    this._hasDisabled() || (this._isObjectParams(_$i) && (_$i = (n = _$i).properties, e = n.time, t = n.onComplete), G.propertiesMust(_$i) || !this.config.strict ? (e = O.isDate(e) ? e : new Date, this._isReady() ? this._sendRequest({
                                        type: "profile",
                                        eventName: "profile_delete",
                                        properties: _$i,
                                        onComplete: t
                                    }, e) : this._queue.push([
                                        "userDel",
                                        [
                                            _$i,
                                            e,
                                            t
                                        ]
                                    ])) : (j.warn("calling userDel failed due to invalid arguments"), O.isFunction(t) && t({
                                        code: -1,
                                        msg: "invalid parameters"
                                    })));
                                }
                            },
                            {
                                key: "userAppend",
                                value: function value(e, t, n) {
                                    var _$i;
                                    this._hasDisabled() || (this._isObjectParams(e) && (e = (_$i = e).properties, t = _$i.time, n = _$i.onComplete), G.propertiesMust(e) || !this.config.strict ? (t = O.isDate(t) ? t : new Date, this._isReady() ? this._sendRequest({
                                        type: "profile",
                                        eventName: "profile_append",
                                        properties: e,
                                        onComplete: n
                                    }, t) : this._queue.push([
                                        "userAppend",
                                        [
                                            e,
                                            t,
                                            n
                                        ]
                                    ])) : (j.warn("calling userAppend failed due to invalid arguments"), O.isFunction(n) && n({
                                        code: -1,
                                        msg: "invalid parameters"
                                    })));
                                }
                            },
                            {
                                key: "userUniqAppend",
                                value: function value(e, t, n) {
                                    var _$i;
                                    this._hasDisabled() || (this._isObjectParams(e) && (e = (_$i = e).properties, t = _$i.time, n = _$i.onComplete), G.userAppendProperties(e) || !this.config.strict ? (t = O.isDate(t) ? t : new Date, this._isReady() ? this._sendRequest({
                                        type: "profile",
                                        eventName: "profile_uniq_append",
                                        properties: e,
                                        onComplete: n
                                    }, t) : this._queue.push([
                                        "userUniqAppend",
                                        [
                                            e,
                                            t,
                                            n
                                        ]
                                    ])) : (j.warn("calling userAppend failed due to invalid arguments"), O.isFunction(n) && n({
                                        code: -1,
                                        msg: "invalid parameters"
                                    })));
                                }
                            },
                            {
                                key: "userUnset",
                                value: function value(e, t, n) {
                                    var _$i;
                                    e = f({}, e, null), this._hasDisabled() || (this._isObjectParams(e) && (e = (_$i = e).properties, t = _$i.time, n = _$i.onComplete), G.propertiesMust(e) || !this.config.strict ? (t = O.isDate(t) ? t : new Date, this._isReady() ? this._sendRequest({
                                        type: "profile",
                                        eventName: "profile_unset",
                                        properties: e,
                                        onComplete: n
                                    }, t) : this._queue.push([
                                        "userUnset",
                                        [
                                            e,
                                            t,
                                            n
                                        ]
                                    ])) : (j.warn("calling userUnset failed due to invalid arguments"), O.isFunction(n) && n({
                                        code: -1,
                                        msg: "invalid parameters"
                                    })));
                                }
                            },
                            {
                                key: "getQuickAppInfo",
                                value: function value() {
                                    return new Promise(function(e) {
                                        var _$t;
                                        P.getQuickDevice({
                                            success: (_$t = s(r().mark(function t(n) {
                                                var _$i;
                                                return r().wrap(function(t) {
                                                    for(;;)switch(t.prev = t.next){
                                                        case 0:
                                                            return _$i = {
                                                                os_name: "android",
                                                                android_id: n.user,
                                                                imei: n.device,
                                                                oaid: n.oaid,
                                                                mac: n.mac,
                                                                android_version: n.system,
                                                                api_version: n.osVersionCode,
                                                                rom: n.vendorOsName,
                                                                rom_version: n.vendorOsVersion,
                                                                phone_brand: n.manufacturer,
                                                                phone_model: n.model
                                                            }, t.abrupt("return", e(_$i));
                                                        case 2:
                                                        case "end":
                                                            return t.stop();
                                                    }
                                                }, t);
                                            })), function(e) {
                                                return _$t.apply(this, arguments);
                                            })
                                        });
                                    });
                                }
                            },
                            {
                                key: "getQuickGameInfo",
                                value: function value() {
                                    return new Promise(function(e) {
                                        var _$t = Yn();
                                        P.getQuickDevice({
                                            platform: _$t,
                                            success: function success(t) {
                                                return e(t);
                                            }
                                        });
                                    });
                                }
                            },
                            {
                                key: "uploadQuickAppDeviceInfo",
                                value: function value() {
                                    var _$e = this;
                                    return new Promise(function(t, n) {
                                        var _$i;
                                        P.getQuickDevice({
                                            success: (_$i = s(r().mark(function i(o) {
                                                var a, _$s;
                                                return r().wrap(function(i) {
                                                    for(;;)switch(i.prev = i.next){
                                                        case 0:
                                                            return a = {
                                                                os_name: "android",
                                                                android_id: o.user,
                                                                imei: o.device,
                                                                oaid: o.oaid,
                                                                mac: o.mac,
                                                                android_version: o.system,
                                                                api_version: o.osVersionCode,
                                                                rom: o.vendorOsName,
                                                                rom_version: o.vendorOsVersion,
                                                                phone_brand: o.manufacturer,
                                                                phone_model: o.model
                                                            }, _$s = encodeURIComponent(_$e.appId), _$s = "".concat(y.BASE_URL, "/user/device_info/?access_token=").concat(_$e.accessToken, "&client_id=").concat(_$s), i.next = 5, _$e.sendNetWork(_$s, {
                                                                data: a
                                                            });
                                                        case 5:
                                                            return _$s = i.sent, i.abrupt("return", (0 === _$s.code ? t : n)(_$s));
                                                        case 7:
                                                        case "end":
                                                            return i.stop();
                                                    }
                                                }, i);
                                            })), function(e) {
                                                return _$i.apply(this, arguments);
                                            })
                                        });
                                    });
                                }
                            },
                            {
                                key: "uploadQuickGameDeviceInfo",
                                value: function value() {
                                    var _$e = this;
                                    return new Promise(function(t, n) {
                                        var _$i, _$o = Yn();
                                        P.getQuickDevice({
                                            platform: _$o,
                                            success: (_$i = s(r().mark(function i(o) {
                                                var a, _$s;
                                                return r().wrap(function(i) {
                                                    for(;;)switch(i.prev = i.next){
                                                        case 0:
                                                            return a = o, _$s = encodeURIComponent(_$e.appId), _$s = "".concat(y.BASE_URL, "/user/device_info/?access_token=").concat(_$e.accessToken, "&client_id=").concat(_$s), i.next = 5, _$e.sendNetWork(_$s, {
                                                                data: a
                                                            });
                                                        case 5:
                                                            return _$s = i.sent, i.abrupt("return", (0 === _$s.code ? t : n)(_$s));
                                                        case 7:
                                                        case "end":
                                                            return i.stop();
                                                    }
                                                }, i);
                                            })), function(e) {
                                                return _$i.apply(this, arguments);
                                            })
                                        });
                                    });
                                }
                            },
                            {
                                key: "_tencentSdkLog",
                                value: function value(e) {
                                    var _$t;
                                    null != (_$t = this.config.tencentSdkData) && _$t.enableLogTrack && (_$t = {
                                        $code: e.code,
                                        $error_msg: e.msg
                                    }, (e = e.action) && (_$t.$action_type = (null == e ? void 0 : e.action_type) || void 0, _$t.$action_param = null != e && e.action_param ? JSON.stringify(e.action_param) : void 0, _$t.$action_id = (null == e ? void 0 : e.action_id) || void 0, _$t.$action_time = String(null == e ? void 0 : e.action_time)), this.track("$TencentSDKLog", _$t), this.flush());
                                }
                            },
                            {
                                key: "logoutEvent",
                                value: function value() {
                                    this.track("$MPLogout", {}), this.flush();
                                }
                            },
                            {
                                key: "loginEvent",
                                value: function value() {
                                    this.track("$MPLogin", {}), this.flush();
                                }
                            },
                            {
                                key: "registerEvent",
                                value: function value() {
                                    "GravityEngine_quick_mp" === Yn() ? this.track("$AppRegister", {}) : this.track("$MPRegister", {}), this.flush();
                                }
                            },
                            {
                                key: "payEvent",
                                value: function value(e, t, n, i, r) {
                                    var _$o = this;
                                    if ("number" != typeof e) throw new Error("pay_amount must be a number");
                                    if ("string" != typeof t) throw new Error("pay_type must be a string");
                                    if ("string" != typeof n) throw new Error("order_id must be a string");
                                    if ("string" != typeof i) throw new Error("pay_reason must be a string");
                                    if ("string" != typeof r) throw new Error("pay_method must be a string");
                                    return new Promise(function(a) {
                                        _$o.track("$PayEvent", {
                                            $pay_amount: e,
                                            $pay_type: t,
                                            $order_id: n,
                                            $pay_reason: i,
                                            $pay_method: r
                                        }, null, function() {
                                            a();
                                        }), _$o.flush();
                                    });
                                }
                            },
                            {
                                key: "bindTAThirdPlatform",
                                value: function value(e, t) {
                                    if (!e && !t) throw new Error("taAccountId or taDistinctId must be required");
                                    if (e && "string" != typeof e) throw new Error("taAccountId must be a string");
                                    if (t && "string" != typeof t) throw new Error("taDistinctId must be a string");
                                    this.track("$BindThirdPlatform", {
                                        $third_platform_type: "ta",
                                        $ta_account_id: e,
                                        $ta_distinct_id: t
                                    }), this.flush();
                                }
                            },
                            {
                                key: "nativeAdShowEvent",
                                value: function value() {
                                    return new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u53ea\u652f\u6301\u539f\u751f");
                                    });
                                }
                            },
                            {
                                key: "miniGameAdShowEvent",
                                value: function value(e, t, n) {
                                    return this.adShowEvent(e, t, n);
                                }
                            },
                            {
                                key: "adShowEvent",
                                value: function value(e, t, n) {
                                    var _$i = "GravityEngine_tt_game" === (_$r = Yn()) || "GravityEngine_tt" === _$r || "GravityEngine_bl_game" === _$r || "GravityEngine_kuaishou_game" === _$r || "GravityEngine_kuaishou_program" === _$r, _$r = "GravityEngine_wechat" === _$r || "GravityEngine_wechat_game" === _$r;
                                    if (!_$i) {
                                        if ("string" != typeof e) throw new Error("ad_type must be a string");
                                        if ("string" != typeof t) throw new Error("ad_unit_id must be a string");
                                        if (_$r && !t.startsWith("adunit-")) throw new Error("\u60a8\u4f20\u5165\u7684ad_unit_id\u683c\u5f0f\u4e0d\u6b63\u786e\uff0c\u8bf7\u68c0\u67e5");
                                        _$i = {
                                            $ad_type: e,
                                            $ad_unit_id: t,
                                            $adn_type: _$r ? "wechat" : "media"
                                        }, "[object Object]" === Object.prototype.toString.call(n) && Object.assign(_$i, n), this.track("$AdShow", _$i), this.flush();
                                    }
                                }
                            },
                            {
                                key: "getQuery",
                                value: function value() {
                                    try {
                                        var _$e, _$t;
                                        return null != P && P.getAppOptions && null != (_$e = P.getAppOptions()) && _$e.query ? (_$t = P.getAppOptions().query, O.isObject(_$t) ? _$t : O.isString(_$t) ? JSON.parse(_$t) : {}) : {};
                                    } catch (e) {
                                        return {};
                                    }
                                }
                            },
                            {
                                key: "getQueryForGravity",
                                value: function value(e) {
                                    var _$t = this.getQuery(), _$i = null == (_$i = P.getAppOptions()) ? void 0 : _$i.scene;
                                    return O.isObject(_$t) && !O.isEmptyObject(_$t) ? n(n({}, _$t), {}, {
                                        gravity_scene: _$i
                                    }) : (_$t = null == (_$t = this._getPreCache()) ? void 0 : _$t.cache_query, O.isObject(_$t) && !O.isEmptyObject(_$t) ? n(n({
                                        gravity_scene: _$i
                                    }, _$t), {}, {
                                        gravity_launch_cache: 1
                                    }) : O.isObject(e) && !O.isEmptyObject(e) ? n({
                                        gravity_scene: _$i
                                    }, e) : {});
                                }
                            },
                            {
                                key: "sendNetWork",
                                value: function value(e, t) {
                                    var n = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : "POST", _$i = O.createExtraHeaders(this.accessToken), _$r = (_$i["content-type"] = "application/json", "GravityEngine_ali_game" === this.platFormName ? "headers" : "header");
                                    return new Promise(function(o, a) {
                                        var _$s;
                                        P.request((f(_$s = {
                                            url: e,
                                            method: n,
                                            data: "string" == typeof t ? t : JSON.stringify(t)
                                        }, _$r, _$i), f(_$s, "success", function(e) {
                                            200 === e.statusCode || 200 === e.status ? o(e.data) : a(e);
                                        }), f(_$s, "fail", function(e) {
                                            a(e);
                                        }), _$s));
                                    });
                                }
                            },
                            {
                                key: "_errorPromise",
                                value: function value(e) {
                                    return Promise.reject(new Error(e));
                                }
                            },
                            {
                                key: "initializeWithHistoryUserInfo",
                                value: (_$o = s(r().mark(function e() {
                                    var _$t, n, _$i = arguments;
                                    return r().wrap(function(e) {
                                        for(;;)switch(e.prev = e.next){
                                            case 0:
                                                return _$t = 0 < _$i.length && void 0 !== _$i[0] ? _$i[0] : {}, n = 1 < _$i.length ? _$i[1] : void 0, e.abrupt("return", this.initialize(_$t, n));
                                            case 3:
                                            case "end":
                                                return e.stop();
                                        }
                                    }, e, this);
                                })), function() {
                                    return _$o.apply(this, arguments);
                                })
                            },
                            {
                                key: "_runAndSettle",
                                value: function value(e, t, n, i) {
                                    Promise.resolve(this[e].apply(this, t)).then(n).catch(i);
                                }
                            },
                            {
                                key: "initialize",
                                value: (_$i = s(r().mark(function e() {
                                    var _$t, n, _$i = this, _$o = arguments;
                                    return r().wrap(function(e) {
                                        for(;;)switch(e.prev = e.next){
                                            case 0:
                                                if (_$t = 0 < _$o.length && void 0 !== _$o[0] ? _$o[0] : {}, n = 1 < _$o.length ? _$o[1] : void 0, this._state.startCalled && !this._state.initComplete && this._needCheckWechatDirect()) return e.abrupt("return", new Promise(function(e, r) {
                                                    _$i._queue.push([
                                                        "_runAndSettle",
                                                        [
                                                            "initialize",
                                                            [
                                                                _$t,
                                                                n
                                                            ],
                                                            e,
                                                            r
                                                        ]
                                                    ]);
                                                }));
                                                e.next = 4;
                                                break;
                                            case 4:
                                                return e.abrupt("return", new Promise(function() {
                                                    var _$e = s(r().mark(function e(o, a) {
                                                        return r().wrap(function(e) {
                                                            for(;;)switch(e.prev = e.next){
                                                                case 0:
                                                                    try {
                                                                        P.getStorage("is_ge_registered", !0, function() {
                                                                            var _$e = s(r().mark(function e(s) {
                                                                                var c, u, _$l, f, h, p, d, v, g, m, _, k, b, S, w, A, E, I, T, N;
                                                                                return r().wrap(function(e) {
                                                                                    for(;;)switch(e.prev = e.next){
                                                                                        case 0:
                                                                                            if (c = "", _$i._state.initComplete ? null != _$t && _$t.name ? null != _$t && _$t.version || 0 === (null == _$t ? void 0 : _$t.version) ? O.isNumber(null == _$t ? void 0 : _$t.version) && "number" == typeof (null == _$t ? void 0 : _$t.version) ? void 0 !== n && ("[object Object]" !== Object.prototype.toString.call(n) ? c = "history_info must be type: Object" : null != n && n.company ? "string" != typeof n.company ? c = "history_info.company must be type: String" : null != n && n.create_time || 0 === n.create_time ? O.isNumber(n.create_time) && "number" == typeof n.create_time || (c = "history_info.create_time must be type: Number") : c = "history_info.create_time must be required" : c = "history_info.company must be required") : c = "version must be type: Number" : c = "version must be required" : c = "name must be required" : c = "initialize must be called after setupAndStart", c) return e.abrupt("return", a(c));
                                                                                            e.next = 4;
                                                                                            break;
                                                                                        case 4:
                                                                                            if (u = _$i.getQueryForGravity((null == (c = _$i.config) ? void 0 : c.gravityQuery) || (null == _$t ? void 0 : _$t.gravity_query)), O.reSetAdParams(u), f = (f = Yn()).includes("GravityEngine_ali"), _$l = (null == _$t ? void 0 : _$t.channel) || "base_channel", h = (null == _$t ? void 0 : _$t.enable_sync_attribution) || !1, f = {
                                                                                                client_id: _$i.appId,
                                                                                                name: _$t.name,
                                                                                                channel: f && null != u && u.channel ? u.channel : _$l,
                                                                                                version: _$t.version,
                                                                                                wx_openid: (null == _$t ? void 0 : _$t.openid) || (null == _$t ? void 0 : _$t.wx_openid) || _$i.openId || "",
                                                                                                wx_unionid: (null == _$t ? void 0 : _$t.wx_unionid) || "",
                                                                                                promoted_object_id: (null == _$t ? void 0 : _$t.promoted_object_id) || "",
                                                                                                need_return_attribution: h,
                                                                                                ad_data: u
                                                                                            }, n && (f.history_info = n), "GravityEngine_quick_mp" === (h = Yn())) return e.next = 16, _$i.getQuickAppInfo();
                                                                                            e.next = 17;
                                                                                            break;
                                                                                        case 16:
                                                                                            f.device_info = e.sent;
                                                                                        case 17:
                                                                                            if (h.includes("gravityengine_qg")) return e.next = 20, _$i.getQuickGameInfo();
                                                                                            e.next = 21;
                                                                                            break;
                                                                                        case 20:
                                                                                            f.device_info = e.sent;
                                                                                        case 21:
                                                                                            return d = encodeURIComponent(_$i.appId), d = "".concat(y.BASE_URL, "/user/initialize/?access_token=").concat(_$i.accessToken, "&client_id=").concat(d), e.next = 25, _$i.sendNetWork(d, f).catch(function(e) {
                                                                                                return e;
                                                                                            });
                                                                                        case 25:
                                                                                            if (p = e.sent, O.isObject(p) && Reflect.has(p, "code") && 0 === p.code) {
                                                                                                e.next = 28;
                                                                                                break;
                                                                                            }
                                                                                            return e.abrupt("return", a(p));
                                                                                        case 28:
                                                                                            if (d = Wn.getProperties(), k = new Date, b = k.getFullYear(), v = ("0" + (k.getMonth() + 1)).slice(-2), g = ("0" + k.getDate()).slice(-2), m = ("0" + k.getHours()).slice(-2), _ = ("0" + k.getMinutes()).slice(-2), k = ("0" + k.getSeconds()).slice(-2), b = "".concat(b, "-").concat(v, "-").concat(g, " ").concat(m, ":").concat(_, ":").concat(k), "Y" !== s) {
                                                                                                _$i.sdk && _$i.store._get("setopenid_result") && (_$i._tencentSdkOpenIdErrorTrack(_$i.store._get("setopenid_result")), _$i.store._set("setopenid_result", {}));
                                                                                                try {
                                                                                                    S = {
                                                                                                        $channel: _$l,
                                                                                                        $manufacturer: d.$manufacturer,
                                                                                                        $model: d.$model,
                                                                                                        $brand: d.$brand,
                                                                                                        $os: d.$os,
                                                                                                        $os_version: d.$os_version,
                                                                                                        $first_visit_time: b
                                                                                                    }, _$r = void 0, _$r = null == (_$r = P.getAppOptions()) ? void 0 : _$r.scene, w = _$r ? String(_$r) : _$i._getPreCache().cache_scene || "", S.$first_scene = w, null != u && u.gravity_referee_openid && (S.$gravity_referee_openid = u.gravity_referee_openid), _$i.userSetOnce(S), _$i.flush();
                                                                                                } catch (e) {
                                                                                                    _$i._appCrash(e, "initialize userSetOnce-");
                                                                                                }
                                                                                                try {
                                                                                                    A = O.setQuery(u), E = 8190 < A.length, I = E ? A.slice(0, 8e3) + "__gravityengine_overflow__" : A, T = {
                                                                                                        $url_query: I
                                                                                                    }, E && _$i._appCrash("$url_query\u8fc7\u957f\uff0c \u5f53\u524d\u957f\u5ea6\u4e3a".concat(A.length), "\u3010GravityEngine\u3011initialize isUrlQueryTooLong-"), N = "GravityEngine_quick_mp" === h ? "$AppStart" : "$MPLaunch", _$i.track(N, T), _$i.track("$MPShow", T), _$i.timeEvent("$MPHide");
                                                                                                } catch (e) {
                                                                                                    _$i._appCrash(e, "\u3010GravityEngine\u3011initialize launch/show-");
                                                                                                }
                                                                                                _$i._tencentSdkEventTrack(), P.setStorage("is_ge_registered", JSON.stringify("Y"));
                                                                                            }
                                                                                            try {
                                                                                                P.removeStorage("gravity_pre_cache");
                                                                                            } catch (e) {}
                                                                                            return _$i.flush(), e.abrupt("return", o(p));
                                                                                        case 41:
                                                                                        case "end":
                                                                                            return e.stop();
                                                                                    }
                                                                                    var _$r;
                                                                                }, e);
                                                                            }));
                                                                            return function(t) {
                                                                                return _$e.apply(this, arguments);
                                                                            };
                                                                        }());
                                                                    } catch (e) {
                                                                        a(e);
                                                                    }
                                                                case 1:
                                                                case "end":
                                                                    return e.stop();
                                                            }
                                                        }, e);
                                                    }));
                                                    return function(t, n) {
                                                        return _$e.apply(this, arguments);
                                                    };
                                                }()));
                                            case 5:
                                            case "end":
                                                return e.stop();
                                        }
                                    }, e, this);
                                })), function() {
                                    return _$i.apply(this, arguments);
                                })
                            },
                            {
                                key: "updateUserInfo",
                                value: function value() {
                                    var _$e = 0 < arguments.length && void 0 !== arguments[0] ? arguments[0] : {}, _$t = encodeURIComponent(this.appId);
                                    _$t = "".concat(y.BASE_URL, "/user/update/?access_token=").concat(this.accessToken, "&client_id=").concat(_$t), this.sendNetWork(_$t, _$e).catch(function(e) {
                                        j.info("call updateUserInfo error:" + JSON.stringify(e));
                                    });
                                }
                            },
                            {
                                key: "authorizeOpenID",
                                value: function value(e) {
                                    this.identify(e);
                                }
                            },
                            {
                                key: "identify",
                                value: function value(e) {
                                    if (!this._hasDisabled()) {
                                        if ("number" == typeof e) e = String(e);
                                        else if ("string" != typeof e) return !1;
                                        this.store.setDistinctId(e);
                                    }
                                }
                            },
                            {
                                key: "getDistinctId",
                                value: function value() {
                                    return this.store.getDistinctId();
                                }
                            },
                            {
                                key: "login",
                                value: function value(e) {
                                    if (!this._hasDisabled()) {
                                        if ("number" == typeof e) e = String(e);
                                        else if ("string" != typeof e) return !1;
                                        this.store.setAccountId(e);
                                    }
                                }
                            },
                            {
                                key: "getAccountId",
                                value: function value() {
                                    return this.store.getAccountId();
                                }
                            },
                            {
                                key: "logout",
                                value: function value() {
                                    this._hasDisabled() || this.store.setAccountId(null);
                                }
                            },
                            {
                                key: "setSuperProperties",
                                value: function value(e) {
                                    this._hasDisabled() || (G.propertiesMust(e) || !this.config.strict ? this.store.setSuperProperties(e) : j.warn("setSuperProperties parameter must be a valid property value"));
                                }
                            },
                            {
                                key: "clearSuperProperties",
                                value: function value() {
                                    this._hasDisabled() || this.store.setSuperProperties({}, !0);
                                }
                            },
                            {
                                key: "unsetSuperProperty",
                                value: function value(e) {
                                    var _$t;
                                    this._hasDisabled() || O.isString(e) && (delete (_$t = this.getSuperProperties())[e], this.store.setSuperProperties(_$t, !0));
                                }
                            },
                            {
                                key: "getSuperProperties",
                                value: function value() {
                                    return this.store.getSuperProperties();
                                }
                            },
                            {
                                key: "getSendProperties",
                                value: function value() {
                                    try {
                                        var _$e, _$t = O.extend({}, Wn.getProperties(), this.autoTrackProperties, this.store.getSuperProperties(), this.dynamicProperties ? this.dynamicProperties() : {});
                                        for(_$e in _$t)"string" == typeof _$t[_$e] && (_$t[_$e] = _$t[_$e].substring(0, 8192));
                                        return _$t;
                                    } catch (e) {
                                        return {};
                                    }
                                }
                            },
                            {
                                key: "getPresetProperties",
                                value: function value() {
                                    var _$e = Wn.getProperties(), _$t = {}, n = _$e.$system_language;
                                    return _$t.system_language = O.isUndefined(n) ? "" : n, n = _$e.$os, _$t.os = O.isUndefined(n) ? "" : n, n = _$e.$screen_width, _$t.screenWidth = O.isUndefined(n) ? 0 : n, n = _$e.$screen_height, _$t.screenHeight = O.isUndefined(n) ? 0 : n, n = _$e.$network_type, _$t.networkType = O.isUndefined(n) ? "" : n, n = _$e.$model, _$t.deviceModel = O.isUndefined(n) ? "" : n, n = _$e.$os_version, _$t.osVersion = O.isUndefined(n) ? "" : n, _$t.deviceId = this.getDeviceId(), n = 0 - (new Date).getTimezoneOffset() / 60, _$t.zoneOffset = n, n = _$e.$manufacturer, _$t.manufacturer = O.isUndefined(n) ? "" : n, n = _$e.$manufacturer, _$t.brand = O.isUndefined(n) ? "" : n, _$t.toEventPresetProperties = function() {
                                        var _$e;
                                        return {
                                            $app_id: this.appId,
                                            $model: _$t.deviceModel,
                                            $screen_width: _$t.screenWidth,
                                            $screen_height: _$t.screenHeight,
                                            $system_language: _$t.system_language,
                                            $os: _$t.os,
                                            $os_version: _$t.osVersion,
                                            $network_type: _$t.networkType,
                                            $manufacturer: _$t.manufacturer,
                                            $brand: _$t.manufacturer,
                                            $scene: String((null == (_$e = P.getAppOptions()) ? void 0 : _$e.scene) || (null == (_$e = P.getAppOptions()) ? void 0 : _$e.from))
                                        };
                                    }, _$t;
                                }
                            },
                            {
                                key: "setDynamicSuperProperties",
                                value: function value(e) {
                                    this._hasDisabled() || ("function" == typeof e ? G.properties(e()) || !this.config.strict ? this.dynamicProperties = e : j.warn("A dynamic public property must return a valid property value") : j.warn("setDynamicSuperProperties parameter must be a function type"));
                                }
                            },
                            {
                                key: "timeEvent",
                                value: function value(e, t) {
                                    this._hasDisabled() || (t = O.isDate(t) ? t : new Date, this._isReady() ? G.event(e) || !this.config.strict ? this.store.setEventTimer(e, t.getTime()) : j.warn("calling timeEvent failed due to invalid eventName: " + e) : this._queue.push([
                                        "timeEvent",
                                        [
                                            e,
                                            t
                                        ]
                                    ]));
                                }
                            },
                            {
                                key: "getDeviceId",
                                value: function value() {
                                    return Wn.properties.$device_id;
                                }
                            },
                            {
                                key: "enableTracking",
                                value: function value(e) {
                                    this.enabled = e, this.store._set("ta_enabled", e);
                                }
                            },
                            {
                                key: "optOutTracking",
                                value: function value() {
                                    this.store.setSuperProperties({}, !0), this.store.setDistinctId(O.UUID()), this.store.setAccountId(null), this._queue.splice(0, this._queue.length), this.isOptOut = !0, this.store._set("ge_isOptOut", !0);
                                }
                            },
                            {
                                key: "optOutTrackingAndDeleteUser",
                                value: function value() {
                                    var _$e = new Date;
                                    this._sendRequest({
                                        type: "user_del"
                                    }, _$e), this.optOutTracking();
                                }
                            },
                            {
                                key: "optInTracking",
                                value: function value() {
                                    this.isOptOut = !1, this.store._set("ge_isOptOut", !1);
                                }
                            },
                            {
                                key: "setTrackStatus",
                                value: function value(e) {
                                    switch(e){
                                        case "PAUSE":
                                            this.eventSaveOnly = !1, this.optInTracking(), this.enableTracking(!1);
                                            break;
                                        case "STOP":
                                            this.eventSaveOnly = !1, this.optOutTracking(!0);
                                            break;
                                        default:
                                            this.eventSaveOnly = !1, this.optInTracking(), this.enableTracking(!0);
                                    }
                                }
                            },
                            {
                                key: "getCommonOpenId",
                                value: function value(e, t) {
                                    var n = this;
                                    return new Promise(function() {
                                        var _$i = s(r().mark(function i(o, a) {
                                            var _$s, c;
                                            return r().wrap(function(i) {
                                                for(;;)switch(i.prev = i.next){
                                                    case 0:
                                                        if (i.prev = 0, e) {
                                                            i.next = 3;
                                                            break;
                                                        }
                                                        return i.abrupt("return", a("code is required"));
                                                    case 3:
                                                        return c = "".concat(y.BASE_URL, "/base/").concat(t, "/code2Session/?access_token=").concat(n.accessToken), i.next = 6, n.sendNetWork(c, {
                                                            code: e
                                                        });
                                                    case 6:
                                                        return c = i.sent, i.abrupt("return", 0 === c.code && null != c && null != (_$s = c.data) && _$s.resp ? o(c.data.resp) : a(c));
                                                    case 10:
                                                        return i.prev = 10, i.t0 = i.catch(0), i.abrupt("return", a(i.t0));
                                                    case 13:
                                                    case "end":
                                                        return i.stop();
                                                }
                                            }, i, null, [
                                                [
                                                    0,
                                                    10
                                                ]
                                            ]);
                                        }));
                                        return function(e, t) {
                                            return _$i.apply(this, arguments);
                                        };
                                    }());
                                }
                            },
                            {
                                key: "getWechatOpenId",
                                value: function value(e) {
                                    return this.getCommonOpenId(e, "wx");
                                }
                            },
                            {
                                key: "getKuaishouOpenId",
                                value: function value(e) {
                                    return this.getCommonOpenId(e, "ks");
                                }
                            },
                            {
                                key: "getDouyinOpenId",
                                value: function value(e) {
                                    return this.getCommonOpenId(e, "dy");
                                }
                            },
                            {
                                key: "getBilibiliOpenId",
                                value: function value(e) {
                                    return this.getCommonOpenId(e, "bili");
                                }
                            },
                            {
                                key: "_appCrash",
                                value: function value(e, t) {
                                    e = O.normalizeError(e), t = "".concat(t).concat(e).slice(0, 8e3), this.track("$AppCrash", {
                                        $app_crashed_reason: t
                                    }), this.flush();
                                }
                            },
                            {
                                key: "_tencentSdkEventTrack",
                                value: function value() {
                                    var _$e = this;
                                    this.sdk && this.appId && this.checkUserInfo("", "").then(function(t) {
                                        var n = (null == t || null == (n = t.data) ? void 0 : n.action) || "";
                                        "register" === n ? (_$e.sdk.onRegister(), j.tencentSdkLog("onRegister"), _$e.setupUserInfo("register")) : "re_active" === n && ((t = (null == t || null == (n = t.data) ? void 0 : n.back_value) || (null == (t = _$e.config) || null == (n = t.tencentSdkData) ? void 0 : n.silentPeriod)) && (n = _$e.sdk.track("RE_ACTIVE", {
                                            backFlowDay: t
                                        }), _$e._tencentSdkTrackErrorTrack("onReActive", n, {
                                            backFlowDay: t
                                        })), j.tencentSdkLog("track RE_ACTIVE"), _$e.setupUserInfo("re_active"));
                                    });
                                }
                            },
                            {
                                key: "filterAndReportPayEventToTencent",
                                value: (_$t = s(r().mark(function e(t, n) {
                                    var _$i, _$o, a, _$s, c, u, _$l, f = this;
                                    return r().wrap(function(e) {
                                        for(;;)switch(e.prev = e.next){
                                            case 0:
                                                if (this.sdk && this.appId) {
                                                    e.next = 2;
                                                    break;
                                                }
                                                return e.abrupt("return");
                                            case 2:
                                                return _$s = function s() {
                                                    var _$e = f.getPresetProperties();
                                                    return null != _$e && _$e.$os ? _$e.$os : new Promise(function(e) {
                                                        P.getSystemInfo({
                                                            success: function success(t) {
                                                                return e(t.platform);
                                                            },
                                                            complete: function complete() {
                                                                return e("");
                                                            }
                                                        });
                                                    });
                                                }, e.next = 5, _$s();
                                            case 5:
                                                if ("ios" !== e.sent) return this.payEventToTencent(t, n), this.setupUserInfo("pay", n), e.abrupt("return");
                                                e.next = 10;
                                                break;
                                            case 10:
                                                return e.next = 12, O.sleep(1e3);
                                            case 12:
                                                _$i = 5, _$o = t, a = 0;
                                            case 15:
                                                if (a < _$i) return e.next = 18, this.checkUserInfo(n, "pay");
                                                e.next = 31;
                                                break;
                                            case 18:
                                                if (c = e.sent, "pay" !== (null == (_$s = c.data) ? void 0 : _$s.action)) e.next = 26;
                                                else {
                                                    if (0 === (u = null == (u = c.data) ? void 0 : u.postback) || 2 === u) return e.abrupt("return");
                                                    e.next = 23;
                                                }
                                                break;
                                            case 23:
                                                if (1 === u) return _$o = (null == (_$l = c.data) ? void 0 : _$l.back_value) || t, e.abrupt("break", 31);
                                                e.next = 26;
                                                break;
                                            case 26:
                                                return e.next = 28, O.sleep(1e3);
                                            case 28:
                                                a++, e.next = 15;
                                                break;
                                            case 31:
                                                this.payEventToTencent(_$o, n), this.setupUserInfo("pay", n);
                                            case 33:
                                            case "end":
                                                return e.stop();
                                        }
                                    }, e, this);
                                })), function(e, n) {
                                    return _$t.apply(this, arguments);
                                })
                            },
                            {
                                key: "checkUserInfo",
                                value: function value(e, t) {
                                    var n, _$i = this, _$o = (null == (n = this.config) || null == (n = n.tencentSdkData) ? void 0 : n.silentPeriod) || 7, a = (null == (n = this.config) || null == (n = n.tencentSdkData) ? void 0 : n.registerDelayDay) || -1, c = "".concat(e ? "&trace_id=".concat(e) : ""), u = "".concat(t ? "&action=".concat(t) : "");
                                    return new Promise(function() {
                                        var _$e = s(r().mark(function e(t, n) {
                                            var _$s;
                                            return r().wrap(function(e) {
                                                for(;;)switch(e.prev = e.next){
                                                    case 0:
                                                        return _$s = encodeURIComponent(_$i.appId), _$s = "".concat(y.BASE_URL, "/event/tencent_sdk/?access_token=").concat(_$i.accessToken, "&client_id=").concat(_$s, "&backFlowDay=").concat(_$o, "&registerDelayDay=").concat(a).concat(c).concat(u), e.next = 4, _$i.sendNetWork(_$s, {}, "get");
                                                    case 4:
                                                        return _$s = e.sent, e.abrupt("return", (0 === _$s.code ? t : n)(_$s));
                                                    case 6:
                                                    case "end":
                                                        return e.stop();
                                                }
                                            }, e);
                                        }));
                                        return function(t, n) {
                                            return _$e.apply(this, arguments);
                                        };
                                    }());
                                }
                            },
                            {
                                key: "setupUserInfo",
                                value: function value(e, t) {
                                    var n = this;
                                    return new Promise(function() {
                                        var _$i = s(r().mark(function i(o, a) {
                                            var _$s;
                                            return r().wrap(function(i) {
                                                for(;;)switch(i.prev = i.next){
                                                    case 0:
                                                        if (e) {
                                                            i.next = 2;
                                                            break;
                                                        }
                                                        return i.abrupt("return", a("action is required"));
                                                    case 2:
                                                        return _$s = encodeURIComponent(n.appId), _$s = "".concat(y.BASE_URL, "/event/tencent_sdk/?access_token=").concat(n.accessToken, "&client_id=").concat(_$s), i.next = 6, n.sendNetWork(_$s, {
                                                            postback_list: [
                                                                {
                                                                    action: e,
                                                                    trace_id: t || void 0
                                                                }
                                                            ]
                                                        }, "post");
                                                    case 6:
                                                        return _$s = i.sent, i.abrupt("return", (0 === _$s.code ? o : a)(_$s));
                                                    case 8:
                                                    case "end":
                                                        return i.stop();
                                                }
                                            }, i);
                                        }));
                                        return function(e, t) {
                                            return _$i.apply(this, arguments);
                                        };
                                    }());
                                }
                            },
                            {
                                key: "payEventToTencent",
                                value: function value(e, t) {
                                    var n;
                                    this.sdk && (e = {
                                        value: e
                                    }, (null == (n = this.config) || null == (n = n.tencentSdkData) ? void 0 : n.enableOrderDeduplication) && t && (e.outer_action_id = t), n = this.sdk.track("PURCHASE", e), this._tencentSdkTrackErrorTrack("onPurchase", n, e), j.tencentSdkLog("onPurchase"));
                                }
                            },
                            {
                                key: "onUpdateLevelEvent",
                                value: function value(e, t) {
                                    var n;
                                    this.sdk && (n = this.sdk.track("UPDATE_LEVEL", {
                                        level: e,
                                        power: t
                                    }), this._tencentSdkTrackErrorTrack("onUpdateLevel", n, {
                                        level: e,
                                        power: t
                                    }), j.tencentSdkLog("track UPDATE_LEVEL")), this.track("$UpdateLevel", {
                                        $user_level: e,
                                        $user_power: t
                                    }), this.flush();
                                }
                            },
                            {
                                key: "onUpdateLevelEventWithParams",
                                value: function value(e, t, n) {
                                    this.sdk && (_$i = this.sdk.track("UPDATE_LEVEL", {
                                        level: e,
                                        power: t
                                    }), this._tencentSdkTrackErrorTrack("onUpdateLevel", _$i, {
                                        level: e,
                                        power: t
                                    }), j.tencentSdkLog("track UPDATE_LEVEL"));
                                    var _$i = {
                                        $user_level: e,
                                        $user_power: t
                                    };
                                    O.isObject(n) && !O.isEmptyObject(n) && Object.assign(_$i, n), this.track("$UpdateLevel", _$i), this.flush();
                                }
                            },
                            {
                                key: "onRegisterEvent",
                                value: function value() {
                                    this.sdk && (this.sdk.onRegister(), j.tencentSdkLog("onRegister")), this.registerEvent();
                                }
                            },
                            {
                                key: "onCreateRoleEvent",
                                value: function value(e) {
                                    this.sdk && (this.sdk.onCreateRole(e), j.tencentSdkLog("onCreateRole")), this.track("$CreateRole", {
                                        $role_name: e
                                    }), this.flush();
                                }
                            },
                            {
                                key: "onCreateRoleEventWithParams",
                                value: function value(e, t) {
                                    this.sdk && (this.sdk.onCreateRole(e), j.tencentSdkLog("onCreateRole")), e = {
                                        $role_name: e
                                    }, O.isObject(t) && !O.isEmptyObject(t) && Object.assign(e, t), this.track("$CreateRole", e), this.flush();
                                }
                            },
                            {
                                key: "onTutorialFinishEvent",
                                value: function value() {
                                    this.sdk && (this.sdk.onTutorialFinish(), j.tencentSdkLog("onTutorialFinish")), this.track("$TutorialFinish", {}), this.flush();
                                }
                            },
                            {
                                key: "onTutorialFinishEventWithParams",
                                value: function value(e) {
                                    this.sdk && (this.sdk.onTutorialFinish(), j.tencentSdkLog("onTutorialFinish"));
                                    var _$t = {};
                                    O.isObject(e) && !O.isEmptyObject(e) && Object.assign(_$t, e), this.track("$TutorialFinish", _$t), this.flush();
                                }
                            },
                            {
                                key: "onViewMallContentEvent",
                                value: function value() {
                                    var _$e;
                                    this.sdk && (_$e = this.sdk.track("VIEW_CONTENT", {
                                        item: "Mall"
                                    }), this._tencentSdkTrackErrorTrack("onViewContentMall", _$e), j.tencentSdkLog("track VIEW_CONTENT Mall")), this.track("$ViewMallContent", {}), this.flush();
                                }
                            },
                            {
                                key: "onViewMallContentEventWithParams",
                                value: function value(e) {
                                    this.sdk && (_$t = this.sdk.track("VIEW_CONTENT", {
                                        item: "Mall"
                                    }), this._tencentSdkTrackErrorTrack("onViewContentMall", _$t), j.tencentSdkLog("track VIEW_CONTENT Mall"));
                                    var _$t = {};
                                    O.isObject(e) && !O.isEmptyObject(e) && Object.assign(_$t, e), this.track("$ViewMallContent", _$t), this.flush();
                                }
                            },
                            {
                                key: "onViewActivityContentEvent",
                                value: function value() {
                                    var _$e;
                                    this.sdk && (_$e = this.sdk.track("VIEW_CONTENT", {
                                        item: "Activity"
                                    }), this._tencentSdkTrackErrorTrack("onViewContentActivity", _$e), j.tencentSdkLog("track VIEW_CONTENT Activity")), this.track("$ViewActivityContent", {}), this.flush();
                                }
                            },
                            {
                                key: "onViewActivityContentEventWithParams",
                                value: function value(e) {
                                    this.sdk && (_$t = this.sdk.track("VIEW_CONTENT", {
                                        item: "Activity"
                                    }), this._tencentSdkTrackErrorTrack("onViewContentActivity", _$t), j.tencentSdkLog("track VIEW_CONTENT Activity"));
                                    var _$t = {};
                                    O.isObject(e) && !O.isEmptyObject(e) && Object.assign(_$t, e), this.track("$ViewActivityContent", _$t), this.flush();
                                }
                            },
                            {
                                key: "onAddToWishListEvent",
                                value: function value() {
                                    var _$e, _$t = 0 < arguments.length && void 0 !== arguments[0] ? arguments[0] : "default";
                                    this.sdk && (_$e = this.sdk.track("ADD_TO_WISHLIST", {
                                        type: _$t
                                    }), this._tencentSdkTrackErrorTrack("onAddToWishlist", _$e, {
                                        type: _$t
                                    }), j.tencentSdkLog("track ADD_TO_WISHLIST")), this.track("$MPAddFavorites", {
                                        $url_path: ""
                                    }), this.flush();
                                }
                            },
                            {
                                key: "onAddToWishListEventWithParams",
                                value: function value(e, t) {
                                    this.sdk && (n = this.sdk.track("ADD_TO_WISHLIST", {
                                        type: e || "default"
                                    }), this._tencentSdkTrackErrorTrack("onAddToWishlist", n, {
                                        type: e || "default"
                                    }), j.tencentSdkLog("track ADD_TO_WISHLIST"));
                                    var n = {
                                        $url_path: ""
                                    };
                                    O.isObject(t) && !O.isEmptyObject(t) && Object.assign(n, t), this.track("$MPAddFavorites", n), this.flush();
                                }
                            },
                            {
                                key: "onShareEvent",
                                value: function value(e) {
                                    var _$t;
                                    this.sdk && (_$t = this.sdk.track("SHARE", {
                                        target: e
                                    }), this._tencentSdkTrackErrorTrack("onShare", _$t, {
                                        target: e
                                    }), j.tencentSdkLog("track SHARE")), this.track("$MPShare", {
                                        $share_depth: 1,
                                        $share_method: "\u8f6c\u53d1\u6d88\u606f\u5361\u7247",
                                        $share_target: e
                                    }), this.flush();
                                }
                            },
                            {
                                key: "onShareEventWithParams",
                                value: function value(e, t) {
                                    this.sdk && (n = this.sdk.track("SHARE", {
                                        target: e
                                    }), this._tencentSdkTrackErrorTrack("onShare", n, {
                                        target: e
                                    }), j.tencentSdkLog("track SHARE"));
                                    var n = {
                                        $share_depth: 1,
                                        $share_method: "\u8f6c\u53d1\u6d88\u606f\u5361\u7247",
                                        $share_target: e
                                    };
                                    O.isObject(t) && !O.isEmptyObject(t) && Object.assign(n, t), this.track("$MPShare", n), this.flush();
                                }
                            },
                            {
                                key: "getCurrentClientId",
                                value: function value() {
                                    return this.appId;
                                }
                            },
                            {
                                key: "TrackMPLoadFinish",
                                value: function value() {
                                    var _$e;
                                    this.sdk && (_$e = this.sdk.track("LOAD_FINISH", {}), this._tencentSdkTrackErrorTrack("onLoadFinish", _$e), j.tencentSdkLog("track onLoadFinish")), this.track("$LoadFinish", {}), this.flush();
                                }
                            },
                            {
                                key: "TrackMPSubscribe",
                                value: function value() {
                                    var _$e;
                                    this.sdk && (_$e = this.sdk.track("SUBSCRIBE", {}), this._tencentSdkTrackErrorTrack("onSubscribe", _$e), j.tencentSdkLog("track onSubscribe")), this.track("$Subscribe", {}), this.flush();
                                }
                            },
                            {
                                key: "TrackMPTutorialStart",
                                value: function value() {
                                    var _$e;
                                    this.sdk && (_$e = this.sdk.track("TUTORIAL_START", {}), this._tencentSdkTrackErrorTrack("onTutorialStart", _$e), j.tencentSdkLog("track onTutorialStart")), this.track("$TutorialStart", {}), this.flush();
                                }
                            },
                            {
                                key: "TrackMPLevelEnter",
                                value: function value(e) {
                                    var _$t = 1 < arguments.length && void 0 !== arguments[1] ? arguments[1] : "", n = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : "", _$i = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : -1, _$r = 4 < arguments.length && void 0 !== arguments[4] ? arguments[4] : -1, _$o = 5 < arguments.length && void 0 !== arguments[5] ? arguments[5] : -1, a = 6 < arguments.length && void 0 !== arguments[6] ? arguments[6] : -1, _$s = {
                                        level_id: e
                                    };
                                    e = {
                                        $level_id: e
                                    }, 0 < _$t.length && (e.$enter_level_name = _$s.enter_level_name = _$t), 0 < n.length && (e.$game_mode = _$s.game_mode = n), 0 <= _$i && (e.$enter_level_id = _$s.enter_level_id = _$i), 0 <= _$r && (e.$coin_amount = _$s.coin_amount = _$r), 0 <= _$o && (e.$stamina_value = _$s.stamina_value = _$o), 0 <= a && (e.$level_value = _$s.level_value = a), this.sdk && (_$t = this.sdk.track("LEVEL_ENTER", _$s), this._tencentSdkTrackErrorTrack("onLevelEnter", _$t, _$s), j.tencentSdkLog("track onLevelEnter")), this.track("$LevelStart", e), this.flush();
                                }
                            },
                            {
                                key: "TrackMPLevelExit",
                                value: function value(e, t) {
                                    var n = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : [], _$i = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : "", _$r = 4 < arguments.length && void 0 !== arguments[4] ? arguments[4] : -1, _$o = 5 < arguments.length && void 0 !== arguments[5] ? arguments[5] : -1, a = 6 < arguments.length && void 0 !== arguments[6] ? arguments[6] : -1, _$s = 7 < arguments.length && void 0 !== arguments[7] ? arguments[7] : -1, c = 8 < arguments.length && void 0 !== arguments[8] ? arguments[8] : -1, u = 9 < arguments.length && void 0 !== arguments[9] ? arguments[9] : -1, _$l = {
                                        level_id: e,
                                        ad_cnt: t
                                    };
                                    e = {
                                        $level_id: e,
                                        $ad_cnt: t
                                    }, 0 < n.length && (e.$items = _$l.items = n), 0 < _$i.length && (e.$game_mode = _$l.game_mode = _$i), 0 <= _$o && (e.$duration = _$l.duration = _$o), 0 <= a && (e.$chapter_id = _$l.chapter_id = a), 0 <= _$r && (e.$enter_level_id = _$l.enter_level_id = _$r), 0 <= _$s && (e.$coin_amount = _$l.coin_amount = _$s), 0 <= c && (e.$stamina_value = _$l.stamina_value = c), 0 <= u && (e.$level_value = _$l.level_value = u), this.sdk && (t = this.sdk.track("LEVEL_EXIT", _$l), this._tencentSdkTrackErrorTrack("onLevelExit", t, _$l), j.tencentSdkLog("track onLevelExit")), this.track("$LevelExit", e), this.flush();
                                }
                            },
                            {
                                key: "TrackMPLevelFail",
                                value: function value(e, t) {
                                    var n = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : [], _$i = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : "", _$r = 4 < arguments.length && void 0 !== arguments[4] ? arguments[4] : -1, _$o = 5 < arguments.length && void 0 !== arguments[5] ? arguments[5] : -1, a = 6 < arguments.length && void 0 !== arguments[6] ? arguments[6] : -1, _$s = 7 < arguments.length && void 0 !== arguments[7] ? arguments[7] : -1, c = 8 < arguments.length && void 0 !== arguments[8] ? arguments[8] : -1, u = 9 < arguments.length && void 0 !== arguments[9] ? arguments[9] : -1, _$l = {
                                        level_id: e,
                                        ad_cnt: t
                                    };
                                    e = {
                                        $level_id: e,
                                        $ad_cnt: t
                                    }, 0 < n.length && (e.$items = _$l.items = n), 0 < _$i.length && (e.$game_mode = _$l.game_mode = _$i), 0 <= _$o && (e.$duration = _$l.duration = _$o), 0 <= a && (e.$chapter_id = _$l.chapter_id = a), 0 <= _$r && (e.$enter_level_id = _$l.enter_level_id = _$r), 0 <= _$s && (e.$coin_amount = _$l.coin_amount = _$s), 0 <= c && (e.$stamina_value = _$l.stamina_value = c), 0 <= u && (e.$level_value = _$l.level_value = u), this.sdk && (t = this.sdk.track("LEVEL_LOSE", _$l), this._tencentSdkTrackErrorTrack("onLevelClose", t, _$l), j.tencentSdkLog("track onLevelClose")), this.track("$LevelFail", e), this.flush();
                                }
                            },
                            {
                                key: "TrackMPLevelPass",
                                value: function value(e, t) {
                                    var n = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : [], _$i = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : "", _$r = 4 < arguments.length && void 0 !== arguments[4] ? arguments[4] : -1, _$o = 5 < arguments.length && void 0 !== arguments[5] ? arguments[5] : -1, a = 6 < arguments.length && void 0 !== arguments[6] ? arguments[6] : -1, _$s = 7 < arguments.length && void 0 !== arguments[7] ? arguments[7] : -1, c = 8 < arguments.length && void 0 !== arguments[8] ? arguments[8] : -1, u = 9 < arguments.length && void 0 !== arguments[9] ? arguments[9] : -1, _$l = {
                                        level_id: e,
                                        ad_cnt: t
                                    };
                                    e = {
                                        $level_id: e,
                                        $ad_cnt: t
                                    }, 0 < n.length && (e.$items = _$l.items = n), 0 < _$i.length && (e.$game_mode = _$l.game_mode = _$i), 0 <= _$o && (e.$duration = _$l.duration = _$o), 0 <= a && (e.$chapter_id = _$l.chapter_id = a), 0 <= _$r && (e.$enter_level_id = _$l.enter_level_id = _$r), 0 <= _$s && (e.$coin_amount = _$l.coin_amount = _$s), 0 <= c && (e.$stamina_value = _$l.stamina_value = c), 0 <= u && (e.$level_value = _$l.level_value = u), this.sdk && (t = this.sdk.track("LEVEL_PASS", _$l), this._tencentSdkTrackErrorTrack("onLevelPass", t, _$l), j.tencentSdkLog("track onLevelPass")), this.track("$LevelPass", e), this.flush();
                                }
                            },
                            {
                                key: "TrackMPAdPlacementShow",
                                value: function value(e) {
                                    var _$t;
                                    this.sdk && (_$t = this.sdk.track("AD_PLACEMENT_SHOW", {
                                        ad_placement_name: e
                                    }), this._tencentSdkTrackErrorTrack("onAdPlacementShow", _$t, {
                                        ad_placement_name: e
                                    }), j.tencentSdkLog("track onAdPlacementShow")), this.track("$IAAAdShow", {
                                        $ad_placement_type: e
                                    }), this.flush();
                                }
                            },
                            {
                                key: "TrackMPAdPlacementClick",
                                value: function value(e) {
                                    var _$t;
                                    this.sdk && (_$t = this.sdk.track("AD_CLICK", {
                                        ad_placement_name: e
                                    }), this._tencentSdkTrackErrorTrack("onAdPlacementClick", _$t, {
                                        ad_placement_name: e
                                    }), j.tencentSdkLog("track onAdPlacementClick")), this.track("$IAAAdClick", {
                                        $ad_placement_type: e
                                    }), this.flush();
                                }
                            },
                            {
                                key: "TrackMPAdPlacementVideoFinish",
                                value: function value(e) {
                                    var _$t;
                                    this.sdk && (_$t = this.sdk.track("AD_VIDEO_FINISH", {
                                        ad_placement_type: e
                                    }), this._tencentSdkTrackErrorTrack("onAdPlacementVideoFinish", _$t, {
                                        ad_placement_name: e
                                    }), j.tencentSdkLog("track onAdPlacementVideoFinish")), this.track("$IAAAdFinish", {
                                        $ad_placement_type: e
                                    }), this.flush();
                                }
                            },
                            {
                                key: "TrackMPAdPlacementVideoShow",
                                value: function value(e) {
                                    this.sdk && (_$t = this.sdk.track("AD_IMPRESSION", {
                                        ad_type: e
                                    }), this._tencentSdkTrackErrorTrack("onAdPlacementVideoShow", _$t, {
                                        ad_type: e
                                    }), j.tencentSdkLog("track onAdPlacementVideoShow"));
                                    var _$t = "" + e;
                                    this.track("$IAAAdPlay", {
                                        $ad_type: _$t
                                    }), this.flush();
                                }
                            },
                            {
                                key: "TrackMPEvent",
                                value: function value(e) {
                                    var _$t, n = 1 < arguments.length && void 0 !== arguments[1] ? arguments[1] : {};
                                    this.sdk && (_$t = this.sdk.track(e, n), this._tencentSdkTrackErrorTrack("onTrackMPEvent-" + e, _$t, n), j.tencentSdkLog("track onTrackMPEvent"));
                                }
                            }
                        ]), e;
                    }(), Qn = {
                        name: "GravityEngine",
                        enableLog: !1,
                        enableNative: !1
                    };
                    return Nt = function() {
                        function e(t) {
                            c(this, e), t.appId = O.checkAppId(t.clientId), t.accessToken = t.accessToken, t.accessToken || console.warn("GravityAnalytics: accessToken must be required"), t.serverUrl = "".concat(y.BASE_URL, "/event/collect/?access_token=").concat(t.accessToken);
                            var n = O.extend({}, Qn, P.getConfig());
                            O.isObject(t) ? this.config = O.extend(n, t) : this.config = n, this._init(this.config);
                        }
                        var _$t, n;
                        return l(e, [
                            {
                                key: "_isNativePlatform",
                                value: function value() {
                                    return !(!(this._isIOS() || this._isAndroid() || this._isHarmony()) || !this.config.enableNative) || (console.log("Platform:" + cc.sys.os), !1);
                                }
                            },
                            {
                                key: "_isIOS",
                                value: function value() {
                                    return !(!cc.sys.isNative || "iOS" !== cc.sys.os);
                                }
                            },
                            {
                                key: "_isAndroid",
                                value: function value() {
                                    return !(!cc.sys.isNative || "Android" !== cc.sys.os);
                                }
                            },
                            {
                                key: "_isHarmony",
                                value: function value() {
                                    return "OpenHarmony" === cc.sys.os;
                                }
                            },
                            {
                                key: "cocosCallNative",
                                value: function value(e, t) {
                                    for(var n = globalThis.native || cc.native, _$i = arguments.length, _$r = new Array(2 < _$i ? _$i - 2 : 0), _$o = 2; _$o < _$i; _$o++)_$r[_$o - 2] = arguments[_$o];
                                    return n && n.reflection && n.reflection.callStaticMethod || (n = globalThis.jsb || window.jsb) && n.reflection && n.reflection.callStaticMethod ? (n = n.reflection).callStaticMethod.apply(n, [
                                        e,
                                        t
                                    ].concat(_$r)) : (console.warn("Native reflection is not available (likely running on Web)"), null);
                                }
                            },
                            {
                                key: "commondCallNative",
                                value: function value(e) {
                                    var _$t = 1 < arguments.length && void 0 !== arguments[1] ? arguments[1] : "", n = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : "", _$i = "";
                                    return this._isAndroid() ? _$i = this.cocosCallNative("cn/gravity/engine/GravityEngineCocosCreatorAPI", "ge_onCocosCallNative", "(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;", e, _$t) : this._isIOS() ? _$i = this.cocosCallNative("GravityEngineCocosCreatorAPI", "ge_onCocosCallNative:data:", e, _$t) : this._isHarmony() && (_$i = this.cocosCallNative("entry/src/main/ets/GravityEngineCocosCreatorChannel", "entry/ge_onCocosCallNative", JSON.stringify({
                                        methodName: e,
                                        argStr: _$t
                                    }), !0)), _$i && 0 < _$i.length ? _$i : n;
                                }
                            },
                            {
                                key: "_init",
                                value: function value(e) {
                                    this.name = e.name, this.appId = e.clientId, this.accessToken = e.accessToken;
                                    var _$t = e.serverUrl || e.server_url;
                                    if (this.serverUrl = _$t, this._isNativePlatform()) this.initInstanceForNative();
                                    else try {
                                        this.geJs = new GravityAnalyticsAPIForJS(e);
                                    } catch (t) {
                                        this.geJs = new zn(e);
                                    }
                                }
                            },
                            {
                                key: "setupAndStart",
                                value: function value(e) {
                                    var _$t, n;
                                    this._isNativePlatform() ? (_$t = window, n = this, _$t.__autoTrackCallback = function(e) {
                                        return O.isFunction(n.config.autoTrack.callback) ? (e = n.config.autoTrack.callback(e), JSON.stringify(e)) : "{}";
                                    }, this.setupAndStartForNative()) : this.geJs.setupAndStart(e);
                                }
                            },
                            {
                                key: "track",
                                value: function value(e, t, n, i) {
                                    this._isNativePlatform() ? this.trackForNative(e, t, n) : this.geJs.track(e, t, n, i);
                                }
                            },
                            {
                                key: "flush",
                                value: function value() {
                                    this._isNativePlatform() ? this.commondCallNative("ge_flush") : this.geJs.flush();
                                }
                            },
                            {
                                key: "initializeWithHistoryUserInfo",
                                value: (n = s(r().mark(function e() {
                                    var _$t, n, _$i = arguments;
                                    return r().wrap(function(e) {
                                        for(;;)switch(e.prev = e.next){
                                            case 0:
                                                if (_$t = 0 < _$i.length && void 0 !== _$i[0] ? _$i[0] : {}, n = 1 < _$i.length ? _$i[1] : void 0, this._isNativePlatform()) return e.abrupt("return", new Promise(function(e, t) {
                                                    t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                                }));
                                                e.next = 4;
                                                break;
                                            case 4:
                                                return e.abrupt("return", this.geJs.initializeWithHistoryUserInfo(_$t, n));
                                            case 5:
                                            case "end":
                                                return e.stop();
                                        }
                                    }, e, this);
                                })), function() {
                                    return n.apply(this, arguments);
                                })
                            },
                            {
                                key: "initialize",
                                value: function value() {
                                    var _$e = this, _$t = 0 < arguments.length && void 0 !== arguments[0] ? arguments[0] : {}, n = 1 < arguments.length ? arguments[1] : void 0;
                                    return this._isNativePlatform() ? new Promise(function() {
                                        var n = s(r().mark(function n(i, o) {
                                            var a;
                                            return r().wrap(function(n) {
                                                for(;;)switch(n.prev = n.next){
                                                    case 0:
                                                        return n.prev = 0, n.next = 3, _$e.initializeForNative(_$t);
                                                    case 3:
                                                        if ((a = n.sent).startsWith("initError:")) return n.abrupt("return", o(a));
                                                        n.next = 8;
                                                        break;
                                                    case 8:
                                                        return n.abrupt("return", i(JSON.parse(a)));
                                                    case 9:
                                                        n.next = 14;
                                                        break;
                                                    case 11:
                                                        return n.prev = 11, n.t0 = n.catch(0), n.abrupt("return", o(n.t0));
                                                    case 14:
                                                    case "end":
                                                        return n.stop();
                                                }
                                            }, n, null, [
                                                [
                                                    0,
                                                    11
                                                ]
                                            ]);
                                        }));
                                        return function(e, t) {
                                            return n.apply(this, arguments);
                                        };
                                    }()) : this.geJs.initialize(_$t, n);
                                }
                            },
                            {
                                key: "updateUserInfo",
                                value: function value() {
                                    var _$e = 0 < arguments.length && void 0 !== arguments[0] ? arguments[0] : {};
                                    if (!this._isNativePlatform()) return this.geJs.updateUserInfo(_$e);
                                    this.commondCallNative("ge_updateUserInfo", JSON.stringify(_$e));
                                }
                            },
                            {
                                key: "registerEvent",
                                value: function value() {
                                    if (!this._isNativePlatform()) return this.geJs.registerEvent();
                                    this.trackForNative("$AppRegister", {}), this.flush();
                                }
                            },
                            {
                                key: "loginEvent",
                                value: function value() {
                                    if (!this._isNativePlatform()) return this.geJs.loginEvent();
                                }
                            },
                            {
                                key: "logoutEvent",
                                value: function value() {
                                    if (!this._isNativePlatform()) return this.geJs.logoutEvent();
                                }
                            },
                            {
                                key: "payEvent",
                                value: function value(e, t, n, i, r) {
                                    if (!this._isNativePlatform()) return this.geJs.payEvent(e, t, n, i, r);
                                    if ("number" != typeof e) throw new Error("pay_amount must be a number");
                                    if ("string" != typeof t) throw new Error("pay_type must be a string");
                                    if ("string" != typeof n) throw new Error("order_id must be a string");
                                    if ("string" != typeof i) throw new Error("pay_reason must be a string");
                                    if ("string" != typeof r) throw new Error("pay_method must be a string");
                                    this.trackForNative("$PayEvent", {
                                        $pay_amount: e,
                                        $pay_type: t,
                                        $order_id: n,
                                        $pay_reason: i,
                                        $pay_method: r
                                    }), this.flush();
                                }
                            },
                            {
                                key: "bindTAThirdPlatform",
                                value: function value(e, t) {
                                    if (!this._isNativePlatform()) return this.geJs.bindTAThirdPlatform(e, t);
                                    if (!e && !t) throw new Error("taAccountId or taDistinctId must be required");
                                    if (e && "string" != typeof e) throw new Error("taAccountId must be a string");
                                    if (t && "string" != typeof t) throw new Error("taDistinctId must be a string");
                                    this.trackForNative("$BindThirdPlatform", {
                                        $third_platform_type: "ta",
                                        $ta_account_id: e,
                                        $ta_distinct_id: t
                                    }), this.flush();
                                }
                            },
                            {
                                key: "nativeAdShowEvent",
                                value: function value(e, t, n, i, r, o) {
                                    if (!this._isNativePlatform()) return new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u53ea\u652f\u6301\u539f\u751f");
                                    });
                                    this.trackForNative("$AdShow", {
                                        $ad_through: e,
                                        $ad_placement_id: t,
                                        $ad_source_id: n,
                                        $ad_type: i,
                                        $adn_type: r,
                                        $ecpm: o
                                    }), this.flush();
                                }
                            },
                            {
                                key: "miniGameAdShowEvent",
                                value: function value(e, t, n) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.adShowEvent(e, t, n);
                                }
                            },
                            {
                                key: "adShowEvent",
                                value: function value(e, t, n) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.adShowEvent(e, t, n);
                                }
                            },
                            {
                                key: "userSet",
                                value: function value(e, t, n) {
                                    this._isNativePlatform() ? this.userSetForNative(e, t) : this.geJs.userSet(e, t, n);
                                }
                            },
                            {
                                key: "userSetOnce",
                                value: function value(e, t, n) {
                                    this._isNativePlatform() ? this.userSetOnceForNative(e, t) : this.geJs.userSetOnce(e, t, n);
                                }
                            },
                            {
                                key: "userUnset",
                                value: function value(e, t, n) {
                                    this._isNativePlatform() ? this.userUnsetForNative(e, t) : this.geJs.userUnset(e, t, n);
                                }
                            },
                            {
                                key: "userDel",
                                value: function value(e, t) {
                                    this._isNativePlatform() ? this.userDelForNative(e) : this.geJs.userDel(e, t);
                                }
                            },
                            {
                                key: "userAdd",
                                value: function value(e, t, n) {
                                    this._isNativePlatform() ? this.userAddForNative(e, t) : this.geJs.userAdd(e, t, n);
                                }
                            },
                            {
                                key: "userNumberMax",
                                value: function value(e, t, n) {
                                    this._isNativePlatform() ? this.userNumberMaxForNative(e, t) : this.geJs.userNumberMax(e, t, n);
                                }
                            },
                            {
                                key: "userNumberMin",
                                value: function value(e, t, n) {
                                    this._isNativePlatform() ? this.userNumberMinForNative(e, t) : this.geJs.userNumberMin(e, t, n);
                                }
                            },
                            {
                                key: "userAppend",
                                value: function value(e, t, n) {
                                    this._isNativePlatform() ? this.userAppendForNative(e, t) : this.geJs.userAppend(e, t, n);
                                }
                            },
                            {
                                key: "userUniqAppend",
                                value: function value(e, t, n) {
                                    this._isNativePlatform() ? this.userUniqAppendForNative(e, t) : this.geJs.userUniqAppend(e, t, n);
                                }
                            },
                            {
                                key: "authorizeOpenID",
                                value: function value(e) {
                                    this.identify(e);
                                }
                            },
                            {
                                key: "identify",
                                value: function value(e) {
                                    this._isNativePlatform() ? this.identifyForNative(e) : this.geJs.identify(e);
                                }
                            },
                            {
                                key: "getDistinctId",
                                value: function value() {
                                    return this._isNativePlatform() ? this.getDistinctIdForNative() : this.geJs.getDistinctId();
                                }
                            },
                            {
                                key: "login",
                                value: function value(e) {
                                    this._isNativePlatform() ? this.loginForNative(e) : this.geJs.login(e);
                                }
                            },
                            {
                                key: "getAccountId",
                                value: function value() {
                                    return this._isNativePlatform() ? this.getAccountIdForNative() : this.geJs.getAccountId();
                                }
                            },
                            {
                                key: "logout",
                                value: function value() {
                                    this._isNativePlatform() ? this.logoutForNative() : this.geJs.logout();
                                }
                            },
                            {
                                key: "setSuperProperties",
                                value: function value(e) {
                                    this._isNativePlatform() ? this.setSuperPropertiesForNative(e) : this.geJs.setSuperProperties(e);
                                }
                            },
                            {
                                key: "clearSuperProperties",
                                value: function value() {
                                    this._isNativePlatform() ? this.clearSuperPropertiesForNative() : this.geJs.clearSuperProperties();
                                }
                            },
                            {
                                key: "unsetSuperProperty",
                                value: function value(e) {
                                    this._isNativePlatform() ? this.unsetSuperPropertyForNative(e) : this.geJs.unsetSuperProperty(e);
                                }
                            },
                            {
                                key: "getSuperProperties",
                                value: function value() {
                                    return this._isNativePlatform() ? this.getSuperPropertiesForNative() : this.geJs.getSuperProperties();
                                }
                            },
                            {
                                key: "getPresetProperties",
                                value: function value() {
                                    var _$e, _$t, n, _$i;
                                    return this._isNativePlatform() ? (_$e = this.getPresetPropertiesForNative(), _$t = {}, _$i = _$e.$system_language, _$t.system_language = O.isUndefined(_$i) ? "" : _$i, _$i = _$e.$os, _$t.os = O.isUndefined(_$i) ? "" : _$i, _$i = _$e.$screen_width, _$t.screenWidth = O.isUndefined(_$i) ? 0 : _$i, _$i = _$e.$screen_height, _$t.screenHeight = O.isUndefined(_$i) ? 0 : _$i, _$i = _$e.$network_type, _$t.networkType = O.isUndefined(_$i) ? "" : _$i, _$i = _$e.$device_model, _$t.deviceModel = O.isUndefined(_$i) ? "" : _$i, _$i = _$e.$os_version, _$t.osVersion = O.isUndefined(_$i) ? "" : _$i, _$t.deviceId = this.getDeviceId(), n = 0 - (new Date).getTimezoneOffset() / 60, _$t.zoneOffset = n, _$i = _$e.$manufacturer, _$t.manufacturer = O.isUndefined(_$i) ? "" : _$i, _$i = _$e.$manufacturer, _$t.brand = O.isUndefined(_$i) ? "" : _$i, _$t.toEventPresetProperties = function() {
                                        return {
                                            $device_model: _$t.deviceModel,
                                            $device_id: _$t.deviceId,
                                            $screen_width: _$t.screenWidth,
                                            $screen_height: _$t.screenHeight,
                                            $system_language: _$t.system_language,
                                            $os: _$t.os,
                                            $os_version: _$t.osVersion,
                                            $network_type: _$t.networkType,
                                            $zone_offset: n,
                                            $manufacturer: _$t.manufacturer,
                                            $brand: _$t.manufacturer
                                        };
                                    }, _$t) : this.geJs.getPresetProperties();
                                }
                            },
                            {
                                key: "setDynamicSuperProperties",
                                value: function value(e) {
                                    this._isNativePlatform() ? "function" == typeof e ? (this.dynamicProperties = e, window.__dynamicPropertiesForNative = function(t) {
                                        return console.log("__dynamicPropertiesForNative: native msg: ", t), t = e(), t = O.encodeDates(t), returnDynamicSuperPropertiesForNative(t), this.commondCallNative("dynamicPropertiesForNative", JSON.stringify(t)), JSON.stringify(t);
                                    }, this.commondCallNative("ge_setDynamicSuperProperties", "__dynamicPropertiesForNative")) : logger.warn("setDynamicSuperProperties parameter must be a function type") : this.geJs.setDynamicSuperProperties(e);
                                }
                            },
                            {
                                key: "timeEvent",
                                value: function value(e, t) {
                                    return this._isNativePlatform() ? this.timeEventForNative(e) : this.geJs.timeEvent(e, t);
                                }
                            },
                            {
                                key: "getDeviceId",
                                value: function value() {
                                    return this._isNativePlatform() ? this.getDeviceIdForNative() : this.geJs.getDeviceId();
                                }
                            },
                            {
                                key: "setTrackStatus",
                                value: function value(e) {
                                    this._isNativePlatform() ? this.setTrackStatusForNative(e) : this.geJs.setTrackStatus(e);
                                }
                            },
                            {
                                key: "trackForNative",
                                value: function value(e, t, n) {
                                    O.isUndefined(e) || (t = O.isUndefined(t) ? {} : t, t = O.extend(t, this.dynamicProperties ? this.dynamicProperties() : {}), e = {
                                        eventName: e,
                                        properties: t = O.encodeDates(t)
                                    }, O.isDate(n) && (e[n] = n.getTime()), this.commondCallNative("ge_track", JSON.stringify(e)));
                                }
                            },
                            {
                                key: "timeEventForNative",
                                value: function value(e) {
                                    O.isUndefined(e) || this.commondCallNative("ge_timeEvent", JSON.stringify({
                                        eventName: e
                                    }));
                                }
                            },
                            {
                                key: "loginForNative",
                                value: function value(e) {
                                    O.isUndefined(e) || this.commondCallNative("ge_login", JSON.stringify({
                                        loginId: e
                                    }));
                                }
                            },
                            {
                                key: "logoutForNative",
                                value: function value() {
                                    this.commondCallNative("ge_logout");
                                }
                            },
                            {
                                key: "setSuperPropertiesForNative",
                                value: function value(e) {
                                    O.isUndefined(e) || (e = O.encodeDates(e), this.commondCallNative("ge_setSuperProperties", JSON.stringify({
                                        properties: e
                                    })));
                                }
                            },
                            {
                                key: "getSuperPropertiesForNative",
                                value: function value() {
                                    var _$e = this.commondCallNative("ge_getSuperProperties", "", "{}");
                                    return JSON.parse(_$e);
                                }
                            },
                            {
                                key: "unsetSuperPropertyForNative",
                                value: function value(e) {
                                    O.isUndefined(e) || this.commondCallNative("ge_unsetSuperProperty", JSON.stringify({
                                        property: e
                                    }));
                                }
                            },
                            {
                                key: "clearSuperPropertiesForNative",
                                value: function value() {
                                    this.commondCallNative("ge_clearSuperProperties");
                                }
                            },
                            {
                                key: "userSetForNative",
                                value: function value(e, t) {
                                    O.isUndefined(e) || (e = {
                                        properties: e = O.encodeDates(e)
                                    }, O.isDate(t) && (e[t] = t.getTime()), this.commondCallNative("ge_userSet", JSON.stringify(e)));
                                }
                            },
                            {
                                key: "userSetOnceForNative",
                                value: function value(e, t) {
                                    O.isUndefined(e) || (e = {
                                        properties: e = O.encodeDates(e)
                                    }, O.isDate(t) && (e[t] = t.getTime()), this.commondCallNative("ge_userSetOnce", JSON.stringify(e)));
                                }
                            },
                            {
                                key: "userAppendForNative",
                                value: function value(e, t) {
                                    O.isUndefined(e) || (e = {
                                        properties: e = O.encodeDates(e)
                                    }, O.isDate(t) && (e[t] = t.getTime()), this.commondCallNative("ge_userAppend", JSON.stringify(e)));
                                }
                            },
                            {
                                key: "userUniqAppendForNative",
                                value: function value(e, t) {
                                    O.isUndefined(e) || (e = {
                                        properties: e = O.encodeDates(e)
                                    }, O.isDate(t) && (e[t] = t.getTime()), this.commondCallNative("ge_userUniqAppend", JSON.stringify(e)));
                                }
                            },
                            {
                                key: "userAddForNative",
                                value: function value(e, t) {
                                    O.isUndefined(e) || (e = {
                                        properties: e = O.encodeDates(e)
                                    }, O.isDate(t) && (e[t] = t.getTime()), this.commondCallNative("ge_userAdd", JSON.stringify(e)));
                                }
                            },
                            {
                                key: "userNumberMaxForNative",
                                value: function value(e, t) {
                                    O.isUndefined(e) || (e = {
                                        properties: e = O.encodeDates(e)
                                    }, O.isDate(t) && (e[t] = t.getTime()), this.commondCallNative("ge_userNumberMax", JSON.stringify(e)));
                                }
                            },
                            {
                                key: "userNumberMinForNative",
                                value: function value(e, t) {
                                    O.isUndefined(e) || (e = {
                                        properties: e = O.encodeDates(e)
                                    }, O.isDate(t) && (e[t] = t.getTime()), this.commondCallNative("ge_userNumberMin", JSON.stringify(e)));
                                }
                            },
                            {
                                key: "userUnsetForNative",
                                value: function value(e, t) {
                                    O.isUndefined(e) || (e = {
                                        property: e
                                    }, O.isDate(t) && (e[t] = t.getTime()), this.commondCallNative("ge_userUnset", JSON.stringify(e)));
                                }
                            },
                            {
                                key: "userDelForNative",
                                value: function value(e) {
                                    var _$t = {};
                                    O.isDate(e) && (_$t[e] = e.getTime()), this.commondCallNative("ge_userDel", JSON.stringify(_$t));
                                }
                            },
                            {
                                key: "authorizeOpenIDForNative",
                                value: function value(e) {
                                    this.identifyForNative(e);
                                }
                            },
                            {
                                key: "identifyForNative",
                                value: function value(e) {
                                    O.isUndefined(e) || this.commondCallNative("ge_identify", JSON.stringify({
                                        distinctId: e
                                    }));
                                }
                            },
                            {
                                key: "initInstanceForNative",
                                value: function value() {
                                    var _$e = {
                                        libName: "Cocos",
                                        libVersion: y.LIB_VERSION
                                    };
                                    this.commondCallNative("ge_setCustomerLibInfo", JSON.stringify(_$e));
                                }
                            },
                            {
                                key: "setupAndStartForNative",
                                value: function value() {
                                    var _$e = O.extend({}, this.config);
                                    this.commondCallNative("ge_setupAndStart", JSON.stringify(_$e));
                                }
                            },
                            {
                                key: "initializeForNative",
                                value: (_$t = s(r().mark(function e(t) {
                                    var n, _$i, _$o, a, _$s, c, u, _$l;
                                    return r().wrap(function(e) {
                                        for(;;)switch(e.prev = e.next){
                                            case 0:
                                                u = this.config.accessToken, n = (null == t ? void 0 : t.channel) || "", _$i = (null == t ? void 0 : t.enable_sync_attribution) || !1, _$o = (null == t ? void 0 : t.caid1) || "", a = (null == t ? void 0 : t.caid2) || "", _$s = (null == t ? void 0 : t.caid) || "", c = (null == t ? void 0 : t.enableAsa) || !0, u = {
                                                    access_token: u,
                                                    channel: n,
                                                    clientId: this.config.clientId,
                                                    caid1: _$o,
                                                    caid2: a,
                                                    caid: _$s,
                                                    enableAsa: c,
                                                    needReturnAttribution: _$i
                                                }, (_$l = window).ge_nativeInitResult = "", _$l.__initializeCallBackForNative = function(e) {
                                                    _$l.ge_nativeInitResult = e;
                                                }, this.commondCallNative("ge_initialize", JSON.stringify(u));
                                            case 12:
                                                if (0 == _$l.ge_nativeInitResult.length) return e.next = 15, O.sleep(1e3);
                                                e.next = 17;
                                                break;
                                            case 15:
                                                e.next = 12;
                                                break;
                                            case 17:
                                                return e.abrupt("return", _$l.ge_nativeInitResult);
                                            case 18:
                                            case "end":
                                                return e.stop();
                                        }
                                    }, e, this);
                                })), function(e) {
                                    return _$t.apply(this, arguments);
                                })
                            },
                            {
                                key: "getDeviceIdForNative",
                                value: function value() {
                                    return this.commondCallNative("ge_getDeviceId");
                                }
                            },
                            {
                                key: "getDistinctIdForNative",
                                value: function value() {
                                    return this.commondCallNative("ge_getDistinctId");
                                }
                            },
                            {
                                key: "getAccountIdForNative",
                                value: function value() {
                                    return this.commondCallNative("ge_getAccountId");
                                }
                            },
                            {
                                key: "getPresetPropertiesForNative",
                                value: function value() {
                                    return this.commondCallNative("ge_getPresetProperties", "", "{}");
                                }
                            },
                            {
                                key: "setTrackStatusForNative",
                                value: function value(e) {
                                    this.commondCallNative("ge_setTrackStatus", e);
                                }
                            },
                            {
                                key: "getWechatOpenId",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.getWechatOpenId(e);
                                }
                            },
                            {
                                key: "getKuaishouOpenId",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.getKuaishouOpenId(e);
                                }
                            },
                            {
                                key: "getDouyinOpenId",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.getDouyinOpenId(e);
                                }
                            },
                            {
                                key: "getBilibiliOpenId",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.getBilibiliOpenId(e);
                                }
                            },
                            {
                                key: "tencentSDKRegisterTrack",
                                value: function value() {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.tencentSDKRegisterTrack();
                                }
                            },
                            {
                                key: "checkUserInfo",
                                value: function value() {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.checkUserInfo();
                                }
                            },
                            {
                                key: "setupUserInfo",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.setupUserInfo(e);
                                }
                            },
                            {
                                key: "payEventToTencent",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.payEventToTencent(e);
                                }
                            },
                            {
                                key: "onUpdateLevelEvent",
                                value: function value(e, t) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onUpdateLevelEvent(e, t);
                                }
                            },
                            {
                                key: "onRegisterEvent",
                                value: function value() {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onRegisterEvent();
                                }
                            },
                            {
                                key: "onCreateRoleEvent",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onCreateRoleEvent(e);
                                }
                            },
                            {
                                key: "onCreateRoleEventWithParams",
                                value: function value(e, t) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onCreateRoleEventWithParams(e, t);
                                }
                            },
                            {
                                key: "onTutorialFinishEvent",
                                value: function value() {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onTutorialFinishEvent();
                                }
                            },
                            {
                                key: "onViewMallContentEvent",
                                value: function value() {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onViewMallContentEvent();
                                }
                            },
                            {
                                key: "onViewActivityContentEvent",
                                value: function value() {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onViewActivityContentEvent();
                                }
                            },
                            {
                                key: "onAddToWishListEvent",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onAddToWishListEvent(e);
                                }
                            },
                            {
                                key: "onShareEvent",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onShareEvent(e);
                                }
                            },
                            {
                                key: "filterAndReportPayEventToTencent",
                                value: function value(e, t) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.filterAndReportPayEventToTencent(e, t);
                                }
                            },
                            {
                                key: "preInit",
                                value: function value() {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.preInit();
                                }
                            },
                            {
                                key: "onUpdateLevelEventWithParams",
                                value: function value(e, t, n) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onUpdateLevelEventWithParams(e, t, n);
                                }
                            },
                            {
                                key: "onTutorialFinishEventWithParams",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onTutorialFinishEventWithParams(e);
                                }
                            },
                            {
                                key: "onViewMallContentEventWithParams",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onViewMallContentEventWithParams(e);
                                }
                            },
                            {
                                key: "onViewActivityContentEventWithParams",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onViewActivityContentEventWithParams(e);
                                }
                            },
                            {
                                key: "onAddToWishListEventWithParams",
                                value: function value(e, t) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onAddToWishListEventWithParams(e, t);
                                }
                            },
                            {
                                key: "onShareEventWithParams",
                                value: function value(e, t) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.onShareEventWithParams(e, t);
                                }
                            },
                            {
                                key: "getCurrentClientId",
                                value: function value() {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.getCurrentClientId();
                                }
                            },
                            {
                                key: "TrackMPLoadFinish",
                                value: function value() {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.TrackMPLoadFinish();
                                }
                            },
                            {
                                key: "TrackMPSubscribe",
                                value: function value() {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.TrackMPSubscribe();
                                }
                            },
                            {
                                key: "TrackMPTutorialStart",
                                value: function value() {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.TrackMPTutorialStart();
                                }
                            },
                            {
                                key: "TrackMPLevelEnter",
                                value: function value(e) {
                                    var _$t = 1 < arguments.length && void 0 !== arguments[1] ? arguments[1] : "", n = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : "", _$i = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : -1, _$r = 4 < arguments.length && void 0 !== arguments[4] ? arguments[4] : -1, _$o = 5 < arguments.length && void 0 !== arguments[5] ? arguments[5] : -1, a = 6 < arguments.length && void 0 !== arguments[6] ? arguments[6] : -1;
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.TrackMPLevelEnter(e, _$t, n, _$i, _$r, _$o, a);
                                }
                            },
                            {
                                key: "TrackMPLevelExit",
                                value: function value(e, t) {
                                    var n = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : [], _$i = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : "", _$r = 4 < arguments.length && void 0 !== arguments[4] ? arguments[4] : -1, _$o = 5 < arguments.length && void 0 !== arguments[5] ? arguments[5] : -1, a = 6 < arguments.length && void 0 !== arguments[6] ? arguments[6] : -1, _$s = 7 < arguments.length && void 0 !== arguments[7] ? arguments[7] : -1, c = 8 < arguments.length && void 0 !== arguments[8] ? arguments[8] : -1, u = 9 < arguments.length && void 0 !== arguments[9] ? arguments[9] : -1;
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.TrackMPLevelExit(e, t, n, _$i, _$r, _$o, a, _$s, c, u);
                                }
                            },
                            {
                                key: "TrackMPLevelFail",
                                value: function value(e, t) {
                                    var n = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : [], _$i = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : "", _$r = 4 < arguments.length && void 0 !== arguments[4] ? arguments[4] : -1, _$o = 5 < arguments.length && void 0 !== arguments[5] ? arguments[5] : -1, a = 6 < arguments.length && void 0 !== arguments[6] ? arguments[6] : -1, _$s = 7 < arguments.length && void 0 !== arguments[7] ? arguments[7] : -1, c = 8 < arguments.length && void 0 !== arguments[8] ? arguments[8] : -1, u = 9 < arguments.length && void 0 !== arguments[9] ? arguments[9] : -1;
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.TrackMPLevelFail(e, t, n, _$i, _$r, _$o, a, _$s, c, u);
                                }
                            },
                            {
                                key: "TrackMPLevelPass",
                                value: function value(e, t) {
                                    var n = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : [], _$i = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : "", _$r = 4 < arguments.length && void 0 !== arguments[4] ? arguments[4] : -1, _$o = 5 < arguments.length && void 0 !== arguments[5] ? arguments[5] : -1, a = 6 < arguments.length && void 0 !== arguments[6] ? arguments[6] : -1, _$s = 7 < arguments.length && void 0 !== arguments[7] ? arguments[7] : -1, c = 8 < arguments.length && void 0 !== arguments[8] ? arguments[8] : -1, u = 9 < arguments.length && void 0 !== arguments[9] ? arguments[9] : -1;
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.TrackMPLevelPass(e, t, n, _$i, _$r, _$o, a, _$s, c, u);
                                }
                            },
                            {
                                key: "TrackMPAdPlacementShow",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.TrackMPAdPlacementShow(e);
                                }
                            },
                            {
                                key: "TrackMPAdPlacementClick",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.TrackMPAdPlacementClick(e);
                                }
                            },
                            {
                                key: "TrackMPAdPlacementVideoFinish",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.TrackMPAdPlacementVideoFinish(e);
                                }
                            },
                            {
                                key: "TrackMPAdPlacementVideoShow",
                                value: function value(e) {
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.TrackMPAdPlacementVideoShow(e);
                                }
                            },
                            {
                                key: "TrackMPEvent",
                                value: function value(e) {
                                    var _$t = 1 < arguments.length && void 0 !== arguments[1] ? arguments[1] : {};
                                    return this._isNativePlatform() ? new Promise(function(e, t) {
                                        t("\u65b9\u6cd5\u6682\u65f6\u4e0d\u652f\u6301\u539f\u751f");
                                    }) : this.geJs.TrackMPEvent(e, _$t);
                                }
                            }
                        ]), e;
                    }(), window.GravityAnalyticsAPI = Nt, window.GravityAnalyticsAPIForJS = zn, Nt;
                }), cc._RF.pop();
            }).call(this, "undefined" != typeof global ? global : "undefined" != typeof self ? self : "undefined" != typeof window ? window : {}, e("buffer").Buffer);
        },
        {
            buffer: 2
        }
    ],
    uv1: [
        function(e, t, n) {
            "use strict";
            cc._RF.push(t, "2fcbbfNM91HjJD4jUO9LTZ7", "uv1");
            var i, r = this && this.__extends || (i = function(e, t) {
                return (i = Object.setPrototypeOf || _instanceof._({
                    __proto__: []
                }, Array) && function(e, t) {
                    e.__proto__ = t;
                } || function(e, t) {
                    for(var _$n in t)Object.prototype.hasOwnProperty.call(t, _$n) && (e[_$n] = t[_$n]);
                })(e, t);
            }, function(e, t) {
                function n() {
                    this.constructor = e;
                }
                i(e, t), e.prototype = null === t ? Object.create(t) : (n.prototype = t.prototype, new n);
            }), o = this && this.__decorate || function(e, t, n, i) {
                var r, o = arguments.length, a = o < 3 ? t : null === i ? i = Object.getOwnPropertyDescriptor(t, n) : i;
                if ("object" == (typeof Reflect === "undefined" ? "undefined" : _type_of._(Reflect)) && "function" == typeof Reflect.decorate) a = Reflect.decorate(e, t, n, i);
                else for(var s = e.length - 1; s >= 0; s--)(r = e[s]) && (a = (o < 3 ? r(a) : o > 3 ? r(t, n, a) : r(t, n)) || a);
                return o > 3 && a && Object.defineProperty(t, n, a), a;
            };
            Object.defineProperty(n, "__esModule", {
                value: !0
            });
            var a = cc._decorator, s = a.ccclass, c = a.property, u = function(e) {
                function t() {
                    var _$t = null !== e && e.apply(this, arguments) || this;
                    return _$t.spd = .001, _$t.time = 0, _$t;
                }
                return r(t, e), t.prototype.start = function() {
                    this.time = 0, this._material = this.getComponent(cc.Sprite).getMaterial(0);
                }, t.prototype.update = function() {
                    this.time += this.spd, this._material.setProperty("time", this.time);
                }, o([
                    c(cc.Integer)
                ], t.prototype, "spd", void 0), o([
                    s
                ], t);
            }(cc.Component);
            n.default = u, cc._RF.pop();
        },
        {}
    ],
    uv2: [
        function(e, t, n) {
            "use strict";
            cc._RF.push(t, "9b821oCQ8VAk6Y87zdGlvOM", "uv2");
            var i, r = this && this.__extends || (i = function(e, t) {
                return (i = Object.setPrototypeOf || _instanceof._({
                    __proto__: []
                }, Array) && function(e, t) {
                    e.__proto__ = t;
                } || function(e, t) {
                    for(var _$n in t)Object.prototype.hasOwnProperty.call(t, _$n) && (e[_$n] = t[_$n]);
                })(e, t);
            }, function(e, t) {
                function n() {
                    this.constructor = e;
                }
                i(e, t), e.prototype = null === t ? Object.create(t) : (n.prototype = t.prototype, new n);
            }), o = this && this.__decorate || function(e, t, n, i) {
                var r, o = arguments.length, a = o < 3 ? t : null === i ? i = Object.getOwnPropertyDescriptor(t, n) : i;
                if ("object" == (typeof Reflect === "undefined" ? "undefined" : _type_of._(Reflect)) && "function" == typeof Reflect.decorate) a = Reflect.decorate(e, t, n, i);
                else for(var s = e.length - 1; s >= 0; s--)(r = e[s]) && (a = (o < 3 ? r(a) : o > 3 ? r(t, n, a) : r(t, n)) || a);
                return o > 3 && a && Object.defineProperty(t, n, a), a;
            };
            Object.defineProperty(n, "__esModule", {
                value: !0
            });
            var a = cc._decorator, s = a.ccclass, c = (a.property, function(e) {
                function t() {
                    var _$t = null !== e && e.apply(this, arguments) || this;
                    return _$t.time = 0, _$t;
                }
                return r(t, e), t.prototype.start = function() {
                    this.time = 0, this._material = this.getComponent(cc.Sprite).getMaterial(0);
                }, t.prototype.update = function() {
                    this.time += .052109375, this._material.setProperty("time", this.time);
                }, o([
                    s
                ], t);
            }(cc.Component));
            n.default = c, cc._RF.pop();
        },
        {}
    ]
}, {}, [
    "GameVersionMng",
    "FistShowAndLoadBundle",
    "gravityengine.mg.cocoscreator.min",
    "uv1",
    "uv2"
]);
 
 			});
 		define("ccRequire.js", function(require, module, exports){ 			
"use strict";
var moduleMap = {
    'src/assets/Scripts/Common/jszip.min.js': function() {
        return require('src/assets/Scripts/Common/jszip.min.js');
    },
    'src/assets/Scripts/SDK/sha1.min.js': function() {
        return require('src/assets/Scripts/SDK/sha1.min.js');
    },
    'assets/internal/index.js': function() {
        return require('assets/internal/index.js');
    },
    'src/scripts/RemoteResource/index.js': function() {
        return require('src/scripts/RemoteResource/index.js');
    },
    'src/scripts/Data/index.js': function() {
        return require('src/scripts/Data/index.js');
    },
    'src/scripts/i18n/index.js': function() {
        return require('src/scripts/i18n/index.js');
    },
    'src/scripts/sounds/index.js': function() {
        return require('src/scripts/sounds/index.js');
    },
    'src/scripts/bullets/index.js': function() {
        return require('src/scripts/bullets/index.js');
    },
    'src/scripts/bulletSG/index.js': function() {
        return require('src/scripts/bulletSG/index.js');
    },
    'src/scripts/driver/index.js': function() {
        return require('src/scripts/driver/index.js');
    },
    'src/scripts/effect/index.js': function() {
        return require('src/scripts/effect/index.js');
    },
    'src/scripts/enemys/index.js': function() {
        return require('src/scripts/enemys/index.js');
    },
    'assets/homeland/index.js': function() {
        return require('assets/homeland/index.js');
    },
    'src/scripts/Pet/index.js': function() {
        return require('src/scripts/Pet/index.js');
    },
    'src/scripts/players/index.js': function() {
        return require('src/scripts/players/index.js');
    },
    'assets/rider/index.js': function() {
        return require('assets/rider/index.js');
    },
    'assets/shipin/index.js': function() {
        return require('assets/shipin/index.js');
    },
    'src/scripts/skills/index.js': function() {
        return require('src/scripts/skills/index.js');
    },
    'src/scripts/ui/index.js': function() {
        return require('src/scripts/ui/index.js');
    },
    'src/scripts/zhuandao/index.js': function() {
        return require('src/scripts/zhuandao/index.js');
    },
    'assets/start-scene/index.js': function() {
        return require('assets/start-scene/index.js');
    }
};
window.__cocos_require__ = function(moduleName) {
    var func = moduleMap[moduleName];
    if (!func) {
        throw new Error("cannot find module ".concat(moduleName));
    }
    return func();
};
 
 			});
 		define("main.js", function(require, module, exports){ 			
"use strict";
/** 部分机型/开发者工具不返回 safeArea，adapter-min 解构时会读 undefined.top 崩溃 */ function patchWeChatSafeAreaAdapter() {
    var ga = window.__globalAdapter;
    if (!ga || typeof ga.getSafeArea !== "function") {
        return;
    }
    var originGetSafeArea = ga.getSafeArea;
    ga.getSafeArea = function() {
        try {
            var area = originGetSafeArea.call(ga);
            if (area && typeof area.top === "number") {
                return area;
            }
        } catch (e) {
        /* adapter 内部 safeArea 为空时会抛错，走下方兜底 */ }
        var wxApi = window.wx;
        var info = wxApi && wxApi.getSystemInfoSync ? wxApi.getSystemInfoSync() : {};
        var safe = info.safeArea;
        if (safe && typeof safe.top === "number") {
            return safe;
        }
        var w = info.windowWidth || info.screenWidth || 0;
        var h = info.windowHeight || info.screenHeight || 0;
        return {
            top: 0,
            left: 0,
            right: w,
            bottom: h,
            width: w,
            height: h
        };
    };
}
window.boot = function() {
    patchWeChatSafeAreaAdapter();
    var settings = window._CCSettings;
    window._CCSettings = undefined;
    console.log('MARK boot-start');var onStart = function onStart() {
        cc.view.enableRetina(true);
        cc.view.resizeWithBrowserSize(true);
        var launchScene = settings.launchScene; // load scene
        cc.director.loadScene(launchScene, null, function() {
            console.log('Success to load scene: ' + launchScene);
        });
    };
    var isSubContext = cc.sys.platform === cc.sys.WECHAT_GAME_SUB;
    var option = {
        id: 'GameCanvas',
        debugMode: settings.debug ? cc.debug.DebugMode.INFO : cc.debug.DebugMode.ERROR,
        showFPS: !isSubContext && settings.debug,
        frameRate: 60,
        groupList: settings.groupList,
        collisionMatrix: settings.collisionMatrix
    };
    console.log('MARK am-init-before');cc.assetManager.init({
        bundleVers: settings.bundleVers,
        subpackages: settings.subpackages,
        remoteBundles: settings.remoteBundles,
        server: settings.server,
        subContextRoot: settings.subContextRoot
    });
    var RESOURCES = cc.AssetManager.BuiltinBundleName.RESOURCES;
    var INTERNAL = cc.AssetManager.BuiltinBundleName.INTERNAL;
    var MAIN = cc.AssetManager.BuiltinBundleName.MAIN;
    var START_SCENE = cc.AssetManager.BuiltinBundleName.START_SCENE;
    var bundleRoot = [
        INTERNAL
    ];
    settings.hasResourcesBundle && bundleRoot.push(RESOURCES);
    settings.hasStartSceneBundle && bundleRoot.push(MAIN);
    var count = 0;
    function cb(err) {
        if (err) return console.error(err.message, err.stack);
        count++;console.log('MARK cb count='+count+'/'+(bundleRoot.length+1));
        if (count === bundleRoot.length + 1) {
            // if there is start-scene bundle. should load start-scene bundle in the last stage
            // Otherwise the main bundle should be the last
            cc.assetManager.loadBundle(settings.hasStartSceneBundle ? START_SCENE : MAIN, function(err) {
                if (!err) cc.game.run(option, onStart);
            });
        }
    } // load plugins
    cc.assetManager.loadScript(settings.jsList.map(function(x) {
        return 'src/' + x;
    }), cb); // load bundles
    for(var i = 0; i < bundleRoot.length; i++){
        cc.assetManager.loadBundle(bundleRoot[i], cb);
    }
};
 
 			});
 		define("src/assets/Scripts/Common/jszip.min.js", function(require, module, exports){ 			
"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
var _instanceof = require("../../../../@swc/runtime/_instanceof");
var _type_of = require("../../../../@swc/runtime/_type_of");
!function(e) {
    "object" == (typeof exports === "undefined" ? "undefined" : _type_of._(exports)) && "undefined" != typeof module ? module.exports = e() : "function" == typeof define && define.amd ? define([], e) : ("undefined" != typeof window ? window : "undefined" != typeof global ? global : "undefined" != typeof self ? self : this).JSZip = e();
}(function() {
    return (function e(t, r, n) {
        function i(a, o) {
            if (!r[a]) {
                if (!t[a]) {
                    var h = "function" == typeof require && require;
                    if (!o && h) return h(a, !0);
                    if (s) return s(a, !0);
                    var u = new Error("Cannot find module '" + a + "'");
                    throw u.code = "MODULE_NOT_FOUND", u;
                }
                var l = r[a] = {
                    exports: {}
                };
                t[a][0].call(l.exports, function(e) {
                    return i(t[a][1][e] || e);
                }, l, l.exports, e, t, r, n);
            }
            return r[a].exports;
        }
        for(var s = "function" == typeof require && require, a = 0; a < n.length; a++)i(n[a]);
        return i;
    })({
        1: [
            function(e, t, r) {
                "use strict";
                var n = e("./utils"), i = e("./support"), s = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
                r.encode = function(e) {
                    for(var t, _$r, i, a, o, h, u, l = [], f = 0, c = e.length, d = c, p = "string" !== n.getTypeOf(e); f < e.length;)d = c - f, i = p ? (t = e[f++], _$r = f < c ? e[f++] : 0, f < c ? e[f++] : 0) : (t = e.charCodeAt(f++), _$r = f < c ? e.charCodeAt(f++) : 0, f < c ? e.charCodeAt(f++) : 0), a = t >> 2, o = (3 & t) << 4 | _$r >> 4, h = 1 < d ? (15 & _$r) << 2 | i >> 6 : 64, u = 2 < d ? 63 & i : 64, l.push(s.charAt(a) + s.charAt(o) + s.charAt(h) + s.charAt(u));
                    return l.join("");
                }, r.decode = function(e) {
                    var t, _$r, n, a, o, h, u = 0, l = 0, f = "data:";
                    if (e.substr(0, f.length) === f) throw new Error("Invalid base64 input, it looks like a data url.");
                    var c, d = 3 * (e = e.replace(/[^A-Za-z0-9+/=]/g, "")).length / 4;
                    if (e.charAt(e.length - 1) === s.charAt(64) && d--, e.charAt(e.length - 2) === s.charAt(64) && d--, d % 1 != 0) throw new Error("Invalid base64 input, bad content length.");
                    for(c = i.uint8array ? new Uint8Array(0 | d) : new Array(0 | d); u < e.length;)t = s.indexOf(e.charAt(u++)) << 2 | (a = s.indexOf(e.charAt(u++))) >> 4, _$r = (15 & a) << 4 | (o = s.indexOf(e.charAt(u++))) >> 2, n = (3 & o) << 6 | (h = s.indexOf(e.charAt(u++))), c[l++] = t, 64 !== o && (c[l++] = _$r), 64 !== h && (c[l++] = n);
                    return c;
                };
            },
            {
                "./support": 30,
                "./utils": 32
            }
        ],
        2: [
            function(e, t) {
                "use strict";
                var r = e("./external"), n = e("./stream/DataWorker"), i = e("./stream/Crc32Probe"), s = e("./stream/DataLengthProbe");
                function a(e, t, r, n, i) {
                    this.compressedSize = e, this.uncompressedSize = t, this.crc32 = r, this.compression = n, this.compressedContent = i;
                }
                a.prototype = {
                    getContentWorker: function getContentWorker() {
                        var _$e = new n(r.Promise.resolve(this.compressedContent)).pipe(this.compression.uncompressWorker()).pipe(new s("data_length")), _$t = this;
                        return _$e.on("end", function() {
                            if (this.streamInfo.data_length !== _$t.uncompressedSize) throw new Error("Bug : uncompressed data size mismatch");
                        }), _$e;
                    },
                    getCompressedWorker: function getCompressedWorker() {
                        return new n(r.Promise.resolve(this.compressedContent)).withStreamInfo("compressedSize", this.compressedSize).withStreamInfo("uncompressedSize", this.uncompressedSize).withStreamInfo("crc32", this.crc32).withStreamInfo("compression", this.compression);
                    }
                }, a.createWorkerFrom = function(e, t, r) {
                    return e.pipe(new i).pipe(new s("uncompressedSize")).pipe(t.compressWorker(r)).pipe(new s("compressedSize")).withStreamInfo("compression", t);
                }, t.exports = a;
            },
            {
                "./external": 6,
                "./stream/Crc32Probe": 25,
                "./stream/DataLengthProbe": 26,
                "./stream/DataWorker": 27
            }
        ],
        3: [
            function(e, t, r) {
                "use strict";
                var n = e("./stream/GenericWorker");
                r.STORE = {
                    magic: "\0\0",
                    compressWorker: function compressWorker() {
                        return new n("STORE compression");
                    },
                    uncompressWorker: function uncompressWorker() {
                        return new n("STORE decompression");
                    }
                }, r.DEFLATE = e("./flate");
            },
            {
                "./flate": 7,
                "./stream/GenericWorker": 28
            }
        ],
        4: [
            function(e, t) {
                "use strict";
                var r = e("./utils"), n = function() {
                    for(var _$e, _$t = [], r = 0; r < 256; r++){
                        _$e = r;
                        for(var n = 0; n < 8; n++)_$e = 1 & _$e ? 3988292384 ^ _$e >>> 1 : _$e >>> 1;
                        _$t[r] = _$e;
                    }
                    return _$t;
                }();
                t.exports = function(e, t) {
                    return void 0 !== e && e.length ? "string" !== r.getTypeOf(e) ? function(e, t, r) {
                        var i = n, s = 0 + r;
                        e ^= -1;
                        for(var a = 0; a < s; a++)e = e >>> 8 ^ i[255 & (e ^ t[a])];
                        return -1 ^ e;
                    }(0 | t, e, e.length) : function(e, t, r) {
                        var i = n, s = 0 + r;
                        e ^= -1;
                        for(var a = 0; a < s; a++)e = e >>> 8 ^ i[255 & (e ^ t.charCodeAt(a))];
                        return -1 ^ e;
                    }(0 | t, e, e.length) : 0;
                };
            },
            {
                "./utils": 32
            }
        ],
        5: [
            function(e, t, r) {
                "use strict";
                r.base64 = !1, r.binary = !1, r.dir = !1, r.createFolders = !0, r.date = null, r.compression = null, r.compressionOptions = null, r.comment = null, r.unixPermissions = null, r.dosPermissions = null;
            },
            {}
        ],
        6: [
            function(e, t) {
                "use strict";
                var r;
                r = "undefined" != typeof Promise ? Promise : e("lie"), t.exports = {
                    Promise: r
                };
            },
            {
                lie: 37
            }
        ],
        7: [
            function(e, t, r) {
                "use strict";
                var n = "undefined" != typeof Uint8Array && "undefined" != typeof Uint16Array && "undefined" != typeof Uint32Array, i = e("pako"), s = e("./utils"), a = e("./stream/GenericWorker"), o = n ? "uint8array" : "array";
                function h(e, t) {
                    a.call(this, "FlateWorker/" + e), this._pako = null, this._pakoAction = e, this._pakoOptions = t, this.meta = {};
                }
                r.magic = "\b\0", s.inherits(h, a), h.prototype.processChunk = function(e) {
                    this.meta = e.meta, null === this._pako && this._createPako(), this._pako.push(s.transformTo(o, e.data), !1);
                }, h.prototype.flush = function() {
                    a.prototype.flush.call(this), null === this._pako && this._createPako(), this._pako.push([], !0);
                }, h.prototype.cleanUp = function() {
                    a.prototype.cleanUp.call(this), this._pako = null;
                }, h.prototype._createPako = function() {
                    this._pako = new i[this._pakoAction]({
                        raw: !0,
                        level: this._pakoOptions.level || -1
                    });
                    var _$e = this;
                    this._pako.onData = function(t) {
                        _$e.push({
                            data: t,
                            meta: _$e.meta
                        });
                    };
                }, r.compressWorker = function(e) {
                    return new h("Deflate", e);
                }, r.uncompressWorker = function() {
                    return new h("Inflate", {});
                };
            },
            {
                "./stream/GenericWorker": 28,
                "./utils": 32,
                pako: 38
            }
        ],
        8: [
            function(e, t) {
                "use strict";
                function r(e, t) {
                    var r, n = "";
                    for(r = 0; r < t; r++)n += String.fromCharCode(255 & e), e >>>= 8;
                    return n;
                }
                function n(e, t, n, s, u, l) {
                    var f, c, d = e.file, p = e.compression, m = l !== a.utf8encode, _ = i.transformTo("string", l(d.name)), g = i.transformTo("string", a.utf8encode(d.name)), b = d.comment, v = i.transformTo("string", l(b)), y = i.transformTo("string", a.utf8encode(b)), w = g.length !== d.name.length, k = y.length !== b.length, x = "", S = "", z = "", C = d.dir, E = d.date, A = {
                        crc32: 0,
                        compressedSize: 0,
                        uncompressedSize: 0
                    };
                    t && !n || (A.crc32 = e.crc32, A.compressedSize = e.compressedSize, A.uncompressedSize = e.uncompressedSize);
                    var I = 0;
                    t && (I |= 8), m || !w && !k || (I |= 2048);
                    var O = 0, B = 0;
                    C && (O |= 16), "UNIX" === u ? (B = 798, O |= function(e) {
                        var _$t = e;
                        return e || (_$t = C ? 16893 : 33204), (65535 & _$t) << 16;
                    }(d.unixPermissions)) : (B = 20, O |= 63 & (d.dosPermissions || 0)), f = E.getUTCHours(), f <<= 6, f |= E.getUTCMinutes(), f <<= 5, f |= E.getUTCSeconds() / 2, c = E.getUTCFullYear() - 1980, c <<= 4, c |= E.getUTCMonth() + 1, c <<= 5, c |= E.getUTCDate(), w && (S = r(1, 1) + r(o(_), 4) + g, x += "up" + r(S.length, 2) + S), k && (z = r(1, 1) + r(o(v), 4) + y, x += "uc" + r(z.length, 2) + z);
                    var R = "";
                    return R += "\n\0", R += r(I, 2), R += p.magic, R += r(f, 2), R += r(c, 2), R += r(A.crc32, 4), R += r(A.compressedSize, 4), R += r(A.uncompressedSize, 4), R += r(_.length, 2), R += r(x.length, 2), {
                        fileRecord: h.LOCAL_FILE_HEADER + R + _ + x,
                        dirRecord: h.CENTRAL_FILE_HEADER + r(B, 2) + R + r(v.length, 2) + "\0\0\0\0" + r(O, 4) + r(s, 4) + _ + x + v
                    };
                }
                var i = e("../utils"), s = e("../stream/GenericWorker"), a = e("../utf8"), o = e("../crc32"), h = e("../signature");
                function u(e, t, r, n) {
                    s.call(this, "ZipFileWorker"), this.bytesWritten = 0, this.zipComment = t, this.zipPlatform = r, this.encodeFileName = n, this.streamFiles = e, this.accumulate = !1, this.contentBuffer = [], this.dirRecords = [], this.currentSourceOffset = 0, this.entriesCount = 0, this.currentFile = null, this._sources = [];
                }
                i.inherits(u, s), u.prototype.push = function(e) {
                    var _$t = e.meta.percent || 0, r = this.entriesCount, n = this._sources.length;
                    this.accumulate ? this.contentBuffer.push(e) : (this.bytesWritten += e.data.length, s.prototype.push.call(this, {
                        data: e.data,
                        meta: {
                            currentFile: this.currentFile,
                            percent: r ? (_$t + 100 * (r - n - 1)) / r : 100
                        }
                    }));
                }, u.prototype.openedSource = function(e) {
                    this.currentSourceOffset = this.bytesWritten, this.currentFile = e.file.name;
                    var _$t = this.streamFiles && !e.file.dir;
                    if (_$t) {
                        var r = n(e, _$t, !1, this.currentSourceOffset, this.zipPlatform, this.encodeFileName);
                        this.push({
                            data: r.fileRecord,
                            meta: {
                                percent: 0
                            }
                        });
                    } else this.accumulate = !0;
                }, u.prototype.closedSource = function(e) {
                    this.accumulate = !1;
                    var _$t = this.streamFiles && !e.file.dir, i = n(e, _$t, !0, this.currentSourceOffset, this.zipPlatform, this.encodeFileName);
                    if (this.dirRecords.push(i.dirRecord), _$t) this.push({
                        data: function(e) {
                            return h.DATA_DESCRIPTOR + r(e.crc32, 4) + r(e.compressedSize, 4) + r(e.uncompressedSize, 4);
                        }(e),
                        meta: {
                            percent: 100
                        }
                    });
                    else for(this.push({
                        data: i.fileRecord,
                        meta: {
                            percent: 0
                        }
                    }); this.contentBuffer.length;)this.push(this.contentBuffer.shift());
                    this.currentFile = null;
                }, u.prototype.flush = function() {
                    for(var _$e = this.bytesWritten, _$t = 0; _$t < this.dirRecords.length; _$t++)this.push({
                        data: this.dirRecords[_$t],
                        meta: {
                            percent: 100
                        }
                    });
                    var n = this.bytesWritten - _$e, s = function(e, t, n, s, a) {
                        var o = i.transformTo("string", a(s));
                        return h.CENTRAL_DIRECTORY_END + "\0\0\0\0" + r(e, 2) + r(e, 2) + r(t, 4) + r(n, 4) + r(o.length, 2) + o;
                    }(this.dirRecords.length, n, _$e, this.zipComment, this.encodeFileName);
                    this.push({
                        data: s,
                        meta: {
                            percent: 100
                        }
                    });
                }, u.prototype.prepareNextSource = function() {
                    this.previous = this._sources.shift(), this.openedSource(this.previous.streamInfo), this.isPaused ? this.previous.pause() : this.previous.resume();
                }, u.prototype.registerPrevious = function(e) {
                    this._sources.push(e);
                    var _$t = this;
                    return e.on("data", function(e) {
                        _$t.processChunk(e);
                    }), e.on("end", function() {
                        _$t.closedSource(_$t.previous.streamInfo), _$t._sources.length ? _$t.prepareNextSource() : _$t.end();
                    }), e.on("error", function(e) {
                        _$t.error(e);
                    }), this;
                }, u.prototype.resume = function() {
                    return !!s.prototype.resume.call(this) && (!this.previous && this._sources.length ? (this.prepareNextSource(), !0) : this.previous || this._sources.length || this.generatedError ? void 0 : (this.end(), !0));
                }, u.prototype.error = function(e) {
                    var _$t = this._sources;
                    if (!s.prototype.error.call(this, e)) return !1;
                    for(var r = 0; r < _$t.length; r++)try {
                        _$t[r].error(e);
                    } catch (e) {}
                    return !0;
                }, u.prototype.lock = function() {
                    s.prototype.lock.call(this);
                    for(var _$e = this._sources, _$t = 0; _$t < _$e.length; _$t++)_$e[_$t].lock();
                }, t.exports = u;
            },
            {
                "../crc32": 4,
                "../signature": 23,
                "../stream/GenericWorker": 28,
                "../utf8": 31,
                "../utils": 32
            }
        ],
        9: [
            function(e, t, r) {
                "use strict";
                var n = e("../compressions"), i = e("./ZipFileWorker");
                r.generateWorker = function(e, t, r) {
                    var s = new i(t.streamFiles, r, t.platform, t.encodeFileName), a = 0;
                    try {
                        e.forEach(function(e, r) {
                            a++;
                            var i = function(e, t) {
                                var _$r = e || t, i = n[_$r];
                                if (!i) throw new Error(_$r + " is not a valid compression method !");
                                return i;
                            }(r.options.compression, t.compression), o = r.options.compressionOptions || t.compressionOptions || {}, h = r.dir, u = r.date;
                            r._compressWorker(i, o).withStreamInfo("file", {
                                name: e,
                                dir: h,
                                date: u,
                                comment: r.comment || "",
                                unixPermissions: r.unixPermissions,
                                dosPermissions: r.dosPermissions
                            }).pipe(s);
                        }), s.entriesCount = a;
                    } catch (e) {
                        s.error(e);
                    }
                    return s;
                };
            },
            {
                "../compressions": 3,
                "./ZipFileWorker": 8
            }
        ],
        10: [
            function(e, t) {
                "use strict";
                function r() {
                    if (!_instanceof._(this, r)) return new r;
                    if (arguments.length) throw new Error("The constructor with parameters has been removed in JSZip 3.0, please check the upgrade guide.");
                    this.files = Object.create(null), this.comment = null, this.root = "", this.clone = function() {
                        var _$e = new r;
                        for(var _$t in this)"function" != typeof this[_$t] && (_$e[_$t] = this[_$t]);
                        return _$e;
                    };
                }
                (r.prototype = e("./object")).loadAsync = e("./load"), r.support = e("./support"), r.defaults = e("./defaults"), r.version = "3.10.1", r.loadAsync = function(e, t) {
                    return (new r).loadAsync(e, t);
                }, r.external = e("./external"), t.exports = r;
            },
            {
                "./defaults": 5,
                "./external": 6,
                "./load": 11,
                "./object": 15,
                "./support": 30
            }
        ],
        11: [
            function(e, t) {
                "use strict";
                var r = e("./utils"), n = e("./external"), i = e("./utf8"), s = e("./zipEntries"), a = e("./stream/Crc32Probe"), o = e("./nodejsUtils");
                function h(e) {
                    return new n.Promise(function(t, r) {
                        var n = e.decompressed.getContentWorker().pipe(new a);
                        n.on("error", function(e) {
                            r(e);
                        }).on("end", function() {
                            n.streamInfo.crc32 !== e.decompressed.crc32 ? r(new Error("Corrupted zip : CRC32 mismatch")) : t();
                        }).resume();
                    });
                }
                t.exports = function(e, t) {
                    var a = this;
                    return t = r.extend(t || {}, {
                        base64: !1,
                        checkCRC32: !1,
                        optimizedBinaryString: !1,
                        createFolders: !1,
                        decodeFileName: i.utf8decode
                    }), o.isNode && o.isStream(e) ? n.Promise.reject(new Error("JSZip can't accept a stream when loading a zip file.")) : r.prepareContent("the loaded zip file", e, !0, t.optimizedBinaryString, t.base64).then(function(e) {
                        var r = new s(t);
                        return r.load(e), r;
                    }).then(function(e) {
                        var r = [
                            n.Promise.resolve(e)
                        ], i = e.files;
                        if (t.checkCRC32) for(var s = 0; s < i.length; s++)r.push(h(i[s]));
                        return n.Promise.all(r);
                    }).then(function(e) {
                        for(var n = e.shift(), i = n.files, s = 0; s < i.length; s++){
                            var o = i[s], h = o.fileNameStr, u = r.resolve(o.fileNameStr);
                            a.file(u, o.decompressed, {
                                binary: !0,
                                optimizedBinaryString: !0,
                                date: o.date,
                                dir: o.dir,
                                comment: o.fileCommentStr.length ? o.fileCommentStr : null,
                                unixPermissions: o.unixPermissions,
                                dosPermissions: o.dosPermissions,
                                createFolders: t.createFolders
                            }), o.dir || (a.file(u).unsafeOriginalName = h);
                        }
                        return n.zipComment.length && (a.comment = n.zipComment), a;
                    });
                };
            },
            {
                "./external": 6,
                "./nodejsUtils": 14,
                "./stream/Crc32Probe": 25,
                "./utf8": 31,
                "./utils": 32,
                "./zipEntries": 33
            }
        ],
        12: [
            function(e, t) {
                "use strict";
                var r = e("../utils"), n = e("../stream/GenericWorker");
                function i(e, t) {
                    n.call(this, "Nodejs stream input adapter for " + e), this._upstreamEnded = !1, this._bindStream(t);
                }
                r.inherits(i, n), i.prototype._bindStream = function(e) {
                    var _$t = this;
                    (this._stream = e).pause(), e.on("data", function(e) {
                        _$t.push({
                            data: e,
                            meta: {
                                percent: 0
                            }
                        });
                    }).on("error", function(e) {
                        _$t.isPaused ? this.generatedError = e : _$t.error(e);
                    }).on("end", function() {
                        _$t.isPaused ? _$t._upstreamEnded = !0 : _$t.end();
                    });
                }, i.prototype.pause = function() {
                    return !!n.prototype.pause.call(this) && (this._stream.pause(), !0);
                }, i.prototype.resume = function() {
                    return !!n.prototype.resume.call(this) && (this._upstreamEnded ? this.end() : this._stream.resume(), !0);
                }, t.exports = i;
            },
            {
                "../stream/GenericWorker": 28,
                "../utils": 32
            }
        ],
        13: [
            function(e, t) {
                "use strict";
                var r = e("readable-stream").Readable;
                function n(e, t, n) {
                    r.call(this, t), this._helper = e;
                    var i = this;
                    e.on("data", function(e, t) {
                        i.push(e) || i._helper.pause(), n && n(t);
                    }).on("error", function(e) {
                        i.emit("error", e);
                    }).on("end", function() {
                        i.push(null);
                    });
                }
                e("../utils").inherits(n, r), n.prototype._read = function() {
                    this._helper.resume();
                }, t.exports = n;
            },
            {
                "../utils": 32,
                "readable-stream": 16
            }
        ],
        14: [
            function(e, t) {
                "use strict";
                t.exports = {
                    isNode: "undefined" != typeof Buffer,
                    newBufferFrom: function newBufferFrom(e, t) {
                        if (Buffer.from && Buffer.from !== Uint8Array.from) return Buffer.from(e, t);
                        if ("number" == typeof e) throw new Error('The "data" argument must not be a number');
                        return new Buffer(e, t);
                    },
                    allocBuffer: function allocBuffer(e) {
                        if (Buffer.alloc) return Buffer.alloc(e);
                        var _$t = new Buffer(e);
                        return _$t.fill(0), _$t;
                    },
                    isBuffer: function isBuffer(e) {
                        return Buffer.isBuffer(e);
                    },
                    isStream: function isStream(e) {
                        return e && "function" == typeof e.on && "function" == typeof e.pause && "function" == typeof e.resume;
                    }
                };
            },
            {}
        ],
        15: [
            function(e, t) {
                "use strict";
                function r(e, t, r) {
                    var n, a = i.getTypeOf(t), l = i.extend(r || {}, o);
                    l.date = l.date || new Date, null !== l.compression && (l.compression = l.compression.toUpperCase()), "string" == typeof l.unixPermissions && (l.unixPermissions = parseInt(l.unixPermissions, 8)), l.unixPermissions && 16384 & l.unixPermissions && (l.dir = !0), l.dosPermissions && 16 & l.dosPermissions && (l.dir = !0), l.dir && (e = p(e)), l.createFolders && (n = d(e)) && m.call(this, n, !0);
                    var _, g = "string" === a && !1 === l.binary && !1 === l.base64;
                    r && void 0 !== r.binary || (l.binary = !g), (_instanceof._(t, h) && 0 === t.uncompressedSize || l.dir || !t || 0 === t.length) && (l.base64 = !1, l.binary = !0, t = "", l.compression = "STORE", a = "string"), _ = _instanceof._(t, h) || _instanceof._(t, s) ? t : f.isNode && f.isStream(t) ? new c(e, t) : i.prepareContent(e, t, l.binary, l.optimizedBinaryString, l.base64);
                    var b = new u(e, _, l);
                    this.files[e] = b;
                }
                var n = e("./utf8"), i = e("./utils"), s = e("./stream/GenericWorker"), a = e("./stream/StreamHelper"), o = e("./defaults"), h = e("./compressedObject"), u = e("./zipObject"), l = e("./generate"), f = e("./nodejsUtils"), c = e("./nodejs/NodejsStreamInputAdapter"), d = function d(e) {
                    "/" === e.slice(-1) && (e = e.substring(0, e.length - 1));
                    var _$t = e.lastIndexOf("/");
                    return 0 < _$t ? e.substring(0, _$t) : "";
                }, p = function p(e) {
                    return "/" !== e.slice(-1) && (e += "/"), e;
                }, m = function m(e, t) {
                    return t = void 0 !== t ? t : o.createFolders, e = p(e), this.files[e] || r.call(this, e, null, {
                        dir: !0,
                        createFolders: t
                    }), this.files[e];
                };
                function _(e) {
                    return "[object RegExp]" === Object.prototype.toString.call(e);
                }
                var g = {
                    load: function load() {
                        throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.");
                    },
                    forEach: function forEach(e) {
                        var _$t, r, n;
                        for(_$t in this.files)n = this.files[_$t], (r = _$t.slice(this.root.length, _$t.length)) && _$t.slice(0, this.root.length) === this.root && e(r, n);
                    },
                    filter: function filter(e) {
                        var _$t = [];
                        return this.forEach(function(r, n) {
                            e(r, n) && _$t.push(n);
                        }), _$t;
                    },
                    file: function file(e, t, n) {
                        if (1 !== arguments.length) return e = this.root + e, r.call(this, e, t, n), this;
                        if (_(e)) {
                            var i = e;
                            return this.filter(function(e, t) {
                                return !t.dir && i.test(e);
                            });
                        }
                        var s = this.files[this.root + e];
                        return s && !s.dir ? s : null;
                    },
                    folder: function folder(e) {
                        if (!e) return this;
                        if (_(e)) return this.filter(function(t, r) {
                            return r.dir && e.test(t);
                        });
                        var _$t = this.root + e, r = m.call(this, _$t), n = this.clone();
                        return n.root = r.name, n;
                    },
                    remove: function remove(e) {
                        e = this.root + e;
                        var _$t = this.files[e];
                        if (_$t || ("/" !== e.slice(-1) && (e += "/"), _$t = this.files[e]), _$t && !_$t.dir) delete this.files[e];
                        else for(var r = this.filter(function(t, r) {
                            return r.name.slice(0, e.length) === e;
                        }), n = 0; n < r.length; n++)delete this.files[r[n].name];
                        return this;
                    },
                    generate: function generate() {
                        throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.");
                    },
                    generateInternalStream: function generateInternalStream(e) {
                        var _$t, r = {};
                        try {
                            if ((r = i.extend(e || {}, {
                                streamFiles: !1,
                                compression: "STORE",
                                compressionOptions: null,
                                type: "",
                                platform: "DOS",
                                comment: null,
                                mimeType: "application/zip",
                                encodeFileName: n.utf8encode
                            })).type = r.type.toLowerCase(), r.compression = r.compression.toUpperCase(), "binarystring" === r.type && (r.type = "string"), !r.type) throw new Error("No output type specified.");
                            i.checkSupport(r.type), "darwin" !== r.platform && "freebsd" !== r.platform && "linux" !== r.platform && "sunos" !== r.platform || (r.platform = "UNIX"), "win32" === r.platform && (r.platform = "DOS");
                            var o = r.comment || this.comment || "";
                            _$t = l.generateWorker(this, r, o);
                        } catch (e) {
                            (_$t = new s("error")).error(e);
                        }
                        return new a(_$t, r.type || "string", r.mimeType);
                    },
                    generateAsync: function generateAsync(e, t) {
                        return this.generateInternalStream(e).accumulate(t);
                    },
                    generateNodeStream: function generateNodeStream(e, t) {
                        return (e = e || {}).type || (e.type = "nodebuffer"), this.generateInternalStream(e).toNodejsStream(t);
                    }
                };
                t.exports = g;
            },
            {
                "./compressedObject": 2,
                "./defaults": 5,
                "./generate": 9,
                "./nodejs/NodejsStreamInputAdapter": 12,
                "./nodejsUtils": 14,
                "./stream/GenericWorker": 28,
                "./stream/StreamHelper": 29,
                "./utf8": 31,
                "./utils": 32,
                "./zipObject": 35
            }
        ],
        16: [
            function(e, t) {
                "use strict";
                t.exports = e("stream");
            },
            {
                stream: void 0
            }
        ],
        17: [
            function(e, t) {
                "use strict";
                var r = e("./DataReader");
                function n(e) {
                    r.call(this, e);
                    for(var _$t = 0; _$t < this.data.length; _$t++)e[_$t] = 255 & e[_$t];
                }
                e("../utils").inherits(n, r), n.prototype.byteAt = function(e) {
                    return this.data[this.zero + e];
                }, n.prototype.lastIndexOfSignature = function(e) {
                    for(var _$t = e.charCodeAt(0), r = e.charCodeAt(1), _$n = e.charCodeAt(2), i = e.charCodeAt(3), s = this.length - 4; 0 <= s; --s)if (this.data[s] === _$t && this.data[s + 1] === r && this.data[s + 2] === _$n && this.data[s + 3] === i) return s - this.zero;
                    return -1;
                }, n.prototype.readAndCheckSignature = function(e) {
                    var _$t = e.charCodeAt(0), r = e.charCodeAt(1), _$n = e.charCodeAt(2), i = e.charCodeAt(3), s = this.readData(4);
                    return _$t === s[0] && r === s[1] && _$n === s[2] && i === s[3];
                }, n.prototype.readData = function(e) {
                    if (this.checkOffset(e), 0 === e) return [];
                    var _$t = this.data.slice(this.zero + this.index, this.zero + this.index + e);
                    return this.index += e, _$t;
                }, t.exports = n;
            },
            {
                "../utils": 32,
                "./DataReader": 18
            }
        ],
        18: [
            function(e, t) {
                "use strict";
                var r = e("../utils");
                function n(e) {
                    this.data = e, this.length = e.length, this.index = 0, this.zero = 0;
                }
                n.prototype = {
                    checkOffset: function checkOffset(e) {
                        this.checkIndex(this.index + e);
                    },
                    checkIndex: function checkIndex(e) {
                        if (this.length < this.zero + e || e < 0) throw new Error("End of data reached (data length = " + this.length + ", asked index = " + e + "). Corrupted zip ?");
                    },
                    setIndex: function setIndex(e) {
                        this.checkIndex(e), this.index = e;
                    },
                    skip: function skip(e) {
                        this.setIndex(this.index + e);
                    },
                    byteAt: function byteAt() {},
                    readInt: function readInt(e) {
                        var _$t, r = 0;
                        for(this.checkOffset(e), _$t = this.index + e - 1; _$t >= this.index; _$t--)r = (r << 8) + this.byteAt(_$t);
                        return this.index += e, r;
                    },
                    readString: function readString(e) {
                        return r.transformTo("string", this.readData(e));
                    },
                    readData: function readData() {},
                    lastIndexOfSignature: function lastIndexOfSignature() {},
                    readAndCheckSignature: function readAndCheckSignature() {},
                    readDate: function readDate() {
                        var _$e = this.readInt(4);
                        return new Date(Date.UTC(1980 + (_$e >> 25 & 127), (_$e >> 21 & 15) - 1, _$e >> 16 & 31, _$e >> 11 & 31, _$e >> 5 & 63, (31 & _$e) << 1));
                    }
                }, t.exports = n;
            },
            {
                "../utils": 32
            }
        ],
        19: [
            function(e, t) {
                "use strict";
                var r = e("./Uint8ArrayReader");
                function n(e) {
                    r.call(this, e);
                }
                e("../utils").inherits(n, r), n.prototype.readData = function(e) {
                    this.checkOffset(e);
                    var _$t = this.data.slice(this.zero + this.index, this.zero + this.index + e);
                    return this.index += e, _$t;
                }, t.exports = n;
            },
            {
                "../utils": 32,
                "./Uint8ArrayReader": 21
            }
        ],
        20: [
            function(e, t) {
                "use strict";
                var r = e("./DataReader");
                function n(e) {
                    r.call(this, e);
                }
                e("../utils").inherits(n, r), n.prototype.byteAt = function(e) {
                    return this.data.charCodeAt(this.zero + e);
                }, n.prototype.lastIndexOfSignature = function(e) {
                    return this.data.lastIndexOf(e) - this.zero;
                }, n.prototype.readAndCheckSignature = function(e) {
                    return e === this.readData(4);
                }, n.prototype.readData = function(e) {
                    this.checkOffset(e);
                    var _$t = this.data.slice(this.zero + this.index, this.zero + this.index + e);
                    return this.index += e, _$t;
                }, t.exports = n;
            },
            {
                "../utils": 32,
                "./DataReader": 18
            }
        ],
        21: [
            function(e, t) {
                "use strict";
                var r = e("./ArrayReader");
                function n(e) {
                    r.call(this, e);
                }
                e("../utils").inherits(n, r), n.prototype.readData = function(e) {
                    if (this.checkOffset(e), 0 === e) return new Uint8Array(0);
                    var _$t = this.data.subarray(this.zero + this.index, this.zero + this.index + e);
                    return this.index += e, _$t;
                }, t.exports = n;
            },
            {
                "../utils": 32,
                "./ArrayReader": 17
            }
        ],
        22: [
            function(e, t) {
                "use strict";
                var r = e("../utils"), n = e("../support"), i = e("./ArrayReader"), s = e("./StringReader"), a = e("./NodeBufferReader"), o = e("./Uint8ArrayReader");
                t.exports = function(e) {
                    var _$t = r.getTypeOf(e);
                    return r.checkSupport(_$t), "string" !== _$t || n.uint8array ? "nodebuffer" === _$t ? new a(e) : n.uint8array ? new o(r.transformTo("uint8array", e)) : new i(r.transformTo("array", e)) : new s(e);
                };
            },
            {
                "../support": 30,
                "../utils": 32,
                "./ArrayReader": 17,
                "./NodeBufferReader": 19,
                "./StringReader": 20,
                "./Uint8ArrayReader": 21
            }
        ],
        23: [
            function(e, t, r) {
                "use strict";
                r.LOCAL_FILE_HEADER = "PK\x03\x04", r.CENTRAL_FILE_HEADER = "PK\x01\x02", r.CENTRAL_DIRECTORY_END = "PK\x05\x06", r.ZIP64_CENTRAL_DIRECTORY_LOCATOR = "PK\x06\x07", r.ZIP64_CENTRAL_DIRECTORY_END = "PK\x06\x06", r.DATA_DESCRIPTOR = "PK\x07\b";
            },
            {}
        ],
        24: [
            function(e, t) {
                "use strict";
                var r = e("./GenericWorker"), n = e("../utils");
                function i(e) {
                    r.call(this, "ConvertWorker to " + e), this.destType = e;
                }
                n.inherits(i, r), i.prototype.processChunk = function(e) {
                    this.push({
                        data: n.transformTo(this.destType, e.data),
                        meta: e.meta
                    });
                }, t.exports = i;
            },
            {
                "../utils": 32,
                "./GenericWorker": 28
            }
        ],
        25: [
            function(e, t) {
                "use strict";
                var r = e("./GenericWorker"), n = e("../crc32");
                function i() {
                    r.call(this, "Crc32Probe"), this.withStreamInfo("crc32", 0);
                }
                e("../utils").inherits(i, r), i.prototype.processChunk = function(e) {
                    this.streamInfo.crc32 = n(e.data, this.streamInfo.crc32 || 0), this.push(e);
                }, t.exports = i;
            },
            {
                "../crc32": 4,
                "../utils": 32,
                "./GenericWorker": 28
            }
        ],
        26: [
            function(e, t) {
                "use strict";
                var r = e("../utils"), n = e("./GenericWorker");
                function i(e) {
                    n.call(this, "DataLengthProbe for " + e), this.propName = e, this.withStreamInfo(e, 0);
                }
                r.inherits(i, n), i.prototype.processChunk = function(e) {
                    if (e) {
                        var _$t = this.streamInfo[this.propName] || 0;
                        this.streamInfo[this.propName] = _$t + e.data.length;
                    }
                    n.prototype.processChunk.call(this, e);
                }, t.exports = i;
            },
            {
                "../utils": 32,
                "./GenericWorker": 28
            }
        ],
        27: [
            function(e, t) {
                "use strict";
                var r = e("../utils"), n = e("./GenericWorker");
                function i(e) {
                    n.call(this, "DataWorker");
                    var _$t = this;
                    this.dataIsReady = !1, this.index = 0, this.max = 0, this.data = null, this.type = "", this._tickScheduled = !1, e.then(function(e) {
                        _$t.dataIsReady = !0, _$t.data = e, _$t.max = e && e.length || 0, _$t.type = r.getTypeOf(e), _$t.isPaused || _$t._tickAndRepeat();
                    }, function(e) {
                        _$t.error(e);
                    });
                }
                r.inherits(i, n), i.prototype.cleanUp = function() {
                    n.prototype.cleanUp.call(this), this.data = null;
                }, i.prototype.resume = function() {
                    return !!n.prototype.resume.call(this) && (!this._tickScheduled && this.dataIsReady && (this._tickScheduled = !0, r.delay(this._tickAndRepeat, [], this)), !0);
                }, i.prototype._tickAndRepeat = function() {
                    this._tickScheduled = !1, this.isPaused || this.isFinished || (this._tick(), this.isFinished || (r.delay(this._tickAndRepeat, [], this), this._tickScheduled = !0));
                }, i.prototype._tick = function() {
                    if (this.isPaused || this.isFinished) return !1;
                    var _$e = null, _$t = Math.min(this.max, this.index + 16384);
                    if (this.index >= this.max) return this.end();
                    switch(this.type){
                        case "string":
                            _$e = this.data.substring(this.index, _$t);
                            break;
                        case "uint8array":
                            _$e = this.data.subarray(this.index, _$t);
                            break;
                        case "array":
                        case "nodebuffer":
                            _$e = this.data.slice(this.index, _$t);
                    }
                    return this.index = _$t, this.push({
                        data: _$e,
                        meta: {
                            percent: this.max ? this.index / this.max * 100 : 0
                        }
                    });
                }, t.exports = i;
            },
            {
                "../utils": 32,
                "./GenericWorker": 28
            }
        ],
        28: [
            function(e, t) {
                "use strict";
                function r(e) {
                    this.name = e || "default", this.streamInfo = {}, this.generatedError = null, this.extraStreamInfo = {}, this.isPaused = !0, this.isFinished = !1, this.isLocked = !1, this._listeners = {
                        data: [],
                        end: [],
                        error: []
                    }, this.previous = null;
                }
                r.prototype = {
                    push: function push(e) {
                        this.emit("data", e);
                    },
                    end: function end() {
                        if (this.isFinished) return !1;
                        this.flush();
                        try {
                            this.emit("end"), this.cleanUp(), this.isFinished = !0;
                        } catch (e) {
                            this.emit("error", e);
                        }
                        return !0;
                    },
                    error: function error(e) {
                        return !this.isFinished && (this.isPaused ? this.generatedError = e : (this.isFinished = !0, this.emit("error", e), this.previous && this.previous.error(e), this.cleanUp()), !0);
                    },
                    on: function on(e, t) {
                        return this._listeners[e].push(t), this;
                    },
                    cleanUp: function cleanUp() {
                        this.streamInfo = this.generatedError = this.extraStreamInfo = null, this._listeners = [];
                    },
                    emit: function emit(e, t) {
                        if (this._listeners[e]) for(var _$r = 0; _$r < this._listeners[e].length; _$r++)this._listeners[e][_$r].call(this, t);
                    },
                    pipe: function pipe(e) {
                        return e.registerPrevious(this);
                    },
                    registerPrevious: function registerPrevious(e) {
                        if (this.isLocked) throw new Error("The stream '" + this + "' has already been used.");
                        this.streamInfo = e.streamInfo, this.mergeStreamInfo(), this.previous = e;
                        var _$t = this;
                        return e.on("data", function(e) {
                            _$t.processChunk(e);
                        }), e.on("end", function() {
                            _$t.end();
                        }), e.on("error", function(e) {
                            _$t.error(e);
                        }), this;
                    },
                    pause: function pause() {
                        return !this.isPaused && !this.isFinished && (this.isPaused = !0, this.previous && this.previous.pause(), !0);
                    },
                    resume: function resume() {
                        if (!this.isPaused || this.isFinished) return !1;
                        var e = this.isPaused = !1;
                        return this.generatedError && (this.error(this.generatedError), e = !0), this.previous && this.previous.resume(), !e;
                    },
                    flush: function flush() {},
                    processChunk: function processChunk(e) {
                        this.push(e);
                    },
                    withStreamInfo: function withStreamInfo(e, t) {
                        return this.extraStreamInfo[e] = t, this.mergeStreamInfo(), this;
                    },
                    mergeStreamInfo: function mergeStreamInfo() {
                        for(var e in this.extraStreamInfo)Object.prototype.hasOwnProperty.call(this.extraStreamInfo, e) && (this.streamInfo[e] = this.extraStreamInfo[e]);
                    },
                    lock: function lock() {
                        if (this.isLocked) throw new Error("The stream '" + this + "' has already been used.");
                        this.isLocked = !0, this.previous && this.previous.lock();
                    },
                    toString: function toString() {
                        var e = "Worker " + this.name;
                        return this.previous ? this.previous + " -> " + e : e;
                    }
                }, t.exports = r;
            },
            {}
        ],
        29: [
            function(e, t) {
                "use strict";
                var r = e("../utils"), n = e("./ConvertWorker"), i = e("./GenericWorker"), s = e("../base64"), a = e("../support"), o = e("../external"), h = null;
                if (a.nodestream) try {
                    h = e("../nodejs/NodejsStreamOutputAdapter");
                } catch (e) {}
                function u(e, t) {
                    return new o.Promise(function(n, i) {
                        var a = [], o = e._internalType, h = e._outputType, u = e._mimeType;
                        e.on("data", function(e, r) {
                            a.push(e), t && t(r);
                        }).on("error", function(e) {
                            a = [], i(e);
                        }).on("end", function() {
                            try {
                                var _$e = function(e, t, n) {
                                    switch(e){
                                        case "blob":
                                            return r.newBlob(r.transformTo("arraybuffer", t), n);
                                        case "base64":
                                            return s.encode(t);
                                        default:
                                            return r.transformTo(e, t);
                                    }
                                }(h, function(e, t) {
                                    var r, _$n = 0, _$i = null, s = 0;
                                    for(r = 0; r < t.length; r++)s += t[r].length;
                                    switch(e){
                                        case "string":
                                            return t.join("");
                                        case "array":
                                            return Array.prototype.concat.apply([], t);
                                        case "uint8array":
                                            for(_$i = new Uint8Array(s), r = 0; r < t.length; r++)_$i.set(t[r], _$n), _$n += t[r].length;
                                            return _$i;
                                        case "nodebuffer":
                                            return Buffer.concat(t);
                                        default:
                                            throw new Error("concat : unsupported type '" + e + "'");
                                    }
                                }(o, a), u);
                                n(_$e);
                            } catch (e) {
                                i(e);
                            }
                            a = [];
                        }).resume();
                    });
                }
                function l(e, t, s) {
                    var a = t;
                    switch(t){
                        case "blob":
                        case "arraybuffer":
                            a = "uint8array";
                            break;
                        case "base64":
                            a = "string";
                    }
                    try {
                        this._internalType = a, this._outputType = t, this._mimeType = s, r.checkSupport(a), this._worker = e.pipe(new n(a)), e.lock();
                    } catch (e) {
                        this._worker = new i("error"), this._worker.error(e);
                    }
                }
                l.prototype = {
                    accumulate: function accumulate(e) {
                        return u(this, e);
                    },
                    on: function on(e, t) {
                        var n = this;
                        return "data" === e ? this._worker.on(e, function(e) {
                            t.call(n, e.data, e.meta);
                        }) : this._worker.on(e, function() {
                            r.delay(t, arguments, n);
                        }), this;
                    },
                    resume: function resume() {
                        return r.delay(this._worker.resume, [], this._worker), this;
                    },
                    pause: function pause() {
                        return this._worker.pause(), this;
                    },
                    toNodejsStream: function toNodejsStream(e) {
                        if (r.checkSupport("nodestream"), "nodebuffer" !== this._outputType) throw new Error(this._outputType + " is not supported by this method");
                        return new h(this, {
                            objectMode: "nodebuffer" !== this._outputType
                        }, e);
                    }
                }, t.exports = l;
            },
            {
                "../base64": 1,
                "../external": 6,
                "../nodejs/NodejsStreamOutputAdapter": 13,
                "../support": 30,
                "../utils": 32,
                "./ConvertWorker": 24,
                "./GenericWorker": 28
            }
        ],
        30: [
            function(e, t, r) {
                "use strict";
                if (r.base64 = !0, r.array = !0, r.string = !0, r.arraybuffer = "undefined" != typeof ArrayBuffer && "undefined" != typeof Uint8Array, r.nodebuffer = "undefined" != typeof Buffer, r.uint8array = "undefined" != typeof Uint8Array, "undefined" == typeof ArrayBuffer) r.blob = !1;
                else {
                    var n = new ArrayBuffer(0);
                    try {
                        r.blob = 0 === new Blob([
                            n
                        ], {
                            type: "application/zip"
                        }).size;
                    } catch (e) {
                        try {
                            var i = new (self.BlobBuilder || self.WebKitBlobBuilder || self.MozBlobBuilder || self.MSBlobBuilder);
                            i.append(n), r.blob = 0 === i.getBlob("application/zip").size;
                        } catch (e) {
                            r.blob = !1;
                        }
                    }
                }
                try {
                    r.nodestream = !!e("readable-stream").Readable;
                } catch (e) {
                    r.nodestream = !1;
                }
            },
            {
                "readable-stream": 16
            }
        ],
        31: [
            function(e, t, r) {
                "use strict";
                for(var n = e("./utils"), i = e("./support"), s = e("./nodejsUtils"), a = e("./stream/GenericWorker"), o = new Array(256), h = 0; h < 256; h++)o[h] = 252 <= h ? 6 : 248 <= h ? 5 : 240 <= h ? 4 : 224 <= h ? 3 : 192 <= h ? 2 : 1;
                function u() {
                    a.call(this, "utf-8 decode"), this.leftOver = null;
                }
                function l() {
                    a.call(this, "utf-8 encode");
                }
                o[254] = o[254] = 1, r.utf8encode = function(e) {
                    return i.nodebuffer ? s.newBufferFrom(e, "utf-8") : function(e) {
                        var t, _$r, n, s, a, o = e.length, h = 0;
                        for(s = 0; s < o; s++)55296 == (64512 & (_$r = e.charCodeAt(s))) && s + 1 < o && 56320 == (64512 & (n = e.charCodeAt(s + 1))) && (_$r = 65536 + (_$r - 55296 << 10) + (n - 56320), s++), h += _$r < 128 ? 1 : _$r < 2048 ? 2 : _$r < 65536 ? 3 : 4;
                        for(t = i.uint8array ? new Uint8Array(h) : new Array(h), s = a = 0; a < h; s++)55296 == (64512 & (_$r = e.charCodeAt(s))) && s + 1 < o && 56320 == (64512 & (n = e.charCodeAt(s + 1))) && (_$r = 65536 + (_$r - 55296 << 10) + (n - 56320), s++), _$r < 128 ? t[a++] = _$r : (_$r < 2048 ? t[a++] = 192 | _$r >>> 6 : (_$r < 65536 ? t[a++] = 224 | _$r >>> 12 : (t[a++] = 240 | _$r >>> 18, t[a++] = 128 | _$r >>> 12 & 63), t[a++] = 128 | _$r >>> 6 & 63), t[a++] = 128 | 63 & _$r);
                        return t;
                    }(e);
                }, r.utf8decode = function(e) {
                    return i.nodebuffer ? n.transformTo("nodebuffer", e).toString("utf-8") : function(e) {
                        var t, _$r, i, s, a = e.length, h = new Array(2 * a);
                        for(t = _$r = 0; t < a;)if ((i = e[t++]) < 128) h[_$r++] = i;
                        else if (4 < (s = o[i])) h[_$r++] = 65533, t += s - 1;
                        else {
                            for(i &= 2 === s ? 31 : 3 === s ? 15 : 7; 1 < s && t < a;)i = i << 6 | 63 & e[t++], s--;
                            1 < s ? h[_$r++] = 65533 : i < 65536 ? h[_$r++] = i : (i -= 65536, h[_$r++] = 55296 | i >> 10 & 1023, h[_$r++] = 56320 | 1023 & i);
                        }
                        return h.length !== _$r && (h.subarray ? h = h.subarray(0, _$r) : h.length = _$r), n.applyFromCharCode(h);
                    }(e = n.transformTo(i.uint8array ? "uint8array" : "array", e));
                }, n.inherits(u, a), u.prototype.processChunk = function(e) {
                    var t = n.transformTo(i.uint8array ? "uint8array" : "array", e.data);
                    if (this.leftOver && this.leftOver.length) {
                        if (i.uint8array) {
                            var s = t;
                            (t = new Uint8Array(s.length + this.leftOver.length)).set(this.leftOver, 0), t.set(s, this.leftOver.length);
                        } else t = this.leftOver.concat(t);
                        this.leftOver = null;
                    }
                    var a = function(e, t) {
                        var _$r;
                        for((t = t || e.length) > e.length && (t = e.length), _$r = t - 1; 0 <= _$r && 128 == (192 & e[_$r]);)_$r--;
                        return _$r < 0 ? t : 0 === _$r ? t : _$r + o[e[_$r]] > t ? _$r : t;
                    }(t), h = t;
                    a !== t.length && (i.uint8array ? (h = t.subarray(0, a), this.leftOver = t.subarray(a, t.length)) : (h = t.slice(0, a), this.leftOver = t.slice(a, t.length))), this.push({
                        data: r.utf8decode(h),
                        meta: e.meta
                    });
                }, u.prototype.flush = function() {
                    this.leftOver && this.leftOver.length && (this.push({
                        data: r.utf8decode(this.leftOver),
                        meta: {}
                    }), this.leftOver = null);
                }, r.Utf8DecodeWorker = u, n.inherits(l, a), l.prototype.processChunk = function(e) {
                    this.push({
                        data: r.utf8encode(e.data),
                        meta: e.meta
                    });
                }, r.Utf8EncodeWorker = l;
            },
            {
                "./nodejsUtils": 14,
                "./stream/GenericWorker": 28,
                "./support": 30,
                "./utils": 32
            }
        ],
        32: [
            function(e, t, r) {
                "use strict";
                var n = e("./support"), i = e("./base64"), s = e("./nodejsUtils"), a = e("./external");
                function o(e) {
                    return e;
                }
                function h(e, t) {
                    for(var _$r = 0; _$r < e.length; ++_$r)t[_$r] = 255 & e.charCodeAt(_$r);
                    return t;
                }
                e("setimmediate"), r.newBlob = function(t, n) {
                    r.checkSupport("blob");
                    try {
                        return new Blob([
                            t
                        ], {
                            type: n
                        });
                    } catch (e) {
                        try {
                            var i = new (self.BlobBuilder || self.WebKitBlobBuilder || self.MozBlobBuilder || self.MSBlobBuilder);
                            return i.append(t), i.getBlob(n);
                        } catch (e) {
                            throw new Error("Bug : can't construct the Blob.");
                        }
                    }
                };
                var u = {
                    stringifyByChunk: function stringifyByChunk(e, t, r) {
                        var n = [], i = 0, s = e.length;
                        if (s <= r) return String.fromCharCode.apply(null, e);
                        for(; i < s;)"array" === t || "nodebuffer" === t ? n.push(String.fromCharCode.apply(null, e.slice(i, Math.min(i + r, s)))) : n.push(String.fromCharCode.apply(null, e.subarray(i, Math.min(i + r, s)))), i += r;
                        return n.join("");
                    },
                    stringifyByChar: function stringifyByChar(e) {
                        for(var t = "", _$r = 0; _$r < e.length; _$r++)t += String.fromCharCode(e[_$r]);
                        return t;
                    },
                    applyCanBeUsed: {
                        uint8array: function() {
                            try {
                                return n.uint8array && 1 === String.fromCharCode.apply(null, new Uint8Array(1)).length;
                            } catch (e) {
                                return !1;
                            }
                        }(),
                        nodebuffer: function() {
                            try {
                                return n.nodebuffer && 1 === String.fromCharCode.apply(null, s.allocBuffer(1)).length;
                            } catch (e) {
                                return !1;
                            }
                        }()
                    }
                };
                function l(e) {
                    var t = 65536, n = r.getTypeOf(e), i = !0;
                    if ("uint8array" === n ? i = u.applyCanBeUsed.uint8array : "nodebuffer" === n && (i = u.applyCanBeUsed.nodebuffer), i) for(; 1 < t;)try {
                        return u.stringifyByChunk(e, n, t);
                    } catch (e) {
                        t = Math.floor(t / 2);
                    }
                    return u.stringifyByChar(e);
                }
                function f(e, t) {
                    for(var _$r = 0; _$r < e.length; _$r++)t[_$r] = e[_$r];
                    return t;
                }
                r.applyFromCharCode = l;
                var c = {};
                c.string = {
                    string: o,
                    array: function array(e) {
                        return h(e, new Array(e.length));
                    },
                    arraybuffer: function arraybuffer(e) {
                        return c.string.uint8array(e).buffer;
                    },
                    uint8array: function uint8array(e) {
                        return h(e, new Uint8Array(e.length));
                    },
                    nodebuffer: function nodebuffer(e) {
                        return h(e, s.allocBuffer(e.length));
                    }
                }, c.array = {
                    string: l,
                    array: o,
                    arraybuffer: function arraybuffer(e) {
                        return new Uint8Array(e).buffer;
                    },
                    uint8array: function uint8array(e) {
                        return new Uint8Array(e);
                    },
                    nodebuffer: function nodebuffer(e) {
                        return s.newBufferFrom(e);
                    }
                }, c.arraybuffer = {
                    string: function string(e) {
                        return l(new Uint8Array(e));
                    },
                    array: function array(e) {
                        return f(new Uint8Array(e), new Array(e.byteLength));
                    },
                    arraybuffer: o,
                    uint8array: function uint8array(e) {
                        return new Uint8Array(e);
                    },
                    nodebuffer: function nodebuffer(e) {
                        return s.newBufferFrom(new Uint8Array(e));
                    }
                }, c.uint8array = {
                    string: l,
                    array: function array(e) {
                        return f(e, new Array(e.length));
                    },
                    arraybuffer: function arraybuffer(e) {
                        return e.buffer;
                    },
                    uint8array: o,
                    nodebuffer: function nodebuffer(e) {
                        return s.newBufferFrom(e);
                    }
                }, c.nodebuffer = {
                    string: l,
                    array: function array(e) {
                        return f(e, new Array(e.length));
                    },
                    arraybuffer: function arraybuffer(e) {
                        return c.nodebuffer.uint8array(e).buffer;
                    },
                    uint8array: function uint8array(e) {
                        return f(e, new Uint8Array(e.length));
                    },
                    nodebuffer: o
                }, r.transformTo = function(e, t) {
                    if (t = t || "", !e) return t;
                    r.checkSupport(e);
                    var n = r.getTypeOf(t);
                    return c[n][e](t);
                }, r.resolve = function(e) {
                    for(var t = e.split("/"), _$r = [], n = 0; n < t.length; n++){
                        var i = t[n];
                        "." === i || "" === i && 0 !== n && n !== t.length - 1 || (".." === i ? _$r.pop() : _$r.push(i));
                    }
                    return _$r.join("/");
                }, r.getTypeOf = function(e) {
                    return "string" == typeof e ? "string" : "[object Array]" === Object.prototype.toString.call(e) ? "array" : n.nodebuffer && s.isBuffer(e) ? "nodebuffer" : n.uint8array && _instanceof._(e, Uint8Array) ? "uint8array" : n.arraybuffer && _instanceof._(e, ArrayBuffer) ? "arraybuffer" : void 0;
                }, r.checkSupport = function(e) {
                    if (!n[e.toLowerCase()]) throw new Error(e + " is not supported by this platform");
                }, r.MAX_VALUE_16BITS = 65535, r.MAX_VALUE_32BITS = -1, r.pretty = function(e) {
                    var t, _$r, n = "";
                    for(_$r = 0; _$r < (e || "").length; _$r++)n += "\\x" + ((t = e.charCodeAt(_$r)) < 16 ? "0" : "") + t.toString(16).toUpperCase();
                    return n;
                }, r.delay = function(e, t, r) {
                    setImmediate(function() {
                        e.apply(r || null, t || []);
                    });
                }, r.inherits = function(e, t) {
                    function r() {}
                    r.prototype = t.prototype, e.prototype = new r;
                }, r.extend = function() {
                    var _$e, t, _$r = {};
                    for(_$e = 0; _$e < arguments.length; _$e++)for(t in arguments[_$e])Object.prototype.hasOwnProperty.call(arguments[_$e], t) && void 0 === _$r[t] && (_$r[t] = arguments[_$e][t]);
                    return _$r;
                }, r.prepareContent = function(e, t, s, o, u) {
                    return a.Promise.resolve(t).then(function(e) {
                        return n.blob && (_instanceof._(e, Blob) || -1 !== [
                            "[object File]",
                            "[object Blob]"
                        ].indexOf(Object.prototype.toString.call(e))) && "undefined" != typeof FileReader ? new a.Promise(function(t, r) {
                            var n = new FileReader;
                            n.onload = function(e) {
                                t(e.target.result);
                            }, n.onerror = function(e) {
                                r(e.target.error);
                            }, n.readAsArrayBuffer(e);
                        }) : e;
                    }).then(function(t) {
                        var _$l = r.getTypeOf(t);
                        return _$l ? ("arraybuffer" === _$l ? t = r.transformTo("uint8array", t) : "string" === _$l && (u ? t = i.decode(t) : s && !0 !== o && (t = function(e) {
                            return h(e, n.uint8array ? new Uint8Array(e.length) : new Array(e.length));
                        }(t))), t) : a.Promise.reject(new Error("Can't read the data of '" + e + "'. Is it in a supported JavaScript type (String, Blob, ArrayBuffer, etc) ?"));
                    });
                };
            },
            {
                "./base64": 1,
                "./external": 6,
                "./nodejsUtils": 14,
                "./support": 30,
                setimmediate: 54
            }
        ],
        33: [
            function(e, t) {
                "use strict";
                var r = e("./reader/readerFor"), n = e("./utils"), i = e("./signature"), s = e("./zipEntry"), a = e("./support");
                function o(e) {
                    this.files = [], this.loadOptions = e;
                }
                o.prototype = {
                    checkSignature: function checkSignature(e) {
                        if (!this.reader.readAndCheckSignature(e)) {
                            this.reader.index -= 4;
                            var _$t = this.reader.readString(4);
                            throw new Error("Corrupted zip or bug: unexpected signature (" + n.pretty(_$t) + ", expected " + n.pretty(e) + ")");
                        }
                    },
                    isSignature: function isSignature(e, t) {
                        var r = this.reader.index;
                        this.reader.setIndex(e);
                        var n = this.reader.readString(4) === t;
                        return this.reader.setIndex(r), n;
                    },
                    readBlockEndOfCentral: function readBlockEndOfCentral() {
                        this.diskNumber = this.reader.readInt(2), this.diskWithCentralDirStart = this.reader.readInt(2), this.centralDirRecordsOnThisDisk = this.reader.readInt(2), this.centralDirRecords = this.reader.readInt(2), this.centralDirSize = this.reader.readInt(4), this.centralDirOffset = this.reader.readInt(4), this.zipCommentLength = this.reader.readInt(2);
                        var _$e = this.reader.readData(this.zipCommentLength), _$t = a.uint8array ? "uint8array" : "array", r = n.transformTo(_$t, _$e);
                        this.zipComment = this.loadOptions.decodeFileName(r);
                    },
                    readBlockZip64EndOfCentral: function readBlockZip64EndOfCentral() {
                        this.zip64EndOfCentralSize = this.reader.readInt(8), this.reader.skip(4), this.diskNumber = this.reader.readInt(4), this.diskWithCentralDirStart = this.reader.readInt(4), this.centralDirRecordsOnThisDisk = this.reader.readInt(8), this.centralDirRecords = this.reader.readInt(8), this.centralDirSize = this.reader.readInt(8), this.centralDirOffset = this.reader.readInt(8), this.zip64ExtensibleData = {};
                        for(var _$e, _$t, r, n = this.zip64EndOfCentralSize - 44; 0 < n;)_$e = this.reader.readInt(2), _$t = this.reader.readInt(4), r = this.reader.readData(_$t), this.zip64ExtensibleData[_$e] = {
                            id: _$e,
                            length: _$t,
                            value: r
                        };
                    },
                    readBlockZip64EndOfCentralLocator: function readBlockZip64EndOfCentralLocator() {
                        if (this.diskWithZip64CentralDirStart = this.reader.readInt(4), this.relativeOffsetEndOfZip64CentralDir = this.reader.readInt(8), this.disksCount = this.reader.readInt(4), 1 < this.disksCount) throw new Error("Multi-volumes zip are not supported");
                    },
                    readLocalFiles: function readLocalFiles() {
                        var _$e, _$t;
                        for(_$e = 0; _$e < this.files.length; _$e++)_$t = this.files[_$e], this.reader.setIndex(_$t.localHeaderOffset), this.checkSignature(i.LOCAL_FILE_HEADER), _$t.readLocalPart(this.reader), _$t.handleUTF8(), _$t.processAttributes();
                    },
                    readCentralDir: function readCentralDir() {
                        var _$e;
                        for(this.reader.setIndex(this.centralDirOffset); this.reader.readAndCheckSignature(i.CENTRAL_FILE_HEADER);)(_$e = new s({
                            zip64: this.zip64
                        }, this.loadOptions)).readCentralPart(this.reader), this.files.push(_$e);
                        if (this.centralDirRecords !== this.files.length && 0 !== this.centralDirRecords && 0 === this.files.length) throw new Error("Corrupted zip or bug: expected " + this.centralDirRecords + " records in central dir, got " + this.files.length);
                    },
                    readEndOfCentral: function readEndOfCentral() {
                        var _$e = this.reader.lastIndexOfSignature(i.CENTRAL_DIRECTORY_END);
                        if (_$e < 0) throw this.isSignature(0, i.LOCAL_FILE_HEADER) ? new Error("Corrupted zip: can't find end of central directory") : new Error("Can't find end of central directory : is this a zip file ? If it is, see https://stuk.github.io/jszip/documentation/howto/read_zip.html");
                        this.reader.setIndex(_$e);
                        var _$t = _$e;
                        if (this.checkSignature(i.CENTRAL_DIRECTORY_END), this.readBlockEndOfCentral(), this.diskNumber === n.MAX_VALUE_16BITS || this.diskWithCentralDirStart === n.MAX_VALUE_16BITS || this.centralDirRecordsOnThisDisk === n.MAX_VALUE_16BITS || this.centralDirRecords === n.MAX_VALUE_16BITS || this.centralDirSize === n.MAX_VALUE_32BITS || this.centralDirOffset === n.MAX_VALUE_32BITS) {
                            if (this.zip64 = !0, (_$e = this.reader.lastIndexOfSignature(i.ZIP64_CENTRAL_DIRECTORY_LOCATOR)) < 0) throw new Error("Corrupted zip: can't find the ZIP64 end of central directory locator");
                            if (this.reader.setIndex(_$e), this.checkSignature(i.ZIP64_CENTRAL_DIRECTORY_LOCATOR), this.readBlockZip64EndOfCentralLocator(), !this.isSignature(this.relativeOffsetEndOfZip64CentralDir, i.ZIP64_CENTRAL_DIRECTORY_END) && (this.relativeOffsetEndOfZip64CentralDir = this.reader.lastIndexOfSignature(i.ZIP64_CENTRAL_DIRECTORY_END), this.relativeOffsetEndOfZip64CentralDir < 0)) throw new Error("Corrupted zip: can't find the ZIP64 end of central directory");
                            this.reader.setIndex(this.relativeOffsetEndOfZip64CentralDir), this.checkSignature(i.ZIP64_CENTRAL_DIRECTORY_END), this.readBlockZip64EndOfCentral();
                        }
                        var r = this.centralDirOffset + this.centralDirSize;
                        this.zip64 && (r += 20, r += 12 + this.zip64EndOfCentralSize);
                        var s = _$t - r;
                        if (0 < s) this.isSignature(_$t, i.CENTRAL_FILE_HEADER) || (this.reader.zero = s);
                        else if (s < 0) throw new Error("Corrupted zip: missing " + Math.abs(s) + " bytes.");
                    },
                    prepareReader: function prepareReader(e) {
                        this.reader = r(e);
                    },
                    load: function load(e) {
                        this.prepareReader(e), this.readEndOfCentral(), this.readCentralDir(), this.readLocalFiles();
                    }
                }, t.exports = o;
            },
            {
                "./reader/readerFor": 22,
                "./signature": 23,
                "./support": 30,
                "./utils": 32,
                "./zipEntry": 34
            }
        ],
        34: [
            function(e, t) {
                "use strict";
                var r = e("./reader/readerFor"), n = e("./utils"), i = e("./compressedObject"), s = e("./crc32"), a = e("./utf8"), o = e("./compressions"), h = e("./support");
                function u(e, t) {
                    this.options = e, this.loadOptions = t;
                }
                u.prototype = {
                    isEncrypted: function isEncrypted() {
                        return 1 == (1 & this.bitFlag);
                    },
                    useUTF8: function useUTF8() {
                        return 2048 == (2048 & this.bitFlag);
                    },
                    readLocalPart: function readLocalPart(e) {
                        var _$t, r;
                        if (e.skip(22), this.fileNameLength = e.readInt(2), r = e.readInt(2), this.fileName = e.readData(this.fileNameLength), e.skip(r), -1 === this.compressedSize || -1 === this.uncompressedSize) throw new Error("Bug or corrupted zip : didn't get enough information from the central directory (compressedSize === -1 || uncompressedSize === -1)");
                        if (null === (_$t = function(e) {
                            for(var _$t in o)if (Object.prototype.hasOwnProperty.call(o, _$t) && o[_$t].magic === e) return o[_$t];
                            return null;
                        }(this.compressionMethod))) throw new Error("Corrupted zip : compression " + n.pretty(this.compressionMethod) + " unknown (inner file : " + n.transformTo("string", this.fileName) + ")");
                        this.decompressed = new i(this.compressedSize, this.uncompressedSize, this.crc32, _$t, e.readData(this.compressedSize));
                    },
                    readCentralPart: function readCentralPart(e) {
                        this.versionMadeBy = e.readInt(2), e.skip(2), this.bitFlag = e.readInt(2), this.compressionMethod = e.readString(2), this.date = e.readDate(), this.crc32 = e.readInt(4), this.compressedSize = e.readInt(4), this.uncompressedSize = e.readInt(4);
                        var _$t = e.readInt(2);
                        if (this.extraFieldsLength = e.readInt(2), this.fileCommentLength = e.readInt(2), this.diskNumberStart = e.readInt(2), this.internalFileAttributes = e.readInt(2), this.externalFileAttributes = e.readInt(4), this.localHeaderOffset = e.readInt(4), this.isEncrypted()) throw new Error("Encrypted zip are not supported");
                        e.skip(_$t), this.readExtraFields(e), this.parseZIP64ExtraField(e), this.fileComment = e.readData(this.fileCommentLength);
                    },
                    processAttributes: function processAttributes() {
                        this.unixPermissions = null, this.dosPermissions = null;
                        var _$e = this.versionMadeBy >> 8;
                        this.dir = !!(16 & this.externalFileAttributes), 0 == _$e && (this.dosPermissions = 63 & this.externalFileAttributes), 3 == _$e && (this.unixPermissions = this.externalFileAttributes >> 16 & 65535), this.dir || "/" !== this.fileNameStr.slice(-1) || (this.dir = !0);
                    },
                    parseZIP64ExtraField: function parseZIP64ExtraField() {
                        if (this.extraFields[1]) {
                            var _$e = r(this.extraFields[1].value);
                            this.uncompressedSize === n.MAX_VALUE_32BITS && (this.uncompressedSize = _$e.readInt(8)), this.compressedSize === n.MAX_VALUE_32BITS && (this.compressedSize = _$e.readInt(8)), this.localHeaderOffset === n.MAX_VALUE_32BITS && (this.localHeaderOffset = _$e.readInt(8)), this.diskNumberStart === n.MAX_VALUE_32BITS && (this.diskNumberStart = _$e.readInt(4));
                        }
                    },
                    readExtraFields: function readExtraFields(e) {
                        var _$t, r, n, i = e.index + this.extraFieldsLength;
                        for(this.extraFields || (this.extraFields = {}); e.index + 4 < i;)_$t = e.readInt(2), r = e.readInt(2), n = e.readData(r), this.extraFields[_$t] = {
                            id: _$t,
                            length: r,
                            value: n
                        };
                        e.setIndex(i);
                    },
                    handleUTF8: function handleUTF8() {
                        var _$e = h.uint8array ? "uint8array" : "array";
                        if (this.useUTF8()) this.fileNameStr = a.utf8decode(this.fileName), this.fileCommentStr = a.utf8decode(this.fileComment);
                        else {
                            var _$t = this.findExtraFieldUnicodePath();
                            if (null !== _$t) this.fileNameStr = _$t;
                            else {
                                var r = n.transformTo(_$e, this.fileName);
                                this.fileNameStr = this.loadOptions.decodeFileName(r);
                            }
                            var i = this.findExtraFieldUnicodeComment();
                            if (null !== i) this.fileCommentStr = i;
                            else {
                                var s = n.transformTo(_$e, this.fileComment);
                                this.fileCommentStr = this.loadOptions.decodeFileName(s);
                            }
                        }
                    },
                    findExtraFieldUnicodePath: function findExtraFieldUnicodePath() {
                        var _$e = this.extraFields[28789];
                        if (_$e) {
                            var _$t = r(_$e.value);
                            return 1 !== _$t.readInt(1) ? null : s(this.fileName) !== _$t.readInt(4) ? null : a.utf8decode(_$t.readData(_$e.length - 5));
                        }
                        return null;
                    },
                    findExtraFieldUnicodeComment: function findExtraFieldUnicodeComment() {
                        var _$e = this.extraFields[25461];
                        if (_$e) {
                            var _$t = r(_$e.value);
                            return 1 !== _$t.readInt(1) ? null : s(this.fileComment) !== _$t.readInt(4) ? null : a.utf8decode(_$t.readData(_$e.length - 5));
                        }
                        return null;
                    }
                }, t.exports = u;
            },
            {
                "./compressedObject": 2,
                "./compressions": 3,
                "./crc32": 4,
                "./reader/readerFor": 22,
                "./support": 30,
                "./utf8": 31,
                "./utils": 32
            }
        ],
        35: [
            function(e, t) {
                "use strict";
                function r(e, t, r) {
                    this.name = e, this.dir = r.dir, this.date = r.date, this.comment = r.comment, this.unixPermissions = r.unixPermissions, this.dosPermissions = r.dosPermissions, this._data = t, this._dataBinary = r.binary, this.options = {
                        compression: r.compression,
                        compressionOptions: r.compressionOptions
                    };
                }
                var n = e("./stream/StreamHelper"), i = e("./stream/DataWorker"), s = e("./utf8"), a = e("./compressedObject"), o = e("./stream/GenericWorker");
                r.prototype = {
                    internalStream: function internalStream(e) {
                        var _$t = null, _$r = "string";
                        try {
                            if (!e) throw new Error("No output type specified.");
                            var i = "string" === (_$r = e.toLowerCase()) || "text" === _$r;
                            "binarystring" !== _$r && "text" !== _$r || (_$r = "string"), _$t = this._decompressWorker();
                            var a = !this._dataBinary;
                            a && !i && (_$t = _$t.pipe(new s.Utf8EncodeWorker)), !a && i && (_$t = _$t.pipe(new s.Utf8DecodeWorker));
                        } catch (e) {
                            (_$t = new o("error")).error(e);
                        }
                        return new n(_$t, _$r, "");
                    },
                    async: function async(e, t) {
                        return this.internalStream(e).accumulate(t);
                    },
                    nodeStream: function nodeStream(e, t) {
                        return this.internalStream(e || "nodebuffer").toNodejsStream(t);
                    },
                    _compressWorker: function _compressWorker(e, t) {
                        if (_instanceof._(this._data, a) && this._data.compression.magic === e.magic) return this._data.getCompressedWorker();
                        var _$r = this._decompressWorker();
                        return this._dataBinary || (_$r = _$r.pipe(new s.Utf8EncodeWorker)), a.createWorkerFrom(_$r, e, t);
                    },
                    _decompressWorker: function _decompressWorker() {
                        return _instanceof._(this._data, a) ? this._data.getContentWorker() : _instanceof._(this._data, o) ? this._data : new i(this._data);
                    }
                };
                for(var h = [
                    "asText",
                    "asBinary",
                    "asNodeBuffer",
                    "asUint8Array",
                    "asArrayBuffer"
                ], u = function u() {
                    throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.");
                }, l = 0; l < h.length; l++)r.prototype[h[l]] = u;
                t.exports = r;
            },
            {
                "./compressedObject": 2,
                "./stream/DataWorker": 27,
                "./stream/GenericWorker": 28,
                "./stream/StreamHelper": 29,
                "./utf8": 31
            }
        ],
        36: [
            function(e, t) {
                (function(e) {
                    "use strict";
                    var r, n, i = e.MutationObserver || e.WebKitMutationObserver;
                    if (i) {
                        var s = 0, a = new i(l), o = e.document.createTextNode("");
                        a.observe(o, {
                            characterData: !0
                        }), r = function r() {
                            o.data = s = ++s % 2;
                        };
                    } else if (e.setImmediate || void 0 === e.MessageChannel) r = "document" in e && "onreadystatechange" in e.document.createElement("script") ? function() {
                        var _$t = e.document.createElement("script");
                        _$t.onreadystatechange = function() {
                            l(), _$t.onreadystatechange = null, _$t.parentNode.removeChild(_$t), _$t = null;
                        }, e.document.documentElement.appendChild(_$t);
                    } : function() {
                        setTimeout(l, 0);
                    };
                    else {
                        var h = new e.MessageChannel;
                        h.port1.onmessage = l, r = function r() {
                            h.port2.postMessage(0);
                        };
                    }
                    var u = [];
                    function l() {
                        var _$e, _$t;
                        n = !0;
                        for(var r = u.length; r;){
                            for(_$t = u, u = [], _$e = -1; ++_$e < r;)_$t[_$e]();
                            r = u.length;
                        }
                        n = !1;
                    }
                    t.exports = function(e) {
                        1 !== u.push(e) || n || r();
                    };
                }).call(this, "undefined" != typeof global ? global : "undefined" != typeof self ? self : "undefined" != typeof window ? window : {});
            },
            {}
        ],
        37: [
            function(e, t) {
                "use strict";
                var r = e("immediate");
                function n() {}
                var i = {}, s = [
                    "REJECTED"
                ], a = [
                    "FULFILLED"
                ], o = [
                    "PENDING"
                ];
                function h(e) {
                    if ("function" != typeof e) throw new TypeError("resolver must be a function");
                    this.state = o, this.queue = [], this.outcome = void 0, e !== n && c(this, e);
                }
                function u(e, t, r) {
                    this.promise = e, "function" == typeof t && (this.onFulfilled = t, this.callFulfilled = this.otherCallFulfilled), "function" == typeof r && (this.onRejected = r, this.callRejected = this.otherCallRejected);
                }
                function l(e, t, n) {
                    r(function() {
                        var _$r;
                        try {
                            _$r = t(n);
                        } catch (r) {
                            return i.reject(e, r);
                        }
                        _$r === e ? i.reject(e, new TypeError("Cannot resolve promise with itself")) : i.resolve(e, _$r);
                    });
                }
                function f(e) {
                    var _$t = e && e.then;
                    if (e && ("object" == (typeof e === "undefined" ? "undefined" : _type_of._(e)) || "function" == typeof e) && "function" == typeof _$t) return function() {
                        _$t.apply(e, arguments);
                    };
                }
                function c(e, t) {
                    var r = !1;
                    function n(t) {
                        r || (r = !0, i.reject(e, t));
                    }
                    function s(t) {
                        r || (r = !0, i.resolve(e, t));
                    }
                    var a = d(function() {
                        t(s, n);
                    });
                    "error" === a.status && n(a.value);
                }
                function d(e, t) {
                    var r = {};
                    try {
                        r.value = e(t), r.status = "success";
                    } catch (e) {
                        r.status = "error", r.value = e;
                    }
                    return r;
                }
                (t.exports = h).prototype.finally = function(e) {
                    if ("function" != typeof e) return this;
                    var _$t = this.constructor;
                    return this.then(function(r) {
                        return _$t.resolve(e()).then(function() {
                            return r;
                        });
                    }, function(r) {
                        return _$t.resolve(e()).then(function() {
                            throw r;
                        });
                    });
                }, h.prototype.catch = function(e) {
                    return this.then(null, e);
                }, h.prototype.then = function(e, t) {
                    if ("function" != typeof e && this.state === a || "function" != typeof t && this.state === s) return this;
                    var r = new this.constructor(n);
                    return this.state !== o ? l(r, this.state === a ? e : t, this.outcome) : this.queue.push(new u(r, e, t)), r;
                }, u.prototype.callFulfilled = function(e) {
                    i.resolve(this.promise, e);
                }, u.prototype.otherCallFulfilled = function(e) {
                    l(this.promise, this.onFulfilled, e);
                }, u.prototype.callRejected = function(e) {
                    i.reject(this.promise, e);
                }, u.prototype.otherCallRejected = function(e) {
                    l(this.promise, this.onRejected, e);
                }, i.resolve = function(e, t) {
                    var r = d(f, t);
                    if ("error" === r.status) return i.reject(e, r.value);
                    var n = r.value;
                    if (n) c(e, n);
                    else {
                        e.state = a, e.outcome = t;
                        for(var s = -1, o = e.queue.length; ++s < o;)e.queue[s].callFulfilled(t);
                    }
                    return e;
                }, i.reject = function(e, t) {
                    e.state = s, e.outcome = t;
                    for(var r = -1, n = e.queue.length; ++r < n;)e.queue[r].callRejected(t);
                    return e;
                }, h.resolve = function(e) {
                    return _instanceof._(e, this) ? e : i.resolve(new this(n), e);
                }, h.reject = function(e) {
                    var _$t = new this(n);
                    return i.reject(_$t, e);
                }, h.all = function(e) {
                    var _$t = this;
                    if ("[object Array]" !== Object.prototype.toString.call(e)) return this.reject(new TypeError("must be an array"));
                    var r = e.length, s = !1;
                    if (!r) return this.resolve([]);
                    for(var a = new Array(r), o = 0, _$h = -1, _$u = new this(n); ++_$h < r;)l(e[_$h], _$h);
                    return _$u;
                    function l(e, n) {
                        _$t.resolve(e).then(function(e) {
                            a[n] = e, ++o !== r || s || (s = !0, i.resolve(_$u, a));
                        }, function(e) {
                            s || (s = !0, i.reject(_$u, e));
                        });
                    }
                }, h.race = function(e) {
                    if ("[object Array]" !== Object.prototype.toString.call(e)) return this.reject(new TypeError("must be an array"));
                    var _$t = e.length, r = !1;
                    if (!_$t) return this.resolve([]);
                    for(var s, a = -1, o = new this(n); ++a < _$t;)s = e[a], this.resolve(s).then(function(e) {
                        r || (r = !0, i.resolve(o, e));
                    }, function(e) {
                        r || (r = !0, i.reject(o, e));
                    });
                    return o;
                };
            },
            {
                immediate: 36
            }
        ],
        38: [
            function(e, t) {
                "use strict";
                var r = {};
                (0, e("./lib/utils/common").assign)(r, e("./lib/deflate"), e("./lib/inflate"), e("./lib/zlib/constants")), t.exports = r;
            },
            {
                "./lib/deflate": 39,
                "./lib/inflate": 40,
                "./lib/utils/common": 41,
                "./lib/zlib/constants": 44
            }
        ],
        39: [
            function(e, t, r) {
                "use strict";
                var n = e("./zlib/deflate"), i = e("./utils/common"), s = e("./utils/strings"), a = e("./zlib/messages"), o = e("./zlib/zstream"), h = Object.prototype.toString, u = 0, l = -1, f = 0, c = 8;
                function d(e) {
                    if (!_instanceof._(this, d)) return new d(e);
                    this.options = i.assign({
                        level: l,
                        method: c,
                        chunkSize: 16384,
                        windowBits: 15,
                        memLevel: 8,
                        strategy: f,
                        to: ""
                    }, e || {});
                    var t = this.options;
                    t.raw && 0 < t.windowBits ? t.windowBits = -t.windowBits : t.gzip && 0 < t.windowBits && t.windowBits < 16 && (t.windowBits += 16), this.err = 0, this.msg = "", this.ended = !1, this.chunks = [], this.strm = new o, this.strm.avail_out = 0;
                    var _$r = n.deflateInit2(this.strm, t.level, t.method, t.windowBits, t.memLevel, t.strategy);
                    if (_$r !== u) throw new Error(a[_$r]);
                    if (t.header && n.deflateSetHeader(this.strm, t.header), t.dictionary) {
                        var _$p;
                        if (_$p = "string" == typeof t.dictionary ? s.string2buf(t.dictionary) : "[object ArrayBuffer]" === h.call(t.dictionary) ? new Uint8Array(t.dictionary) : t.dictionary, (_$r = n.deflateSetDictionary(this.strm, _$p)) !== u) throw new Error(a[_$r]);
                        this._dict_set = !0;
                    }
                }
                function p(e, t) {
                    var _$r = new d(t);
                    if (_$r.push(e, !0), _$r.err) throw _$r.msg || a[_$r.err];
                    return _$r.result;
                }
                d.prototype.push = function(e, t) {
                    var _$r, a, o = this.strm, l = this.options.chunkSize;
                    if (this.ended) return !1;
                    a = t === ~~t ? t : !0 === t ? 4 : 0, "string" == typeof e ? o.input = s.string2buf(e) : "[object ArrayBuffer]" === h.call(e) ? o.input = new Uint8Array(e) : o.input = e, o.next_in = 0, o.avail_in = o.input.length;
                    do {
                        if (0 === o.avail_out && (o.output = new i.Buf8(l), o.next_out = 0, o.avail_out = l), 1 !== (_$r = n.deflate(o, a)) && _$r !== u) return this.onEnd(_$r), !(this.ended = !0);
                        0 !== o.avail_out && (0 !== o.avail_in || 4 !== a && 2 !== a) || ("string" === this.options.to ? this.onData(s.buf2binstring(i.shrinkBuf(o.output, o.next_out))) : this.onData(i.shrinkBuf(o.output, o.next_out)));
                    }while ((0 < o.avail_in || 0 === o.avail_out) && 1 !== _$r);
                    return 4 === a ? (_$r = n.deflateEnd(this.strm), this.onEnd(_$r), this.ended = !0, _$r === u) : 2 !== a || (this.onEnd(u), !(o.avail_out = 0));
                }, d.prototype.onData = function(e) {
                    this.chunks.push(e);
                }, d.prototype.onEnd = function(e) {
                    e === u && ("string" === this.options.to ? this.result = this.chunks.join("") : this.result = i.flattenChunks(this.chunks)), this.chunks = [], this.err = e, this.msg = this.strm.msg;
                }, r.Deflate = d, r.deflate = p, r.deflateRaw = function(e, t) {
                    return (t = t || {}).raw = !0, p(e, t);
                }, r.gzip = function(e, t) {
                    return (t = t || {}).gzip = !0, p(e, t);
                };
            },
            {
                "./utils/common": 41,
                "./utils/strings": 42,
                "./zlib/deflate": 46,
                "./zlib/messages": 51,
                "./zlib/zstream": 53
            }
        ],
        40: [
            function(e, t, r) {
                "use strict";
                var n = e("./zlib/inflate"), i = e("./utils/common"), s = e("./utils/strings"), a = e("./zlib/constants"), o = e("./zlib/messages"), h = e("./zlib/zstream"), u = e("./zlib/gzheader"), l = Object.prototype.toString;
                function f(e) {
                    if (!_instanceof._(this, f)) return new f(e);
                    this.options = i.assign({
                        chunkSize: 16384,
                        windowBits: 0,
                        to: ""
                    }, e || {});
                    var t = this.options;
                    t.raw && 0 <= t.windowBits && t.windowBits < 16 && (t.windowBits = -t.windowBits, 0 === t.windowBits && (t.windowBits = -15)), !(0 <= t.windowBits && t.windowBits < 16) || e && e.windowBits || (t.windowBits += 32), 15 < t.windowBits && t.windowBits < 48 && 0 == (15 & t.windowBits) && (t.windowBits |= 15), this.err = 0, this.msg = "", this.ended = !1, this.chunks = [], this.strm = new h, this.strm.avail_out = 0;
                    var _$r = n.inflateInit2(this.strm, t.windowBits);
                    if (_$r !== a.Z_OK) throw new Error(o[_$r]);
                    this.header = new u, n.inflateGetHeader(this.strm, this.header);
                }
                function c(e, t) {
                    var _$r = new f(t);
                    if (_$r.push(e, !0), _$r.err) throw _$r.msg || o[_$r.err];
                    return _$r.result;
                }
                f.prototype.push = function(e, t) {
                    var _$r, o, h, u, _$f, _$c, d = this.strm, p = this.options.chunkSize, m = this.options.dictionary, _ = !1;
                    if (this.ended) return !1;
                    o = t === ~~t ? t : !0 === t ? a.Z_FINISH : a.Z_NO_FLUSH, "string" == typeof e ? d.input = s.binstring2buf(e) : "[object ArrayBuffer]" === l.call(e) ? d.input = new Uint8Array(e) : d.input = e, d.next_in = 0, d.avail_in = d.input.length;
                    do {
                        if (0 === d.avail_out && (d.output = new i.Buf8(p), d.next_out = 0, d.avail_out = p), (_$r = n.inflate(d, a.Z_NO_FLUSH)) === a.Z_NEED_DICT && m && (_$c = "string" == typeof m ? s.string2buf(m) : "[object ArrayBuffer]" === l.call(m) ? new Uint8Array(m) : m, _$r = n.inflateSetDictionary(this.strm, _$c)), _$r === a.Z_BUF_ERROR && !0 === _ && (_$r = a.Z_OK, _ = !1), _$r !== a.Z_STREAM_END && _$r !== a.Z_OK) return this.onEnd(_$r), !(this.ended = !0);
                        d.next_out && (0 !== d.avail_out && _$r !== a.Z_STREAM_END && (0 !== d.avail_in || o !== a.Z_FINISH && o !== a.Z_SYNC_FLUSH) || ("string" === this.options.to ? (h = s.utf8border(d.output, d.next_out), u = d.next_out - h, _$f = s.buf2string(d.output, h), d.next_out = u, d.avail_out = p - u, u && i.arraySet(d.output, d.output, h, u, 0), this.onData(_$f)) : this.onData(i.shrinkBuf(d.output, d.next_out)))), 0 === d.avail_in && 0 === d.avail_out && (_ = !0);
                    }while ((0 < d.avail_in || 0 === d.avail_out) && _$r !== a.Z_STREAM_END);
                    return _$r === a.Z_STREAM_END && (o = a.Z_FINISH), o === a.Z_FINISH ? (_$r = n.inflateEnd(this.strm), this.onEnd(_$r), this.ended = !0, _$r === a.Z_OK) : o !== a.Z_SYNC_FLUSH || (this.onEnd(a.Z_OK), !(d.avail_out = 0));
                }, f.prototype.onData = function(e) {
                    this.chunks.push(e);
                }, f.prototype.onEnd = function(e) {
                    e === a.Z_OK && ("string" === this.options.to ? this.result = this.chunks.join("") : this.result = i.flattenChunks(this.chunks)), this.chunks = [], this.err = e, this.msg = this.strm.msg;
                }, r.Inflate = f, r.inflate = c, r.inflateRaw = function(e, t) {
                    return (t = t || {}).raw = !0, c(e, t);
                }, r.ungzip = c;
            },
            {
                "./utils/common": 41,
                "./utils/strings": 42,
                "./zlib/constants": 44,
                "./zlib/gzheader": 47,
                "./zlib/inflate": 49,
                "./zlib/messages": 51,
                "./zlib/zstream": 53
            }
        ],
        41: [
            function(e, t, r) {
                "use strict";
                var n = "undefined" != typeof Uint8Array && "undefined" != typeof Uint16Array && "undefined" != typeof Int32Array;
                r.assign = function(e) {
                    for(var t = Array.prototype.slice.call(arguments, 1); t.length;){
                        var _$r = t.shift();
                        if (_$r) {
                            if ("object" != (typeof _$r === "undefined" ? "undefined" : _type_of._(_$r))) throw new TypeError(_$r + "must be non-object");
                            for(var n in _$r)_$r.hasOwnProperty(n) && (e[n] = _$r[n]);
                        }
                    }
                    return e;
                }, r.shrinkBuf = function(e, t) {
                    return e.length === t ? e : e.subarray ? e.subarray(0, t) : (e.length = t, e);
                };
                var i = {
                    arraySet: function arraySet(e, t, r, n, i) {
                        if (t.subarray && e.subarray) e.set(t.subarray(r, r + n), i);
                        else for(var s = 0; s < n; s++)e[i + s] = t[r + s];
                    },
                    flattenChunks: function flattenChunks(e) {
                        var t, _$r, n, i, s, a;
                        for(t = n = 0, _$r = e.length; t < _$r; t++)n += e[t].length;
                        for(a = new Uint8Array(n), t = i = 0, _$r = e.length; t < _$r; t++)s = e[t], a.set(s, i), i += s.length;
                        return a;
                    }
                }, s = {
                    arraySet: function arraySet(e, t, r, n, i) {
                        for(var s = 0; s < n; s++)e[i + s] = t[r + s];
                    },
                    flattenChunks: function flattenChunks(e) {
                        return [].concat.apply([], e);
                    }
                };
                r.setTyped = function(e) {
                    e ? (r.Buf8 = Uint8Array, r.Buf16 = Uint16Array, r.Buf32 = Int32Array, r.assign(r, i)) : (r.Buf8 = Array, r.Buf16 = Array, r.Buf32 = Array, r.assign(r, s));
                }, r.setTyped(n);
            },
            {}
        ],
        42: [
            function(e, t, r) {
                "use strict";
                var n = e("./common"), i = !0, s = !0;
                try {
                    String.fromCharCode.apply(null, [
                        0
                    ]);
                } catch (e) {
                    i = !1;
                }
                try {
                    String.fromCharCode.apply(null, new Uint8Array(1));
                } catch (e) {
                    s = !1;
                }
                for(var a = new n.Buf8(256), o = 0; o < 256; o++)a[o] = 252 <= o ? 6 : 248 <= o ? 5 : 240 <= o ? 4 : 224 <= o ? 3 : 192 <= o ? 2 : 1;
                function h(e, t) {
                    if (t < 65537 && (e.subarray && s || !e.subarray && i)) return String.fromCharCode.apply(null, n.shrinkBuf(e, t));
                    for(var _$r = "", a = 0; a < t; a++)_$r += String.fromCharCode(e[a]);
                    return _$r;
                }
                a[254] = a[254] = 1, r.string2buf = function(e) {
                    var t, _$r, i, s, a, o = e.length, h = 0;
                    for(s = 0; s < o; s++)55296 == (64512 & (_$r = e.charCodeAt(s))) && s + 1 < o && 56320 == (64512 & (i = e.charCodeAt(s + 1))) && (_$r = 65536 + (_$r - 55296 << 10) + (i - 56320), s++), h += _$r < 128 ? 1 : _$r < 2048 ? 2 : _$r < 65536 ? 3 : 4;
                    for(t = new n.Buf8(h), s = a = 0; a < h; s++)55296 == (64512 & (_$r = e.charCodeAt(s))) && s + 1 < o && 56320 == (64512 & (i = e.charCodeAt(s + 1))) && (_$r = 65536 + (_$r - 55296 << 10) + (i - 56320), s++), _$r < 128 ? t[a++] = _$r : (_$r < 2048 ? t[a++] = 192 | _$r >>> 6 : (_$r < 65536 ? t[a++] = 224 | _$r >>> 12 : (t[a++] = 240 | _$r >>> 18, t[a++] = 128 | _$r >>> 12 & 63), t[a++] = 128 | _$r >>> 6 & 63), t[a++] = 128 | 63 & _$r);
                    return t;
                }, r.buf2binstring = function(e) {
                    return h(e, e.length);
                }, r.binstring2buf = function(e) {
                    for(var t = new n.Buf8(e.length), _$r = 0, i = t.length; _$r < i; _$r++)t[_$r] = e.charCodeAt(_$r);
                    return t;
                }, r.buf2string = function(e, t) {
                    var _$r, n, i, s, o = t || e.length, u = new Array(2 * o);
                    for(_$r = n = 0; _$r < o;)if ((i = e[_$r++]) < 128) u[n++] = i;
                    else if (4 < (s = a[i])) u[n++] = 65533, _$r += s - 1;
                    else {
                        for(i &= 2 === s ? 31 : 3 === s ? 15 : 7; 1 < s && _$r < o;)i = i << 6 | 63 & e[_$r++], s--;
                        1 < s ? u[n++] = 65533 : i < 65536 ? u[n++] = i : (i -= 65536, u[n++] = 55296 | i >> 10 & 1023, u[n++] = 56320 | 1023 & i);
                    }
                    return h(u, n);
                }, r.utf8border = function(e, t) {
                    var _$r;
                    for((t = t || e.length) > e.length && (t = e.length), _$r = t - 1; 0 <= _$r && 128 == (192 & e[_$r]);)_$r--;
                    return _$r < 0 ? t : 0 === _$r ? t : _$r + a[e[_$r]] > t ? _$r : t;
                };
            },
            {
                "./common": 41
            }
        ],
        43: [
            function(e, t) {
                "use strict";
                t.exports = function(e, t, r, n) {
                    for(var i = 65535 & e | 0, s = e >>> 16 & 65535 | 0, a = 0; 0 !== r;){
                        for(r -= a = 2e3 < r ? 2e3 : r; s = s + (i = i + t[n++] | 0) | 0, --a;);
                        i %= 65521, s %= 65521;
                    }
                    return i | s << 16 | 0;
                };
            },
            {}
        ],
        44: [
            function(e, t) {
                "use strict";
                t.exports = {
                    Z_NO_FLUSH: 0,
                    Z_PARTIAL_FLUSH: 1,
                    Z_SYNC_FLUSH: 2,
                    Z_FULL_FLUSH: 3,
                    Z_FINISH: 4,
                    Z_BLOCK: 5,
                    Z_TREES: 6,
                    Z_OK: 0,
                    Z_STREAM_END: 1,
                    Z_NEED_DICT: 2,
                    Z_ERRNO: -1,
                    Z_STREAM_ERROR: -2,
                    Z_DATA_ERROR: -3,
                    Z_BUF_ERROR: -5,
                    Z_NO_COMPRESSION: 0,
                    Z_BEST_SPEED: 1,
                    Z_BEST_COMPRESSION: 9,
                    Z_DEFAULT_COMPRESSION: -1,
                    Z_FILTERED: 1,
                    Z_HUFFMAN_ONLY: 2,
                    Z_RLE: 3,
                    Z_FIXED: 4,
                    Z_DEFAULT_STRATEGY: 0,
                    Z_BINARY: 0,
                    Z_TEXT: 1,
                    Z_UNKNOWN: 2,
                    Z_DEFLATED: 8
                };
            },
            {}
        ],
        45: [
            function(e, t) {
                "use strict";
                var r = function() {
                    for(var e, _$t = [], r = 0; r < 256; r++){
                        e = r;
                        for(var n = 0; n < 8; n++)e = 1 & e ? 3988292384 ^ e >>> 1 : e >>> 1;
                        _$t[r] = e;
                    }
                    return _$t;
                }();
                t.exports = function(e, t, n, i) {
                    var s = r, a = i + n;
                    e ^= -1;
                    for(var o = i; o < a; o++)e = e >>> 8 ^ s[255 & (e ^ t[o])];
                    return -1 ^ e;
                };
            },
            {}
        ],
        46: [
            function(e, t, r) {
                "use strict";
                var n, i = e("../utils/common"), s = e("./trees"), a = e("./adler32"), o = e("./crc32"), h = e("./messages"), u = 0, l = 4, f = 0, c = -2, d = -1, p = 4, m = 2, _ = 8, g = 9, b = 286, v = 30, y = 19, w = 2 * b + 1, k = 15, x = 3, S = 258, z = S + x + 1, C = 42, E = 113, A = 1, I = 2, O = 3, B = 4;
                function R(e, t) {
                    return e.msg = h[t], t;
                }
                function T(e) {
                    return (e << 1) - (4 < e ? 9 : 0);
                }
                function D(e) {
                    for(var t = e.length; 0 <= --t;)e[t] = 0;
                }
                function F(e) {
                    var t = e.state, _$r = t.pending;
                    _$r > e.avail_out && (_$r = e.avail_out), 0 !== _$r && (i.arraySet(e.output, t.pending_buf, t.pending_out, _$r, e.next_out), e.next_out += _$r, t.pending_out += _$r, e.total_out += _$r, e.avail_out -= _$r, t.pending -= _$r, 0 === t.pending && (t.pending_out = 0));
                }
                function N(e, t) {
                    s._tr_flush_block(e, 0 <= e.block_start ? e.block_start : -1, e.strstart - e.block_start, t), e.block_start = e.strstart, F(e.strm);
                }
                function U(e, t) {
                    e.pending_buf[e.pending++] = t;
                }
                function P(e, t) {
                    e.pending_buf[e.pending++] = t >>> 8 & 255, e.pending_buf[e.pending++] = 255 & t;
                }
                function L(e, t) {
                    var _$r, n, i = e.max_chain_length, s = e.strstart, a = e.prev_length, o = e.nice_match, h = e.strstart > e.w_size - z ? e.strstart - (e.w_size - z) : 0, u = e.window, l = e.w_mask, f = e.prev, c = e.strstart + S, d = u[s + a - 1], p = u[s + a];
                    e.prev_length >= e.good_match && (i >>= 2), o > e.lookahead && (o = e.lookahead);
                    do {
                        if (u[(_$r = t) + a] === p && u[_$r + a - 1] === d && u[_$r] === u[s] && u[++_$r] === u[s + 1]) {
                            s += 2, _$r++;
                            do {}while (u[++s] === u[++_$r] && u[++s] === u[++_$r] && u[++s] === u[++_$r] && u[++s] === u[++_$r] && u[++s] === u[++_$r] && u[++s] === u[++_$r] && u[++s] === u[++_$r] && u[++s] === u[++_$r] && s < c);
                            if (n = S - (c - s), s = c - S, a < n) {
                                if (e.match_start = t, o <= (a = n)) break;
                                d = u[s + a - 1], p = u[s + a];
                            }
                        }
                    }while ((t = f[t & l]) > h && 0 != --i);
                    return a <= e.lookahead ? a : e.lookahead;
                }
                function j(e) {
                    var t, _$r, n, s, h, u, l, f, c, d, p = e.w_size;
                    do {
                        if (s = e.window_size - e.lookahead - e.strstart, e.strstart >= p + (p - z)) {
                            for(i.arraySet(e.window, e.window, p, p, 0), e.match_start -= p, e.strstart -= p, e.block_start -= p, t = _$r = e.hash_size; n = e.head[--t], e.head[t] = p <= n ? n - p : 0, --_$r;);
                            for(t = _$r = p; n = e.prev[--t], e.prev[t] = p <= n ? n - p : 0, --_$r;);
                            s += p;
                        }
                        if (0 === e.strm.avail_in) break;
                        if (u = e.strm, l = e.window, f = e.strstart + e.lookahead, d = void 0, (c = s) < (d = u.avail_in) && (d = c), _$r = 0 === d ? 0 : (u.avail_in -= d, i.arraySet(l, u.input, u.next_in, d, f), 1 === u.state.wrap ? u.adler = a(u.adler, l, d, f) : 2 === u.state.wrap && (u.adler = o(u.adler, l, d, f)), u.next_in += d, u.total_in += d, d), e.lookahead += _$r, e.lookahead + e.insert >= x) for(h = e.strstart - e.insert, e.ins_h = e.window[h], e.ins_h = (e.ins_h << e.hash_shift ^ e.window[h + 1]) & e.hash_mask; e.insert && (e.ins_h = (e.ins_h << e.hash_shift ^ e.window[h + x - 1]) & e.hash_mask, e.prev[h & e.w_mask] = e.head[e.ins_h], e.head[e.ins_h] = h, h++, e.insert--, !(e.lookahead + e.insert < x)););
                    }while (e.lookahead < z && 0 !== e.strm.avail_in);
                }
                function Z(e, t) {
                    for(var _$r, n;;){
                        if (e.lookahead < z) {
                            if (j(e), e.lookahead < z && t === u) return A;
                            if (0 === e.lookahead) break;
                        }
                        if (_$r = 0, e.lookahead >= x && (e.ins_h = (e.ins_h << e.hash_shift ^ e.window[e.strstart + x - 1]) & e.hash_mask, _$r = e.prev[e.strstart & e.w_mask] = e.head[e.ins_h], e.head[e.ins_h] = e.strstart), 0 !== _$r && e.strstart - _$r <= e.w_size - z && (e.match_length = L(e, _$r)), e.match_length >= x) if (n = s._tr_tally(e, e.strstart - e.match_start, e.match_length - x), e.lookahead -= e.match_length, e.match_length <= e.max_lazy_match && e.lookahead >= x) {
                            for(e.match_length--; e.strstart++, e.ins_h = (e.ins_h << e.hash_shift ^ e.window[e.strstart + x - 1]) & e.hash_mask, _$r = e.prev[e.strstart & e.w_mask] = e.head[e.ins_h], e.head[e.ins_h] = e.strstart, 0 != --e.match_length;);
                            e.strstart++;
                        } else e.strstart += e.match_length, e.match_length = 0, e.ins_h = e.window[e.strstart], e.ins_h = (e.ins_h << e.hash_shift ^ e.window[e.strstart + 1]) & e.hash_mask;
                        else n = s._tr_tally(e, 0, e.window[e.strstart]), e.lookahead--, e.strstart++;
                        if (n && (N(e, !1), 0 === e.strm.avail_out)) return A;
                    }
                    return e.insert = e.strstart < x - 1 ? e.strstart : x - 1, t === l ? (N(e, !0), 0 === e.strm.avail_out ? O : B) : e.last_lit && (N(e, !1), 0 === e.strm.avail_out) ? A : I;
                }
                function W(e, t) {
                    for(var _$r, n, i;;){
                        if (e.lookahead < z) {
                            if (j(e), e.lookahead < z && t === u) return A;
                            if (0 === e.lookahead) break;
                        }
                        if (_$r = 0, e.lookahead >= x && (e.ins_h = (e.ins_h << e.hash_shift ^ e.window[e.strstart + x - 1]) & e.hash_mask, _$r = e.prev[e.strstart & e.w_mask] = e.head[e.ins_h], e.head[e.ins_h] = e.strstart), e.prev_length = e.match_length, e.prev_match = e.match_start, e.match_length = x - 1, 0 !== _$r && e.prev_length < e.max_lazy_match && e.strstart - _$r <= e.w_size - z && (e.match_length = L(e, _$r), e.match_length <= 5 && (1 === e.strategy || e.match_length === x && 4096 < e.strstart - e.match_start) && (e.match_length = x - 1)), e.prev_length >= x && e.match_length <= e.prev_length) {
                            for(i = e.strstart + e.lookahead - x, n = s._tr_tally(e, e.strstart - 1 - e.prev_match, e.prev_length - x), e.lookahead -= e.prev_length - 1, e.prev_length -= 2; ++e.strstart <= i && (e.ins_h = (e.ins_h << e.hash_shift ^ e.window[e.strstart + x - 1]) & e.hash_mask, _$r = e.prev[e.strstart & e.w_mask] = e.head[e.ins_h], e.head[e.ins_h] = e.strstart), 0 != --e.prev_length;);
                            if (e.match_available = 0, e.match_length = x - 1, e.strstart++, n && (N(e, !1), 0 === e.strm.avail_out)) return A;
                        } else if (e.match_available) {
                            if ((n = s._tr_tally(e, 0, e.window[e.strstart - 1])) && N(e, !1), e.strstart++, e.lookahead--, 0 === e.strm.avail_out) return A;
                        } else e.match_available = 1, e.strstart++, e.lookahead--;
                    }
                    return e.match_available && (n = s._tr_tally(e, 0, e.window[e.strstart - 1]), e.match_available = 0), e.insert = e.strstart < x - 1 ? e.strstart : x - 1, t === l ? (N(e, !0), 0 === e.strm.avail_out ? O : B) : e.last_lit && (N(e, !1), 0 === e.strm.avail_out) ? A : I;
                }
                function M(e, t, r, n, i) {
                    this.good_length = e, this.max_lazy = t, this.nice_length = r, this.max_chain = n, this.func = i;
                }
                function H() {
                    this.strm = null, this.status = 0, this.pending_buf = null, this.pending_buf_size = 0, this.pending_out = 0, this.pending = 0, this.wrap = 0, this.gzhead = null, this.gzindex = 0, this.method = _, this.last_flush = -1, this.w_size = 0, this.w_bits = 0, this.w_mask = 0, this.window = null, this.window_size = 0, this.prev = null, this.head = null, this.ins_h = 0, this.hash_size = 0, this.hash_bits = 0, this.hash_mask = 0, this.hash_shift = 0, this.block_start = 0, this.match_length = 0, this.prev_match = 0, this.match_available = 0, this.strstart = 0, this.match_start = 0, this.lookahead = 0, this.prev_length = 0, this.max_chain_length = 0, this.max_lazy_match = 0, this.level = 0, this.strategy = 0, this.good_match = 0, this.nice_match = 0, this.dyn_ltree = new i.Buf16(2 * w), this.dyn_dtree = new i.Buf16(2 * (2 * v + 1)), this.bl_tree = new i.Buf16(2 * (2 * y + 1)), D(this.dyn_ltree), D(this.dyn_dtree), D(this.bl_tree), this.l_desc = null, this.d_desc = null, this.bl_desc = null, this.bl_count = new i.Buf16(k + 1), this.heap = new i.Buf16(2 * b + 1), D(this.heap), this.heap_len = 0, this.heap_max = 0, this.depth = new i.Buf16(2 * b + 1), D(this.depth), this.l_buf = 0, this.lit_bufsize = 0, this.last_lit = 0, this.d_buf = 0, this.opt_len = 0, this.static_len = 0, this.matches = 0, this.insert = 0, this.bi_buf = 0, this.bi_valid = 0;
                }
                function G(e) {
                    var t;
                    return e && e.state ? (e.total_in = e.total_out = 0, e.data_type = m, (t = e.state).pending = 0, t.pending_out = 0, t.wrap < 0 && (t.wrap = -t.wrap), t.status = t.wrap ? C : E, e.adler = 2 === t.wrap ? 0 : 1, t.last_flush = u, s._tr_init(t), f) : R(e, c);
                }
                function K(e) {
                    var t = G(e);
                    return t === f && function(e) {
                        e.window_size = 2 * e.w_size, D(e.head), e.max_lazy_match = n[e.level].max_lazy, e.good_match = n[e.level].good_length, e.nice_match = n[e.level].nice_length, e.max_chain_length = n[e.level].max_chain, e.strstart = 0, e.block_start = 0, e.lookahead = 0, e.insert = 0, e.match_length = e.prev_length = x - 1, e.match_available = 0, e.ins_h = 0;
                    }(e.state), t;
                }
                function Y(e, t, r, n, s, a) {
                    if (!e) return c;
                    var o = 1;
                    if (t === d && (t = 6), n < 0 ? (o = 0, n = -n) : 15 < n && (o = 2, n -= 16), s < 1 || g < s || r !== _ || n < 8 || 15 < n || t < 0 || 9 < t || a < 0 || p < a) return R(e, c);
                    8 === n && (n = 9);
                    var h = new H;
                    return (e.state = h).strm = e, h.wrap = o, h.gzhead = null, h.w_bits = n, h.w_size = 1 << h.w_bits, h.w_mask = h.w_size - 1, h.hash_bits = s + 7, h.hash_size = 1 << h.hash_bits, h.hash_mask = h.hash_size - 1, h.hash_shift = ~~((h.hash_bits + x - 1) / x), h.window = new i.Buf8(2 * h.w_size), h.head = new i.Buf16(h.hash_size), h.prev = new i.Buf16(h.w_size), h.lit_bufsize = 1 << s + 6, h.pending_buf_size = 4 * h.lit_bufsize, h.pending_buf = new i.Buf8(h.pending_buf_size), h.d_buf = 1 * h.lit_bufsize, h.l_buf = 3 * h.lit_bufsize, h.level = t, h.strategy = a, h.method = r, K(e);
                }
                n = [
                    new M(0, 0, 0, 0, function(e, t) {
                        var _$r = 65535;
                        for(_$r > e.pending_buf_size - 5 && (_$r = e.pending_buf_size - 5);;){
                            if (e.lookahead <= 1) {
                                if (j(e), 0 === e.lookahead && t === u) return A;
                                if (0 === e.lookahead) break;
                            }
                            e.strstart += e.lookahead, e.lookahead = 0;
                            var n = e.block_start + _$r;
                            if ((0 === e.strstart || e.strstart >= n) && (e.lookahead = e.strstart - n, e.strstart = n, N(e, !1), 0 === e.strm.avail_out)) return A;
                            if (e.strstart - e.block_start >= e.w_size - z && (N(e, !1), 0 === e.strm.avail_out)) return A;
                        }
                        return e.insert = 0, t === l ? (N(e, !0), 0 === e.strm.avail_out ? O : B) : (e.strstart > e.block_start && (N(e, !1), e.strm.avail_out), A);
                    }),
                    new M(4, 4, 8, 4, Z),
                    new M(4, 5, 16, 8, Z),
                    new M(4, 6, 32, 32, Z),
                    new M(4, 4, 16, 16, W),
                    new M(8, 16, 32, 32, W),
                    new M(8, 16, 128, 128, W),
                    new M(8, 32, 128, 256, W),
                    new M(32, 128, 258, 1024, W),
                    new M(32, 258, 258, 4096, W)
                ], r.deflateInit = function(e, t) {
                    return Y(e, t, _, 15, 8, 0);
                }, r.deflateInit2 = Y, r.deflateReset = K, r.deflateResetKeep = G, r.deflateSetHeader = function(e, t) {
                    return e && e.state ? 2 !== e.state.wrap ? c : (e.state.gzhead = t, f) : c;
                }, r.deflate = function(e, t) {
                    var _$r, i, a, h;
                    if (!e || !e.state || 5 < t || t < 0) return e ? R(e, c) : c;
                    if (i = e.state, !e.output || !e.input && 0 !== e.avail_in || 666 === i.status && t !== l) return R(e, 0 === e.avail_out ? -5 : c);
                    if (i.strm = e, _$r = i.last_flush, i.last_flush = t, i.status === C) if (2 === i.wrap) e.adler = 0, U(i, 31), U(i, 139), U(i, 8), i.gzhead ? (U(i, (i.gzhead.text ? 1 : 0) + (i.gzhead.hcrc ? 2 : 0) + (i.gzhead.extra ? 4 : 0) + (i.gzhead.name ? 8 : 0) + (i.gzhead.comment ? 16 : 0)), U(i, 255 & i.gzhead.time), U(i, i.gzhead.time >> 8 & 255), U(i, i.gzhead.time >> 16 & 255), U(i, i.gzhead.time >> 24 & 255), U(i, 9 === i.level ? 2 : 2 <= i.strategy || i.level < 2 ? 4 : 0), U(i, 255 & i.gzhead.os), i.gzhead.extra && i.gzhead.extra.length && (U(i, 255 & i.gzhead.extra.length), U(i, i.gzhead.extra.length >> 8 & 255)), i.gzhead.hcrc && (e.adler = o(e.adler, i.pending_buf, i.pending, 0)), i.gzindex = 0, i.status = 69) : (U(i, 0), U(i, 0), U(i, 0), U(i, 0), U(i, 0), U(i, 9 === i.level ? 2 : 2 <= i.strategy || i.level < 2 ? 4 : 0), U(i, 3), i.status = E);
                    else {
                        var d = _ + (i.w_bits - 8 << 4) << 8;
                        d |= (2 <= i.strategy || i.level < 2 ? 0 : i.level < 6 ? 1 : 6 === i.level ? 2 : 3) << 6, 0 !== i.strstart && (d |= 32), d += 31 - d % 31, i.status = E, P(i, d), 0 !== i.strstart && (P(i, e.adler >>> 16), P(i, 65535 & e.adler)), e.adler = 1;
                    }
                    if (69 === i.status) if (i.gzhead.extra) {
                        for(a = i.pending; i.gzindex < (65535 & i.gzhead.extra.length) && (i.pending !== i.pending_buf_size || (i.gzhead.hcrc && i.pending > a && (e.adler = o(e.adler, i.pending_buf, i.pending - a, a)), F(e), a = i.pending, i.pending !== i.pending_buf_size));)U(i, 255 & i.gzhead.extra[i.gzindex]), i.gzindex++;
                        i.gzhead.hcrc && i.pending > a && (e.adler = o(e.adler, i.pending_buf, i.pending - a, a)), i.gzindex === i.gzhead.extra.length && (i.gzindex = 0, i.status = 73);
                    } else i.status = 73;
                    if (73 === i.status) if (i.gzhead.name) {
                        a = i.pending;
                        do {
                            if (i.pending === i.pending_buf_size && (i.gzhead.hcrc && i.pending > a && (e.adler = o(e.adler, i.pending_buf, i.pending - a, a)), F(e), a = i.pending, i.pending === i.pending_buf_size)) {
                                h = 1;
                                break;
                            }
                            h = i.gzindex < i.gzhead.name.length ? 255 & i.gzhead.name.charCodeAt(i.gzindex++) : 0, U(i, h);
                        }while (0 !== h);
                        i.gzhead.hcrc && i.pending > a && (e.adler = o(e.adler, i.pending_buf, i.pending - a, a)), 0 === h && (i.gzindex = 0, i.status = 91);
                    } else i.status = 91;
                    if (91 === i.status) if (i.gzhead.comment) {
                        a = i.pending;
                        do {
                            if (i.pending === i.pending_buf_size && (i.gzhead.hcrc && i.pending > a && (e.adler = o(e.adler, i.pending_buf, i.pending - a, a)), F(e), a = i.pending, i.pending === i.pending_buf_size)) {
                                h = 1;
                                break;
                            }
                            h = i.gzindex < i.gzhead.comment.length ? 255 & i.gzhead.comment.charCodeAt(i.gzindex++) : 0, U(i, h);
                        }while (0 !== h);
                        i.gzhead.hcrc && i.pending > a && (e.adler = o(e.adler, i.pending_buf, i.pending - a, a)), 0 === h && (i.status = 103);
                    } else i.status = 103;
                    if (103 === i.status && (i.gzhead.hcrc ? (i.pending + 2 > i.pending_buf_size && F(e), i.pending + 2 <= i.pending_buf_size && (U(i, 255 & e.adler), U(i, e.adler >> 8 & 255), e.adler = 0, i.status = E)) : i.status = E), 0 !== i.pending) {
                        if (F(e), 0 === e.avail_out) return i.last_flush = -1, f;
                    } else if (0 === e.avail_in && T(t) <= T(_$r) && t !== l) return R(e, -5);
                    if (666 === i.status && 0 !== e.avail_in) return R(e, -5);
                    if (0 !== e.avail_in || 0 !== i.lookahead || t !== u && 666 !== i.status) {
                        var p = 2 === i.strategy ? function(e, t) {
                            for(var _$r;;){
                                if (0 === e.lookahead && (j(e), 0 === e.lookahead)) {
                                    if (t === u) return A;
                                    break;
                                }
                                if (e.match_length = 0, _$r = s._tr_tally(e, 0, e.window[e.strstart]), e.lookahead--, e.strstart++, _$r && (N(e, !1), 0 === e.strm.avail_out)) return A;
                            }
                            return e.insert = 0, t === l ? (N(e, !0), 0 === e.strm.avail_out ? O : B) : e.last_lit && (N(e, !1), 0 === e.strm.avail_out) ? A : I;
                        }(i, t) : 3 === i.strategy ? function(e, t) {
                            for(var _$r, n, i, a, o = e.window;;){
                                if (e.lookahead <= S) {
                                    if (j(e), e.lookahead <= S && t === u) return A;
                                    if (0 === e.lookahead) break;
                                }
                                if (e.match_length = 0, e.lookahead >= x && 0 < e.strstart && (n = o[i = e.strstart - 1]) === o[++i] && n === o[++i] && n === o[++i]) {
                                    a = e.strstart + S;
                                    do {}while (n === o[++i] && n === o[++i] && n === o[++i] && n === o[++i] && n === o[++i] && n === o[++i] && n === o[++i] && n === o[++i] && i < a);
                                    e.match_length = S - (a - i), e.match_length > e.lookahead && (e.match_length = e.lookahead);
                                }
                                if (e.match_length >= x ? (_$r = s._tr_tally(e, 1, e.match_length - x), e.lookahead -= e.match_length, e.strstart += e.match_length, e.match_length = 0) : (_$r = s._tr_tally(e, 0, e.window[e.strstart]), e.lookahead--, e.strstart++), _$r && (N(e, !1), 0 === e.strm.avail_out)) return A;
                            }
                            return e.insert = 0, t === l ? (N(e, !0), 0 === e.strm.avail_out ? O : B) : e.last_lit && (N(e, !1), 0 === e.strm.avail_out) ? A : I;
                        }(i, t) : n[i.level].func(i, t);
                        if (p !== O && p !== B || (i.status = 666), p === A || p === O) return 0 === e.avail_out && (i.last_flush = -1), f;
                        if (p === I && (1 === t ? s._tr_align(i) : 5 !== t && (s._tr_stored_block(i, 0, 0, !1), 3 === t && (D(i.head), 0 === i.lookahead && (i.strstart = 0, i.block_start = 0, i.insert = 0))), F(e), 0 === e.avail_out)) return i.last_flush = -1, f;
                    }
                    return t !== l ? f : i.wrap <= 0 ? 1 : (2 === i.wrap ? (U(i, 255 & e.adler), U(i, e.adler >> 8 & 255), U(i, e.adler >> 16 & 255), U(i, e.adler >> 24 & 255), U(i, 255 & e.total_in), U(i, e.total_in >> 8 & 255), U(i, e.total_in >> 16 & 255), U(i, e.total_in >> 24 & 255)) : (P(i, e.adler >>> 16), P(i, 65535 & e.adler)), F(e), 0 < i.wrap && (i.wrap = -i.wrap), 0 !== i.pending ? f : 1);
                }, r.deflateEnd = function(e) {
                    var t;
                    return e && e.state ? (t = e.state.status) !== C && 69 !== t && 73 !== t && 91 !== t && 103 !== t && t !== E && 666 !== t ? R(e, c) : (e.state = null, t === E ? R(e, -3) : f) : c;
                }, r.deflateSetDictionary = function(e, t) {
                    var _$r, n, s, o, h, u, l, d, p = t.length;
                    if (!e || !e.state) return c;
                    if (2 === (o = (_$r = e.state).wrap) || 1 === o && _$r.status !== C || _$r.lookahead) return c;
                    for(1 === o && (e.adler = a(e.adler, t, p, 0)), _$r.wrap = 0, p >= _$r.w_size && (0 === o && (D(_$r.head), _$r.strstart = 0, _$r.block_start = 0, _$r.insert = 0), d = new i.Buf8(_$r.w_size), i.arraySet(d, t, p - _$r.w_size, _$r.w_size, 0), t = d, p = _$r.w_size), h = e.avail_in, u = e.next_in, l = e.input, e.avail_in = p, e.next_in = 0, e.input = t, j(_$r); _$r.lookahead >= x;){
                        for(n = _$r.strstart, s = _$r.lookahead - (x - 1); _$r.ins_h = (_$r.ins_h << _$r.hash_shift ^ _$r.window[n + x - 1]) & _$r.hash_mask, _$r.prev[n & _$r.w_mask] = _$r.head[_$r.ins_h], _$r.head[_$r.ins_h] = n, n++, --s;);
                        _$r.strstart = n, _$r.lookahead = x - 1, j(_$r);
                    }
                    return _$r.strstart += _$r.lookahead, _$r.block_start = _$r.strstart, _$r.insert = _$r.lookahead, _$r.lookahead = 0, _$r.match_length = _$r.prev_length = x - 1, _$r.match_available = 0, e.next_in = u, e.input = l, e.avail_in = h, _$r.wrap = o, f;
                }, r.deflateInfo = "pako deflate (from Nodeca project)";
            },
            {
                "../utils/common": 41,
                "./adler32": 43,
                "./crc32": 45,
                "./messages": 51,
                "./trees": 52
            }
        ],
        47: [
            function(e, t) {
                "use strict";
                t.exports = function() {
                    this.text = 0, this.time = 0, this.xflags = 0, this.os = 0, this.extra = null, this.extra_len = 0, this.name = "", this.comment = "", this.hcrc = 0, this.done = !1;
                };
            },
            {}
        ],
        48: [
            function(e, t) {
                "use strict";
                t.exports = function(e, t) {
                    var r, n, i, s, a, o, h, u, l, f, c, d, p, m, _, g, b, v, y, w, k, x, S, z, C;
                    r = e.state, n = e.next_in, z = e.input, i = n + (e.avail_in - 5), s = e.next_out, C = e.output, a = s - (t - e.avail_out), o = s + (e.avail_out - 257), h = r.dmax, u = r.wsize, l = r.whave, f = r.wnext, c = r.window, d = r.hold, p = r.bits, m = r.lencode, _ = r.distcode, g = (1 << r.lenbits) - 1, b = (1 << r.distbits) - 1;
                    e: do {
                        p < 15 && (d += z[n++] << p, p += 8, d += z[n++] << p, p += 8), v = m[d & g];
                        t: for(;;){
                            if (d >>>= y = v >>> 24, p -= y, 0 == (y = v >>> 16 & 255)) C[s++] = 65535 & v;
                            else {
                                if (!(16 & y)) {
                                    if (0 == (64 & y)) {
                                        v = m[(65535 & v) + (d & (1 << y) - 1)];
                                        continue t;
                                    }
                                    if (32 & y) {
                                        r.mode = 12;
                                        break e;
                                    }
                                    e.msg = "invalid literal/length code", r.mode = 30;
                                    break e;
                                }
                                w = 65535 & v, (y &= 15) && (p < y && (d += z[n++] << p, p += 8), w += d & (1 << y) - 1, d >>>= y, p -= y), p < 15 && (d += z[n++] << p, p += 8, d += z[n++] << p, p += 8), v = _[d & b];
                                r: for(;;){
                                    if (d >>>= y = v >>> 24, p -= y, !(16 & (y = v >>> 16 & 255))) {
                                        if (0 == (64 & y)) {
                                            v = _[(65535 & v) + (d & (1 << y) - 1)];
                                            continue r;
                                        }
                                        e.msg = "invalid distance code", r.mode = 30;
                                        break e;
                                    }
                                    if (k = 65535 & v, p < (y &= 15) && (d += z[n++] << p, (p += 8) < y && (d += z[n++] << p, p += 8)), h < (k += d & (1 << y) - 1)) {
                                        e.msg = "invalid distance too far back", r.mode = 30;
                                        break e;
                                    }
                                    if (d >>>= y, p -= y, (y = s - a) < k) {
                                        if (l < (y = k - y) && r.sane) {
                                            e.msg = "invalid distance too far back", r.mode = 30;
                                            break e;
                                        }
                                        if (S = c, (x = 0) === f) {
                                            if (x += u - y, y < w) {
                                                for(w -= y; C[s++] = c[x++], --y;);
                                                x = s - k, S = C;
                                            }
                                        } else if (f < y) {
                                            if (x += u + f - y, (y -= f) < w) {
                                                for(w -= y; C[s++] = c[x++], --y;);
                                                if (x = 0, f < w) {
                                                    for(w -= y = f; C[s++] = c[x++], --y;);
                                                    x = s - k, S = C;
                                                }
                                            }
                                        } else if (x += f - y, y < w) {
                                            for(w -= y; C[s++] = c[x++], --y;);
                                            x = s - k, S = C;
                                        }
                                        for(; 2 < w;)C[s++] = S[x++], C[s++] = S[x++], C[s++] = S[x++], w -= 3;
                                        w && (C[s++] = S[x++], 1 < w && (C[s++] = S[x++]));
                                    } else {
                                        for(x = s - k; C[s++] = C[x++], C[s++] = C[x++], C[s++] = C[x++], 2 < (w -= 3););
                                        w && (C[s++] = C[x++], 1 < w && (C[s++] = C[x++]));
                                    }
                                    break;
                                }
                            }
                            break;
                        }
                    }while (n < i && s < o);
                    n -= w = p >> 3, d &= (1 << (p -= w << 3)) - 1, e.next_in = n, e.next_out = s, e.avail_in = n < i ? i - n + 5 : 5 - (n - i), e.avail_out = s < o ? o - s + 257 : 257 - (s - o), r.hold = d, r.bits = p;
                };
            },
            {}
        ],
        49: [
            function(e, t, r) {
                "use strict";
                var n = e("../utils/common"), i = e("./adler32"), s = e("./crc32"), a = e("./inffast"), o = e("./inftrees"), h = 1, u = 2, l = 0, f = -2, c = 1, d = 852, p = 592;
                function m(e) {
                    return (e >>> 24 & 255) + (e >>> 8 & 65280) + ((65280 & e) << 8) + ((255 & e) << 24);
                }
                function _() {
                    this.mode = 0, this.last = !1, this.wrap = 0, this.havedict = !1, this.flags = 0, this.dmax = 0, this.check = 0, this.total = 0, this.head = null, this.wbits = 0, this.wsize = 0, this.whave = 0, this.wnext = 0, this.window = null, this.hold = 0, this.bits = 0, this.length = 0, this.offset = 0, this.extra = 0, this.lencode = null, this.distcode = null, this.lenbits = 0, this.distbits = 0, this.ncode = 0, this.nlen = 0, this.ndist = 0, this.have = 0, this.next = null, this.lens = new n.Buf16(320), this.work = new n.Buf16(288), this.lendyn = null, this.distdyn = null, this.sane = 0, this.back = 0, this.was = 0;
                }
                function g(e) {
                    var t;
                    return e && e.state ? (t = e.state, e.total_in = e.total_out = t.total = 0, e.msg = "", t.wrap && (e.adler = 1 & t.wrap), t.mode = c, t.last = 0, t.havedict = 0, t.dmax = 32768, t.head = null, t.hold = 0, t.bits = 0, t.lencode = t.lendyn = new n.Buf32(d), t.distcode = t.distdyn = new n.Buf32(p), t.sane = 1, t.back = -1, l) : f;
                }
                function b(e) {
                    var t;
                    return e && e.state ? ((t = e.state).wsize = 0, t.whave = 0, t.wnext = 0, g(e)) : f;
                }
                function v(e, t) {
                    var _$r, n;
                    return e && e.state ? (n = e.state, t < 0 ? (_$r = 0, t = -t) : (_$r = 1 + (t >> 4), t < 48 && (t &= 15)), t && (t < 8 || 15 < t) ? f : (null !== n.window && n.wbits !== t && (n.window = null), n.wrap = _$r, n.wbits = t, b(e))) : f;
                }
                function y(e, t) {
                    var _$r, n;
                    return e ? (n = new _, (e.state = n).window = null, (_$r = v(e, t)) !== l && (e.state = null), _$r) : f;
                }
                var w, k, x = !0;
                function S(e) {
                    if (x) {
                        var t;
                        for(w = new n.Buf32(512), k = new n.Buf32(32), t = 0; t < 144;)e.lens[t++] = 8;
                        for(; t < 256;)e.lens[t++] = 9;
                        for(; t < 280;)e.lens[t++] = 7;
                        for(; t < 288;)e.lens[t++] = 8;
                        for(o(h, e.lens, 0, 288, w, 0, e.work, {
                            bits: 9
                        }), t = 0; t < 32;)e.lens[t++] = 5;
                        o(u, e.lens, 0, 32, k, 0, e.work, {
                            bits: 5
                        }), x = !1;
                    }
                    e.lencode = w, e.lenbits = 9, e.distcode = k, e.distbits = 5;
                }
                function z(e, t, r, i) {
                    var s, a = e.state;
                    return null === a.window && (a.wsize = 1 << a.wbits, a.wnext = 0, a.whave = 0, a.window = new n.Buf8(a.wsize)), i >= a.wsize ? (n.arraySet(a.window, t, r - a.wsize, a.wsize, 0), a.wnext = 0, a.whave = a.wsize) : (i < (s = a.wsize - a.wnext) && (s = i), n.arraySet(a.window, t, r - i, s, a.wnext), (i -= s) ? (n.arraySet(a.window, t, r - i, i, 0), a.wnext = i, a.whave = a.wsize) : (a.wnext += s, a.wnext === a.wsize && (a.wnext = 0), a.whave < a.wsize && (a.whave += s))), 0;
                }
                r.inflateReset = b, r.inflateReset2 = v, r.inflateResetKeep = g, r.inflateInit = function(e) {
                    return y(e, 15);
                }, r.inflateInit2 = y, r.inflate = function(e, t) {
                    var _$r, d, p, _, _$g, _$b, _$v, _$y, w, k, x, C, E, A, I, O, B, R, T, D, F, N, U, P, L = 0, j = new n.Buf8(4), Z = [
                        16,
                        17,
                        18,
                        0,
                        8,
                        7,
                        9,
                        6,
                        10,
                        5,
                        11,
                        4,
                        12,
                        3,
                        13,
                        2,
                        14,
                        1,
                        15
                    ];
                    if (!e || !e.state || !e.output || !e.input && 0 !== e.avail_in) return f;
                    12 === (_$r = e.state).mode && (_$r.mode = 13), _$g = e.next_out, p = e.output, _$v = e.avail_out, _ = e.next_in, d = e.input, _$b = e.avail_in, _$y = _$r.hold, w = _$r.bits, k = _$b, x = _$v, N = l;
                    e: for(;;)switch(_$r.mode){
                        case c:
                            if (0 === _$r.wrap) {
                                _$r.mode = 13;
                                break;
                            }
                            for(; w < 16;){
                                if (0 === _$b) break e;
                                _$b--, _$y += d[_++] << w, w += 8;
                            }
                            if (2 & _$r.wrap && 35615 === _$y) {
                                j[_$r.check = 0] = 255 & _$y, j[1] = _$y >>> 8 & 255, _$r.check = s(_$r.check, j, 2, 0), w = _$y = 0, _$r.mode = 2;
                                break;
                            }
                            if (_$r.flags = 0, _$r.head && (_$r.head.done = !1), !(1 & _$r.wrap) || (((255 & _$y) << 8) + (_$y >> 8)) % 31) {
                                e.msg = "incorrect header check", _$r.mode = 30;
                                break;
                            }
                            if (8 != (15 & _$y)) {
                                e.msg = "unknown compression method", _$r.mode = 30;
                                break;
                            }
                            if (w -= 4, F = 8 + (15 & (_$y >>>= 4)), 0 === _$r.wbits) _$r.wbits = F;
                            else if (F > _$r.wbits) {
                                e.msg = "invalid window size", _$r.mode = 30;
                                break;
                            }
                            _$r.dmax = 1 << F, e.adler = _$r.check = 1, _$r.mode = 512 & _$y ? 10 : 12, w = _$y = 0;
                            break;
                        case 2:
                            for(; w < 16;){
                                if (0 === _$b) break e;
                                _$b--, _$y += d[_++] << w, w += 8;
                            }
                            if (_$r.flags = _$y, 8 != (255 & _$r.flags)) {
                                e.msg = "unknown compression method", _$r.mode = 30;
                                break;
                            }
                            if (57344 & _$r.flags) {
                                e.msg = "unknown header flags set", _$r.mode = 30;
                                break;
                            }
                            _$r.head && (_$r.head.text = _$y >> 8 & 1), 512 & _$r.flags && (j[0] = 255 & _$y, j[1] = _$y >>> 8 & 255, _$r.check = s(_$r.check, j, 2, 0)), w = _$y = 0, _$r.mode = 3;
                        case 3:
                            for(; w < 32;){
                                if (0 === _$b) break e;
                                _$b--, _$y += d[_++] << w, w += 8;
                            }
                            _$r.head && (_$r.head.time = _$y), 512 & _$r.flags && (j[0] = 255 & _$y, j[1] = _$y >>> 8 & 255, j[2] = _$y >>> 16 & 255, j[3] = _$y >>> 24 & 255, _$r.check = s(_$r.check, j, 4, 0)), w = _$y = 0, _$r.mode = 4;
                        case 4:
                            for(; w < 16;){
                                if (0 === _$b) break e;
                                _$b--, _$y += d[_++] << w, w += 8;
                            }
                            _$r.head && (_$r.head.xflags = 255 & _$y, _$r.head.os = _$y >> 8), 512 & _$r.flags && (j[0] = 255 & _$y, j[1] = _$y >>> 8 & 255, _$r.check = s(_$r.check, j, 2, 0)), w = _$y = 0, _$r.mode = 5;
                        case 5:
                            if (1024 & _$r.flags) {
                                for(; w < 16;){
                                    if (0 === _$b) break e;
                                    _$b--, _$y += d[_++] << w, w += 8;
                                }
                                _$r.length = _$y, _$r.head && (_$r.head.extra_len = _$y), 512 & _$r.flags && (j[0] = 255 & _$y, j[1] = _$y >>> 8 & 255, _$r.check = s(_$r.check, j, 2, 0)), w = _$y = 0;
                            } else _$r.head && (_$r.head.extra = null);
                            _$r.mode = 6;
                        case 6:
                            if (1024 & _$r.flags && (_$b < (C = _$r.length) && (C = _$b), C && (_$r.head && (F = _$r.head.extra_len - _$r.length, _$r.head.extra || (_$r.head.extra = new Array(_$r.head.extra_len)), n.arraySet(_$r.head.extra, d, _, C, F)), 512 & _$r.flags && (_$r.check = s(_$r.check, d, C, _)), _$b -= C, _ += C, _$r.length -= C), _$r.length)) break e;
                            _$r.length = 0, _$r.mode = 7;
                        case 7:
                            if (2048 & _$r.flags) {
                                if (0 === _$b) break e;
                                for(C = 0; F = d[_ + C++], _$r.head && F && _$r.length < 65536 && (_$r.head.name += String.fromCharCode(F)), F && C < _$b;);
                                if (512 & _$r.flags && (_$r.check = s(_$r.check, d, C, _)), _$b -= C, _ += C, F) break e;
                            } else _$r.head && (_$r.head.name = null);
                            _$r.length = 0, _$r.mode = 8;
                        case 8:
                            if (4096 & _$r.flags) {
                                if (0 === _$b) break e;
                                for(C = 0; F = d[_ + C++], _$r.head && F && _$r.length < 65536 && (_$r.head.comment += String.fromCharCode(F)), F && C < _$b;);
                                if (512 & _$r.flags && (_$r.check = s(_$r.check, d, C, _)), _$b -= C, _ += C, F) break e;
                            } else _$r.head && (_$r.head.comment = null);
                            _$r.mode = 9;
                        case 9:
                            if (512 & _$r.flags) {
                                for(; w < 16;){
                                    if (0 === _$b) break e;
                                    _$b--, _$y += d[_++] << w, w += 8;
                                }
                                if (_$y !== (65535 & _$r.check)) {
                                    e.msg = "header crc mismatch", _$r.mode = 30;
                                    break;
                                }
                                w = _$y = 0;
                            }
                            _$r.head && (_$r.head.hcrc = _$r.flags >> 9 & 1, _$r.head.done = !0), e.adler = _$r.check = 0, _$r.mode = 12;
                            break;
                        case 10:
                            for(; w < 32;){
                                if (0 === _$b) break e;
                                _$b--, _$y += d[_++] << w, w += 8;
                            }
                            e.adler = _$r.check = m(_$y), w = _$y = 0, _$r.mode = 11;
                        case 11:
                            if (0 === _$r.havedict) return e.next_out = _$g, e.avail_out = _$v, e.next_in = _, e.avail_in = _$b, _$r.hold = _$y, _$r.bits = w, 2;
                            e.adler = _$r.check = 1, _$r.mode = 12;
                        case 12:
                            if (5 === t || 6 === t) break e;
                        case 13:
                            if (_$r.last) {
                                _$y >>>= 7 & w, w -= 7 & w, _$r.mode = 27;
                                break;
                            }
                            for(; w < 3;){
                                if (0 === _$b) break e;
                                _$b--, _$y += d[_++] << w, w += 8;
                            }
                            switch(_$r.last = 1 & _$y, w -= 1, 3 & (_$y >>>= 1)){
                                case 0:
                                    _$r.mode = 14;
                                    break;
                                case 1:
                                    if (S(_$r), _$r.mode = 20, 6 !== t) break;
                                    _$y >>>= 2, w -= 2;
                                    break e;
                                case 2:
                                    _$r.mode = 17;
                                    break;
                                case 3:
                                    e.msg = "invalid block type", _$r.mode = 30;
                            }
                            _$y >>>= 2, w -= 2;
                            break;
                        case 14:
                            for(_$y >>>= 7 & w, w -= 7 & w; w < 32;){
                                if (0 === _$b) break e;
                                _$b--, _$y += d[_++] << w, w += 8;
                            }
                            if ((65535 & _$y) != (_$y >>> 16 ^ 65535)) {
                                e.msg = "invalid stored block lengths", _$r.mode = 30;
                                break;
                            }
                            if (_$r.length = 65535 & _$y, w = _$y = 0, _$r.mode = 15, 6 === t) break e;
                        case 15:
                            _$r.mode = 16;
                        case 16:
                            if (C = _$r.length) {
                                if (_$b < C && (C = _$b), _$v < C && (C = _$v), 0 === C) break e;
                                n.arraySet(p, d, _, C, _$g), _$b -= C, _ += C, _$v -= C, _$g += C, _$r.length -= C;
                                break;
                            }
                            _$r.mode = 12;
                            break;
                        case 17:
                            for(; w < 14;){
                                if (0 === _$b) break e;
                                _$b--, _$y += d[_++] << w, w += 8;
                            }
                            if (_$r.nlen = 257 + (31 & _$y), _$y >>>= 5, w -= 5, _$r.ndist = 1 + (31 & _$y), _$y >>>= 5, w -= 5, _$r.ncode = 4 + (15 & _$y), _$y >>>= 4, w -= 4, 286 < _$r.nlen || 30 < _$r.ndist) {
                                e.msg = "too many length or distance symbols", _$r.mode = 30;
                                break;
                            }
                            _$r.have = 0, _$r.mode = 18;
                        case 18:
                            for(; _$r.have < _$r.ncode;){
                                for(; w < 3;){
                                    if (0 === _$b) break e;
                                    _$b--, _$y += d[_++] << w, w += 8;
                                }
                                _$r.lens[Z[_$r.have++]] = 7 & _$y, _$y >>>= 3, w -= 3;
                            }
                            for(; _$r.have < 19;)_$r.lens[Z[_$r.have++]] = 0;
                            if (_$r.lencode = _$r.lendyn, _$r.lenbits = 7, U = {
                                bits: _$r.lenbits
                            }, N = o(0, _$r.lens, 0, 19, _$r.lencode, 0, _$r.work, U), _$r.lenbits = U.bits, N) {
                                e.msg = "invalid code lengths set", _$r.mode = 30;
                                break;
                            }
                            _$r.have = 0, _$r.mode = 19;
                        case 19:
                            for(; _$r.have < _$r.nlen + _$r.ndist;){
                                for(; O = (L = _$r.lencode[_$y & (1 << _$r.lenbits) - 1]) >>> 16 & 255, B = 65535 & L, !((I = L >>> 24) <= w);){
                                    if (0 === _$b) break e;
                                    _$b--, _$y += d[_++] << w, w += 8;
                                }
                                if (B < 16) _$y >>>= I, w -= I, _$r.lens[_$r.have++] = B;
                                else {
                                    if (16 === B) {
                                        for(P = I + 2; w < P;){
                                            if (0 === _$b) break e;
                                            _$b--, _$y += d[_++] << w, w += 8;
                                        }
                                        if (_$y >>>= I, w -= I, 0 === _$r.have) {
                                            e.msg = "invalid bit length repeat", _$r.mode = 30;
                                            break;
                                        }
                                        F = _$r.lens[_$r.have - 1], C = 3 + (3 & _$y), _$y >>>= 2, w -= 2;
                                    } else if (17 === B) {
                                        for(P = I + 3; w < P;){
                                            if (0 === _$b) break e;
                                            _$b--, _$y += d[_++] << w, w += 8;
                                        }
                                        w -= I, F = 0, C = 3 + (7 & (_$y >>>= I)), _$y >>>= 3, w -= 3;
                                    } else {
                                        for(P = I + 7; w < P;){
                                            if (0 === _$b) break e;
                                            _$b--, _$y += d[_++] << w, w += 8;
                                        }
                                        w -= I, F = 0, C = 11 + (127 & (_$y >>>= I)), _$y >>>= 7, w -= 7;
                                    }
                                    if (_$r.have + C > _$r.nlen + _$r.ndist) {
                                        e.msg = "invalid bit length repeat", _$r.mode = 30;
                                        break;
                                    }
                                    for(; C--;)_$r.lens[_$r.have++] = F;
                                }
                            }
                            if (30 === _$r.mode) break;
                            if (0 === _$r.lens[256]) {
                                e.msg = "invalid code -- missing end-of-block", _$r.mode = 30;
                                break;
                            }
                            if (_$r.lenbits = 9, U = {
                                bits: _$r.lenbits
                            }, N = o(h, _$r.lens, 0, _$r.nlen, _$r.lencode, 0, _$r.work, U), _$r.lenbits = U.bits, N) {
                                e.msg = "invalid literal/lengths set", _$r.mode = 30;
                                break;
                            }
                            if (_$r.distbits = 6, _$r.distcode = _$r.distdyn, U = {
                                bits: _$r.distbits
                            }, N = o(u, _$r.lens, _$r.nlen, _$r.ndist, _$r.distcode, 0, _$r.work, U), _$r.distbits = U.bits, N) {
                                e.msg = "invalid distances set", _$r.mode = 30;
                                break;
                            }
                            if (_$r.mode = 20, 6 === t) break e;
                        case 20:
                            _$r.mode = 21;
                        case 21:
                            if (6 <= _$b && 258 <= _$v) {
                                e.next_out = _$g, e.avail_out = _$v, e.next_in = _, e.avail_in = _$b, _$r.hold = _$y, _$r.bits = w, a(e, x), _$g = e.next_out, p = e.output, _$v = e.avail_out, _ = e.next_in, d = e.input, _$b = e.avail_in, _$y = _$r.hold, w = _$r.bits, 12 === _$r.mode && (_$r.back = -1);
                                break;
                            }
                            for(_$r.back = 0; O = (L = _$r.lencode[_$y & (1 << _$r.lenbits) - 1]) >>> 16 & 255, B = 65535 & L, !((I = L >>> 24) <= w);){
                                if (0 === _$b) break e;
                                _$b--, _$y += d[_++] << w, w += 8;
                            }
                            if (O && 0 == (240 & O)) {
                                for(R = I, T = O, D = B; O = (L = _$r.lencode[D + ((_$y & (1 << R + T) - 1) >> R)]) >>> 16 & 255, B = 65535 & L, !(R + (I = L >>> 24) <= w);){
                                    if (0 === _$b) break e;
                                    _$b--, _$y += d[_++] << w, w += 8;
                                }
                                _$y >>>= R, w -= R, _$r.back += R;
                            }
                            if (_$y >>>= I, w -= I, _$r.back += I, _$r.length = B, 0 === O) {
                                _$r.mode = 26;
                                break;
                            }
                            if (32 & O) {
                                _$r.back = -1, _$r.mode = 12;
                                break;
                            }
                            if (64 & O) {
                                e.msg = "invalid literal/length code", _$r.mode = 30;
                                break;
                            }
                            _$r.extra = 15 & O, _$r.mode = 22;
                        case 22:
                            if (_$r.extra) {
                                for(P = _$r.extra; w < P;){
                                    if (0 === _$b) break e;
                                    _$b--, _$y += d[_++] << w, w += 8;
                                }
                                _$r.length += _$y & (1 << _$r.extra) - 1, _$y >>>= _$r.extra, w -= _$r.extra, _$r.back += _$r.extra;
                            }
                            _$r.was = _$r.length, _$r.mode = 23;
                        case 23:
                            for(; O = (L = _$r.distcode[_$y & (1 << _$r.distbits) - 1]) >>> 16 & 255, B = 65535 & L, !((I = L >>> 24) <= w);){
                                if (0 === _$b) break e;
                                _$b--, _$y += d[_++] << w, w += 8;
                            }
                            if (0 == (240 & O)) {
                                for(R = I, T = O, D = B; O = (L = _$r.distcode[D + ((_$y & (1 << R + T) - 1) >> R)]) >>> 16 & 255, B = 65535 & L, !(R + (I = L >>> 24) <= w);){
                                    if (0 === _$b) break e;
                                    _$b--, _$y += d[_++] << w, w += 8;
                                }
                                _$y >>>= R, w -= R, _$r.back += R;
                            }
                            if (_$y >>>= I, w -= I, _$r.back += I, 64 & O) {
                                e.msg = "invalid distance code", _$r.mode = 30;
                                break;
                            }
                            _$r.offset = B, _$r.extra = 15 & O, _$r.mode = 24;
                        case 24:
                            if (_$r.extra) {
                                for(P = _$r.extra; w < P;){
                                    if (0 === _$b) break e;
                                    _$b--, _$y += d[_++] << w, w += 8;
                                }
                                _$r.offset += _$y & (1 << _$r.extra) - 1, _$y >>>= _$r.extra, w -= _$r.extra, _$r.back += _$r.extra;
                            }
                            if (_$r.offset > _$r.dmax) {
                                e.msg = "invalid distance too far back", _$r.mode = 30;
                                break;
                            }
                            _$r.mode = 25;
                        case 25:
                            if (0 === _$v) break e;
                            if (C = x - _$v, _$r.offset > C) {
                                if ((C = _$r.offset - C) > _$r.whave && _$r.sane) {
                                    e.msg = "invalid distance too far back", _$r.mode = 30;
                                    break;
                                }
                                E = C > _$r.wnext ? (C -= _$r.wnext, _$r.wsize - C) : _$r.wnext - C, C > _$r.length && (C = _$r.length), A = _$r.window;
                            } else A = p, E = _$g - _$r.offset, C = _$r.length;
                            for(_$v < C && (C = _$v), _$v -= C, _$r.length -= C; p[_$g++] = A[E++], --C;);
                            0 === _$r.length && (_$r.mode = 21);
                            break;
                        case 26:
                            if (0 === _$v) break e;
                            p[_$g++] = _$r.length, _$v--, _$r.mode = 21;
                            break;
                        case 27:
                            if (_$r.wrap) {
                                for(; w < 32;){
                                    if (0 === _$b) break e;
                                    _$b--, _$y |= d[_++] << w, w += 8;
                                }
                                if (x -= _$v, e.total_out += x, _$r.total += x, x && (e.adler = _$r.check = _$r.flags ? s(_$r.check, p, x, _$g - x) : i(_$r.check, p, x, _$g - x)), x = _$v, (_$r.flags ? _$y : m(_$y)) !== _$r.check) {
                                    e.msg = "incorrect data check", _$r.mode = 30;
                                    break;
                                }
                                w = _$y = 0;
                            }
                            _$r.mode = 28;
                        case 28:
                            if (_$r.wrap && _$r.flags) {
                                for(; w < 32;){
                                    if (0 === _$b) break e;
                                    _$b--, _$y += d[_++] << w, w += 8;
                                }
                                if (_$y !== (4294967295 & _$r.total)) {
                                    e.msg = "incorrect length check", _$r.mode = 30;
                                    break;
                                }
                                w = _$y = 0;
                            }
                            _$r.mode = 29;
                        case 29:
                            N = 1;
                            break e;
                        case 30:
                            N = -3;
                            break e;
                        case 31:
                            return -4;
                        case 32:
                        default:
                            return f;
                    }
                    return e.next_out = _$g, e.avail_out = _$v, e.next_in = _, e.avail_in = _$b, _$r.hold = _$y, _$r.bits = w, (_$r.wsize || x !== e.avail_out && _$r.mode < 30 && (_$r.mode < 27 || 4 !== t)) && z(e, e.output, e.next_out, x - e.avail_out) ? (_$r.mode = 31, -4) : (k -= e.avail_in, x -= e.avail_out, e.total_in += k, e.total_out += x, _$r.total += x, _$r.wrap && x && (e.adler = _$r.check = _$r.flags ? s(_$r.check, p, x, e.next_out - x) : i(_$r.check, p, x, e.next_out - x)), e.data_type = _$r.bits + (_$r.last ? 64 : 0) + (12 === _$r.mode ? 128 : 0) + (20 === _$r.mode || 15 === _$r.mode ? 256 : 0), (0 == k && 0 === x || 4 === t) && N === l && (N = -5), N);
                }, r.inflateEnd = function(e) {
                    if (!e || !e.state) return f;
                    var t = e.state;
                    return t.window && (t.window = null), e.state = null, l;
                }, r.inflateGetHeader = function(e, t) {
                    var _$r;
                    return e && e.state ? 0 == (2 & (_$r = e.state).wrap) ? f : ((_$r.head = t).done = !1, l) : f;
                }, r.inflateSetDictionary = function(e, t) {
                    var _$r, n = t.length;
                    return e && e.state ? 0 !== (_$r = e.state).wrap && 11 !== _$r.mode ? f : 11 === _$r.mode && i(1, t, n, 0) !== _$r.check ? -3 : z(e, t, n, n) ? (_$r.mode = 31, -4) : (_$r.havedict = 1, l) : f;
                }, r.inflateInfo = "pako inflate (from Nodeca project)";
            },
            {
                "../utils/common": 41,
                "./adler32": 43,
                "./crc32": 45,
                "./inffast": 48,
                "./inftrees": 50
            }
        ],
        50: [
            function(e, t) {
                "use strict";
                var r = e("../utils/common"), n = [
                    3,
                    4,
                    5,
                    6,
                    7,
                    8,
                    9,
                    10,
                    11,
                    13,
                    15,
                    17,
                    19,
                    23,
                    27,
                    31,
                    35,
                    43,
                    51,
                    59,
                    67,
                    83,
                    99,
                    115,
                    131,
                    163,
                    195,
                    227,
                    258,
                    0,
                    0
                ], i = [
                    16,
                    16,
                    16,
                    16,
                    16,
                    16,
                    16,
                    16,
                    17,
                    17,
                    17,
                    17,
                    18,
                    18,
                    18,
                    18,
                    19,
                    19,
                    19,
                    19,
                    20,
                    20,
                    20,
                    20,
                    21,
                    21,
                    21,
                    21,
                    16,
                    72,
                    78
                ], s = [
                    1,
                    2,
                    3,
                    4,
                    5,
                    7,
                    9,
                    13,
                    17,
                    25,
                    33,
                    49,
                    65,
                    97,
                    129,
                    193,
                    257,
                    385,
                    513,
                    769,
                    1025,
                    1537,
                    2049,
                    3073,
                    4097,
                    6145,
                    8193,
                    12289,
                    16385,
                    24577,
                    0,
                    0
                ], a = [
                    16,
                    16,
                    16,
                    16,
                    17,
                    17,
                    18,
                    18,
                    19,
                    19,
                    20,
                    20,
                    21,
                    21,
                    22,
                    22,
                    23,
                    23,
                    24,
                    24,
                    25,
                    25,
                    26,
                    26,
                    27,
                    27,
                    28,
                    28,
                    29,
                    29,
                    64,
                    64
                ];
                t.exports = function(e, t, o, h, u, l, f, c) {
                    var d, p, m, _, g, b, v, y, w, k = c.bits, x = 0, S = 0, z = 0, C = 0, E = 0, A = 0, I = 0, O = 0, B = 0, R = 0, T = null, D = 0, F = new r.Buf16(16), N = new r.Buf16(16), U = null, P = 0;
                    for(x = 0; x <= 15; x++)F[x] = 0;
                    for(S = 0; S < h; S++)F[t[o + S]]++;
                    for(E = k, C = 15; 1 <= C && 0 === F[C]; C--);
                    if (C < E && (E = C), 0 === C) return u[l++] = 20971520, u[l++] = 20971520, c.bits = 1, 0;
                    for(z = 1; z < C && 0 === F[z]; z++);
                    for(E < z && (E = z), x = O = 1; x <= 15; x++)if (O <<= 1, (O -= F[x]) < 0) return -1;
                    if (0 < O && (0 === e || 1 !== C)) return -1;
                    for(N[1] = 0, x = 1; x < 15; x++)N[x + 1] = N[x] + F[x];
                    for(S = 0; S < h; S++)0 !== t[o + S] && (f[N[t[o + S]]++] = S);
                    if (b = 0 === e ? (T = U = f, 19) : 1 === e ? (T = n, D -= 257, U = i, P -= 257, 256) : (T = s, U = a, -1), x = z, g = l, I = S = R = 0, m = -1, _ = (B = 1 << (A = E)) - 1, 1 === e && 852 < B || 2 === e && 592 < B) return 1;
                    for(;;){
                        for(v = x - I, w = f[S] < b ? (y = 0, f[S]) : f[S] > b ? (y = U[P + f[S]], T[D + f[S]]) : (y = 96, 0), d = 1 << x - I, z = p = 1 << A; u[g + (R >> I) + (p -= d)] = v << 24 | y << 16 | w | 0, 0 !== p;);
                        for(d = 1 << x - 1; R & d;)d >>= 1;
                        if (0 !== d ? (R &= d - 1, R += d) : R = 0, S++, 0 == --F[x]) {
                            if (x === C) break;
                            x = t[o + f[S]];
                        }
                        if (E < x && (R & _) !== m) {
                            for(0 === I && (I = E), g += z, O = 1 << (A = x - I); A + I < C && !((O -= F[A + I]) <= 0);)A++, O <<= 1;
                            if (B += 1 << A, 1 === e && 852 < B || 2 === e && 592 < B) return 1;
                            u[m = R & _] = E << 24 | A << 16 | g - l | 0;
                        }
                    }
                    return 0 !== R && (u[g + R] = x - I << 24 | 64 << 16 | 0), c.bits = E, 0;
                };
            },
            {
                "../utils/common": 41
            }
        ],
        51: [
            function(e, t) {
                "use strict";
                t.exports = {
                    2: "need dictionary",
                    1: "stream end",
                    0: "",
                    "-1": "file error",
                    "-2": "stream error",
                    "-3": "data error",
                    "-4": "insufficient memory",
                    "-5": "buffer error",
                    "-6": "incompatible version"
                };
            },
            {}
        ],
        52: [
            function(e, t, r) {
                "use strict";
                var n = e("../utils/common");
                function i(e) {
                    for(var t = e.length; 0 <= --t;)e[t] = 0;
                }
                var s = 0, a = 256, o = a + 1 + 29, h = 30, u = 19, l = 2 * o + 1, f = 15, c = 16, d = 256, p = 16, m = 17, _ = 18, g = [
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    1,
                    1,
                    1,
                    1,
                    2,
                    2,
                    2,
                    2,
                    3,
                    3,
                    3,
                    3,
                    4,
                    4,
                    4,
                    4,
                    5,
                    5,
                    5,
                    5,
                    0
                ], b = [
                    0,
                    0,
                    0,
                    0,
                    1,
                    1,
                    2,
                    2,
                    3,
                    3,
                    4,
                    4,
                    5,
                    5,
                    6,
                    6,
                    7,
                    7,
                    8,
                    8,
                    9,
                    9,
                    10,
                    10,
                    11,
                    11,
                    12,
                    12,
                    13,
                    13
                ], v = [
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    2,
                    3,
                    7
                ], y = [
                    16,
                    17,
                    18,
                    0,
                    8,
                    7,
                    9,
                    6,
                    10,
                    5,
                    11,
                    4,
                    12,
                    3,
                    13,
                    2,
                    14,
                    1,
                    15
                ], w = new Array(2 * (o + 2));
                i(w);
                var k = new Array(2 * h);
                i(k);
                var x = new Array(512);
                i(x);
                var S = new Array(256);
                i(S);
                var z = new Array(29);
                i(z);
                var C, E, A, I = new Array(h);
                function O(e, t, r, n, i) {
                    this.static_tree = e, this.extra_bits = t, this.extra_base = r, this.elems = n, this.max_length = i, this.has_stree = e && e.length;
                }
                function B(e, t) {
                    this.dyn_tree = e, this.max_code = 0, this.stat_desc = t;
                }
                function R(e) {
                    return e < 256 ? x[e] : x[256 + (e >>> 7)];
                }
                function T(e, t) {
                    e.pending_buf[e.pending++] = 255 & t, e.pending_buf[e.pending++] = t >>> 8 & 255;
                }
                function D(e, t, r) {
                    e.bi_valid > c - r ? (e.bi_buf |= t << e.bi_valid & 65535, T(e, e.bi_buf), e.bi_buf = t >> c - e.bi_valid, e.bi_valid += r - c) : (e.bi_buf |= t << e.bi_valid & 65535, e.bi_valid += r);
                }
                function F(e, t, r) {
                    D(e, r[2 * t], r[2 * t + 1]);
                }
                function N(e, t) {
                    for(var _$r = 0; _$r |= 1 & e, e >>>= 1, _$r <<= 1, 0 < --t;);
                    return _$r >>> 1;
                }
                function U(e, t, r) {
                    var n, _$i, s = new Array(f + 1), a = 0;
                    for(n = 1; n <= f; n++)s[n] = a = a + r[n - 1] << 1;
                    for(_$i = 0; _$i <= t; _$i++){
                        var o = e[2 * _$i + 1];
                        0 !== o && (e[2 * _$i] = N(s[o]++, o));
                    }
                }
                function P(e) {
                    var t;
                    for(t = 0; t < o; t++)e.dyn_ltree[2 * t] = 0;
                    for(t = 0; t < h; t++)e.dyn_dtree[2 * t] = 0;
                    for(t = 0; t < u; t++)e.bl_tree[2 * t] = 0;
                    e.dyn_ltree[2 * d] = 1, e.opt_len = e.static_len = 0, e.last_lit = e.matches = 0;
                }
                function L(e) {
                    8 < e.bi_valid ? T(e, e.bi_buf) : 0 < e.bi_valid && (e.pending_buf[e.pending++] = e.bi_buf), e.bi_buf = 0, e.bi_valid = 0;
                }
                function j(e, t, r, n) {
                    var _$i = 2 * t, s = 2 * r;
                    return e[_$i] < e[s] || e[_$i] === e[s] && n[t] <= n[r];
                }
                function Z(e, t, r) {
                    for(var n = e.heap[r], _$i = r << 1; _$i <= e.heap_len && (_$i < e.heap_len && j(t, e.heap[_$i + 1], e.heap[_$i], e.depth) && _$i++, !j(t, n, e.heap[_$i], e.depth));)e.heap[r] = e.heap[_$i], r = _$i, _$i <<= 1;
                    e.heap[r] = n;
                }
                function W(e, t, r) {
                    var n, _$i, s, o, h = 0;
                    if (0 !== e.last_lit) for(; n = e.pending_buf[e.d_buf + 2 * h] << 8 | e.pending_buf[e.d_buf + 2 * h + 1], _$i = e.pending_buf[e.l_buf + h], h++, 0 === n ? F(e, _$i, t) : (F(e, (s = S[_$i]) + a + 1, t), 0 !== (o = g[s]) && D(e, _$i -= z[s], o), F(e, s = R(--n), r), 0 !== (o = b[s]) && D(e, n -= I[s], o)), h < e.last_lit;);
                    F(e, d, t);
                }
                function M(e, t) {
                    var _$r, n, _$i, s = t.dyn_tree, a = t.stat_desc.static_tree, o = t.stat_desc.has_stree, h = t.stat_desc.elems, u = -1;
                    for(e.heap_len = 0, e.heap_max = l, _$r = 0; _$r < h; _$r++)0 !== s[2 * _$r] ? (e.heap[++e.heap_len] = u = _$r, e.depth[_$r] = 0) : s[2 * _$r + 1] = 0;
                    for(; e.heap_len < 2;)s[2 * (_$i = e.heap[++e.heap_len] = u < 2 ? ++u : 0)] = 1, e.depth[_$i] = 0, e.opt_len--, o && (e.static_len -= a[2 * _$i + 1]);
                    for(t.max_code = u, _$r = e.heap_len >> 1; 1 <= _$r; _$r--)Z(e, s, _$r);
                    for(_$i = h; _$r = e.heap[1], e.heap[1] = e.heap[e.heap_len--], Z(e, s, 1), n = e.heap[1], e.heap[--e.heap_max] = _$r, e.heap[--e.heap_max] = n, s[2 * _$i] = s[2 * _$r] + s[2 * n], e.depth[_$i] = (e.depth[_$r] >= e.depth[n] ? e.depth[_$r] : e.depth[n]) + 1, s[2 * _$r + 1] = s[2 * n + 1] = _$i, e.heap[1] = _$i++, Z(e, s, 1), 2 <= e.heap_len;);
                    e.heap[--e.heap_max] = e.heap[1], function(e, t) {
                        var _$r, n, _$i, s, a, o, h = t.dyn_tree, u = t.max_code, c = t.stat_desc.static_tree, d = t.stat_desc.has_stree, p = t.stat_desc.extra_bits, m = t.stat_desc.extra_base, _ = t.stat_desc.max_length, g = 0;
                        for(s = 0; s <= f; s++)e.bl_count[s] = 0;
                        for(h[2 * e.heap[e.heap_max] + 1] = 0, _$r = e.heap_max + 1; _$r < l; _$r++)_ < (s = h[2 * h[2 * (n = e.heap[_$r]) + 1] + 1] + 1) && (s = _, g++), h[2 * n + 1] = s, u < n || (e.bl_count[s]++, a = 0, m <= n && (a = p[n - m]), o = h[2 * n], e.opt_len += o * (s + a), d && (e.static_len += o * (c[2 * n + 1] + a)));
                        if (0 !== g) {
                            do {
                                for(s = _ - 1; 0 === e.bl_count[s];)s--;
                                e.bl_count[s]--, e.bl_count[s + 1] += 2, e.bl_count[_]--, g -= 2;
                            }while (0 < g);
                            for(s = _; 0 !== s; s--)for(n = e.bl_count[s]; 0 !== n;)u < (_$i = e.heap[--_$r]) || (h[2 * _$i + 1] !== s && (e.opt_len += (s - h[2 * _$i + 1]) * h[2 * _$i], h[2 * _$i + 1] = s), n--);
                        }
                    }(e, t), U(s, u, e.bl_count);
                }
                function H(e, t, r) {
                    var n, _$i, s = -1, a = t[1], o = 0, h = 7, u = 4;
                    for(0 === a && (h = 138, u = 3), t[2 * (r + 1) + 1] = 65535, n = 0; n <= r; n++)_$i = a, a = t[2 * (n + 1) + 1], ++o < h && _$i === a || (o < u ? e.bl_tree[2 * _$i] += o : 0 !== _$i ? (_$i !== s && e.bl_tree[2 * _$i]++, e.bl_tree[2 * p]++) : o <= 10 ? e.bl_tree[2 * m]++ : e.bl_tree[2 * _]++, s = _$i, u = (o = 0) === a ? (h = 138, 3) : _$i === a ? (h = 6, 3) : (h = 7, 4));
                }
                function G(e, t, r) {
                    var n, _$i, s = -1, a = t[1], o = 0, h = 7, u = 4;
                    for(0 === a && (h = 138, u = 3), n = 0; n <= r; n++)if (_$i = a, a = t[2 * (n + 1) + 1], !(++o < h && _$i === a)) {
                        if (o < u) for(; F(e, _$i, e.bl_tree), 0 != --o;);
                        else 0 !== _$i ? (_$i !== s && (F(e, _$i, e.bl_tree), o--), F(e, p, e.bl_tree), D(e, o - 3, 2)) : o <= 10 ? (F(e, m, e.bl_tree), D(e, o - 3, 3)) : (F(e, _, e.bl_tree), D(e, o - 11, 7));
                        s = _$i, u = (o = 0) === a ? (h = 138, 3) : _$i === a ? (h = 6, 3) : (h = 7, 4);
                    }
                }
                i(I);
                var K = !1;
                function Y(e, t, r, i) {
                    D(e, (s << 1) + (i ? 1 : 0), 3), function(e, t, r) {
                        L(e), T(e, r), T(e, ~r), n.arraySet(e.pending_buf, e.window, t, r, e.pending), e.pending += r;
                    }(e, t, r);
                }
                r._tr_init = function(e) {
                    K || (function() {
                        var _$e, t, _$r, n, _$i, s = new Array(f + 1);
                        for(n = _$r = 0; n < 28; n++)for(z[n] = _$r, _$e = 0; _$e < 1 << g[n]; _$e++)S[_$r++] = n;
                        for(S[_$r - 1] = n, n = _$i = 0; n < 16; n++)for(I[n] = _$i, _$e = 0; _$e < 1 << b[n]; _$e++)x[_$i++] = n;
                        for(_$i >>= 7; n < h; n++)for(I[n] = _$i << 7, _$e = 0; _$e < 1 << b[n] - 7; _$e++)x[256 + _$i++] = n;
                        for(t = 0; t <= f; t++)s[t] = 0;
                        for(_$e = 0; _$e <= 143;)w[2 * _$e + 1] = 8, _$e++, s[8]++;
                        for(; _$e <= 255;)w[2 * _$e + 1] = 9, _$e++, s[9]++;
                        for(; _$e <= 279;)w[2 * _$e + 1] = 7, _$e++, s[7]++;
                        for(; _$e <= 287;)w[2 * _$e + 1] = 8, _$e++, s[8]++;
                        for(U(w, o + 1, s), _$e = 0; _$e < h; _$e++)k[2 * _$e + 1] = 5, k[2 * _$e] = N(_$e, 5);
                        C = new O(w, g, a + 1, o, f), E = new O(k, b, 0, h, f), A = new O(new Array(0), v, 0, u, 7);
                    }(), K = !0), e.l_desc = new B(e.dyn_ltree, C), e.d_desc = new B(e.dyn_dtree, E), e.bl_desc = new B(e.bl_tree, A), e.bi_buf = 0, e.bi_valid = 0, P(e);
                }, r._tr_stored_block = Y, r._tr_flush_block = function(e, t, r, n) {
                    var _$i, s, o = 0;
                    0 < e.level ? (2 === e.strm.data_type && (e.strm.data_type = function(e) {
                        var _$t, _$r = 4093624447;
                        for(_$t = 0; _$t <= 31; _$t++, _$r >>>= 1)if (1 & _$r && 0 !== e.dyn_ltree[2 * _$t]) return 0;
                        if (0 !== e.dyn_ltree[18] || 0 !== e.dyn_ltree[20] || 0 !== e.dyn_ltree[26]) return 1;
                        for(_$t = 32; _$t < a; _$t++)if (0 !== e.dyn_ltree[2 * _$t]) return 1;
                        return 0;
                    }(e)), M(e, e.l_desc), M(e, e.d_desc), o = function(e) {
                        var _$t;
                        for(H(e, e.dyn_ltree, e.l_desc.max_code), H(e, e.dyn_dtree, e.d_desc.max_code), M(e, e.bl_desc), _$t = u - 1; 3 <= _$t && 0 === e.bl_tree[2 * y[_$t] + 1]; _$t--);
                        return e.opt_len += 14 + 3 * (_$t + 1), _$t;
                    }(e), _$i = e.opt_len + 3 + 7 >>> 3, (s = e.static_len + 3 + 7 >>> 3) <= _$i && (_$i = s)) : _$i = s = r + 5, r + 4 <= _$i && -1 !== t ? Y(e, t, r, n) : 4 === e.strategy || s === _$i ? (D(e, 2 + (n ? 1 : 0), 3), W(e, w, k)) : (D(e, 4 + (n ? 1 : 0), 3), function(e, t, r, n) {
                        var _$i;
                        for(D(e, t - 257, 5), D(e, r - 1, 5), D(e, n - 4, 4), _$i = 0; _$i < n; _$i++)D(e, e.bl_tree[2 * y[_$i] + 1], 3);
                        G(e, e.dyn_ltree, t - 1), G(e, e.dyn_dtree, r - 1);
                    }(e, e.l_desc.max_code + 1, e.d_desc.max_code + 1, o + 1), W(e, e.dyn_ltree, e.dyn_dtree)), P(e), n && L(e);
                }, r._tr_tally = function(e, t, r) {
                    return e.pending_buf[e.d_buf + 2 * e.last_lit] = t >>> 8 & 255, e.pending_buf[e.d_buf + 2 * e.last_lit + 1] = 255 & t, e.pending_buf[e.l_buf + e.last_lit] = 255 & r, e.last_lit++, 0 === t ? e.dyn_ltree[2 * r]++ : (e.matches++, t--, e.dyn_ltree[2 * (S[r] + a + 1)]++, e.dyn_dtree[2 * R(t)]++), e.last_lit === e.lit_bufsize - 1;
                }, r._tr_align = function(e) {
                    D(e, 2, 3), F(e, d, w), function(e) {
                        16 === e.bi_valid ? (T(e, e.bi_buf), e.bi_buf = 0, e.bi_valid = 0) : 8 <= e.bi_valid && (e.pending_buf[e.pending++] = 255 & e.bi_buf, e.bi_buf >>= 8, e.bi_valid -= 8);
                    }(e);
                };
            },
            {
                "../utils/common": 41
            }
        ],
        53: [
            function(e, t) {
                "use strict";
                t.exports = function() {
                    this.input = null, this.next_in = 0, this.avail_in = 0, this.total_in = 0, this.output = null, this.next_out = 0, this.avail_out = 0, this.total_out = 0, this.msg = "", this.state = null, this.data_type = 2, this.adler = 0;
                };
            },
            {}
        ],
        54: [
            function() {
                (function(e) {
                    !function(e, t) {
                        "use strict";
                        if (!e.setImmediate) {
                            var r, n, i, s, a = 1, o = {}, h = !1, u = e.document, l = Object.getPrototypeOf && Object.getPrototypeOf(e);
                            l = l && l.setTimeout ? l : e, r = "[object process]" === ({}).toString.call(e.process) ? function(e) {
                                process.nextTick(function() {
                                    c(e);
                                });
                            } : function() {
                                if (e.postMessage && !e.importScripts) {
                                    var t = !0, r = e.onmessage;
                                    return e.onmessage = function() {
                                        t = !1;
                                    }, e.postMessage("", "*"), e.onmessage = r, t;
                                }
                            }() ? (s = "setImmediate$" + Math.random() + "$", e.addEventListener ? e.addEventListener("message", d, !1) : e.attachEvent("onmessage", d), function(t) {
                                e.postMessage(s + t, "*");
                            }) : e.MessageChannel ? ((i = new MessageChannel).port1.onmessage = function(e) {
                                c(e.data);
                            }, function(e) {
                                i.port2.postMessage(e);
                            }) : u && "onreadystatechange" in u.createElement("script") ? (n = u.documentElement, function(e) {
                                var t = u.createElement("script");
                                t.onreadystatechange = function() {
                                    c(e), t.onreadystatechange = null, n.removeChild(t), t = null;
                                }, n.appendChild(t);
                            }) : function(e) {
                                setTimeout(c, 0, e);
                            }, l.setImmediate = function(e) {
                                "function" != typeof e && (e = new Function("" + e));
                                for(var t = new Array(arguments.length - 1), n = 0; n < t.length; n++)t[n] = arguments[n + 1];
                                var i = {
                                    callback: e,
                                    args: t
                                };
                                return o[a] = i, r(a), a++;
                            }, l.clearImmediate = f;
                        }
                        function f(e) {
                            delete o[e];
                        }
                        function c(e) {
                            if (h) setTimeout(c, 0, e);
                            else {
                                var r = o[e];
                                if (r) {
                                    h = !0;
                                    try {
                                        !function(e) {
                                            var r = e.callback, n = e.args;
                                            switch(n.length){
                                                case 0:
                                                    r();
                                                    break;
                                                case 1:
                                                    r(n[0]);
                                                    break;
                                                case 2:
                                                    r(n[0], n[1]);
                                                    break;
                                                case 3:
                                                    r(n[0], n[1], n[2]);
                                                    break;
                                                default:
                                                    r.apply(t, n);
                                            }
                                        }(r);
                                    } finally{
                                        f(e), h = !1;
                                    }
                                }
                            }
                        }
                        function d(t) {
                            t.source === e && "string" == typeof t.data && 0 === t.data.indexOf(s) && c(+t.data.slice(s.length));
                        }
                    }("undefined" == typeof self ? void 0 === e ? this : e : self);
                }).call(this, "undefined" != typeof global ? global : "undefined" != typeof self ? self : "undefined" != typeof window ? window : {});
            },
            {}
        ]
    }, {}, [
        10
    ])(10);
}), window.JSZip || (window.JSZip = module.exports);
 
 			});
 		define("src/assets/Scripts/SDK/sha1.min.js", function(require, module, exports){ 			
"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
var _type_of = require("../../../../@swc/runtime/_type_of");
!function() {
    "use strict";
    function t(t1) {
        t1 ? (f[0] = f[16] = f[1] = f[2] = f[3] = f[4] = f[5] = f[6] = f[7] = f[8] = f[9] = f[10] = f[11] = f[12] = f[13] = f[14] = f[15] = 0, this.blocks = f) : this.blocks = [
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0
        ], this.h0 = 1732584193, this.h1 = 4023233417, this.h2 = 2562383102, this.h3 = 271733878, this.h4 = 3285377520, this.block = this.start = this.bytes = this.hBytes = 0, this.finalized = this.hashed = !1, this.first = !0;
    }
    var h = "object" == (typeof window === "undefined" ? "undefined" : _type_of._(window)) ? window : {}, s = !h.JS_SHA1_NO_NODE_JS && "object" == (typeof process === "undefined" ? "undefined" : _type_of._(process)) && process.versions && process.versions.node;
    s && (h = global);
    var i = !h.JS_SHA1_NO_COMMON_JS && "object" == (typeof module === "undefined" ? "undefined" : _type_of._(module)) && module.exports, e = "function" == typeof define && define.amd, r = "0123456789abcdef".split(""), o = [
        -2147483648,
        8388608,
        32768,
        128
    ], n = [
        24,
        16,
        8,
        0
    ], a = [
        "hex",
        "array",
        "digest",
        "arrayBuffer"
    ], f = [], u = function u(h) {
        return function(r) {
            return new t(!0).update(r)[h]();
        };
    }, c = function c() {
        var h = u("hex");
        s && (h = p(h)), h.create = function() {
            return new t;
        }, h.update = function(t1) {
            return h.create().update(t1);
        };
        for(var r = 0; r < a.length; ++r){
            var i = a[r];
            h[i] = u(i);
        }
        return h;
    }, p = function p(t) {
        var h = eval("require('crypto')"), s = eval("require('buffer').Buffer"), i = function i(r) {
            if ("string" == typeof r) return h.createHash("sha1").update(r, "utf8").digest("hex");
            if (r.constructor === ArrayBuffer) r = new Uint8Array(r);
            else if (void 0 === r.length) return t(r);
            return h.createHash("sha1").update(new s(r)).digest("hex");
        };
        return i;
    };
    t.prototype.update = function(t) {
        if (!this.finalized) {
            var r = "string" != typeof t;
            r && t.constructor === h.ArrayBuffer && (t = new Uint8Array(t));
            for(var s, i, e = 0, o = t.length || 0, f = this.blocks; e < o;){
                if (this.hashed && (this.hashed = !1, f[0] = this.block, f[16] = f[1] = f[2] = f[3] = f[4] = f[5] = f[6] = f[7] = f[8] = f[9] = f[10] = f[11] = f[12] = f[13] = f[14] = f[15] = 0), r) for(i = this.start; e < o && i < 64; ++e)f[i >> 2] |= t[e] << n[3 & i++];
                else for(i = this.start; e < o && i < 64; ++e)(s = t.charCodeAt(e)) < 128 ? f[i >> 2] |= s << n[3 & i++] : s < 2048 ? (f[i >> 2] |= (192 | s >> 6) << n[3 & i++], f[i >> 2] |= (128 | 63 & s) << n[3 & i++]) : s < 55296 || s >= 57344 ? (f[i >> 2] |= (224 | s >> 12) << n[3 & i++], f[i >> 2] |= (128 | s >> 6 & 63) << n[3 & i++], f[i >> 2] |= (128 | 63 & s) << n[3 & i++]) : (s = 65536 + ((1023 & s) << 10 | 1023 & t.charCodeAt(++e)), f[i >> 2] |= (240 | s >> 18) << n[3 & i++], f[i >> 2] |= (128 | s >> 12 & 63) << n[3 & i++], f[i >> 2] |= (128 | s >> 6 & 63) << n[3 & i++], f[i >> 2] |= (128 | 63 & s) << n[3 & i++]);
                this.lastByteIndex = i, this.bytes += i - this.start, i >= 64 ? (this.block = f[16], this.start = i - 64, this.hash(), this.hashed = !0) : this.start = i;
            }
            return this.bytes > 4294967295 && (this.hBytes += this.bytes / 4294967296 << 0, this.bytes = this.bytes % 4294967296), this;
        }
    }, t.prototype.finalize = function() {
        if (!this.finalized) {
            this.finalized = !0;
            var _$t = this.blocks, h = this.lastByteIndex;
            _$t[16] = this.block, _$t[h >> 2] |= o[3 & h], this.block = _$t[16], h >= 56 && (this.hashed || this.hash(), _$t[0] = this.block, _$t[16] = _$t[1] = _$t[2] = _$t[3] = _$t[4] = _$t[5] = _$t[6] = _$t[7] = _$t[8] = _$t[9] = _$t[10] = _$t[11] = _$t[12] = _$t[13] = _$t[14] = _$t[15] = 0), _$t[14] = this.hBytes << 3 | this.bytes >>> 29, _$t[15] = this.bytes << 3, this.hash();
        }
    }, t.prototype.hash = function() {
        var _$t, h, r = this.h0, s = this.h1, i = this.h2, e = this.h3, n = this.h4, o = this.blocks;
        for(_$t = 16; _$t < 80; ++_$t)h = o[_$t - 3] ^ o[_$t - 8] ^ o[_$t - 14] ^ o[_$t - 16], o[_$t] = h << 1 | h >>> 31;
        for(_$t = 0; _$t < 20; _$t += 5)r = (h = (s = (h = (i = (h = (e = (h = (n = (h = r << 5 | r >>> 27) + (s & i | ~s & e) + n + 1518500249 + o[_$t] << 0) << 5 | n >>> 27) + (r & (s = s << 30 | s >>> 2) | ~r & i) + e + 1518500249 + o[_$t + 1] << 0) << 5 | e >>> 27) + (n & (r = r << 30 | r >>> 2) | ~n & s) + i + 1518500249 + o[_$t + 2] << 0) << 5 | i >>> 27) + (e & (n = n << 30 | n >>> 2) | ~e & r) + s + 1518500249 + o[_$t + 3] << 0) << 5 | s >>> 27) + (i & (e = e << 30 | e >>> 2) | ~i & n) + r + 1518500249 + o[_$t + 4] << 0, i = i << 30 | i >>> 2;
        for(; _$t < 40; _$t += 5)r = (h = (s = (h = (i = (h = (e = (h = (n = (h = r << 5 | r >>> 27) + (s ^ i ^ e) + n + 1859775393 + o[_$t] << 0) << 5 | n >>> 27) + (r ^ (s = s << 30 | s >>> 2) ^ i) + e + 1859775393 + o[_$t + 1] << 0) << 5 | e >>> 27) + (n ^ (r = r << 30 | r >>> 2) ^ s) + i + 1859775393 + o[_$t + 2] << 0) << 5 | i >>> 27) + (e ^ (n = n << 30 | n >>> 2) ^ r) + s + 1859775393 + o[_$t + 3] << 0) << 5 | s >>> 27) + (i ^ (e = e << 30 | e >>> 2) ^ n) + r + 1859775393 + o[_$t + 4] << 0, i = i << 30 | i >>> 2;
        for(; _$t < 60; _$t += 5)r = (h = (s = (h = (i = (h = (e = (h = (n = (h = r << 5 | r >>> 27) + (s & i | s & e | i & e) + n - 1894007588 + o[_$t] << 0) << 5 | n >>> 27) + (r & (s = s << 30 | s >>> 2) | r & i | s & i) + e - 1894007588 + o[_$t + 1] << 0) << 5 | e >>> 27) + (n & (r = r << 30 | r >>> 2) | n & s | r & s) + i - 1894007588 + o[_$t + 2] << 0) << 5 | i >>> 27) + (e & (n = n << 30 | n >>> 2) | e & r | n & r) + s - 1894007588 + o[_$t + 3] << 0) << 5 | s >>> 27) + (i & (e = e << 30 | e >>> 2) | i & n | e & n) + r - 1894007588 + o[_$t + 4] << 0, i = i << 30 | i >>> 2;
        for(; _$t < 80; _$t += 5)r = (h = (s = (h = (i = (h = (e = (h = (n = (h = r << 5 | r >>> 27) + (s ^ i ^ e) + n - 899497514 + o[_$t] << 0) << 5 | n >>> 27) + (r ^ (s = s << 30 | s >>> 2) ^ i) + e - 899497514 + o[_$t + 1] << 0) << 5 | e >>> 27) + (n ^ (r = r << 30 | r >>> 2) ^ s) + i - 899497514 + o[_$t + 2] << 0) << 5 | i >>> 27) + (e ^ (n = n << 30 | n >>> 2) ^ r) + s - 899497514 + o[_$t + 3] << 0) << 5 | s >>> 27) + (i ^ (e = e << 30 | e >>> 2) ^ n) + r - 899497514 + o[_$t + 4] << 0, i = i << 30 | i >>> 2;
        this.h0 = this.h0 + r << 0, this.h1 = this.h1 + s << 0, this.h2 = this.h2 + i << 0, this.h3 = this.h3 + e << 0, this.h4 = this.h4 + n << 0;
    }, t.prototype.hex = function() {
        this.finalize();
        var _$t = this.h0, h = this.h1, s = this.h2, i = this.h3, e = this.h4;
        return r[_$t >> 28 & 15] + r[_$t >> 24 & 15] + r[_$t >> 20 & 15] + r[_$t >> 16 & 15] + r[_$t >> 12 & 15] + r[_$t >> 8 & 15] + r[_$t >> 4 & 15] + r[15 & _$t] + r[h >> 28 & 15] + r[h >> 24 & 15] + r[h >> 20 & 15] + r[h >> 16 & 15] + r[h >> 12 & 15] + r[h >> 8 & 15] + r[h >> 4 & 15] + r[15 & h] + r[s >> 28 & 15] + r[s >> 24 & 15] + r[s >> 20 & 15] + r[s >> 16 & 15] + r[s >> 12 & 15] + r[s >> 8 & 15] + r[s >> 4 & 15] + r[15 & s] + r[i >> 28 & 15] + r[i >> 24 & 15] + r[i >> 20 & 15] + r[i >> 16 & 15] + r[i >> 12 & 15] + r[i >> 8 & 15] + r[i >> 4 & 15] + r[15 & i] + r[e >> 28 & 15] + r[e >> 24 & 15] + r[e >> 20 & 15] + r[e >> 16 & 15] + r[e >> 12 & 15] + r[e >> 8 & 15] + r[e >> 4 & 15] + r[15 & e];
    }, t.prototype.toString = t.prototype.hex, t.prototype.digest = function() {
        this.finalize();
        var _$t = this.h0, h = this.h1, r = this.h2, s = this.h3, i = this.h4;
        return [
            _$t >> 24 & 255,
            _$t >> 16 & 255,
            _$t >> 8 & 255,
            255 & _$t,
            h >> 24 & 255,
            h >> 16 & 255,
            h >> 8 & 255,
            255 & h,
            r >> 24 & 255,
            r >> 16 & 255,
            r >> 8 & 255,
            255 & r,
            s >> 24 & 255,
            s >> 16 & 255,
            s >> 8 & 255,
            255 & s,
            i >> 24 & 255,
            i >> 16 & 255,
            i >> 8 & 255,
            255 & i
        ];
    }, t.prototype.array = t.prototype.digest, t.prototype.arrayBuffer = function() {
        this.finalize();
        var _$t = new ArrayBuffer(20), h = new DataView(_$t);
        return h.setUint32(0, this.h0), h.setUint32(4, this.h1), h.setUint32(8, this.h2), h.setUint32(12, this.h3), h.setUint32(16, this.h4), _$t;
    };
    var y = c();
    i ? module.exports = y : (h.sha1 = y, e && define(function() {
        return y;
    })), "undefined" != typeof module && void 0 !== module.exports ? module.exports = y : window.QRCode = y;
}();
 
 			});
 		define("src/scripts/Data/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/scripts/Pet/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/scripts/RemoteResource/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/scripts/bulletSG/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/scripts/bullets/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/scripts/driver/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/scripts/effect/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/scripts/enemys/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/scripts/i18n/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/scripts/players/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/scripts/skills/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/scripts/sounds/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/scripts/ui/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/scripts/zhuandao/index.js", function(require, module, exports){ 			
"use strict";
(function r(e, n, t) {
    function i(u, f) {
        if (!n[u]) {
            if (!e[u]) {
                var _ = u.split("/");
                if (_ = _[_.length - 1], !e[_]) {
                    var p = "function" == typeof __require && __require;
                    if (!f && p) return p(_, !0);
                    if (o) return o(_, !0);
                    throw new Error("Cannot find module '" + u + "'");
                }
                u = _;
            }
            var a = n[u] = {
                exports: {}
            };
            e[u][0].call(a.exports, function(r) {
                return i(e[u][1][r] || r);
            }, a, a.exports, r, e, n, t);
        }
        return n[u].exports;
    }
    for(var o = "function" == typeof __require && __require, u = 0; u < t.length; u++)i(t[u]);
    return i;
})({}, {}, []);
 
 			});
 		define("src/settings.js", function(require, module, exports){ 			
"use strict";
window._CCSettings = {
    platform: "wechatgame",
    groupList: [
        "default",
        "redLight",
        "battle"
    ],
    collisionMatrix: [
        [
            true
        ],
        [
            false,
            false
        ],
        [
            false,
            false,
            false
        ]
    ],
    hasResourcesBundle: false,
    hasStartSceneBundle: true,
    remoteBundles: [
        "RemoteResource",
        "Data",
        "i18n",
        "sounds",
        "bullets",
        "bulletSG",
        "driver",
        "effect",
        "enemys",
        "Pet",
        "players",
        "skills",
        "ui",
        "zhuandao"
    ],
    subpackages: [
        "Scence",
        "Scripts",
        "main"
    ],
    launchScene: "db://assets/firstScene/firstScene.fire",
    orientation: "portrait",
    server: "https://cdn.zhangwangkj.cn/cdn/yuren/p89/wx/release",
    jsList: [
        "assets/Scripts/Common/jszip.min.js",
        "assets/Scripts/SDK/sha1.min.js"
    ],
    bundleVers: {
        internal: "e6604",
        RemoteResource: "2d803",
        Scence: "add93",
        Scripts: "f3165",
        Data: "3ad10",
        i18n: "108dc",
        sounds: "fd2f4",
        bullets: "649de",
        bulletSG: "6a67b",
        driver: "40231",
        effect: "1b31c",
        enemys: "b4189",
        homeland: "168d5",
        Pet: "a76fa",
        players: "809f7",
        rider: "22e75",
        shipin: "cf6f9",
        skills: "214e7",
        ui: "a8cd0",
        zhuandao: "a7bb7",
        "start-scene": "5f617",
        main: "4aff1"
    }
};
 
 			});
 		var global = (function () { return this })();	if (!global && typeof GameGlobal !== 'undefined') global = GameGlobal;	var pluginInfoMap = {};	;	global.requirePlugin = global.requirePlugin || function(path) {		    var position = path.indexOf('/');    		var alias = '';    		var pagePath = '';    		if (position !== -1) {    		    alias = path.substr(0, position);    		    pagePath = path.substr(position + 1, path.length);    		}    		else {    		    alias = path;    		}    		if (pluginInfoMap.hasOwnProperty(alias)) {    		    var realPath = '';    		    if (pagePath.length === 0) {    		        realPath =  '__plugin__/' + pluginInfoMap[alias].appid;    		        return require(realPath);    		    } else {    		        realPath = '__plugin__/' + pluginInfoMap[alias].appid + '/' + pagePath;    		        return require(realPath);    		    }    		}    		else {    		    console.error('not found alias: ', alias);    		    throw new Error('Plugin ' + alias + ' is not defined.')    		}	};	define("game.js", function(require, module, exports){ 			
"use strict";
var render = require('./Firs_scene.js');
var ___isRegisterEvent = false;
function init() {
    require('adapter-min.js');
    __globalAdapter.init();
    // if (!wx.__first__canvas) {
    //   wx.__first__canvas = window.canvas;
    // }
    render.drawImage('Logo.png', function(err) {
        if (err) {
            console.error('首屏渲染失败:', err);
        }
        console.log('首屏渲染');
        // 引擎初始化后移交控制权
        if (!___isRegisterEvent) {
            ___isRegisterEvent = true;
            requirePlugin('cocos');console.log('MARK requirePlugin');
            cc.director.once(cc.Director.EVENT_AFTER_SCENE_LAUNCH, function() {
                render.cleanup(true);
                console.log('已移交控制权给Cocos Creator');
            });
            __globalAdapter.adaptEngine();console.log('MARK adaptEngine');
            require('./ccRequire');console.log('MARK ccRequire');
            require('./src/settings');console.log('MARK settings'); // Introduce Cocos Service here
            require('./main');console.log('MARK main'); // TODO: move to common
            // Adjust devicePixelRatio
            cc.view._maxPixelRatio = 4;
            if (cc.sys.platform !== cc.sys.WECHAT_GAME_SUB) {
                // Release Image objects after uploaded gl texture
                cc.macro.CLEANUP_IMAGE_CACHE = true;
            }
            console.log('MARK boot-call');window.boot();console.log('MARK boot-returned');
        }
    });
}
window.__entryInit = init;
requestAnimationFrame(function () { try { init(); } catch (e) { console.log('MARK init-throw: ' + e.message + ' @ ' + String(e.stack || '').split('\n')[1]); } });
 
 			}); 	require("game.js");
 	