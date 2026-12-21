program running_total;
{$mode delphi}
uses SysUtils;
var
  iNum, iCount, iTotal : Integer;
begin
  iTotal := 10; write('1 ', iTotal, ';');
  for iNum := 1 to 3 do
    begin
      write('2 ', iNum, ';');
      iCount := 2; write('3 ', iCount, ';');
      write('4 ', BoolToStr(iCount <= iNum, True), ';');
      while iCount <= iNum do
        begin
          iTotal := iTotal + iNum; write('5 ', iTotal, ';');
          Inc(iCount); write('6 ', iCount, ';');
          write('4 ', BoolToStr(iCount <= iNum, True), ';');
        end;
      write('7 ', IntToStr(iTotal), ';');
    end;
  writeln('end');
end.
