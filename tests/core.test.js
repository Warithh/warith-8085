"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { CPU8085, assemble, AssemblerError, add8, calculate8, disassemble, loadMachine, hex } = require("../core.js");

function run(source, steps = 100) {
  const cpu = new CPU8085();
  cpu.load(assemble(source));
  while (!cpu.halted && steps-- > 0) cpu.step();
  assert.ok(cpu.halted, "program should reach HLT");
  return cpu;
}

test("assembler encodes labels, directives, immediate data, and little-endian addresses", () => {
  const program = assemble(`ORG 2000H
START: LXI H, DATA
       MVI A, 3
       STA 3000H
       JMP START
DATA: DB 12H, 'A'
       DW 1234H`);
  assert.equal(program.entry, 0x2000);
  assert.deepEqual(Array.from(program.memory.slice(0x2000, 0x200a)),
    [0x21, 0x0b, 0x20, 0x3e, 3, 0x32, 0, 0x30, 0xc3, 0]);
  assert.equal(program.symbols.DATA, 0x200b);
  assert.deepEqual(Array.from(program.memory.slice(0x200b, 0x200e)), [0x12, 0x41, 0x34]);
  assert.equal(program.memory[0x200e], 0x12);
});

test("addition, carry, auxiliary carry, zero, sign, and parity flags", () => {
  const cpu = run(`ORG 100H
MVI A, FFH
ADI 01H
HLT`);
  assert.equal(cpu.reg.A, 0);
  assert.equal(cpu.flags.CY, true);
  assert.equal(cpu.flags.AC, true);
  assert.equal(cpu.flags.S, false);
  assert.equal(cpu.flags.Z, true);
  assert.equal(cpu.flags.P, true);
});

test("INR and DCR update arithmetic flags but preserve carry", () => {
  const cpu = run(`MVI A, FFH
STC
INR A
DCR A
HLT`);
  assert.equal(cpu.reg.A, 0xff);
  assert.equal(cpu.flags.CY, true);
  assert.equal(cpu.flags.S, true);
  assert.equal(cpu.flags.Z, false);
  assert.equal(cpu.flags.P, true);
});

test("conditional jump uses flags; compare leaves accumulator unchanged", () => {
  const cpu = run(`MVI A, 05H
CPI 05H
JNZ BAD
MVI B, 77H
HLT
BAD: MVI B, 00H
HLT`);
  assert.equal(cpu.reg.A, 5);
  assert.equal(cpu.reg.B, 0x77);
  assert.equal(cpu.flags.Z, true);
});

test("sample arithmetic program stores its result in memory", () => {
  const cpu = run(`ORG 2000H
MVI A, 25H
MVI B, 17H
ADD B
STA 3000H
HLT`);
  assert.equal(cpu.reg.A, 0x3c);
  assert.equal(cpu.memory[0x3000], 0x3c);
});

test("complex loop, nested calls, stack restore, branch, and memory program completes", () => {
  const cpu = run(`ORG 2000H
LXI SP, F000H
LXI H, 3000H
MVI B, 05H
MVI A, 00H
SUM: ADD M
INX H
DCR B
JNZ SUM
STA 3005H
LXI H, 3005H
MOV C, M
CALL DOUBLE
STA 3006H
PUSH PSW
MVI A, 00H
POP PSW
CPI 1FH
JNZ FAIL
HLT
DOUBLE: ADD A
CALL INCREMENT
RET
INCREMENT: INR A
RET
FAIL: MVI A, FFH
HLT
ORG 3000H
DB 01H, 02H, 03H, 04H, 05H`, 500);
  assert.equal(cpu.memory[0x3005], 0x0f);
  assert.equal(cpu.memory[0x3006], 0x1f);
  assert.equal(cpu.reg.A, 0x1f);
  assert.equal(cpu.reg.B, 0);
  assert.equal(cpu.reg.C, 0x0f);
  assert.equal(cpu.SP, 0xf000);
  assert.equal(cpu.flags.Z, true);
  assert.ok(cpu.instructionCount > 30);
});

