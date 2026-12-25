"use strict";
// Checks the processor against a second model written from the Intel 8080/8085 Assembly
// Language Programming Manual. It adds bit by bit, so it shares no code or shortcut with core.js.
const test = require("node:test");
const assert = require("node:assert/strict");
const { CPU8085, assemble } = require("../core.js");

function addBits(a, b, carryIn) {
  let carry = carryIn, result = 0, afterBit3 = 0;
  for (let bit = 0; bit < 8; bit++) {
    const total = ((a >> bit) & 1) + ((b >> bit) & 1) + carry;
    result |= (total & 1) << bit;
    carry = total >> 1;
    if (bit === 3) afterBit3 = carry;
  }
  return { result, carry: carry === 1, aux: afterBit3 === 1 };
}
const evenOnes = (value) => value.toString(2).replace(/0/g, "").length % 2 === 0;
const szp = (value) => ({ S: value > 127, Z: value === 0, P: evenOnes(value) });
const pick = (cpu) => ({ A: cpu.reg.A, ...cpu.flags });
const complement = (value) => 255 - value;

const REFERENCE = [
  (a, b) => { const r = addBits(a, b, 0); return { A: r.result, ...szp(r.result), CY: r.carry, AC: r.aux }; },
  (a, b, c) => { const r = addBits(a, b, c); return { A: r.result, ...szp(r.result), CY: r.carry, AC: r.aux }; },
  (a, b) => { const r = addBits(a, complement(b), 1); return { A: r.result, ...szp(r.result), CY: !r.carry, AC: r.aux }; },
  (a, b, c) => { const r = addBits(a, complement(b), 1 - c); return { A: r.result, ...szp(r.result), CY: !r.carry, AC: r.aux }; },
  (a, b) => ({ A: a & b, ...szp(a & b), CY: false, AC: true }),
  (a, b) => ({ A: a ^ b, ...szp(a ^ b), CY: false, AC: false }),
  (a, b) => ({ A: a | b, ...szp(a | b), CY: false, AC: false }),
  (a, b) => { const r = addBits(a, complement(b), 1); return { A: a, ...szp(r.result), CY: !r.carry, AC: r.aux }; },
];

test("ADD ADC SUB SBB ANA XRA ORA CMP match the manual for every operand pair and carry", () => {
  const cpu = new CPU8085();
  for (let operation = 0; operation < 8; operation++) {
    for (let immediate = 0; immediate < 2; immediate++) {
      for (let a = 0; a < 256; a++) {
        for (let b = 0; b < 256; b += immediate ? 15 : 1) {
          for (let carry = 0; carry < 2; carry++) {
            cpu.PC = 0; cpu.reg.A = a; cpu.reg.B = b; cpu.flags.CY = carry === 1;
            cpu.memory[0] = immediate ? 0xc6 | (operation << 3) : 0x80 | (operation << 3);
            cpu.memory[1] = b;
            cpu.step();
            const got = pick(cpu), want = REFERENCE[operation](a, b, carry);
            for (const key in want) {
              if (got[key] !== want[key]) assert.fail(`op ${operation} A=${a} B=${b} CY=${carry}: ${key} is ${got[key]}, manual ${want[key]}`);
            }
          }
        }
      }
    }
  }
});

test("INR and DCR match the manual for every value and keep the carry", () => {
  const cpu = new CPU8085();
  for (let value = 0; value < 256; value++) {
    for (const carry of [false, true]) {
      for (const [opcode, r] of [[0x04, addBits(value, 1, 0)], [0x05, addBits(value, 255, 0)]]) {
        cpu.PC = 0; cpu.memory[0] = opcode; cpu.reg.B = value; cpu.flags.CY = carry;
        cpu.step();
        assert.deepEqual({ B: cpu.reg.B, ...cpu.flags }, { B: r.result, ...szp(r.result), CY: carry, AC: r.aux }, `${opcode} ${value}`);
      }
    }
  }
});

