// Lazy modal host for the human-versus-bot chess game.
const HOST_TITLE = "Island Chess Table";
const START_MESSAGE = "Choose a difficulty. You play White; the bot plays Black.";
const LOAD_FAILURE_MESSAGE = "Chess could not load, you can skip it";
const BOT_MOVE_DELAY_MIN = 300;
const BOT_MOVE_DELAY_RANGE = 301;

export function createChessHost({
  onOpen = () => {},
  onClose = () => {},
  onChampionWin = () => {},
} = {}) {
  const gameShell = document.querySelector(".game-shell");
  if (!gameShell) throw new Error("The chess overlay needs a .game-shell container.");

  const overlay = document.createElement("div");
  overlay.className = "chess-host-overlay";
  overlay.hidden = true;
  overlay.setAttribute("aria-hidden", "true");

  const panel = document.createElement("section");
  panel.className = "chess-host-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-labelledby", "chess-host-title");

  const header = document.createElement("header");
  header.className = "chess-host-header";
  const title = document.createElement("h2");
  title.id = "chess-host-title";
  title.textContent = HOST_TITLE;
  const closeButton = makeButton("Close", "chess-host-close");
  header.append(title, closeButton);

  const turn = document.createElement("p");
  turn.className = "chess-host-turn";
  turn.setAttribute("aria-live", "polite");
  const startScreen = document.createElement("section");
  startScreen.className = "chess-start-screen";
  const startTitle = document.createElement("h3");
  startTitle.textContent = "Choose a difficulty";
  const startDescription = document.createElement("p");
  startDescription.textContent = "You play White; the bot plays Black.";
  const difficultyButtons = document.createElement("div");
  difficultyButtons.className = "chess-difficulty-buttons";
  const easyButton = makeButton("Easy", "chess-host-button");
  const normalButton = makeButton("Normal", "chess-host-button");
  difficultyButtons.append(easyButton, normalButton);
  startScreen.append(startTitle, startDescription, difficultyButtons);

  const content = document.createElement("div");
  content.className = "chess-host-content";
  content.hidden = true;
  const boardRegion = document.createElement("div");
  boardRegion.className = "chess-board-region";
  const boardMount = document.createElement("div");
  boardMount.className = "chess-board-mount";
  const promotionMount = document.createElement("div");
  promotionMount.className = "chess-promotion-mount";
  promotionMount.hidden = true;
  boardRegion.append(boardMount, promotionMount);

  const historyPanel = document.createElement("aside");
  historyPanel.className = "chess-history-panel";
  const historyTitle = document.createElement("h3");
  historyTitle.textContent = "Moves";
  const moveList = document.createElement("ol");
  moveList.className = "chess-move-list";
  moveList.setAttribute("aria-label", "Move list");
  historyPanel.append(historyTitle, moveList);
  content.append(boardRegion, historyPanel);

  const footer = document.createElement("footer");
  footer.className = "chess-host-footer";
  const newGameButton = makeButton("New game", "chess-host-button");
  const skipButton = makeButton("Skip", "chess-host-button chess-host-skip");
  footer.append(newGameButton, skipButton);
  panel.append(header, turn, startScreen, content, footer);
  overlay.append(panel);
  gameShell.append(overlay);

  let board = null;
  let botModule = null;
  let difficulty = null;
  let botTimeout = null;
  let botThinking = false;
  let manualBlackTurn = false;
  let championAwarded = false;
  let gameSession = 0;
  let previouslyFocused = null;
  let loading = false;

  function isOpen() {
    return !overlay.hidden;
  }

  function open() {
    if (isOpen()) return false;
    previouslyFocused = document.activeElement;
    overlay.hidden = false;
    overlay.setAttribute("aria-hidden", "false");
    showStartScreen();
    onOpen();
    closeButton.focus();
    if (board) board.refresh();
    else loadBoard();
    return true;
  }

  function close() {
    if (!isOpen()) return;
    endCurrentGame();
    overlay.hidden = true;
    overlay.setAttribute("aria-hidden", "true");
    onClose();
    if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
      previouslyFocused.focus();
    }
  }

  async function loadBoard() {
    if (board || loading) return;
    loading = true;
    try {
      const { createChessBoard } = await import("./chessBoard.js");
      board = createChessBoard(boardMount, promotionMount, renderState);
      board.setInputEnabled(false);
      board.resize();
      if (isOpen()) easyButton.focus();
    } catch (error) {
      console.error("Chess board initialization failed; chess remains unavailable.", error);
      startScreen.hidden = true;
      content.hidden = true;
      turn.textContent = LOAD_FAILURE_MESSAGE;
      boardMount.replaceChildren();
    } finally {
      loading = false;
    }
  }

  function renderState(state) {
    moveList.replaceChildren(...state.history.map((san, index) => {
      const item = document.createElement("li");
      const moveNumber = Math.floor(index / 2) + 1;
      item.textContent = `${moveNumber}${index % 2 ? "..." : "."} ${san}`;
      return item;
    }));
    moveList.lastElementChild?.scrollIntoView({ block: "nearest" });

    if (!difficulty) {
      turn.textContent = START_MESSAGE;
      board?.setInputEnabled(false);
      return;
    }
    if (state.isOver) {
      cancelBotTimeout();
      botThinking = false;
      manualBlackTurn = false;
      board?.setInputEnabled(false);
      turn.textContent = state.statusText;
      if (state.resultType === "checkmate" && state.winner === "w" && !championAwarded) {
        championAwarded = true;
        onChampionWin();
      }
      return;
    }
    if (state.turn === "b" && !manualBlackTurn) {
      board?.setInputEnabled(false);
      if (botTimeout === null && !botThinking) scheduleBotMove();
      return;
    }

    if (state.turn === "w") manualBlackTurn = false;
    board?.setInputEnabled(true);
    turn.textContent = manualBlackTurn
      ? "Bot unavailable; play Black or skip the game."
      : state.statusText;
  }

  function startGame(selectedDifficulty) {
    if (!board) return;
    cancelBotTimeout();
    gameSession += 1;
    difficulty = selectedDifficulty;
    manualBlackTurn = false;
    championAwarded = false;
    startScreen.hidden = true;
    content.hidden = false;
    board.resize();
    board.setInputEnabled(true);
    board.reset();
  }

  function startNewGame() {
    if (!difficulty) {
      if (!board && !loading) loadBoard();
      else turn.textContent = START_MESSAGE;
      return;
    }
    startGame(difficulty);
  }

  function showStartScreen() {
    cancelBotTimeout();
    gameSession += 1;
    difficulty = null;
    manualBlackTurn = false;
    championAwarded = false;
    startScreen.hidden = false;
    content.hidden = true;
    turn.textContent = START_MESSAGE;
    board?.setInputEnabled(false);
    board?.reset();
    board?.setInputEnabled(false);
  }

  function endCurrentGame() {
    cancelBotTimeout();
    gameSession += 1;
    botThinking = false;
    difficulty = null;
    manualBlackTurn = false;
    championAwarded = false;
    board?.setInputEnabled(false);
    board?.reset();
    board?.setInputEnabled(false);
  }

  function scheduleBotMove() {
    turn.textContent = "Bot is thinking…";
    botThinking = true;
    const currentSession = gameSession;
    const delay = BOT_MOVE_DELAY_MIN + Math.floor(Math.random() * BOT_MOVE_DELAY_RANGE);
    botTimeout = window.setTimeout(() => {
      botTimeout = null;
      moveBot(currentSession);
    }, delay);
  }

  async function moveBot(currentSession) {
    try {
      botModule ??= await import("./chessBot.js");
      if (!isCurrentGame(currentSession) || !board || board.getTurn() !== "b") return;
      const move = botModule.chooseBotMove(board.getFen(), difficulty);
      if (!move || !board.playMove(move)) throw new Error("The bot returned no usable move.");
    } catch (error) {
      if (!isCurrentGame(currentSession)) return;
      console.error("Chess bot move failed; manual play is available.", error);
      botThinking = false;
      manualBlackTurn = true;
      board?.setInputEnabled(true);
      turn.textContent = "Bot could not move. Continue with Black or skip the game.";
    } finally {
      botThinking = false;
    }
  }

  function isCurrentGame(session) {
    return isOpen() && difficulty !== null && gameSession === session;
  }

  function cancelBotTimeout() {
    if (botTimeout !== null) window.clearTimeout(botTimeout);
    botTimeout = null;
    botThinking = false;
  }

  easyButton.addEventListener("click", () => startGame("easy"));
  normalButton.addEventListener("click", () => startGame("normal"));
  closeButton.addEventListener("click", close);
  skipButton.addEventListener("click", close);
  newGameButton.addEventListener("click", startNewGame);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      event.preventDefault();
      close();
    }
  });

  return { open, close, isOpen };
}

function makeButton(label, className) {
  const button = document.createElement("button");
  button.className = className;
  button.type = "button";
  button.textContent = label;
  return button;
}
