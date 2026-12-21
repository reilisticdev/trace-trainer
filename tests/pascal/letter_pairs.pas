program letter_pairs;
{$mode delphi}
var
  sWord, sLine : String;
  iPos : Integer;
begin
  sWord := 'CODE'; write('1 ', sWord, ';');
  sLine := '-'; write('2 ', sLine, ';');
  for iPos := 1 to 3 do
    begin
      write('3 ', iPos, ';');
      sLine := sLine + copy(sWord, iPos, 2); write('4 ', sLine, ';');
      write('5 ', sLine, ';');
    end;
  writeln('end');
end.
