import { useEffect, useRef, useState } from 'react'
import Phaser from 'phaser'
import { PHYSICS, VIEW } from '../config'
import { on, type LevelResult } from '../game/events'
import { LevelScene, newRun, type LevelSceneData } from '../game/LevelScene'
import type { LevelData } from '../levels/level'
import { Hud } from './Hud'
import { Results } from './Results'

export function Game({ level, onExit }: { level: LevelData; onExit: () => void }) {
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
    })
    g.scene.add('level', LevelScene, true, { level, run: newRun() } satisfies LevelSceneData)
    const off = on(g, 'complete', setResult)
    setGame(g)
    if (import.meta.env.DEV) Object.assign(window, { game: g }) // for poking at it from devtools
    return () => {
      off()
      g.destroy(true)
    }
  }, [level])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onExit])

  const retry = () => {
    setResult(null)
    ;(game?.scene.getScene('level') as LevelScene | undefined)?.restartRun()
  }

  return (
    <div className="stage">
      <div ref={parent} className="game" />
      {game && <Hud game={game} level={level} />}
      {result && <Results result={result} onRetry={retry} onExit={onExit} />}
    </div>
  )
}
