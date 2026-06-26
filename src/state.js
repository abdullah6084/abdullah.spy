export const defaultSettings = {
  players: ["Али", "Мурад", "Зара", "Ибрагим", "Хадиджа"],
  words: ["яблоко", "кошка", "солнце", "море", "книга", "машина", "шоколад", "арбуз", "телефон", "корабль"]
};

export const state = {
  phase: "menu",
  players: [...defaultSettings.players],
  words: [...defaultSettings.words],
  spyIndex: -1,
  commonWord: "",
  spyWord: "",
  votes: [],
  currentPlayerIndex: 0,
  selectedVoteIndex: null
};

export function applySettings(settings) {
  state.players = normalizePlayers(settings?.players);
  state.words = normalizeWords(settings?.words);
}

export function normalizePlayers(players) {
  const clean = (players || [])
    .map((name) => String(name || "").trim())
    .filter(Boolean)
    .slice(0, 10);

  while (clean.length < 2) {
    clean.push(`Игрок ${clean.length + 1}`);
  }

  return clean;
}

export function normalizeWords(input) {
  const raw = Array.isArray(input) ? input.join(",") : String(input || "");
  const unique = new Map();

  raw
    .split(",")
    .map((word) => word.trim())
    .filter(Boolean)
    .forEach((word) => unique.set(word.toLocaleLowerCase("ru"), word));

  return [...unique.values()].slice(0, 80);
}

export function beginGame() {
  const words = normalizeWords(state.words);
  const players = normalizePlayers(state.players);

  if (players.length < 2) {
    throw new Error("Нужно минимум 2 игрока.");
  }

  if (words.length < 2) {
    throw new Error("Нужно минимум 2 разных слова.");
  }

  const commonIndex = randomIndex(words.length);
  let spyWordIndex = randomIndex(words.length);

  while (spyWordIndex === commonIndex) {
    spyWordIndex = randomIndex(words.length);
  }

  state.players = players;
  state.words = words;
  state.spyIndex = randomIndex(players.length);
  state.commonWord = words[commonIndex];
  state.spyWord = words[spyWordIndex];
  state.votes = [];
  state.currentPlayerIndex = 0;
  state.selectedVoteIndex = null;
  state.phase = "reveal";
}

export function resetRound() {
  beginGame();
}

export function clearGameState() {
  state.spyIndex = -1;
  state.commonWord = "";
  state.spyWord = "";
  state.votes = [];
  state.currentPlayerIndex = 0;
  state.selectedVoteIndex = null;
}

export function randomIndex(length) {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] % length;
}
