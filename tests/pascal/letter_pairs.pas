program letter_pairs;
{$mode delphi}
var
  sWord, sLine : String;
  iPos : Integer;
begin
  sWord := 'CODING'; write('1 ', sWord, ';');
  write('2 ', copy(sWord, 3, 4), ';');
  sLine := '-'; write('3 ', sLine, ';');
  for iPos := 1 to 3 do
    begin
      write('4 ', iPos, ';');
      sLine := sLine + copy(sWord, iPos, 2); write('5 ', sLine, ';');
      write('6 ', sLine, ';');
    end;
  writeln('end');
end.
