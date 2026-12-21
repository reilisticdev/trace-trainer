program word_parts;
{$mode delphi}
var
  sWord, sA, sB : String;
  iLen : Integer;
begin
  sWord := 'PRETORIA'; write('1 ', sWord, ';');
  sA := copy(sWord, 3, 4); write('2 ', sA, ';');
  sB := copy(sWord, 4, 4); write('3 ', sB, ';');
  sA := sA + sB[1]; write('4 ', sA, ';');
  iLen := Length(sA); write('5 ', iLen, ';');
  write('6 ', sA, ';');
  writeln('end');
end.
