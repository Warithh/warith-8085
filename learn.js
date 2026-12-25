(() => {
  "use strict";
  const KEY = "it8085-lessons";
  const TRACE_ROWS = 300;
  const $ = (id) => document.getElementById(id);
  const hex = I8085.hex;
  const TEXT = {
    en: {
      title: "8085 lessons", lab: "Lab", other: "العربية", exampleTitle: "Example", tryExample: "Put it in the editor",
      taskTitle: "Exercise", check: "Check", run: "Run", open: "Open in the lab", restart: "Start again",
      hint: "Hint", solution: "Show a solution", editor: "Your program", next: "Next lesson",
      progress: (done, all) => `${done} of ${all} exercises solved`,
      head: ["Address", "Instruction", "Changed", "Flags", "Stored", "T"],
      ok: (n) => (n > 1 ? `Correct. It passed all ${n} checks.` : "Correct."),
      assemble: (r) => `Line ${r.line}: ${r.message}`,
      empty: () => "There are no instructions yet.",
      limit: () => "The program did not reach `HLT`. Look for a loop that never ends, or a missing `HLT`.",
      fault: (r) => `The processor reached bytes that are not an instruction. Is there an \`HLT\` before the data? (${r.message})`,
      overlap: (r) => `The program covers cell ${r.where}, which the exercise uses for data. Give it another \`ORG\`.`,
      uses: (r) => `The result is right, but the exercise asks for ${r.names.length > 2 ? r.names[0] : r.names.join(" / ")}.`,
      states: (r) => `The program took ${r.got} T-states. It should take ${r.want[0]} to ${r.want[1]}.`,
      startup: () => "It works only when the registers start at zero. A real processor starts with unknown values, so set every register before you use it.",
      value: (r) => `${r.where} should be ${hex(r.want)}H, but it is ${hex(r.got)}H.`,
      given: (cells) => `Input: ${cells}.`,
      passed: (r) => (r.passed ? `${r.passed} of ${r.total} checks passed before this one.` : ""),
      ran: (cpu, n) => `${cpu.instructionCount} instructions, ${cpu.tStates} T-states.${cpu.instructionCount > n ? ` The first ${n} are shown.` : ""}`,
      tooLong: "The program is too long for a link.", replace: "Replace what you wrote in the editor?",
    },
    ar: {
      title: "دروس 8085", lab: "المختبر", other: "English", exampleTitle: "مثال", tryExample: "انقله إلى المحرر",
      taskTitle: "التمرين", check: "تحقّق", run: "تشغيل", open: "افتحه في المختبر", restart: "ابدأ من جديد",
      hint: "تلميح", solution: "اعرض حلاً", editor: "برنامجك", next: "الدرس التالي",
      progress: (done, all) => `حللت ${done} من ${all} تمريناً`,
      head: ["العنوان", "التعليمة", "ما تغيّر", "الأعلام", "ما كُتب", "T"],
      ok: (n) => (n > 1 ? `صحيح. نجح في كل الفحوص، وعددها ${n}.` : "صحيح."),
      assemble: (r) => `السطر ${r.line}: ${Lang.error(r.message)}`,
      empty: () => "لا توجد تعليمات بعد.",
      limit: () => "لم يصل البرنامج إلى `HLT`. ابحث عن حلقة لا تنتهي، أو عن `HLT` ناقصة.",
      fault: (r) => `وصل المعالج إلى بايتات ليست تعليمة. هل توجد \`HLT\` قبل البيانات؟ (${Lang.error(r.message)})`,
      overlap: (r) => `البرنامج يشغل الخلية ${r.where}، وهي من بيانات التمرين. ضعه في مكان آخر بـ\`ORG\`.`,
      uses: (r) => `الناتج صحيح، لكن التمرين يطلب استعمال ${r.names.length > 2 ? r.names[0] : r.names.join(" / ")}.`,
      states: (r) => `استغرق البرنامج ${r.got} نبضة، والمطلوب بين ${r.want[0]} و${r.want[1]}.`,
      startup: () => "يعمل البرنامج فقط إذا بدأت المسجّلات من الصفر. المعالج الحقيقي يبدأ بقيم مجهولة، فاضبط كل مسجّل قبل استعماله.",
      value: (r) => `المطلوب أن تكون قيمة ${r.where} هي ${hex(r.want)}H، لكنها ${hex(r.got)}H.`,
      given: (cells) => `المدخلات: ${cells}.`,
      passed: (r) => (r.passed ? `نجح قبل هذا الفحص ${r.passed} من ${r.total}.` : ""),
      ran: (cpu, n) => `عدد التعليمات ${cpu.instructionCount}، والزمن ${cpu.tStates} نبضة.${cpu.instructionCount > n ? ` يظهر أول ${n} منها.` : ""}`,
      tooLong: "البرنامج أطول من أن يوضع في رابط.", replace: "هل تستبدل ما كتبته في المحرر؟",
    },
  };
  const t = (key, ...args) => { const value = TEXT[Lang.current][key]; return typeof value === "function" ? value(...args) : value; };

  let saved = { done: {}, code: {}, tries: {}, at: "" };
  try { saved = { ...saved, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* storage is off or full */ } };
  const find = (id) => Lessons.find((lesson) => lesson.id === id);
  let lesson = find(location.hash.slice(1)) || find(saved.at) || Lessons[0];
  const startCode = () => (Lang.current === "ar" ? lesson.start
    : lesson.start.replace("; اكتب برنامجك هنا", "; write your program here").replace("; أكمل من هنا", "; continue here").replace("; البرنامج الفرعي", "; the subroutine"));

  // Plain text with `code` parts.
  function write(element, text) {
    element.replaceChildren(...text.split("`").map((part, index) => {
      if (index % 2 === 0) return document.createTextNode(part);
      const code = document.createElement("code");
      code.textContent = part;
      return code;
    }));
  }
  const paragraph = (text) => { const p = document.createElement("p"); write(p, text); return p; };
  const isolate = (text) => `\u2066${text}\u2069`;
  const inputs = (given) => Grader.cells(given).map(([address, value]) => isolate(`${hex(address, 4)}H\u00a0=\u00a0${hex(value)}H`)).join(Lang.current === "ar" ? "، " : ", ");

  function clearResults() {
    $("verdict").hidden = true;
    $("trace").hidden = true;
  }
  function drawList() {
    $("progress").textContent = t("progress", Lessons.filter((item) => saved.done[item.id]).length, Lessons.length);
    $("list").replaceChildren(...Lessons.map((item, index) => {
      const li = document.createElement("li"), button = document.createElement("button");
      const number = document.createElement("span"), name = document.createElement("span");
      button.type = "button";
      number.className = "number"; number.textContent = saved.done[item.id] ? "✓" : String(index + 1);
      name.className = "name"; name.textContent = `${item.title[Lang.current]}`;
      button.classList.toggle("done", !!saved.done[item.id]);
      if (item === lesson) button.setAttribute("aria-current", "true");
      button.append(number, name);
      button.addEventListener("click", () => go(item));
      li.append(button);
      return li;
    }));
    // On a phone the list is one row that scrolls sideways.
    const row = $("list"), active = row.querySelector("[aria-current]").getBoundingClientRect(), box = row.getBoundingClientRect();
    row.scrollLeft += active.left + active.width / 2 - box.left - box.width / 2;
  }
  function draw() {
    const language = Lang.current;
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-t]").forEach((element) => { element.textContent = t(element.dataset.t); });
    document.title = `${lesson.title[language]} · ${t("title")}`;
    $("language").textContent = t("other");
    $("language").lang = language === "ar" ? "en" : "ar";
    $("heading").textContent = lesson.title[language];
    $("body").replaceChildren(...lesson.body[language].map(paragraph));
    $("example").textContent = lesson.example;
    write($("task"), lesson.task[language]);
    write($("hint"), lesson.hint[language]);
    $("code").setAttribute("aria-label", t("editor"));
    $("code").value = saved.code[lesson.id] ?? startCode();
    $("solutionButton").hidden = !(saved.done[lesson.id] || saved.tries[lesson.id] >= 2);
    $("traceHead").replaceChildren(...t("head").map((label) => { const th = document.createElement("th"); th.scope = "col"; th.textContent = label; return th; }));
    drawList();
  }
  function go(next) {
    lesson = next;
    saved.at = lesson.id;
    save();
    history.replaceState(null, "", `#${lesson.id}`);
    $("hint").hidden = true;
    clearResults();
    draw();
    window.scrollTo(0, 0);
    $("heading").focus({ preventScroll: true });
  }
  // Asks first when the editor holds something the student typed.
  function setCode(text) {
    const typed = $("code").value;
    if (typed.trim() && ![startCode(), lesson.start, lesson.example, lesson.solution, text].includes(typed) && !confirm(t("replace"))) return;
    $("code").value = text;
    saved.code[lesson.id] = text;
    save();
    clearResults();
  }
  function verdict(ok, lines) {
    const box = $("verdict");
    box.className = ok ? "ok" : "";
    box.replaceChildren(...lines.filter(Boolean).map(paragraph));
    box.hidden = false;
  }
  function check() {
    clearResults();
    const result = Grader.check($("code").value, lesson);
    if (result.ok) {
      saved.done[lesson.id] = true;
      verdict(true, [t("ok", result.total)]);
      const next = Lessons[Lessons.indexOf(lesson) + 1];
      if (next) {
        const button = document.createElement("button");
        button.type = "button"; button.className = "plain"; button.textContent = t("next");
        button.addEventListener("click", () => go(next));
        $("verdict").append(button);
      }
    } else {
      saved.tries[lesson.id] = (saved.tries[lesson.id] || 0) + 1;
      verdict(false, [t(result.kind, result), result.given && t("given", inputs(result.given)), t("passed", result)]);
    }
    save();
    $("solutionButton").hidden = !(saved.done[lesson.id] || saved.tries[lesson.id] >= 2);
    drawList();
  }
  function run() {
    clearResults();
    let result;
    try { result = Grader.trace($("code").value, lesson.cases[0].given, TRACE_ROWS); } catch (error) {
      verdict(false, [t("assemble", error)]);
      return;
    }
    if (!result.program.listing.some((row) => row.bytes.length)) { verdict(false, [t("empty")]); return; }
    if (result.stop) verdict(false, [t(result.stop, result)]);
    const given = lesson.cases[0].given;
    write($("traceNote"), [given && t("given", inputs(given)), t("ran", result.cpu, TRACE_ROWS)].filter(Boolean).join(" "));
    const pairs = (list) => list.map(([name, value]) => `${name}=${value}`).join(" ");
    $("traceRows").replaceChildren(...result.rows.map((row) => {
      const tr = document.createElement("tr");
      for (const value of [hex(row.address, 4), row.text, pairs(row.changes), pairs(row.flags), row.stored ? pairs([row.stored]) : "", row.states]) {
        const td = document.createElement("td");
        td.textContent = value;
        tr.append(td);
      }
      return tr;
    }));
    $("trace").hidden = false;
  }
  // The lab starts with an empty memory, so the inputs of the exercise go along as DB lines.
  async function openInLab() {
    const given = Object.entries(lesson.cases[0].given || {});
    const data = given.map(([address, values]) => `        ORG ${address}H\n        DB ${values.map((value) => `${value > 0x9f ? "0" : ""}${hex(value)}H`).join(", ")}`).join("\n");
    const code = $("code").value.trimEnd();
    const end = /^[ \t]*END\b.*$/im.exec(code);
    const source = !data ? code : end ? `${code.slice(0, end.index)}${data}\n${code.slice(end.index)}` : `${code}\n\n${data}`;
    let link;
    try { link = await Share.encode({ source, mode: "assembly" }); } catch { verdict(false, [t("tooLong")]); return; }
    location.href = `index.html#code=${link}`;
  }

  $("language").addEventListener("click", () => { Lang.set(Lang.current === "ar" ? "en" : "ar"); clearResults(); draw(); });
  $("code").addEventListener("input", () => { saved.code[lesson.id] = $("code").value; save(); });
  $("code").addEventListener("keydown", (event) => { if ((event.ctrlKey || event.metaKey) && event.key === "Enter") { event.preventDefault(); check(); } });
  $("check").addEventListener("click", check);
  $("run").addEventListener("click", run);
  $("open").addEventListener("click", openInLab);
  $("tryExample").addEventListener("click", () => { setCode(lesson.example); $("code").focus(); });
  $("restart").addEventListener("click", () => setCode(startCode()));
  $("hintButton").addEventListener("click", () => { $("hint").hidden = !$("hint").hidden; });
  $("solutionButton").addEventListener("click", () => setCode(lesson.solution));
  window.addEventListener("hashchange", () => { const next = find(location.hash.slice(1)); if (next && next !== lesson) go(next); });
  draw();
})();
