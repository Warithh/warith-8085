// A small text credit at the foot of every published project by Warith Al-Awadi. Text only, no picture.
// <maker-card></maker-card> follows the page language; lang="ar" or lang="en" fixes it.
// Colours come from the page through --maker-bg, --maker-ink, --maker-soft, --maker-line, --maker-accent,
// --maker-accent-ink, --maker-radius, --maker-font and --maker-display.
(() => {
  "use strict";
  if (!globalThis.customElements || customElements.get("maker-card")) return;
  const HOME = "https://warithh.github.io/lof9x/";
  const TEXT = {
    ar: {
      label: "تصميم وبرمجة", name: "وارث العوادي",
      about: "أستاذ جامعي ومطوّر برمجيات، الكلية التقنية الهندسية، النجف.",
      site: "الموقع الشخصي", work: "كل المشاريع", home: HOME, projects: HOME + "projects.html",
    },
    en: {
      label: "Designed and built by", name: "Warith Al-Awadi",
      about: "University lecturer and software developer, Engineering Technical College, Najaf.",
      site: "Personal site", work: "All projects", home: HOME + "en/", projects: HOME + "en/projects.html",
    },
  };
  const SOCIAL = [
    ["GitHub", "https://github.com/Warithh", '<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>'],
    ["LinkedIn", "https://www.linkedin.com/in/%D9%88%D8%A7%D8%B1%D8%AB-%D9%85%D8%AD%D9%85%D8%AF-%D8%A7%D9%84%D8%B9%D9%88%D8%A7%D8%AF%D9%8A-835836319", '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0"/>'],
    ["Telegram", "https://t.me/lof99", '<path d="M21 5L2.5 12.5l6 2 2 6L21 5z"/><path d="M8.5 14.5L18 8"/>'],
    ["Instagram", "https://www.instagram.com/lof9x", '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5v.01"/>'],
  ];
  const CSS = `
:host{display:block;container-type:inline-size;
  --mk-bg:var(--maker-bg,#fff);--mk-ink:var(--maker-ink,#16181d);--mk-soft:var(--maker-soft,#5b606b);--mk-line:var(--maker-line,#d9dce3);
  --mk-accent:var(--maker-accent,#16181d);--mk-r:var(--maker-radius,14px);
  color:var(--mk-ink);font-family:var(--maker-font,inherit);font-size:14px;line-height:1.7;text-align:start}
:host([hidden]){display:none}
*{box-sizing:border-box}
.card{display:flex;align-items:center;justify-content:space-between;gap:8px 28px;border:1px solid var(--mk-line);border-radius:var(--mk-r);padding:12px 18px;background:var(--mk-bg)}
.text{min-width:0}
p{margin:0}
.who span,.about{color:var(--mk-soft)}
.who b{font-size:16px;font-weight:700}
.links{display:flex;flex:none;align-items:center}
a{color:inherit;text-decoration:none}
.go{display:inline-flex;align-items:center;min-height:44px;padding:0 10px;font-weight:600;text-decoration:underline;text-decoration-color:var(--mk-soft);text-underline-offset:5px;white-space:nowrap}
.go:hover{text-decoration-color:currentColor}
.icons{display:flex}
.icon{display:grid;place-items:center;width:44px;height:44px;color:var(--mk-soft)}
.icon:hover{color:var(--mk-ink)}
.icon svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
a:focus-visible{outline:3px solid var(--mk-accent);outline-offset:-2px;border-radius:6px}
@container (max-width:820px){
  .card{flex-direction:column;align-items:stretch;padding:12px 16px 6px}
  .links{flex-wrap:wrap;margin-inline:-8px}
  .go{padding:0 8px}
  .icon{width:32px}
}
@media print{.links{display:none}}`;
  class MakerCard extends HTMLElement {
    static observedAttributes = ["lang"];
    connectedCallback() {
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      this.watch = new MutationObserver(() => this.draw());
      this.watch.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      this.draw();
    }
    disconnectedCallback() { this.watch?.disconnect(); }
    attributeChangedCallback() { if (this.isConnected && this.shadowRoot) this.draw(); }
    draw() {
      const lang = (this.getAttribute("lang") || document.documentElement.lang || "ar").startsWith("en") ? "en" : "ar";
      if (this.drawn === lang) return;
      this.drawn = lang;
      const t = TEXT[lang];
      const social = SOCIAL.map(([name, url, icon]) =>
        `<a class="icon" href="${url}" target="_blank" rel="noopener" aria-label="${name}" title="${name}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></a>`).join("");
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<section class="card" dir="${lang === "ar" ? "rtl" : "ltr"}" lang="${lang}" aria-label="${t.label} ${t.name}">
  <div class="text">
    <p class="who"><span>${t.label}</span> <b>${t.name}</b></p>
    <p class="about">${t.about}</p>
  </div>
  <div class="links">
    <a class="go" href="${t.home}" target="_blank" rel="noopener">${t.site}</a>
    <a class="go" href="${t.projects}" target="_blank" rel="noopener">${t.work}</a>
    <span class="icons">${social}</span>
  </div>
</section>`;
    }
  }
  customElements.define("maker-card", MakerCard);
})();
