import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { touch } from '../systems/input'

type Dir = 'left' | 'right' | null

/**
 * On-screen controls. The left pad is one zone: slide your thumb across it to change direction
 * without lifting. Touch pointers are captured by the element they press, so each button tracks its own finger.
 */
export function Touch() {
  const [dir, setDir] = useState<Dir>(null)
  const [jumping, setJumping] = useState(false)
  const padFinger = useRef<number | null>(null)
  // Unmounted with a finger still down (the results card): no pointerup will come, so let go here.
  useEffect(() => () => void (touch.left = touch.right = touch.jump = false), [])

  const steer = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const d: Dir = e.clientX < r.left + r.width / 2 ? 'left' : 'right'
    touch.left = d === 'left'
    touch.right = d === 'right'
    setDir(d)
  }
  const padUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== padFinger.current) return
    padFinger.current = null
    touch.left = touch.right = false
    setDir(null)
  }
  const jump = (down: boolean) => {
    touch.jump = down
    setJumping(down)
  }

  return (
    <div className="touch" onContextMenu={(e) => e.preventDefault()}>
      <div
        className="touch-pad"
        aria-label="Move left or right"
        onPointerDown={(e) => {
          padFinger.current = e.pointerId
          steer(e)
        }}
        onPointerMove={(e) => e.pointerId === padFinger.current && steer(e)}
        onPointerUp={padUp}
        onPointerCancel={padUp}
      >
        <span className={dir === 'left' ? 'on' : ''}>◀</span>
        <span className={dir === 'right' ? 'on' : ''}>▶</span>
      </div>
      <div
        className={jumping ? 'touch-jump on' : 'touch-jump'}
        aria-label="Jump"
        onPointerDown={() => jump(true)}
        onPointerUp={() => jump(false)}
        onPointerCancel={() => jump(false)}
      >
        ⤒
      </div>
    </div>
  )
}
