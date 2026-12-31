// Descarga breve al completar una acción importante. Es decorativa: el estado ya se comunica en texto.
export function playEnergyBurst(target) {
  if (!target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const burst = document.createElement("span");
  burst.className = "energy-burst";
  burst.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 12; i += 1) {
    const cell = document.createElement("i");
    const angle = (i / 12) * Math.PI * 2;
    const reach = i % 2 ? 34 : 52;
    cell.style.setProperty("--dx", `${Math.round(Math.cos(angle) * reach)}px`);
    cell.style.setProperty("--dy", `${Math.round(Math.sin(angle) * reach * 0.6)}px`);
    burst.append(cell);
  }
  target.classList.add("is-charged");
  target.append(burst);
  setTimeout(() => {
    burst.remove();
    target.classList.remove("is-charged");
  }, 900);
}
