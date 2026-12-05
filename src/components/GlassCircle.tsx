import type { CSSProperties, ReactNode } from 'react'
import LiquidGlass from 'liquid-glass-react'

interface GlassCircleProps {
  /** 圆的直径（px）。 */
  size: number
  /** 附加在玻璃根元素上的额外 class。 */
  className?: string
  /**
   * 定位样式。注意 liquid-glass-react 会把元素平移 -50%,-50%，
   * 因此 style 里的 left/top 指的是"圆心"的位置，而不是左上角。
   */
  style?: CSSProperties
  children: ReactNode
}

/**
 * 圆形液态玻璃外观壳（左下角导航按钮共用）。
 * 只负责外观：交互语义由 children 里的原生 button / a 提供，键盘与焦点行为不受影响。
 * 统一使用 polar 折射模式与正圆圆角，避免 standard 模式的黑色角点。
 * displacementScale 必须为 0：库内置的 polar 位移贴图会把灰阶条纹拉进玻璃圆内
 * （Windows Chrome 上的明显渲染伪影），且纯色背景下也没有内容可供折射。
 */
export default function GlassCircle({ size, className, style, children }: GlassCircleProps) {
  return (
    <LiquidGlass
      className={className ? `glass-circle ${className}` : 'glass-circle'}
      mode="polar"
      displacementScale={0}
      blurAmount={0.1}
      saturation={130}
      aberrationIntensity={2}
      elasticity={0}
      cornerRadius={999}
      padding="0"
      overLight={false}
      style={{ width: size, height: size, ...style }}
    >
      {children}
    </LiquidGlass>
  )
}