test("worked examples printed in the Intel manual", () => {
  const run = (source) => { const cpu = new CPU8085(); cpu.load(assemble(source)); while (!cpu.halted) cpu.step(); return pick(cpu); };
  assert.deepEqual(run("MVI A,3EH\nSUB A\nHLT"), { A: 0, S: false, Z: true, P: true, CY: false, AC: true });
  assert.deepEqual(run("MVI A,4\nMVI B,2\nSTC\nSBB B\nHLT"), { A: 1, S: false, Z: false, P: false, CY: false, AC: true });
  assert.deepEqual(run("MVI A,9\nSUI 1\nHLT"), { A: 8, S: false, Z: false, P: false, CY: false, AC: true });
});

test("DAA gives the decimal sum of every two-digit pair", () => {
  const cpu = new CPU8085();
  const bcd = (n) => (Math.floor(n / 10) << 4) | (n % 10);
  for (let x = 0; x < 100; x++) {
    for (let y = 0; y < 100; y++) {
      cpu.PC = 0; cpu.memory[0] = 0x80; cpu.memory[1] = 0x27;
      cpu.reg.A = bcd(x); cpu.reg.B = bcd(y);
      cpu.step(); cpu.step();
      assert.equal(cpu.reg.A, bcd((x + y) % 100), `${x}+${y}`);
      assert.equal(cpu.flags.CY, x + y > 99, `${x}+${y} carry`);
    }
  }
});

test("DAD and the rotates touch only the carry flag", () => {
  const cpu = new CPU8085();
  const others = () => [cpu.flags.S, cpu.flags.Z, cpu.flags.P, cpu.flags.AC].join();
  for (let value = 0; value < 256; value++) {
    for (const carry of [0, 1]) {
      const want = {
        0x07: [((value * 2) % 256) + (value >> 7), value >> 7], 0x0f: [(value >> 1) + (value % 2) * 128, value % 2],
        0x17: [((value * 2) % 256) + carry, value >> 7], 0x1f: [(value >> 1) + carry * 128, value % 2],
      };
      for (const opcode of Object.keys(want)) {
        Object.assign(cpu.flags, { S: true, Z: true, P: false, AC: true, CY: carry === 1 });
        const before = others();
        cpu.PC = 0; cpu.memory[0] = Number(opcode); cpu.reg.A = value; cpu.step();
        assert.deepEqual([cpu.reg.A, Number(cpu.flags.CY)], want[opcode]);
        assert.equal(others(), before);
      }
    }
  }
  cpu.setPair("H", 0xffff); cpu.setPair("B", 1);
  const before = others();
  cpu.PC = 0; cpu.memory[0] = 0x09; cpu.step();
  assert.equal(cpu.pair("H"), 0); assert.equal(cpu.flags.CY, true); assert.equal(others(), before);
});

test("RIM and SIM use the bit positions in the manual", () => {
  const rim = (setup) => { const cpu = new CPU8085(); setup(cpu); cpu.memory[0] = 0x20; cpu.step(); return cpu.reg.A; };
  assert.equal(rim((cpu) => { cpu.sid = 1; }), 0x80);
  // Masked, so the request is still waiting when RIM runs.
  assert.equal(rim((cpu) => { cpu.interrupt("7.5"); }), 0x40);
  assert.equal(rim((cpu) => { cpu.interrupt("6.5"); }), 0x20);
  assert.equal(rim((cpu) => { cpu.interrupt("5.5"); }), 0x10);
  assert.equal(rim((cpu) => { cpu.interruptsEnabled = true; }), 0x08);
  const sim = (value) => { const cpu = new CPU8085(); cpu.reg.A = value; cpu.memory[0] = 0x30; cpu.step(); return cpu; };
  assert.equal(sim(0xc0).sod, 1);
  assert.equal(sim(0x80).sod, 0, "serial data without the enable bit");
  assert.deepEqual(sim(0x0c).interruptMasks, { 7.5: true, 6.5: false, 5.5: false });
  assert.deepEqual(sim(0x07).interruptMasks, { 7.5: false, 6.5: false, 5.5: false }, "masks without the enable bit");
});

