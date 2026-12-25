// Text between back-ticks is shown as code. `cases` are what the exercise is checked with:
// `given` is put in memory before the run, `want` and `reg` are what must be there after HLT.
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Lessons = api;
})(globalThis, function () {
  "use strict";
  return [
    {
      id: "registers",
      title: { ar: "المسجّلات ونقل البيانات", en: "Registers and moving data" },
      body: {
        ar: [
          "داخل المعالج 8085 سبعة مسجّلات، يحمل كل منها بايتاً واحداً: `A` و`B` و`C` و`D` و`E` و`H` و`L`. أهمها `A` لأن نتائج الجمع والطرح تنتهي فيه.",
          "`MVI B,25H` تضع القيمة 25H في `B`. و`MOV C,B` تنسخ ما في `B` إلى `C`، ويبقى `B` كما هو. الوجهة تُكتب أولاً دائماً.",
          "الحرف H بعد الرقم يعني أنه سداسي عشري. وكل برنامج هنا ينتهي بـ`HLT` ليتوقف المعالج.",
        ],
        en: [
          "The 8085 has seven registers of one byte each: `A`, `B`, `C`, `D`, `E`, `H` and `L`. `A` matters most, because sums and differences end up in it.",
          "`MVI B,25H` puts 25H in `B`. `MOV C,B` copies `B` to `C` and leaves `B` as it was. The destination always comes first.",
          "The H after a number means it is hexadecimal. Every program here ends with `HLT`, which stops the processor.",
        ],
      },
      example: "        MVI B,25H\n        MOV C,B\n        MOV A,C\n        HLT",
      task: {
        ar: "ضع 3CH في `A`، ثم انسخها إلى `B` وإلى `D` باستخدام `MOV`.",
        en: "Put 3CH in `A`, then copy it to `B` and to `D` with `MOV`.",
      },
      hint: { ar: "تحتاج `MVI` مرة واحدة و`MOV` مرتين.", en: "You need `MVI` once and `MOV` twice." },
      start: "        ; اكتب برنامجك هنا\n        HLT",
      solution: "        MVI A,3CH\n        MOV B,A\n        MOV D,A\n        HLT",
      uses: [["MOV"]],
      cases: [{ reg: { A: 0x3c, B: 0x3c, D: 0x3c } }, { reg: { A: 0x3c, B: 0x3c, D: 0x3c } }],
    },
    {
      id: "memory",
      title: { ar: "القراءة من الذاكرة والكتابة فيها", en: "Reading and writing memory" },
      body: {
        ar: [
          "الذاكرة 65536 خلية، عناوينها من 0000H إلى FFFFH. `LDA 3000H` تقرأ الخلية 3000H إلى `A`، و`STA 3001H` تكتب `A` في الخلية 3001H.",
          "وهناك طريق ثانٍ: ضع العنوان في الزوج `HL` بالتعليمة `LXI H,3000H`، ثم تعامل مع الخلية باسم `M`. فـ`MOV B,M` تقرأها و`MOV M,B` تكتب فيها.",
          "`INX H` تزيد العنوان واحداً، فتنتقل إلى الخلية التالية.",
        ],
        en: [
          "Memory is 65536 cells, at addresses 0000H to FFFFH. `LDA 3000H` reads cell 3000H into `A`, and `STA 3001H` writes `A` to cell 3001H.",
          "There is a second way: put the address in the pair `HL` with `LXI H,3000H`, then call the cell `M`. `MOV B,M` reads it and `MOV M,B` writes it.",
          "`INX H` adds one to the address, which moves to the next cell.",
        ],
      },
      example: "        LXI H,3000H\n        MVI M,7AH\n        MOV B,M\n        INX H\n        MOV M,B\n        HLT",
      task: {
        ar: "بدّل محتوى الخليتين 3000H و3001H، فيصبح ما في الأولى في الثانية والعكس.",
        en: "Swap cells 3000H and 3001H, so each holds what the other held.",
      },
      hint: { ar: "اقرأ القيمتين في مسجّلين قبل أن تكتب أي شيء.", en: "Read both values into registers before you write anything." },
      start: "        LXI H,3000H\n        ; أكمل من هنا\n        HLT",
      solution: "        LXI H,3000H\n        MOV B,M\n        INX H\n        MOV C,M\n        MOV M,B\n        DCX H\n        MOV M,C\n        HLT",
      cases: [
        { given: { 3000: [0x12, 0x34] }, want: { 3000: [0x34, 0x12] } },
        { given: { 3000: [0x00, 0xff] }, want: { 3000: [0xff, 0x00] } },
      ],
    },
    {
      id: "addition",
      title: { ar: "الجمع والأعلام", en: "Addition and the flags" },
      body: {
        ar: [
          "`ADD B` تجمع `B` مع `A` وتضع الناتج في `A`. ولأن `A` بايت واحد، فأكبر ناتج يسعه هو FFH. ما زاد يظهر في علم الحمل `CY`.",
          "بعد كل عملية حسابية تتغير خمسة أعلام: `S` إشارة الناتج، و`Z` يصبح 1 إذا كان الناتج صفراً، و`AC` الحمل من البت 3 إلى البت 4، و`P` يصبح 1 إذا كان عدد الآحاد زوجياً، و`CY` الحمل الخارج من البايت.",
          "`MVI` و`MOV` و`STA` لا تغيّر الأعلام. لذلك تستطيع أن تحفظ الناتج أولاً ثم تستعمل `CY`: فـ`MVI A,0` ثم `ACI 0` تضع قيمة الحمل في `A`.",
        ],
        en: [
          "`ADD B` adds `B` to `A` and leaves the sum in `A`. `A` is one byte, so the largest sum it holds is FFH. Anything beyond that shows in the carry flag `CY`.",
          "Arithmetic changes five flags: `S` is the sign of the result, `Z` is 1 when the result is zero, `AC` is the carry from bit 3 to bit 4, `P` is 1 when the count of ones is even, and `CY` is the carry out of the byte.",
          "`MVI`, `MOV` and `STA` leave the flags alone. So you can store the sum first and use `CY` afterwards: `MVI A,0` then `ACI 0` puts the carry in `A`.",
        ],
      },
      example: "        MVI A,0F0H\n        MVI B,25H\n        ADD B\n        MOV C,A\n        MVI A,0\n        ACI 0\n        HLT",
      task: {
        ar: "اجمع البايتين في 3000H و3001H. ضع الناتج في 3002H، والحمل (0 أو 1) في 3003H.",
        en: "Add the bytes at 3000H and 3001H. Put the sum in 3002H and the carry (0 or 1) in 3003H.",
      },
      hint: { ar: "بعد `STA 3002H` ما زال `CY` محفوظاً. صفّر `A` بـ`MVI` لا بـ`XRA`، لأن `XRA` تمسح `CY`.", en: "`CY` is still there after `STA 3002H`. Clear `A` with `MVI`, not `XRA`, because `XRA` clears `CY`." },
      start: "        LDA 3000H\n        ; أكمل من هنا\n        HLT",
      solution: "        LDA 3000H\n        MOV B,A\n        LDA 3001H\n        ADD B\n        STA 3002H\n        MVI A,0\n        ACI 0\n        STA 3003H\n        HLT",
      cases: [
        { given: { 3000: [0x25, 0x17] }, want: { 3002: [0x3c, 0] } },
        { given: { 3000: [0xf0, 0x25] }, want: { 3002: [0x15, 1] } },
        { given: { 3000: [0xff, 0x01] }, want: { 3002: [0x00, 1] } },
      ],
    },
    {
      id: "subtraction",
      title: { ar: "الطرح والاستعارة", en: "Subtraction and borrow" },
      body: {
        ar: [
          "`SUB B` تطرح `B` من `A`. إذا كان `B` أكبر، يصبح `CY` واحداً، ومعناه هنا استعارة لا حمل.",
          "ينفّذ المعالج الطرح بجمع المتمم الثنائي: يعكس بتات `B` ثم يضيف 1. ثم يقلب الحمل الأخير ليصبح `CY` علم استعارة، لكنه لا يقلب `AC`. لذلك يكون `AC` واحداً في الطرح حين لا تحتاج الخانة الدنيا إلى استعارة. جرّب 3EH ناقص 3EH تجد `AC` واحداً.",
          "`CMA` تعكس بتات `A`، وبعدها `INR A` تعطيك سالب القيمة. و`JNC` تقفز إذا كان `CY` صفراً.",
        ],
        en: [
          "`SUB B` subtracts `B` from `A`. If `B` is larger, `CY` becomes 1. Here it means a borrow, not a carry.",
          "The processor subtracts by adding the two's complement: it inverts the bits of `B` and adds 1. It then flips the last carry, so `CY` is a borrow flag, but it does not flip `AC`. So in a subtraction `AC` is 1 when the low digit needs no borrow. Try 3EH minus 3EH: `AC` is 1.",
          "`CMA` inverts the bits of `A`, and `INR A` after it gives the negative of the value. `JNC` jumps when `CY` is 0.",
        ],
      },
      example: "        MVI A,3EH\n        MVI B,3EH\n        SUB B\n        MVI A,05H\n        MVI B,07H\n        SUB B\n        HLT",
      task: {
        ar: "ضع في 3002H الفرق المطلق بين البايتين في 3000H و3001H، أي الأكبر ناقص الأصغر.",
        en: "Put in 3002H the absolute difference of the bytes at 3000H and 3001H: the larger minus the smaller.",
      },
      hint: { ar: "اطرح أولاً. إذا كان `CY` صفراً فالناتج جاهز، وإلا فاعكس إشارته بـ`CMA` ثم `INR A`.", en: "Subtract first. If `CY` is 0 the answer is ready. Otherwise negate it with `CMA` and `INR A`." },
      start: "        LDA 3001H\n        MOV B,A\n        LDA 3000H\n        ; أكمل من هنا\n        HLT",
      solution: "        LDA 3001H\n        MOV B,A\n        LDA 3000H\n        SUB B\n        JNC SAVE\n        CMA\n        INR A\nSAVE:   STA 3002H\n        HLT",
      cases: [
        { given: { 3000: [0x09, 0x04] }, want: { 3002: [0x05] } },
        { given: { 3000: [0x04, 0x09] }, want: { 3002: [0x05] } },
        { given: { 3000: [0x00, 0xff] }, want: { 3002: [0xff] } },
        { given: { 3000: [0x77, 0x77] }, want: { 3002: [0x00] } },
      ],
    },
    {
      id: "compare",
      title: { ar: "المقارنة والقفز", en: "Compare and jump" },
      body: {
        ar: [
          "`CMP B` تطرح `B` من `A` لتضبط الأعلام فقط، ولا تغيّر `A`. بعدها: `Z` واحد يعني أنهما متساويان، و`CY` واحد يعني أن `A` أصغر.",
          "القفز المشروط يقرأ هذه الأعلام: `JZ` إذا تساويا، و`JNZ` إذا اختلفا، و`JC` إذا كان `A` أصغر، و`JNC` إذا كان `A` أكبر أو مساوياً.",
          "لا تستعمل `JM` و`JP` لمقارنة أعداد بلا إشارة، فهما يقرآن البت 7 من ناتج الطرح ويخطئان في أعداد مثل F0H و10H.",
        ],
        en: [
          "`CMP B` subtracts `B` from `A` only to set the flags, and leaves `A` alone. After it, `Z` = 1 means they are equal and `CY` = 1 means `A` is smaller.",
          "Conditional jumps read those flags: `JZ` when equal, `JNZ` when different, `JC` when `A` is smaller, `JNC` when `A` is larger or equal.",
          "Do not compare unsigned numbers with `JM` and `JP`. They read bit 7 of the difference and go wrong on pairs such as F0H and 10H.",
        ],
      },
      example: "        MVI A,05H\n        CPI 08H\n        JC SMALL\n        MVI B,00H\n        HLT\nSMALL:  MVI B,01H\n        HLT",
      task: {
        ar: "اكتب في 3002H القيمة الأكبر من البايتين في 3000H و3001H (أعداد بلا إشارة).",
        en: "Write to 3002H the larger of the bytes at 3000H and 3001H (unsigned).",
      },
      hint: { ar: "إذا كان `A` أكبر أو مساوياً فاحفظه، وإلا فانقل إليه القيمة الأخرى أولاً.", en: "If `A` is larger or equal, store it. Otherwise move the other value into it first." },
      start: "        LXI H,3000H\n        MOV A,M\n        INX H\n        ; أكمل من هنا\n        HLT",
      solution: "        LXI H,3000H\n        MOV A,M\n        INX H\n        CMP M\n        JNC SAVE\n        MOV A,M\nSAVE:   STA 3002H\n        HLT",
      cases: [
        { given: { 3000: [0x12, 0x34] }, want: { 3002: [0x34] } },
        { given: { 3000: [0x34, 0x12] }, want: { 3002: [0x34] } },
        { given: { 3000: [0xf0, 0x10] }, want: { 3002: [0xf0] } },
        { given: { 3000: [0x55, 0x55] }, want: { 3002: [0x55] } },
      ],
    },
    {
      id: "loops",
      title: { ar: "الحلقات", en: "Loops" },
      body: {
        ar: [
          "الحلقة عدّاد وقفزة. ضع عدد المرات في مسجّل، ونفّذ العمل، ثم `DCR` للعدّاد و`JNZ` إلى بداية الحلقة. حين يصل العدّاد إلى الصفر يصبح `Z` واحداً وينتهي التكرار.",
          "`DCR` تغيّر `Z` ولا تغيّر `CY`. أما `DCX`، التي تنقص زوجاً من المسجّلات، فلا تغيّر أي علم، وهذا سبب شائع لحلقة لا تنتهي.",
          "ضع `JNZ` بعد `DCR` مباشرة، حتى لا تغيّر تعليمة أخرى `Z` بينهما.",
        ],
        en: [
          "A loop is a counter and a jump. Put the number of rounds in a register, do the work, then `DCR` the counter and `JNZ` back to the start. When the counter reaches zero, `Z` becomes 1 and the loop ends.",
          "`DCR` changes `Z` but not `CY`. `DCX`, which decrements a register pair, changes no flag at all, and that is a common cause of a loop that never ends.",
          "Put `JNZ` right after `DCR`, so no other instruction changes `Z` in between.",
        ],
      },
      example: "        MVI A,0\n        MVI B,4\nLOOP:   ADI 3\n        DCR B\n        JNZ LOOP\n        HLT",
      task: {
        ar: "في 3000H عدد N لا يقل عن 1. احسب 1+2+...+N وضع المجموع في 3001H.",
        en: "Cell 3000H holds a number N, at least 1. Work out 1+2+...+N and put the sum in 3001H.",
      },
      hint: { ar: "العدّاد نفسه يأخذ القيم N ثم N-1 حتى 1، فاجمعه في كل دورة.", en: "The counter itself takes the values N, N-1, down to 1. Add it on every round." },
      start: "        LDA 3000H\n        MOV B,A\n        ; أكمل من هنا\n        HLT",
      solution: "        LDA 3000H\n        MOV B,A\n        MVI A,0\nLOOP:   ADD B\n        DCR B\n        JNZ LOOP\n        STA 3001H\n        HLT",
      cases: [
        { given: { 3000: [5] }, want: { 3001: [15] } },
        { given: { 3000: [1] }, want: { 3001: [1] } },
        { given: { 3000: [22] }, want: { 3001: [253] } },
      ],
    },
    {
      id: "arrays",
      title: { ar: "المصفوفات", en: "Arrays" },
      body: {
        ar: [
          "المصفوفة بايتات متتالية. يشير `HL` إلى العنصر الحالي، و`INX H` تنقلك إلى الذي بعده، والعدّاد يخبرك متى تتوقف.",
          "من الشائع أن تحمل الخلية الأولى عدد العناصر، ثم تأتي العناصر بعدها.",
          "للبحث عن أكبر عنصر، احتفظ بأكبر قيمة رأيتها في `A`، وقارنها بكل عنصر بـ`CMP M`.",
        ],
        en: [
          "An array is bytes in a row. `HL` points to the current item, `INX H` moves to the next one, and a counter tells you when to stop.",
          "Often the first cell holds the number of items, and the items follow it.",
          "To find the largest item, keep the largest value so far in `A` and compare it with each item using `CMP M`.",
        ],
      },
      example: "        LXI H,3000H\n        MVI M,10H\n        INX H\n        MVI M,20H\n        LXI H,3000H\n        MVI B,2\n        MVI A,0\nNEXT:   ADD M\n        INX H\n        DCR B\n        JNZ NEXT\n        HLT",
      task: {
        ar: "في 3000H عدد العناصر، وتبدأ العناصر من 3001H. ضع أكبر عنصر في 3100H.",
        en: "Cell 3000H holds the number of items, and the items start at 3001H. Put the largest item in 3100H.",
      },
      hint: { ar: "ابدأ بـ`A` صفراً. إذا أعطت `CMP M` قيمة `CY` واحداً، فالعنصر أكبر من `A`.", en: "Start with `A` at zero. When `CMP M` sets `CY`, the item is larger than `A`." },
      start: "        LXI H,3000H\n        MOV B,M\n        MVI A,0\n        ; أكمل من هنا\n        STA 3100H\n        HLT",
      solution: "        LXI H,3000H\n        MOV B,M\n        MVI A,0\nNEXT:   INX H\n        CMP M\n        JNC SKIP\n        MOV A,M\nSKIP:   DCR B\n        JNZ NEXT\n        STA 3100H\n        HLT",
      cases: [
        { given: { 3000: [5, 0x12, 0x9a, 0x05, 0x7f, 0x33] }, want: { 3100: [0x9a] } },
        { given: { 3000: [1, 0x42] }, want: { 3100: [0x42] } },
        { given: { 3000: [4, 0x01, 0x02, 0x03, 0xfe, 0xff] }, want: { 3100: [0xfe] } },
      ],
    },
    {
      id: "bits",
      title: { ar: "العمليات المنطقية والإزاحة", en: "Logic and rotates" },
      body: {
        ar: [
          "`ANI 0FH` تُبقي الخانة الدنيا وتصفّر العليا، و`ORI 80H` تجعل البت 7 واحداً، و`XRI 01H` تعكس البت 0. هكذا تصل إلى بت واحد دون أن تمس الباقي.",
          "`RLC` و`RRC` تديران بتات `A` بمقدار بت واحد، والبت الذي يخرج من الطرف ينزل في `CY` ويعود من الطرف الآخر.",
          "بعد ثماني مرات من `RLC` يعود `A` كما كان، ويكون كل بت قد مرّ على `CY` مرة واحدة.",
        ],
        en: [
          "`ANI 0FH` keeps the low digit and clears the high one, `ORI 80H` sets bit 7, and `XRI 01H` flips bit 0. That is how you reach one bit without touching the others.",
          "`RLC` and `RRC` rotate `A` by one bit. The bit that leaves one end goes into `CY` and returns at the other end.",
          "After eight `RLC` instructions `A` is back as it was, and every bit has passed through `CY` once.",
        ],
      },
      example: "        MVI A,5AH\n        ANI 0FH\n        ORI 80H\n        RLC\n        RLC\n        HLT",
      task: {
        ar: "عدّ البتات التي قيمتها 1 في البايت 3000H، وضع العدد في 3001H.",
        en: "Count the bits that are 1 in the byte at 3000H, and put the count in 3001H.",
      },
      hint: { ar: "ثماني دورات من `RLC`. إذا كان `CY` واحداً فزد عدّاد الآحاد بـ`INR`.", en: "Eight rounds of `RLC`. When `CY` is 1, add one to the count with `INR`." },
      start: "        LDA 3000H\n        MVI B,8\n        MVI C,0\n        ; أكمل من هنا\n        HLT",
      solution: "        LDA 3000H\n        MVI B,8\n        MVI C,0\nNEXT:   RLC\n        JNC ZERO\n        INR C\nZERO:   DCR B\n        JNZ NEXT\n        MOV A,C\n        STA 3001H\n        HLT",
      cases: [
        { given: { 3000: [0x5a] }, want: { 3001: [4] } },
        { given: { 3000: [0x00] }, want: { 3001: [0] } },
        { given: { 3000: [0xff] }, want: { 3001: [8] } },
        { given: { 3000: [0x80] }, want: { 3001: [1] } },
      ],
    },
    {
      id: "words",
      title: { ar: "أعداد 16 بت والضرب", en: "16-bit numbers and multiplication" },
      body: {
        ar: [
          "أزواج المسجّلات `BC` و`DE` و`HL` تحمل 16 بتاً. `DAD D` تجمع `DE` مع `HL` وتضع الناتج في `HL`، ولا تغيّر من الأعلام إلا `CY`.",
          "ليس في 8085 تعليمة ضرب. أبسط طريقة هي تكرار الجمع: 6×4 هي أربع مرات من جمع 6.",
          "`SHLD 3002H` تحفظ `HL` في خليتين: `L` في 3002H و`H` في 3003H. البايت الأدنى يأتي أولاً دائماً.",
        ],
        en: [
          "The register pairs `BC`, `DE` and `HL` hold 16 bits. `DAD D` adds `DE` to `HL`, leaves the sum in `HL`, and changes no flag except `CY`.",
          "The 8085 has no multiply instruction. The simplest way is repeated addition: 6×4 is 6 added four times.",
          "`SHLD 3002H` stores `HL` in two cells: `L` in 3002H and `H` in 3003H. The low byte always comes first.",
        ],
      },
      example: "        LXI H,1000H\n        LXI D,0234H\n        DAD D\n        SHLD 3002H\n        HLT",
      task: {
        ar: "اضرب البايتين في 3000H و3001H، واحفظ الناتج (16 بت) في 3002H و3003H، البايت الأدنى أولاً. قد يكون أي منهما صفراً.",
        en: "Multiply the bytes at 3000H and 3001H and store the 16-bit product at 3002H and 3003H, low byte first. Either one can be zero.",
      },
      hint: { ar: "ضع العدد الأول في `DE` مع `D` صفراً، والثاني عدّاداً. افحص العدّاد قبل الحلقة، فقد يكون صفراً: `ORA A` تضبط `Z` دون أن تغيّر `A`.", en: "Put the first number in `DE` with `D` zero, and count with the second. Test the counter before the loop, as it can be zero: `ORA A` sets `Z` without changing `A`." },
      start: "        LDA 3000H\n        MOV E,A\n        MVI D,0\n        LXI H,0000H\n        LDA 3001H\n        ; أكمل من هنا\n        SHLD 3002H\n        HLT",
      solution: "        LDA 3000H\n        MOV E,A\n        MVI D,0\n        LXI H,0000H\n        LDA 3001H\n        ORA A\n        JZ SAVE\nLOOP:   DAD D\n        DCR A\n        JNZ LOOP\nSAVE:   SHLD 3002H\n        HLT",
      cases: [
        { given: { 3000: [6, 4] }, want: { 3002: [24, 0] } },
        { given: { 3000: [0xff, 0xff] }, want: { 3002: [0x01, 0xfe] } },
        { given: { 3000: [9, 0] }, want: { 3002: [0, 0] } },
        { given: { 3000: [0, 9] }, want: { 3002: [0, 0] } },
      ],
    },
    {
      id: "bcd",
      title: { ar: "الجمع العشري و DAA", en: "Decimal addition and DAA" },
      body: {
        ar: [
          "في ترميز BCD يحمل كل نصف بايت رقماً عشرياً، فالبايت 38H يعني العدد 38. لو جمعت 38H و45H جمعاً عادياً لحصلت على 7DH، وهو ليس عدداً عشرياً.",
          "`DAA` بعد `ADD` مباشرة تصحح ذلك: تضيف 6 إلى الخانة الدنيا إذا تجاوزت 9 أو كان `AC` واحداً، ثم تفعل المثل بالخانة العليا مع `CY`. فيصبح 7DH العدد 83H.",
          "`DAA` صُممت للجمع. لا تستعملها بعد `SUB`.",
        ],
        en: [
          "In BCD each half of a byte holds one decimal digit, so 38H stands for the number 38. Add 38H and 45H the plain way and you get 7DH, which is not a decimal number.",
          "`DAA` right after `ADD` corrects it: it adds 6 to the low digit if that is above 9 or `AC` is 1, then does the same to the high digit with `CY`. So 7DH becomes 83H.",
          "`DAA` is made for addition. Do not use it after `SUB`.",
        ],
      },
      example: "        MVI A,38H\n        MVI B,45H\n        ADD B\n        DAA\n        HLT",
      task: {
        ar: "البايتان في 3000H و3001H عددان عشريان (BCD). ضع مجموعهما العشري في 3002H، والمئات (0 أو 1) في 3003H.",
        en: "The bytes at 3000H and 3001H are decimal (BCD). Put their decimal sum in 3002H and the hundreds (0 or 1) in 3003H.",
      },
      hint: { ar: "حل درس الجمع نفسه، مع `DAA` بعد `ADD`. وتبقى المئات في `CY`.", en: "The answer to the addition lesson, with `DAA` after `ADD`. The hundreds are left in `CY`." },
      start: "        LXI H,3000H\n        MOV A,M\n        INX H\n        ; أكمل من هنا\n        HLT",
      solution: "        LXI H,3000H\n        MOV A,M\n        INX H\n        ADD M\n        DAA\n        STA 3002H\n        MVI A,0\n        ACI 0\n        STA 3003H\n        HLT",
      cases: [
        { given: { 3000: [0x38, 0x45] }, want: { 3002: [0x83, 0] } },
        { given: { 3000: [0x99, 0x01] }, want: { 3002: [0x00, 1] } },
        { given: { 3000: [0x88, 0x79] }, want: { 3002: [0x67, 1] } },
      ],
    },
    {
      id: "stack",
      title: { ar: "المكدس والبرامج الفرعية", en: "The stack and subroutines" },
      body: {
        ar: [
          "`CALL` تحفظ عنوان الرجوع في المكدس ثم تقفز إلى البرنامج الفرعي، و`RET` تسترجعه. لذلك ابدأ برنامجك بـ`LXI SP,4000H` لتحجز للمكدس مكاناً بعيداً عن بياناتك.",
          "ينمو المكدس إلى الأسفل: كل `PUSH` تنقص `SP` اثنين، وكل `POP` تزيده اثنين. وآخر ما دخل هو أول ما يخرج.",
          "إذا استعمل البرنامج الفرعي مسجّلاً يحتاجه من ناداه، فليحفظه بـ`PUSH` ويسترجعه بـ`POP` قبل `RET`. ولو نسيت واحدة منهما لرجع `RET` إلى عنوان خاطئ.",
        ],
        en: [
          "`CALL` saves the return address on the stack and jumps to the subroutine, and `RET` takes it back. So start with `LXI SP,4000H`, which gives the stack a place away from your data.",
          "The stack grows downwards: each `PUSH` lowers `SP` by two and each `POP` raises it by two. The last value in is the first one out.",
          "If a subroutine uses a register its caller needs, save it with `PUSH` and restore it with `POP` before `RET`. Forget one of them and `RET` goes to the wrong address.",
        ],
      },
      example: "        LXI SP,4000H\n        MVI A,05H\n        CALL TWICE\n        CALL TWICE\n        HLT\nTWICE:  PUSH B\n        MOV B,A\n        ADD B\n        POP B\n        RET",
      task: {
        ar: "اكتب برنامجاً فرعياً يبدّل خانتي `A`، فتصبح 3CH قيمتها C3H. نادِه مرتين: للبايت 3000H وناتجه في 3002H، وللبايت 3001H وناتجه في 3003H.",
        en: "Write a subroutine that swaps the two digits of `A`, so 3CH becomes C3H. Call it twice: for the byte at 3000H with the result in 3002H, and for 3001H with the result in 3003H.",
      },
      hint: { ar: "أربع مرات من `RLC` تبدّل الخانتين.", en: "Four `RLC` instructions swap the digits." },
      start: "        LXI SP,4000H\n        LDA 3000H\n        ; أكمل من هنا\n        HLT\n\nSWAP:   ; البرنامج الفرعي\n        RET",
      solution: "        LXI SP,4000H\n        LDA 3000H\n        CALL SWAP\n        STA 3002H\n        LDA 3001H\n        CALL SWAP\n        STA 3003H\n        HLT\n\nSWAP:   RLC\n        RLC\n        RLC\n        RLC\n        RET",
      uses: [["CALL", "CNZ", "CZ", "CNC", "CC", "CPO", "CPE", "CP", "CM"], ["RET", "RNZ", "RZ", "RNC", "RC", "RPO", "RPE", "RP", "RM"]],
      cases: [
        { given: { 3000: [0x3c, 0x12] }, want: { 3002: [0xc3, 0x21] } },
        { given: { 3000: [0x0f, 0xa0] }, want: { 3002: [0xf0, 0x0a] } },
      ],
    },
    {
      id: "timing",
      title: { ar: "الزمن وحلقات التأخير", en: "Time and delay loops" },
      body: {
        ar: [
          "لكل تعليمة عدد ثابت من نبضات الساعة، تسمى T-states: `MVI` سبع، و`DCR` أربع، و`JNZ` عشر إذا قفزت وسبع إذا لم تقفز، و`HLT` خمس.",
          "إذا كانت ساعة المعالج 3 ميغاهرتز، فكل نبضة ثلث ميكروثانية، و3000 نبضة تساوي ميلي ثانية واحدة.",
          "الحلقة `DCR C` ثم `JNZ` تأخذ 14 نبضة في الدورة، عدا الأخيرة فتأخذ 11. فإذا بدأ `C` بالقيمة N، كان زمنها 14×N ناقص 3.",
        ],
        en: [
          "Every instruction takes a fixed number of clock periods, called T-states: `MVI` takes seven, `DCR` four, `JNZ` ten when it jumps and seven when it does not, and `HLT` five.",
          "With a 3 MHz clock one T-state is a third of a microsecond, so 3000 T-states make one millisecond.",
          "The loop `DCR C` and `JNZ` takes 14 T-states a round, except the last, which takes 11. If `C` starts at N, the loop takes 14×N minus 3.",
        ],
      },
      example: "        MVI C,10\nWAIT:   DCR C\n        JNZ WAIT\n        HLT",
      task: {
        ar: "اكتب برنامجاً يستغرق ميلي ثانية واحدة على ساعة 3 ميغاهرتز. يُقبل ما بين 3000 و3030 نبضة للبرنامج كله، ومنها `HLT`.",
        en: "Write a program that takes one millisecond on a 3 MHz clock. Anything from 3000 to 3030 T-states for the whole program, `HLT` included, is accepted.",
      },
      hint: { ar: "زمن البرنامج: 7 لـ`MVI`، و14×N ناقص 3 للحلقة، و5 لـ`HLT`. اجعل المجموع 3000 أو أكثر بقليل، واكتب N بالعشري بلا H.", en: "The program takes 7 for `MVI`, 14×N minus 3 for the loop and 5 for `HLT`. Make that 3000 or a little more, and write N in decimal without H." },
      start: "        MVI C,10\nWAIT:   DCR C\n        JNZ WAIT\n        HLT",
      solution: "        MVI C,214\nWAIT:   DCR C\n        JNZ WAIT\n        HLT",
      states: [3000, 3030],
      cases: [{}],
    },
  ];
});
