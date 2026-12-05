# LoveYou300 情侣空间

一个可复用的情侣空间网页：通过修改一个配置文件即可换成你们自己的昵称、宣言和计时。

## 如何运行

1. 安装依赖（需要 Node.js 20+ 和 pnpm）：

   ```sh
   pnpm install
   ```

2. 启动开发服务器：

   ```sh
   pnpm dev
   ```

   默认访问 <http://localhost:5210>；如果端口被占用，会自动换一个可用端口，以命令行输出为准。

3. 构建生产版本：

   ```sh
   pnpm build
   ```

4. 本地预览构建结果：

   ```sh
   pnpm preview
   ```

## 页面与导航

- 首页（`#/`）：昵称、宣言和恋爱计时器。
- "关于本站"（`#/about/site`）与"关于我们"（`#/about/us`）：占位页，内容以后再填。
- 左下角圆形玻璃按钮（A）有两种打开方式：
  - 短按：展开 / 收起导航子按钮，点击子按钮进入对应页面；
  - 长按：按住并拖到某个子按钮上（它会放大），松开直接进入该页面。
- 按 `Esc` 或点击空白处收起导航；键盘 Tab 也可以聚焦导航按钮和子按钮。

## 如何修改为自己的内容

全部展示内容集中在 `src/config/site.json` 一个文件里（用任何文本编辑器都能打开编辑）：

- `siteTitle`：网站名称（也显示在浏览器标签页上）。
- `coupleNames`：双方昵称，按 `["昵称A", "昵称B"]` 顺序填写。
- `declaration`：一句恋爱宣言。
- `relationshipStart`：恋爱开始时间。**必须带时区**，格式如
  `2024-01-01T00:00:00+08:00`（+08:00 表示北京时间）。
  不带时区或格式无效时，页面会显示配置错误提示，不显示错误计时。
- `background`：背景设置。填 `"white"`（或省略）为纯白背景；填 `"XC"`
  使用内置的渐变背景；填 `#RRGGBB` 颜色值为纯色背景；填图片地址
  （http(s) 链接、相对/根路径或 data: URL）为图片背景。
- `fireworks`：填 `true` 开启烟花背景动画，`false` 关闭。省略时默认开启。

同目录下还有两个配套文件，一般无需修改：

- `site.example.json`：默认模板，适合把项目分享给别人时从它开始改。
- `site.schema.json`：给编辑器的字段提示文件（JSON Schema），在支持它的编辑器
  （如 VS Code）里填写时会有字段名提示和格式校验。

保存后开发服务器会自动刷新页面。

## 添加新页面

页面集中在 `src/pages/registry.ts` 里注册：

1. 在 `pages` 数组里加一个 `post` 类型的条目：`id`、`path`（以 `#/` 开头的
   哈希地址）、`title`（标签页标题）以及可选的 `nav`（`label` 导航名称、
   `icon` 图标的 Font Awesome class，如 `"fa-solid fa-star"`）。
2. 带有 `nav` 的页面会自动出现在左下角导航的子按钮里，无需改导航代码。

## 停止开发服务器

在运行 `pnpm dev` 的终端里按 `Ctrl+C` 即可。

## 技术栈

Vite + React + TypeScript + pnpm；运行时依赖为 react、react-dom、
liquid-glass-react（液态玻璃视觉效果）、@fortawesome/fontawesome-free（图标）。
