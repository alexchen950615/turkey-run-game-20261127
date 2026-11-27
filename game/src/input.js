// Keyboard + mouse input, edge-triggered: the game asks "was jump pressed
// since the last frame?" instead of polling a held key.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // edge-triggered, consumed by the game each frame
  let pointerJump = false;
  let pointerPos = { x: 0, y: 0 };

  function codeOf(event) {
    return event.code;
  }

  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
    if (!keys.has(event.code)) pressed.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    pointerPos = canvasPoint(event);
    pointerJump = true;
  });

  return {
    get jumpPressed() {
      return (
        pressed.has('Space') ||
        pressed.has('ArrowUp') ||
        pressed.has('KeyW') ||
        pointerJump
      );
    },
    get slideHeld() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    get sprintHeld() {
      return keys.has('ShiftLeft') || keys.has('ShiftRight');
    },
    get pausePressed() {
      return pressed.has('KeyP') || pressed.has('Escape');
    },
    get restartPressed() {
      return pressed.has('KeyR') || pressed.has('Enter');
    },
    get mutePressed() {
      return pressed.has('KeyM');
    },
    get anyPressed() {
      return pressed.size > 0 || pointerJump;
    },
    get pointer() {
      return pointerPos;
    },
    get pointerClicked() {
      return pointerJump;
    },
    endFrame() {
      pressed.clear();
      pointerJump = false;
    },
  };
}
