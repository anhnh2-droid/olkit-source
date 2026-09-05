import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccordionComponent, AccordionItemComponent, ButtonComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiEvent, DocApiMethod, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-accordion-doc',
  standalone: true,
  imports: [CommonModule, AccordionComponent, AccordionItemComponent, ButtonComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './accordion-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccordionDocComponent {
  readonly item1Open = signal<boolean>(true);
  readonly item2Open = signal<boolean>(false);
  readonly item3Open = signal<boolean>(false);

  readonly multi1 = signal<boolean>(true);
  readonly multi2 = signal<boolean>(true);

  readonly programAccordion = viewChild<AccordionComponent>('programAccordion');

  readonly defaultAccordionCode = `<ol-accordion>
  <ol-accordion-item title="OlKit là gì?" [(isOpen)]="item1Open">
    <p class="text-body">
      OlKit là thư viện thành phần UI tương tác được xây dựng trên nền tảng Tailwind CSS và Angular 22.
    </p>
  </ol-accordion-item>

  <ol-accordion-item title="Hỗ trợ Design System tokens?" [(isOpen)]="item2Open">
    <p class="text-body">
      Toàn bộ các token màu sắc, typography, spacing, radius đều được ánh xạ vào Tailwind CSS v4 Engine theo thiết kế chuẩn.
    </p>
  </ol-accordion-item>

  <ol-accordion-item title="Ưu điểm của Angular 22 Signals?" [(isOpen)]="item3Open">
    <p class="text-body">
      Reactivity nhanh chóng, không phụ thuộc vào zone.js cũ, khả năng đồng bộ trạng thái hai chiều với model() signal mượt mà.
    </p>
  </ol-accordion-item>
</ol-accordion>`;

  readonly defaultAccordionTs = `import { Component, signal } from '@angular/core';
import { AccordionComponent, AccordionItemComponent } from '@onluyen/olkit/accordion';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [AccordionComponent, AccordionItemComponent],
  templateUrl: './faq.html',
})
export class FaqComponent {
  readonly item1Open = signal<boolean>(true);
  readonly item2Open = signal<boolean>(false);
  readonly item3Open = signal<boolean>(false);
}`;

  readonly alwaysOpenCode = `<ol-accordion [alwaysOpen]="true">
  <ol-accordion-item title="Mục số 1: Luôn giữ trạng thái mở" [(isOpen)]="multi1">
    <p class="text-body">Khi mở mục khác, mục này sẽ không tự động đóng lại nếu alwaysOpen=true.</p>
  </ol-accordion-item>
  <ol-accordion-item title="Mục số 2: Mở độc lập song song" [(isOpen)]="multi2">
    <p class="text-body">Cả 2 mục đều có thể hiển thị cùng lúc trên màn hình.</p>
  </ol-accordion-item>
</ol-accordion>`;

  readonly actionsCode = `<div class="flex flex-wrap gap-2 mb-4">
  <ol-button size="sm" color="brand" (click)="acc.open(0)">Mở mục 1</ol-button>
  <ol-button size="sm" color="brand" (click)="acc.open(1)">Mở mục 2</ol-button>
  <ol-button size="sm" color="secondary" (click)="acc.toggle(1)">Toggle mục 2</ol-button>
  <ol-button size="sm" [outline]="true" color="danger" (click)="acc.closeAll()">Đóng tất cả</ol-button>
  <ol-button size="sm" [outline]="true" color="success" (click)="acc.openAll()">Mở tất cả</ol-button>
</div>

<ol-accordion #acc [alwaysOpen]="true">
  <ol-accordion-item itemId="sec-1" title="Mục A: Điều khiển từ xa bằng Actions">
    <p class="text-body">Nội dung mục A được kích hoạt theo hàm gọi trực tiếp từ code/button.</p>
  </ol-accordion-item>
  <ol-accordion-item itemId="sec-2" title="Mục B: Hỗ trợ chỉ mục index hoặc itemId tùy chọn">
    <p class="text-body">Có thể gọi hàm open(0) theo số thứ tự hoặc open('sec-2') theo định danh id.</p>
  </ol-accordion-item>
</ol-accordion>`;

  readonly actionsTs = `import { Component, viewChild } from '@angular/core';
import { AccordionComponent, AccordionItemComponent } from '@onluyen/olkit/accordion';
import { ButtonComponent } from '@onluyen/olkit/button';

@Component({
  selector: 'app-actions-demo',
  standalone: true,
  imports: [AccordionComponent, AccordionItemComponent, ButtonComponent],
  templateUrl: './actions-demo.html',
})
export class ActionsDemoComponent {
  readonly accordionRef = viewChild<AccordionComponent>('acc');

  openFirst(): void {
    this.accordionRef()?.open(0);
  }

  toggleSecond(): void {
    this.accordionRef()?.toggle(1);
  }

  closeAll(): void {
    this.accordionRef()?.closeAll();
  }
}`;

  readonly flushAccordionCode = `<ol-accordion [flush]="true">
  <ol-accordion-item title="Angular 22 Signals Architecture" [isOpen]="true">
    <p class="text-body">
      Thành phần sử dụng signal tinh gọn cho tốc độ render tức thì.
    </p>
  </ol-accordion-item>
  <ol-accordion-item title="Tailwind CSS v4 Engine Compatibility">
    <p class="text-body">
      Tích hợp hoàn toàn với @tailwindcss/postcss 4.x và biến CSS Design Tokens.
    </p>
  </ol-accordion-item>
</ol-accordion>`;

  // API Reference Metadata
  readonly accordionProperties: DocApiProperty[] = [
    { name: 'alwaysOpen', type: 'boolean', default: 'false', description: 'Cho phép mở nhiều accordion item cùng một lúc.' },
    { name: 'flush', type: 'boolean', default: 'false', description: 'Bỏ viền ngoài và bóng bo góc để nhúng vừa khít vào card hoặc drawer.' },
  ];

  readonly accordionMethods: DocApiMethod[] = [
    { name: 'open(indexOrId)', parameters: 'indexOrId: number | string', returnType: 'void', description: 'Mở một mục accordion theo vị trí index hoặc itemId.' },
    { name: 'close(indexOrId)', parameters: 'indexOrId: number | string', returnType: 'void', description: 'Đóng một mục accordion theo vị trí index hoặc itemId.' },
    { name: 'toggle(indexOrId)', parameters: 'indexOrId: number | string', returnType: 'void', description: 'Bật/tắt đóng mở mục accordion chỉ định.' },
    { name: 'openAll()', parameters: '()', returnType: 'void', description: 'Mở toàn bộ tất cả các mục trong accordion.' },
    { name: 'closeAll()', parameters: '()', returnType: 'void', description: 'Thu gọn/đóng toàn bộ tất cả các mục trong accordion.' },
    { name: 'getItem(indexOrId)', parameters: 'indexOrId: number | string', returnType: 'AccordionItemComponent | undefined', description: 'Truy xuất instance của item theo index hoặc itemId.' },
  ];

  readonly itemProperties: DocApiProperty[] = [
    { name: 'itemId', type: 'string', default: 'auto-generated', description: 'Mã định danh duy nhất cho từng mục accordion.' },
    { name: 'title', type: 'string', default: "''", description: 'Tiêu đề hiển thị trên thanh header của accordion item.' },
    { name: '[(isOpen)]', type: 'boolean (model signal)', default: 'false', description: 'Trạng thái đóng/mở của mục (hỗ trợ two-way binding).' },
  ];

  readonly itemEvents: DocApiEvent[] = [
    { name: 'opened', type: 'void', description: 'Sự kiện kích hoạt khi mục accordion bắt đầu mở ra.' },
    { name: 'closed', type: 'void', description: 'Sự kiện kích hoạt khi mục accordion bị đóng lại.' },
  ];

  readonly itemMethods: DocApiMethod[] = [
    { name: 'open()', parameters: '()', returnType: 'void', description: 'Mở trực tiếp mục hiện tại.' },
    { name: 'close()', parameters: '()', returnType: 'void', description: 'Đóng trực tiếp mục hiện tại.' },
    { name: 'toggle()', parameters: '()', returnType: 'void', description: 'Đảo trạng thái đóng/mở của mục hiện tại.' },
  ];
}
