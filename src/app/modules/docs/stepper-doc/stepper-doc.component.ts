import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlButton } from '@edmicro/olkit/button';
import { OlStepper, OlStepItem } from '@edmicro/olkit/stepper';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  lucide_check,
  lucide_chevron_left,
  lucide_chevron_right,
  lucide_clock,
  lucide_info,
} from '@edmicro/olkit-icons/lucide';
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
  selector: 'app-stepper-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlStepper,
    OlStepItem,
    OlButton,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './stepper-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      lucide_check,
      lucide_chevron_left,
      lucide_chevron_right,
      lucide_clock,
      lucide_info,
    }),
  ],
})
export class StepperDocComponent {
  // ── Sự kiện đổi bước ─────────────────────────────────────────────
  readonly eventStep = signal<number>(0);
  readonly lastStepEvent = signal<string>('(chưa có)');

  private readonly STEP_TEXT = [
    'Chọn môn học muốn ôn tập.',
    'Chọn đề kiểm tra phù hợp trình độ.',
    'Xác nhận và bắt đầu làm bài.',
  ];
  readonly stepContent = computed(() => this.STEP_TEXT[this.eventStep()] ?? '');

  /**
   * `(stepChange)` bắn SAU khi bước đã đổi — không dùng để CHẶN.
   *
   * Muốn chặn người dùng đi tiếp khi dữ liệu chưa hợp lệ thì kiểm TRƯỚC lúc
   * gọi hàm chuyển bước, hoặc dùng `[linear]="true"` để buộc đi tuần tự. Bắt
   * sự kiện này rồi quay bước về là giật hình và người dùng thấy bước sau
   * nhấp nháy.
   */
  onStepChange(index: number): void {
    this.lastStepEvent.set(String(index));
  }

  readonly stepEventHtml = `<!-- Nút gọi stepper.next()/prev() chứ KHÔNG currentStep.set():
     ghi thẳng vào signal thì (stepChange) không bắn. -->
<ol-stepper #stepper [(currentStep)]="buoc" (stepChange)="onStepChange($event)">
  <ol-step-item title="Chọn môn" />
  <ol-step-item title="Chọn đề" />
  <ol-step-item title="Xác nhận" />
</ol-stepper>`;

  readonly stepEventTs = `// (stepChange) bắn SAU khi bước đã đổi — KHÔNG dùng để chặn.
// Muốn chặn thì kiểm trước lúc gọi hàm chuyển bước, hoặc [linear]="true".
onStepChange(index: number): void {
  this.buocDangXem.set(index);
  this.taiDuLieuBuoc(index);
}`;

  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'variant',
      type: 'select',
      options: ['default', 'only-icons', 'icons-text', 'with-dots', 'vertical', 'cards'],
      value: 'default',
      default: 'default',
    },
    {
      name: 'orientation',
      type: 'select',
      options: ['horizontal', 'vertical'],
      value: 'horizontal',
      default: 'horizontal',
      hint: 'Bị variant=vertical/cards ghi đè — isVertical() đọc cả hai',
    },
    {
      name: 'breakpoint',
      type: 'select',
      options: ['desktop', 'mobile'],
      value: 'desktop',
      default: 'desktop',
      hint: 'Ép bố cục, không theo bề rộng thật',
    },
    { name: 'currentStep', type: 'number', value: 1, default: 0, min: 0, max: 3 },
    { name: 'linear', type: 'boolean', value: false, default: false, hint: 'Phải xong bước trước' },
    { name: 'clickable', type: 'boolean', value: true, default: true },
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

  readonly matrixVariants = [
    'default',
    'only-icons',
    'icons-text',
    'with-dots',
    'vertical',
    'cards',
  ];
  readonly matrixOrientations = ['horizontal', 'vertical'];

  readonly stepperVariantHints: Record<string, string> = {
    default: 'Số thứ tự trong vòng tròn',
    'only-icons': 'Chỉ icon, không chữ',
    'icons-text': 'Icon kèm nhãn',
    'with-dots': 'Chấm tròn nhỏ thay số',
    vertical: 'Xếp dọc, mô tả bên phải',
    cards: 'Mỗi bước là một thẻ',
  };

  // Signals for individual interactive examples
  readonly defaultStep = signal<number>(1);
  readonly iconTextStep = signal<number>(1);
  readonly onlyIconsStep = signal<number>(1);
  readonly withDotsStep = signal<number>(1);
  readonly verticalStep = signal<number>(1);
  readonly cardsStep = signal<number>(1);
  readonly mobileStep = signal<number>(1);
  readonly fullFlowStep = signal<number>(0);

  // 1. Default (Numbered Circles)
  readonly defaultHtml = `<ol-stepper [(currentStep)]="currentStep" variant="default">
  <ol-step-item title="Thông tin cá nhân" subtitle="Họ tên & Email" />
  <ol-step-item title="Cấu hình tài khoản" subtitle="Mật khẩu & Bảo mật" />
  <ol-step-item title="Chọn gói dịch vụ" subtitle="Gói trường học" />
  <ol-step-item title="Hoàn tất" subtitle="Kích hoạt tài khoản" />
</ol-stepper>

<div class="flex items-center justify-between mt-6">
  <ol-button [outline]="true" (click)="prev()" [disabled]="currentStep() === 0">
    <ol-icon name="chevron-left" size="xs" class="mr-1" />
    <span>Trước</span>
  </ol-button>
  <ol-button color="brand" (click)="next()" [disabled]="currentStep() === 3">
    <span>Tiếp tục</span>
    <ol-icon name="chevron-right" size="xs" class="ml-1" />
  </ol-button>
</div>`;

  readonly defaultTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlStepper } from '@edmicro/olkit/stepper';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-default-stepper-demo',
  standalone: true,
  imports: [OlStepper, OlStepItem, OlButton, OlIcon],
  templateUrl: './default-stepper-demo.component.html'
})
export class DefaultStepperDemoComponent {
  readonly currentStep = signal<number>(1);

