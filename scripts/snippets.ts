import type { Program } from './program.ts'

interface RunningTotal {
  line: number
  iNum: number
  iCount: number
  iTotal: number
  /** What the total would be if it restarted on each pass of the for loop. */
  passSum: number
}

export const runningTotal: Program<RunningTotal> = {
  id: 'running-total',
  title: 'Running total',
  code: [
    { n: null, text: 'var' },
    { n: null, text: '  iNum, iCount, iTotal : Integer;' },
    { n: null, text: 'begin' },
    { n: 1, text: '  iTotal := 0;' },
    { n: 2, text: '  for iNum := 1 to 3 do' },
    { n: null, text: '    begin' },
    { n: 3, text: '      iCount := 2;' },
    { n: 4, text: '      while iCount <= iNum do' },
    { n: null, text: '        begin' },
    { n: 5, text: '          iTotal := iTotal + iCount;' },
    { n: 6, text: '          Inc(iCount);' },
    { n: null, text: '        end;' },
    { n: 7, text: '      redOutput.Lines.Add(IntToStr(iTotal));' },
    { n: null, text: '    end;' },
    { n: null, text: 'end;' },
  ],
  columns: [
    { id: 'iTotal', label: 'iTotal', kind: 'number' },
    { id: 'iNum', label: 'iNum', kind: 'number' },
    { id: 'iCount', label: 'iCount', kind: 'number' },
    { id: 'cond', label: 'iCount <= iNum ?', kind: 'boolean' },
    { id: 'out', label: 'Output', kind: 'number' },
  ],
  lineColumn: { 1: 'iTotal', 2: 'iNum', 3: 'iCount', 4: 'cond', 5: 'iTotal', 6: 'iCount', 7: 'out' },
  beliefs: ['for-stops-early', 'reset-each-pass', 'while-runs-first'],
  init: { line: 0, iNum: 0, iCount: 0, iTotal: 0, passSum: 0 },
  exec(s, belief) {
    const last = belief === 'for-stops-early' ? 2 : 3
    const next: number | 'end' =
      s.line === 3 ? (belief === 'while-runs-first' ? 5 : 4)
      : s.line === 4 ? (s.iCount <= s.iNum ? 5 : 7)
      : s.line === 6 ? 4
      : s.line === 7 ? (s.iNum < last ? 2 : 'end')
      : s.line + 1
    if (next === 'end') return { entry: { next }, state: s }

    const state = { ...s, line: next }
    let value: string
    if (next === 1) value = String((state.iTotal = 0))
    else if (next === 2) value = String((state.iNum = s.iNum + 1))
    else if (next === 3) {
      state.passSum = 0
      value = String((state.iCount = 2))
    } else if (next === 4) value = s.iCount <= s.iNum ? 'True' : 'False'
    else if (next === 5) {
      state.passSum = s.passSum + s.iCount
      state.iTotal = s.iTotal + s.iCount
      value = String(belief === 'reset-each-pass' ? state.passSum : state.iTotal)
    } else if (next === 6) value = String((state.iCount = s.iCount + 1))
    else value = String(s.iTotal)
    return { entry: { next, value }, state }
  },
  // The 2026 memo also writes the for loop's final value. Delphi leaves it undefined, so it is optional.
  alsoAccept: (s) => (s.line === 7 && s.iNum === 3 ? [{ next: 2, value: '4' }] : undefined),
}

export const programs = [runningTotal]
