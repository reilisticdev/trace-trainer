program StudyKit;
{$mode delphi}
{ Every item in docs/study-kit.md, printed as "form item answer;". }
uses SysUtils;
var
  iMarks, iStock, iSum, iTotal, iA, iB, i: Integer;
  sWord: string;
begin
  { Form A }
  iMarks := 50;
  while iMarks < 50 do iMarks := iMarks + 10;
  write('A1 ', iMarks, ';');
  iSum := 0;
  for i := 2 to 4 do iSum := iSum + i;
  write('A2 ', iSum, ';');
  iTotal := 4;
  for i := 1 to 3 do iTotal := iTotal + 2;
  write('A3 ', iTotal, ';');
  iA := 23 DIV 7;
  iB := 23 MOD 7;
  write('A4 ', iA, ' ', iB, ';');
  sWord := 'PLANET';
  write('A5 ', copy(sWord, 2, 3), ';');
  { Form B }
  iStock := 8;
  while iStock > 8 do iStock := iStock - 3;
  write('B1 ', iStock, ';');
  iSum := 0;
  for i := 3 to 5 do iSum := iSum + i;
  write('B2 ', iSum, ';');
  iTotal := 5;
  for i := 1 to 4 do iTotal := iTotal + 3;
  write('B3 ', iTotal, ';');
  iA := 38 DIV 6;
  iB := 38 MOD 6;
  write('B4 ', iA, ' ', iB, ';');
  sWord := 'GARDENS';
  write('B5 ', copy(sWord, 3, 4), ';');
end.