  next(): void {
    this.currentStep.update((v) => Math.min(v + 1, 3));
  }

  prev(): void {
    this.currentStep.update((v) => Math.max(v - 1, 0));
  }
}`;

  // 2. Icons & Text
  readonly iconTextHtml = `<ol-stepper [(currentStep)]="currentStep" variant="icons-text">
  <ol-step-item title="Thông tin cá nhân" subtitle="Văn bản gợi ý" icon="user" />
  <ol-step-item title="Hồ sơ giảng viên" subtitle="Văn bản gợi ý" icon="user-id" />
  <ol-step-item title="Phương thức thanh toán" subtitle="Văn bản gợi ý" icon="credit-card" />
  <ol-step-item title="Xác nhận & Giao đề" subtitle="Văn bản gợi ý" icon="document-text" />
</ol-stepper>

<div class="flex items-center justify-between mt-6">
  <ol-button [outline]="true" (click)="prev()" [disabled]="currentStep() === 0">
    <span>← Trước</span>
  </ol-button>
  <ol-button color="brand" (click)="next()" [disabled]="currentStep() === 3">
    <span>Tiếp →</span>
  </ol-button>
</div>`;

  readonly iconTextTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlStepper } from '@edmicro/olkit/stepper';

@Component({
  selector: 'app-icon-text-stepper-demo',
  standalone: true,
  imports: [OlStepper, OlStepItem, OlButton],
  templateUrl: './icon-text-stepper-demo.component.html'
})
export class IconTextStepperDemoComponent {
  readonly currentStep = signal<number>(1);

  next(): void {
    this.currentStep.update((v) => Math.min(v + 1, 3));
  }

  prev(): void {
    this.currentStep.update((v) => Math.max(v - 1, 0));
  }
}`;

  // 3. Only Icons
  readonly onlyIconsHtml = `<ol-stepper [(currentStep)]="currentStep" variant="only-icons">
  <ol-step-item title="Bước 1" icon="user" />
  <ol-step-item title="Bước 2" icon="user-id" />
  <ol-step-item title="Bước 3" icon="credit-card" />
  <ol-step-item title="Bước 4" icon="document-text" />
</ol-stepper>

<div class="flex items-center justify-between mt-6">
  <ol-button [outline]="true" (click)="prev()" [disabled]="currentStep() === 0">Trước</ol-button>
  <ol-button color="brand" (click)="next()" [disabled]="currentStep() === 3">Tiếp theo</ol-button>
</div>`;

  readonly onlyIconsTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlStepper } from '@edmicro/olkit/stepper';

@Component({
  selector: 'app-only-icons-stepper-demo',
  standalone: true,
  imports: [OlStepper, OlStepItem, OlButton],
  templateUrl: './only-icons-stepper-demo.component.html'
})
export class OnlyIconsStepperDemoComponent {
  readonly currentStep = signal<number>(1);

