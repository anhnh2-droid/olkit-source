import { buildXlsx, columnName, crc32 } from './xlsx';

describe('xlsx', () => {
  it('crc32 khớp giá trị chuẩn của chuỗi "123456789"', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  });

  it('tên cột Excel', () => {
    expect([0, 25, 26, 27, 701].map(columnName)).toEqual(['A', 'Z', 'AA', 'AB', 'ZZ']);
  });

  it('gói zip có chữ ký đầu/cuối và đủ 6 phần của workbook', () => {
    const bytes = buildXlsx({
      name: 'Báo cáo bài tập',
      rows: [{ cells: ['STT', 'Tên'], bold: true }, { cells: [1, 'A & B'] }],
    });
    const view = new DataView(bytes.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    const end = bytes.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50);
    expect(view.getUint16(end + 10, true)).toBe(6);
    const text = new TextDecoder().decode(bytes);
    expect(text).toContain('xl/worksheets/sheet1.xml');
    expect(text).toContain('A &amp; B'); // ký tự đặc biệt được thoát
    expect(text).toContain('<v>1</v>'); // số ghi đúng kiểu số
  });
});
