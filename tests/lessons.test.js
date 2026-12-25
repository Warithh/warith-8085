"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const lessons = require("../lessons.js");
const { check, trace } = require("../grader.js");
const Share = require("../share.js");

for (const lesson of lessons) {
  test(`lesson ${lesson.id}: the solution passes, the starting code does not, the example runs`, () => {
    assert.deepEqual(check(lesson.solution, lesson), { ok: true, passed: lesson.cases.length, total: lesson.cases.length });
    assert.equal(check(lesson.start, lesson).ok, false);
    const example = trace(lesson.example, null, 500);
    assert.equal(example.stop, null);
    for (const part of ["title", "task", "hint"]) assert.ok(lesson[part].ar && lesson[part].en, part);
    assert.equal(lesson.body.ar.length, lesson.body.en.length);
    for (const text of [...lesson.body.ar, ...lesson.body.en, lesson.hint.ar, lesson.hint.en, lesson.task.ar, lesson.task.en]) {
      assert.equal(text.split("`").length % 2, 1, `back-ticks in pairs: ${text}`);
    }
  });
}

const lesson = (id) => lessons.find((item) => item.id === id);

test("numbers the lessons state in words are what the processor does", () => {
  const last = (source) => trace(source, null, 500).cpu;
  assert.equal(last("MVI A,38H\nADI 45H\nHLT").reg.A, 0x7d);
  assert.equal(last(lesson("bcd").example).reg.A, 0x83);
  assert.equal(last("MVI A,3EH\nSUI 3EH\nHLT").flags.AC, true);
  for (const n of [1, 10, 214]) assert.equal(last(`MVI C,${n}\nWAIT: DCR C\nJNZ WAIT\nHLT`).tStates, 7 + 14 * n - 3 + 5);
});

test("each kind of mistake gets its own answer", () => {
  assert.equal(check("MVI A,3CH\nMVI B,3CH\nMVI D,3CH\nHLT", lesson("registers")).kind, "uses");
  assert.equal(check("MVZ A,1", lesson("registers")).kind, "assemble");
  assert.equal(check("; nothing", lesson("registers")).kind, "empty");
  assert.equal(check("HERE: JMP HERE", lesson("registers")).kind, "limit");
  assert.equal(check("DB 08H", lesson("registers")).kind, "fault");
  assert.equal(check("ORG 3000H\nHLT", lesson("memory")).kind, "overlap");
  assert.deepEqual(check("LDA 3000H\nSTA 3002H\nHLT", lesson("compare")), {
    ok: false, passed: 0, total: 4, given: { 3000: [0x12, 0x34] }, kind: "value", where: "3002H", want: 0x34, got: 0x12,
  });
  // Works only because A happens to be zero after a reset.
  assert.equal(check("LDA 3000H\nMOV B,A\nLXI H,3000H\nMOV A,D\nL: ADD B\nDCR B\nJNZ L\nSTA 3001H\nHLT", lesson("loops")).kind, "startup");
  assert.equal(check(lesson("timing").start, lesson("timing")).kind, "states");
});

test("a program survives the trip through a link", async () => {
  const source = "; جمع عددين\n\tMVI A,25H\nHLT";
  const link = await Share.link({ source, mode: "assembly" }, "https://example.org/lab/learn.html?x=1#y");
  assert.match(link, /^https:\/\/example\.org\/lab\/index\.html#code=z[\w-]+$/);
  assert.deepEqual(await Share.decode(Share.fromHash(new URL(link).hash)), { source, mode: "assembly", origin: "0000" });
  const machine = await Share.decode(await Share.encode({ source: "3E 25", mode: "machine", origin: "2000" }));
  assert.deepEqual(machine, { source: "3E 25", mode: "machine", origin: "2000" });
  assert.match(await Share.link({ source }, "file:///C:/app/index.html"), /^https:\/\/warithh\.github\.io\/warith-8085\/index\.html#code=/);
  for (const bad of ["", "z", "zAAAA", "t!!", "q123", "tbnVsbA"]) assert.equal(await Share.decode(bad), null, bad);
  await assert.rejects(Share.encode({ source: "x".repeat(70000) }));
});