  next(): void {
    this.currentStep.update((v) => Math.min(v + 1, 3));
  }

  prev(): void {
    this.currentStep.update((v) => Math.max(v - 1, 0));
  }
}`;

  // 4. With Dots
  readonly withDotsHtml = `<ol-stepper [(currentStep)]="currentStep" variant="with-dots">
  <ol-step-item title="Thông tin cá nhân" subtitle="Văn bản gợi ý" />
  <ol-step-item title="Cấu hình tài khoản" subtitle="Văn bản gợi ý" />
  <ol-step-item title="Xác minh số điện thoại" subtitle="Văn bản gợi ý" />
  <ol-step-item title="Hoàn tất kích hoạt" subtitle="Văn bản gợi ý" />
</ol-stepper>

<div class="flex items-center justify-between mt-6">
  <ol-button [outline]="true" (click)="prev()" [disabled]="currentStep() === 0">Trước</ol-button>
  <ol-button color="brand" (click)="next()" [disabled]="currentStep() === 3">Tiếp tục</ol-button>
</div>`;

  readonly withDotsTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlStepper } from '@edmicro/olkit/stepper';

@Component({
  selector: 'app-with-dots-stepper-demo',
  standalone: true,
  imports: [OlStepper, OlStepItem, OlButton],
  templateUrl: './with-dots-stepper-demo.component.html'
})
export class WithDotsStepperDemoComponent {
  readonly currentStep = signal<number>(1);

  next(): void {
    this.currentStep.update((v) => Math.min(v + 1, 3));
  }

  prev(): void {
    this.currentStep.update((v) => Math.max(v - 1, 0));
  }
}`;

  // 5. Vertical
  readonly verticalHtml = `<div class="grid grid-cols-1 md:grid-cols-3 gap-8">
  <div class="col-span-1">
    <ol-stepper [(currentStep)]="currentStep" variant="vertical">
      <ol-step-item title="Thông tin cá nhân" subtitle="Họ tên, email, trường học" icon="user" />
      <ol-step-item title="Tài liệu chuyên môn" subtitle="Bằng cấp & chứng chỉ" icon="user-id" />
      <ol-step-item title="Cài đặt ngân hàng" subtitle="Tài khoản nhận thanh toán" icon="credit-card" />
      <ol-step-item title="Ký hợp đồng điện tử" subtitle="Xác thực eKYC" icon="document-text" />
    </ol-stepper>
  </div>
  <div class="col-span-1 md:col-span-2 p-6 rounded-md border border-default bg-neutral-primary">
    <h3 class="text-base font-bold text-heading mb-2">
      Bước {{ currentStep() + 1 }}: Nội dung thao tác
    </h3>
    <p class="text-sm text-body-subtle mb-6">
      Thực hiện hoàn thành các thông tin yêu cầu cho bước hiện tại để kích hoạt bước tiếp theo.
    </p>
    <div class="flex items-center gap-3">
      <ol-button [outline]="true" (click)="prev()" [disabled]="currentStep() === 0">Quay lại</ol-button>
      <ol-button color="brand" (click)="next()" [disabled]="currentStep() === 3">Tiếp tục</ol-button>
    </div>
  </div>
</div>`;

  readonly verticalTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlStepper } from '@edmicro/olkit/stepper';

@Component({
  selector: 'app-vertical-stepper-demo',
  standalone: true,
  imports: [OlStepper, OlStepItem, OlButton],
  templateUrl: './vertical-stepper-demo.component.html'
})
export class VerticalStepperDemoComponent {
  readonly currentStep = signal<number>(1);

  next(): void {
    this.currentStep.update((v) => Math.min(v + 1, 3));
  }