test("step reports useful register, memory, and stack data paths", () => {
  const cpu = new CPU8085();
  cpu.load(assemble(`ORG 2000H
MVI A, 3CH
STA 3000H
LDA 3000H
LXI SP, 4000H
PUSH PSW
HLT`));
  const immediate = cpu.step().flow;
  assert.equal(immediate.from, "program");
  assert.equal(immediate.to, "registers");
  assert.equal(immediate.value, 0x3c);
  const store = cpu.step().flow;
  assert.equal(store.to, "memory");
  assert.equal(store.address, 0x3000);
  assert.equal(store.value, 0x3c);
  const load = cpu.step().flow;
  assert.equal(load.from, "memory");
  assert.equal(load.value, 0x3c);
  cpu.step();
  const push = cpu.step().flow;
  assert.equal(push.to, "stack");
  assert.equal(push.address, 0x3ffe);
});

test("call, return, push, and pop use little-endian wrapping stack", () => {
  const cpu = run(`LXI SP, 0001H
LXI B, 1234H
PUSH B
POP D
CALL SUBR
HLT
SUBR: INR A
RET`);
  assert.equal(cpu.pair("D"), 0x1234);
  assert.equal(cpu.reg.A, 1);
  assert.equal(cpu.SP, 1);
});

test("memory transfers wrap at FFFFH and stack wraps at zero", () => {
  const cpu = run(`LXI H, 1234H
SHLD FFFFH
LXI H, 0000H
LHLD FFFFH
HLT`);
  assert.equal(cpu.pair("H"), 0x1234);
  const stackCPU = run(`LXI SP, 0000H
LXI B, 1234H
PUSH B
HLT`);
  assert.equal(stackCPU.SP, 0xfffe);
  assert.equal(stackCPU.memory[0xffff], 0x12);
  assert.equal(stackCPU.memory[0xfffe], 0x34);
});

test("assembler reports line-aware syntax and range errors and rejects aliases", () => {
  assert.throws(() => assemble("MVI A, 100H"), (error) => error instanceof AssemblerError && error.line === 1);
  assert.throws(() => assemble("MOV M, M"), /M,M/);
  assert.throws(() => assemble("DSUB"), /Unknown instruction/);
});

test("assembler accepts the documented 8085 instruction mnemonics", () => {
  const source = `NOP
LXI B, 1234H
STAX B
INX B
INR M
DCR A
MVI H, 5
RLC
DAD SP
LDAX D
RRC
RAL
RAR
SHLD 3000H
LHLD 3000H
DAA
CMA
STA 3000H
LDA 3000H
STC
CMC
MOV A, M
HLT
ADD M
ADC A
SUB B
SBB C
ANA D
XRA E
ORA H
CMP L
ADI 1
ACI 2
SUI 3
SBI 4
ANI 5
XRI 6
ORI 7
CPI 8
RET
POP PSW
JMP 2000H
JNZ 2000H
JZ 2000H
JNC 2000H
JC 2000H
JPO 2000H
JPE 2000H
JP 2000H
JM 2000H
CALL 2000H
CNZ 2000H
CZ 2000H
CNC 2000H
CC 2000H
CPO 2000H
CPE 2000H
CP 2000H
CM 2000H
PUSH B
RST 7
IN 10H
OUT 10H
XTHL
PCHL
XCHG
SPHL
DI
EI
RIM
SIM
RNZ
RZ
RNC
RC
RPO
RPE
RP
RM
INX SP
DCX SP`;
  assert.ok(assemble(source).listing.length > 70);
});

