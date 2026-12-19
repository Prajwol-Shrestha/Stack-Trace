import { useEffect, useState } from 'react'
import { PARTY } from '../config'
import { isTouch } from '../systems/settings'
import { invite, inviteLink, joinParty, leaveParty, me, news, partyName, partyOnline, peers, relayConnected, room, sabotage, sabotageCharges } from '../systems/party'
import { usePoll } from './usePoll'

const readPeers = () => [...peers.values()]
const readCharges = () => sabotageCharges()
const readConnected = () => relayConnected()
const readNews = () => news.filter((n) => performance.now() - n.at < PARTY.newsMs).map((n) => n.text)

/** Who just joined or left, for a moment. */
function PartyNews() {
  const lines = usePoll(readNews, 250)
  return lines.map((text, i) => (
    <p key={`${i}-${text}`} className="party-news">
      {text}
    </p>
  ))
}

/** On the title screen (when there's a relay: online, or under `pnpm party`): host or join a room, or see who's in yours. */
export function PartyPanel() {
  const [name, setName] = useState(partyName)
  const [code, setCode] = useState(invite ?? '')
  const [invited, setInvited] = useState('') // what the invite button says once it's done
  const others = usePoll(readPeers, 500)
  const connected = usePoll(readConnected, 500)
  // The invite link: the share sheet on phones, the clipboard elsewhere (like the results card's Share).
  const shareInvite = async () => {
    const url = inviteLink()
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Stack Trace', text: `Join my Stack Trace room ${room}`, url })
        setInvited('✓ Sent')
      } else {
        await navigator.clipboard.writeText(url)
        setInvited('✓ Link copied')
      }
    } catch {
      // cancelled, or no clipboard: the code is on screen anyway
    }
  }

  if (room) {
    const names = [me.name, ...others.map((p) => p.name)]
    return (
      <div className="party">
        <p>
          🎉 Room <code className="party-code">{room}</code> · {names.length} playing
        </p>
        <p className="party-names">{connected ? names.join(', ') : 'connecting to the party server…'}</p>
        <PartyNews />
        <p className="party-help">{partyOnline ? 'Send friends the invite link, or have them join with code' : 'Friends on the same Wi-Fi: open this same address and join with code'} <b>{room}</b>. Everyone gets the same traps. Each checkpoint you save earns a prank: in the level, {isTouch ? 'tap 😈 to prank everyone, or tap a name' : 'press Q to prank everyone, or a name\'s number'} to prank just them.</p>
        {partyOnline && <button onClick={shareInvite}>{invited || '🔗 Invite link'}</button>}
        <button onClick={leaveParty}>Leave room</button>
      </div>
    )
  }
  const ok = name.trim().length > 0
  return (
    <form className="party" onSubmit={(e) => (e.preventDefault(), ok && joinParty(name, code.length === 4 ? code : undefined))}>
      <label>
        Your name <input value={name} maxLength={PARTY.nameMax} onChange={(e) => setName(e.target.value)} placeholder="your name" />
      </label>
      <button type="button" disabled={!ok} onClick={() => joinParty(name)}>Create a room</button>
      <label>
        or a friend's code <input value={code} maxLength={4} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))} placeholder="ABCD" className="party-code-input" />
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
      <PartyNews />
      {/* Blur after click so Space (jump) can never press a focused button. */}
      <button className="hud-btn" disabled={!charges || !others.length} onClick={(e) => (fire(), e.currentTarget.blur())} title="Sabotage everyone else (Q), or click a name. Save a checkpoint to earn one.">
        {sent !== null ? '😈 sent!' : `😈 ×${charges}`}
      </button>
      {others.length > 0 && sent === null && (
        <p className="party-tip">{!charges ? 'save a checkpoint to earn a prank' : isTouch ? 'tap 😈 for everyone, or a name' : 'Q: prank everyone · 1–9: just them'}</p>
      )}
    </div>
  )
}
