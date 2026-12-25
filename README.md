# IT 8085

An Intel 8085 lab that runs in the browser: write a program, run it one instruction at a time, and watch the registers, flags, memory and stack. It works on a phone, and offline after the first visit. It opens in Arabic, and the button at the top switches it to English.

![The lab: editor, data path and registers](docs/screenshot.png)

**Open it:** https://warithh.github.io/warith-8085/

## What is in it

- **Lab** (`index.html`): assembler and machine-code editor, single step, run, run to `HLT`, data path, registers, memory, stack, T-states, input ports, and the TRAP and RST 7.5, 6.5 and 5.5 interrupts. **Share** copies a link that holds the program itself; nothing is sent to a server.
- **Lessons** (`learn.html`): twelve lessons, from `MVI` to delay loops. Each has an example and an exercise that is checked with several inputs. The answer to a wrong program says which cell or register is wrong and what it should hold.
- **KIT** (`nvis.html`): the 5585A trainer.
- **Calculator** (`calculator.html`): one-byte arithmetic with the flags the processor would set.

To install it, use **Install app** in Chrome on Android, or **Share → Add to Home Screen** in Safari on iPhone.

## Accuracy

The processor follows the *Intel 8080/8085 Assembly Language Programming Manual*. `tests/reference.test.js` compares it with a second model that adds bit by bit, for every pair of operands and both carries. One point that simulators often get wrong: in a subtraction `AC` is the carry out of bit 3 of the complement addition, so 3EH − 3EH gives `AC` = 1.

The assembler accepts `ORG`, `EQU`, `DB`, `DW`, `DS`, `END`, `$`, and numbers in hexadecimal, decimal, octal and binary. The ten undocumented opcodes are rejected.

## Development

There is no build step and nothing to install. Open `index.html`, or serve the folder. `npm test` runs the tests with Node 20 or later.

`theme.css` holds the colours, type and header that the four pages share. The fonts are Alexandria and JetBrains Mono, both under the SIL Open Font License (`assets/fonts/`).

Designed and built by [Warith Al-Awadi](https://warithh.github.io/lof9x/).