test("EI is delayed through the following instruction and DI cancels it", () => {
  const cpu = new CPU8085();
  cpu.load(assemble("EI\nRIM\nNOP\nDI\nHLT"));
  cpu.step();
  assert.equal(cpu.interruptsEnabled, false);
  cpu.step();
  assert.equal(cpu.reg.A & 0x08, 0);
  assert.equal(cpu.interruptsEnabled, true);
  cpu.step();
  assert.equal(cpu.interruptsEnabled, true);
  cpu.step();
  assert.equal(cpu.interruptsEnabled, false);
  const cancelled = new CPU8085();
  cancelled.load(assemble("EI\nDI\nRIM\nHLT"));
  cancelled.step(); cancelled.step();
  assert.equal(cancelled.interruptsEnabled, false);
});

test("RIM exposes interrupt state and SIM controls masks and serial output", () => {
  const cpu = new CPU8085();
  cpu.load(assemble("RIM\nHLT"));
  cpu.pendingInterrupts[7.5] = true;
  cpu.pendingInterrupts[6.5] = true;
  // All masked, or the processor would serve them before it reaches RIM.
  cpu.interruptMasks = { 7.5: true, 6.5: true, 5.5: true };
  cpu.interruptsEnabled = true;
  cpu.sid = 1;
  cpu.step();
  assert.equal(cpu.reg.A, 0xef);
  cpu.reset();
  cpu.load(assemble("MVI A, CFH\nSIM\nHLT"));
  cpu.step(); cpu.step();
  assert.equal(cpu.interruptMasks[7.5], true);
  assert.equal(cpu.interruptMasks[6.5], true);
  assert.equal(cpu.interruptMasks[5.5], true);
  assert.equal(cpu.sod, 1);
});

test("decoder executes every documented opcode and rejects undocumented encodings", () => {
  const undocumented = new Set([0x08, 0x10, 0x18, 0x28, 0x38, 0xcb, 0xd9, 0xdd, 0xed, 0xfd]);
  const nodes = new Set(["program", "cpu", "registers", "memory", "stack", "ports"]);
  for (let opcode = 0; opcode < 256; opcode++) {
    const cpu = new CPU8085();
    cpu.memory[0] = opcode;
    cpu.memory[1] = 0;
    cpu.memory[2] = 0;
    if (undocumented.has(opcode)) assert.throws(() => cpu.step(), undefined, `opcode ${opcode.toString(16)}`);
    else {
      let step;
      assert.doesNotThrow(() => { step = cpu.step(); }, `opcode ${opcode.toString(16)}`);
      assert.ok(step.flow, `opcode ${opcode.toString(16)} should report a data path`);
      assert.ok(nodes.has(step.flow.from) && nodes.has(step.flow.to), `opcode ${opcode.toString(16)} uses known flow nodes`);
      const route = step.flow.from === "cpu" ? ["cpu", step.flow.to]
        : step.flow.to === "cpu" ? [step.flow.from, "cpu"]
          : [step.flow.from, "cpu", step.flow.to];
      for (let i = 0; i < route.length - 1; i++) {
        assert.ok(route[i] === "cpu" || route[i + 1] === "cpu", `opcode ${opcode.toString(16)} has a wired route`);
      }
    }
  }
});

test("register and flag changes are included in instruction data paths", () => {
  const cpu = new CPU8085();
  cpu.load(assemble("INX B\nSTC\nRLC\nDAD B\nHLT"));
  cpu.reg.A = 0x81;

  assert.deepEqual(cpu.step().flow.changes.registers, ["C"]);
  assert.deepEqual(cpu.step().flow.changes.flags, ["CY"]);
  assert.deepEqual(cpu.step().flow.changes.registers, ["A"]);
  assert.deepEqual(cpu.step().flow.changes.registers, ["L"]);
});

test("add8 matches the ADD instruction flags for every byte pair", () => {
  const cpu = new CPU8085();
  for (let a = 0; a < 256; a++) {
    for (let b = 0; b < 256; b++) {
      cpu.reg.A = a;
      cpu.alu(0, b);
      const got = add8(a, b);
      assert.equal(got.result, cpu.reg.A, `${a}+${b}`);
      assert.deepEqual(got.flags, cpu.flags, `${a}+${b}`);
    }
  }
});

