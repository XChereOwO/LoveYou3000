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

## 如何修改为自己的内容

全部展示内容集中在 `src/config/site.ts` 一个文件里：

- `siteTitle`：网站名称（也显示在浏览器标签页上）。
- `coupleNames`：双方昵称。
- `declaration`：一句恋爱宣言。
- `relationshipStart`：恋爱开始时间。**必须带时区**，格式如
  `2024-01-01T00:00:00+08:00`（+08:00 表示北京时间）。
  不带时区或格式无效时，页面会显示配置错误提示，不显示错误计时。

保存后开发服务器会自动刷新页面。

## 停止开发服务器

在运行 `pnpm dev` 的终端里按 `Ctrl+C` 即可。

## 技术栈

Vite + React + TypeScript + pnpm，无其他运行时依赖。
