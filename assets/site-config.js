/* 玉衡小站 · 站点配置
   改完保存、推上线即可生效，不用动 index.html。
   window.YUHENG_CONFIG = { ... }; 缺省字段会自动用默认值。 */
window.YUHENG_CONFIG = {
  /* ---------- 留言板（giscus · GitHub Discussions） ---------- */
  giscus: {
    /* 把下面两项填上并改成 true，留言板就会在「留言板」那一节自动出现。
       怎么拿：打开 https://giscus.app/zh-CN ，输入 jiuzeyuli/- ，选 Discussion 分类，
       页面底部会生成一段带 data-repo-id / data-category-id 的 <script>，把值抄过来即可。
       前提：仓库 Settings → Features 里勾上 Discussions，并安装 giscus App。 */
    enabled: false,
    repo: 'jiuzeyuli/-',
    repoId: '',        // 例：R_kgDOxxxxxxx（来自 giscus.app 生成的代码 data-repo-id）
    category: 'Announcements',   // 想用别的分类就改这里
    categoryId: '',    // 例：DIC_kwDOxxxxxxx（来自 giscus.app 生成的代码 data-category-id）
    mapping: 'pathname',   // pathname | url | title | og:title
    /* 留言板严格程度：0 宽松（GitHub 账号即可）| 1 仅仓库成员/贡献者 | 2 仅标题含特定词 | 3 仅标题匹配 */
    strict: 0
  },

  /* 今日签：默认按日期固定，每天零点换签；改成 false 则每次打开都随机 */
  sign: {
    byDate: true
  }
};
