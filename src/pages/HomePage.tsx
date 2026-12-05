import LiquidGlass from 'liquid-glass-react'
import RelationshipTimer from '../components/RelationshipTimer'
import siteConfigJson from '../config/site.json'
import type { SiteConfig } from '../config/siteConfig'

const siteConfig = siteConfigJson as SiteConfig

/** 首页：居中的昵称、宣言与恋爱计时玻璃卡片。 */
export default function HomePage() {
  const { coupleNames, declaration, relationshipStart } = siteConfig
  return (
    <main className="page" tabIndex={-1}>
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
        style={{ position: 'fixed', top: '50%', left: '50%' }}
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
