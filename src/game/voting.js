import { state } from "../state.js";
import { button, playerBadge, screen } from "../components/ui.js";
import { escapeHtml } from "./setup.js";

export function renderDiscussion() {
  return screen(
    "Обсуждение",
    `
      <div class="chat-art" aria-hidden="true">
        <span></span><span></span><span></span>
      </div>
      <h2 class="centered">Обсуждайте и попытайтесь найти шпиона!</h2>
      <p class="muted centered">Когда будете готовы, начните голосование.</p>
      ${button("Начать голосование", "start-voting", "primary")}
    `,
    { step: "5", className: "discussion-screen" }
  );
}

export function renderVoting() {
  const rows = state.players
    .map(
      (name, index) => `
        <label class="vote-row ${state.selectedVoteIndex === index ? "selected" : ""}">
          <input type="radio" name="vote" value="${index}" ${state.selectedVoteIndex === index ? "checked" : ""} />
          ${playerBadge(index)}
          <span>${escapeHtml(name)}</span>
        </label>
      `
    )
    .join("");

  return screen(
    "Голосование",
    `
      <p class="muted centered">Выберите игрока, который, по-вашему, шпион</p>
      <div class="vote-list">${rows}</div>
      <p class="error" data-error></p>
      ${button("Проголосовать", "vote", "primary", state.selectedVoteIndex === null ? "disabled" : "")}
    `,
    { step: "6" }
  );
}
