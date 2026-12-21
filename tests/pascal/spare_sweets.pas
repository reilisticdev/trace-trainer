program spare_sweets;
{$mode delphi}
uses SysUtils;
var
  iBag, iSweets, iSpare : Integer;
begin
  iSpare := 0; write('1 ', iSpare, ';');
  for iBag := 1 to 3 do
    begin
      write('2 ', iBag, ';');
      iSweets := iBag * 14; write('3 ', iSweets, ';');
      iSpare := iSpare + iSweets MOD 5; write('4 ', iSpare, ';');
      write('5 ', IntToStr(iSpare), ';');
    end;
  writeln('end');
end.
