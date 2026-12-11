import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  OlCascadeSelect,
  type CascadeOption,
  type CascadeSelectSize,
  type CascadeSide,
} from '@edmicro/olkit/cascade-select';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import {
  MultipleShape,
  reshapeForMultiple,
} from '../../../common/doc-playground/reshape-for-multiple';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiEvent,
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

/** Khối 10–12 của một trường THPT. */
const GRADE_OPTIONS: CascadeOption[] = [
  { label: 'Khối 10', value: 10 },
  { label: 'Khối 11', value: 11 },
  { label: 'Khối 12', value: 12 },
];

/**
 * MỌI lớp của MỌI khối trong một mảng — ô tự lọc theo khối đang chọn qua
 * trường `parent` (giá trị mặc định của `parentKey`).
 */
const CLASS_OPTIONS: CascadeOption[] = [
  { label: '10A1', value: 101, parent: 10 },
  { label: '10A2', value: 102, parent: 10 },
  { label: '10A3', value: 103, parent: 10 },
  { label: '10D1', value: 104, parent: 10 },
  { label: '11A1', value: 111, parent: 11 },
  { label: '11A2', value: 112, parent: 11 },
  { label: '11D1', value: 113, parent: 11 },
  { label: '12A1', value: 121, parent: 12 },
  { label: '12A2', value: 122, parent: 12 },
  { label: '12D1', value: 123, parent: 12 },
  { label: '12D2 (đã đủ sĩ số)', value: 124, parent: 12, disabled: true },
];

/**
 * Trường lớn: 14 lớp mỗi khối (A1–A10, D1–D4) — đủ dài để ô tìm trong panel
 * có ích — cộng vài lớp chuyên tên dài ("10 LÝ - HÓA", "12 SONG NGỮ") để thử
 * tìm theo từ / chữ cái đầu. Mã lớp = khối × 100 + số thứ tự.
 */
const MANY_CLASS_OPTIONS: CascadeOption[] = [
  ...[10, 11, 12].flatMap((grade) =>
    [
      ...Array.from({ length: 10 }, (_, i) => `A${i + 1}`),
      ...Array.from({ length: 4 }, (_, i) => `D${i + 1}`),
    ].map((suffix, i) => ({
      label: `${grade}${suffix}`,
      value: grade * 100 + i + 1,
      parent: grade,
    })),
  ),
  { label: '10 LÝ - HÓA', value: 1015, parent: 10 },
  { label: '10 TOÁN - TIN', value: 1016, parent: 10 },
  { label: '12 SONG NGỮ', value: 1215, parent: 12 },
  { label: '12 SINH', value: 1216, parent: 12 },
];

/** Tỉnh / thành nơi học sinh dự thi — tên có dấu để thử tìm không dấu. */
const PROVINCE_OPTIONS: CascadeOption[] = [
  { label: 'Hà Nội', value: 'HN' },
  { label: 'TP. Hồ Chí Minh', value: 'HCM' },
  { label: 'Đà Nẵng', value: 'DN' },
  { label: 'Hải Phòng', value: 'HP' },
  { label: 'Cần Thơ', value: 'CT' },
  { label: 'Thừa Thiên Huế', value: 'TTH' },
  { label: 'Nghệ An', value: 'NA' },
  { label: 'Thanh Hoá', value: 'TH' },
];

/** Quận / huyện mang mã tỉnh ở trường `province` — trang này đặt `parentKey="province"`. */
const DISTRICT_OPTIONS: CascadeOption[] = [
  { label: 'Ba Đình', value: 'HN-BD', province: 'HN' },
  { label: 'Hoàn Kiếm', value: 'HN-HK', province: 'HN' },
  { label: 'Cầu Giấy', value: 'HN-CG', province: 'HN' },
  { label: 'Đống Đa', value: 'HN-DD', province: 'HN' },
  { label: 'Hai Bà Trưng', value: 'HN-HBT', province: 'HN' },
  { label: 'Quận 1', value: 'HCM-Q1', province: 'HCM' },
  { label: 'Quận 3', value: 'HCM-Q3', province: 'HCM' },
  { label: 'Bình Thạnh', value: 'HCM-BT', province: 'HCM' },
  { label: 'Gò Vấp', value: 'HCM-GV', province: 'HCM' },
  { label: 'Thủ Đức', value: 'HCM-TD', province: 'HCM' },
  { label: 'Hải Châu', value: 'DN-HC', province: 'DN' },
  { label: 'Thanh Khê', value: 'DN-TK', province: 'DN' },
  { label: 'Sơn Trà', value: 'DN-ST', province: 'DN' },
  { label: 'Ngũ Hành Sơn', value: 'DN-NHS', province: 'DN' },
  { label: 'Hồng Bàng', value: 'HP-HB', province: 'HP' },
  { label: 'Lê Chân', value: 'HP-LC', province: 'HP' },
  { label: 'Ngô Quyền', value: 'HP-NQ', province: 'HP' },
  { label: 'Ninh Kiều', value: 'CT-NK', province: 'CT' },
  { label: 'Cái Răng', value: 'CT-CR', province: 'CT' },
  { label: 'Phú Xuân', value: 'TTH-PX', province: 'TTH' },
  { label: 'Thuận Hoá', value: 'TTH-TH', province: 'TTH' },
  { label: 'Vinh', value: 'NA-V', province: 'NA' },
  { label: 'Cửa Lò', value: 'NA-CL', province: 'NA' },
  { label: 'Sầm Sơn', value: 'TH-SS', province: 'TH' },
  { label: 'Bỉm Sơn', value: 'TH-BS', province: 'TH' },
];

