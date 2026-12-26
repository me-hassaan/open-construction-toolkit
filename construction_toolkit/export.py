"""Generate editable XLSX quotations with formula cells, optional openpyxl."""
from .core import totals, decimal

def export_xlsx(items, path, tax_pct=0, currency="SAR"):
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment
    from openpyxl.utils import get_column_letter
    tax=decimal(tax_pct,"tax rate")
    wb=Workbook(); ws=wb.active;ws.title="Quotation"
    ws.append(["Item","Description","Unit","Quantity","Unit rate ("+currency+")","Amount ("+currency+")"])
    for c in ws[1]:
        c.font=Font(bold=True,color="FFFFFF");c.fill=PatternFill("solid",fgColor="17365D")
    for r,item in enumerate(items,2):
        ws.append([item.item,item.description,item.unit,float(item.quantity),float(item.unit_rate),f"=ROUND(D{r}*E{r},2)"])
        # Treat untrusted CSV text as literal; prevent formula injection.
        for c in ws[r][:3]: c.data_type="s"
        for c in ws[r][4:]: c.number_format='#,##0.00'
    end=ws.max_row
    ws.append(["","","","","Subtotal",f"=SUM(F2:F{end})"])
    ws.append(["","","","Tax rate",float(tax/100),f"=ROUND(F{end+1}*E{end+2},2)"])
    ws[f"E{end+2}"].number_format="0.00%"
    ws.append(["","","","","Total",f"=F{end+1}+F{end+2}"])
    for r in range(end+1,end+4):
        ws[f"F{r}"].number_format='#,##0.00'
        ws[f"F{r}"].font=Font(bold=True)
    for i,w in enumerate([15,55,12,15,22,22],1):
        ws.column_dimensions[get_column_letter(i)].width=w
    ws.freeze_panes="D2";ws.auto_filter.ref=f"A1:F{end}"
    ws.print_title_rows="1:1";ws.sheet_properties.pageSetUpPr.fitToPage=True
    ws.page_setup.orientation="landscape";ws.page_setup.fitToWidth=1;ws.page_setup.fitToHeight=0
    wb.save(path)
