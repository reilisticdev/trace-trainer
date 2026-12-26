import type { Program, Vars } from './program.ts'
import type { Snippet } from '../src/engine/types.ts'

const num = (v: Vars, name: string) => v[name] as number
const str = (v: Vars, name: string) => v[name] as string

/** Lays out code with exam line numbers: `'3|  x := 1;'` is numbered, `'|begin'` is not. */
const code = (...rows: string[]): Snippet['code'] =>
  rows.map((row) => {
    const bar = row.indexOf('|')
    return { n: bar > 0 ? Number(row.slice(0, bar)) : null, text: row.slice(bar + 1) }
  })

/** Delphi's copy(s, start, count), or the wrong idea that the third number is where to stop. */
const copy = (s: string, start: number, count: number, belief?: string) =>
  s.slice(start - 1, belief === 'copy-end-position' ? count : start - 1 + count)

const div = (a: number, b: number, belief?: string) => (belief === 'div-mod-swapped' ? a % b : Math.floor(a / b))
const mod = (a: number, b: number, belief?: string) => (belief === 'div-mod-swapped' ? Math.floor(a / b) : a % b)

const runningTotal: Program = {
  id: 'running-total',
  title: 'Running total',
  code: code(
    '|var',
    '|  iNum, iCount, iTotal : Integer;',
    '|begin',
    '1|  iTotal := 10;',
    '2|  for iNum := 1 to 3 do',
    '|    begin',
    '3|      iCount := 2;',
    '4|      while iCount <= iNum do',
    '|        begin',
    '5|          iTotal := iTotal + iNum;',
    '6|          Inc(iCount);',
    '|        end;',
    '7|      redOutput.Lines.Add(IntToStr(iTotal));',
    '|    end;',
    '|end;',
  ),
  columns: [
    { id: 'iTotal', label: 'iTotal', kind: 'number' },
    { id: 'iNum', label: 'iNum', kind: 'number' },
    { id: 'iCount', label: 'iCount', kind: 'number' },
    { id: 'cond', label: 'iCount <= iNum ?', kind: 'boolean' },
    { id: 'out', label: 'Output', kind: 'number' },
  ],
  beliefs: ['for-stops-early', 'reset-each-pass', 'while-runs-first'],
  // passSum is what has been added so far in this pass of the for loop.
  vars: { iNum: 0, iCount: 0, iTotal: 0, passSum: 0 },
  lines: {
    1: { col: 'iTotal', sets: 'iTotal', value: () => 10, next: () => 2 },
    2: { col: 'iNum', sets: 'iNum', value: (v) => num(v, 'iNum') + 1, why: () => 'the loop runs from 1 to 3', next: () => 3 },
    3: {
      col: 'iCount',
      sets: 'iCount',
      value: () => 2,
      also: () => ({ passSum: 0 }),
      // Only a False condition on entry can show this belief. When it is True, going to line 5 looks like a skipped row.
      next: (v, belief) => (belief === 'while-runs-first' && num(v, 'iCount') > num(v, 'iNum') ? 5 : 4),
    },
    4: {
      col: 'cond',
      why: (v) => `${v.iCount} <= ${v.iNum}`,
      value: (v) => num(v, 'iCount') <= num(v, 'iNum'),
      // A believer may write False on entry and still run the body once. iCount is 2 only on entry.
      next: (v, belief) =>
        num(v, 'iCount') <= num(v, 'iNum') || (belief === 'while-runs-first' && num(v, 'iCount') === 2) ? 5 : 7,
    },
    5: {
      col: 'iTotal',
      sets: 'iTotal',
      value: (v, belief) => (belief === 'reset-each-pass' ? 10 + num(v, 'passSum') : num(v, 'iTotal')) + num(v, 'iNum'),
      why: (v) => `${v.iTotal} + ${v.iNum}`,
      also: (v) => ({ passSum: num(v, 'passSum') + num(v, 'iNum') }),
      next: () => 6,
      slips: { 'added-only': (v) => num(v, 'iNum') },
    },
    6: { col: 'iCount', sets: 'iCount', value: (v) => num(v, 'iCount') + 1, why: (v) => `${v.iCount} + 1`, next: () => 4 },
    7: { col: 'out', value: (v) => num(v, 'iTotal'), next: (v, belief) => (num(v, 'iNum') < (belief === 'for-stops-early' ? 2 : 3) ? 2 : 'end') },
  },
  finalFor: { next: 2, value: '4' },
  endWhy: 'the for loop has done its last value, 3',
}

