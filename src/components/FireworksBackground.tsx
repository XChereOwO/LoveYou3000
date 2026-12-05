import { useEffect, useRef } from 'react'

/**
 * 全屏烟花背景（改造自 Agents'Party 的"七夕 · 烟花告白"）。
 * 白色背景版本：铺满视口、置于页面内容下层，点击页面任意位置可加放烟花。
 * 用户系统开启"减弱动态效果"时不自动放烟花（点按召唤仍可用）。
 * 没有烟花活动时动画循环完全停止以节省 GPU；背景漂浮圆点已移除。
 * 性能优化：画布内部分辨率 0.6×（浏览器拉伸回全屏）、按时间节拍每帧推进两步
 * 物理只绘制一次（有效 30fps，动作速度不受显示器刷新率影响）、火花按
 * "颜色 × 透明度档"合并绘制。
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

    // 渲染分辨率 0.6×：画布后备存储比显示尺寸小，由浏览器拉伸放大。
    // 烟花是发光体，肉眼几乎看不出差别，但每帧的像素工作量降到约 0.36 倍。
    const RES_SCALE = 0.6
    let W = 0 // CSS 逻辑尺寸，所有绘制坐标都用它书写
    let H = 0
    const resize = () => {
      W = window.innerWidth
      H = window.innerHeight
      canvas.width = Math.max(1, Math.round(W * RES_SCALE))
      canvas.height = Math.max(1, Math.round(H * RES_SCALE))
      // 让后续绘制按 CSS 坐标书写，由这个变换统一缩放到后备存储
      ctx.setTransform(RES_SCALE, 0, 0, RES_SCALE, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const rockets: { x: number; y: number; tx: number; ty: number; vy: number; color: string }[] = []
    const sparks: {
      x: number; y: number; vx: number; vy: number
      life: number; decay: number; color: string; size: number
    }[] = []
    const palette = ['#ff5e9c', '#ffd166', '#ff8ec4', '#7bdff2', '#ff6f91', '#c77dff']

    // 闲置省 GPU：没有烟花活动时不运行动画循环，有新烟花起飞时再唤醒
    let running = false
    let frameId = 0
    const startLoop = () => {
      if (running) return
      running = true
      frameId = requestAnimationFrame(render)
    }

    const launch = (tx: number, ty?: number) => {
      rockets.push({
        x: tx, y: H + 10, tx,
        ty: ty ?? H * 0.32 + Math.random() * H * 0.2,
        vy: -9 - Math.random() * 3,
        color: palette[(Math.random() * palette.length) | 0],
      })
      startLoop()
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

    // 物理推进一步（只算不画）。每帧调用两次：模拟 60 步/秒、绘制 30 次/秒，
    // 动作速度与原"每帧推进一步、绘制一次"的 60fps 版本完全一致。
    const step = () => {
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.x += (r.tx - r.x) * 0.02
        r.y += r.vy
        r.vy += 0.12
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
        if (p.life <= 0) sparks.splice(i, 1)
      }
    }

    // 拖尾淡出系数：绘制频率减半，单次擦除强度按 (1-0.44) ≈ (1-0.25)² 校准，
    // 保证拖尾在真实时间里的消散速度与原来的 60fps 版本一致。
    const TRAIL_FADE = 0.44

    const draw = () => {
      // 拖尾淡出：用透明擦除而非刷白，让背景图透出来
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = `rgba(0,0,0,${TRAIL_FADE})`
      ctx.fillRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'

      // 火箭数量少，逐个绘制即可
      for (const r of rockets) {
        ctx.beginPath()
        ctx.fillStyle = r.color
        ctx.arc(r.x, r.y, 2.6, 0, 7)
        ctx.fill()
      }

      // 火花按"颜色 × 透明度档位"合并绘制：6 色 × 4 档最多 24 次填充，
      // 替代上百次单独绘制（每个圆前先 moveTo 隔开，避免圆之间连线）。
      const BUCKETS = 4
      for (let b = 0; b < BUCKETS; b++) {
        const alpha = (b + 1) / BUCKETS
        for (const color of palette) {
          let began = false
          for (const p of sparks) {
            if (p.color !== color) continue
            if (Math.min(BUCKETS - 1, (p.life * BUCKETS) | 0) !== b) continue
            const pr = p.size * p.life + 0.4
            if (!began) {
              ctx.beginPath()
              ctx.fillStyle = color
              ctx.globalAlpha = alpha
              began = true
            }
            ctx.moveTo(p.x + pr, p.y)
            ctx.arc(p.x, p.y, pr, 0, 7)
          }
          if (began) ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    // 有效帧率 30fps：按真实时间节拍触发，每个有效帧"推进两步物理 + 绘制一次"。
    // 用时间门控而不是数 rAF 次数，60Hz 和 120Hz 显示器上动作速度才一致。
    const FRAME_MS = 1000 / 30
    let lastWork = 0
    const render = (now: number) => {
      if (now - lastWork < FRAME_MS - 2) {
        frameId = requestAnimationFrame(render) // 节拍未到：只续约，不干活
        return
      }
      lastWork = now
      step()
      step()
      draw()
      if (rockets.length === 0 && sparks.length === 0) {
        // 所有烟花燃放完毕：清空画布并停止循环，闲置时不再消耗 GPU
        ctx.clearRect(0, 0, W, H)
        running = false
        return // 不再续约，循环彻底停止
      }
      frameId = requestAnimationFrame(render)
    }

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
