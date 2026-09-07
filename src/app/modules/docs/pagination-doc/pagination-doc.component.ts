import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaginationComponent, IconComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiEvent, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-pagination-doc',
  standalone: true,
  imports: [CommonModule, PaginationComponent, IconComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './pagination-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationDocComponent {
  readonly currentPage = signal<number>(1);
  readonly currentBigPage = signal<number>(3);

  readonly commonTs = `import { Component, signal } from '@angular/core';
import { PaginationComponent } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [PaginationComponent],
  template: \`<ol-pagination [(currentPage)]="page" [totalPages]="10" (pageChange)="onPageChange($event)" />\`
})
export class MyPaginationComponent {
  readonly page = signal(1);
  onPageChange(newPage: number): void {
    console.log('Tải dữ liệu trang:', newPage);
  }
}`;

  readonly paginationCode = `<!-- Phân trang cơ bản 5 trang -->
<ol-pagination [(currentPage)]="currentPage" [totalPages]="5" />`;

  readonly bigPaginationCode = `<!-- Phân trang danh sách nhiều trang (12 trang) -->
<ol-pagination [(currentPage)]="currentBigPage" [totalPages]="12" />`;

  readonly paginationApiProperties: DocApiProperty[] = [
    {
      name: 'currentPage',
      type: 'model<number>',
      default: '1',
      description: 'Số trang hiện tại đang được chọn (two-way binding [(currentPage)]).',
    },
    {
      name: 'totalPages',
      type: 'input<number>',
      default: '1',
      description: 'Tổng số trang dữ liệu khả dụng.',
    },
    {
      name: 'showIcons',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiển thị biểu tượng mũi tên chuyển trang Trước / Sau.',
    },
  ];

  readonly paginationEvents: DocApiEvent[] = [
    {
      name: 'pageChange',
      type: 'output<number>',
      description: 'Phát ra số trang mới khi người dùng chuyển trang.',
    },
  ];
}
