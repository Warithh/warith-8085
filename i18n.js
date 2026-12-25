// The interface language, shared by the lab and the lessons, and the assembler messages in Arabic.
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Lang = api;
})(globalThis, function (root) {
  "use strict";
  const KEY = "it8085-language";
  const ERRORS = [
    [/^Invalid expression: (.*)$/, "تعبير غير صحيح: $1"],
    [/^Unknown symbol or value: (.*)$/, "اسم أو قيمة غير معرّفة: $1"],
    [/^Invalid value$/, "قيمة غير صحيحة"],
    [/^Unknown instruction: (.*)$/, "تعليمة غير معروفة: $1"],
    [/^Unsupported instruction: (.*)$/, "تعليمة غير مدعومة: $1"],
    [/^Incorrect operand count; expected (\d+)$/, "عدد المعاملات غير صحيح، والمطلوب $1"],
    [/^Invalid register: (.*)$/, "مسجّل غير صحيح: $1"],
    [/^Invalid register pair: (.*)$/, "زوج مسجّلات غير صحيح: $1"],
    [/^(.*) out of range$/, "القيمة $1 خارج المدى"],
    [/^(\w+) needs at least one value$/, "$1 تحتاج قيمة واحدة على الأقل"],
    [/^MOV M,M encodes HLT.*$/, "لا توجد MOV M,M، فرمزها هو رمز HLT"],
    [/^(\w+) accepts only B or D$/, "$1 تقبل B أو D فقط"],
    [/^EQU needs a name$/, "EQU تحتاج اسماً قبلها"],
    [/^ORG address is outside memory$/, "عنوان ORG خارج الذاكرة"],
    [/^Duplicate name: (.*)$/, "الاسم مكرر: $1"],
    [/^DS size is out of range$/, "حجم DS خارج المدى"],
    [/^Program exceeds the 64 KB memory space$/, "البرنامج أكبر من ذاكرة 64 كيلوبايت"],
    [/^Address overlap at (.*)$/, "تداخل في العنوان $1"],
    [/^Undefined instruction at (.*): (.*)$/, "لا توجد تعليمة بالرمز $2 في العنوان $1"],
    [/^Line (\d+): invalid machine code (.*)$/, "السطر $1: رمز آلة غير صحيح $2"],
    [/^Line (\d+): undefined machine code (.*)$/, "السطر $1: لا توجد تعليمة بالرمز $2"],
    [/^Line (\d+): incomplete instruction (.*)$/, "السطر $1: تعليمة ناقصة $2"],
    [/^Line (\d+): address overlap (.*)$/, "السطر $1: تداخل في العنوان $2"],
    [/^Origin must be.*$/, "عنوان البداية من رقم إلى أربعة أرقام سداسية"],
    [/^Enter machine codes.*$/, "اكتب رموز الآلة أولاً ثم اضغط تجميع"],
  ];
  let current = "en";
  try { if (root.localStorage && root.localStorage.getItem(KEY) === "ar") current = "ar"; } catch { /* storage is off */ }
  return {
    get current() { return current; },
    set(language) {
      current = language === "ar" ? "ar" : "en";
      try { root.localStorage.setItem(KEY, current); } catch { /* the choice lasts until the page closes */ }
    },
    error(message) {
      if (current !== "ar") return message;
      const found = ERRORS.find(([pattern]) => pattern.test(message));
      return found ? message.replace(found[0], found[1]) : message;
    },
    patterns: ERRORS.map(([pattern]) => pattern),
  };
});
