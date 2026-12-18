import { useEffect, useState } from 'react'
import { PARTY } from '../config'
import { fixedSeed, buildNumber } from '../systems/random'
import { joinParty, leaveParty, me, partyName, peers, room, sabotage, sabotageCharges } from '../systems/party'
import { usePoll } from './usePoll'

const readPeers = () => [...peers.values()]
const readCharges = () => sabotageCharges()

/** On the title screen (only under `pnpm party`): host or join a room, or see who's in yours. */
export function PartyPanel() {
  const [name, setName] = useState(partyName)
  const [code, setCode] = useState('')
  const others = usePoll(readPeers, 500)

  if (room) {
    const names = [me.name, ...others.map((p) => p.name)]
    return (
      <div className="party">
        <p>
          🎉 Party <code className="party-code">{room}</code> · build <code>#{buildNumber(fixedSeed ?? 0)}</code> · {names.length} online
        </p>
        <p className="party-names">{names.join(', ')}</p>
        <p className="party-help">Others on your Wi-Fi: open this page's network address and join <b>{room}</b>.</p>
        <button onClick={leaveParty}>Leave party</button>
      </div>
    )
  }
  const ok = name.trim().length > 0
  return (
    <form className="party" onSubmit={(e) => (e.preventDefault(), ok && joinParty(name, code.length === 4 ? code : undefined))}>
      <label>
        Name <input value={name} maxLength={PARTY.nameMax} onChange={(e) => setName(e.target.value)} placeholder="your name" />
      </label>
      <button type="button" disabled={!ok} onClick={() => joinParty(name)}>🎉 Host party</button>
      <label>
        or code <input value={code} maxLength={4} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))} placeholder="ABCD" className="party-code-input" />
      </label>
      <button type="submit" disabled={!ok || code.length !== 4}>Join</button>
    </form>
  )
}

/**
 * In a level (party mode): who's where, and sabotage. A checkpoint saved earns a charge. Click a name
 * (or press its number) to hit that player; 😈 (or Q) hits everyone else.
 */
export function PartyHud() {
  const [sent, setSent] = useState<number | null>(null) // the button says "sent!" for a moment (keyed, like the HUD's toasts)
  const others = usePoll(readPeers, 250)
  const charges = usePoll(readCharges, 250)
  const fire = (to?: string) => sabotage(to) && setSent((n) => (n ?? 0) + 1)
  useEffect(() => {
    if (sent === null) return
    const t = setTimeout(() => setSent(null), 1500)
    return () => clearTimeout(t)
  }, [sent])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return
      if (e.key.toLowerCase() === 'q') fire()
      else if (/^[1-9]$/.test(e.key) && others[Number(e.key) - 1]) fire(others[Number(e.key) - 1].id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  if (!room) return null
  return (
    <div className="party-hud">
      <ul>
        {others.map((p, i) => (
          <li key={p.id}>
            {/* Blur after click so Space (jump) can never press a focused button. */}
            <button disabled={!charges} onClick={(e) => (fire(p.id), e.currentTarget.blur())} title={`Sabotage ${p.name} (${i + 1})`}>
              {i < 9 && <kbd>{i + 1}</kbd>} {p.name} <span className="muted">{p.level ? p.level.replace(/-\d+$/, '') : 'title'}</span> {p.done ? '✓' : `✗${p.crashes}`}
            </button>
          </li>
        ))}
        {!others.length && <li className="muted">nobody else here yet</li>}
      </ul>
      {/* Blur after click so Space (jump) can never press a focused button. */}
      <button className="hud-btn" disabled={!charges || !others.length} onClick={(e) => (fire(), e.currentTarget.blur())} title="Sabotage everyone else (Q), or click a name. Save a checkpoint to earn one.">
        {sent !== null ? '😈 sent!' : `😈 ×${charges}`}
      </button>
    </div>
  )
}
