// Keyboard and mouse input. The game reads a plain state object each
// frame; this module keeps that object up to date and reports one-shot
// presses (jump, start, restart) so the game loop can consume them.

export function createInput(canvas) {
  const state = {
    left: false,
    right: false,
    jumpHeld: false,
    jumpPressed: false, // consumed by the game loop each frame
    enterPressed: false,
    restartPressed: false,
    clickX: -1,
    clickY: -1,
    clicked: false, // a mouse click waiting to be consumed
  };

  const downKeys = new Set();

  function keyName(e) {
    return e.key;
  }

  window.addEventListener('keydown', (e) => {
    const k = keyName(e);
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(k)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    downKeys.add(k);
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') state.left = true;
    if (k === 'ArrowRight' || k === 'd' || k === 'D') state.right = true;
    if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === ' ') {
      state.jumpHeld = true;
      state.jumpPressed = true;
    }
    if (k === 'Enter') state.enterPressed = true;
    if (k === 'r' || k === 'R') state.restartPressed = true;
  });

  window.addEventListener('keyup', (e) => {
    const k = keyName(e);
    downKeys.delete(k);
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') state.left = false;
    if (k === 'ArrowRight' || k === 'd' || k === 'D') state.right = false;
    if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === ' ') state.jumpHeld = false;
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    // Convert to the canvas's internal 1280x720 coordinates.
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    state.clickX = (e.clientX - rect.left) * sx;
    state.clickY = (e.clientY - rect.top) * sy;
    state.clicked = true;
  });

  // The game loop calls this after reading the one-shot flags.
  state.consume = function consume() {
    state.jumpPressed = false;
    state.enterPressed = false;
    state.restartPressed = false;
    state.clicked = false;
  };

  // Convenience: the jump action for this frame.
  state.jump = function jump() {
    return state.jumpPressed || state.jumpHeld;
  };

  return state;
}

// True when a click point falls inside a rectangle.
export function clickedInside(input, rect) {
  return (
    input.clicked &&
    input.clickX >= rect.x &&
    input.clickX <= rect.x + rect.w &&
    input.clickY >= rect.y &&
    input.clickY <= rect.y + rect.h
  );
}
