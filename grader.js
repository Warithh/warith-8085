// Runs a student's program on each case of an exercise and reports the first thing that is wrong.
(function (root, factory) {
  const api = factory(typeof module !== "undefined" && module.exports ? require("./core.js") : root.I8085);
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Grader = api;
})(globalThis, function (I8085) {
  "use strict";
  const STEP_LIMIT = 200000;
  const NAMES = ["A", "B", "C", "D", "E", "H", "L"];
  const JUNK = [0xa7, 0x5c, 0x39, 0xe1, 0x4b, 0x92, 0x6d];

  const cells = (block) => Object.entries(block || {}).flatMap(([start, values]) =>
    values.map((value, index) => [parseInt(start, 16) + index, value]));

  // registers: "zero" as after a reset, or "junk" as after power is applied.
  function prepare(program, given, want, registers) {
    const cpu = new I8085.CPU8085();
    cpu.load(program);
    if (registers === "junk") NAMES.forEach((name, index) => { cpu.reg[name] = JUNK[index]; });
    for (const [address] of cells(want)) cpu.memory[address] = 0xee;
    for (const [address, value] of cells(given)) cpu.memory[address] = value;
    return cpu;
  }
  function execute(cpu, onStep) {
    const used = new Set();
    let steps = 0;
    while (!cpu.halted) {
      if (steps++ >= STEP_LIMIT) return { stop: "limit", used };
      let done;
      try { done = cpu.step(); } catch (error) { return { stop: "fault", message: error.message, used }; }
      used.add(done.name.split(" ")[0]);
      if (onStep) onStep(done, cpu);
    }
    return { stop: null, used };
  }
  function compare(cpu, item) {
    for (const [name, value] of Object.entries(item.reg || {})) {
      if (cpu.reg[name] !== value) return { where: name, want: value, got: cpu.reg[name] };
    }
    for (const [address, value] of cells(item.want)) {
      if (cpu.memory[address] !== value) return { where: `${I8085.hex(address, 4)}H`, want: value, got: cpu.memory[address] };
    }
    return null;
  }
  function check(source, exercise) {
    let program;
    try { program = I8085.assemble(source); } catch (error) { return { ok: false, kind: "assemble", line: error.line, message: error.message }; }
    if (!program.listing.some((row) => row.bytes.length)) return { ok: false, kind: "empty" };
    const total = exercise.cases.length;
    for (let index = 0; index < total; index++) {
      const item = exercise.cases[index];
      const clash = [...cells(item.given), ...cells(item.want)].find(([address]) => program.occupied[address]);
      if (clash) return { ok: false, kind: "overlap", where: `${I8085.hex(clash[0], 4)}H` };
      const cpu = prepare(program, item.given, item.want, index ? "junk" : "zero");
      const result = execute(cpu);
      const base = { ok: false, passed: index, total, given: item.given };
      const wrong = result.stop ? null : compare(cpu, item);
      if (result.stop || wrong) {
        if (index) {
          const clean = prepare(program, item.given, item.want, "zero");
          if (!execute(clean).stop && !compare(clean, item)) return { ...base, kind: "startup" };
        }
        return result.stop ? { ...base, kind: result.stop, message: result.message } : { ...base, kind: "value", ...wrong };
      }
      const missing = (exercise.uses || []).find((choices) => !choices.some((name) => result.used.has(name)));
      if (missing) return { ...base, kind: "uses", names: missing };
      if (exercise.states && (cpu.tStates < exercise.states[0] || cpu.tStates > exercise.states[1])) {
        return { ...base, kind: "states", got: cpu.tStates, want: exercise.states };
      }
    }
    return { ok: true, passed: total, total };
  }
  // One row for each instruction, for the table under the editor.
  function trace(source, given, limit) {
    const program = I8085.assemble(source);
    const cpu = prepare(program, given, null, "zero");
    const rows = [];
    let before = { ...cpu.reg, SP: cpu.SP }, flags = { ...cpu.flags };
    const result = execute(cpu, (done) => {
      if (rows.length < limit) {
        const now = { ...cpu.reg, SP: cpu.SP };
        rows.push({
          address: done.pc,
          text: I8085.disassemble(cpu.memory, done.pc).text,
          changes: Object.keys(now).filter((name) => now[name] !== before[name]).map((name) => [name, I8085.hex(now[name], name === "SP" ? 4 : 2)]),
          flags: Object.keys(flags).filter((name) => flags[name] !== cpu.flags[name]).map((name) => [name, cpu.flags[name] ? 1 : 0]),
          stored: done.flow.to === "memory" && done.flow.address != null
            ? [`${I8085.hex(done.flow.address, 4)}H`, I8085.hex(done.flow.value, done.flow.width === 2 ? 4 : 2)] : null,
          states: done.states,
        });
        before = now; flags = { ...cpu.flags };
      }
    });
    return { rows, cpu, stop: result.stop, message: result.message, program };
  }
  return { check, trace, cells };
});
