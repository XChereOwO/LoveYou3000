import { useEffect, useRef } from 'react'
import siteConfigJson from './config/site.json'
import { resolveFireworks } from './config/siteConfig'
import type { SiteConfig } from './config/siteConfig'
import FireworksBackground from './components/FireworksBackground'
import QuickNav from './components/QuickNav'
import { useHashRoute } from './hooks/useHashRoute'
import PageView from './pages/PageView'
import gearBackground from './assets/gear-replica.svg'

const siteConfig = siteConfigJson as SiteConfig

export default function App() {
  const { siteTitle, background } = siteConfig
  // fireworks 兼容 true/false 与 { auto, tapToSummon } 两种写法
  const fireworks = resolveFireworks(siteConfig.fireworks)
  const page = useHashRoute()
  const prevPageId = useRef<string | null>(null)

  // 标签页标题：首页用网站名，其他页面用 "页面标题 · 网站名"
  useEffect(() => {
    document.title = page.title ? `${page.title} · ${siteTitle}` : siteTitle
  }, [page, siteTitle])

  // 切页后回到顶部并把焦点移到主内容（首次挂载不处理，便于读屏器播报新页面）
  useEffect(() => {
    if (prevPageId.current !== null && prevPageId.current !== page.id) {
      window.scrollTo(0, 0)
      document.querySelector<HTMLElement>('main.page')?.focus({ preventScroll: true })
    }
    prevPageId.current = page.id
  }, [page])

  // 背景：缺省/"white"=纯白；"XC"=内置齿轮渐变；#RRGGBB=纯色；其他=图片 URL
  const bgStyle: React.CSSProperties =
    background === 'XC'
      ? { backgroundImage: `url(${gearBackground})`, backgroundSize: 'cover', backgroundPosition: 'center' }
      : background && background !== 'white' && /^(https?:\/\/|\.?\/|data:)/.test(background)
        ? { backgroundImage: `url(${background})`, backgroundSize: 'cover', backgroundPosition: 'center' }
        : { backgroundColor: /^#[0-9a-fA-F]{3,8}$/.test(background ?? '') ? background : '#ffffff' }

  return (
    <>
      <div className="site-bg" style={bgStyle} aria-hidden="true" />
      {fireworks.mounted && (
        <FireworksBackground auto={fireworks.auto} tapToSummon={fireworks.tapToSummon} />
      )}
      <PageView page={page} />
      <QuickNav dynamicEcg={siteConfig.dynamicEcg} />
    </>
  )
}
