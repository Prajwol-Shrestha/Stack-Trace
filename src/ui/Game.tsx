import { useEffect, useRef, useState } from 'react'
import Phaser from 'phaser'
import { PHYSICS, VIEW } from '../config'
import { on, type LevelResult } from '../game/events'
import { LevelScene, newRun, type LevelSceneData } from '../game/LevelScene'
import type { LevelData } from '../levels/level'
import { Hud } from './Hud'
import { Results } from './Results'
import { Touch } from './Touch'
import { isTouch } from '../systems/input'

export interface NextStep {
  label: string
  go: () => void
}

export function Game({ level, carried, onComplete, next, onExit }: { level: LevelData; carried: number; onComplete: (r: LevelResult) => void; next: NextStep; onExit: () => void }) {
  const parent = useRef<HTMLDivElement>(null)
  const [game, setGame] = useState<Phaser.Game | null>(null)
  const [result, setResult] = useState<LevelResult | null>(null)

  useEffect(() => {
    // StrictMode runs effects twice in dev: create once here, destroy in cleanup.
    const g = new Phaser.Game({
      type: Phaser.AUTO,
      parent: parent.current!,
      width: VIEW.width,
      height: VIEW.height,
      backgroundColor: VIEW.background,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, fps: PHYSICS.fps } },
      render: { roundPixels: true },
      audio: { noAudio: true }, // sounds are our own Web Audio blips (systems/sound.ts)
    })
    g.scene.add('level', LevelScene, true, { level, run: newRun(carried) } satisfies LevelSceneData)
    const off = on(g, 'complete', setResult)
    setGame(g)
    if (import.meta.env.DEV) Object.assign(window, { game: g }) // for poking at it from devtools
    return () => {
      off()
      g.destroy(true)
    }
  }, [level]) // eslint-disable-line react-hooks/exhaustive-deps -- carried is read once, at the start of the day

  // Saved the moment the day is finished, before any button on the results card.
  useEffect(() => {
    if (result) onComplete(result)
  }, [result]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onExit])

  // Phone held upright: the CSS hides the game behind "turn your phone sideways", so stop the clock too.
  useEffect(() => {
    if (!game) return
    const upright = matchMedia('(orientation: portrait) and (any-pointer: coarse)') // same query as index.css
    const sync = () => (upright.matches ? game.pause() : game.resume())
    sync()
    upright.addEventListener('change', sync)
    return () => upright.removeEventListener('change', sync)
  }, [game])

  const retry = () => {
    setResult(null)
    ;(game?.scene.getScene('level') as LevelScene | undefined)?.restartRun()
  }

  return (
    <div className="stage">
      <div ref={parent} className="game" />
      {game && <Hud game={game} level={level} onExit={onExit} />}
      {isTouch && !result && <Touch />}
      {result && <Results result={result} onRetry={retry} next={next} onExit={onExit} />}
    </div>
  )
}