const digitSum: Program = {
  id: 'digit-sum',
  title: 'Adding digits',
  code: code(
    '|var',
    '|  iNum, iSum : Integer;',
    '|begin',
    '1|  iNum := 472;',
    '2|  iSum := 0;',
    '3|  while iNum > 0 do',
    '|    begin',
    '4|      iSum := iSum + iNum MOD 10;',
    '5|      iNum := iNum DIV 10;',
    '|    end;',
    '6|  redOutput.Lines.Add(IntToStr(iSum));',
    '|end;',
  ),
  columns: [
    { id: 'iNum', label: 'iNum', kind: 'number' },
    { id: 'iSum', label: 'iSum', kind: 'number' },
    { id: 'cond', label: 'iNum > 0 ?', kind: 'boolean' },
    { id: 'out', label: 'Output', kind: 'number' },
  ],
  beliefs: ['div-mod-swapped'],
  vars: { iNum: 0, iSum: 0 },
  lines: {
    1: { col: 'iNum', sets: 'iNum', value: () => 472, next: () => 2 },
    2: { col: 'iSum', sets: 'iSum', value: () => 0, next: () => 3 },
    3: { col: 'cond', value: (v) => num(v, 'iNum') > 0, why: (v) => `${v.iNum} > 0`, next: (v) => (num(v, 'iNum') > 0 ? 4 : 6) },
    4: {
      col: 'iSum',
      sets: 'iSum',
      value: (v, belief) => num(v, 'iSum') + mod(num(v, 'iNum'), 10, belief),
      why: (v) => `${v.iSum} + ${num(v, 'iNum') % 10}, as ${v.iNum} MOD 10 is ${num(v, 'iNum') % 10}`,
      next: () => 5,
      slips: { 'added-only': (v) => num(v, 'iNum') % 10 },
    },
    5: { col: 'iNum', sets: 'iNum', value: (v, belief) => div(num(v, 'iNum'), 10, belief), why: (v) => `${v.iNum} DIV 10, dropping the remainder`, next: () => 3 },
    6: { col: 'out', value: (v) => num(v, 'iSum'), next: () => 'end' },
  },
}

const spareSweets: Program = {
  id: 'spare-sweets',
  title: 'Spare sweets',
  code: code(
    '|var',
    '|  iBag, iSweets, iSpare : Integer;',
    '|begin',
    '1|  iSpare := 0;',
    '2|  for iBag := 1 to 3 do',
    '|    begin',
    '3|      iSweets := iBag * 14;',
    '4|      iSpare := iSpare + iSweets MOD 5;',
    '5|      redOutput.Lines.Add(IntToStr(iSpare));',
    '|    end;',
    '|end;',
  ),
  columns: [
    { id: 'iSpare', label: 'iSpare', kind: 'number' },
    { id: 'iBag', label: 'iBag', kind: 'number' },
    { id: 'iSweets', label: 'iSweets', kind: 'number' },
    { id: 'out', label: 'Output', kind: 'number' },
  ],
  beliefs: ['for-stops-early', 'div-mod-swapped'],
  vars: { iSpare: 0, iBag: 0, iSweets: 0 },
  lines: {
    1: { col: 'iSpare', sets: 'iSpare', value: () => 0, next: () => 2 },
    2: { col: 'iBag', sets: 'iBag', value: (v) => num(v, 'iBag') + 1, why: () => 'the loop runs from 1 to 3', next: () => 3 },
    3: { col: 'iSweets', sets: 'iSweets', value: (v) => num(v, 'iBag') * 14, why: (v) => `${v.iBag} * 14`, next: () => 4 },
    4: {
      col: 'iSpare',
      sets: 'iSpare',
      value: (v, belief) => num(v, 'iSpare') + mod(num(v, 'iSweets'), 5, belief),
      why: (v) => `${v.iSpare} + ${num(v, 'iSweets') % 5}, as ${v.iSweets} MOD 5 is ${num(v, 'iSweets') % 5}`,
      next: () => 5,
      slips: { 'added-only': (v) => num(v, 'iSweets') % 5 },
    },
    5: { col: 'out', value: (v) => num(v, 'iSpare'), next: (v, belief) => (num(v, 'iBag') < (belief === 'for-stops-early' ? 2 : 3) ? 2 : 'end') },
  },
  finalFor: { next: 2, value: '4' },
  endWhy: 'the for loop has done its last value, 3',
}

