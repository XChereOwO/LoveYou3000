import { useEffect } from 'react'
import siteConfigJson from './config/site.json'
import type { SiteConfig } from './config/siteConfig'
import RelationshipTimer from './components/RelationshipTimer'
import FireworksBackground from './components/FireworksBackground'
import LiquidGlass from 'liquid-glass-react'

const siteConfig = siteConfigJson as SiteConfig

export default function App() {
  const { siteTitle, coupleNames, declaration, relationshipStart } = siteConfig

  // 同步浏览器标签页标题
  useEffect(() => {
    document.title = siteTitle
  }, [siteTitle])

  return (
    <>
      <div className="site-bg" aria-hidden="true" />
      <FireworksBackground />
      <main className="page">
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
    </>
  )
}
