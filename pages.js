// The header shared by the four pages: labels in the chosen language, page direction, and the language button of the pages that have no other script for it.
(() => {
  "use strict";
  const TEXT = {
    ar: { lab: "المختبر", lessons: "الدروس", kit: "الكيت", calculator: "الحاسبة", credit: "تصميم وارث العوادي", other: "English" },
    en: { lab: "Lab", lessons: "Lessons", kit: "Kit", calculator: "Calculator", credit: "Designed by Warith Al-Awadi", other: "العربية" },
  };
  const root = document.documentElement;
  const button = document.querySelector("#pageLanguage");
  function label() {
    const language = root.lang === "en" ? "en" : "ar";
    root.dir = language === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-nav]").forEach((element) => { element.textContent = TEXT[language][element.dataset.nav]; });
    if (button) { button.textContent = TEXT[language].other; button.lang = language === "ar" ? "en" : "ar"; }
  }
  root.lang = Lang.current;
  label();
  new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ["lang"] });
  root.dataset.ready = "";
  button?.addEventListener("click", () => {
    Lang.set(Lang.current === "ar" ? "en" : "ar");
    root.lang = Lang.current;
    document.dispatchEvent(new Event("languagechange"));
  });
})();
