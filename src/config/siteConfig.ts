/** 烟花特效的细分配置。 */
export interface FireworksConfig {
  /** 是否自动放烟花，缺省 true。 */
  auto?: boolean
  /** 点按页面时是否在点按处召唤烟花，缺省 true。 */
  tapToSummon?: boolean
}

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
  /**
   * 全局背景。缺省或 "white" 为纯白；"XC" 为内置渐变齿轮背景；
   * "#RRGGBB" 十六进制色号；其他值视为图片 URL。
   */
  background?: string
  /**
   * 烟花特效开关：true 全部开启，false 全部关闭；
   * 或用对象细分 { auto, tapToSummon }。缺省为 true。
   */
  fireworks?: boolean | FireworksConfig
  /**
   * 导航心电图连线是否滚动（动态）。缺省为 true；
   * false 时显示上一版的静态波形线（细线、不动画）。
   */
  dynamicEcg?: boolean
}

/** 解析 fireworks 配置：布尔值视为两个开关同时开/关；缺省时全部开启。 */
export function resolveFireworks(
  value?: boolean | FireworksConfig,
): { mounted: boolean; auto: boolean; tapToSummon: boolean } {
  if (value === undefined) return { mounted: true, auto: true, tapToSummon: true }
  if (typeof value === 'boolean') return { mounted: value, auto: value, tapToSummon: value }
  const auto = value.auto !== false
  const tapToSummon = value.tapToSummon !== false
  return { mounted: auto || tapToSummon, auto, tapToSummon }
}
