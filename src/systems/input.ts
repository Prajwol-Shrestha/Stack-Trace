import Phaser from 'phaser'

export interface InputState {
  left: boolean
  right: boolean
  jump: boolean
  restart: boolean
}

// Keyboard only for now. Touch buttons (Milestone 4) will OR their flags in here.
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
    left: keys.left.isDown || keys.a.isDown,
    right: keys.right.isDown || keys.d.isDown,
    jump: keys.up.isDown || keys.w.isDown || keys.space.isDown,
    restart: Phaser.Input.Keyboard.JustDown(keys.r),
  })
}
