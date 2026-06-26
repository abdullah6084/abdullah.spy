import { loadSettings, saveSettings } from "./db.js";
import { applySettings, beginGame, clearGameState, defaultSettings, normalizePlayers, resetRound, state } from "./state.js";
import { button, screen } from "./components/ui.js";
import { escapeHtml, renderSettings, renderWordsEditor, syncPlayerInputs, syncWordsInput } from "./game/setup.js";
import { hideWordAndAdvance, renderReveal, resetRevealCard, showWord } from "./game/reveal.js";
import { renderDiscussion, renderVoting } from "./game/voting.js";
import { renderResult } from "./game/result.js";

const root = document.querySelector("#app");

export async function initApp() {
  try {
    const saved = await loadSettings();
    applySettings(saved || defaultSettings);
  } catch (error) {
    console.warn("IndexedDB is unavailable, using defaults.", error);
    applySettings(defaultSettings);
  }

  bindEvents();
  render();
}

function bindEvents() {
  root.addEventListener("click", handleClick);
  root.addEventListener("input", handleInput);
  root.addEventListener("change", handleChange);
}

function render() {
  const views = {
    menu: renderMenu,
    settings: renderSettings,
    words: renderWordsEditor,
    reveal: renderReveal,
    discussion: renderDiscussion,
    voting: renderVoting,
    result: renderResult
  };

  root.innerHTML = views[state.phase]();
}

function renderMenu() {
  return screen(
    "",
    `
      <div class="brand-mark">
        <div class="hat"></div>
        <div class="eyes"></div>
      </div>
      <h1 class="logo"><span>Abdullah</span><span>Spy</span></h1>
      <p class="subtitle">Скрытое слово</p>
      ${button("▶ Старт", "start", "primary large")}
      ${button("⚙ Настройки", "settings", "secondary large")}
      <button class="help" data-action="help">? Как играть?</button>
    `,
    { step: "1", className: "menu-screen" }
  );
}

async function handleClick(event) {
  const actionElement = event.target.closest("[data-action]");
  if (!actionElement) return;

  const action = actionElement.dataset.action;

  if (state.phase === "settings") {
    syncPlayerInputs(root);
  }

  const actions = {
    start: async () => {
      await persistSettings();
      return tryStartGame();
    },
    settings: () => {
      state.phase = "settings";
    },
    menu: () => {
      clearGameState();
      state.phase = "menu";
    },
    help: () => {
      root.querySelector(".help").textContent = "Передавайте телефон. У шпиона другое слово.";
    },
    "add-player": () => {
      if (state.players.length < 10) state.players.push(`Игрок ${state.players.length + 1}`);
    },
    "remove-player": () => {
      if (state.players.length > 2) state.players.splice(Number(actionElement.dataset.index), 1);
    },
    "increase-players": () => {
      if (state.players.length < 10) state.players.push(`Игрок ${state.players.length + 1}`);
    },
    "decrease-players": () => {
      if (state.players.length > 2) state.players.pop();
    },
    "edit-words": () => {
      state.phase = "words";
    },
    "save-words": () => {
      syncWordsInput(root);
      if (state.words.length < 2) {
        setError("Добавьте минимум 2 разных слова.");
        return false;
      }
      state.phase = "settings";
    },
    "save-settings": async () => {
      if (!validateSettings()) return false;
      await persistSettings();
      state.phase = "menu";
    },
    "show-word": () => showWord(),
    "hide-word": () => hideWordAndAdvance(),
    "start-voting": () => {
      state.phase = "voting";
    },
    vote: () => {
      if (state.selectedVoteIndex === null) {
        setError("Выберите одного игрока.");
        return false;
      }
      state.votes = [state.selectedVoteIndex];
      state.phase = "result";
    },
    restart: async () => {
      await persistSettings();
      resetRevealCard();
      resetRound();
    }
  };

  const handled = await actions[action]?.();
  if (handled === false) return;
  render();
}

function handleInput(event) {
  if (event.target.matches("[data-player-index]")) {
    const index = Number(event.target.dataset.playerIndex);
    state.players[index] = event.target.value;
  }
}

function handleChange(event) {
  if (event.target.name === "vote") {
    state.selectedVoteIndex = Number(event.target.value);
    render();
  }
}

function validateSettings() {
  state.players = normalizePlayers(state.players);

  if (state.players.length < 2 || state.players.length > 10) {
    setError("Количество игроков должно быть от 2 до 10.");
    return false;
  }

  if (state.words.length < 2) {
    setError("Добавьте минимум 2 разных слова.");
    return false;
  }

  return true;
}

async function persistSettings() {
  state.players = normalizePlayers(state.players);
  await saveSettings({
    players: state.players,
    words: state.words,
    lastUsedSettings: new Date().toISOString()
  });
}

function tryStartGame() {
  try {
    beginGame();
    resetRevealCard();
    return true;
  } catch (error) {
    state.phase = "settings";
    render();
    setError(escapeHtml(error.message));
    return false;
  }
}

function setError(message) {
  const target = root.querySelector("[data-error]");
  if (target) target.textContent = message;
}
