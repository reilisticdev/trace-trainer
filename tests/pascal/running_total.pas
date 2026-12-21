program running_total;
{$mode delphi}
uses SysUtils;
var
  iNum, iCount, iTotal : Integer;
begin
  iTotal := 0; writeln('1 ', iTotal);
  for iNum := 1 to 3 do
    begin
      writeln('2 ', iNum);
      iCount := 2; writeln('3 ', iCount);
      writeln('4 ', BoolToStr(iCount <= iNum, True));
      while iCount <= iNum do
        begin
          iTotal := iTotal + iCount; writeln('5 ', iTotal);
          Inc(iCount); writeln('6 ', iCount);
          writeln('4 ', BoolToStr(iCount <= iNum, True));
        end;
      writeln('7 ', IntToStr(iTotal));
    end;
  writeln('end');
end.
