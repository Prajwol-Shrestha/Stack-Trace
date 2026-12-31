import { useEffect, useRef } from 'react'
import { BODY } from '../config'
import { isTouch } from '../systems/settings'

/** How to play: a native modal (Esc and the backdrop close it, focus is trapped for free). */
export function Help({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal() // focuses Got it, at the bottom
      d.scrollTop = 0 // but read from the top
    }
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog ref={ref} className="help" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="help-title">
      <div className="help-body">
        <h2 id="help-title">How to play</h2>

        <h3>The goal</h3>
        <p>Get to the office at the end of each day. Five days, Monday to Friday, then a bonus weekend once the week is done.</p>

        <h3>The road lies</h3>
        <p>Anything can be a trap: the cow, the flag, the sign, the road itself. Every trap has a tell, something small that's slightly off. Sometimes the obvious dodge is the trap.</p>

        <h3>Crashes</h3>
        <p>You don't die, the build crashes, and you get its stack trace. Your first crash on each trap shows a hint. Respawn is instant and the layout stays the same, so you can learn it. Crashes carry over through the week.</p>

        <h3>Checkpoints</h3>
        <p>Reach a flag to commit your progress. {isTouch ? 'The ↺ button' : <><kbd>R</kbd></>} takes you back to the last one.</p>

        <h3>Your body</h3>
        <p>
          Ten years of sitting: a drop of more than {BODY.kneeSafeFallTiles} tiles is too much for your knees. A <b>!</b> over your head means the drop is getting long, so take the stairs. Every {BODY.crashesPerBellyStage} crashes your belly grows.
          It's only looks: your hitbox never changes.
        </p>

        <h3>Every run is different</h3>
        <p>Which traps show up where changes each time you start a day. The <b>daily challenge</b> gives everyone the same layout today: finish a day and press Share to send your result and a link to it.</p>

        <h3>Play with friends</h3>
        <p>Create a room and share its 4-letter code or invite link. You see each other as see-through runners. Every checkpoint you reach earns a prank: {isTouch ? 'tap 😈 to prank everyone, or tap a name' : <>press <kbd>Q</kbd> to prank everyone, or a name's number</>} to prank just them.</p>

        <h3>Controls</h3>
        {isTouch ? (
          <p>Turn your phone sideways. ◀ ▶ bottom left to move, ⤒ bottom right to jump (hold for higher), ↺ to restart from your checkpoint.</p>
        ) : (
          <ul className="help-keys">
            <li><span><kbd>←</kbd><kbd>→</kbd> or <kbd>A</kbd><kbd>D</kbd></span> move</li>
            <li><span><kbd>Space</kbd>, <kbd>W</kbd> or <kbd>↑</kbd></span> jump (hold to go higher)</li>
            <li><span><kbd>R</kbd></span> restart from your checkpoint</li>
            <li><span><kbd>M</kbd></span> mute</li>
            <li><span><kbd>Esc</kbd></span> back to the title</li>
          </ul>
        )}

        <button className="start help-close" onClick={onClose}>
          <span>Got it</span>
          {!isTouch && <kbd>Esc</kbd>}
        </button>
      </div>
    </dialog>
  )
}
