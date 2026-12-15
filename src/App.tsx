import { useEffect, useRef, useState } from 'react'
import Phaser from 'phaser'
import { PHYSICS, VIEW } from './config'
import { LevelScene } from './game/LevelScene'
import monday01 from './levels/monday-01.json'
import type { LevelData } from './levels/level'
import { Hud } from './ui/Hud'
import { Title } from './ui/Title'

const level = monday01 as LevelData

export default function App() {
  const [screen, setScreen] = useState<'title' | 'play'>('title')
  return screen === 'title' ? <Title onStart={() => setScreen('play')} /> : <Game level={level} onExit={() => setScreen('title')} />
}

function Game({ level, onExit }: { level: LevelData; onExit: () => void }) {
  const parent = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // StrictMode runs effects twice in dev: create once here, destroy in cleanup.
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: parent.current!,
      width: VIEW.width,
      height: VIEW.height,
      backgroundColor: VIEW.background,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, fps: PHYSICS.fps } },
      render: { roundPixels: true },
    })
    game.scene.add('level', LevelScene, true, level)
    if (import.meta.env.DEV) Object.assign(window, { game }) // for poking at it from devtools
    return () => game.destroy(true)
  }, [level])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onExit])

  return (
    <div className="stage">
      <div ref={parent} className="game" />
      <Hud level={level} />
    </div>
  )
}
