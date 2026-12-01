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

![玉衡小站 · 首页预览](assets/preview.jpg)

---

## 项目简介

「玉衡小站」是给**刻晴**做的粉丝主页，也是我（九沢御璃）放在 GitHub Pages 上的一方小天地。

整站是**一个 `index.html` + 一组图片**：没有框架、没有构建步骤、没有外部 CDN，
下载下来直接双击就能看。设计上走「夜色璃月」的路子 —— 雷元素的紫、玉衡的淡金、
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
| **05 找我玩** | B 服 / 官服 UID、B 站、仓库、本站 | 一键复制 UID、生日倒计时 |
| **页脚** | 「以雷为名 · 以剑为誓」 | 印章式落款 |

## 亮点

- **零依赖单文件**：HTML / CSS / JS 全部内联在 `index.html`，不引任何 CDN，断网也能开。
- **自己的主题**：一份 CSS 变量控制全部配色与字体，改几行就是另一个人的小站。
- **会呼吸的背景**：Canvas 绘制缓慢上升的「雷尘」，页面在后台时自动暂停，省电。
- **克制的手感**：光标柔光、立绘视差、滚动揭示、印章落款、切页淡入 —— 都做了 `prefers-reduced-motion` 降级。
- **真的能读**：语义化标签、跳过导航链接、`aria` 属性、可见的键盘焦点、灯箱可用 `Esc` 关闭。
- **图片有分寸**：原图 7.7MB，站内实际加载的 WebP 合计约 **0.75MB**，首屏约 300KB。
- **响应式**：390px 手机到 1440px+ 桌面逐档调过，不是简单缩放。

## 技术细节

| 部分 | 实现 |
| :-- | :-- |
| 结构与样式 | 原生 HTML + CSS（自定义属性 / `clamp()` / `aspect-ratio` / 网格与弹性布局） |
| 字体 | 纯系统字体栈：宋体（标题）、楷体（纸笺）、微软雅黑 / 苹方（正文），不下载字体文件 |
| 动效 | CSS 动画 + `requestAnimationFrame` Canvas + `IntersectionObserver` 滚动揭示 |
| 交互 | 原生 JS：语录轮播、复制（含 `execCommand` 降级）、灯箱、倒计时、移动端菜单 |
| 适配 | 三档断点（1024 / 640），灯箱与导航在触屏下的点击目标 ≥ 44px |
| 部署 | GitHub Pages（纯静态，无构建） |

## 目录结构

```text
.
├── index.html                  # 整站：结构 + 样式 + 脚本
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
│   └── apple-touch-icon.png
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

## 更新日志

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
