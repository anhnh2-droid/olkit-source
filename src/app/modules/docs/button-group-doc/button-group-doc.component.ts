import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlButtonGroup } from '@edmicro/olkit/button-group';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  lucide_chevron_down,
  lucide_chevron_left,
  lucide_chevron_right,
  lucide_info,
  lucide_mail,
  lucide_minus,
  lucide_plus,
} from '@edmicro/olkit-icons/lucide';
import { solar_qr_code_linear } from '@edmicro/olkit-icons/solar';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-button-group-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlButtonGroup,
    OlBadge,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    OlButton,
    DocWhenToUseComponent,
  ],
  templateUrl: './button-group-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      lucide_chevron_down,
      lucide_chevron_left,
      lucide_chevron_right,
      lucide_info,
      lucide_mail,
      lucide_minus,
      lucide_plus,
      solar_qr_code_linear,
    }),
  ],
})
export class ButtonGroupDocComponent {
  /**
   * Bốn `ButtonGroupSize` — lưu ý `'l'` chứ không phải `'lg'`, lệch so với mọi
   * component khác. Đây là nợ đặt tên đã ghi nhận, KHÔNG tự đổi ở đây vì sẽ phá
   * API đang chạy.
   */
  /**
   * CHỈ ba trục còn sống. `size` và `color` là **input chết**: khai đủ kiểu, có
   * trong bảng API, nhưng `containerClasses()` của `ol-button-group` **không
   * đọc lần nào** (grep `this.size()` / `this.color()` ra 0). Đo DOM xác nhận
   * ba màu cho ra hình y hệt nhau. Không đưa vào playground để khỏi dạy người
   * đọc một nút bấm không có tác dụng.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'orientation',
      type: 'select',
      options: ['horizontal', 'vertical'],
      value: 'horizontal',
      default: 'horizontal',
      hint: 'Hướng xếp — đổi cả cách bo góc đầu/cuối',
    },
    {
      name: 'size',
      type: 'select',
      options: ['xs', 'sm', 'base', 'l'],
      value: 'sm',
      default: 'sm',
      hint: 'Cao 28 / 36 / 40 / 48px theo Figma',
    },
    {
      name: 'color',
      type: 'select',
      options: ['gray', 'white', 'brand'],
      value: 'white',
      default: 'white',
    },
    { name: 'shadow', type: 'boolean', value: true, default: true },
    {
      name: 'fullWidth',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Giãn hết chiều ngang',
    },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: hai danh sách lệch nhau thì
   * khoá thiếu ra `undefined`, và binding `$any(...)` trong template đẩy
   * `undefined` ĐÈ MẤT giá trị mặc định của input — Angular chỉ dùng default
   * khi input KHÔNG được bind. Xem BUG-009.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );

  readonly matrixOrientations = ['horizontal', 'vertical'];
  readonly matrixShadows = ['true', 'false'];

  /** Hai trục chết, bày ra để thấy chúng KHÔNG đổi gì. */
  readonly matrixSizes = ['xs', 'sm', 'base', 'l'];

  readonly directionHints: Record<string, string> = {
    horizontal: 'Xếp ngang — bo góc trái/phải ở hai đầu',
    vertical: 'Xếp dọc — bo góc trên/dưới, dùng cho menu lọc cạnh trái',
  };

  // Interactive states for examples
  /**
   * Bốn kiểu căn lề văn bản.
   *
   * `text-align-center`/`lucide:text-align-justify` chứ không phải
   * `align-center`/`align-justify` — hai tên sau KHÔNG có trong registry (đã
   * tra registry). `text-align-justify` CHỈ có ở bộ lucide nên phải
   * ghi kèm tiền tố. Bản cũ né bằng cách dùng lại `align-top` cho cả hai nút
   * giữa, thành ra hai nút cùng hình cùng tên.
   */
  readonly alignOptions = [
    { value: 'left', icon: 'align-left', label: 'Căn trái' },
    { value: 'center', icon: 'mynaui:text-align-center', label: 'Căn giữa' },
    { value: 'justify', icon: 'lucide:text-align-justify', label: 'Căn đều' },
    { value: 'right', icon: 'align-right', label: 'Căn phải' },
  ];

  /** Năm mốc thời gian của demo bộ lọc — dựng bằng `@for` thay vì lặp tay. */
  readonly timeFilters = [
    { value: 'day', label: 'Ngày' },
    { value: 'week', label: 'Tuần' },
    { value: 'month', label: 'Tháng' },
    { value: 'year', label: 'Năm' },
    { value: 'decade', label: 'Thập kỷ' },
  ];

