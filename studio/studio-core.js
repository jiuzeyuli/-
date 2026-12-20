/* 玉衡小站 · 图片墙管理台 · 纯函数核心
   浏览器里挂到 window.StudioCore；Node 里可以 require() 出来做测试。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.StudioCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DATA_HEADER = '/* 玉衡小站 · 图片墙数据\n' +
    '   由「图片墙管理台」(studio.html) 自动生成，也可以直接手改。\n' +
    '   字段：id 标识 / src 图片路径 / title 标题 / note 一句话 / tag 标签 / w,h 原图宽高 / added 收录日期 */\n';

  /* 从 wall-data.js 的文本里取出对象。允许整份文件就是一段 JSON。 */
  function parseWallData(text) {
    if (!text || !String(text).trim()) return { version: 1, items: [] };
    var src = String(text);
    var marker = src.indexOf('YUHENG_WALL');
    var eq = src.indexOf('=', marker >= 0 ? marker : 0);
    var start = src.indexOf('{', eq >= 0 ? eq : 0);
    var end = src.lastIndexOf('}');
    if (start < 0 || end <= start) throw new Error('wall-data.js 里找不到数据对象 { … }');
    var obj;
    try { obj = JSON.parse(src.slice(start, end + 1)); }
    catch (err) { throw new Error('wall-data.js 不是合法的 JSON：' + err.message); }
    if (!obj || !Array.isArray(obj.items)) throw new Error('wall-data.js 里缺少 items 数组');
    return obj;
  }

  function serializeWallData(data) {
    return DATA_HEADER + 'window.YUHENG_WALL = ' + JSON.stringify(data, null, 2) + ';\n';
  }

  /* 只保留会被写进 wall-data.js 的字段，顺序固定，方便做「有没有改动」的比较。 */
  function plainItem(it) {
    return {
      id: it.id || '',
      src: it.src || '',
      title: it.title || '',
      note: it.note || '',
      tag: it.tag || '',
      w: Number(it.w) || 0,
      h: Number(it.h) || 0,
      added: it.added || ''
    };
  }

  function snapshotOf(items) {
    return JSON.stringify((items || []).map(plainItem));
  }

  /* 从文件名猜一个标题；Screenshot_2026… / 微信图片_… 这类没有意义的名字就留空。 */
  function guessTitle(name) {
    var base = String(name || '')
      .replace(/\.[^.]+$/, '')
      .replace(/[_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!base) return '';
    if (/^(screenshot|screen\s*shot|image|img|photo|untitled|clipboard|wx\s*camera|mmexport|qq|wx|微信图片|截屏|屏幕截图)[\s\d._-]*$/i.test(base)) return '';
    if (/^[0-9a-f]{16,}$/i.test(base)) return '';
    return base.length > 36 ? base.slice(0, 36) + '…' : base;
  }

  function isImageFile(file) {
    if (!file) return false;
    var t = String(file.type || '').toLowerCase();
    if (t && t !== 'image/svg+xml') return t.indexOf('image/') === 0;
    return /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(file.name || '');
  }

  return {
    parseWallData: parseWallData,
    serializeWallData: serializeWallData,
    plainItem: plainItem,
    snapshotOf: snapshotOf,
    guessTitle: guessTitle,
    isImageFile: isImageFile
  };
});
