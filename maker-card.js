// The designer card shown in every project by Warith Al-Awadi.
// <maker-card></maker-card> follows the page language; lang="ar" or lang="en" fixes it.
// Colours come from the page through --maker-bg, --maker-ink, --maker-soft, --maker-line, --maker-accent,
// --maker-accent-ink, --maker-radius, --maker-font and --maker-display.
(() => {
  "use strict";
  if (!globalThis.customElements || customElements.get("maker-card")) return;
  const HOME = "https://warithh.github.io/lof9x/";
  const here = document.currentScript ? document.currentScript.src : location.href;
  const TEXT = {
    ar: {
      label: "تصميم وبرمجة", name: "وارث العوادي", other: "Warith Al-Awadi",
      role: "أستاذ جامعي ومطوّر برمجيات محترف", place: "الكلية التقنية الهندسية، النجف، العراق",
      facts: [
        ["التخصص", "هندسة تقنيات شبكات الحاسوب"],
        ["يبني", "منصات تعليم وامتحانات، وأنظمة كليات، وتطبيقات تعمل دون إنترنت"],
        ["الأدوات", "Python, Flask, FastAPI, TypeScript, React, Flutter, Firebase"],
      ],
      site: "الموقع الشخصي", work: "كل المشاريع", home: HOME, projects: HOME + "projects.html", photo: "صورة وارث العوادي",
    },
    en: {
      label: "Designed and built by", name: "Warith Al-Awadi", other: "وارث العوادي",
      role: "University lecturer and professional software developer", place: "Engineering Technical College, Najaf, Iraq",
      facts: [
        ["Field", "Computer network technology engineering"],
        ["Builds", "Teaching and exam platforms, college systems, and apps that work offline"],
        ["Tools", "Python, Flask, FastAPI, TypeScript, React, Flutter, Firebase"],
      ],
      site: "Personal site", work: "All projects", home: HOME + "en/", projects: HOME + "en/projects.html", photo: "Portrait of Warith Al-Awadi",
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
  --bg:var(--maker-bg,#fff);--ink:var(--maker-ink,#16181d);--soft:var(--maker-soft,#5b606b);--line:var(--maker-line,#d9dce3);
  --accent:var(--maker-accent,#16181d);--accent-ink:var(--maker-accent-ink,#fff);--r:var(--maker-radius,14px);
  color:var(--ink);font-family:var(--maker-font,inherit);font-size:16px;line-height:1.6;text-align:start}
:host([hidden]){display:none}
*{box-sizing:border-box}
.card{display:grid;grid-template-columns:clamp(210px,30%,300px) minmax(0,1fr);overflow:hidden;border:1px solid var(--line);border-radius:var(--r);background:var(--bg)}
.photo{position:relative;min-height:100%;background:var(--accent)}
.photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 22%}
.photo img[hidden]{display:none}
.body{display:flex;flex-direction:column;gap:18px;padding:clamp(20px,3.4cqi,36px)}
p,dl,dd,dt,h2{margin:0}
.label{color:var(--soft);font-size:14px}
h2{font-family:var(--maker-display,inherit);font-size:clamp(28px,5.2cqi,46px);font-weight:700;line-height:1.2}
.other{color:var(--soft);font-size:17px}
.role{margin-top:8px;font-size:18px;font-weight:600}
.place{color:var(--soft)}
dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:7px 18px;border-top:1px solid var(--line);padding-top:16px;font-size:15px}
dt{color:var(--soft)}
.links{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:auto}
a{color:inherit;text-decoration:none}
.go{display:inline-flex;align-items:center;min-height:44px;border:1px solid var(--line);border-radius:min(var(--r),10px);padding:6px 14px;font-size:15px;font-weight:600;white-space:nowrap}
.go.first{border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}
.go:hover,.icon:hover{border-color:currentColor}
.icons{display:flex;gap:2px;margin-inline-start:auto}
.icon{display:grid;place-items:center;width:44px;height:44px;border:1px solid transparent;border-radius:min(var(--r),10px)}
.icon svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
a:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
@container (max-width:620px){
  .card{grid-template-columns:minmax(0,1fr)}
  .photo{min-height:0;aspect-ratio:5/4}
  .photo img{object-position:50% 12%}
  .body{gap:16px}
  .go{flex:1 1 40%;justify-content:center}
  .icons{margin-inline:auto}
  dl{grid-template-columns:minmax(0,1fr);gap:0}
  dd+dt{margin-top:8px}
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
      const facts = t.facts.map(([key, value]) => `<dt>${key}</dt><dd>${value}</dd>`).join("");
      const social = SOCIAL.map(([name, url, icon]) =>
        `<a class="icon" href="${url}" target="_blank" rel="noopener" aria-label="${name}" title="${name}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></a>`).join("");
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<section class="card" dir="${lang === "ar" ? "rtl" : "ltr"}" lang="${lang}" aria-label="${t.label} ${t.name}">
  <div class="photo"><img src="${new URL(this.getAttribute("photo") || "maker-portrait.webp", here)}" width="440" height="550" loading="lazy" decoding="async" alt="${t.photo}"></div>
  <div class="body">
    <div>
      <p class="label">${t.label}</p>
      <h2>${t.name}</h2>
      <p class="other" lang="${lang === "ar" ? "en" : "ar"}"><bdi>${t.other}</bdi></p>
      <p class="role">${t.role}</p>
      <p class="place">${t.place}</p>
    </div>
    <dl>${facts}</dl>
    <div class="links">
      <a class="go first" href="${t.home}" target="_blank" rel="noopener">${t.site}</a>
      <a class="go" href="${t.projects}" target="_blank" rel="noopener">${t.work}</a>
      <span class="icons">${social}</span>
    </div>
  </div>
</section>`;
      const image = this.shadowRoot.querySelector("img");
      image.addEventListener("error", () => { image.hidden = true; });
    }
  }
  customElements.define("maker-card", MakerCard);
})();