  prev(): void {
    this.currentStep.update((v) => Math.max(v - 1, 0));
  }
}`;

  // 6. Cards Variant
  readonly cardsHtml = `<div class="grid grid-cols-1 md:grid-cols-3 gap-8">
  <div class="col-span-1">
    <ol-stepper [(currentStep)]="currentStep" variant="cards">
      <ol-step-item title="Thông tin cơ bản" subtitle="Tên đề & Môn học" icon="document-text" />
      <ol-step-item title="Cấu hình ma trận" subtitle="Mức độ nhận biết & Vận dụng" icon="layers" />
      <ol-step-item title="Thời gian & Ca thi" subtitle="Thời lượng và giám sát" icon="clock" />
      <ol-step-item title="Xuất bản đề" subtitle="Tạo mã & link làm bài" icon="check" />
    </ol-stepper>
  </div>
  <div class="col-span-1 md:col-span-2 p-6 rounded-md border border-default bg-neutral-primary">
    <h3 class="text-base font-bold text-heading mb-2">
      Chi tiết bước {{ currentStep() + 1 }}
    </h3>
    <p class="text-sm text-body-subtle mb-6">
      Giao diện dạng thẻ Cards giúp người dùng dễ dàng theo dõi trạng thái từng bước trên thanh bên.
    </p>
    <div class="flex items-center gap-3">
      <ol-button [outline]="true" (click)="prev()" [disabled]="currentStep() === 0">Quay lại</ol-button>
      <ol-button color="brand" (click)="next()" [disabled]="currentStep() === 3">Tiếp theo</ol-button>
    </div>
  </div>
</div>`;

  readonly cardsTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlStepper } from '@edmicro/olkit/stepper';

@Component({
  selector: 'app-cards-stepper-demo',
  standalone: true,
  imports: [OlStepper, OlStepItem, OlButton],
  templateUrl: './cards-stepper-demo.component.html'
})
export class CardsStepperDemoComponent {
  readonly currentStep = signal<number>(1);

  next(): void {
    this.currentStep.update((v) => Math.min(v + 1, 3));
  }

  prev(): void {
    this.currentStep.update((v) => Math.max(v - 1, 0));
  }
}`;

  // 7. Mobile Breakpoint
  readonly mobileHtml = `<div class="max-w-sm mx-auto p-4 border border-default rounded-lg bg-neutral-primary shadow-xs">
  <ol-stepper [(currentStep)]="currentStep" breakpoint="mobile">
    <ol-step-item title="Thông tin chung" />
    <ol-step-item title="Chọn ngân hàng câu hỏi" />
    <ol-step-item title="Cấu hình ca thi" />
    <ol-step-item title="Xuất bản đề thi" />
  </ol-stepper>

  <div class="py-6 text-center">
    <p class="text-sm font-semibold text-heading mb-1">
      Nội dung bước {{ currentStep() + 1 }}
    </p>
    <p class="text-xs text-body-subtle">
      Giao diện tối ưu cho màn hình di động với thanh tiến độ phân đoạn.
    </p>
  </div>

  <div class="flex items-center justify-between">
    <ol-button size="sm" [outline]="true" (click)="prev()" [disabled]="currentStep() === 0">Trước</ol-button>
    <ol-button size="sm" color="brand" (click)="next()" [disabled]="currentStep() === 3">Tiếp</ol-button>
  </div>
</div>`;

  readonly mobileTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlStepper } from '@edmicro/olkit/stepper';

@Component({
  selector: 'app-mobile-stepper-demo',
  standalone: true,
  imports: [OlStepper, OlStepItem, OlButton],
  templateUrl: './mobile-stepper-demo.component.html'
})
export class MobileStepperDemoComponent {
  readonly currentStep = signal<number>(1);

  next(): void {
    this.currentStep.update((v) => Math.min(v + 1, 3));
  }

