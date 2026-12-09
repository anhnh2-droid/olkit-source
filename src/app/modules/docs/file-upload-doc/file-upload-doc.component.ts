import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlFileInput } from '@edmicro/olkit/forms-file-input';
import {
  OlFileUpload,
  OlFileDropzone,
  OlFileItem,
  type FileKind,
  type FileRejection,
  type OlUploadFile,
  FILE_KIND_META,
  formatFileSize,
} from '@edmicro/olkit/forms-file-upload';
import { OlImagePreview, type OlPreviewImage } from '@edmicro/olkit/image-preview';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_magic_stick_3_bold_duotone, solar_play_linear } from '@edmicro/olkit-icons/solar';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocApiEvent,
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

const MB = 1024 * 1024;

/** Tên mẫu cho từng loại tệp — ví dụ "Các loại tệp". */
const KIND_SAMPLES: Record<FileKind, [string, number]> = {
  image: ['anh-bai-lam.jpg', 1.8 * MB],
  pdf: ['de-kiem-tra-giua-ki.pdf', 640 * 1024],
  word: ['giao-an-tuan-5.docx', 92 * 1024],
  excel: ['bang-diem-10A1.xlsx', 38 * 1024],
  powerpoint: ['bai-giang-ham-so.pptx', 7.4 * MB],
  video: ['video-thi-nghiem.mp4', 48 * MB],
  audio: ['bai-nghe-unit-3.mp3', 4.2 * MB],
  archive: ['bai-nop-nhom-2.zip', 12 * MB],
  code: ['bai-tap-vong-lap.py', 2 * 1024],
  text: ['ghi-chu.txt', 900],
  other: ['du-lieu.bin', 256 * 1024],
};

