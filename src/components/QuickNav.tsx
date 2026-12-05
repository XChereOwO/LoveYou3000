import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import GlassCircle from './GlassCircle'
import { pages, type PageNav, type PostPageDefinition } from '../pages/registry'

// ---------- 常量 ----------

/** 左下角主按钮（A）直径。 */
const TRIGGER_SIZE = 64
/** 子按钮直径。 */
const ITEM_SIZE = 52
/** 子按钮到主按钮圆心的展开半径：桌面 / 窄屏。 */
const RADIUS_DESKTOP = 136
const RADIUS_NARROW = 112
/** 扇形角度（度）：0° 为正右方，90° 为正上方；子按钮均匀分布在此区间。 */
const ARC_START = 15
const ARC_END = 75
/** 长按判定时长与取消长按的移动阈值。 */
const LONG_PRESS_MS = 450
const MOVE_CANCEL_PX = 10
/** 心电图连线：振幅与采样点数。 */
const LINE_AMPLITUDE = 7
const LINE_SAMPLES = 120

interface NavItem {
  page: PostPageDefinition & { nav: PageNav }
  label: string
  icon: string
}

// ---------- 心电图波形（公式来自 Agents'Party/心电图心跳 · 七夕.html） ----------

function gauss(x: number, mu: number, sig: number): number {
  const d = x - mu
  return Math.exp(-(d * d) / (2 * sig * sig))
}

/** 一次心跳的 P-QRS-T 波形，输入 0..1，输出约 -0.25..1。 */
function ecg(p: number): number {
  let v = 0
  v += 0.12 * gauss(p, 0.18, 0.025)
  v -= 0.1 * gauss(p, 0.3, 0.012)
  v += 1.0 * gauss(p, 0.33, 0.012)
  v -= 0.25 * gauss(p, 0.36, 0.014)
  v += 0.22 * gauss(p, 0.55, 0.04)
  return v
}