  prev(): void {
    this.currentStep.update((v) => Math.max(v - 1, 0));
  }
}`;

  // 8. Nav Link States
  readonly statesHtml = `<div class="grid grid-cols-1 md:grid-cols-5 gap-4">
  <!-- 1. Initial State -->
  <div class="p-4 rounded-md border border-default bg-neutral-primary">
    <span class="text-xs font-bold text-body-subtle block mb-3 uppercase tracking-wider">1. Initial (Chờ)</span>
    <ol-stepper [currentStep]="0" [clickable]="false">
      <ol-step-item title="Văn bản gợi ý" subtitle="Trạng thái chờ" state="initial" />
    </ol-stepper>
  </div>

  <!-- 2. Active State -->
  <div class="p-4 rounded-md border border-brand-subtle bg-brand-softer/30">
    <span class="text-xs font-bold text-fg-brand block mb-3 uppercase tracking-wider">2. Active (Đang thực hiện)</span>
    <ol-stepper [currentStep]="0" [clickable]="false">
      <ol-step-item title="Thông tin cá nhân" subtitle="Đang điền thông tin" state="active" />
    </ol-stepper>
  </div>

  <!-- 3. Completed State -->
  <div class="p-4 rounded-md border border-default bg-neutral-primary">
    <span class="text-xs font-bold text-fg-success block mb-3 uppercase tracking-wider">3. Completed (Hoàn tất)</span>
    <ol-stepper [currentStep]="0" [clickable]="false">
      <ol-step-item title="Xác thực OTP" subtitle="Đã hoàn thành" state="completed" />
    </ol-stepper>
  </div>

  <!-- 4. Error State -->
  <div class="p-4 rounded-md border border-danger-subtle bg-danger-soft/30">
    <span class="text-xs font-bold text-fg-danger block mb-3 uppercase tracking-wider">4. Error (Có lỗi)</span>
    <ol-stepper [currentStep]="0" [clickable]="false">
      <ol-step-item title="Thanh toán" subtitle="Thất bại, thử lại" state="error" />
    </ol-stepper>
  </div>

  <!-- 5. Disabled State -->
  <div class="p-4 rounded-md border border-default bg-neutral-secondary/50 opacity-60">
    <span class="text-xs font-bold text-body-subtle block mb-3 uppercase tracking-wider">5. Disabled (Vô hiệu)</span>
    <ol-stepper [currentStep]="0" [clickable]="false">
      <ol-step-item title="Xuất bản đề" subtitle="Chưa mở khóa" [disabled]="true" />
    </ol-stepper>
  </div>
</div>`;

  readonly statesTs = `import { Component } from '@angular/core';
import { OlStepper } from '@edmicro/olkit/stepper';

@Component({
  selector: 'app-stepper-states-demo',
  standalone: true,
  imports: [OlStepper, OlStepItem],
  templateUrl: './stepper-states-demo.component.html'
})
export class StepperStatesDemoComponent {}`;

  // 9. Interactive Full Flow
  readonly fullFlowHtml = `<div class="border border-default rounded-lg bg-neutral-primary p-6 shadow-xs">
  <ol-stepper [(currentStep)]="currentStep" [linear]="false">
    <!-- Bước 1 -->
    <ol-step-item title="Thông tin chung" subtitle="Cấu hình tên đề & môn học">
      <div class="p-6 bg-neutral-secondary/50 rounded-lg border border-default">
        <h4 class="font-bold text-heading mb-2">1. Cấu hình thông tin cơ bản</h4>
        <p class="text-sm text-body-subtle mb-6">Nhập tên đề thi, khối lớp và thời lượng thi quy định.</p>
        <div class="flex justify-end">
          <ol-button color="brand" (click)="next()">
            <span>Tiếp tục: Chọn câu hỏi</span>
            <ol-icon name="chevron-right" size="xs" class="ml-1" />
          </ol-button>
        </div>
      </div>
    </ol-step-item>

    <!-- Bước 2 -->
    <ol-step-item title="Ngân hàng câu hỏi" subtitle="Ma trận & phân loại câu">
      <div class="p-6 bg-neutral-secondary/50 rounded-lg border border-default">
        <h4 class="font-bold text-heading mb-2">2. Thiết lập ma trận câu hỏi</h4>
        <p class="text-sm text-body-subtle mb-6">Chọn số lượng câu nhận biết, thông hiểu, vận dụng.</p>
        <div class="flex justify-between">
          <ol-button [outline]="true" (click)="prev()">Quay lại</ol-button>
          <ol-button color="brand" (click)="next()">
            <span>Tiếp tục: Cài đặt ca thi</span>
            <ol-icon name="chevron-right" size="xs" class="ml-1" />
          </ol-button>
        </div>
      </div>
    </ol-step-item>

    <!-- Bước 3 -->
    <ol-step-item title="Cài đặt ca thi" subtitle="Thời gian & giám sát">
      <div class="p-6 bg-neutral-secondary/50 rounded-lg border border-default">
        <h4 class="font-bold text-heading mb-2">3. Thiết lập thời gian & mã bảo mật</h4>
        <p class="text-sm text-body-subtle mb-6">Cài đặt mật khẩu đề thi, xáo trộn câu hỏi và đảo đáp án.</p>
        <div class="flex justify-between">
          <ol-button [outline]="true" (click)="prev()">Quay lại</ol-button>
          <ol-button color="brand" (click)="next()">
            <span>Hoàn tất & Xuất bản</span>
            <ol-icon name="check" size="xs" class="ml-1" />
          </ol-button>
        </div>
      </div>
    </ol-step-item>

    <!-- Bước 4 -->
    <ol-step-item title="Hoàn tất" subtitle="Kiểm tra & Giao đề">
      <div class="p-8 text-center bg-neutral-secondary/50 rounded-lg border border-default">
        <div class="w-14 h-14 bg-success-soft text-fg-success rounded-full flex items-center justify-center mx-auto mb-3">
          <ol-icon name="check" size="lg" />
        </div>
        <h4 class="text-lg font-bold text-heading">Xuất bản đề thi thành công!</h4>
        <p class="text-sm text-body-subtle mt-1 mb-4">Mã bài thi trực tuyến đã sẵn sàng để gửi tới học sinh.</p>
        <ol-button [outline]="true" (click)="reset()">Tạo đề mới</ol-button>
      </div>
    </ol-step-item>
  </ol-stepper>
