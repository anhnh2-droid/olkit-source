import type { IconShapeColor } from '../../icon-shape/icon-shape.component';

/**
 * Loại tệp — nhận biết để chọn icon, màu và chữ mô tả.
 *
 * Mười loại phủ gần hết tệp giáo viên/học sinh tải lên: bài làm (ảnh, PDF,
 * Word), bảng điểm (Excel), bài giảng (PowerPoint, video), nghe (audio), nộp
 * gộp (nén), bài tin học (mã nguồn), ghi chú (văn bản thô).
 */
export type FileKind =
  | 'image'
  | 'pdf'
  | 'word'
  | 'excel'
  | 'powerpoint'
  | 'video'
  | 'audio'
  | 'archive'
  | 'code'
  | 'text'
  | 'other';

export interface FileKindMeta {
  label: string;
  /** Họ lucide `file-*` — một họ nét cho mọi loại, nhìn đồng bộ. */
  icon: string;
  /**
   * Màu ô icon, lấy từ bảng màu `ol-icon-shape` — không tự tô. KHÔNG dùng
   * `dark`: nó là ô ĐẶC đen giữa các ô nền nhạt, nặng hơn hẳn (đo 2026-09-28).
   */
  color: IconShapeColor;
}

export const FILE_KIND_META: Record<FileKind, FileKindMeta> = {
  image: { label: 'Hình ảnh', icon: 'lucide:file-image', color: 'green' },
  pdf: { label: 'PDF', icon: 'lucide:file-text', color: 'red' },
  word: { label: 'Tài liệu Word', icon: 'lucide:file-type', color: 'brand' },
  excel: { label: 'Bảng tính Excel', icon: 'lucide:file-spreadsheet', color: 'green' },
  powerpoint: { label: 'PowerPoint', icon: 'lucide:presentation', color: 'yellow' },
  video: { label: 'Tệp video', icon: 'lucide:file-video-camera', color: 'brand' },
  audio: { label: 'Âm thanh', icon: 'lucide:file-music', color: 'gray' },
  archive: { label: 'Tệp nén', icon: 'lucide:file-archive', color: 'yellow' },
  code: { label: 'Mã nguồn', icon: 'lucide:file-code', color: 'gray' },
  text: { label: 'Văn bản', icon: 'lucide:file-text', color: 'gray' },
  other: { label: 'Tệp khác', icon: 'lucide:file', color: 'gray' },
};

const EXTENSIONS: Record<Exclude<FileKind, 'other'>, string[]> = {
  image: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'heic', 'avif'],
  pdf: ['pdf'],
  word: ['doc', 'docx', 'odt', 'rtf'],
  excel: ['xls', 'xlsx', 'ods', 'csv'],
  powerpoint: ['ppt', 'pptx', 'odp', 'key'],
  video: ['mp4', 'mov', 'avi', 'mkv', 'webm', 'm4v'],
  audio: ['mp3', 'wav', 'm4a', 'ogg', 'aac', 'flac'],
  archive: ['zip', 'rar', '7z', 'tar', 'gz'],
  code: ['js', 'ts', 'py', 'java', 'c', 'cpp', 'cs', 'html', 'css', 'json', 'xml', 'sql', 'pas'],
  text: ['txt', 'md'],
};

/** Phần mở rộng, chữ thường, không dấu chấm. Không có → chuỗi rỗng. */
export function fileExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

/**
 * Nhận biết loại tệp — ưu tiên PHẦN MỞ RỘNG, lùi về MIME.
 *
 * Không tin MIME trước: trình duyệt đoán MIME theo đuôi và hệ điều hành, nên
 * cùng một tệp `.docx` có máy báo `application/vnd.openxml…`, có máy báo rỗng
 * (Windows thiếu Office), và `.csv` có máy báo `application/vnd.ms-excel`.
 */
export function detectFileKind(name: string, mime = ''): FileKind {
  const ext = fileExtension(name);
  for (const [kind, exts] of Object.entries(EXTENSIONS) as [FileKind, string[]][]) {
    if (exts.includes(ext)) return kind;
  }
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('audio/')) return 'audio';
  if (mime === 'application/pdf') return 'pdf';
  if (mime.startsWith('text/')) return 'text';
  return 'other';
}

/**
 * Byte → chữ ngắn theo cách người Việt đọc: `850 B`, `12,4 KB`, `3,2 MB`.
 * Dấu phẩy thập phân; số nguyên thì bỏ phần lẻ (`2 MB`, không `2,0 MB`).
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  const rounded = Math.round(value * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace('.', ',');
  return `${text} ${units[unit]}`;
}

/**
 * Tệp có khớp chuỗi `accept` của thẻ `<input type="file">` không.
 *
 * Hiểu đủ ba dạng của chuẩn HTML: đuôi (`.pdf`), MIME đầy đủ
 * (`application/pdf`), MIME đại diện (`image/*`). `*` hoặc rỗng → nhận hết.
 *
 * Cần tự kiểm vì `accept` chỉ LỌC hộp thoại chọn tệp — kéo thả thì trình duyệt
 * không lọc gì, và người dùng đổi bộ lọc hộp thoại sang "Tất cả tệp" là chọn
 * được tệp bất kỳ.
 */
export function matchesAccept(file: { name: string; type: string }, accept: string): boolean {
  const rules = accept
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (!rules.length || rules.includes('*') || rules.includes('*/*')) return true;

  const ext = `.${fileExtension(file.name)}`;
  const mime = (file.type || '').toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith('.')) return rule === ext;
    if (rule.endsWith('/*')) return mime.startsWith(rule.slice(0, -1));
    return rule === mime;
  });
}

