/**
 * 站点配置文件 —— 整个网站展示的文字和日期都在这里修改。
 *
 * 使用方法：
 * 1. 修改下面的示例内容，保存后开发服务器会自动刷新页面。
 * 2. relationshipStart 必须写成"带时区的完整时间"，格式：
 *    YYYY-MM-DDTHH:MM:SS+08:00（+08:00 表示北京时间）。
 *    如果不写时区部分，页面会显示配置格式错误提示。
 */

/** 网站的展示配置。 */
export interface SiteConfig {
  /** 网站名称，显示在首页顶部和浏览器标签页标题上。 */
  siteTitle: string
  /** 双方昵称，按 [甲, 乙] 的顺序填写。 */
  coupleNames: [string, string]
  /** 首页展示的一句恋爱宣言。 */
  declaration: string
  /** 在一起的开始时间，必须带时区，例如 2024-01-01T00:00:00+08:00。 */
  relationshipStart: string
}

/** ↓↓↓ 在这里修改你们自己的内容 ↓↓↓ */
export const siteConfig: SiteConfig = {
  siteTitle: '示例情侣空间',
  coupleNames: ['示例昵称A', '示例昵称B'],
  declaration: '这里写你们的一句恋爱宣言。',
  relationshipStart: '2024-01-01T00:00:00+08:00',
}
