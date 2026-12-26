# Compiler checks

Each `.pas` file prints "line value;" after every numbered line. The `.out` file is the real output,
copied from [OnlineGDB](https://www.onlinegdb.com/online_pascal_compiler), Free Pascal 3.2.2, `{$mode delphi}`
(all six run on 22 Dec 2026, as procedures of one program). `tests/pascal.test.ts` compares it with the app's steps.

`study_kit.pas` is separate: it prints "form item answer;" for every item in the [study kit](../../docs/study-kit.md),
ran on the same compiler on 26 Dec 2026 after item B5 changed, and is checked by `tests/study-kit.test.ts`.

This is not Embarcadero Delphi. Differences that matter here:

- `redOutput.Lines.Add(s)` is a VCL control, so the check uses `write` instead.
- Outside Delphi mode, Free Pascal's `Integer` is 16-bit. Always keep `{$mode delphi}`.
- A `for` variable is undefined after the loop in both. Never check its value there.
