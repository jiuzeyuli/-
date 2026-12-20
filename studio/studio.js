/* 玉衡小站 · 图片墙管理台
   读取 / 写入站点里的 assets/wall/wall-data.js 与图片文件（File System Access API）。
   纯函数在 studio-core.js 里（window.StudioCore）。 */
(function () {
  'use strict';

  var Core = window.StudioCore;
  var MAX_SIDE = 1600;
  var WEBP_QUALITY = 0.86;
  var IDB_NAME = 'yuheng-wall-studio';
  var IDB_STORE = 'kv';

  function $(id) { return document.getElementById(id); }

  var els = {
    welcome: $('welcome'),
    workspace: $('workspace'),
    btnPick: $('btnPick'),
    btnResume: $('btnResume'),
    resumeHint: $('resumeHint'),
    pickHint: $('pickHint'),
    compat: $('compat'),
    btnSave: $('btnSave'),
    btnDiscard: $('btnDiscard'),
    btnSwitch: $('btnSwitch'),
    saveState: $('saveState'),
    countLabel: $('countLabel'),
    rootLabel: $('rootLabel'),
    cards: $('cards'),
    empty: $('empty'),
    dropzone: $('dropzone'),
    fileInput: $('fileInput'),
    tagList: $('tagList'),
    dropOverlay: $('dropOverlay'),
    busy: $('busy'),
    busyText: $('busyText'),
    toast: $('toast')
  };

  var state = {
    connected: false,
    root: null,
    rootName: '',
    items: [],
    removed: [],
    savedJson: '',
    busy: false
  };

  /* ================= 小工具 ================= */

  function uid() { return Math.random().toString(36).slice(2, 9); }
  function newId() { return 'w-' + Date.now().toString(36) + '-' + uid(); }
  function basename(src) { return String(src || '').split('/').pop(); }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  var toastTimer = null;
  function toast(msg, kind) {
    els.toast.textContent = msg;
    els.toast.className = 'toast is-on' + (kind ? ' is-' + kind : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.classList.remove('is-on'); }, kind === 'err' ? 6500 : 4000);
  }

  function setBusy(on, message) {
    state.busy = !!on;
    els.busy.hidden = !on;
    if (message) els.busyText.textContent = message;
    refreshChrome();
  }

  function isDirty() {
    return state.connected && Core.snapshotOf(state.items) !== state.savedJson;
  }

  function showCompat(message) {
    els.compat.hidden = false;
    els.compat.textContent = message;
  }

  /* ================= IndexedDB：记住上次的文件夹句柄 ================= */

  function dbOpen() {
    return new Promise(function (resolve) {
      try {
        if (!window.indexedDB) { resolve(null); return; }
        var req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
        req.onblocked = function () { resolve(null); };
      } catch (err) { resolve(null); }
    });
  }

  function dbGet(key) {
    return dbOpen().then(function (db) {
      return new Promise(function (resolve) {
        if (!db) { resolve(null); return; }
        try {
          var req = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).get(key);
          req.onsuccess = function () { resolve(req.result || null); };
          req.onerror = function () { resolve(null); };
        } catch (err) { resolve(null); }
      });
    });
  }

  function dbSet(key, value) {
    return dbOpen().then(function (db) {
      return new Promise(function (resolve) {
        if (!db) { resolve(false); return; }
        try {
          var tx = db.transaction(IDB_STORE, 'readwrite');
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
          tx.objectStore(IDB_STORE).put(value, key);
        } catch (err) { resolve(false); }
      });
    });
  }

  /* ================= 权限 / 连接文件夹 ================= */

  async function ensurePermission(handle) {
    var opts = { mode: 'readwrite' };
    try {
      if (typeof handle.queryPermission === 'function') {
        if ((await handle.queryPermission(opts)) === 'granted') return true;
      }
      if (typeof handle.requestPermission === 'function') {
        return (await handle.requestPermission(opts)) === 'granted';
      }
    } catch (err) { return false; }
    return true;
  }

  async function fileHandleAt(root, path) {
    var parts = String(path).split('/').filter(function (p) { return p && p !== '.'; });
    if (!parts.length) throw new Error('空的图片路径');
    var dir = root;
    for (var i = 0; i < parts.length - 1; i++) dir = await dir.getDirectoryHandle(parts[i]);
    return dir.getFileHandle(parts[parts.length - 1]);
  }

  function revokeOldUrls() {
    state.items.forEach(function (it) {
      if (it._url) { try { URL.revokeObjectURL(it._url); } catch (err) {} }
    });
  }

  async function connectTo(handle) {
    if (state.busy) return;
    setBusy(true, '正在读取图片墙…');
    try {
      var hasIndex = false;
      try { await handle.getFileHandle('index.html'); hasIndex = true; } catch (err) {}
      if (!hasIndex) {
        toast('这个文件夹里没找到 index.html —— 请选 E:\\本地github\\- 这个站点文件夹，不是它的上一级。', 'err');
        setBusy(false);
        return;
      }
      if (!(await ensurePermission(handle))) {
        toast('没拿到这个文件夹的写入权限，没法保存。点一下「选择站点文件夹…」重新授权试试。', 'err');
        setBusy(false);
        return;
      }

      var text = '';
      var assetsDir = null, wallDir = null;
      try { assetsDir = await handle.getDirectoryHandle('assets'); } catch (err) {}
      if (assetsDir) {
        try { wallDir = await assetsDir.getDirectoryHandle('wall'); } catch (err) {}
      }
      if (wallDir) {
        try {
          var dataHandle = await wallDir.getFileHandle('wall-data.js');
          var dataFile = await dataHandle.getFile();
          text = await dataFile.text();
        } catch (err) {
          if (!err || err.name !== 'NotFoundError') throw err;
        }
      }

      var data = Core.parseWallData(text);
      var items = [];
      for (var i = 0; i < data.items.length; i++) {
        var raw = data.items[i] || {};
        var src = String(raw.src || '');
        if (!src) continue;
        var it = {
          id: raw.id ? String(raw.id) : newId(),
          src: src,
          title: String(raw.title || ''),
          note: String(raw.note || ''),
          tag: String(raw.tag || ''),
          w: Number(raw.w) || 0,
          h: Number(raw.h) || 0,
          added: raw.added ? String(raw.added) : today(),
          _file: null,
          _url: '',
          _saved: true,
          _missing: false
        };
        try {
          var fh = await fileHandleAt(handle, src);
          var file = await fh.getFile();
          it._url = URL.createObjectURL(file);
        } catch (err) {
          it._missing = true;
        }
        items.push(it);
      }

      revokeOldUrls();
      state.connected = true;
      state.root = handle;
      state.rootName = handle.name || '';
      state.items = items;
      state.removed = [];
      state.savedJson = Core.snapshotOf(items);

      els.welcome.hidden = true;
      els.workspace.hidden = false;
      els.compat.hidden = true;
      renderAll();
      window.scrollTo(0, 0);
      setBusy(false);
      dbSet('siteRoot', handle);
      toast('已连接站点文件夹「' + state.rootName + '」 · 共 ' + items.length + ' 张图片', 'ok');
    } catch (err) {
      setBusy(false);
      toast('读取失败：' + (err && err.message || err), 'err');
    }
  }

  async function pickFolder() {
    if (state.busy) return;
    if (!window.showDirectoryPicker) {
      showCompat('这个浏览器不支持写入本地文件夹（缺 showDirectoryPicker）。请用电脑上的 Microsoft Edge 或 Google Chrome 打开这一页；微信 / QQ 内置浏览器不行。');
      return;
    }
    if (isDirty() && !window.confirm('当前有还没保存的更改，换文件夹会丢掉它们。继续吗？')) return;
    try {
      var handle = await window.showDirectoryPicker({ id: 'yuheng-wall-site', mode: 'readwrite', startIn: 'documents' });
      await connectTo(handle);
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      toast('打开文件夹失败：' + (err && err.message || err), 'err');
    }
  }

  async function resumeLast() {
    if (state.busy) return;
    var handle = await dbGet('siteRoot');
    if (!handle) {
      els.btnResume.hidden = true;
      els.resumeHint.hidden = true;
      toast('没有记住的文件夹，请点「选择站点文件夹…」。', 'err');
      return;
    }
    await connectTo(handle);
  }

  /* ================= 界面刷新 ================= */

  function refreshChrome() {
    var dirty = isDirty();
    els.btnSave.disabled = !state.connected || state.busy || !dirty;
    els.btnDiscard.hidden = !(state.connected && dirty);

    if (!state.connected) {
      els.saveState.textContent = '未连接站点文件夹';
      els.saveState.className = 'state';
    } else if (state.busy) {
      els.saveState.textContent = '正在处理…';
      els.saveState.className = 'state is-warn';
    } else if (dirty) {
      els.saveState.textContent = '● 有未保存的更改';
      els.saveState.className = 'state is-warn';
    } else {
      els.saveState.textContent = '✓ 已保存到本地';
      els.saveState.className = 'state is-ok';
    }

    els.countLabel.textContent = '共 ' + state.items.length + ' 张';
    els.empty.hidden = !(state.connected && state.items.length === 0);
    els.cards.hidden = !state.connected || state.items.length === 0;
    els.rootLabel.textContent = '已连接站点文件夹「' + state.rootName + '」';
    els.btnPick.disabled = state.busy;
    els.dropzone.style.pointerEvents = state.busy ? 'none' : '';
    document.title = (dirty ? '● ' : '') + '图片墙管理台 · 玉衡小站';
  }

  function updateTagList() {
    var seen = {};
    var tags = [];
    state.items.forEach(function (it) {
      var t = (it.tag || '').trim();
      if (t && !seen[t]) { seen[t] = true; tags.push(t); }
    });
    ['刻晴', '细节', '游戏截图'].forEach(function (t) {
      if (!seen[t]) { seen[t] = true; tags.push(t); }
    });
    els.tagList.textContent = '';
    tags.forEach(function (t) {
      var o = document.createElement('option');
      o.value = t;
      els.tagList.appendChild(o);
    });
  }

  function makeField(labelText, control) {
    var wrap = document.createElement('div');
    wrap.className = 'field';
    var lab = document.createElement('label');
    lab.textContent = labelText;
    var id = 'sr-' + uid();
    control.id = id;
    lab.htmlFor = id;
    wrap.appendChild(lab);
    wrap.appendChild(control);
    return wrap;
  }

  function miniButton(label, act, disabled) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'mini';
    b.setAttribute('data-act', act);
    b.textContent = label;
    b.disabled = !!disabled;
    return b;
  }

  function renderCards() {
    els.cards.textContent = '';
    state.items.forEach(function (it, idx) {
      var card = document.createElement('article');
      card.className = 'card';
      card.dataset.id = it.id;

      var pic = document.createElement('div');
      pic.className = 'card__pic';
      if (it._url && !it._missing) {
        var img = document.createElement('img');
        img.src = it._url;
        img.alt = it.title || '图片预览';
        pic.appendChild(img);
      } else {
        var miss = document.createElement('div');
        miss.className = 'card__missing';
        miss.textContent = '找不到图片文件：' + it.src;
        pic.appendChild(miss);
      }
      if (!it._saved) {
        var flag = document.createElement('span');
        flag.className = 'card__flag is-new';
        flag.textContent = '新 · 待保存';
        pic.appendChild(flag);
      } else if (it._missing) {
        var flag2 = document.createElement('span');
        flag2.className = 'card__flag is-removed';
        flag2.textContent = '文件缺失';
        pic.appendChild(flag2);
      }
      card.appendChild(pic);

      var fields = document.createElement('div');
      fields.className = 'card__fields';

      var titleInput = document.createElement('input');
      titleInput.type = 'text';
      titleInput.value = it.title;
      titleInput.placeholder = '给这张图起个名字';
      titleInput.maxLength = 60;
      titleInput.setAttribute('data-field', 'title');
      fields.appendChild(makeField('标题', titleInput));

      var noteInput = document.createElement('textarea');
      noteInput.rows = 2;
      noteInput.value = it.note;
      noteInput.placeholder = '想说的话，会写在图片下面';
      noteInput.maxLength = 200;
      noteInput.setAttribute('data-field', 'note');
      fields.appendChild(makeField('一句话', noteInput));

      var tagInput = document.createElement('input');
      tagInput.type = 'text';
      tagInput.value = it.tag;
      tagInput.placeholder = '刻晴 / 细节 …';
      tagInput.maxLength = 24;
      tagInput.setAttribute('data-field', 'tag');
      tagInput.setAttribute('list', 'tagList');
      fields.appendChild(makeField('标签', tagInput));

      card.appendChild(fields);

      var tools = document.createElement('div');
      tools.className = 'card__tools';

      var meta = document.createElement('div');
      meta.className = 'card__meta';
      var idxEl = document.createElement('span');
      idxEl.className = 'card__idx';
      idxEl.textContent = '#' + (idx < 9 ? '0' : '') + (idx + 1);
      meta.appendChild(idxEl);
      var fileEl = document.createElement('span');
      fileEl.className = 'card__file';
      fileEl.title = it.src;
      fileEl.textContent = basename(it.src) + (it.w && it.h ? ' · ' + it.w + '×' + it.h : '');
      meta.appendChild(fileEl);
      if (it._url && !it._missing) {
        var view = document.createElement('a');
        view.className = 'card__link';
        view.href = it._url;
        view.target = '_blank';
        view.rel = 'noopener';
        view.textContent = '看大图 ↗';
        meta.appendChild(view);
      }
      tools.appendChild(meta);

      var btns = document.createElement('div');
      btns.className = 'card__btns';
      btns.appendChild(miniButton('↑ 前移', 'up', idx === 0));
      btns.appendChild(miniButton('↓ 后移', 'down', idx === state.items.length - 1));
      var del = miniButton('删除', 'del', false);
      del.classList.add('mini--danger');
      btns.appendChild(del);
      tools.appendChild(btns);

      card.appendChild(tools);
      els.cards.appendChild(card);
    });
  }

  function renderAll() {
    updateTagList();
    renderCards();
    refreshChrome();
  }

  function findItem(id) {
    for (var i = 0; i < state.items.length; i++) if (state.items[i].id === id) return state.items[i];
    return null;
  }

  /* ================= 图片处理 ================= */

  function loadImageSource(file) {
    return new Promise(function (resolve, reject) {
      function fallback() {
        var url = URL.createObjectURL(file);
        var img = new Image();
        img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('浏览器解不开这张图（格式不支持或文件坏了）')); };
        img.src = url;
      }
      if (typeof createImageBitmap === 'function') {
        createImageBitmap(file, { imageOrientation: 'from-image' }).then(resolve, fallback);
      } else {
        fallback();
      }
    });
  }

  async function processImage(file) {
    var type = String(file.type || '').toLowerCase();
    if (type === 'image/gif') {
      var g = await loadImageSource(file);
      return { blob: file, ext: '.gif', w: g.width || g.naturalWidth || 0, h: g.height || g.naturalHeight || 0 };
    }
    var bmp = await loadImageSource(file);
    var sw = bmp.width || bmp.naturalWidth || 0;
    var sh = bmp.height || bmp.naturalHeight || 0;
    if (!sw || !sh) throw new Error('读不到图片尺寸');
    var scale = Math.min(1, MAX_SIDE / Math.max(sw, sh));
    var cw = Math.max(1, Math.round(sw * scale));
    var ch = Math.max(1, Math.round(sh * scale));
    var canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    var ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法创建画布');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bmp, 0, 0, cw, ch);
    if (typeof bmp.close === 'function') { try { bmp.close(); } catch (err) {} }
    var blob = await new Promise(function (resolve) { canvas.toBlob(resolve, 'image/webp', WEBP_QUALITY); });
    canvas.width = 0;
    canvas.height = 0;
    if (!blob) throw new Error('浏览器压不出 WebP');
    return { blob: blob, ext: '.webp', w: cw, h: ch };
  }

  function makeFileName(ext) {
    var name;
    do {
      name = 'wall-' + Date.now().toString(36) + '-' + uid().slice(0, 4) + ext;
    } while (state.items.some(function (it) { return basename(it.src) === name; }));
    return name;
  }

  async function addFiles(fileList) {
    if (!state.connected || state.busy) return;
    var all = Array.prototype.slice.call(fileList || []);
    var files = all.filter(Core.isImageFile);
    if (!files.length) {
      toast(all.length ? '这些文件里没有能用的图片（支持 PNG / JPG / WebP / GIF / BMP / AVIF）' : '没有选到图片', 'err');
      return;
    }
    setBusy(true, '正在压缩图片 1 / ' + files.length + '…');
    var okCount = 0;
    var errs = [];
    for (var i = 0; i < files.length; i++) {
      try {
        els.busyText.textContent = '正在压缩图片 ' + (i + 1) + ' / ' + files.length + '…';
        var file = files[i];
        var res = await processImage(file);
        var name = makeFileName(res.ext);
        state.items.push({
          id: newId(),
          src: 'assets/wall/' + name,
          title: Core.guessTitle(file.name || ''),
          note: '',
          tag: '',
          w: res.w,
          h: res.h,
          added: today(),
          _file: res.blob,
          _url: URL.createObjectURL(res.blob),
          _saved: false,
          _missing: false
        });
        okCount++;
      } catch (err) {
        errs.push((files[i].name || '图片') + '：' + (err && err.message || err));
      }
    }
    setBusy(false);
    renderAll();
    if (errs.length) {
      toast('有 ' + errs.length + ' 张没加上：' + errs[0] + (okCount ? '（已添加 ' + okCount + ' 张）' : ''), 'err');
    } else {
      toast('添加了 ' + okCount + ' 张 · 填好标题后记得点「保存更改」', 'ok');
    }
  }

  function askDelete(it) {
    var name = it.title ? '「' + it.title + '」' : '这张图片';
    if (!window.confirm('把' + name + '从图片墙里删掉？\n保存更改后，图片文件也会一起删掉。')) return;
    var idx = state.items.indexOf(it);
    if (idx < 0) return;
    state.items.splice(idx, 1);
    if (it._saved && it.src && state.removed.indexOf(it.src) === -1) state.removed.push(it.src);
    if (it._url) { try { URL.revokeObjectURL(it._url); } catch (err) {} }
    renderAll();
    toast('删掉了' + name + ' · 记得点「保存更改」');
  }

  /* ================= 保存 / 放弃 ================= */

  async function saveChanges() {
    if (!state.connected || state.busy || !isDirty()) return;
    setBusy(true, '正在保存到文件夹…');
    try {
      var handle = state.root;
      var assetsDir = await handle.getDirectoryHandle('assets', { create: true });
      var wallDir = await assetsDir.getDirectoryHandle('wall', { create: true });

      var pending = state.items.filter(function (it) { return it._file && !it._saved; });
      for (var i = 0; i < pending.length; i++) {
        var it = pending[i];
        els.busyText.textContent = '正在写入图片 ' + (i + 1) + ' / ' + pending.length + '…';
        var fh = await wallDir.getFileHandle(basename(it.src), { create: true });
        var writable = await fh.createWritable();
        try {
          await writable.write(it._file);
          await writable.close();
        } catch (err) {
          try { await writable.abort(); } catch (err2) {}
          throw err;
        }
        it._saved = true;
        it._file = null;
      }

      els.busyText.textContent = '正在写入图片墙数据…';
      var data = {
        version: 1,
        updatedAt: new Date().toISOString(),
        items: state.items.map(Core.plainItem)
      };
      var dataHandle = await wallDir.getFileHandle('wall-data.js', { create: true });
      var dw = await dataHandle.createWritable();
      try {
        await dw.write(Core.serializeWallData(data));
        await dw.close();
      } catch (err) {
        try { await dw.abort(); } catch (err2) {}
        throw err;
      }

      var keep = {};
      state.items.forEach(function (it) { keep[basename(it.src)] = true; });
      for (var j = 0; j < state.removed.length; j++) {
        var name = basename(state.removed[j]);
        if (!name || keep[name]) continue;
        try { await wallDir.removeEntry(name); }
        catch (err) { if (!err || err.name !== 'NotFoundError') throw err; }
      }
      state.removed = [];
      state.savedJson = Core.snapshotOf(state.items);
      renderAll();
      toast('已保存到文件夹 ✓ 接下来：打开 GitHub Desktop，Commit → Push', 'ok');
    } catch (err) {
      toast('保存失败：' + (err && err.message || err), 'err');
    } finally {
      setBusy(false);
      refreshChrome();
    }
  }

  async function discardChanges() {
    if (!state.connected || state.busy || !isDirty()) return;
    if (!window.confirm('放弃所有还没保存的更改，重新读取文件夹里的图片墙？')) return;
    await connectTo(state.root);
  }

  async function switchFolder() {
    if (state.busy) return;
    await pickFolder();
  }

  /* ================= 事件 ================= */

  function hasFiles(e) {
    var dt = e.dataTransfer;
    if (!dt || !dt.types) return false;
    return Array.prototype.indexOf.call(dt.types, 'Files') !== -1;
  }

  function wireEvents() {
    els.btnPick.addEventListener('click', pickFolder);
    els.btnResume.addEventListener('click', resumeLast);
    els.btnSwitch.addEventListener('click', switchFolder);
    els.btnSave.addEventListener('click', saveChanges);
    els.btnDiscard.addEventListener('click', discardChanges);

    els.dropzone.addEventListener('click', function () {
      if (!state.busy) els.fileInput.click();
    });
    els.dropzone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!state.busy) els.fileInput.click();
      }
    });
    els.fileInput.addEventListener('change', function () {
      var files = Array.prototype.slice.call(els.fileInput.files || []);
      els.fileInput.value = '';
      if (files.length) addFiles(files);
    });

    els.cards.addEventListener('input', function (e) {
      var field = e.target && e.target.getAttribute && e.target.getAttribute('data-field');
      if (!field) return;
      var card = e.target.closest('.card');
      if (!card) return;
      var it = findItem(card.dataset.id);
      if (!it) return;
      it[field] = e.target.value;
      refreshChrome();
    });

    els.cards.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var card = btn.closest('.card');
      if (!card) return;
      var it = findItem(card.dataset.id);
      if (!it) return;
      var act = btn.getAttribute('data-act');
      var idx = state.items.indexOf(it);
      if (act === 'up' && idx > 0) {
        state.items.splice(idx, 1);
        state.items.splice(idx - 1, 0, it);
        renderAll();
      } else if (act === 'down' && idx < state.items.length - 1) {
        state.items.splice(idx, 1);
        state.items.splice(idx + 1, 0, it);
        renderAll();
      } else if (act === 'del') {
        askDelete(it);
      }
    });

    document.addEventListener('paste', function (e) {
      if (!state.connected || state.busy) return;
      var cd = e.clipboardData;
      if (!cd) return;
      var files = [];
      if (cd.files && cd.files.length) {
        files = Array.prototype.slice.call(cd.files);
      } else if (cd.items) {
        for (var i = 0; i < cd.items.length; i++) {
          if (String(cd.items[i].type || '').indexOf('image/') === 0) {
            var f = cd.items[i].getAsFile();
            if (f) files.push(f);
          }
        }
      }
      files = files.filter(Core.isImageFile);
      if (files.length) {
        e.preventDefault();
        addFiles(files);
      }
    });

    var dragDepth = 0;
    window.addEventListener('dragenter', function (e) {
      if (!state.connected || state.busy || !hasFiles(e)) return;
      e.preventDefault();
      dragDepth++;
      els.dropOverlay.hidden = false;
    });
    window.addEventListener('dragover', function (e) {
      if (!state.connected || state.busy || !hasFiles(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    });
    window.addEventListener('dragleave', function (e) {
      if (!state.connected || !hasFiles(e)) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) els.dropOverlay.hidden = true;
    });
    window.addEventListener('drop', function (e) {
      if (!state.connected || state.busy || !hasFiles(e)) return;
      e.preventDefault();
      dragDepth = 0;
      els.dropOverlay.hidden = true;
      var files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length) addFiles(files);
    });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 's') {
        if (state.connected) {
          e.preventDefault();
          if (!els.btnSave.disabled) saveChanges();
        }
      }
    });

    window.addEventListener('beforeunload', function (e) {
      if (isDirty()) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    });
  }

  /* ================= 启动 ================= */

  async function init() {
    wireEvents();
    if (!window.showDirectoryPicker) {
      showCompat('这个浏览器不支持「写入本地文件夹」的 File System Access API（缺 showDirectoryPicker）。请用电脑上的 Microsoft Edge 或 Google Chrome 打开这一页；微信 / QQ 内置浏览器不行。');
      els.btnPick.disabled = true;
      els.pickHint.textContent = '需要 Edge / Chrome 桌面版 · 只在你电脑本地读写';
    }
    refreshChrome();

    try {
      var handle = await dbGet('siteRoot');
      if (handle && handle.name) {
        els.btnResume.hidden = false;
        els.btnResume.textContent = '继续上次的文件夹「' + handle.name + '」';
        els.resumeHint.hidden = false;
        els.resumeHint.textContent = '上次连的是「' + handle.name + '」文件夹；继续时浏览器会再问一次授权，点「允许」就行。';
      }
    } catch (err) {}
  }

  init();
})();
