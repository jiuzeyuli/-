<div align="center">

# 刻晴 · 玉衡小站

**霆霓快雨 · 玉衡星**

一个为刻晴做的个人向主页 —— 收着她的剑光、她的认真，
和那句「你亲手做的耳坠？十分精巧的造型呢。」

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-online-b48fe0?style=flat-square&logo=github&logoColor=white)](https://jiuzeyuli.github.io/-/)
[![Responsive](https://img.shields.io/badge/responsive-390%E2%80%931440-9a6cf0?style=flat-square)](https://jiuzeyuli.github.io/-/)
[![No deps](https://img.shields.io/badge/dependencies-0-e6c887?style=flat-square)](https://jiuzeyuli.github.io/-/)

[在线预览](https://jiuzeyuli.github.io/-/) · [B 站](https://space.bilibili.com/415854359) · [原神](https://ys.mihoyo.com/)

</div>

> **v2.3 上新**：每天一句刻晴的「**今日签**」、可以生成认证卡片的「**刻晴小问答**」、图片墙「**随便逛一张**」、以及留言板（留言板块已就位，等你按下方步骤开启 GitHub Discussions）。

![玉衡小站 · 首页预览](assets/preview.jpg)

---

## 项目简介

「玉衡小站」是给**刻晴**做的粉丝主页，也是我（九沢御璃）放在 GitHub Pages 上的一方小天地。

主页是**一个 `index.html` + 一组图片**：没有框架、没有构建步骤、没有外部 CDN，
下载下来直接双击就能看。图片墙的管理台单独放在 `studio.html`，同样零依赖。
设计上走「夜色璃月」的路子 —— 雷元素的紫、玉衡的淡金、
一页手写体纸笺、一枚朱红印章，配上缓慢流动的雷尘和落花。

> 「她不相信天意，只相信自己手里的剑。」

## 在线预览

**<https://jiuzeyuli.github.io/-/>**

> 手机、平板、桌面都做过适配；支持键盘操作与「减少动态效果」偏好。

## 页面导览

| 区块 | 内容 | 小细节 |
| :-- | :-- | :-- |
| **序 · 立绘** | 刻晴、霆霓快雨、玉衡星 | 视差光晕、旋转雷环、悬停倾斜、漂浮花瓣 |
| **01 档案** | 人物小传、称号 / 神之眼 / 命之座 / 声优等 | 手写体资料卡、雷元素徽记水印 |
| **02 语录** | 四段台词轮播 | 自动播放 + 短线切页，悬停暂停 |
| **03 来信** | 刻晴的生日来信 + 我写给她的话 | 纸笺质感、朱印落款、楷体贴文 |
| **04 图集** | 官方贺图 + 耳坠 / 神情 / 金饰三张细节 | 点击看大图，图片懒加载 |
| **05 图片墙** | 站长自己收的刻晴留影（数据来自 `assets/wall/wall-data.js`） | 标签筛选、灯箱 ← → 翻页、下载原图、**「随便逛一张」随机看大图**、**站长可在网页里直接上传 / 编辑 / 删除** |
| **06 今日签** | 每天一句刻晴的话，配朱红小印 | 同一天固定同一签，零点自动换签；可「再抽一签」、可「复刻」到剪贴板 |
| **07 刻晴小问答** | 十道选择题：称号、命之座、战斗、信念、设定 | 一题一解析，答完给称号，可生成 1080×1440 的认证卡片保存或分享成绩 |
| **08 留言板** | GitHub Discussions 留言（giscus） | 访客不用登录也能看；留言要登录 GitHub。配置入口在 `assets/site-config.js` |
| **09 找我玩** | B 服 / 官服 UID、B 站、仓库、本站 | 一键复制 UID、生日倒计时 |
| **页脚** | 「以雷为名 · 以剑为誓」 | 印章式落款 |

## 亮点

- **零依赖单文件**：HTML / CSS / JS 全部内联在 `index.html`，不引任何 CDN，断网也能开。
- **自己的主题**：一份 CSS 变量控制全部配色与字体，改几行就是另一个人的小站。
- **会呼吸的背景**：Canvas 绘制缓慢上升的「雷尘」，页面在后台时自动暂停，省电。
- **克制的手感**：光标柔光、立绘视差、滚动揭示、印章落款、切页淡入 —— 都做了 `prefers-reduced-motion` 降级。
- **真的能读**：语义化标签、跳过导航链接、`aria` 属性、可见的键盘焦点、灯箱可用 `Esc` 关闭。
- **图片有分寸**：原图 7.7MB，站内实际加载的 WebP 合计约 **0.75MB**，首屏约 300KB。
- **图片墙自己打理**：配套 `studio.html` 管理台，加图 / 删图 / 改标题和标签 / 调顺序，图片自动压成 WebP。
- **响应式**：390px 手机到 1440px+ 桌面逐档调过，不是简单缩放。

## 技术细节

| 部分 | 实现 |
| :-- | :-- |
| 结构与样式 | 原生 HTML + CSS（自定义属性 / `clamp()` / `aspect-ratio` / 网格与弹性布局） |
| 字体 | 纯系统字体栈：宋体（标题）、楷体（纸笺）、微软雅黑 / 苹方（正文），不下载字体文件 |
| 动效 | CSS 动画 + `requestAnimationFrame` Canvas + `IntersectionObserver` 滚动揭示 |
| 交互 | 原生 JS：语录轮播、复制（含 `execCommand` 降级）、灯箱、倒计时、移动端菜单 |
| 适配 | 三档断点（1024 / 640），灯箱与导航在触屏下的点击目标 ≥ 44px |
| 图片墙 | 数据在 `assets/wall/wall-data.js`；`studio.html` 用 File System Access API 读写本地文件夹 |
| 部署 | GitHub Pages（纯静态，无构建） |

## 目录结构

```text
.
├── index.html                  # 主页：结构 + 样式 + 脚本
├── studio.html                 # 图片墙管理台（加图 / 删图 / 改字 / 排序）
├── assets/site-config.js       # 站点配置（留言板 giscus 等）
├── studio/
│   ├── studio.css              # 管理台样式
│   ├── studio-core.js          # 读写 wall-data.js 的纯函数
│   └── studio.js               # 管理台交互与图片压缩
├── README.md
├── assets/
│   ├── keqing-1600.webp        # 主视觉（1600px，视网膜屏）
│   ├── keqing-900.webp         # 主视觉（移动端 / 小屏）
│   ├── detail-earring.webp     # 图集细节：耳坠
│   ├── detail-face.webp        # 图集细节：神情
│   ├── detail-hairpin.webp     # 图集细节：金饰
│   ├── og-cover.jpg            # 分享卡片（1200×630）
│   ├── preview.jpg             # 本 README 的预览图
│   ├── favicon.svg             # 站点图标
│   ├── apple-touch-icon.png
│   └── wall/                   # 图片墙
│       ├── wall-data.js        # 图片墙数据（由 studio.html 生成，也可手改）
│       └── keqing-*.webp       # 图片墙里的图片
└── ScreenShot/
    └── keqing-art.jpg          # 官方贺图原图存档（5120×5120）
```

## 本地预览

直接双击 `index.html` 即可。

想更接近线上环境（或想测试复制 UID 的剪贴板 API），起一个静态服务器：

```bash
# Python 3
python -m http.server 8000

# 或者 Node
npx serve .
```

然后打开 <http://localhost:8000>。

> 剪贴板 API 只在安全上下文（https / localhost）开放；`file://` 打开时页面会降级到 `execCommand`，
> 个别浏览器仍可能拒绝复制，此时手动选中 UID 即可。线上与本地服务器方式一切正常。

## 自定义指南

整站只有一份文件，改起来很直接。

### 1. 换成你自己的信息

搜索这些关键词即可定位：

| 想改什么 | 搜索 |
| :-- | :-- |
| 站主名字 | `九沢御璃` |
| B 服 UID | `502478939` |
| 官服 UID | `121357242` |
| B 站主页 | `space.bilibili.com/415854359` |
| 仓库地址 | `github.com/jiuzeyuli` |
| 站长寄语 | `写给刻晴` |
| 页脚署名 | `玉衡小站` |

### 2. 换主题色

所有颜色都在 `:root` 里：

```css
:root{
  --ink:#08040e;        /* 底色 */
  --violet:#a97cf5;     /* 雷紫 */
  --lilac:#e8ddff;      /* 浅紫 */
  --gold:#e6c887;       /* 淡金 */
  --text:#efe9f8;       /* 正文 */
  --muted:#a99bbf;      /* 次要文字 */
  --serif:"Songti SC","STSong","Noto Serif SC","SimSun",serif;
  --kai:"Kaiti SC","STKaiti","KaiTi","楷体",serif;
  --sans:"PingFang SC","MiSans","Microsoft YaHei",system-ui,sans-serif;
}
```

改 `--violet` 就能换掉主调；辉光、渐变里还有几处 `rgba(169,124,245,…)` 的雷紫，想换得彻底的话一并搜一下 `169,124,245`。想换整套气质，就动 `--serif / --kai` 两个字体栈。

### 3. 改语录

在 `<script>` 里找到 `quotes` 数组：

```js
var quotes = [
  { text: '我是刻晴，璃月七星中的「玉衡」。', tag: '初次见面', src: '游戏内文本' },
  // …
];
```

数量随意，圆点会自动生成；轮播间隔是 `restartTimer()` 里的 `7000`（毫秒）。

### 4. 改生日倒计时

```js
var target = new Date(y, 10, 20);   // 10 是「11 月」，20 是 11 月 20 日
```

### 5. 换图

把 `assets/` 里同名文件替换即可，推荐 **WebP、正方形、1600×1600**：

- 主视觉：`keqing-1600.webp` / `keqing-900.webp`（两份同图不同分辨率）
- 图集细节：`detail-*.webp`（建议 2.5:1 横图）
- 分享卡片：`og-cover.jpg`（1200×630）
- 图标：`favicon.svg`、`apple-touch-icon.png`

> 若改用 PNG/JPG，记得同步修改 `index.html` 里的文件名。

## 自己打理图片墙

主页的「图片墙」不是写死在 `index.html` 里的，而是读取 `assets/wall/wall-data.js`。
两种打理方式，任选：

### 方式一：直接在网页里上传（推荐）

打开 <https://jiuzeyuli.github.io/-/> → 图片墙标题旁的「**站长入口**」。第一次要在弹窗里粘一次 GitHub 令牌
（只存在你这台设备的浏览器里）：

1. 点弹窗里的链接去 GitHub 新建 **Fine-grained token**（Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token）。
2. Repository access → Only select repositories → 只勾 `jiuzeyuli/-`。
3. Repository permissions → Contents → **Read and write**；Generate token 后把 `github_pat_…` 粘进来，点「连接 GitHub」。
4. 连上后按钮变成「站长模式 · 已连接」：
   - 弹窗里点「＋ 上传图片」选图，或直接 `Ctrl + V` 粘截图；浏览器自动压成 WebP（最长边 1600px）并提交；
   - 每张图下面出现「编辑 / ↑ / ↓ / 删除」；
   - 改动会直接提交到 `jiuzeyuli/-` 的 `main`，GitHub Pages 约 1–2 分钟后更新，页面里的图片墙会立刻先变。
5. 换台设备、或退出站长模式后，再粘一次令牌就好；不用了随时点「退出站长模式」清掉本地令牌。

> 访客不用登录：点开图片就能「下载原图 ↓」。上传、删除、编辑只有站长模式才有。
> 站长模式走 GitHub Contents API，令牌只需要这一个仓库的 Contents 读写权限；令牌不会发给别人，只保存在本机浏览器。
> 如果图片墙被删空，从页脚的「图片墙管理」进站长入口。

### 方式二：本地管理台（备用）

不用令牌，打开根目录的 `studio.html`（推荐用 Edge 或 Chrome 桌面版）：

1. 点「选择站点文件夹…」，选这个 `-` 文件夹（里面有 `index.html` 的那个），浏览器会请求一次读写权限；
   下次再打开时会出现「继续上次的文件夹」，点一下重新授权即可。
2. 在管理台里：
   - **添加图片**：点「添加图片」或把图片拖进来，也可以直接 `Ctrl + V` 粘贴截图；
     浏览器会自动把它们压成 WebP（最长边 1600px），以 `wall-*.webp` 存进 `assets/wall/`。
   - **改字**：给每张图填「标题」「一句话」「标签」。标签会变成主页上的筛选按钮（「全部 / 刻晴 / 细节 …」）。
   - **调顺序**：每张卡片下方有「↑ 前移」「↓ 后移」。
   - **删图**：点「删除」并确认；点过「保存更改」后，图片文件也会一起从 `assets/wall/` 删掉。
3. 改完点右上角 **保存更改**（`Ctrl + S` 也行）——它只把改动写进你电脑上的这个文件夹。
4. 打开 **GitHub Desktop** → 左侧选仓库 `jiuzeyuli/-` → 填一句 Summary → **Commit to main** → **Push origin**，
   等 1–2 分钟刷新线上站点即可。

> 小提醒：没点「保存更改」之前都能用「放弃更改」回到上次保存的样子；有未保存改动时关页面，浏览器会拦一下。
>
> `wall-data.js` 本身是一个给浏览器读的 JS 文件（`window.YUHENG_WALL = { … }`），里面的
> `items` 每项字段是：`id`（标识）、`src`（图片路径，如 `assets/wall/xxx.webp`）、
> `title`（标题）、`note`（一句话）、`tag`（标签）、`w` / `h`（原图宽高）、`added`（收录日期）。
> 也可以手动改它；新增图片记得也把图片文件放进 `assets/wall/`。

## 部署到 GitHub Pages

本站就托管在 GitHub Pages 上，改完推上去即可：

1. 打开仓库 **Settings → Pages**；
2. **Source** 选 `Deploy from a branch`；
3. **Branch** 选 `main`，目录选 `/ (root)`，保存；
4. 等 1–2 分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。

> 仓库名是 `-` 时，网址形如 `https://jiuzeyuli.github.io/-/`，属正常现象。
> 若页面 404，多半是刚推送还没构建完，或 Pages 源没有指向 `main`。

## 一起玩

| 服务器 | UID |
| :-- | --: |
| B 服 | **502478939** |
| 官服 | **121357242** |

打本、钓鱼、看风景、拍照都行 —— 只要不催，我大概都会到。

- B 站：<https://space.bilibili.com/415854359>
- 本站：<https://jiuzeyuli.github.io/-/>
- GitHub：<https://github.com/jiuzeyuli/->
- 原神：<https://ys.mihoyo.com/>

## 版权与声明

- 本站为**粉丝作品**，与米哈游无关，也不代表官方立场。
- 角色「刻晴」、《原神》名称及站内使用的角色美术素材，版权归 **miHoYo / HoYoverse** 所有。
- 站内文案（人物小传、寄语等）为个人整理与创作；台词部分整理自游戏内文本，标注为「粉丝转述」的条目已注明。
- 页面代码可自由参考、修改，请勿用于商业用途，也不要移除版权声明。

## 开启留言板（一次就好）

留言板用 **giscus** 接 GitHub Discussions，不需要服务器、不占仓库文件，留言都存进你自己仓库的 Discussions 里。目前代码已经就位，只差在 GitHub 上点两下：

1. 打开仓库 [Settings → Features](https://github.com/jiuzeyuli/-/settings)，勾上 **Discussions**。
2. 打开 [giscus App](https://github.com/apps/giscus) 点 Install，只授权 `jiuzeyuli/-`。
3. 打开 <https://giscus.app/zh-CN>，仓库填 `jiuzeyuli/-`，分类选一个（默认 `Announcements`），把生成的 `data-repo-id`、`data-category-id` 抄下来。
4. 打开 `assets/site-config.js`，把两个值填进 `giscus.repoId` / `giscus.categoryId`，`enabled` 改成 `true`，保存、推送，1–2 分钟后留言板就会出现。

没配置之前，页面上「留言板」那一节会显示开启指引，不会报错也不会拖慢页面。

## 更新日志

### 2026-12-29 · v2.3
- 新增「**06 今日签**」：每天按日期从 27 条签里固定抽一句刻晴的话，配朱红小印与「第 N 签」编号，零点自动换签；可「再抽一签」（当天不重复）与「复刻」到剪贴板；文案按出处标注：游戏原文 2 条（初识语音、生日来信）、流传原话大意 3 条（标「转述」）、小站仿刻晴语气写的寄语 22 条（标「本站寄语 · 仿刻晴语气」，不是官方台词）；
- 新增「**07 刻晴小问答**」：12 题题库每轮抽 10 题、选项打乱，答完即时判定并给出解析；按分数给 5 档称号（玉衡星亲传弟子 / 雾海巡侠 / 玉衡星小跟班 / 璃月港路人 / 初来乍到的旅行者）；可一键用 Canvas 生成 1080×1440 认证卡片（保存 PNG）或复制成绩；
- 图片墙新增「**随便逛一张**」：在当前标签下随机挑一张直接开灯箱，连点会避开刚才那张；
- 新增「**08 留言板**」板块：giscus（GitHub Discussions）留言模块，配置集中在 `assets/site-config.js`；未配置时显示开启指引；
- 导航新增「问答」「留言」；区块编号顺延（今日签 06、小问答 07、留言板 08、找我玩 09）；页脚不变；
- 本次为纯前端改动，不新增依赖；原站长模式、图片墙管理台照常可用。

### 2026-12-21 · v2.2.1
- 修复站长模式里上传 / 编辑的提示被弹窗遮住的问题：提示条（toast）提到最上层，并在站长面板里保留最后一条结果或错误信息；
- 上传失败时直接显示原因（例如令牌的 Contents 要 Read and write、令牌过期、网络等），不再一闪而过；
- 较长的提示会多停留几秒。

### 2026-12-21 · v2.2
- 新增网页端「站长模式」：在线上主页点「站长入口」，粘一次 GitHub Fine-grained token 后，可直接在网页里上传图片（自动压 WebP）、编辑标题/一句话/标签、上移下移、删除；走 GitHub Contents API 提交到 `main`，Pages 约 1–2 分钟更新；
- 灯箱新增「下载原图 ↓」；
- 图片墙卡片下方在站长模式下显示「编辑 / ↑ / ↓ / 删除」；
- 站长模式支持 `Ctrl + V` 粘截图上传；令牌只保存在本机浏览器，可随时退出；
- README 更新站长模式使用步骤。

### 2026-12-21 · v2.1
- 新增「05 图片墙」区块，首批 4 张刻晴留影；支持标签筛选、灯箱 ← → 翻页、计数、触屏滑动；
- 新增图片墙管理台 `studio.html` + `studio/`：加图（点选 / 拖拽 / 粘贴截图）、删图、改标题·一句话·标签、上下移动排序，自动压 WebP 并写回 `assets/wall/`；
- 灯箱升级：多图切换、页码、键盘方向键、Esc、触屏左滑右滑（原图集仍为单张查看）；
- 导航新增「图片墙」，原「找我玩」编号顺延为 06；页脚新增「图片墙管理」入口；
- README 补充图片墙维护说明。

### 2026-12-01 · v2.0
- 整站重写：夜色璃月主题、单文件架构；
- 新增生日来信、图集灯箱、UID 一键复制、生日倒计时；
- 新增移动端菜单、滚动揭示、雷尘粒子、光标柔光；
- 图片统一转 WebP，并生成分享卡片与站点图标；
- 重写本 README。

### 2024 · v1.0
- 最初的页面：一句「超级喜欢刻晴」，一张官方贺图，几个链接。

## 致谢

- **刻晴** —— 玉衡星，天街巡游。
- **miHoYo / HoYoverse** —— 创造了提瓦特。
- 来过这个小站的每一个人。

<div align="center">

**以雷为名 · 以剑为誓**

</div>
