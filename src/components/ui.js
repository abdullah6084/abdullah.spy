export function screen(title, content, options = {}) {
  const step = options.step ? `<span class="step">${options.step}</span>` : "";
  const className = options.className ? ` ${options.className}` : "";

  return `
    <section class="screen${className}">
      <div class="topline">
        ${step}
        ${title ? `<h1>${title}</h1>` : ""}
      </div>
      <div class="screen-body">${content}</div>
    </section>
  `;
}

export function playerBadge(index) {
  const colors = ["violet", "gold", "green", "blue", "pink", "teal", "orange", "red", "mint", "silver"];
  return `<span class="badge ${colors[index % colors.length]}">${index + 1}</span>`;
}

export function button(label, action, className = "primary", attrs = "") {
  return `<button class="btn ${className}" data-action="${action}" ${attrs}>${label}</button>`;
}