const wordParts: Program = {
  id: 'word-parts',
  title: 'Parts of a word',
  code: code(
    '|var',
    '|  sWord, sA, sB : String;',
    '|  iLen : Integer;',
    '|begin',
    "1|  sWord := 'PRETORIA';",
    '2|  sA := copy(sWord, 3, 4);',
    '3|  sB := copy(sWord, 4, 4);',
    '4|  sA := sA + sB[1];',
    '5|  iLen := Length(sA);',
    '6|  redOutput.Lines.Add(sA);',
    '|end;',
  ),
  columns: [
    { id: 'sWord', label: 'sWord', kind: 'text' },
    { id: 'sA', label: 'sA', kind: 'text' },
    { id: 'sB', label: 'sB', kind: 'text' },
    { id: 'iLen', label: 'iLen', kind: 'number' },
    { id: 'out', label: 'Output', kind: 'text' },
  ],
  beliefs: ['copy-end-position'],
  vars: { sWord: '', sA: '', sB: '', iLen: 0 },
  lines: {
    1: { col: 'sWord', sets: 'sWord', value: () => 'PRETORIA', next: () => 2 },
    2: {
      col: 'sA',
      sets: 'sA',
      value: (v, belief) => copy(str(v, 'sWord'), 3, 4, belief),
      why: () => '4 characters, beginning at position 3',
      next: () => 3,
      slips: { 'counted-from-0': (v) => copy(str(v, 'sWord'), 4, 4) },
    },
    3: {
      col: 'sB',
      sets: 'sB',
      value: (v, belief) => copy(str(v, 'sWord'), 4, 4, belief),
      why: () => '4 characters, beginning at position 4',
      next: () => 4,
      slips: { 'counted-from-0': (v) => copy(str(v, 'sWord'), 5, 4) },
    },
    4: {
      col: 'sA',
      sets: 'sA',
      value: (v) => str(v, 'sA') + str(v, 'sB')[0],
      why: (v) => `${v.sA} joined to ${str(v, 'sB')[0]}, the first character of ${v.sB}`,
      next: () => 5,
      slips: { 'counted-from-0': (v) => str(v, 'sA') + str(v, 'sB')[1] },
    },
    5: { col: 'iLen', sets: 'iLen', value: (v) => str(v, 'sA').length, why: (v) => `the number of characters in ${v.sA}`, next: () => 6 },
    6: { col: 'out', value: (v) => str(v, 'sA'), next: () => 'end' },
  },
}

const letterPairs: Program = {
  id: 'letter-pairs',
  title: 'Letter pairs',
  code: code(
    '|var',
    '|  sWord, sLine : String;',
    '|  iPos : Integer;',
    '|begin',
    "1|  sWord := 'CODING';",
    '2|  redOutput.Lines.Add(copy(sWord, 3, 4));',
    "3|  sLine := '-';",
    '4|  for iPos := 1 to 3 do',
    '|    begin',
    '5|      sLine := sLine + copy(sWord, iPos, 2);',
    '6|      redOutput.Lines.Add(sLine);',
    '|    end;',
    '|end;',
  ),
  columns: [
    { id: 'sWord', label: 'sWord', kind: 'text' },
    { id: 'sLine', label: 'sLine', kind: 'text' },
    { id: 'iPos', label: 'iPos', kind: 'number' },
    { id: 'out', label: 'Output', kind: 'text' },
  ],
  beliefs: ['for-stops-early', 'reset-each-pass', 'copy-end-position'],
  vars: { sWord: '', sLine: '', iPos: 0 },
  lines: {
    1: { col: 'sWord', sets: 'sWord', value: () => 'CODING', next: () => 2 },
    2: {
      col: 'out',
      value: (v, belief) => copy(str(v, 'sWord'), 3, 4, belief),
      why: () => '4 characters, beginning at position 3',
      next: () => 3,
      slips: { 'counted-from-0': (v) => copy(str(v, 'sWord'), 4, 4) },
    },
    3: { col: 'sLine', sets: 'sLine', value: () => '-', next: () => 4 },
    4: { col: 'iPos', sets: 'iPos', value: (v) => num(v, 'iPos') + 1, why: () => 'the loop runs from 1 to 3', next: () => 5 },
    5: {
      col: 'sLine',
      sets: 'sLine',
      value: (v, belief) =>
        (belief === 'reset-each-pass' ? '-' : str(v, 'sLine')) + copy(str(v, 'sWord'), num(v, 'iPos'), 2, belief),
      why: (v) => `${v.sLine} joined to ${copy(str(v, 'sWord'), num(v, 'iPos'), 2)}, 2 characters beginning at position ${v.iPos}`,
      next: () => 6,
      slips: {
        'added-only': (v) => copy(str(v, 'sWord'), num(v, 'iPos'), 2),
        'counted-from-0': (v) => str(v, 'sLine') + copy(str(v, 'sWord'), num(v, 'iPos') + 1, 2),
      },
    },
    6: { col: 'out', value: (v) => str(v, 'sLine'), next: (v, belief) => (num(v, 'iPos') < (belief === 'for-stops-early' ? 2 : 3) ? 4 : 'end') },
  },
  finalFor: { next: 4, value: '4' },
  endWhy: 'the for loop has done its last value, 3',
}

