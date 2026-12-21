program digit_sum;
{$mode delphi}
uses SysUtils;
var
  iNum, iSum : Integer;
begin
  iNum := 472; write('1 ', iNum, ';');
  iSum := 0; write('2 ', iSum, ';');
  write('3 ', BoolToStr(iNum > 0, True), ';');
  while iNum > 0 do
    begin
      iSum := iSum + iNum MOD 10; write('4 ', iSum, ';');
      iNum := iNum DIV 10; write('5 ', iNum, ';');
      write('3 ', BoolToStr(iNum > 0, True), ';');
    end;
  write('6 ', iSum, ';');
  writeln('end');
end.
