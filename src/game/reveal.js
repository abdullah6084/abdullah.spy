import { state } from "../state.js";
import { button, screen } from "../components/ui.js";
import { escapeHtml } from "./setup.js";

let visible = false;

export function resetRevealCard() {
  visible = false;
}

export function renderReveal() {
  const playerName = escapeHtml(state.players[state.currentPlayerIndex]);
  const word = state.currentPlayerIndex === state.spyIndex ? state.spyWord : state.commonWord;
  const isLast = state.currentPlayerIndex === state.players.length - 1;

  return screen(
    "Раздача слов",
    `
      <p class="muted centered">Игрок ${state.currentPlayerIndex + 1} из ${state.players.length}</p>
      <h2 class="handoff">Передайте телефон игроку: ${playerName}</h2>
      <button class="word-card ${visible ? "is-visible" : ""}" data-action="${visible ? "hide-word" : "show-word"}">
        <span class="word-front">
          <span class="eye">◉</span>
          <span>Нажмите, чтобы посмотреть слово</span>
        </span>
        <span class="word-back">${escapeHtml(word)}</span>
      </button>
      <p class="privacy">Только вы видите свое слово. Не показывайте другим игрокам.</p>
      ${
        visible
          ? button(isLast ? "Перейти к обсуждению" : "Скрыть и передать", "hide-word", "secondary")
          : button("Показать слово", "show-word", "primary")
      }
      <div class="dots">${state.players
        .map((_, index) => `<span class="${index === state.currentPlayerIndex ? "active" : ""}"></span>`)
        .join("")}</div>
    `,
    { step: "4" }
  );
}

export function showWord() {
  visible = true;
}

export function hideWordAndAdvance() {
  visible = false;
  if (state.currentPlayerIndex >= state.players.length - 1) {
    state.phase = "discussion";
    return;
  }
  state.currentPlayerIndex += 1;
}
