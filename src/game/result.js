import { state } from "../state.js";
import { button, screen } from "../components/ui.js";
import { escapeHtml } from "./setup.js";

export function renderResult() {
  const guessedIndex = state.votes[0];
  const playersWon = guessedIndex === state.spyIndex;
  const guessedName = escapeHtml(state.players[guessedIndex] || "никто");
  const spyName = escapeHtml(state.players[state.spyIndex]);

  return screen(
    "Результат",
    `
      <div class="result-burst ${playersWon ? "players" : "spy"}">
        <span>${playersWon ? "Игроки выиграли" : "Шпион выиграл"}</span>
      </div>
      <div class="result-info">
        <p>Вы выбрали: <strong>${guessedName}</strong></p>
        <p>Шпионом был: <strong>${spyName}</strong></p>
        <p>Слово шпиона: <strong>${escapeHtml(state.spyWord)}</strong></p>
        <p>Общее слово: <strong>${escapeHtml(state.commonWord)}</strong></p>
      </div>
      ${button("Заново", "restart", "secondary")}
      ${button("Главное меню", "menu", "quiet")}
    `,
    { step: "7", className: "result-screen" }
  );
}
