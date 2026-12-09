import type { CellValue } from 'exceljs';

interface ExportColumn { header: string; width: number }
/** Real Open XML workbooks, loaded only when an administrator exports data. */
export async function downloadAdminWorkbook(options: {
  title: string; sheetName: string; filename: string; columns: ExportColumn[]; rows: CellValue[][];
}) {
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SmashPro';
  workbook.created = new Date();
  const sheet = workbook.addWorksheet(options.sheetName);
  sheet.columns = options.columns.map(column => ({ width: column.width }));
  sheet.addRow(options.columns.map(column => column.header));
  sheet.getRow(1).height = 30;
  sheet.getRow(1).eachCell(cell => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF006B2C' } };
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.alignment = { vertical: 'middle', wrapText: true };
  });
  options.rows.forEach((values, index) => {
    // Strings remain text cells: phone numbers keep leading zeros and input is never a formula.
    const row = sheet.addRow(values);
    row.height = 44;
    row.eachCell({ includeEmpty: true }, cell => {
      cell.font = { name: 'Calibri', size: 11, color: { argb: 'FF203B30' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: index % 2 ? 'FFFFFFFF' : 'FFF3F6F1' } };
      cell.alignment = { vertical: 'middle', wrapText: true };
      cell.border = { bottom: { style: 'hair', color: { argb: 'FFDBE5DD' } } };
    });
  });
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: Math.max(1, sheet.rowCount), column: options.columns.length } };
  sheet.views = [{ state: 'frozen', xSplit: 1, ySplit: 1, showGridLines: false }];
  sheet.pageSetup = { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '1:1' };
  const summary = workbook.addWorksheet('Tổng hợp');
  summary.columns = [{ width: 26 }, { width: 70 }];
  summary.addRows([['SMASHPRO', options.title], ['Thời gian xuất', workbook.created.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })], ['Số dòng dữ liệu', options.rows.length]]);
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([new Uint8Array(buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = options.filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