  readonly selectedTimeFilter = signal<string>('month');
  readonly selectedVerticalTime = signal<string>('month');
  readonly counterValue = signal<number>(104);
  readonly selectedPage = signal<number>(3);
  readonly selectedAlign = signal<string>('justify');
  readonly selectedVerticalAlign = signal<string>('justify');

  increment(): void {
    this.counterValue.update((v) => v + 1);
  }

  decrement(): void {
    this.counterValue.update((v) => Math.max(0, v - 1));
  }

  setTimeFilter(val: string): void {
    this.selectedTimeFilter.set(val);
  }

  setVerticalTime(val: string): void {
    this.selectedVerticalTime.set(val);
  }

  setPage(p: number): void {
    this.selectedPage.set(p);
  }

  setAlign(a: string): void {
    this.selectedAlign.set(a);
  }

  setVerticalAlign(a: string): void {
    this.selectedVerticalAlign.set(a);
  }

  // TS Code Snippets
  readonly buttonGroupTs = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlButtonGroup } from '@edmicro/olkit/button-group';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-button-group-demo',
  standalone: true,
  imports: [OlButtonGroup, OlIcon, OlBadge],
  templateUrl: './button-group-demo.component.html',
})
export class ButtonGroupDemoComponent {}`;

  readonly counterTs = `import { Component, signal } from '@angular/core';
import { OlButtonGroup } from '@edmicro/olkit/button-group';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-counter-demo',
  standalone: true,
  imports: [OlButtonGroup, OlIcon],
  templateUrl: './counter-demo.component.html',
})
export class CounterDemoComponent {
  readonly count = signal<number>(104);

  increment(): void {
    this.count.update(v => v + 1);
  }

  decrement(): void {
    this.count.update(v => Math.max(0, v - 1));
  }
}`;

  readonly filterTs = `import { Component, signal } from '@angular/core';
import { OlButtonGroup } from '@edmicro/olkit/button-group';

@Component({
  selector: 'app-filter-group-demo',
  standalone: true,
  imports: [OlButtonGroup],
  templateUrl: './filter-group-demo.component.html',
})
export class FilterGroupDemoComponent {
  readonly selectedFilter = signal<string>('month');

  setFilter(filter: string): void {
    this.selectedFilter.set(filter);
  }
}`;

  // Code snippets for copy/paste
  /**
   * Mã mẫu RIÊNG cho ví dụ bộ lọc thời gian.
   *
   * Trước đây nó dùng chung `defaultExampleCode` với ví dụ "1. Bảng Kích
   * Thước & Màu Sắc" — mã mẫu đó tả một ma trận trưng bày, không có trạng
   * thái chọn nào, trong khi demo này xoay quanh đúng việc đó (BUG-023 §1).
   */
  readonly filterExampleCode = `<ol-button-group size="sm">
  @for (muc of cacMoc; track muc.id) {
    <button
      type="button"
      (click)="chonMoc(muc.id)"
      [class]="
        mocDangChon() === muc.id
          ? 'px-3 py-1.5 text-sm border border-default bg-brand-softer font-semibold text-fg-brand'
          : 'px-3 py-1.5 text-sm border border-default bg-neutral-primary font-medium text-heading hover:bg-neutral-secondary'
      "
    >
      {{ muc.nhan }}
    </button>
  }
</ol-button-group>`;

  readonly defaultExampleCode = `<ol-button-group size="sm">
  <button type="button" class="px-3 py-2 text-sm font-medium border border-default bg-neutral-primary text-heading hover:bg-neutral-secondary">Ngày</button>
  <button type="button" class="px-3 py-2 text-sm font-medium border border-default bg-neutral-primary text-heading hover:bg-neutral-secondary">Tuần</button>
  <button type="button" class="px-3 py-2 text-sm border border-default bg-neutral-secondary text-heading font-semibold">Tháng</button>
  <button type="button" class="px-3 py-2 text-sm font-medium border border-default bg-neutral-primary text-heading hover:bg-neutral-secondary">Năm</button>
  <button type="button" class="px-3 py-2 text-sm font-medium border border-default bg-neutral-primary text-heading hover:bg-neutral-secondary">Thập kỷ</button>
</ol-button-group>`;

  readonly counterExampleCode = `<ol-button-group size="sm">
  <button type="button" (click)="decrement()" class="w-9 h-9 flex items-center justify-center border border-default bg-neutral-primary hover:bg-neutral-secondary">
    <ol-icon name="minus" size="xs" />
  </button>
  <div class="px-4 h-9 flex items-center justify-center text-sm font-medium border border-default bg-neutral-primary text-heading min-w-14">
    {{ counterValue() }}
  </div>
  <button type="button" (click)="increment()" class="w-9 h-9 flex items-center justify-center border border-default bg-neutral-primary hover:bg-neutral-secondary">
    <ol-icon name="plus" size="xs" />
  </button>