/** 生成主按钮边缘到子按钮边缘的心电图折线 path（视口坐标）。 */
function buildEcgPath(ax: number, ay: number, ix: number, iy: number): string {
  const len = Math.hypot(ix - ax, iy - ay)
  const dx = (ix - ax) / len
  const dy = (iy - ay) / len
  // 起止点分别停在两个圆的边缘外侧 2px
  const startX = ax + dx * (TRIGGER_SIZE / 2 + 2)
  const startY = ay + dy * (TRIGGER_SIZE / 2 + 2)
  const endX = ix - dx * (ITEM_SIZE / 2 + 2)
  const endY = iy - dy * (ITEM_SIZE / 2 + 2)
  // 波峰朝向左上（与参考文件的向上波形一致）
  const perpX = dy
  const perpY = -dx
  const segX = endX - startX
  const segY = endY - startY
  let d = ''
  for (let i = 0; i <= LINE_SAMPLES; i++) {
    const t = i / LINE_SAMPLES
    const offset = LINE_AMPLITUDE * ecg(t)
    const x = startX + segX * t + perpX * offset
    const y = startY + segY * t + perpY * offset
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return d
}

// ---------- 组件 ----------

/**
 * 左下角扇形导航：
 * - 短按 A：固定展开 / 收起（点击子按钮进入页面，Esc 或点空白处收起）；
 * - 长按 A（450ms）：进入"按住拖动选择"，拖到子按钮上（放大提示）松开即进入；
 *   在空白处松开则取消并收起。
 */
export default function QuickNav() {
  // 导航条目来自页面注册表，不在组件里硬编码页面
  const items = useMemo<NavItem[]>(
    () =>
      pages
        .filter((p): p is PostPageDefinition & { nav: PageNav } => p.nav !== undefined)
        .map((p) => ({ page: p, label: p.nav.label, icon: p.nav.icon })),
    [],
  )

  // pinnedOpen：短按进入的固定展开；dragOpen：长按进入的"按住拖动选择"
  const [pinnedOpen, setPinnedOpen] = useState(false)
  const [dragOpen, setDragOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [origin, setOrigin] = useState({ x: 0, y: 0 })
  const [centers, setCenters] = useState<Array<{ x: number; y: number }>>([])

  const open = pinnedOpen || dragOpen
  const navRef = useRef<HTMLElement>(null)
  const triggerRef = useRef<HTMLDivElement>(null)
  const triggerButtonRef = useRef<HTMLButtonElement>(null)
  const pressRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    timer: number | null
    longPressed: boolean
  } | null>(null)
  const suppressClickRef = useRef(false)

  const clearPressTimer = useCallback(() => {
    const press = pressRef.current
    if (press && press.timer !== null) {
      window.clearTimeout(press.timer)
      press.timer = null
    }
  }, [])

  /** 计算主按钮圆心与各子按钮圆心（视口坐标）。 */
  const computeGeometry = useCallback(() => {
    const point = triggerRef.current
    if (!point || items.length === 0) return
    const rect = point.getBoundingClientRect()
    const ax = rect.left
    const ay = rect.top
    const narrow = window.innerWidth < 30 * 16
    let radius = narrow ? RADIUS_NARROW : RADIUS_DESKTOP
    // 收紧半径，保证最外侧的子按钮与名称不出视口
    const maxByWidth = (window.innerWidth - ax - 72) / Math.cos((ARC_START * Math.PI) / 180)
    const maxByHeight = (ay - 40) / Math.sin((ARC_END * Math.PI) / 180)
    radius = Math.max(96, Math.min(radius, maxByWidth, maxByHeight))

    const count = items.length
    const nextCenters = items.map((_, i) => {
      const deg = count === 1 ? 45 : ARC_START + ((ARC_END - ARC_START) * i) / (count - 1)
      const rad = (deg * Math.PI) / 180
      return { x: ax + radius * Math.cos(rad), y: ay - radius * Math.sin(rad) }
    })
    setOrigin({ x: ax, y: ay })
    setCenters(nextCenters)
  }, [items])

  // 几何随窗口尺寸变化重算；连线常驻 DOM，靠描边动画显隐
  useEffect(() => {
    computeGeometry()
    window.addEventListener('resize', computeGeometry)
    return () => window.removeEventListener('resize', computeGeometry)
  }, [computeGeometry])

  /** 按子按钮的实际圆形区域做命中检测（含 4px 宽容）。 */
  const hitTest = useCallback(
    (x: number, y: number): number | null => {
      for (let i = 0; i < centers.length; i++) {
        const c = centers[i]
        if (Math.hypot(x - c.x, y - c.y) <= ITEM_SIZE / 2 + 4) return i
      }
      return null
    },
    [centers],
  )

  const closeAll = useCallback(() => {
    setPinnedOpen(false)
    setDragOpen(false)
    setActiveIndex(null)
  }, [])

  // ---------- 主按钮（A）的指针状态机 ----------

  const onTriggerPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    suppressClickRef.current = false
    if (!e.isPrimary) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (pinnedOpen && e.pointerType === 'mouse') return // 已固定展开时鼠标按下交给 click 切换
    try {
      // 立即捕获指针：后续移动 / 松开事件始终送达按钮
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // 个别浏览器在指针已释放时会抛错，忽略即可
    }
    const press = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      timer: null as number | null,
      longPressed: false,
    }
    press.timer = window.setTimeout(() => {
      if (!pressRef.current) return
      press.longPressed = true
      suppressClickRef.current = true // 抑制松开后的合成 click，避免误触发"固定展开"
      setActiveIndex(null)
      setDragOpen(true)
    }, LONG_PRESS_MS)
    pressRef.current = press
  }

  const onTriggerPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const press = pressRef.current
    if (!press || e.pointerId !== press.pointerId) return
    const moved = Math.hypot(e.clientX - press.startX, e.clientY - press.startY)
    // 长按计时期间移动过多：取消本次长按
    if (press.timer !== null && moved > MOVE_CANCEL_PX) {
      window.clearTimeout(press.timer)
      press.timer = null
    }
    // 长按已触发：进入"按住拖动选择"，实时更新命中的子按钮
    if (press.longPressed) {
      setActiveIndex(hitTest(e.clientX, e.clientY))
    }
  }

  /** 结束本次按压；navigate 为 true 时按当前位置选择子按钮并跳转。 */
  const finishPress = (e: ReactPointerEvent<HTMLButtonElement>, navigate: boolean) => {
    const press = pressRef.current
    if (!press || e.pointerId !== press.pointerId) return
    clearPressTimer()
    if (press.longPressed) {
      suppressClickRef.current = true
      if (navigate) {
        const index = hitTest(e.clientX, e.clientY)
        if (index !== null) window.location.hash = items[index].page.path
      }
      closeAll() // 同时清掉可能残留的固定展开状态
    }
    pressRef.current = null
  }

  const onTriggerPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    finishPress(e, true)
    // 短按：不做处理，随后的 click 事件负责切换固定展开
  }

  const onTriggerPointerCancel = (e: ReactPointerEvent<HTMLButtonElement>) => {
    finishPress(e, false)
  }

  const onTriggerClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    setPinnedOpen((v) => !v)
  }

  // ---------- 全局监听 ----------

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAll()
        triggerButtonRef.current?.focus()
      }
    }
    const onPointerDown = (e: PointerEvent) => {
      if (!pinnedOpen) return // 长按拖动模式的指针已被按钮捕获，不做外部点击判断
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setPinnedOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open, pinnedOpen, closeAll])

  useEffect(() => {
    const onHashChange = () => closeAll()
    const onBlur = () => {
      clearPressTimer()
      pressRef.current = null
      setDragOpen(false)
      setActiveIndex(null)
    }
    window.addEventListener('hashchange', onHashChange)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('blur', onBlur)
      clearPressTimer()
    }
  }, [closeAll, clearPressTimer])

  const onItemLinkClick = () => {
    // 原生 hash 跳转由 href 完成，这里只负责收起菜单
    closeAll()
  }

  // ---------- 渲染 ----------

  const paths =
    items.length > 0 && centers.length === items.length
      ? items.map((_, i) => buildEcgPath(origin.x, origin.y, centers[i].x, centers[i].y))
      : []

  return (
    <nav ref={navRef} className={`quick-nav${open ? ' open' : ''}`} aria-label="页面导航">
      {/* 子按钮与心电图连线层（关闭时整体隐藏） */}
      <div id="quick-nav-items" className="quick-nav-layer">
        <svg className="quick-nav-lines" aria-hidden="true" focusable="false">
          {paths.map((d, i) => (
            <path key={items[i].page.id} d={d} pathLength={1} />
          ))}
        </svg>
        {items.map((item, i) => {
          const center = centers[i]
          return (
            <div
              key={item.page.id}
              className="quick-nav-item"
              style={center ? { left: center.x, top: center.y } : undefined}
            >
              <div
                className="quick-nav-item-fly"
                style={{ transitionDelay: open ? `${i * 45}ms` : '0ms' }}
              >
                <div className={`quick-nav-btn-holder${activeIndex === i ? ' is-active' : ''}`}>
                  <GlassCircle
                    size={ITEM_SIZE}
                    style={{ position: 'absolute', left: ITEM_SIZE / 2, top: ITEM_SIZE / 2 }}
                  >
                    <a
                      className="quick-nav-link"
                      href={item.page.path}
                      aria-label={item.label}
                      tabIndex={open ? 0 : -1}
                      onClick={onItemLinkClick}
                    >
                      <i className={item.icon} aria-hidden="true" />
                    </a>
                  </GlassCircle>
                </div>
                <span className="quick-nav-label" aria-hidden="true">
                  {item.label}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* 主按钮（A）：圆心固定在左下角 */}
      <div className="quick-nav-trigger" ref={triggerRef}>
        <GlassCircle size={TRIGGER_SIZE} style={{ position: 'absolute', left: 0, top: 0 }}>
          <button
            ref={triggerButtonRef}
            type="button"
            className="quick-nav-button"
            aria-expanded={open}
            aria-controls="quick-nav-items"
            aria-label={open ? '收起页面导航' : '打开页面导航'}
            onPointerDown={onTriggerPointerDown}
            onPointerMove={onTriggerPointerMove}
            onPointerUp={onTriggerPointerUp}
            onPointerCancel={onTriggerPointerCancel}
            onClick={onTriggerClick}
            onContextMenu={(e) => e.preventDefault()}
          >
            <i className="fa-solid fa-heart" aria-hidden="true" />
          </button>
        </GlassCircle>
      </div>
    </nav>
  )
}
