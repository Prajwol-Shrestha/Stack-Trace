import Phaser from 'phaser'

export interface InputState {
  left: boolean
  right: boolean
  jump: boolean
  restart: boolean
}

/** Phones and tablets: touch buttons show, keyboard hints hide. */
export const isTouch = typeof matchMedia === 'function' && matchMedia('(any-pointer: coarse)').matches

/** Held by the on-screen buttons (ui/Touch.tsx). restart is a press: the reader clears it. */
export const touch = { left: false, right: false, jump: false, restart: false }

function takeTouchRestart(): boolean {
  const pressed = touch.restart
  touch.restart = false
  return pressed
}

/** Keyboard and touch, merged. */
export function createInput(scene: Phaser.Scene): () => InputState {
  const kb = scene.input.keyboard
  if (!kb) throw new Error('Keyboard input is not available')

  const K = Phaser.Input.Keyboard.KeyCodes
  const keys = kb.addKeys({
    left: K.LEFT, a: K.A,
    right: K.RIGHT, d: K.D,
    up: K.UP, w: K.W, space: K.SPACE,
    r: K.R,
  }) as Record<'left' | 'a' | 'right' | 'd' | 'up' | 'w' | 'space' | 'r', Phaser.Input.Keyboard.Key>

  return () => ({
    left: keys.left.isDown || keys.a.isDown || touch.left,
    right: keys.right.isDown || keys.d.isDown || touch.right,
    jump: keys.up.isDown || keys.w.isDown || keys.space.isDown || touch.jump,
    restart: Phaser.Input.Keyboard.JustDown(keys.r) || takeTouchRestart(),
  })
}
