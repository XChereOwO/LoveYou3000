import { useEffect } from 'react'
import LiquidGlass from 'liquid-glass-react'
import RelationshipTimer from '../components/RelationshipTimer'
import siteConfigJson from '../config/site.json'
import type { SiteConfig } from '../config/siteConfig'

const siteConfig = siteConfigJson as SiteConfig

/** 首页：居中的昵称、宣言与恋爱计时玻璃卡片。 */
export default function HomePage() {
  const { coupleNames, declaration, relationshipStart } = siteConfig

  /* 玻璃库的高光描边尺寸来自挂载/窗口 resize 时的测量快照（无
     ResizeObserver），而卡片宽度由内容决定：计时器数字宽度漂移、
     HMR、系统字号变化都会让玻璃悄悄变宽/变窄，描边却停在旧尺寸。
     这里监听卡片自身尺寸变化，一旦变化就派发一次 resize 事件，
     让库立即重新测量。卡片尺寸不变时观察器不触发，无循环风险。 */
  useEffect(() => {
    const card = document.querySelector('.liquid-glass-card')
    if (!card) return
    const observer = new ResizeObserver(() => {
      window.dispatchEvent(new Event('resize'))
    })
    observer.observe(card)
    return () => observer.disconnect()
  }, [])

  return (
    <main className="page" tabIndex={-1}>
      {/* 卡片宽度链条必须"定宽"：根元素显式宽度 → 玻璃内层与内容层
          各 width:100%（styles.css）→ 计时器的容器查询才有确定的
          容器宽度可用（收缩包内容 + 尺寸包含会让固有宽度按 0 计算，
          卡片塌陷——已踩过这个坑）。
          28.5rem 在大屏封顶，100vw-2.5rem 在手机上留边距；
          玻璃库自带 -50%,-50% 平移保证居中。
          没有显式宽度时 fixed+left:50% 收缩到内容大小且"可用空间"
          只有视口右半边，手机上会被压成逐字竖排。 */}
      <LiquidGlass
        className="liquid-glass-card"
        mode="polar"
        displacementScale={64}
        blurAmount={0.1}
        saturation={130}
        aberrationIntensity={2}
        elasticity={0.15}
        cornerRadius={24}
        padding="44px 56px"
        overLight={false}
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          width: 'min(28.5rem, calc(100vw - 2.5rem))',
        }}
      >
        <div className="glass-content">
          <p className="couple-names">
            {coupleNames[0]} <span className="couple-and" aria-hidden="true">×</span> {coupleNames[1]}
          </p>
          <p className="declaration">{declaration}</p>
          <RelationshipTimer relationshipStart={relationshipStart} />
        </div>
      </LiquidGlass>
    </main>
  )
}