test("interrupts follow priority, masks and vectors, and wake a halted processor", () => {
  const cpu = new CPU8085();
  cpu.load(assemble("LXI SP,4000H\nMVI A,0DH\nSIM\nEI\nHLT\nMVI B,1\nHLT\nORG 24H\nMVI E,3\nRET\nORG 34H\nMVI C,2\nEI\nRET"));
  while (!cpu.halted) cpu.step();
  for (const line of ["5.5", "6.5", "7.5"]) cpu.interrupt(line);
  assert.equal(cpu.step().interrupt, "6.5", "7.5 and 5.5 are masked");
  assert.equal(cpu.PC, 0x34); assert.equal(cpu.interruptsEnabled, false);
  cpu.interrupt("TRAP");
  assert.equal(cpu.step().interrupt, "TRAP", "TRAP ignores DI");
  assert.equal(cpu.PC, 0x24);
  while (!cpu.halted) cpu.step();
  assert.deepEqual([cpu.reg.B, cpu.reg.C, cpu.reg.E, cpu.SP], [1, 2, 3, 0x4000]);
});

test("T-states match the manual, with both outcomes of a condition", () => {
  const time = (source, carry) => { const cpu = new CPU8085(); cpu.load(assemble(source)); cpu.flags.CY = !!carry; return cpu.step().states; };
  const table = {
    "MOV A,B": 4, "MOV A,M": 7, "MOV M,A": 7, "MVI A,1": 7, "MVI M,1": 10, "LXI H,1": 10, "LDA 1": 13, "STA 1": 13,
    "LHLD 1": 16, "SHLD 1": 16, "LDAX B": 7, "STAX D": 7, XCHG: 4, "ADD B": 4, "ADD M": 7, "ADI 1": 7, "INR A": 4, "INR M": 10,
    "INX H": 6, "DCX SP": 6, "DAD D": 10, DAA: 4, RAL: 4, "JMP 1": 10, "CALL 1": 18, RET: 10, "RST 3": 12, PCHL: 6,
    "PUSH B": 12, "POP PSW": 10, XTHL: 16, SPHL: 6, "IN 1": 10, "OUT 1": 10, EI: 4, NOP: 4, HLT: 5, RIM: 4, SIM: 4,
  };
  for (const [source, states] of Object.entries(table)) assert.equal(time(source), states, source);
  for (const [source, fails, holds] of [["JC 1", 7, 10], ["CC 1", 9, 18], ["RC", 6, 12]]) {
    assert.equal(time(source, false), fails, source); assert.equal(time(source, true), holds, source);
  }
});

test("assembler accepts what textbooks print", () => {
  const bytes = (source) => { const p = assemble(source); return p.listing.flatMap((row) => row.bytes); };
  assert.deepEqual(bytes("MVI B,2\nLOOP:\nDCR B\nJNZ LOOP\nHLT"), [0x06, 2, 0x05, 0xc2, 2, 0, 0x76]);
  assert.deepEqual(bytes("JMP $"), [0xc3, 0, 0]);
  assert.deepEqual(bytes("MVI A,-1\nMVI B,' '\nMVI C,17Q\nMVI D,10D"), [0x3e, 255, 0x06, 32, 0x0e, 15, 0x16, 10]);
  assert.deepEqual(bytes("JMP EACH\nEACH: HLT"), [0xc3, 3, 0, 0x76]);
  const program = assemble("ORG 3000H\nDB 5\nORG 2000H\nSTART: NOP\nHLT\nEND START\nthis is ignored");
  assert.equal(program.entry, 0x2000);
  for (const source of ["PUSH SP", "INX PSW", "X EQU", "MVI A,-129"]) assert.throws(() => assemble(source), { name: "AssemblerError" }, source);
});