test("machine codes from the opcode chart decode to the same assembly", () => {
  const source = `ORG 0100H
NOP
LXI B,1234H
STAX B
INX B
INR B
DCR B
MVI B,0AH
RLC
DAD B
LDAX B
DCX B
INR C
DCR C
MVI C,0BH
RRC
RIM
LXI H,3000H
SHLD 4000H
INX H
INR H
DCR H
MVI H,0EH
DAA
DAD H
LHLD 4000H
DCX H
INR L
DCR L
MVI L,0FH
CMA
SIM
LXI SP,5000H
STA 6000H
INX SP
INR M
DCR M
MVI M,11H
STC
DAD SP
LDA 6000H
DCX SP
INR A
DCR A
MVI A,25H
CMC
MOV B,C
ADD B
ADC C
SUB D
SBB E
ANA H
XRA L
ORA M
CMP A
RNZ
POP B
JNZ 0100H
JMP 0100H
CNZ 0100H
PUSH B
ADI 01H
RST 1
RZ
RET
JZ 0100H
CZ 0100H
CALL 0100H
ACI 02H
RST 2
OUT 10H
CNC 0100H
PUSH D
SUI 03H
RST 3
IN 11H
CC 0100H
SBI 04H
RST 4
POP PSW
JPO 0100H
XTHL
CPO 0100H
PUSH PSW
ANI 0FH
RST 5
PCHL
JPE 0100H
XCHG
CPE 0100H
XRI 0FH
RST 6
JP 0100H
DI
CP 0100H
ORI 0FH
RST 7
SPHL
JM 0100H
EI
CM 0100H
CPI 25H
HLT`;
  const program = assemble(source);
  const rows = program.listing.filter((row) => row.bytes.length);
  const machine = ["ORG 100", ...rows.map((row) => row.bytes.map((byte) => hex(byte)).join(" "))].join("\n");
  const loaded = loadMachine(machine, 0);
  assert.equal(loaded.listing.length, rows.length);
  rows.forEach((row, index) => {
    const decoded = disassemble(program.memory, row.address);
    assert.equal(decoded.defined, true, row.text);
    assert.equal(decoded.size, row.bytes.length, row.text);
    assert.equal(loaded.listing[index].text, decoded.text, row.text);
    assert.equal(loaded.listing[index].address, row.address);
  });
  const cpu = new CPU8085();
  cpu.load(loaded);
  assert.equal(cpu.PC, 0x0100);
  assert.throws(() => loadMachine("08"), /undefined machine code 08/);
  assert.throws(() => loadMachine("3E"), /incomplete instruction 3E/);
  assert.throws(() => loadMachine("GG"), /invalid machine code GG/);
});

test("calculate8 subtraction matches SUB, and multiply and divide report the full result", () => {
  const cpu = new CPU8085();
  for (let a = 0; a < 256; a += 3) {
    for (let b = 0; b < 256; b += 5) {
      cpu.reg.A = a;
      cpu.alu(2, b);
      const got = calculate8("sub", a, b);
      assert.equal(got.result, cpu.reg.A);
      assert.deepEqual(got.flags, cpu.flags);
    }
  }
  assert.equal(calculate8("mul", 0xff, 0xff).full, 0xfe01);
  assert.equal(calculate8("mul", 0x10, 0x10).result, 0);
  assert.equal(calculate8("mul", 0x10, 0x10).flags.CY, true);
  assert.deepEqual(calculate8("div", 0x10, 3), {
    result: 5, remainder: 1, full: 5,
    flags: { S: false, Z: false, P: true, AC: false, CY: true },
  });
  assert.equal(calculate8("div", 1, 0).error, true);
});