export type FileRejectReason = 'type' | 'size' | 'count';

export interface FileRejection {
  file: File;
  reason: FileRejectReason;
  /** Câu báo lỗi tiếng Việt, hiện được ngay. */
  message: string;
}

export interface FileValidationRules {
  accept?: string;
  /** Byte. 0 hoặc không truyền → không giới hạn. */
  maxSize?: number;
  /** Tổng số tệp tối đa, TÍNH CẢ tệp đã có. 0 → không giới hạn. */
  maxFiles?: number;
  /** Số tệp đang có sẵn trước lượt chọn này. */
  existingCount?: number;
}

export interface FileValidationResult {
  accepted: File[];
  rejected: FileRejection[];
}

/**
 * Chia tệp thành nhận / loại, kèm lý do từng tệp bị loại.
 *
 * Thứ tự kiểm: định dạng → dung lượng → số lượng. Tệp sai định dạng không
 * chiếm chỗ trong hạn mức số lượng — chọn 3 tệp, 1 tệp `.exe`, giới hạn 2 thì
 * nhận 2 tệp hợp lệ chứ không loại oan tệp thứ ba vì tệp `.exe` đứng trước.
 */
export function validateFiles(
  files: File[],
  rules: FileValidationRules = {},
): FileValidationResult {
  const { accept = '*', maxSize = 0, maxFiles = 0, existingCount = 0 } = rules;
  const accepted: File[] = [];
  const rejected: FileRejection[] = [];

  for (const file of files) {
    if (!matchesAccept(file, accept)) {
      rejected.push({
        file,
        reason: 'type',
        message: `"${file.name}" không đúng định dạng cho phép.`,
      });
    } else if (maxSize > 0 && file.size > maxSize) {
      rejected.push({
        file,
        reason: 'size',
        message: `"${file.name}" (${formatFileSize(file.size)}) vượt quá ${formatFileSize(maxSize)}.`,
      });
    } else if (maxFiles > 0 && existingCount + accepted.length >= maxFiles) {
      rejected.push({ file, reason: 'count', message: `Chỉ được tải tối đa ${maxFiles} tệp.` });
    } else {
      accepted.push(file);
    }
  }
  return { accepted, rejected };
}

/** Trạng thái tải của một tệp — nơi gọi cập nhật theo tiến trình HTTP thật. */
export type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';

/**
 * Một tệp trong danh sách tải lên.
 *
 * `file` có thể vắng: tệp đã có sẵn trên máy chủ (mở lại bài đã nộp) chỉ có
 * tên, dung lượng và `url`, không có đối tượng `File`.
 */
export interface OlUploadFile {
  id: string;
  name: string;
  size: number;
  file?: File;
  /** Ảnh xem trước hoặc liên kết tải về. */
  url?: string;
  status?: UploadStatus;
  /** 0–100, chỉ dùng khi `status = 'uploading'`. */
  progress?: number;
  /** Câu báo lỗi khi `status = 'error'`. */
  error?: string;
}

let nextUploadId = 0;

/** File → OlUploadFile, gán id duy nhất để `@for track` không lẫn hai tệp trùng tên. */
export function toUploadFile(file: File): OlUploadFile {
  return {
    id: `ol-upload-${nextUploadId++}`,
    name: file.name,
    size: file.size,
    file,
    status: 'idle',
  };
}

/**
 * Tệp trong một lần dán (Ctrl+V / ⌘V).
 *
 * Đọc cả `clipboardData.files` lẫn `items` loại `file`: Chrome đặt ảnh chụp
 * màn hình ở cả hai, Safari có lúc chỉ ở `items`. Gộp theo đối tượng để không
 * nhận một ảnh hai lần.
 *
 * Ảnh chụp màn hình dán vào LUÔN tên `image.png` — dán ba lần là ba tệp trùng
 * tên, không phân biệt được trong danh sách. Đổi thành "Ảnh dán 14-32-05.png".
 */
export function filesFromClipboard(data: DataTransfer | null, now = new Date()): File[] {
  if (!data) return [];
  const found = new Set<File>(Array.from(data.files ?? []));
  for (const item of Array.from(data.items ?? [])) {
    if (item.kind !== 'file') continue;
    const f = item.getAsFile();
    if (f && ![...found].some((x) => x.name === f.name && x.size === f.size)) found.add(f);
  }
  const stamp = [now.getHours(), now.getMinutes(), now.getSeconds()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-');
  return [...found].map((f, i) => {
    if (!/^image\.\w+$/i.test(f.name)) return f;
    const ext = fileExtension(f.name) || 'png';
    const suffix = found.size > 1 ? ` (${i + 1})` : '';
    return new File([f], `Ảnh dán ${stamp}${suffix}.${ext}`, {
      type: f.type,
      lastModified: f.lastModified,
    });
  });
}

/** Phím tắt dán theo hệ điều hành — để gợi ý đúng chữ người dùng thấy trên bàn phím. */
export function pasteShortcutLabel(
  platform = typeof navigator === 'undefined' ? '' : navigator.platform,
): string {
  return /mac|iphone|ipad/i.test(platform) ? '⌘V' : 'Ctrl+V';
}

/** Đang gõ trong ô nhập chữ — dán ở đó là dán CHỮ, không được cướp. */
export function isEditableTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || typeof el.closest !== 'function') return false;
  if (el.isContentEditable) return true;
  const field = el.closest('input, textarea, select');
  return !!field && (field as HTMLInputElement).type !== 'file';
}