@Component({
  selector: 'app-cascade-select-doc',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    OlCascadeSelect,
    DocExampleComponent,
    DocApiTableComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './cascade-select-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CascadeSelectDocComponent {
  readonly gradeOptions = GRADE_OPTIONS;
  readonly classOptions = CLASS_OPTIONS;
  readonly provinceOptions = PROVINCE_OPTIONS;
  readonly districtOptions = DISTRICT_OPTIONS;
  readonly manyClassOptions = MANY_CLASS_OPTIONS;

  readonly sizes: CascadeSelectSize[] = ['sm', 'base', 'lg', 'xl'];
  /**
   * `FloatingVariant` không được xuất lại từ `@edmicro/olkit/cascade-select`
   * (nó nằm ở `forms-shared`), nên khai union tại chỗ.
   */
  readonly floatingVariants: ('outlined' | 'filled' | 'standard')[] = [
    'outlined',
    'filled',
    'standard',
  ];

  // ── 1. Cơ bản ────────────────────────────────────────────────────
  /** Chọn sẵn Khối 10 / 10A2 để ô hiện đúng như thiết kế ngay khi mở trang. */
  readonly basicGrade = signal<number | null>(10);
  readonly basicClass = signal<number | null>(102);
  /** Bốn sự kiện gần nhất, mới nhất ở đầu. */
  readonly eventLog = signal<string[]>([]);

  logEvent(name: 'parentChange' | 'opened' | 'closed', payload: CascadeSide | number): void {
    this.eventLog.update((log) => [`(${name}) → ${payload}`, ...log].slice(0, 4));
  }

  // ── 2. Reactive Forms ────────────────────────────────────────────
  /**
   * Form sửa hồ sơ chỉ lưu MÃ LỚP (112 = 11A2). Khối không có trong form —
   * ô tự điền `formGrade` từ trường `parent` của mục con.
   */
  readonly classControl = new FormControl<number | null>(112);
  /** App zoneless: đọc giá trị form qua signal để template cập nhật. */
  readonly classControlValue = toSignal(this.classControl.valueChanges, {
    initialValue: this.classControl.value,
  });
  readonly formGrade = signal<number | null>(null);
  readonly formClassLabel = computed(
    () => CLASS_OPTIONS.find((o) => o.value === this.classControlValue())?.label ?? '—',
  );

  /** Giả lập API trả về hồ sơ học sinh khác: chỉ có mã lớp 12A1. */
  loadOtherStudent(): void {
    this.classControl.setValue(121);
  }

  resetForm(): void {
    this.classControl.reset(112);
  }

  // ── 5. Tìm ở danh sách cha ───────────────────────────────────────
  readonly province = signal<string | null>(null);
  readonly district = signal<string | null>(null);

  // ── 4. Tìm trong panel ──────────────────────────────────────────────
  readonly panelProvince = signal<string | null>('HN');
  readonly panelDistrict = signal<string | null>(null);
  readonly panelGrade = signal<number | null>(null);
  readonly panelClass = signal<number | null>(null);

  // ── 8. Không tự mở danh sách con ─────────────────────────────────
  readonly manualGrade = signal<number | null>(null);
  readonly manualClass = signal<number | null>(null);

  // ── 9. Chọn nhiều lớp (multiple) ─────────────────────────────────
  /**
   * Giao một đề thi thử cho NHIỀU lớp cùng khối: form chỉ lưu mảng mã lớp
   * `[121, 123]` (12A1, 12D1) — Khối 12 tự điền từ mục ĐẦU TIÊN tra ra được.
   * `nonNullable`: `reset()` về mảng ban đầu chứ không về `null`.
   */
  readonly assignControl = new FormControl<number[]>([121, 123], { nonNullable: true });
  readonly assignControlValue = toSignal(this.assignControl.valueChanges, {
    initialValue: this.assignControl.value,
  });
  readonly assignGrade = signal<number | null>(null);
  /** Mảng hiện đúng dạng `[121, 123]` để thấy giá trị form là MẢNG. */
  readonly assignValueText = computed(() => `[${(this.assignControlValue() ?? []).join(', ')}]`);
  readonly assignLabels = computed(
    () =>
      (this.assignControlValue() ?? [])
        .map((v) => CLASS_OPTIONS.find((o) => o.value === v)?.label ?? `${v}`)
        .join(', ') || '—',
  );

  /** Giả lập API trả về một đề khác, đã giao cho 10A1 và 10A3 — Khối tự nhảy sang 10. */
  loadOtherAssignment(): void {
    this.assignControl.setValue([101, 103]);
  }

  resetAssignment(): void {
    this.assignControl.reset([121, 123]);
  }

  // ── 10. Chọn nhiều bật/tắt ───────────────────────────────────────
  readonly switchMultiple = signal(false);
  /**
   * Có `multipleToggle` thì giá trị form LUÔN là mảng mã lớp, ở cả hai chế độ —
   * khai một kiểu `number[]`. Ghi `102` trần cũng được (ô bọc thành `[102]`),
   * nhưng form vẫn giữ `102` cho tới thao tác kế tiếp, nên khởi tạo bằng mảng.
   */
  readonly switchControl = new FormControl<number[]>([102], { nonNullable: true });
  readonly switchControlValue = toSignal(this.switchControl.valueChanges, {
    initialValue: this.switchControl.value,
  });
  readonly switchValueJson = computed(() => JSON.stringify(this.switchControlValue()));
  readonly switchGrade = signal<number | null>(null);

  // ── 11. Mục "Tất cả lớp" loại trừ ────────────────────────────────
  readonly allGrade = signal<number | null>(12);
  /**
   * Chỉ dựng MỘT mục "Tất cả lớp" cho khối đang chọn. Rải một mục `value: null`
   * vào mọi khối thì `[null]` tra ra mục của Khối 10 trước, và ô tự điền cha
   * kéo Khối về 10.
   */
  readonly allClassOptions = computed<CascadeOption[]>(() => {
    const grade = this.allGrade();
    return grade === null
      ? CLASS_OPTIONS
      : [{ label: 'Tất cả lớp', value: null, parent: grade }, ...CLASS_OPTIONS];
  });
  readonly allClasses = signal<(number | null)[]>([null]);
  readonly allClassesJson = computed(() => JSON.stringify(this.allClasses()));

  // ── Mã mẫu ───────────────────────────────────────────────────────
  readonly basicHtml = `<ol-cascade-select
  label="Lớp"
  [required]="true"
  [floatingLabel]="true"
  parentAriaLabel="Khối"
  parentPlaceholder="Khối"
  placeholder="Chọn lớp"
  [parentOptions]="gradeOptions"
  [options]="classOptions"
  [(parentValue)]="grade"
  [(value)]="classId"
  (parentChange)="onGradeChange($event)"
/>

<p class="text-sm text-body">
  Khối: {{ grade() ?? '—' }} · Mã lớp: {{ classId() ?? '—' }}
</p>`;

  readonly basicTs = `import { Component, signal } from '@angular/core';
import { OlCascadeSelect, type CascadeOption } from '@edmicro/olkit/cascade-select';

@Component({
  selector: 'app-exam-room-class',
  standalone: true,
  imports: [OlCascadeSelect],
  templateUrl: './exam-room-class.component.html',
})
export class ExamRoomClassComponent {
  readonly gradeOptions: CascadeOption[] = [
    { label: 'Khối 10', value: 10 },
    { label: 'Khối 11', value: 11 },
    { label: 'Khối 12', value: 12 },
  ];

  // Mọi lớp của mọi khối — mỗi lớp mang khối của nó ở trường "parent".
  readonly classOptions: CascadeOption[] = [
    { label: '10A1', value: 101, parent: 10 },
    { label: '10A2', value: 102, parent: 10 },
    { label: '11A1', value: 111, parent: 11 },
    { label: '11A2', value: 112, parent: 11 },
    { label: '12A1', value: 121, parent: 12 },
    { label: '12D2 (đã đủ sĩ số)', value: 124, parent: 12, disabled: true },
  ];

  // Chọn sẵn Khối 10 / 10A2.
  readonly grade = signal<number | null>(10);
  readonly classId = signal<number | null>(102);

  // Chỉ phát khi NGƯỜI DÙNG chọn khối; lớp đã chọn bị xoá theo.
  onGradeChange(grade: number): void {
    console.log('Đổi sang khối', grade);
  }
}`;

  readonly reactiveHtml = `<ol-cascade-select
  label="Lớp đang học"
  parentAriaLabel="Khối"
  [parentOptions]="gradeOptions"
  [options]="classOptions"
  [formControl]="classControl"
  [(parentValue)]="grade"
/>

<p class="text-sm text-body">
  Giá trị form: {{ classId() }} · Khối tự điền: {{ grade() }}
</p>

<button type="button" (click)="loadOtherStudent()">Nạp hồ sơ khác (lớp 12A1)</button>
<button type="button" (click)="resetForm()">Đặt lại (lớp 11A2)</button>`;

  readonly reactiveTs = `import { Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { OlCascadeSelect, type CascadeOption } from '@edmicro/olkit/cascade-select';

@Component({
  selector: 'app-student-profile-form',
  standalone: true,
  imports: [ReactiveFormsModule, OlCascadeSelect],
  templateUrl: './student-profile-form.component.html',
})
export class StudentProfileFormComponent {
  readonly gradeOptions: CascadeOption[] = [
    { label: 'Khối 10', value: 10 },
    { label: 'Khối 11', value: 11 },
    { label: 'Khối 12', value: 12 },
  ];
  readonly classOptions: CascadeOption[] = [
    { label: '11A2', value: 112, parent: 11 },
    { label: '12A1', value: 121, parent: 12 },
    // ...
  ];

  // Hồ sơ chỉ lưu MÃ LỚP. Khối không nằm trong form —
  // ô tự điền nó từ trường "parent" của lớp 112.
  readonly classControl = new FormControl<number | null>(112);

  readonly grade = signal<number | null>(null); // -> 11 sau khi dựng

  // App zoneless: đọc giá trị form qua signal để template cập nhật.
  readonly classId = toSignal(this.classControl.valueChanges, {
    initialValue: this.classControl.value,
  });

  loadOtherStudent(): void {
    // Chỉ cần ghi mã lớp — khối tự nhảy sang 12.
    this.classControl.setValue(121);
  }

  resetForm(): void {
    this.classControl.reset(112);
  }
}`;

  readonly searchHtml = `<ol-cascade-select
  label="Quận / Huyện nơi dự thi"
  parentAriaLabel="Tỉnh / Thành phố"
  parentPlaceholder="Tỉnh / TP"
  placeholder="Chọn quận / huyện"
  [parentSearchable]="true"
  parentKey="province"
  [parentOptions]="provinceOptions"
  [options]="districtOptions"
  [(parentValue)]="province"
  [(value)]="district"
/>`;

  readonly searchTs = `import { Component, signal } from '@angular/core';
import { OlCascadeSelect, type CascadeOption } from '@edmicro/olkit/cascade-select';

@Component({
  selector: 'app-exam-location',
  standalone: true,
  imports: [OlCascadeSelect],
  templateUrl: './exam-location.component.html',
})
export class ExamLocationComponent {
  readonly provinceOptions: CascadeOption[] = [
    { label: 'Hà Nội', value: 'HN' },
    { label: 'TP. Hồ Chí Minh', value: 'HCM' },
    { label: 'Đà Nẵng', value: 'DN' },
    { label: 'Thanh Hoá', value: 'TH' },
    // ...
  ];

  // Mục con mang mã tỉnh ở trường "province" -> parentKey="province".
  readonly districtOptions: CascadeOption[] = [
    { label: 'Cầu Giấy', value: 'HN-CG', province: 'HN' },
    { label: 'Hải Châu', value: 'DN-HC', province: 'DN' },
    { label: 'Sầm Sơn', value: 'TH-SS', province: 'TH' },
    // ...
  ];

  readonly province = signal<string | null>(null);
  readonly district = signal<string | null>(null);
}`;

  readonly floatingHtml = `<!-- Có giá trị: nhãn nổi lên viền / hàng trên -->
<ol-cascade-select label="Lớp" [required]="true" [floatingLabel]="true" floatingVariant="outlined" [parentOptions]="gradeOptions" [options]="classOptions" [parentValue]="10" [value]="102" />
<ol-cascade-select label="Lớp" [required]="true" [floatingLabel]="true" floatingVariant="filled" [parentOptions]="gradeOptions" [options]="classOptions" [parentValue]="10" [value]="102" />
<ol-cascade-select label="Lớp" [required]="true" [floatingLabel]="true" floatingVariant="standard" [parentOptions]="gradeOptions" [options]="classOptions" [parentValue]="10" [value]="102" />

<!-- Trống: nhãn nằm yên đè lên chữ bên cha, hai placeholder ẩn -->
<ol-cascade-select label="Lớp" [required]="true" [floatingLabel]="true" floatingVariant="outlined" [parentOptions]="gradeOptions" [options]="classOptions" />`;

  readonly floatingTs = `import { Component } from '@angular/core';
import { OlCascadeSelect, type CascadeOption } from '@edmicro/olkit/cascade-select';

@Component({
  selector: 'app-cascade-floating',
  standalone: true,
  imports: [OlCascadeSelect],
  templateUrl: './cascade-floating.component.html',
})
export class CascadeFloatingComponent {
  readonly gradeOptions: CascadeOption[] = [
    { label: 'Khối 10', value: 10 },
    { label: 'Khối 11', value: 11 },
    { label: 'Khối 12', value: 12 },
  ];
  readonly classOptions: CascadeOption[] = [
    { label: '10A1', value: 101, parent: 10 },
    { label: '10A2', value: 102, parent: 10 },
    // ...
  ];
}`;

  readonly panelSearchHtml = `<!-- Icon kính lúp mặc định ở đầu ô tìm -->
<ol-cascade-select
  label="Quận / Huyện nơi dự thi"
  parentAriaLabel="Tỉnh / Thành phố"
  searchPosition="panel"
  [parentSearchable]="true"
  [searchable]="true"
  parentKey="province"
  [parentOptions]="provinceOptions"
  [options]="districtOptions"
  [(parentValue)]="province"
  [(value)]="district"
/>

<!-- Chữ "Lọc:" thay icon: phải đặt searchIcon="" thì searchPrefix mới hiện -->
<ol-cascade-select
  label="Lớp"
  parentAriaLabel="Khối"
  searchPosition="panel"
  [parentSearchable]="true"
  [searchable]="true"
  searchIcon=""
  searchPrefix="Lọc:"
  searchPlaceholder="Tên lớp, ví dụ 11a7, 10 ly hoa"
  [parentOptions]="gradeOptions"
  [options]="classOptions"
  [(parentValue)]="grade"
  [(value)]="classId"
/>`;

  readonly panelSearchTs = `import { Component, signal } from '@angular/core';
import { OlCascadeSelect, type CascadeOption } from '@edmicro/olkit/cascade-select';

@Component({
  selector: 'app-cascade-panel-search',
  standalone: true,
  imports: [OlCascadeSelect],
  templateUrl: './cascade-panel-search.component.html',
})
export class CascadePanelSearchComponent {
  readonly provinceOptions: CascadeOption[] = [/* Hà Nội, TP. Hồ Chí Minh, Đà Nẵng, ... */];
  readonly districtOptions: CascadeOption[] = [/* { label: 'Cầu Giấy', value: 'HN-CG', province: 'HN' }, ... */];

  // 14 lớp mỗi khối (A1–A10, D1–D4) + vài lớp chuyên. Tìm mặc định khớp theo
  // từ / chữ cái đầu: "10 ly hoa" → 10 LÝ - HÓA, "12 sn" → 12 SONG NGỮ.
  readonly gradeOptions: CascadeOption[] = [/* Khối 10–12 */];
  readonly classOptions: CascadeOption[] = [
    ...[10, 11, 12].flatMap((grade) =>
      ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10', 'D1', 'D2', 'D3', 'D4'].map(
        (suffix, i) => ({ label: grade + suffix, value: grade * 100 + i + 1, parent: grade }),
      ),
    ),
    { label: '10 LÝ - HÓA', value: 1015, parent: 10 },
    { label: '10 TOÁN - TIN', value: 1016, parent: 10 },
    { label: '12 SONG NGỮ', value: 1215, parent: 12 },
    { label: '12 SINH', value: 1216, parent: 12 },
  ];

  readonly province = signal<string | null>('HN');
  readonly district = signal<string | null>(null);
  readonly grade = signal<number | null>(null);
  readonly classId = signal<number | null>(null);
}`;

  readonly sizesHtml = `<ol-cascade-select size="sm" label="Lớp (sm)" [parentOptions]="gradeOptions" [options]="classOptions" [parentValue]="10" [value]="102" />
<ol-cascade-select size="base" label="Lớp (base)" [parentOptions]="gradeOptions" [options]="classOptions" [parentValue]="10" [value]="102" />
<ol-cascade-select size="lg" label="Lớp (lg)" [parentOptions]="gradeOptions" [options]="classOptions" [parentValue]="10" [value]="102" />
<ol-cascade-select size="xl" label="Lớp (xl)" [parentOptions]="gradeOptions" [options]="classOptions" [parentValue]="10" [value]="102" />`;

  readonly sizesTs = `import { Component } from '@angular/core';
import { OlCascadeSelect, type CascadeOption } from '@edmicro/olkit/cascade-select';

@Component({
  selector: 'app-cascade-sizes',
  standalone: true,
  imports: [OlCascadeSelect],
  templateUrl: './cascade-sizes.component.html',
})
export class CascadeSizesComponent {
  readonly gradeOptions: CascadeOption[] = [{ label: 'Khối 10', value: 10 } /* ... */];
  readonly classOptions: CascadeOption[] = [{ label: '10A2', value: 102, parent: 10 } /* ... */];
}`;

  readonly statesHtml = `<!-- Lỗi: chưa chọn lớp -->
<ol-cascade-select
  label="Lớp dự thi thử"
  [required]="true"
  state="error"
  helperText="Chọn lớp để xếp phòng thi thử THPT."
  [parentOptions]="gradeOptions"
  [options]="classOptions"
  [parentValue]="12"
/>

<!-- Thành công -->
<ol-cascade-select
  label="Lớp dự thi thử"
  state="success"
  helperText="Đã xếp 12A1 vào phòng thi số 3."
  [parentOptions]="gradeOptions"
  [options]="classOptions"
  [value]="121"
/>

<!-- Vô hiệu -->
<ol-cascade-select
  label="Lớp (đã chốt hồ sơ)"
  [disabled]="true"
  helperText="Hồ sơ đã nộp — liên hệ giáo viên chủ nhiệm để đổi lớp."
  [parentOptions]="gradeOptions"
  [options]="classOptions"
  [value]="112"
/>`;

  readonly statesTs = `import { Component } from '@angular/core';
import { OlCascadeSelect, type CascadeOption } from '@edmicro/olkit/cascade-select';

@Component({
  selector: 'app-cascade-states',
  standalone: true,
  imports: [OlCascadeSelect],
  templateUrl: './cascade-states.component.html',
})
export class CascadeStatesComponent {
  readonly gradeOptions: CascadeOption[] = [/* Khối 10–12 */];
  readonly classOptions: CascadeOption[] = [/* 10A1 ... 12D2 */];
}`;

  readonly manualHtml = `<ol-cascade-select
  label="Lớp chủ nhiệm"
  parentAriaLabel="Khối"
  [autoOpenChild]="false"
  [parentOptions]="gradeOptions"
  [options]="classOptions"
  [(parentValue)]="grade"
  [(value)]="classId"
/>`;

  readonly manualTs = `import { Component, signal } from '@angular/core';
import { OlCascadeSelect, type CascadeOption } from '@edmicro/olkit/cascade-select';

@Component({
  selector: 'app-homeroom-class',
  standalone: true,
  imports: [OlCascadeSelect],
  templateUrl: './homeroom-class.component.html',
})
export class HomeroomClassComponent {
  readonly gradeOptions: CascadeOption[] = [/* Khối 10–12 */];
  readonly classOptions: CascadeOption[] = [/* 10A1 ... 12D2 */];

  readonly grade = signal<number | null>(null);
  readonly classId = signal<number | null>(null);
}`;

  readonly multipleHtml = `<ol-cascade-select
  label="Giao đề cho các lớp"
  parentAriaLabel="Khối"
  placeholder="Chọn lớp"
  [multiple]="true"
  [parentOptions]="gradeOptions"
  [options]="classOptions"
  [formControl]="assignControl"
  [(parentValue)]="grade"
/>

<p class="text-sm text-body">
  Giá trị form: [{{ classIds().join(', ') }}] · Khối tự điền: {{ grade() }}
</p>

<button type="button" (click)="loadOtherAssignment()">Nạp đề khác (10A1, 10A3)</button>
<button type="button" (click)="resetAssignment()">Đặt lại (12A1, 12D1)</button>`;

  readonly multipleTs = `import { Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { OlCascadeSelect, type CascadeOption } from '@edmicro/olkit/cascade-select';

@Component({
  selector: 'app-mock-exam-assign',
  standalone: true,
  imports: [ReactiveFormsModule, OlCascadeSelect],
  templateUrl: './mock-exam-assign.component.html',
})
export class MockExamAssignComponent {
  readonly gradeOptions: CascadeOption[] = [
    { label: 'Khối 10', value: 10 },
    { label: 'Khối 11', value: 11 },
    { label: 'Khối 12', value: 12 },
  ];
  readonly classOptions: CascadeOption[] = [
    { label: '10A1', value: 101, parent: 10 },
    { label: '10A3', value: 103, parent: 10 },
    { label: '12A1', value: 121, parent: 12 },
    { label: '12D1', value: 123, parent: 12 },
    // ...
  ];

  // multiple bật thì giá trị form là MẢNG mã lớp ([] khi chưa chọn).
  // Khối không nằm trong form — ô tự điền nó từ lớp đầu tiên tra ra được.
  // nonNullable: reset() về mảng ban đầu, không về null.
  readonly assignControl = new FormControl<number[]>([121, 123], { nonNullable: true });

  readonly grade = signal<number | null>(null); // -> 12 sau khi dựng

  // App zoneless: đọc giá trị form qua signal để template cập nhật.
  readonly classIds = toSignal(this.assignControl.valueChanges, {
    initialValue: this.assignControl.value,
  });

  loadOtherAssignment(): void {
    // Chỉ cần ghi mảng mã lớp — khối tự nhảy sang 10.
    this.assignControl.setValue([101, 103]);
  }

  resetAssignment(): void {
    this.assignControl.reset([121, 123]);
  }
}`;

  readonly switchHtml = `<!-- Công tắc "Chọn nhiều" (không chữ) nằm TRONG ô Lớp, ngay trước nút ✕ / mũi tên ⌄ (ô Khối không có) -->
<ol-cascade-select
  label="Giao bài luyện tập cho lớp"
  parentAriaLabel="Khối"
  placeholder="Chọn lớp"
  [multipleToggle]="true"
  [(multiple)]="multiple"
  [parentOptions]="gradeOptions"
  [options]="classOptions"
  [formControl]="classControl"
  [(parentValue)]="grade"
/>

<!-- Giá trị form luôn là MẢNG, công tắc chỉ đổi số phần tử -->
<p>multiple: {{ multiple() }}</p>
<p>Giá trị form: {{ classValueJson() }}</p>`;

  readonly switchTs = `import { Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { OlCascadeSelect, type CascadeOption } from '@edmicro/olkit/cascade-select';

@Component({
  selector: 'app-practice-assign',
  standalone: true,
  imports: [ReactiveFormsModule, OlCascadeSelect],
  templateUrl: './practice-assign.component.html',
})
export class PracticeAssignComponent {
  readonly gradeOptions: CascadeOption[] = [
    { label: 'Khối 10', value: 10 },
    { label: 'Khối 11', value: 11 },
    { label: 'Khối 12', value: 12 },
  ];
  readonly classOptions: CascadeOption[] = [
    { label: '10A1', value: 101, parent: 10 },
    { label: '10A2', value: 102, parent: 10 },
    { label: '10A3', value: 103, parent: 10 },
    // ...
  ];

  // Công tắc trong ô Lớp ghi ngược ra đây qua [(multiple)].
  readonly multiple = signal(false);

  // Có multipleToggle thì giá trị form LUÔN là mảng mã lớp, ở cả hai chế độ:
  // chọn một -> [102] (tối đa một phần tử); bấm ✕ hay đổi Khối -> [].
  // Bật công tắc: giữ nguyên mảng. Tắt: giữ lớp ĐẦU ([102, 103] -> [102]).
  // Ghi 102 trần vào form cũng được (ô bọc thành [102]), nhưng khai một kiểu
  // mảng cho gọn — form không còn phải nhận hai dạng.
  readonly classControl = new FormControl<number[]>([102], { nonNullable: true });

  readonly grade = signal<number | null>(null); // -> 10 sau khi dựng

  // App zoneless: đọc giá trị form qua signal để template cập nhật.
  readonly classValue = toSignal(this.classControl.valueChanges, {
    initialValue: this.classControl.value,
  });
  readonly classValueJson = computed(() => JSON.stringify(this.classValue()));
}`;

  readonly allHtml = `<!-- Mục "Tất cả lớp" mang value: null — LOẠI TRỪ mọi lớp khác -->
<ol-cascade-select
  label="Xem bảng điểm thi thử"
  parentAriaLabel="Khối"
  placeholder="Chọn lớp"
  [multiple]="true"
  [parentOptions]="gradeOptions"
  [options]="classOptions()"
  [(parentValue)]="grade"
  [(value)]="classIds"
/>

<p>value: {{ classIdsJson() }}</p>`;

  readonly allTs = `import { Component, computed, signal } from '@angular/core';
import { OlCascadeSelect, type CascadeOption } from '@edmicro/olkit/cascade-select';

const CLASSES: CascadeOption[] = [
  { label: '12A1', value: 121, parent: 12 },
  { label: '12A2', value: 122, parent: 12 },
  { label: '12D1', value: 123, parent: 12 },
  // ...
];

@Component({
  selector: 'app-score-filter',
  standalone: true,
  imports: [OlCascadeSelect],
  templateUrl: './score-filter.component.html',
})
export class ScoreFilterComponent {
  readonly gradeOptions: CascadeOption[] = [/* Khối 10 ... Khối 12 */];
  readonly grade = signal<number | null>(12);

  // Chỉ MỘT mục "Tất cả lớp", gắn vào khối đang chọn: nhiều mục cùng
  // value null thì [null] tra ra mục của khối đầu tiên, ô tự điền cha
  // sẽ kéo Khối về khối đó.
  readonly classOptions = computed<CascadeOption[]>(() => {
    const grade = this.grade();
    return grade === null
      ? CLASSES
      : [{ label: 'Tất cả lớp', value: null, parent: grade }, ...CLASSES];
  });

  // [null] = "Tất cả lớp"; [] = chưa chọn gì.
  // Đang [null] mà chọn 12A1 -> [121]; chọn lại "Tất cả lớp" -> [null].
  readonly classIds = signal<(number | null)[]>([null]);
  readonly classIdsJson = computed(() => JSON.stringify(this.classIds()));
}`;

  // ── Playground ───────────────────────────────────────────────────
  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'label', type: 'text', value: 'Lớp', default: '' },
    // Mặc định dựng đúng ảnh thiết kế: nhãn nổi viền, "Lớp *", Khối 10 / 10A2.
    { name: 'floatingLabel', type: 'boolean', value: true, default: false },
    {
      name: 'floatingVariant',
      type: 'select',
      options: ['outlined', 'filled', 'standard'],
      value: 'outlined',
      default: 'outlined',
    },
    {
      name: 'size',
      type: 'select',
      options: ['sm', 'base', 'lg', 'xl'],
      value: 'base',
      default: 'base',
    },
    {
      name: 'state',
      type: 'select',
      options: ['default', 'error', 'success'],
      value: 'default',
      default: 'default',
    },
    { name: 'searchable', type: 'boolean', value: true, default: true },
    { name: 'parentSearchable', type: 'boolean', value: false, default: false },
    { name: 'clearable', type: 'boolean', value: true, default: true },
    { name: 'disabled', type: 'boolean', value: false, default: false },
    { name: 'required', type: 'boolean', value: true, default: false },
    { name: 'autoOpenChild', type: 'boolean', value: true, default: true },
    {
      name: 'multiple',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Chọn nhiều Lớp (chỉ bên con); value thành mảng',
      twoWayWhen: 'multipleToggle',
    },
    {
      name: 'multipleToggle',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Công tắc "Chọn nhiều" trong ô Lớp; bấm là ghi ngược ra multiple',
    },
    {
      name: 'multipleToggleText',
      type: 'text',
      value: 'Chọn nhiều',
      default: 'Chọn nhiều',
      hint: 'aria-label của công tắc',
    },
    {
      name: 'multipleToggleTooltip',
      type: 'text',
      value: 'Bật để chọn nhiều mục cùng lúc',
      default: 'Bật để chọn nhiều mục cùng lúc',
      hint: 'Tooltip khi rê chuột lên công tắc',
    },
    /**
     * `number` chứ không `select`: ô `<select>` của playground trả CHUỖI
     * ("11"), mà giá trị Khối trong dữ liệu là SỐ — so `===` không khớp, ô
     * hiện "11" trần và danh sách Lớp rỗng.
     */
    {
      name: 'parentValue',
      label: 'parentValue (Khối)',
      type: 'number',
      value: 10,
      min: 10,
      max: 12,
    },
    {
      name: 'searchPosition',
      type: 'select',
      options: ['inline', 'panel'],
      value: 'inline',
      default: 'inline',
    },
    {
      name: 'searchIcon',
      type: 'text',
      value: 'magnifer',
      default: 'magnifer',
      hint: 'Chỉ hiện khi searchPosition = panel. Để trống thì dùng searchPrefix.',
    },
    {
      name: 'searchPrefix',
      type: 'text',
      value: '',
      default: '',
      hint: 'Chỉ hiện khi searchIcon trống, ví dụ "Lọc:".',
    },
    { name: 'helperText', type: 'text', value: '', default: '' },
    { name: 'parentAriaLabel', type: 'text', value: 'Khối', default: '' },
    { name: 'parentPlaceholder', type: 'text', value: 'Chọn...', default: 'Chọn...' },
    { name: 'placeholder', type: 'text', value: 'Chọn lớp', default: 'Chọn...' },
    { name: 'searchPlaceholder', type: 'text', value: 'Tìm kiếm...', default: 'Tìm kiếm...' },
    { name: 'emptyText', type: 'text', value: 'Không có dữ liệu', default: 'Không có dữ liệu' },
    // Ba khoá dưới phải khớp dữ liệu của bản xem trước (label · value · parent);
    // đổi đi thì danh sách rỗng — đúng là điều chúng làm.
    { name: 'parentKey', type: 'text', value: 'parent', default: 'parent' },
    { name: 'labelKey', type: 'text', value: 'label', default: 'label' },
    { name: 'valueKey', type: 'text', value: 'value', default: 'value' },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay — lệch nhau thì khoá thiếu ra
   * `undefined` và đè mất giá trị mặc định của input (BUG-009).
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );

  /**
   * Lớp đi kèm Khối đang chọn ở playground (10 → 10A2, 11 → 11A2, 12 → 12A1).
   * Suy từ `parentValue` thay vì một control riêng: hai control độc lập cho
   * phép dựng cặp lệch "Khối 11 | 10A2".
   *
   * Bật `multiple` hay `multipleToggle` thì bọc thành mảng (`[102]`): khi đó
   * `[(value)]` coi giá trị không phải mảng là `[]` (chỉ `writeValue` của form
   * mới tự bọc), để số trần thì bên Lớp trống trơn.
   */
  private pgDefaultClass(state: Record<string, string | number | boolean>): unknown {
    const v = { 10: 102, 11: 112, 12: 121 }[state['parentValue'] as 10 | 11 | 12] ?? null;
    return reshapeForMultiple(v, this.pgShape(state));
  }

  private pgShape(state: Record<string, string | number | boolean>): MultipleShape {
    return {
      multiple: state['multiple'] === true,
      multipleToggle: state['multipleToggle'] === true,
    };
  }

  /** Hai chiều với ô xem trước — giữ lựa chọn của người dùng khi đổi control khác. */
  readonly pgClassValue = signal<unknown>(this.pgDefaultClass(this.pgState()));

  /**
   * Chỉ control của playground mới đổi `pgClassValue`: đổi Khối thì nạp lớp đi
   * kèm, đổi `multiple` / `multipleToggle` thì đổi dạng giá trị đang có. Công
   * tắc trong ô Lớp đã tự ghi đúng dạng — `onPgMultipleChange` ghi trước vào
   * `pgState`, nên lần `stateChange` theo sau không thấy `multiple` đổi
   * (mà có chạy lại thì `reshapeForMultiple` cũng giữ nguyên, không ra `[[102]]`).
   */
  onPgStateChange(next: Record<string, string | number | boolean>): void {
    const prev = this.pgState();
    this.pgState.set(next);
    if (next['parentValue'] !== prev['parentValue']) {
      this.pgClassValue.set(this.pgDefaultClass(next));
    } else if (
      next['multiple'] !== prev['multiple'] ||
      next['multipleToggle'] !== prev['multipleToggle']
    ) {
      this.pgClassValue.update((v) => reshapeForMultiple(v, this.pgShape(next)));
    }
  }

  /** Công tắc trong ô Lớp vừa lật `multiple`: chỉ đồng bộ control, không đụng giá trị. */
  onPgMultipleChange(on: boolean, pg: DocPlaygroundComponent): void {
    this.pgState.update((s) => ({ ...s, multiple: on }));
    pg.setValue('multiple', on);
  }

  // ── API ──────────────────────────────────────────────────────────
  readonly apiProperties: DocApiProperty[] = [
    {
      name: 'parentOptions',
      type: 'CascadeOption[]',
      default: '[]',
      description: 'Danh sách cha, ví dụ các Khối hoặc Tỉnh / Thành phố.',
    },
    {
      name: 'options',
      type: 'CascadeOption[]',
      default: '[]',
      description:
        'TOÀN BỘ mục con của mọi cha (mọi Lớp của mọi Khối). Ô tự lọc theo `parentValue` qua trường `parentKey`. Chưa chọn cha thì danh sách con rỗng.',
    },
    {
      name: 'parentKey',
      type: 'string',
      default: "'parent'",
      description:
        'Tên trường trên mục con chứa giá trị cha, ví dụ `{ label: "10A2", value: 102, parent: 10 }`.',
    },
    {
      name: 'labelKey',
      type: 'string',
      default: "'label'",
      description: 'Trường dùng làm nhãn hiển thị — áp cho cả danh sách cha lẫn con.',
    },
    {
      name: 'valueKey',
      type: 'string',
      default: "'value'",
      description: 'Trường dùng làm giá trị — áp cho cả danh sách cha lẫn con.',
    },
    {
      name: 'parentValue',
      type: 'model<any>',
      default: 'null',
      description:
        'Giá trị cha, hai chiều qua `[(parentValue)]`. KHÔNG đi qua form. Tự được điền khi chỉ có giá trị con (form sửa chỉ lưu mã lớp). Bật `multiple` thì điền theo giá trị ĐẦU TIÊN trong mảng tra ra được mục con.',
    },
    {
      name: 'value',
      type: 'model<any>',
      default: 'null',
      description:
        'Giá trị con, hai chiều qua `[(value)]`. Đây cũng là giá trị ControlValueAccessor báo lên `formControl` / `formControlName`. Bị xoá khi người dùng chọn một cha khác (chọn lại đúng cha cũ thì giữ nguyên). Là MẢNG giá trị con khi bật `multiple` HOẶC `multipleToggle`: `[]` là chưa chọn (form ghi `null` cũng về `[]`), đổi cha thì về `[]`. Có `multipleToggle` thì kể cả đơn chọn cũng là mảng tối đa một phần tử — `[102]`, hay `[null]` khi chọn mục "Tất cả" mang `value: null`. Không có cả hai thì là một giá trị, `null` khi chưa chọn.',
    },
    {
      name: 'multiple',
      type: 'model<boolean>',
      default: 'false',
      description:
        'Chọn NHIỀU mục con — chỉ bên con, bên cha vẫn chọn một. Bật thì `value` / giá trị form là mảng, mỗi lựa chọn là một chip có nút × để gỡ (Backspace khi ô tìm trống gỡ chip cuối). Bấm hoặc Enter trên một mục là bật/tắt nó, panel GIỮ MỞ và chữ đang tìm không bị xoá. Mục con có giá trị rỗng (thường là "Tất cả", `value: null`) LOẠI TRỪ các mục khác: chọn nó thì giá trị thành `[null]`; đang có nó mà chọn một mục thường thì nó bị bỏ (`[null]` → `[121]`); bấm lại "Tất cả" khi đang `[null]` thì về `[]`. Hai chiều: `[(multiple)]` — công tắc `multipleToggle` ghi ngược ra đây; `[multiple]="true"` vẫn chạy như cũ. Không có `multipleToggle` mà tự đổi `[multiple]` bằng mã thì component KHÔNG đổi dạng `value` — tự ghi giá trị đúng kiểu (mảng khi bật, một giá trị hoặc `null` khi tắt).',
    },
    {
      name: 'multipleToggle',
      type: 'boolean',
      default: 'false',
      description:
        'Hiện một công tắc nhỏ không chữ NGAY TRONG trigger CON (Lớp) — sau giá trị / placeholder / chip, trước nút ✕ / mũi tên ⌄; trigger cha không có — để người dùng tự bật/tắt đa chọn. Bấm công tắc không mở hay đóng panel (đổi được cả khi panel đóng); Tab tới được, Space / Enter để bật/tắt. Có input này thì giá trị con / giá trị form LUÔN là MẢNG ở cả hai chế độ, nên `FormControl` chỉ cần khai một kiểu mảng. Đơn chọn: tối đa một phần tử — chọn ghi `[v]` (cả mục "Tất cả" `value: null` → `[null]`, ô hiện nhãn và nút ✕), nút ✕ hay đổi cha ghi `[]`. Bật công tắc: giữ nguyên mảng, panel giữ mở. Tắt: chỉ giữ mục ĐẦU (`[a, b]` → `[a]`), lần chọn kế tiếp đóng panel. Form ghi vào giá trị trần cũng được: rỗng → `[]`, `v` → `[v]`; đơn chọn mà ghi mảng thì cắt còn phần tử đầu. Riêng `[(value)]` không qua form nên phải tự khởi tạo bằng mảng. Dùng kèm `[(multiple)]` để biết chế độ hiện tại.',
    },
    {
      name: 'multipleToggleText',
      type: 'string',
      default: "'Chọn nhiều'",
      description:
        '`aria-label` của công tắc `multipleToggle` — không hiện thành chữ trên giao diện, chỉ để trình đọc màn hình đọc.',
    },
    {
      name: 'multipleToggleTooltip',
      type: 'string',
      default: "'Bật để chọn nhiều mục cùng lúc'",
      description: 'Tooltip hiện khi rê chuột lên công tắc.',
    },
    {
      name: 'disabled',
      type: 'model<boolean>',
      default: 'false',
      description:
        'Vô hiệu cả hai bên. Form đặt qua `setDisabledState` (`control.disable()`), hoặc bind thẳng `[disabled]="true"`.',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description: 'Nhãn phía trên khung ô, ví dụ "Lớp". Cũng là tên trợ năng của trigger con.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description:
        'Hiện dấu * cạnh nhãn và đặt `aria-required`. Viết `[required]="true"` — thuộc tính trần không qua được kiểm tra template chặt.',
    },
    {
      name: 'helperText',
      type: 'string',
      default: "''",
      description: 'Dòng gợi ý dưới ô; đổi màu theo `state` và được nối vào `aria-describedby`.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description: 'Tên trợ năng của cả ô khi không có `label`; cũng là tên của trigger con.',
    },
    {
      name: 'parentAriaLabel',
      type: 'string',
      default: "''",
      description:
        'Tên trợ năng của trigger CHA, ví dụ "Khối". Bỏ trống thì suy từ `label`/`ariaLabel` thành "Lớp (cấp trên)".',
    },
    {
      name: 'size',
      type: "'sm' | 'base' | 'lg' | 'xl'",
      default: "'base'",
      description: 'Chiều cao, cỡ chữ và lề trong — lấy từ thang cỡ chung của ô nhập.',
    },
    {
      name: 'state',
      type: "'default' | 'error' | 'success'",
      default: "'default'",
      description: 'Màu viền, nền, vòng focus và màu `helperText`.',
    },
    {
      name: 'floatingLabel',
      type: 'boolean',
      default: 'false',
      description:
        'Nhãn nổi: `label` nằm TRONG khung, nổi lên khi focus, mở danh sách hoặc đã có lựa chọn (cha HOẶC con). Nằm yên thì đứng đúng chỗ chữ của trigger cha và hai placeholder bị ẩn. Giữ nhãn ngắn — trigger cha lúc nằm yên chỉ rộng bằng `parentPlaceholder`.',
    },
    {
      name: 'floatingVariant',
      type: "'outlined' | 'filled' | 'standard'",
      default: "'outlined'",
      description:
        'Kiểu nhãn nổi (Figma Bordered / With background / Default). `outlined` khoét nhãn vào viền trên; `filled` và `standard` thêm một hàng nhãn 20px phía trên khung. Chỉ có tác dụng khi `floatingLabel` bật. Kiểu `FloatingVariant` không được xuất lại từ entry này.',
    },
    {
      name: 'parentPlaceholder',
      type: 'string',
      default: "'Chọn...'",
      description: 'Chữ hiện ở bên cha khi chưa chọn.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "'Chọn...'",
      description: 'Chữ hiện ở bên con khi chưa chọn.',
    },
    {
      name: 'parentSearchable',
      type: 'boolean',
      default: 'false',
      description: 'Ô tìm ở danh sách cha. Mặc định tắt vì danh sách cha thường ngắn (vài Khối).',
    },
    {
      name: 'searchable',
      type: 'boolean',
      default: 'true',
      description: 'Ô tìm ở danh sách con. Tìm không phân biệt hoa thường và bỏ dấu tiếng Việt.',
    },
    {
      name: 'searchFn',
      type: 'OlSearchFn<CascadeOption> | null',
      default: 'null',
      description:
        'Hàm so khớp tự viết `(option, query) => boolean`, áp cho CẢ HAI bên (cha và con); `query` là chữ người dùng gõ, đã `trim()`, CHƯA bỏ dấu. `null` = bộ mặc định `matchesSearch` (cùng kiểu `OlSearchFn`, từ `@edmicro/olkit/core`) chạy trên nhãn: bỏ dấu, không phân biệt hoa thường, khớp tiền tố từng từ bỏ qua dấu câu và chữ cái đầu của các từ liền nhau — gõ "10 ly hoa" ra 10 LÝ - HÓA, "12 sn" ra 12 SONG NGỮ.',
    },
    {
      name: 'clearable',
      type: 'boolean',
      default: 'true',
      description:
        'Nút ✕ xoá giá trị CON (về `null`, hoặc `[]` khi `multiple` / `multipleToggle`). Bên cha không có nút xoá — chọn cha khác là đủ.',
    },
    {
      name: 'autoOpenChild',
      type: 'boolean',
      default: 'true',
      description:
        'Chọn cha xong thì mở luôn danh sách con. `false` thì đóng panel và trả focus về trigger cha.',
    },
    {
      name: 'emptyText',
      type: 'string',
      default: "'Không có dữ liệu'",
      description: 'Chữ hiện khi danh sách đang mở rỗng (chưa chọn cha, hoặc tìm không ra).',
    },
    {
      name: 'searchPlaceholder',
      type: 'string',
      default: "'Tìm kiếm...'",
      description: 'Chữ gợi ý trong ô tìm, cũng là tên trợ năng của ô tìm.',
    },
    {
      name: 'searchPosition',
      type: "'inline' | 'panel'",
      default: "'inline'",
      description:
        'Chỗ đặt ô tìm khi danh sách mở, áp cho bên nào tìm được (`parentSearchable` / `searchable`). `inline`: gõ thẳng trên trigger, thay chỗ nhãn đang chọn. `panel`: ô tìm nằm ở đầu danh sách, trigger vẫn giữ nhãn đang chọn — cùng lối `ol-select`.',
    },
    {
      name: 'searchIcon',
      type: 'string',
      default: "'magnifer'",
      description:
        'Icon đầu ô tìm khi `searchPosition="panel"`. Đặt `\'\'` để bỏ icon (và để `searchPrefix` được hiện).',
    },
    {
      name: 'searchPrefix',
      type: 'string',
      default: "''",
      description:
        'Chữ đầu ô tìm trong panel thay cho icon, ví dụ "Lọc:". Bị bỏ qua khi `searchIcon` còn giá trị.',
    },
  ];

  readonly apiEvents: DocApiEvent[] = [
    {
      name: 'parentChange',
      type: 'output<any>',
      description:
        'Người dùng CHỌN một cha khác. Không phát khi cha được tự điền từ giá trị con, cũng không phát khi chọn lại đúng cha cũ.',
    },
    {
      name: 'opened',
      type: "output<CascadeSide>  ('parent' | 'child')",
      description:
        'Panel mở, kèm bên đang mở. Chuyển thẳng từ cha sang con (autoOpenChild) không phát lại.',
    },
    {
      name: 'closed',
      type: "output<CascadeSide>  ('parent' | 'child')",
      description: 'Panel đóng, kèm bên vừa đóng.',
    },
    {
      name: 'parentValueChange',
      type: 'any',
      description: 'Sinh từ model `parentValue` — phần "nửa sau" của `[(parentValue)]`.',
    },
    {
      name: 'valueChange',
      type: 'any',
      description:
        'Sinh từ model `value` — phần "nửa sau" của `[(value)]`. Phát MẢNG khi bật `multiple` hoặc `multipleToggle`.',
    },
    {
      name: 'multipleChange',
      type: 'boolean',
      description:
        'Sinh từ model `multiple` — phần "nửa sau" của `[(multiple)]`. Phát khi người dùng bấm công tắc `multipleToggle`.',
    },
    {
      name: 'disabledChange',
      type: 'boolean',
      description: 'Sinh từ model `disabled`.',
    },
  ];

  readonly optionShape: DocApiProperty[] = [
    { name: 'label', type: 'string', description: 'Nhãn hiển thị (đọc theo `labelKey`).' },
    { name: 'value', type: 'any', description: 'Giá trị (đọc theo `valueKey`).' },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'undefined',
      description: 'Mục không chọn được; phím ↑/↓ bỏ qua nó.',
    },
    {
      name: '[parentKey]',
      type: 'any',
      description:
        'Chỉ ở mục CON: giá trị của cha. Tên trường là giá trị của input `parentKey` (mặc định `parent`).',
    },
    {
      name: '[key: string]',
      type: 'any',
      description: 'Trường tuỳ ý khác, ví dụ sĩ số hay mã giáo viên chủ nhiệm.',
    },
  ];

  readonly exportedTypes: DocApiProperty[] = [
    {
      name: 'CascadeOption',
      type: 'interface',
      description: 'Một mục của danh sách cha hoặc con — xem bảng trên.',
    },
    {
      name: 'CascadeSide',
      type: "'parent' | 'child'",
      description: 'Bên đang mở; là giá trị phát ra của `opened` / `closed`.',
    },
    {
      name: 'CascadeSelectSize',
      type: "'sm' | 'base' | 'lg' | 'xl'",
      description: 'Kiểu của input `size`.',
    },
    {
      name: 'CascadeSelectState',
      type: "'default' | 'error' | 'success'",
      description: 'Kiểu của input `state`.',
    },
  ];
}
