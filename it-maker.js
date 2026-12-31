/* "Programmed & created by Warith Al-Awadi" credit for the IT program family (English only).
   The same file ships in IT 8085, IT Circuits, IT Arduino and IT Quiz: edit all four together.
   It fills every element marked data-it-maker-slot (data-it-maker-slot="compact" for a shorter line).
   It has no background or colour of its own: it takes the text colour of the place it sits in. */
(() => {
  "use strict";
  if (window.ITMaker) return;
  const LINKS = [
    ["instagram", "https://instagram.com/lof9x", "Instagram · lof9x"],
    ["telegram", "https://t.me/lof99", "Telegram · lof99"],
    ["github", "https://github.com/Warithh", "GitHub · Warithh"],
    ["shlon", "https://www.instagram.com/shlon.tech", "shlon.tech"],
    ["web", "https://warithh.github.io/lof9x/", "Website · lof9x"],
    ["mail", "https://mail.google.com/mail/?view=cm&fs=1&to=warthmohamed99@gmail.com", "warthmohamed99@gmail.com"],
  ];
  const ICONS = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>',
    telegram: '<path d="M21 5L2.5 12.5l6 2 2 6L21 5z"/><path d="M8.5 14.5L18 8"/>',
    github: '<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    shlon: '<path d="M4 19h16M4 10h16M12 3l9 5H3l9-5z"/><path d="M6 10v9M10 10v9M14 10v9M18 10v9"/>',
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/>',
  };
  const CSS = `
.it-maker{display:inline-flex;align-items:center;gap:6px;margin:0;padding:0;color:inherit;background:none;border:0;
  font-family:inherit;font-size:10px;font-weight:600;line-height:1.2;letter-spacing:0;text-transform:none;
  direction:ltr;white-space:nowrap;opacity:.7;vertical-align:middle}
.it-maker b{font-weight:800}
.it-maker__links{display:inline-flex;gap:1px}
.it-maker a{display:inline-grid;place-items:center;width:15px;height:15px;border-radius:4px;color:inherit;text-decoration:none}
.it-maker a:hover,.it-maker a:focus-visible{background:rgba(127,127,127,.22);outline:none}
.it-maker svg{width:11px;height:11px}
@media print{.it-maker__links{display:none}}`;
  function credit(compact) {
    const links = LINKS.map(([key, href, title]) =>
      `<a href="${href}" target="_blank" rel="noopener" title="${title}" aria-label="${title}">` +
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key]}</svg></a>`).join("");
    const label = compact ? "by <b>Warith Al-Awadi</b>" : "Programmed &amp; created by <b>Warith Al-Awadi</b>";
    return `<span class="it-maker" title="Programmed &amp; created by Warith Al-Awadi"><span>${label}</span><span class="it-maker__links">${links}</span></span>`;
  }
  function fill() {
    document.querySelectorAll("[data-it-maker-slot]").forEach((slot) => {
      if (slot.querySelector(".it-maker")) return;
      slot.innerHTML = credit(slot.getAttribute("data-it-maker-slot") === "compact");
    });
  }
  function start() {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    fill();
    // pages built by a framework add their header later or rebuild it: fill new slots as they appear
    new MutationObserver(fill).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  window.ITMaker = { links: LINKS.map(([, href]) => href) };
})();
