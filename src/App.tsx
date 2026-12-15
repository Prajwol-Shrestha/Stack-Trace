import { useState } from 'react'
import monday01 from './levels/monday-01.json'
import type { LevelData } from './levels/level'
import { Game } from './ui/Game'
import { Title } from './ui/Title'

const level = monday01 as LevelData

export default function App() {
  const [screen, setScreen] = useState<'title' | 'play'>('title')
  return screen === 'title' ? <Title onStart={() => setScreen('play')} /> : <Game level={level} onExit={() => setScreen('title')} />
}
