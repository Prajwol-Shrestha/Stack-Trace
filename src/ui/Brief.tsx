import { useEffect } from 'react'
import type { LevelData } from '../levels/level'

/** The PM's message before a level, in a generic chat app. The only reply available is 👍. */
export function Brief({ level, onGo }: { level: LevelData; onGo: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onGo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onGo])

  const { from, time, messages } = level.brief
  return (
    <main className="brief">
      <section className="chat" aria-label={`Message from ${from}`}>
        <header className="chat-head">
          <span className="chat-chan"># release-{level.id}</span>
          <span className="chat-sub">{level.name}</span>
        </header>
        <div className="chat-body">
          <div className="chat-avatar" aria-hidden>
            {from.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="chat-meta">
              <b>{from}</b> <span>{time}</span>
            </p>
            {messages.map((m) => (
              <p className="chat-msg" key={m}>
                {m}
              </p>
            ))}
            <p className="chat-typing">{from} is typing…</p>
          </div>
        </div>
        <footer className="chat-foot">
          <button className="chat-reply" onClick={onGo} autoFocus>
            👍 <span>On it</span>
          </button>
          <span className="chat-note">the only reply anyone has ever sent</span>
        </footer>
      </section>
    </main>
  )
}
