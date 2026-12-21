program halving;
{$mode delphi}
uses SysUtils;
var
  iValue, iSteps : Integer;
begin
  iValue := 20; write('1 ', iValue, ';');
  iSteps := 0; write('2 ', iSteps, ';');
  write('3 ', BoolToStr(iValue > 3, True), ';');
  while iValue > 3 do
    begin
      iValue := iValue DIV 2; write('4 ', iValue, ';');
      Inc(iSteps); write('5 ', iSteps, ';');
      write('3 ', BoolToStr(iValue > 3, True), ';');
    end;
  write('6 ', IntToStr(iSteps), ';');
  write('7 ', BoolToStr(iValue > 9, True), ';');
  while iValue > 9 do
    begin
      iValue := iValue DIV 3; write('8 ', iValue, ';');
    end;
  write('9 ', IntToStr(iValue), ';');
  writeln('end');
end.