</ol-button-group>`;

  readonly navigationTwoButtonsCode = `<ol-button-group size="sm">
  <button type="button" class="w-9 h-9 flex items-center justify-center border border-default bg-neutral-primary hover:bg-neutral-secondary">
    <ol-icon name="chevron-left" size="xs" />
  </button>
  <button type="button" class="w-9 h-9 flex items-center justify-center border border-default bg-neutral-primary hover:bg-neutral-secondary">
    <ol-icon name="chevron-right" size="xs" />
  </button>
</ol-button-group>`;

  readonly infoButtonCode = `<ol-button-group size="sm">
  <button type="button" class="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium border border-default bg-neutral-secondary text-heading">
    <ol-icon name="download" size="xs" />
    <span>Tải xuống</span>
  </button>
  <div class="px-3 py-2 text-sm font-medium border border-default bg-neutral-primary text-body-subtle">
    456k
  </div>
</ol-button-group>`;

  readonly buttonWithIconCode = `<ol-button-group size="sm">
  <button type="button" class="px-3.5 py-2 text-sm font-medium border border-default bg-neutral-primary text-heading hover:bg-neutral-secondary">
    Lưu bài giảng
  </button>
  <button type="button" class="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium border border-default bg-neutral-secondary text-heading hover:bg-neutral-tertiary">
    <ol-icon name="bookmark" size="xs" />
    <span>456k</span>
  </button>
</ol-button-group>`;

  readonly dropdownGroupCode = `<ol-button-group size="sm">
  <button type="button" class="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium border border-default bg-neutral-primary text-heading hover:bg-neutral-secondary">
    <ol-icon name="file-text" size="xs" />
    <span>Tất cả tệp</span>
  </button>
  <button type="button" class="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium border border-default bg-neutral-secondary text-heading hover:bg-neutral-tertiary">
    <ol-icon name="download" size="xs" />
    <span>Tải xuống</span>
  </button>
  <button type="button" class="w-9 h-9 flex items-center justify-center border border-default bg-neutral-primary text-body hover:bg-neutral-secondary">
    <ol-icon name="menu-dots" size="xs" />
  </button>
</ol-button-group>`;

  readonly withBadgeCode = `<ol-button-group size="sm">
  <button type="button" class="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium border border-default bg-neutral-primary text-heading hover:bg-neutral-secondary">
    <ol-icon name="mail" size="xs" />
    <span>Tin nhắn</span>
    <ol-badge color="danger" size="sm" class="rounded-full px-1.5 py-0 text-2xs font-bold">1</ol-badge>
  </button>
  <button type="button" class="w-9 h-9 flex items-center justify-center border border-default bg-neutral-primary hover:bg-neutral-secondary">
    <ol-icon name="chevron-down" size="xs" />
  </button>
</ol-button-group>`;

  readonly numbersPaginationCode = `<ol-button-group size="sm">
  <button type="button" class="w-9 h-9 flex items-center justify-center border border-default bg-neutral-primary hover:bg-neutral-secondary">
    <ol-icon name="chevron-left" size="xs" />
  </button>
  @for (p of [2, 3, 4, 5, 6, 7, 8, 9, 10]; track p) {
    <button
      type="button"
      (click)="setPage(p)"
      [class]="
        selectedPage() === p
          ? 'w-9 h-9 flex items-center justify-center text-sm border border-default bg-brand-softer font-semibold text-fg-brand'
          : 'w-9 h-9 flex items-center justify-center text-sm border border-default bg-neutral-primary text-heading hover:bg-neutral-secondary'
      "
    >
      {{ p }}
    </button>
  }
  <button type="button" class="w-9 h-9 flex items-center justify-center border border-default bg-neutral-primary hover:bg-neutral-secondary">
    <ol-icon name="chevron-right" size="xs" />
  </button>
</ol-button-group>`;

  readonly startCtaCode = `<ol-button-group size="sm">
  <button type="button" class="w-9 h-9 flex items-center justify-center border border-default bg-neutral-primary hover:bg-neutral-secondary">
    <ol-icon name="qr-code" size="xs" />
  </button>
  <button type="button" class="px-4 py-2 text-sm font-semibold border border-default bg-neutral-secondary text-heading hover:bg-neutral-tertiary">
    Đăng nhập
  </button>
