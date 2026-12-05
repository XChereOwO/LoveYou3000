import { useEffect, useState } from 'react'

interface RelationshipTimerProps {
  /** 带时区的开始时间字符串，例如 2024-01-01T00:00:00+08:00。 */
  relationshipStart: string
}

type TimerState =
  | { status: 'counting'; days: number; hours: number; minutes: number; seconds: number }
  | { status: 'before-start' }
  | { status: 'invalid' }

/**
 * 解析开始时间字符串。
 * 返回 null 表示格式无效；注意缺时区的日期字符串会导致
 * Date 构造按本地时区解释，这里通过正则要求必须带时区偏移或 Z。
 */
function parseStart(value: string): number | null {
  // 要求形如 2024-01-01T00:00:00+08:00 或 ...Z（带时区）
  const withZone = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
  if (!withZone.test(value)) return null
  const time = new Date(value).getTime()
  return Number.isNaN(time) ? null : time
}

function computeTimer(startTime: number): TimerState {
  const now = Date.now()
  if (now < startTime) return { status: 'before-start' }
  const elapsed = now - startTime
  const totalSeconds = Math.floor(elapsed / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return { status: 'counting', days, hours, minutes, seconds }
}

/** 恋爱计时器：显示"在一起 dd天hh小时mm分钟ss秒"，窄屏按档位换行。 */
export default function RelationshipTimer({ relationshipStart }: RelationshipTimerProps) {
  const [state, setState] = useState<TimerState>(() => {
    const start = parseStart(relationshipStart)
    if (start === null) return { status: 'invalid' }
    return computeTimer(start)
  })

  useEffect(() => {
    const start = parseStart(relationshipStart)
    if (start === null) {
      setState({ status: 'invalid' })
      return
    }
    // 每秒重新计算，避免累计误差
    setState(computeTimer(start))
    const interval = setInterval(() => setState(computeTimer(start)), 1000)
    return () => clearInterval(interval)
  }, [relationshipStart])

  if (state.status === 'invalid') {
    return (
      <p className="timer-error" role="status">
        配置错误：relationshipStart 必须是带时区的完整时间，
        例如 2024-01-01T00:00:00+08:00。
      </p>
    )
  }

  if (state.status === 'before-start') {
    return (
      <p className="timer-error" role="status">
        配置的恋爱开始时间在当前时间之后，计时尚未开始。
      </p>
    )
  }

  const pad = (n: number) => n.toString().padStart(2, '0')
  const days = pad(state.days)
  const hours = pad(state.hours)
  const minutes = pad(state.minutes)
  const seconds = pad(state.seconds)
  const text = `在一起 ${days}天${hours}小时${minutes}分钟${seconds}秒`
  return (
    <p className="timer" aria-label={text}>
      <span className="timer-label">在一起</span>
      <span className="timer-unit timer-days">
        <span className="timer-num">{days}</span>天
      </span>
      <span className="timer-unit timer-hours">
        <span className="timer-num">{hours}</span>小时
      </span>
      <span className="timer-unit timer-mins">
        <span className="timer-num">{minutes}</span>分钟
      </span>
      <span className="timer-unit timer-secs">
        <span className="timer-num">{seconds}</span>秒
      </span>
    </p>
  )
}