</div>`;

  readonly fullFlowTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlStepper } from '@edmicro/olkit/stepper';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { lucide_check, lucide_chevron_left, lucide_chevron_right, lucide_clock, lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-exam-flow-stepper-demo',
  standalone: true,
  imports: [OlStepper, OlStepItem, OlButton, OlIcon],
  templateUrl: './exam-flow-stepper-demo.component.html'
})
export class ExamFlowStepperDemoComponent {
  readonly currentStep = signal<number>(0);

  next(): void {
    this.currentStep.update((v) => Math.min(v + 1, 3));
  }

  prev(): void {
    this.currentStep.update((v) => Math.max(v - 1, 0));
  }

  reset(): void {
    this.currentStep.set(0);
  }
}`;

  // API Properties
  readonly stepperApiProperties: DocApiProperty[] = [
    {
      name: 'currentStep',
      type: 'model<number>',
      default: '0',
      description:
        'Chỉ số bước đang được kích hoạt (0-indexed). Có thể 2-way binding [(currentStep)].',
    },
    {
      name: 'variant',
      type: "input<'default' | 'only-icons' | 'icons-text' | 'with-dots' | 'vertical' | 'cards'>",
      default: "'default'",
      description:
        'Kiểu hiển thị của Stepper theo Figma (Default, Only icons, Icons & text, With dots, Vertical, Cards).',
    },
    {
      name: 'orientation',
      type: "input<'horizontal' | 'vertical'>",
      default: "'horizontal'",
      description: 'Hướng hiển thị thanh tiến trình (ngang hoặc dọc).',
    },
    {
      name: 'breakpoint',
      type: "input<'desktop' | 'mobile'>",
      default: "'desktop'",
      description: 'Hiển thị tối ưu cho màn hình Mobile hoặc Desktop.',
    },
    {
      name: 'linear',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bắt buộc hoàn thành tuần tự từng bước, không cho nhảy cóc vượt bước.',
    },
    {
      name: 'clickable',
      type: 'input<boolean>',
      default: 'true',
      description: 'Cho phép người dùng bấm trực tiếp vào các bước để chuyển đổi nhanh.',
    },
    {
      name: 'stepChange',
      type: 'output<number>',
      description: 'Phát chỉ số bước mới mỗi khi người dùng chuyển bước.',
    },
  ];

  readonly stepItemApiProperties: DocApiProperty[] = [
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề chính của bước.',
    },
    {
      name: 'subtitle',
      type: 'input<string>',
      default: "''",
      description: 'Dòng mô tả phụ dưới tiêu đề.',
    },
    {
      name: 'description',
      type: 'input<string>',
      default: "''",
      description: 'Mô tả chi tiết bổ sung (alias của subtitle).',
    },
    {
      name: 'icon',
      type: 'input<string | null>',
      default: 'null',
      description: 'Tên icon vector tùy biến cho bước.',
    },
    {
      name: 'badge',
      type: 'input<string | null>',
      default: 'null',
      description: 'Nhãn phụ gắn cạnh tiêu đề bước, ví dụ "Mới" hay "2 việc".',
    },
    {
      name: 'state',
      type: "input<'initial' | 'active' | 'completed' | 'error' | 'disabled' | null>",
      default: 'null',
      description: 'Trạng thái cưỡng bức của bước (Completed, Active, Initial, Error, Disabled).',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Khóa không cho phép tương tác bước này.',
    },
    {
      name: 'stepId',
      type: 'string',
      default: 'tự sinh',
      description:
        'Id duy nhất của bước. Bỏ trống thì component tự sinh dạng ol-step-1, ol-step-2…',
    },
  ];
}
