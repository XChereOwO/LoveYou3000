/** 网站的展示配置，结构与 src/config/site.json 保持一致。 */
export interface SiteConfig {
  /** 网站名称，显示在首页顶部和浏览器标签页标题上。 */
  siteTitle: string
  /** 双方昵称，按 [甲, 乙] 的顺序填写。 */
  coupleNames: string[]
  /** 首页展示的一句恋爱宣言。 */
  declaration: string
  /** 在一起的开始时间，必须带时区，例如 2024-01-01T00:00:00+08:00。 */
  relationshipStart: string
}
