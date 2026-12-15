import type { LevelData } from '../levels/level'

export function Hud({ level }: { level: LevelData }) {
  return (
    <div className="hud" aria-hidden="true">
      <div className="hud-tab">
        <span className="hud-dot" />
        {level.id}.json
        <span className="hud-sub">{level.name}</span>
      </div>
      <div className="hud-hint">
        <kbd>←</kbd><kbd>→</kbd> move · <kbd>Space</kbd> jump · <kbd>R</kbd> restart · <kbd>Esc</kbd> title
      </div>
    </div>
  )
}
