import { describe, expect, it } from 'vitest';
import {
  FILE_KIND_META,
  detectFileKind,
  fileExtension,
  filesFromClipboard,
  formatFileSize,
  isEditableTarget,
  matchesAccept,
  pasteShortcutLabel,
  toUploadFile,
  validateFiles,
} from './file-kind';

const file = (name: string, size = 1000, type = '') =>
  new File([new Uint8Array(size)], name, { type });

describe('file-kind', () => {
  it('phần mở rộng: chữ thường, bỏ dấu chấm, tệp ẩn không tính là đuôi', () => {
    expect(fileExtension('Bai-Lam.PDF')).toBe('pdf');
    expect(fileExtension('archive.tar.gz')).toBe('gz');
    expect(fileExtension('README')).toBe('');
    expect(fileExtension('.gitignore')).toBe('');
  });

  it('nhận đủ mười loại theo đuôi', () => {
    const cases: [string, string][] = [
      ['anh.JPG', 'image'],
      ['de.pdf', 'pdf'],
      ['giao-an.docx', 'word'],
      ['diem.xlsx', 'excel'],
      ['bang.csv', 'excel'],
      ['bai-giang.pptx', 'powerpoint'],
      ['clip.mp4', 'video'],
      ['nghe.mp3', 'audio'],
      ['nop.zip', 'archive'],
      ['bai.py', 'code'],
      ['ghi-chu.txt', 'text'],
      ['la.xyz', 'other'],
    ];
    for (const [name, kind] of cases) expect(detectFileKind(name), name).toBe(kind);
  });

  /** Máy thiếu Office báo MIME `.docx` là rỗng — đuôi phải thắng. */
  it('đuôi thắng MIME; không đuôi thì lùi về MIME', () => {
    expect(detectFileKind('giao-an.docx', '')).toBe('word');
    expect(detectFileKind('bang.csv', 'application/vnd.ms-excel')).toBe('excel');
    expect(detectFileKind('anh-chup', 'image/png')).toBe('image');
    expect(detectFileKind('khong-ro', '')).toBe('other');
  });

  it('mọi loại đều có nhãn, icon, màu', () => {
    for (const meta of Object.values(FILE_KIND_META)) {
      expect(meta.label).toBeTruthy();
      expect(meta.icon.startsWith('lucide:')).toBe(true);
      expect(meta.color).toBeTruthy();
    }
  });

  /** `dark` là ô ĐẶC đen giữa các ô nền nhạt — nặng hơn hẳn, đã đổi. */
  it('không loại nào dùng màu dark (ô đặc)', () => {
    expect(Object.values(FILE_KIND_META).filter((m) => m.color === 'dark')).toEqual([]);
  });

  it('dung lượng: dấu phẩy thập phân, số tròn bỏ phần lẻ', () => {
    expect(formatFileSize(850)).toBe('850 B');
    expect(formatFileSize(1024)).toBe('1 KB');
    expect(formatFileSize(12_700)).toBe('12,4 KB');
    expect(formatFileSize(3 * 1024 * 1024)).toBe('3 MB');
    expect(formatFileSize(3.25 * 1024 * 1024)).toBe('3,3 MB');
    expect(formatFileSize(-1)).toBe('—');
  });

  it('accept hiểu đuôi, MIME đầy đủ và MIME đại diện', () => {
    expect(matchesAccept(file('a.PDF'), '.pdf')).toBe(true);
    expect(matchesAccept(file('a.png', 1, 'image/png'), 'image/*')).toBe(true);
    expect(matchesAccept(file('a.pdf', 1, 'application/pdf'), 'application/pdf')).toBe(true);
    expect(matchesAccept(file('a.exe'), '.pdf, .docx')).toBe(false);
    expect(matchesAccept(file('a.exe'), '*')).toBe(true);
    expect(matchesAccept(file('a.exe'), '')).toBe(true);
  });

  it('kiểm: sai định dạng, quá dung lượng, quá số lượng — mỗi tệp một lý do', () => {
    const r = validateFiles(
      [file('a.pdf', 100), file('b.exe', 100), file('c.pdf', 5000), file('d.pdf', 100)],
      {
        accept: '.pdf',
        maxSize: 1000,
        maxFiles: 2,
        existingCount: 1,
      },
    );
    expect(r.accepted.map((f) => f.name)).toEqual(['a.pdf']);
    expect(r.rejected.map((x) => [x.file.name, x.reason])).toEqual([
      ['b.exe', 'type'],
      ['c.pdf', 'size'],
      ['d.pdf', 'count'],
    ]);
    expect(r.rejected[1].message).toContain('vượt quá');
  });

  /** Tệp sai định dạng không được chiếm chỗ trong hạn mức số lượng. */
  it('tệp bị loại vì định dạng không làm tệp hợp lệ sau nó bị loại oan', () => {
    const r = validateFiles([file('x.exe'), file('a.pdf'), file('b.pdf')], {
      accept: '.pdf',
      maxFiles: 2,
    });
    expect(r.accepted.map((f) => f.name)).toEqual(['a.pdf', 'b.pdf']);
  });

  it('không luật → nhận hết', () => {
    expect(validateFiles([file('a.exe', 9_999_999)]).accepted).toHaveLength(1);
  });

  /** Giả DataTransfer — jsdom không có lớp DataTransfer. */
  const clip = (files: File[], items: File[] = []) =>
    ({
      files,
      items: items.map((f) => ({ kind: 'file', getAsFile: () => f })),
    }) as unknown as DataTransfer;

  it('dán: đổi "image.png" thành "Ảnh dán giờ-phút-giây", giữ tên tệp thật', () => {
    const at = new Date(2026, 8, 28, 14, 32, 5);
    const r = filesFromClipboard(
      clip([file('image.png', 10, 'image/png'), file('bai-lam.pdf')]),
      at,
    );
    expect(r.map((f) => f.name)).toEqual(['Ảnh dán 14-32-05 (1).png', 'bai-lam.pdf']);
    expect(r[0].type).toBe('image/png');
  });

  it('dán: một ảnh không đánh số (1)', () => {
    const at = new Date(2026, 8, 28, 9, 5, 0);
    expect(filesFromClipboard(clip([file('image.png')]), at)[0].name).toBe('Ảnh dán 09-05-00.png');
  });

  /** Chrome đặt ảnh ở CẢ files lẫn items — không được nhận hai lần. */
  it('dán: cùng tệp ở files và items chỉ tính một lần; chỉ ở items vẫn nhận', () => {
    const a = file('a.pdf', 5);
    expect(filesFromClipboard(clip([a], [a]))).toHaveLength(1);
    expect(filesFromClipboard(clip([], [file('b.pdf')])).map((f) => f.name)).toEqual(['b.pdf']);
  });

  it('dán chữ (không tệp) hoặc không có clipboardData → rỗng', () => {
    expect(filesFromClipboard(clip([]))).toEqual([]);
    expect(filesFromClipboard(null)).toEqual([]);
  });

  it('phím tắt theo hệ điều hành', () => {
    expect(pasteShortcutLabel('MacIntel')).toBe('⌘V');
    expect(pasteShortcutLabel('Win32')).toBe('Ctrl+V');
  });

  it('ô nhập chữ là vùng soạn thảo; ô tệp và nút thì không', () => {
    const make = (html: string) => {
      const d = document.createElement('div');
      d.innerHTML = html;
      return d.firstElementChild!;
    };
    expect(isEditableTarget(make('<input type="text">'))).toBe(true);
    expect(isEditableTarget(make('<textarea></textarea>'))).toBe(true);
    expect(isEditableTarget(make('<input type="file">'))).toBe(false);
    expect(isEditableTarget(make('<button>x</button>'))).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });

  it('toUploadFile gán id khác nhau cho hai tệp trùng tên', () => {
    const a = toUploadFile(file('trung.pdf'));
    const b = toUploadFile(file('trung.pdf'));
    expect(a.id).not.toBe(b.id);
    expect(a).toMatchObject({ name: 'trung.pdf', size: 1000, status: 'idle' });
  });
});
