(async (guestId) => {
  const composition = globalThis.__slashPreviewComposition;
  if (composition) {
    const field = document.activeElement;
    let timer;
    try {
      await Promise.race([
        composition.promise,
        new Promise((_, reject) => {
          timer = setTimeout(
            () => reject(new Error("Text composition is still active. Retry the pointer action.")),
            3000,
          );
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
    if (document.activeElement !== field || globalThis.__slashPreviewComposition) {
      throw new Error("The active input changed. Retry the pointer action.");
    }
  }
  const state = (globalThis.__slashPreviewFocus ??= { saved: null, presses: [] });
  const active = document.activeElement;
  let pressed = false;
  try {
    pressed = active?.tagName === "WEBVIEW" && state.presses.includes(active.getWebContentsId());
  } catch {}
  if (!pressed) {
    state.saved =
      active && active !== document.body && active.tagName !== "WEBVIEW" ? active : null;
  }
  state.presses.push(guestId);
})(__guestId__);
