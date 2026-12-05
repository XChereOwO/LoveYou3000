import { useEffect } from 'react'
import siteConfigJson from './config/site.json'
import type { SiteConfig } from './config/siteConfig'
import RelationshipTimer from './components/RelationshipTimer'
import FireworksBackground from './components/FireworksBackground'
import LiquidGlass from 'liquid-glass-react'
import gearBackground from './assets/gear-replica.svg'

const siteConfig = siteConfigJson as SiteConfig

export default function App() {
  const { siteTitle, coupleNames, declaration, relationshipStart, background, fireworks } = siteConfig

  // 同步浏览器标签页标题
  useEffect(() => {
    document.title = siteTitle
  }, [siteTitle])

  // 背景：缺省/"white"=纯白；"XC"=内置齿轮渐变；#RRGGBB=纯色；其他=图片 URL
  const bgStyle: React.CSSProperties =
    background === 'XC'
      ? { backgroundImage: `url(${gearBackground})`, backgroundSize: 'cover', backgroundPosition: 'center' }
      : background && background !== 'white' && /^https?:\/\/|^\.?\/|^data:/.test(background)
        ? { backgroundImage: `url(${background})`, backgroundSize: 'cover', backgroundPosition: 'center' }
        : { backgroundColor: /^#[0-9a-fA-F]{3,8}$/.test(background ?? '') ? background : '#ffffff' }

  return (
    <>
      <div className="site-bg" style={bgStyle} aria-hidden="true" />
      {fireworks !== false && <FireworksBackground />}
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
