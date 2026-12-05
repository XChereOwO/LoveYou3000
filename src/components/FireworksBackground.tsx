import { useEffect, useRef } from 'react'

/**
 * 全屏烟花背景（改造自 Agents'Party 的"七夕 · 烟花告白"）。
 * 白色背景版本：铺满视口、置于页面内容下层，点击页面任意位置可加放烟花。
 * 用户系统开启"减弱动态效果"时不自动放烟花（点按召唤仍可用）。
 */
interface FireworksBackgroundProps {
  /** 是否自动放烟花，缺省 true。 */
  auto?: boolean
  /** 点按页面时是否在点按处召唤烟花，缺省 true。 */
  tapToSummon?: boolean
}

export default function FireworksBackground({ auto = true, tapToSummon = true }: FireworksBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let W = 0
    let H = 0
    const resize = () => {
      W = canvas.width = window.innerWidth
      H = canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const rockets: { x: number; y: number; tx: number; ty: number; vy: number; color: string }[] = []
    const sparks: {
      x: number; y: number; vx: number; vy: number
      life: number; decay: number; color: string; size: number
    }[] = []
    const palette = ['#ff5e9c', '#ffd166', '#ff8ec4', '#7bdff2', '#ff6f91', '#c77dff']

    const launch = (tx: number, ty?: number) => {
      rockets.push({
        x: tx, y: H + 10, tx,
        ty: ty ?? H * 0.32 + Math.random() * H * 0.2,
        vy: -9 - Math.random() * 3,
        color: palette[(Math.random() * palette.length) | 0],
      })
    }

    const explode = (x: number, y: number, color: string) => {
      const n = 46
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        const r = Math.random() * 0.4 + 0.6
        // 沿爱心曲线分布爆炸点
        const hx = 16 * Math.pow(Math.sin(a), 3)
        const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))
        const speed = 2.4
        sparks.push({
          x, y,
          vx: (hx / 16) * speed * r,
          vy: (hy / 16) * speed * r,
          life: 1, decay: Math.random() * 0.012 + 0.008,
          color: Math.random() < 0.5 ? color : '#ff5e9c',
          size: Math.random() * 2 + 1.4,
        })
      }
    }

    // 尊重系统"减弱动态效果"设置：不自动放烟花
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const timers: number[] = []
    const launchAuto = () => launch(Math.random() * W, H * 0.3 + Math.random() * H * 0.2)
    if (auto && !reducedMotion.matches) {
      timers.push(window.setInterval(launchAuto, 1100))
      timers.push(window.setTimeout(launchAuto, 400))
    }

    const onClick = (e: MouseEvent) => {
      if (!tapToSummon) return
      for (let i = 0; i < 2; i++) launch(e.clientX + (Math.random() - 0.5) * 60, e.clientY)
    }
    window.addEventListener('click', onClick)

    // 背景星星（白底改用浅灰）
    let stars: { x: number; y: number; r: number; tw: number }[] = []
    const makeStars = () => {
      stars = Array.from({ length: 120 }, () => ({
        x: Math.random() * W, y: Math.random() * H * 0.8,
        r: Math.random() * 1.3 + 0.2, tw: Math.random() * Math.PI * 2,
      }))
    }
    makeStars()

    let frameId = 0
    const render = () => {
      // 拖尾淡出：用透明擦除而非刷白，让背景图透出来
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,0.25)'
      ctx.fillRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'

      for (const s of stars) {
        s.tw += 0.05
        const a = 0.25 + Math.sin(s.tw) * 0.25
        ctx.beginPath()
        ctx.fillStyle = `rgba(170,170,185,${a})`
        ctx.arc(s.x, s.y, s.r, 0, 7)
        ctx.fill()
      }

      ctx.globalCompositeOperation = 'source-over'
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.x += (r.tx - r.x) * 0.02
        r.y += r.vy
        r.vy += 0.12
        ctx.beginPath()
        ctx.fillStyle = r.color
        ctx.arc(r.x, r.y, 2.6, 0, 7)
        ctx.fill()
        if (r.y <= r.ty || r.vy >= 0) {
          explode(r.x, r.y, r.color)
          rockets.splice(i, 1)
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.03
        p.vx *= 0.985
        p.vy *= 0.985
        p.life -= p.decay
        if (p.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        ctx.beginPath()
        ctx.globalAlpha = Math.max(0, p.life)
        ctx.fillStyle = p.color
        ctx.arc(p.x, p.y, p.size * p.life + 0.4, 0, 7)
        ctx.fill()
        ctx.globalAlpha = 1
      }
      frameId = requestAnimationFrame(render)
    }
    frameId = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('click', onClick)
      for (const t of timers) clearInterval(t), clearTimeout(t)
      cancelAnimationFrame(frameId)
    }
  }, [auto, tapToSummon])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fireworks-bg"
    />
  )
}
