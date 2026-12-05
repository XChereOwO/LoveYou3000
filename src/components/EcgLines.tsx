import { useEffect, useRef } from 'react'

interface EcgLinesProps {
  /** 主按钮圆心（视口坐标）。 */
  origin: { x: number; y: number }
  /** 各子按钮圆心（视口坐标）。 */
  centers: Array<{ x: number; y: number }>
  /** 导航是否展开；收起时不绘制。 */
  open: boolean
  /** 主按钮半径（连线起点停在圆边缘外 2px）。 */
  triggerRadius: number
  /** 子按钮半径（连线终点停在圆边缘外 2px）。 */
  itemRadius: number
  /** 是否动态滚动波形；false 时只画一帧静态波形（与旧版细线一致）。缺省 true。 */
  dynamicEcg?: boolean
}

/** 连线振幅与采样点数。 */
const LINE_AMPLITUDE = 7
const LINE_SAMPLES = 120
/** 连线颜色与线宽（与旧版静态 SVG 细线一致）。 */
const LINE_COLOR = '#ff5e9c'
const LINE_WIDTH = 2
/** 一个心跳周期时长；对应源文件 0.006/帧 @60fps ≈ 2.8s，用时间驱动保证不同刷新率下节奏一致。 */
const HEARTBEAT_MS = 2800

function gauss(x: number, mu: number, sig: number): number {
  const d = x - mu
  return Math.exp(-(d * d) / (2 * sig * sig))
}

/** 一次心跳的 P-QRS-T 波形，输入 0..1，输出约 -0.25..1。公式来自 Agents'Party/心电图心跳 · 七夕.html。 */
function ecg(p: number): number {
  let v = 0
  v += 0.12 * gauss(p, 0.18, 0.025)
  v -= 0.1 * gauss(p, 0.3, 0.012)
  v += 1.0 * gauss(p, 0.33, 0.012)
  v -= 0.25 * gauss(p, 0.36, 0.014)
  v += 0.22 * gauss(p, 0.55, 0.04)
  return v
}

/**
 * 主按钮与子按钮之间的心电图连线（canvas 版）。
 * dynamicEcg 为 true 时波形沿连线方向持续滚动（从主按钮流向子按钮），
 * 周期约 2.8s；为 false（或系统开启"减弱动态效果"）时只画一帧静态波形。
 */
export default function EcgLines({
  origin,
  centers,
  open,
  triggerRadius,
  itemRadius,
  dynamicEcg = true,
}: EcgLinesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !open || centers.length === 0) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // canvas 像素尺寸 = 视口 × DPR，绘制时用 transform 缩放回 CSS 像素
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // 每条连线的几何：起止点分别停在两个圆边缘外 2px，波形朝向左上
    const segments = centers.map((c) => {
      const len = Math.hypot(c.x - origin.x, c.y - origin.y)
      const dx = (c.x - origin.x) / len
      const dy = (c.y - origin.y) / len
      return {
        startX: origin.x + dx * (triggerRadius + 2),
        startY: origin.y + dy * (triggerRadius + 2),
        deltaX: c.x - dx * (itemRadius + 2) - (origin.x + dx * (triggerRadius + 2)),
        deltaY: c.y - dy * (itemRadius + 2) - (origin.y + dy * (triggerRadius + 2)),
        perpX: dy,
        perpY: -dx,
      }
    })

    /** 画一帧：ph 为波形相位（0..1），相位增长时波形向子按钮方向滚动。 */
    const traceFrame = (ph: number) => {
      ctx.clearRect(0, 0, width, height)
      ctx.lineCap = 'round'
      ctx.strokeStyle = LINE_COLOR
      ctx.lineWidth = LINE_WIDTH
      for (const seg of segments) {
        ctx.beginPath()
        for (let i = 0; i <= LINE_SAMPLES; i++) {
          const t = i / LINE_SAMPLES
          const p = (((t - ph) % 1) + 1) % 1
          const offset = LINE_AMPLITUDE * ecg(p)
          const x = seg.startX + seg.deltaX * t + seg.perpX * offset
          const y = seg.startY + seg.deltaY * t + seg.perpY * offset
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!dynamicEcg || reduceMotion) {
      traceFrame(0)
      return
    }

    let startTime: number | null = null
    let raf = 0
    const frame = (now: number) => {
      if (startTime === null) startTime = now
      const ph = ((now - startTime) % HEARTBEAT_MS) / HEARTBEAT_MS
      traceFrame(ph)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [origin, centers, open, triggerRadius, itemRadius, dynamicEcg])

  return <canvas ref={canvasRef} className="quick-nav-canvas" aria-hidden="true" />
}
