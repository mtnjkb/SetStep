function celebratePersonalRecordResult(resultElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const badge = document.createElement("span");
  badge.className = "personal-record-celebration-badge";
  badge.textContent = "New PR!";
  badge.setAttribute("aria-hidden", "true");

  const heading = resultElement.querySelector("h2");
  heading.append(" ", badge);

  const confetti = document.createElement("span");
  confetti.className = "personal-record-confetti";
  confetti.setAttribute("aria-hidden", "true");

  for (let index = 0; index < 10; index += 1) {
    const piece = document.createElement("span");
    piece.className = "personal-record-confetti-piece";
    confetti.append(piece);
  }

  resultElement.append(confetti);
  window.setTimeout(() => {
    badge.remove();
    confetti.remove();
  }, 1100);
}
