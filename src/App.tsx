import { useState } from 'react'
import monday01 from './levels/monday-01.json'
import type { LevelData } from './levels/level'
import { Brief } from './ui/Brief'
import { Game } from './ui/Game'
import { Title } from './ui/Title'

const level = monday01 as LevelData

export default function App() {
  const [screen, setScreen] = useState<'title' | 'brief' | 'play'>('title')
  const toTitle = () => setScreen('title')
  if (screen === 'title') return <Title onStart={() => setScreen('brief')} />
  if (screen === 'brief') return <Brief level={level} onGo={() => setScreen('play')} />
  return <Game level={level} onExit={toTitle} />
}