</ol-button-group>`;

  readonly tabButtonGroupCode = `<ol-button-group size="sm">
  <button type="button" class="px-3.5 py-2 text-sm font-medium border border-default bg-neutral-primary text-heading hover:bg-neutral-secondary">
    Tất cả tệp
  </button>
  <button type="button" class="px-3.5 py-2 text-sm font-medium border border-default bg-neutral-primary text-heading hover:bg-neutral-secondary">
    Tải xuống
  </button>
  <button type="button" class="px-4 py-2 text-sm font-semibold bg-brand text-white hover:bg-brand-strong shadow-xs">
    Đăng nhập
  </button>
</ol-button-group>`;

  readonly onlyIconsTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlButtonGroup } from '@edmicro/olkit/button-group';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { solar_qr_code_linear } from '@edmicro/olkit-icons/solar';
import { lucide_chevron_down, lucide_chevron_left, lucide_chevron_right, lucide_info, lucide_mail, lucide_minus, lucide_plus } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlButtonGroup, OlButton, OlIcon],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly canhDangChon = signal<string>('left');

  // 'mynaui:'/'lucide:' là BẮT BUỘC ở hai tên dưới — chúng chỉ có ở một bộ,
  // gọi tên trần thì icon không render và không có lỗi nào báo.
  readonly cacKieuCanLe = [
    { value: 'left', icon: 'align-left', label: 'Căn trái' },
    { value: 'center', icon: 'mynaui:text-align-center', label: 'Căn giữa' },
    { value: 'justify', icon: 'lucide:text-align-justify', label: 'Căn đều' },
    { value: 'right', icon: 'align-right', label: 'Căn phải' },
  ];
}`;

  readonly onlyIconsCode = `<ol-button-group size="sm">
  @for (canh of cacKieuCanLe; track canh.value) {
    <ol-button
      size="sm"
      [iconOnly]="true"
      [color]="canhDangChon() === canh.value ? 'brand' : 'secondary'"
      [outline]="canhDangChon() !== canh.value"
      [ariaLabel]="canh.label"
      (btnClick)="canhDangChon.set(canh.value)"
    >
      <ol-icon leftIcon [name]="canh.icon" size="xs" />
    </ol-button>
  }
</ol-button-group>`;

  readonly verticalCode = `<ol-button-group orientation="vertical" size="sm" class="w-40">
  @for (moc of cacMoc; track moc.value) {
    <ol-button
      size="sm"
      [color]="mocDangChon() === moc.value ? 'brand' : 'secondary'"
      [outline]="mocDangChon() !== moc.value"
      (btnClick)="mocDangChon.set(moc.value)"
    >
      {{ moc.label }}
    </ol-button>
  }
</ol-button-group>`;

  readonly verticalIconsCode = `<ol-button-group orientation="vertical" size="sm">
  @for (canh of cacKieuCanLe; track canh.value) {
    <ol-button
      size="sm"
      [iconOnly]="true"
      [color]="canhDangChon() === canh.value ? 'brand' : 'secondary'"
      [outline]="canhDangChon() !== canh.value"
      [ariaLabel]="canh.label"
      (btnClick)="canhDangChon.set(canh.value)"
    >
      <ol-icon leftIcon [name]="canh.icon" size="xs" />
    </ol-button>
  }
</ol-button-group>`;

  readonly buttonGroupApiProperties: DocApiProperty[] = [
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
      description: 'Hướng hiển thị của nhóm nút (dọc hoặc ngang).',
    },
    {
      name: 'size',
      type: "'xs' | 'sm' | 'base' | 'l'",
      default: "'sm'",
      description:
        '⚠️ ĐANG KHÔNG CÓ TÁC DỤNG — containerClasses() của ol-button-group không ' +
        'đọc this.size() lần nào. Kích cỡ do nút CON tự đặt bằng padding và cỡ chữ. ' +
        "Lưu ý bậc lớn nhất tên là 'l', không phải 'lg' như mọi component khác.",
    },
    {
      name: 'color',
      type: "'gray' | 'white' | 'brand'",
      default: "'white'",
      description:
        '⚠️ ĐANG KHÔNG CÓ TÁC DỤNG — cùng lý do với size. Đo DOM: ba giá trị cho ' +
        'ra hình y hệt nhau. Màu do nút CON tự đặt; xem ma trận bên trên.',
    },
    {
      name: 'shadow',
      type: 'input<boolean>',
      default: 'true',
      description: 'Đổ bóng nhẹ shadow-xs cho toàn bộ container nhóm.',
    },
    {
      name: 'fullWidth',
      type: 'input<boolean>',
      default: 'false',
      description: 'Dãn rộng toàn bộ 100% chiều ngang thẻ cha.',
    },
  ];
}