@Component({
  selector: 'app-file-upload-doc',
  standalone: true,
  imports: [
    OlButton,
    OlFileInput,
    OlFileDropzone,
    OlFileItem,
    OlFileUpload,
    OlImagePreview,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './file-upload-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ solar_magic_stick_3_bold_duotone, solar_play_linear })],
})
export class FileUploadDocComponent {
  private readonly destroyRef = inject(DestroyRef);

  // ── 2. Vùng kéo thả ────────────────────────────────────────────────
  readonly dropzoneLog = signal('');

  onDropzoneFiles(files: File[]): void {
    this.dropzoneLog.set(`Đã nhận ${files.length} tệp: ${files.map((f) => f.name).join(', ')}`);
  }

  onRejected(rejected: FileRejection[]): void {
    this.dropzoneLog.set(
      `Bị loại ${rejected.length} tệp — lý do: ${rejected.map((r) => r.reason).join(', ')}`,
    );
  }

  // ── 3–6. Khung có tiêu đề ──────────────────────────────────────────
  readonly emptyFiles = signal<OlUploadFile[]>([]);
  readonly singleFiles = signal<OlUploadFile[]>([
    { id: 'kh', name: 'Kế hoạch bài dạy.xlsx', size: 48 * 1024, status: 'success' },
  ]);
  readonly chipFiles = signal<OlUploadFile[]>(
    [
      'Tài liệu 1.docx',
      'Tài liệu PDF.pdf',
      'Tài liệu PDF 2.pdf',
      'Hình ảnh tư liệu.jpg',
      'Bài làm mẫu tham khảo.docx',
      'Mẫu 1.pdf',
    ].map((name, i) => ({ id: `c${i}`, name, size: 200 * 1024 })),
  );
  readonly previewed = signal('');
  readonly removedLog = signal('');
  readonly coverFiles = signal<OlUploadFile[]>([]);

  // ── 11–12. Ảnh và trình xem ────────────────────────────────────────
  readonly avatarFiles = signal<OlUploadFile[]>([
    { id: 'av', name: 'lop-10a1.jpg', size: 182 * 1024, url: 'assets/images/blog/image-1.jpg' },
  ]);
  readonly galleryFiles = signal<OlUploadFile[]>(
    [2, 3, 4].map((n) => ({
      id: `ng-${n}`,
      name: `ngoai-khoa-${n}.jpg`,
      size: 240 * 1024,
      url: `assets/images/blog/image-${n}.jpg`,
    })),
  );
  readonly previewLog = signal('');

  readonly sampleImages: OlPreviewImage[] = [1, 2, 3, 4, 7].map((n, i) => ({
    src: `assets/images/blog/image-${n}.jpg`,
    alt: `Ảnh minh hoạ ${i + 1}`,
  }));
  readonly sampleOpen = signal(false);
  readonly sampleIndex = signal(0);
  readonly closedLog = signal('');

  openSample(index: number): void {
    this.sampleIndex.set(index);
    this.sampleOpen.set(true);
  }
  readonly pastedFiles = signal<OlUploadFile[]>([]);

  // ── 7. Danh sách có tiến trình ─────────────────────────────────────
  readonly listFiles = signal<OlUploadFile[]>([]);

  /**
   * Mô phỏng tải lên: tăng tiến trình theo nhịp. Tệp có chữ "loi" trong tên
   * luôn thất bại ở 60% để thấy trạng thái lỗi và nút thử lại. Ứng dụng thật
   * thay bằng `HttpClient` với `reportProgress: true`.
   */
  startUpload(ids: string[]): void {
    for (const id of ids) this.patch(id, { status: 'uploading', progress: 0, error: undefined });
    const timer = setInterval(() => {
      let running = false;
      for (const f of this.listFiles()) {
        if (!ids.includes(f.id) || f.status !== 'uploading') continue;
        const next = Math.min(100, (f.progress ?? 0) + 20);
        if (f.name.includes('loi') && next >= 60) {
          this.patch(f.id, { status: 'error', error: 'Mất kết nối máy chủ. Thử lại.' });
        } else if (next >= 100) {
          this.patch(f.id, { status: 'success', progress: 100 });
        } else {
          this.patch(f.id, { progress: next });
          running = true;
        }
      }
      if (!running) clearInterval(timer);
    }, 350);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  onListAdded(): void {
    const fresh = this.listFiles()
      .filter((f) => f.status === 'idle')
      .map((f) => f.id);
    this.startUpload(fresh);
  }

  addSampleUploads(): void {
    const samples: OlUploadFile[] = [
      { id: `s${Date.now()}a`, name: 'bai-giang-chuong-2.pptx', size: 8.1 * MB, status: 'idle' },
      { id: `s${Date.now()}b`, name: 'tep-loi-mang.pdf', size: 1.2 * MB, status: 'idle' },
    ];
    this.listFiles.update((l) => [...l, ...samples]);
    this.startUpload(samples.map((s) => s.id));
  }

  private patch(id: string, change: Partial<OlUploadFile>): void {
    this.listFiles.update((list) => list.map((f) => (f.id === id ? { ...f, ...change } : f)));
  }

  // ── 8. Các loại tệp ────────────────────────────────────────────────
  readonly kindRows = (Object.keys(FILE_KIND_META) as FileKind[]).map((kind) => ({
    kind,
    label: FILE_KIND_META[kind].label,
    file: {
      id: kind,
      name: KIND_SAMPLES[kind][0],
      size: Math.round(KIND_SAMPLES[kind][1]),
    } as OlUploadFile,
  }));

  readonly statusRows: OlUploadFile[] = [
    { id: 'st1', name: 'bai-lam.docx', size: 92 * 1024, status: 'idle' },
    { id: 'st2', name: 'bai-giang.pptx', size: 7.4 * MB, status: 'uploading', progress: 45 },
    { id: 'st3', name: 'de-thi.pdf', size: 640 * 1024, status: 'success' },
    {
      id: 'st4',
      name: 'video-lon.mp4',
      size: 48 * MB,
      status: 'error',
      error: 'Tệp vượt quá 30 MB.',
    },
  ];

  /** Ví dụ trạng thái: sự kiện gần nhất của `ol-file-item`. */
  readonly itemLog = signal('');

  // ── Tự dựng bằng ol-file-dropzone ──────────────────────────────────
  readonly customPicked = signal<{ name: string; size: string }[]>([]);

  onCustomFiles(files: File[]): void {
    this.customPicked.set(files.map((f) => ({ name: f.name, size: formatFileSize(f.size) })));
  }

  onCustomInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.onCustomFiles(Array.from(input.files ?? []));
    input.value = '';
  }

  // ── 9. Kiểm định dạng ──────────────────────────────────────────────
  readonly validatedFiles = signal<OlUploadFile[]>([]);
  readonly validationLog = signal<string[]>([]);

  onValidationRejected(rejected: FileRejection[]): void {
    this.validationLog.set(rejected.map((r) => `${r.reason}: ${r.file.name}`));
  }

  // ── Mã mẫu ─────────────────────────────────────────────────────────
  readonly basicHtml = `<ol-file-input
  label="Tải tệp lên"
  helperText="SVG, PNG, JPG hoặc GIF (tối đa 800×400px)."
  accept="image/*"
/>`;

  readonly dropzoneHtml = `<ol-file-input
  label="Ảnh bài làm"
  [dropzone]="true"
  [multiple]="true"
  accept="image/*,.pdf"
  [maxSize]="30 * 1024 * 1024"
  ctaLabel="Chọn tệp"
  helperText="Ảnh hoặc PDF, mỗi tệp tối đa 30 MB."
  (filesChanged)="onFiles($event)"
  (rejected)="onRejected($event)"
/>`;

  readonly dropzoneTs = `import { FileRejection } from '@edmicro/olkit';

onFiles(files: File[]): void {
  // Danh sách ĐÃ QUA KIỂM định dạng và dung lượng.
}

onRejected(rejected: FileRejection[]): void {
  // reason: 'type' | 'size' | 'count' — component đã tự hiện câu lỗi.
}`;

  readonly headerHtml = `<!-- Khung trống: tiêu đề + nút, bên dưới là vùng kéo thả -->
<ol-file-upload title="Văn bản" [maxSize]="30 * 1024 * 1024" [(files)]="files" />

<!-- Một tệp: đã có tệp thì hiện thẻ tệp, nút đổi thành "Thay đổi" -->
<ol-file-upload title="Kế hoạch bài dạy" mode="single" accept=".xlsx,.xls" [(files)]="plan" />

<!-- Nhiều tệp dạng chip, có nút xem -->
<ol-file-upload
  title="Tài liệu liên quan"
  mode="multiple"
  [previewable]="true"
  [(files)]="docs"
  (filePreview)="open($event)"
/>

<!-- Ảnh bìa, thêm nút riêng qua slot [actions] -->
<ol-file-upload title="Ảnh bìa bài giảng" mode="image" accept="image/*" [(files)]="cover">
  <ol-button actions size="sm" [pill]="true">Tạo ảnh AI</ol-button>
</ol-file-upload>`;

  readonly headerTs = `import { signal } from '@angular/core';
import { OlUploadFile } from '@edmicro/olkit';

readonly files = signal<OlUploadFile[]>([]);
// Tệp đã có sẵn trên máy chủ: chỉ cần tên, dung lượng (và url nếu có).
readonly plan = signal<OlUploadFile[]>([
  { id: 'kh', name: 'Kế hoạch bài dạy.xlsx', size: 49152, status: 'success' },
]);`;

  readonly listHtml = `<ol-file-upload
  title="Học liệu bài giảng"
  mode="list"
  [previewable]="true"
  [(files)]="files"
  (filesAdded)="upload($event)"
  (fileRetry)="retry($event)"
/>`;

  readonly listTs = `import { HttpClient, HttpEventType } from '@angular/common/http';
import { OlUploadFile } from '@edmicro/olkit';

readonly files = signal<OlUploadFile[]>([]);

/** Component KHÔNG tự gọi máy chủ — nơi gọi tải lên và cập nhật trạng thái. */
upload(): void {
  for (const f of this.files().filter((x) => x.status === 'idle')) {
    const body = new FormData();
    body.append('file', f.file!);
    this.patch(f.id, { status: 'uploading', progress: 0 });
    this.http.post('/api/upload', body, { reportProgress: true, observe: 'events' }).subscribe({
      next: (ev) => {
        if (ev.type === HttpEventType.UploadProgress && ev.total) {
          this.patch(f.id, { progress: Math.round((ev.loaded / ev.total) * 100) });
        }
        if (ev.type === HttpEventType.Response) this.patch(f.id, { status: 'success' });
      },
      error: () => this.patch(f.id, { status: 'error', error: 'Tải lên thất bại.' }),
    });
  }
}

private patch(id: string, change: Partial<OlUploadFile>): void {
  this.files.update((l) => l.map((f) => (f.id === id ? { ...f, ...change } : f)));
}`;

  readonly kindsHtml = `<!-- Icon và màu tự chọn theo phần mở rộng -->
<ol-file-item [file]="{ id: '1', name: 'bang-diem-10A1.xlsx', size: 38912 }" />

<!-- Hoặc dùng thẳng hàm -->
detectFileKind('bai-giang.pptx')   // 'powerpoint'
FILE_KIND_META['powerpoint']        // { label, icon, color }
formatFileSize(7759462)             // '7,4 MB'`;

  readonly statusHtml = `<ol-file-item [file]="{ id: '1', name: 'bai-giang.pptx', size: 7759462, status: 'uploading', progress: 45 }" />
<ol-file-item [file]="{ id: '2', name: 'de-thi.pdf', size: 655360, status: 'success' }" />
<ol-file-item
  [file]="{ id: '3', name: 'video-lon.mp4', size: 50331648, status: 'error', error: 'Tệp vượt quá 30 MB.' }"
  (retry)="retry($event)"
/>`;

  readonly customHtml = `<!-- Tự quyết cách hiện tệp, chỉ mượn vùng kéo thả -->
<ol-file-dropzone
  [compact]="true"
  hint="Kéo ảnh chụp bài làm vào đây"
  ctaLabel="Chụp / chọn ảnh"
  (pick)="picker.click()"
  (filesDropped)="onFiles($event)"
/>
<input #picker type="file" class="sr-only" tabindex="-1" accept="image/*" multiple (change)="onInput($event)" />`;

  readonly customTs = `// (filesDropped) trả tệp CHƯA kiểm — tự gọi validateFiles() nếu cần.
import { validateFiles } from '@edmicro/olkit';

onFiles(files: File[]): void {
  const { accepted, rejected } = validateFiles(files, { accept: 'image/*', maxSize: 10 * 1024 * 1024 });
}`;

  readonly pasteHtml = `<!-- Dán khi tiêu điểm ở trong khung: mặc định, không cần cấu hình -->
<ol-file-upload title="Ảnh minh chứng" mode="list" accept="image/*" [(files)]="files" />

<!-- Dán ở BẤT KỲ ĐÂU trên trang — chỉ bật khi màn có MỘT khung tải -->
<ol-file-upload
  title="Ảnh minh chứng"
  mode="list"
  accept="image/*"
  [pasteFromPage]="true"
  [(files)]="files"
/>

<!-- Tắt dòng gợi ý "hoặc dán ⌘V" khi tự dựng bằng vùng kéo thả -->
<ol-file-dropzone [pasteHint]="false" (filesDropped)="onFiles($event)" />`;

  readonly validationHtml = `<ol-file-upload
  title="Bài nộp"
  mode="multiple"
  accept=".pdf,.docx"
  [maxSize]="2 * 1024 * 1024"
  [maxFiles]="3"
  helperText="PDF hoặc Word, tối đa 3 tệp, mỗi tệp 2 MB."
  [(files)]="files"
  (rejected)="onRejected($event)"
/>`;

  readonly stateHtml = `<ol-file-input [dropzone]="true" label="Đã nộp" state="success" />
<ol-file-input [dropzone]="true" label="Chưa nộp" state="error" helperText="Bắt buộc nộp trước 23:59." />
<ol-file-input [dropzone]="true" label="Đã khoá" [disabled]="true" />`;

  // ── Bảng API ───────────────────────────────────────────────────────
  readonly imagesHtml = `<!-- Một ảnh: bấm ảnh để xem phóng to -->
<ol-file-upload title="Ảnh đại diện lớp" mode="image" accept="image/*" [(files)]="avatarFiles" />

<!-- Nhiều ảnh: lưới ô vuông, bấm ô để xem, lướt ‹ › qua mọi ảnh -->
<ol-file-upload
  title="Ảnh hoạt động ngoại khoá"
  mode="images"
  accept="image/*"
  [maxFiles]="8"
  [(files)]="galleryFiles"
  (filePreview)="onPreview($event)"
/>`;

  readonly imagesTs = `import { signal } from '@angular/core';
import { OlFileUpload } from '@edmicro/olkit/forms-file-upload';

// Ảnh đã có trên máy chủ: truyền url, không cần File.
readonly avatarFiles = signal<OlUploadFile[]>([
  { id: 'av', name: 'lop-10a1.jpg', size: 186368, url: '/uploads/lop-10a1.jpg' },
]);
readonly galleryFiles = signal<OlUploadFile[]>([]);

// Ảnh chọn từ máy: component tự tạo object URL để xem trước và tự thu hồi
// khi ảnh bị xoá — nơi gọi không phải lo.
onPreview(file: OlUploadFile): void {
  console.log('Đang xem', file.name);
}`;

  readonly previewHtml = `@for (img of images; track img.src; let i = $index) {
  <button type="button" (click)="index.set(i); open.set(true)">
    <img [src]="img.src" [alt]="img.alt" />
  </button>
}
<ol-image-preview [images]="images" [(open)]="open" [(index)]="index" (closed)="onClosed()" />`;

  readonly previewTs = `import { signal } from '@angular/core';
import { OlImagePreview } from '@edmicro/olkit/image-preview';
import { solar_play_linear } from '@edmicro/olkit-icons/solar';
import { solar_magic-stick-3-bold-duotone, solar_play-linear } from '@edmicro/olkit-icons/solar';

readonly images: OlPreviewImage[] = [
  { src: '/anh-1.jpg', alt: 'Lễ khai giảng' },
  { src: '/anh-2.jpg', alt: 'Hội thao' },
];
readonly open = signal(false);
readonly index = signal(0);

onClosed(): void {
  // Ví dụ: ghi nhận đã xem, trả tiêu điểm về chỗ khác…
}`;

  readonly previewProps: DocApiProperty[] = [
    {
      name: 'images',
      type: 'OlPreviewImage[]',
      default: '[]',
      description: 'Danh sách ảnh { src, alt? }. alt cũng hiện làm chú thích dưới ảnh.',
    },
    {
      name: 'open',
      type: 'model<boolean>',
      default: 'false',
      description: 'Mở/đóng trình xem, ràng buộc hai chiều [(open)].',
    },
    {
      name: 'index',
      type: 'model<number>',
      default: '0',
      description: 'Ảnh đang xem (từ 0). Đổi khi bấm ‹ › hoặc phím ← →, vòng quanh hai đầu.',
    },
  ];

  readonly previewEvents: DocApiEvent[] = [
    {
      name: 'closed',
      type: 'void',
      description: 'Đã đóng — bằng nút ✕, phím Esc hoặc bấm nền tối.',
    },
  ];

  readonly uploadProps: DocApiProperty[] = [
    { name: 'title', type: 'string', default: "''", description: 'Tiêu đề ở đầu khung.' },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'Thêm dấu * đỏ sau tiêu đề.',
    },
    {
      name: 'mode',
      type: "'single' | 'multiple' | 'image' | 'images' | 'list'",
      default: "'single'",
      description:
        'Một tệp (thẻ) · nhiều tệp (chip) · một ảnh (bấm để xem) · nhiều ảnh (lưới, bấm để xem và lướt qua) · danh sách có tiến trình.',
    },
    {
      name: 'accept',
      type: 'string',
      default: "'*'",
      description: 'Định dạng cho phép — cũng dùng để KIỂM tệp kéo thả.',
    },
    {
      name: 'maxSize',
      type: 'number',
      default: '0',
      description: 'Dung lượng tối đa mỗi tệp (byte). 0 = không giới hạn.',
    },
    {
      name: 'maxFiles',
      type: 'number',
      default: '0',
      description: 'Số tệp tối đa (multiple/list). Đủ thì khoá nút tải lên.',
    },
    {
      name: 'buttonLabel',
      type: 'string',
      default: "''",
      description: 'Nhãn nút. Rỗng → "Chọn tệp" / "Thay đổi" / "Tải lên" theo chế độ.',
    },
    {
      name: 'previewable',
      type: 'boolean',
      default: 'false',
      description: 'Hiện nút 👁 trên từng tệp.',
    },
    { name: 'helperText', type: 'string', default: "''", description: 'Dòng gợi ý dưới khung.' },
    {
      name: 'pasteFromPage',
      type: 'boolean',
      default: 'false',
      description:
        'Nhận tệp dán (Ctrl+V / ⌘V) ở bất kỳ đâu trên trang, trừ lúc đang gõ trong ô nhập. Tắt: chỉ nhận khi tiêu điểm ở trong khung. Chỉ bật khi màn có MỘT khung.',
    },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Khoá toàn bộ khung.' },
    {
      name: 'files',
      type: 'OlUploadFile[]',
      default: '[]',
      description: 'Danh sách tệp, ràng buộc hai chiều [(files)].',
    },
  ];

  readonly uploadEvents: DocApiEvent[] = [
    {
      name: 'filesAdded',
      type: 'File[]',
      description: 'Tệp vừa nhận, đã qua kiểm — bắt đầu tải lên từ đây.',
    },
    { name: 'fileRemove', type: 'OlUploadFile', description: 'Người dùng xoá một tệp.' },
    {
      name: 'filePreview',
      type: 'OlUploadFile',
      description: 'Bấm nút 👁, hoặc bấm ảnh (chế độ image/images) — trình xem ảnh đã tự mở.',
    },
    {
      name: 'fileRetry',
      type: 'OlUploadFile',
      description: 'Bấm thử lại trên tệp lỗi (chế độ list).',
    },
    {
      name: 'rejected',
      type: 'FileRejection[]',
      description: 'Tệp bị loại, reason: type | size | count.',
    },
  ];

  readonly itemProps: DocApiProperty[] = [
    {
      name: 'file',
      type: 'OlUploadFile',
      description: 'Tệp: id, name, size, status?, progress?, error?, url?, file?.',
    },
    {
      name: 'variant',
      type: "'row' | 'chip' | 'card'",
      default: "'row'",
      description: 'Dòng có tiến trình · viên chip · thẻ một tệp.',
    },
    {
      name: 'removable',
      type: 'boolean',
      default: 'true',
      description: 'Hiện nút xoá (khi đang tải: nút huỷ).',
    },
    { name: 'previewable', type: 'boolean', default: 'false', description: 'Hiện nút 👁.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Khoá các nút.' },
  ];

  readonly itemEvents: DocApiEvent[] = [
    { name: 'remove', type: 'OlUploadFile', description: 'Bấm xoá / huỷ tải.' },
    { name: 'preview', type: 'OlUploadFile', description: 'Bấm 👁.' },
    {
      name: 'retry',
      type: 'OlUploadFile',
      description: 'Bấm thử lại (chỉ hiện khi status = error).',
    },
  ];

  readonly dropzoneProps: DocApiProperty[] = [
    {
      name: 'title',
      type: 'string',
      default: "'Nhấn để tải lên hoặc kéo thả'",
      description: 'Dòng chính.',
    },
    {
      name: 'hint',
      type: 'string',
      default: "''",
      description: 'Dòng phụ, ví dụ dung lượng tối đa.',
    },
    {
      name: 'ctaLabel',
      type: 'string',
      default: "''",
      description: 'Nhãn nút trong vùng. Rỗng → không vẽ.',
    },
    {
      name: 'icon',
      type: 'string',
      default: "'solar:upload-minimalistic-linear'",
      description: 'Icon trên cùng.',
    },
    {
      name: 'state',
      type: "'default' | 'error' | 'success'",
      default: "'default'",
      description: 'Màu viền.',
    },
    {
      name: 'compact',
      type: 'boolean',
      default: 'false',
      description: 'Thấp hơn — dùng trong khung có tiêu đề.',
    },
    {
      name: 'describedBy',
      type: 'string',
      default: "''",
      description: 'Id phần tử mô tả (gợi ý, lỗi).',
    },
    {
      name: 'pasteHint',
      type: 'boolean',
      default: 'true',
      description:
        'Dòng "hoặc dán ⌘V / Ctrl+V" theo hệ điều hành. Dán khi tiêu điểm ở vùng luôn chạy.',
    },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Khoá vùng.' },
  ];

  readonly dropzoneEvents: DocApiEvent[] = [
    { name: 'pick', type: 'void', description: 'Bấm vào vùng — nơi gọi mở hộp chọn tệp.' },
    {
      name: 'filesDropped',
      type: 'File[]',
      description: 'Tệp thả hoặc DÁN vào — CHƯA kiểm, việc của nơi gọi.',
    },
  ];

  readonly inputProps: DocApiProperty[] = [
    { name: 'label', type: 'string', default: "'Tải lên tệp'", description: 'Nhãn trên ô.' },
    {
      name: 'helperText',
      type: 'string',
      default: "''",
      description: 'Gợi ý dưới ô, nối qua aria-describedby.',
    },
    {
      name: 'dropzone',
      type: 'boolean',
      default: 'false',
      description: 'Vùng kéo thả (Figma Advanced) thay cho ô thường.',
    },
    {
      name: 'title',
      type: 'string',
      default: "'Nhấp để tải lên hoặc kéo và thả vào đây'",
      description: 'Dòng chính của vùng kéo thả.',
    },
    {
      name: 'description',
      type: 'string',
      default: "'Hỗ trợ SVG, PNG, JPG hoặc GIF (Tối đa 800x400px)'",
      description: 'Dòng phụ khi không có maxSize.',
    },
    {
      name: 'maxSize',
      type: 'number',
      default: '0',
      description: 'Byte. Có giá trị thì vùng ghi "Dung lượng tối đa" và loại tệp quá cỡ.',
    },
    {
      name: 'ctaLabel',
      type: 'string',
      default: "'Chọn tệp'",
      description: 'Nút trong vùng kéo thả. Rỗng → không vẽ.',
    },
    {
      name: 'state',
      type: "'default' | 'error' | 'success'",
      default: "'default'",
      description: 'Figma State: Danger / Success.',
    },
    { name: 'accept', type: 'string', default: "'*'", description: 'Định dạng cho phép.' },
    { name: 'multiple', type: 'boolean', default: 'false', description: 'Chọn nhiều tệp.' },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg' | 'md'",
      default: "'base'",
      description: 'Cỡ ô thường. md là bí danh của base.',
    },
    { name: 'id', type: 'string', default: "''", description: 'Id ô; rỗng thì tự sinh.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Khoá ô.' },
  ];

  readonly inputEvents: DocApiEvent[] = [
    {
      name: 'filesChanged',
      type: 'File[]',
      description: 'Danh sách tệp hiện có sau khi thêm/xoá.',
    },
    {
      name: 'rejected',
      type: 'FileRejection[]',
      description: 'Tệp bị loại vì định dạng hoặc dung lượng.',
    },
  ];
}
