// In-page confirmation for clearing only Ocean Explorer's saved progress.
const GAME_STORAGE_KEYS = [
  "ocean-explorer-earned-badges",
  "ocean-explorer-discovered-spots",
  "ocean-explorer-relaxed",
  "ocean-explorer-progress",
  "ocean-explorer-opened-chests",
  "ocean-explorer-visited-ships",
];
const RESET_ERROR_MESSAGE = "Progress could not be reset. Check your browser storage settings and try again.";

function init() {
  const trigger = document.querySelector("[data-reset-open]");
  const panel = document.querySelector("#progress-reset-panel");
  const confirm = document.querySelector("[data-reset-confirm]");
  const cancel = document.querySelector("[data-reset-cancel]");
  const error = document.querySelector("#progress-reset-error");
  if (!trigger || !panel || !confirm || !cancel || !error) return;

  function closePanel() {
    panel.hidden = true;
    error.hidden = true;
    trigger.focus();
  }

  function resetProgress() {
    try {
      const storage = window.localStorage;
      GAME_STORAGE_KEYS.forEach((key) => storage.removeItem(key));
      window.location.reload();
    } catch (caughtError) {
      console.error("Game progress reset failed.", caughtError);
      error.textContent = RESET_ERROR_MESSAGE;
      error.hidden = false;
      cancel.focus();
    }
  }

  trigger.addEventListener("click", () => {
    panel.hidden = false;
    error.hidden = true;
    confirm.focus();
  });
  confirm.addEventListener("click", resetProgress);
  cancel.addEventListener("click", closePanel);
  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closePanel();
    }
  });
}

try {
  init();
} catch (error) {
  console.error("Game progress reset controls failed to initialize.", error);
}
