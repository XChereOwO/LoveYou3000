import { useEffect } from 'react'
import { siteConfig } from './config/site'
import RelationshipTimer from './components/RelationshipTimer'

export default function App() {
  const { siteTitle, coupleNames, declaration, relationshipStart } = siteConfig

  // 同步浏览器标签页标题
  useEffect(() => {
    document.title = siteTitle
  }, [siteTitle])

  return (
    <main className="page">
      <h1 className="site-title">{siteTitle}</h1>
      <p className="couple-names">
        {coupleNames[0]} <span className="couple-and" aria-hidden="true">×</span> {coupleNames[1]}
      </p>
      <p className="declaration">{declaration}</p>
      <RelationshipTimer relationshipStart={relationshipStart} />
    </main>
  )
}