const halving: Program = {
  id: 'halving',
  title: 'Dividing down',
  code: code(
    '|var',
    '|  iValue, iSteps : Integer;',
    '|begin',
    '1|  iValue := 20;',
    '2|  iSteps := 0;',
    '3|  while iValue > 3 do',
    '|    begin',
    '4|      iValue := iValue DIV 3;',
    '5|      Inc(iSteps);',
    '|    end;',
    '6|  redOutput.Lines.Add(IntToStr(iSteps));',
    '7|  while iValue > 9 do',
    '8|    iValue := iValue DIV 3;',
    '9|  redOutput.Lines.Add(IntToStr(iValue));',
    '|end;',
  ),
  columns: [
    { id: 'iValue', label: 'iValue', kind: 'number' },
    { id: 'iSteps', label: 'iSteps', kind: 'number' },
    { id: 'over3', label: 'iValue > 3 ?', kind: 'boolean' },
    { id: 'over9', label: 'iValue > 9 ?', kind: 'boolean' },
    { id: 'out', label: 'Output', kind: 'number' },
  ],
  beliefs: ['while-runs-first', 'div-mod-swapped'],
  // tried is 1 once the second loop's body has run.
  vars: { iValue: 0, iSteps: 0, tried: 0 },
  lines: {
    1: { col: 'iValue', sets: 'iValue', value: () => 20, next: () => 2 },
    2: { col: 'iSteps', sets: 'iSteps', value: () => 0, next: () => 3 },
    3: { col: 'over3', value: (v) => num(v, 'iValue') > 3, why: (v) => `${v.iValue} > 3`, next: (v) => (num(v, 'iValue') > 3 ? 4 : 6) },
    4: { col: 'iValue', sets: 'iValue', value: (v, belief) => div(num(v, 'iValue'), 3, belief), why: (v) => `${v.iValue} DIV 3, dropping the remainder`, next: () => 5 },
    5: { col: 'iSteps', sets: 'iSteps', value: (v) => num(v, 'iSteps') + 1, why: (v) => `${v.iSteps} + 1`, next: () => 3 },
    6: {
      col: 'out',
      value: (v) => num(v, 'iSteps'),
      next: (v, belief) => (belief === 'while-runs-first' && num(v, 'iValue') <= 9 ? 8 : 7),
    },
    7: {
      col: 'over9',
      value: (v) => num(v, 'iValue') > 9,
      why: (v) => `${v.iValue} > 9`,
      next: (v, belief) => (num(v, 'iValue') > 9 || (belief === 'while-runs-first' && num(v, 'tried') === 0) ? 8 : 9),
    },
    8: { col: 'iValue', sets: 'iValue', value: (v, belief) => div(num(v, 'iValue'), 3, belief), also: () => ({ tried: 1 }), next: () => 7 },
    9: { col: 'out', value: (v) => num(v, 'iValue'), next: () => 'end' },
  },
}

export const programs = [runningTotal, digitSum, spareSweets, wordParts, letterPairs, halving]
