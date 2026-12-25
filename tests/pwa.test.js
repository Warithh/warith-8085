"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const Lang = require("../i18n.js");
const { assemble, loadMachine } = require("../core.js");

const root = path.join(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const shell = [...read("service-worker.js").matchAll(/"\.\/([^"]+)"/g)].map((match) => match[1]);

test("everything the pages load works offline", () => {
  for (const file of shell) assert.ok(fs.existsSync(path.join(root, file)), `the worker lists a missing file: ${file}`);
  for (const page of ["index.html", "learn.html", "nvis.html", "calculator.html"]) {
    assert.ok(shell.includes(page));
    for (const [, file] of read(page).matchAll(/(?:src|href)="([^"#:]+?)(?:\?[^"]*)?"/g)) assert.ok(shell.includes(file), `${page} loads ${file}`);
  }
  for (const icon of JSON.parse(read("manifest.webmanifest")).icons) assert.ok(fs.existsSync(path.join(root, icon.src)), icon.src);
});

test("the Arabic lab has every text the page and the program ask for", () => {
  const context = { globalThis: {} };
  vm.runInNewContext(read("lab-arabic.js"), context);
  const arabic = context.globalThis.LabArabic;
  const keys = [...read("index.html").matchAll(/data-i18n="(\w+)"/g), ...read("app.js").matchAll(/\bt\("(\w+)"/g)].map((match) => match[1]);
  const same = new Set(["brand", "kit"]);
  assert.deepEqual([...new Set(keys)].filter((key) => !arabic[key] && !same.has(key)), []);
});

test("assembler messages have an Arabic text", () => {
  const messages = [];
  const collect = (run) => { try { run(); } catch (error) { messages.push(error.message); } };
  for (const source of ["MVI A,1,2", "MOV Q,A", "PUSH SP", "MVI A,300", "DB", "MOV M,M", "STAX H", "EQU 5", "ORG 70000", "X: NOP\nX: NOP",
    "DS 70000", "ORG FFFFH\nLXI H,1", "ORG 1\nNOP\nORG 1\nNOP", "JMP NOWHERE", "FOO", "MVI A,", "MVI A,+"]) collect(() => assemble(source));
  for (const source of ["GG", "08", "3E", "ORG 1\n00\nORG 1\n00"]) collect(() => loadMachine(source, 0));
  assert.equal(messages.length, 21);
  for (const message of messages) assert.ok(Lang.patterns.some((pattern) => pattern.test(message)), message);
});
