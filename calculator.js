(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const first = $("#hexA");
  const second = $("#hexB");
  const marks = { add: "+", sub: "−", mul: "×", div: "÷" };
  let operation = "add";

  function clean(input) {
    const next = input.value.toUpperCase().replace(/[^0-9A-F]/g, "").slice(0, 2);
    if (input.value !== next) input.value = next;
    return next;
  }
  function read(text) {
    return /^[0-9A-F]{1,2}$/.test(text) ? parseInt(text, 16) : null;
  }
  function bits(value) {
    let html = "";
    for (let bit = 7; bit >= 0; bit--) {
      if (bit === 3) html += "<i></i>";
      const on = (value >> bit) & 1;
      html += `<b class="${on ? "on" : ""}">${on}</b>`;
    }
    return `<div class="bit-cells">${html}</div>`;
  }
  const hex = I8085.hex;
  const TEXT = {
    en: {
      title: "Calculator", lead: "Type two bytes and choose the operation. The result and the flags are the ones the processor would give.",
      result: "Result", first: "First byte", second: "Second byte", operations: "Operation",
      wait: "Type both bytes. Each is one or two hex digits, such as 2A or FF.", zero: "Cannot divide by zero.",
      remainder: (n) => `Remainder ${n}`, bits: "The bits of each byte, from bit 7 to bit 0.",
      div: (v) => `Quotient ${hex(v.result)}H, remainder ${hex(v.remainder)}H`,
      sub: (v) => `Byte difference ${hex(v.result)}H, numeric difference ${v.full}`, full: (text) => `Full result ${text}H`,
      names: { S: "Sign", Z: "Zero", AC: "Aux carry", P: "Parity", CY: "Carry" },
      S: (on) => (on ? "Bit 7 of the result is 1." : "Bit 7 of the result is 0."),
      Z: (on) => (on ? "The byte result is 00H." : "The result is not zero."),
      P: (on, n) => `${n} bits are 1, an ${on ? "even" : "odd"} count.`,
      acAdd: (on, a, b) => (on ? `Low nibbles ${a}+${b} pass F.` : `Low nibbles ${a}+${b} stay within 4 bits.`),
      acSub: (on, a, b) => (on ? `Low nibble ${a} is not smaller than ${b}: no borrow, so the complement addition carries out of bit 3.` : `Low nibble ${a} is smaller than ${b}: a borrow, so nothing carries out of bit 3.`),
      acNone: "This operation does not write the auxiliary carry.",
      cyAdd: (on, n) => (on ? `The sum ${n} is greater than 255.` : `The sum ${n} fits in one byte.`),
      cySub: (on, a, b) => (on ? `${a} is smaller than ${b}, so there is a borrow.` : "The first byte needs no borrow."),
      cyMul: (on, n) => (on ? `The product ${n} does not fit in one byte.` : "The product fits in one byte."),
      cyDiv: (on, n) => (on ? `Remainder ${n}.` : "The division has no remainder."),
    },
    ar: {
      title: "الحاسبة", lead: "اكتب بايتين واختر العملية. الناتج والأعلام هي نفسها التي يعطيها المعالج.",
      result: "الناتج", first: "البايت الأول", second: "البايت الثاني", operations: "العملية",
      wait: "اكتب البايتين. كل بايت رقم أو رقمان سداسيان، مثل 2A أو FF.", zero: "لا تجوز القسمة على صفر.",
      remainder: (n) => `الباقي ${n}`, bits: "بتات كل بايت، من البت 7 إلى البت 0.",
      div: (v) => `الخارج ${hex(v.result)}H والباقي ${hex(v.remainder)}H`,
      sub: (v) => `الفرق في بايت واحد ${hex(v.result)}H، والفرق العددي \u2066${v.full}\u2069`, full: (text) => `الناتج الكامل ${text}H`,
      names: { S: "الإشارة", Z: "الصفر", AC: "الحمل المساعد", P: "التكافؤ", CY: "الحمل" },
      S: (on) => (on ? "البت 7 من الناتج يساوي 1." : "البت 7 من الناتج يساوي 0."),
      Z: (on) => (on ? "الناتج 00H." : "الناتج ليس صفراً."),
      P: (on, n) => `عدد البتات التي تساوي 1 هو ${n}، وهو عدد ${on ? "زوجي" : "فردي"}.`,
      acAdd: (on, a, b) => (on ? `مجموع النصفين الأدنيين \u2066${a}+${b}\u2069 أكبر من F.` : `مجموع النصفين الأدنيين \u2066${a}+${b}\u2069 لا يتجاوز 4 بتات.`),
      acSub: (on, a, b) => (on ? `النصف الأدنى ${a} ليس أصغر من ${b}، فلا استعارة، ويخرج حمل من البت 3 في جمع المتمم.` : `النصف الأدنى ${a} أصغر من ${b}، فتحدث استعارة ولا يخرج حمل من البت 3.`),
      acNone: "هذه العملية لا تكتب الحمل المساعد.",
      cyAdd: (on, n) => (on ? `المجموع ${n} أكبر من 255.` : `المجموع ${n} يسعه بايت واحد.`),
      cySub: (on, a, b) => (on ? `${a} أصغر من ${b}، فتحدث استعارة.` : "البايت الأول لا يحتاج إلى استعارة."),
      cyMul: (on, n) => (on ? `حاصل الضرب ${n} لا يسعه بايت واحد.` : "حاصل الضرب يسعه بايت واحد."),
      cyDiv: (on, n) => (on ? `الباقي ${n}.` : "القسمة بلا باقٍ."),
    },
  };
  const words = () => TEXT[Lang.current];
  function explain(name, on, a, b, value) {
    const t = words();
    if (name === "S" || name === "Z") return t[name](on);
    if (name === "P") {
      let ones = 0, bits = value.result & 255;
      while (bits) { ones++; bits &= bits - 1; }
      return t.P(on, ones);
    }
    if (name === "AC") {
      if (operation === "add") return t.acAdd(on, hex(a & 15, 1), hex(b & 15, 1));
      if (operation === "sub") return t.acSub(on, hex(a & 15, 1), hex(b & 15, 1));
      return t.acNone;
    }
    if (operation === "add") return t.cyAdd(on, a + b);
    if (operation === "sub") return t.cySub(on, hex(a), hex(b));
    if (operation === "mul") return t.cyMul(on, a * b);
    return t.cyDiv(on, hex(value.remainder));
  }
  function showEmpty(message) {
    $("#hexResult").textContent = "—";
    $("#hexResultDec").textContent = "";
    $("#hexFull").textContent = "";
    $("#hexWait").hidden = false;
    $("#hexWait").textContent = message;
    $("#hexBits").hidden = true;
    $("#hexFlags").innerHTML = "";
  }
  function render() {
    const t = words();
    const a = read(clean(first));
    const b = read(clean(second));
    $("#opMark").textContent = marks[operation];
    $("#hexADec").textContent = a === null ? "—" : String(a);
    $("#hexBDec").textContent = b === null ? "—" : String(b);
    if (a === null || b === null) {
      showEmpty(t.wait);
      return;
    }
    const value = I8085.calculate8(operation, a, b);
    if (value.error) {
      showEmpty(t.zero);
      return;
    }
    $("#hexWait").hidden = true;
    $("#hexBits").hidden = false;
    const shown = operation === "mul" ? value.full : value.result;
    const width = operation === "mul" ? 4 : operation === "add" && value.full > 255 ? 3 : 2;
    $("#hexResult").textContent = I8085.hex(shown, width);
    $("#hexResultDec").textContent = operation === "div"
      ? t.remainder(value.remainder)
      : String(operation === "sub" ? value.full : shown);
    $("#hexFull").textContent = operation === "div" ? t.div(value) : operation === "sub" ? t.sub(value)
      : t.full(I8085.hex(operation === "add" ? value.full : shown, width));
    $("#hexBits").innerHTML = `
      <div class="bit-lane"><span>A</span>${bits(a)}</div>
      <div class="bit-lane"><span>B</span>${bits(b)}</div>
      <div class="bit-lane sum"><span>=</span>${bits(value.result)}</div>
      <p class="bit-note" dir="auto">${t.bits}</p>`;
    $("#hexFlags").innerHTML = ["S", "Z", "AC", "P", "CY"].map((name) => {
      const on = value.flags[name];
      return `<article class="flag${on ? " on" : ""}"><b>${name}</b><i>${on ? "1" : "0"}</i><small>${t.names[name]}: ${explain(name, on, a, b, value)}</small></article>`;
    }).join("");
  }

  document.querySelectorAll(".ops button").forEach((button) => {
    button.addEventListener("click", () => {
      operation = button.dataset.op;
      document.querySelectorAll(".ops button").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      render();
    });
  });
  [first, second].forEach((input) => input.addEventListener("input", render));
  function translate() {
    const t = words();
    document.title = `${t.title} · IT 8085`;
    document.querySelectorAll("[data-t]").forEach((element) => { element.textContent = t[element.dataset.t]; });
    first.setAttribute("aria-label", t.first);
    second.setAttribute("aria-label", t.second);
    document.querySelector(".ops").setAttribute("aria-label", t.operations);
    render();
  }
  document.addEventListener("languagechange", translate);
  translate();
  if (matchMedia("(hover: hover)").matches) first.focus();
  if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:") {
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing) return;
      refreshing = true;
      location.reload();
    });
    navigator.serviceWorker.register("./service-worker.js");
  }
})();
