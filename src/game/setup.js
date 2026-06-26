import { state, normalizePlayers, normalizeWords } from "../state.js";
import { button, playerBadge, screen } from "../components/ui.js";

export function renderSettings() {
  const playerRows = state.players
    .map(
      (name, index) => `
        <label class="player-row">
          ${playerBadge(index)}
          <input value="${escapeHtml(name)}" data-player-index="${index}" aria-label="Имя игрока ${index + 1}" maxlength="18" />
          <button class="icon-btn danger" data-action="remove-player" data-index="${index}" aria-label="Удалить игрока">×</button>
        </label>
      `
    )
    .join("");

  return screen(
    "Настройки",
    `
      <div class="panel">
        <div class="panel-title">Количество игроков</div>
        <div class="counter">
          <button class="icon-btn" data-action="decrease-players" aria-label="Уменьшить">−</button>
          <strong>${state.players.length}</strong>
          <button class="icon-btn" data-action="increase-players" aria-label="Увеличить">+</button>
        </div>
        <div class="limits"><span>Мин: 2</span><span>Макс: 10</span></div>
      </div>

      <div class="panel">
        <div class="panel-title">Имена игроков</div>
        <div class="players-list">${playerRows}</div>
        ${button("+ Добавить игрока", "add-player", "secondary", state.players.length >= 10 ? "disabled" : "")}
      </div>

      <div class="panel">
        <div class="panel-title">Слова для игры</div>
        <button class="word-preview" data-action="edit-words">
          <span>${escapeHtml(state.words.slice(0, 5).join(", "))}${state.words.length > 5 ? ", ..." : ""}</span>
          <span aria-hidden="true">✎</span>
        </button>
      </div>

      <p class="error" data-error></p>
      ${button("Сохранить настройки", "save-settings", "success")}
      ${button("Главное меню", "menu", "quiet")}
    `,
    { step: "2" }
  );
}

export function renderWordsEditor() {
  return screen(
    "Слова для игры",
    `
      <p class="muted centered">Введите слова через запятую</p>
      <textarea class="words-input" data-words-input rows="10">${escapeHtml(state.words.join(", "))}</textarea>
      <div class="hint">
        <strong>От 2 слов</strong>
        <span>Лучше 5-20 слов, без слишком чувствительных тем.</span>
      </div>
      <p class="error" data-error></p>
      ${button("Готово", "save-words", "success")}
      ${button("Назад", "settings", "quiet")}
    `,
    { step: "3" }
  );
}

export function syncPlayerInputs(root) {
  const inputs = [...root.querySelectorAll("[data-player-index]")];
  const names = inputs.map((input) => input.value);
  state.players = normalizePlayers(names);
}

export function syncWordsInput(root) {
  const textarea = root.querySelector("[data-words-input]");
  state.words = normalizeWords(textarea?.value || "");
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
