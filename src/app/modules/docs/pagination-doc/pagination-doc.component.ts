import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaginationComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-pagination-doc',
  standalone: true,
  imports: [CommonModule, PaginationComponent, DocExampleComponent],
  templateUrl: './pagination-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationDocComponent {
  readonly currentPage = signal<number>(1);

  readonly paginationCode = `<ol-pagination
  [(currentPage)]="currentPage"
  [totalPages]="5"
/>`;
}
