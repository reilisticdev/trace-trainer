# Trace trainer

Practise Delphi trace tables for South African matric IT, and find out *why* a trace went wrong.

Work in progress. So far: six snippets and five beliefs.

```powershell
pnpm install
pnpm dev
```

`pnpm test` checks the engine, that each belief can be told apart, and that every step matches
compiled Pascal. `tests/e2e/phone-flow.js` plays every snippet on a phone-sized screen. It works offline after one load.
See [docs/evaluation.md](docs/evaluation.md): no human has tested it yet.

Built with AI assistance (Claude Code). Not affiliated with the DBE.
