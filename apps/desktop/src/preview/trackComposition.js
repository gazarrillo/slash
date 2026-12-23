(() => {
  const finish = () => {
    globalThis.__slashPreviewComposition?.resolve();
    delete globalThis.__slashPreviewComposition;
  };
  document.addEventListener(
    "compositionstart",
    () => {
      finish();
      globalThis.__slashPreviewComposition = Promise.withResolvers();
    },
    true,
  );
  document.addEventListener("compositionend", finish, true);
  document.addEventListener("blur", finish, true);
})();
