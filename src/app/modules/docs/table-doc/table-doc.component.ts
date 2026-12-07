import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlEmpty } from '@edmicro/olkit/empty';
import { OlCheckbox } from '@edmicro/olkit/checkbox';
import { OlPagination } from '@edmicro/olkit/pagination';
import { OlProgress } from '@edmicro/olkit/progress';
import { OlRating } from '@edmicro/olkit/rating';
import { OlTable, OlTableRow, OlTableLoading } from '@edmicro/olkit/table';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  lucide_chevron_down,
  lucide_delete,
  lucide_info,
  lucide_plus,
  lucide_search,
} from '@edmicro/olkit-icons/lucide';
import { mynaui_edit } from '@edmicro/olkit-icons/mynaui';
import { solar_filter_linear } from '@edmicro/olkit-icons/solar';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

/** Bốn cột sắp xếp được của bảng bài tập. */
export type SortColumn = 'title' | 'deadline' | 'score' | 'status';

export interface AssignmentRecord {
  id: string;
  title: string;
  studentName: string;
  studentEmail: string;
  avatarText: string;
  deadline: string;
  score: number;
  status: 'submitted' | 'graded' | 'pending' | 'overdue';
  selected?: boolean;
}

export interface StudentScoreRecord {
  id: string;
  name: string;
  avatarText: string;
  avatarColor: 'brand' | 'green' | 'yellow' | 'red' | 'purple';
  mathScore: number;
  physicsScore: number;
  chemistryScore: number;
  totalScore: number;
  progress: number;
  rating: number;
  rank: 'Xuất sắc' | 'Giỏi' | 'Khá' | 'Trung bình';
}

@Component({
  selector: 'app-table-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlAvatar,
    OlBadge,
    OlButton,
    OlCheckbox,
    OlEmpty,
    OlIcon,
    OlTableLoading,
    OlTableRow,
    OlPagination,
    OlRating,
    OlProgress,
    DocApiTableComponent,
    DocExampleComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    OlTable,
    DocWhenToUseComponent,
  ],
  templateUrl: './table-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      lucide_chevron_down,
      lucide_delete,
      lucide_info,
      lucide_plus,
      lucide_search,
      mynaui_edit,
      solar_filter_linear,
    }),
  ],
})
export class TableDocComponent {
  // ── Khung xương bảng ─────────────────────────────────────────────
  readonly loadingHeaderHtml = `<!-- Mặc định vẽ CẢ hàng tiêu đề -->
<ol-table-loading [rows]="3" [columns]="3" />

<!-- Bảng thật đã có tiêu đề riêng ở trên: tắt để khỏi hai hàng chồng nhau -->
<ol-table-loading [rows]="3" [columns]="3" [showHeader]="false" />`;

  readonly searchQuery = signal<string>('');
  readonly selectedFilter = signal<string>('all');
  readonly currentPage = signal<number>(1);
  readonly pageSize = signal<number>(5);

  // 1. Dữ liệu chuẩn Figma #3284:22719 (Quản lý bài tập & bài kiểm tra)
  readonly assignments = signal<AssignmentRecord[]>([
    {
      id: '1',
      title: 'Bài 1. Tính đơn điệu của hàm số',
      studentName: 'Nguyễn Minh Anh',
      studentEmail: 'minhanh.nguyen@onluyen.vn',
      avatarText: 'MA',
      deadline: '15/03/2026',
      score: 8.5,
      status: 'graded',
      selected: false,
    },
    {
      id: '2',
      title: 'Bài 2. Cực trị của hàm số',
      studentName: 'Trần Gia Bảo',
      studentEmail: 'giabao.tran@onluyen.vn',
      avatarText: 'GB',
      deadline: '17/03/2026',
      score: 6.0,
      status: 'graded',
      selected: false,
    },
    {
      id: '3',
      title: 'Bài 3. Đạo hàm và Khảo sát hàm số',
      studentName: 'Lê Phương Trang',
      studentEmail: 'phuongtrang.le@onluyen.vn',
      avatarText: 'PT',
      deadline: '10/04/2026',
      score: 9.0,
      status: 'submitted',
      selected: false,
    },
    {
      id: '4',
      title: 'Bài 4. Tích phân và Ứng dụng thực tế',
      studentName: 'Phạm Quốc Hưng',
      studentEmail: 'quochung.pham@onluyen.vn',
      avatarText: 'QH',
      deadline: '05/05/2026',
      score: 7.5,
      status: 'submitted',
      selected: false,
    },
    {
      id: '5',
      title: 'Bài 5. Số phức và Biểu diễn hình học',
      studentName: 'Vũ Hải Đăng',
      studentEmail: 'haidang.vu@onluyen.vn',
      avatarText: 'HĐ',
      deadline: '30/01/2026',
      score: 10.0,
      status: 'graded',
      selected: false,
    },
    {
      id: '6',
      title: 'Bài 6. Hình học không gian Oxyz',
      studentName: 'Đỗ Bảo Ngọc',
      studentEmail: 'baongoc.do@onluyen.vn',
      avatarText: 'BN',
      deadline: '12/06/2026',
      score: 5.5,
      status: 'pending',
      selected: false,
    },
    {
      id: '7',
      title: 'Bài 7. Xác suất và Biến cố ngẫu nhiên',
      studentName: 'Hoàng Tuấn Kiệt',
      studentEmail: 'tuankiet.hoang@onluyen.vn',
      avatarText: 'TK',
      deadline: '18/07/2026',
      score: 4.5,
      status: 'overdue',
      selected: false,
    },
    {
      id: '8',
      title: 'Bài 8. Tổ hợp và Chỉnh hợp nâng cao',
      studentName: 'Bùi Khánh Linh',
      studentEmail: 'khanhlinh.bui@onluyen.vn',
      avatarText: 'KL',
      deadline: '25/08/2026',
      score: 7.0,
      status: 'submitted',
      selected: false,
    },
  ]);

  // 2. Dữ liệu Bảng điểm tổng hợp học sinh khối A00
  readonly studentScores = signal<StudentScoreRecord[]>([
    {
      id: '1',
      name: 'Nguyễn Hoàng Long',
      avatarText: 'NL',
      avatarColor: 'brand',
      mathScore: 9.6,
      physicsScore: 9.2,
      chemistryScore: 9.4,
      totalScore: 28.2,
      progress: 94,
      rating: 5,
      rank: 'Xuất sắc',
    },
    {
      id: '2',
      name: 'Trần Minh Anh',
      avatarText: 'MA',
      avatarColor: 'green',
      mathScore: 8.8,
      physicsScore: 8.5,
      chemistryScore: 8.6,
      totalScore: 25.9,
      progress: 86,
      rating: 4.5,
      rank: 'Giỏi',
    },
    {
      id: '3',
      name: 'Lê Quốc Bảo',
      avatarText: 'QB',
      avatarColor: 'yellow',
      mathScore: 7.2,
      physicsScore: 7.0,
      chemistryScore: 7.5,
      totalScore: 21.7,
      progress: 72,
      rating: 4,
      rank: 'Khá',
    },
    {
      id: '4',
      name: 'Phạm Thu Trang',
      avatarText: 'TT',
      avatarColor: 'purple',
      mathScore: 5.5,
      physicsScore: 6.0,
      chemistryScore: 5.8,
      totalScore: 17.3,
      progress: 58,
      rating: 3,
      rank: 'Trung bình',
    },
  ]);

  /**
   * Sắp xếp bảng — cột đang sắp và chiều sắp.
   *
   * Demo trước đây có BỐN icon `sort` chỉ để trang trí: bấm không phản ứng,
   * không tab tới được, `aria-sort` bằng 0 trên toàn repo, trong khi mô tả
   * hứa "Hỗ trợ sorting". Người dùng chuột bấm tưởng hỏng, người dùng bàn
   * phím không biết có tồn tại (BUG-028 §3).
   *
   * `ol-table` là KHUNG — `<thead>`/`<th scope="col">` do nơi gọi viết, nên sắp xếp làm
   * ở đây là đúng vai, không phải thiếu tính năng của thư viện.
   */
  readonly sortColumn = signal<SortColumn | null>(null);
  readonly sortDirection = signal<'asc' | 'desc'>('asc');

  /**
   * Bấm cột: lần đầu sắp tăng, bấm lại đảo chiều, bấm lần ba bỏ sắp xếp.
   *
   * Ba trạng thái chứ không phải hai: không có đường quay về thứ tự gốc thì
   * người dùng lỡ tay bấm là mất luôn thứ tự ban đầu.
   */
  toggleSort(column: SortColumn): void {
    if (this.sortColumn() !== column) {
      this.sortColumn.set(column);
      this.sortDirection.set('asc');
    } else if (this.sortDirection() === 'asc') {
      this.sortDirection.set('desc');
    } else {
      this.sortColumn.set(null);
    }
    this.currentPage.set(1);
  }

  /** Giá trị `aria-sort` của một cột — `null` thì không đặt thuộc tính. */
  ariaSortOf(column: SortColumn): 'ascending' | 'descending' | null {
    if (this.sortColumn() !== column) return null;
    return this.sortDirection() === 'asc' ? 'ascending' : 'descending';
  }

  /**
   * `dd/MM/yyyy` KHÔNG so sánh được bằng chuỗi: `'10/04/2026' < '30/01/2026'`
   * theo thứ tự chữ, nhưng tháng 4 sau tháng 1. Phải đổi sang ngày thật.
   */
  private deadlineValue(raw: string): number {
    const [d, m, y] = raw.split('/').map(Number);
    return new Date(y, (m ?? 1) - 1, d ?? 1).getTime();
  }

  // Lọc, tìm kiếm rồi SẮP XẾP dữ liệu bảng bài tập
  readonly filteredAssignments = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const f = this.selectedFilter();
    const list = this.assignments().filter((item) => {
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.studentName.toLowerCase().includes(q) ||
        item.studentEmail.toLowerCase().includes(q);
      const matchFilter = f === 'all' || item.status === f;
      return matchQuery && matchFilter;
    });

    const col = this.sortColumn();
    if (!col) return list;

    const dir = this.sortDirection() === 'asc' ? 1 : -1;
    // `slice()` trước `sort()`: `sort` đổi TẠI CHỖ. Ở đây `filter` đã trả
    // mảng mới nên không sao, nhưng giữ `slice()` làm nếp — đổi `filter`
    // thành đường tắt trả thẳng `this.assignments()` là ghi đè dữ liệu gốc.
    return list.slice().sort((a, b) => {
      switch (col) {
        case 'title':
          return dir * a.title.localeCompare(b.title, 'vi');
        case 'deadline':
          return dir * (this.deadlineValue(a.deadline) - this.deadlineValue(b.deadline));
        case 'score':
          return dir * (a.score - b.score);
        case 'status':
          return dir * a.status.localeCompare(b.status, 'vi');
      }
    });
  });

  // Phân trang danh sách bài tập
  readonly pagedAssignments = computed(() => {
    const list = this.filteredAssignments();
    const start = (this.currentPage() - 1) * this.pageSize();
    return list.slice(start, start + this.pageSize());
  });

  /**
   * Ba trạng thái của ô "chọn tất cả" đều tính theo TRANG ĐANG HIỆN, không
   * theo toàn bộ danh sách — người dùng chỉ nhìn thấy và bấm được 5 hàng của
   * trang này.
   *
   * Đo /table ngày 2026-09-15: chọn đủ cả 5 hàng đang hiện mà ô đầu bảng vẫn
   * là dấu gạch, vì `selectAll` cũ so với `assignments()` (10 bản ghi) nên
   * không bao giờ đủ. Ô "một phần" cũng không có: `<input type=checkbox>` thô
   * chỉ có hai trạng thái, chọn 2/5 hàng thì đầu bảng hiện y như chưa chọn gì.
   */
  private readonly selectedOnPageCount = computed(
    () => this.pagedAssignments().filter((x) => x.selected).length,
  );

  readonly allOnPageSelected = computed(() => {
    const n = this.pagedAssignments().length;
    return n > 0 && this.selectedOnPageCount() === n;
  });

  readonly partiallySelected = computed(() => {
    const selected = this.selectedOnPageCount();
    return selected > 0 && selected < this.pagedAssignments().length;
  });

  toggleSelectAll(): void {
    // Chỉ đụng các hàng đang hiện; hàng ở trang khác giữ nguyên lựa chọn.
    const next = !this.allOnPageSelected();
    const idsOnPage = new Set(this.pagedAssignments().map((x) => x.id));
    this.assignments.update((list) =>
      list.map((item) => (idsOnPage.has(item.id) ? { ...item, selected: next } : item)),
    );
  }

  toggleItem(id: string): void {
    this.assignments.update((list) =>
      list.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item)),
    );
  }

  readonly tableRowApiProperties: DocApiProperty[] = [
    {
      name: 'selected',
      type: 'boolean',
      default: 'false',
      description:
        'Hàng đang được chọn — Figma Trạng thái=Đã chọn, nền bg-brand-softer. Thắng striped.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Hàng vô hiệu — mờ đi và chặn tương tác (Figma Trạng thái=Vô hiệu).',
    },
    {
      name: 'striped',
      type: 'boolean',
      default: 'false',
      description: 'Hàng ở vị trí sọc — nền bg-neutral-secondary-medium (Figma Trạng thái=Sọc).',
    },
    {
      name: 'hoverable',
      type: 'boolean',
      default: 'true',
      description: 'Đổi nền khi rê chuột. Tự tắt khi hàng đã chọn hoặc vô hiệu để không đè nền.',
    },
  ];

  readonly tableLoadingApiProperties: DocApiProperty[] = [
    {
      name: 'columns',
      type: 'number',
      default: '4',
      description:
        'Số cột — phải khớp bảng thật, nếu không bố cục giật khi dữ liệu về. Giá trị ngoài miền bị kẹp về 1–24.',
    },
    {
      name: 'rows',
      type: 'number',
      default: '5',
      description: 'Số dòng giả. Figma vẽ 5. Kẹp về 1–50.',
    },
    {
      name: 'showHeader',
      type: 'boolean',
      default: 'true',
      description: 'Vẽ cả hàng tiêu đề giả (cao 38px, nền bg-brand-softer theo Figma).',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Đang tải dữ liệu bảng'",
      description: 'Nhãn trợ năng cho vùng role=status.',
    },
  ];

  readonly tableApiProperties: DocApiProperty[] = [
    {
      name: 'striped',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật chế độ kẻ sọc xen kẽ các dòng bảng chẵn lẻ.',
    },
    {
      name: 'stripedColumns',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật chế độ kẻ sọc xen kẽ theo CỘT (Figma Type=Striped columns).',
    },
    {
      name: 'hoverable',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật hiệu ứng sáng nền khi rê chuột vào từng dòng.',
    },
    {
      name: 'caption',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề bảng, sinh thẻ <caption> ở đầu bảng. Rỗng thì không sinh.',
    },
  ];

  // ============================================================================
  // CODE EXAMPLES ĐẦY ĐỦ CHO TỪ EXAMPLE (htmlCode, tsCode)
  // ============================================================================

  readonly interactiveTableHtml = `<div class="w-full bg-neutral-primary rounded-md border border-default shadow-sm overflow-hidden">
  <!-- Top Toolbar -->
  <div class="p-4 bg-neutral-secondary/70 border-b border-default flex flex-wrap items-center justify-between gap-3">
    <div class="relative w-64">
      <ol-icon name="search" size="xs" class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-disabled"></ol-icon>
      <input
        type="text"
        placeholder="Tìm học sinh hoặc bài tập..."
        [(ngModel)]="searchQuery"
        class="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-neutral-primary border border-default text-heading focus:outline-none focus:ring-2 focus:ring-brand-subtle"
      />
    </div>

    <div class="flex items-center gap-2">
      <!-- Filter Dropdown -->
      <div class="relative flex items-center rounded-md bg-neutral-primary border border-default px-3 py-1.5 text-xs font-medium text-body shadow-2xs">
        <ol-icon name="filter" size="xs" class="text-fg-disabled mr-2"></ol-icon>
        <select
          [(ngModel)]="selectedFilter"
          class="bg-transparent border-none focus:outline-none text-xs text-body cursor-pointer pr-4 appearance-none"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="graded">Đã chấm</option>
          <option value="submitted">Đã nộp</option>
          <option value="pending">Chưa nộp</option>
          <option value="overdue">Quá hạn</option>
        </select>
        <ol-icon name="chevron-down" size="xs" class="text-fg-disabled pointer-events-none -ml-3"></ol-icon>
      </div>

      <ol-button color="brand" size="sm">
        <ol-icon name="plus" size="xs" class="mr-1.5"></ol-icon>
        <span>Giao bài mới</span>
      </ol-button>
    </div>
  </div>

  <!-- Table Content -->
  <div class="overflow-x-auto">
    <table class="w-full text-left border-collapse text-xs text-body">
      <thead class="bg-brand-soft/50 text-2xs font-bold uppercase tracking-wider text-body border-b border-default">
        <tr>
          <th scope="col" class="p-3.5 w-12 text-center">
            <ol-checkbox [standalone]="true" size="sm" [checked]="allOnPageSelected()" [indeterminate]="partiallySelected()" (checkedChange)="toggleSelectAll()" />
          </th>
          <th scope="col" class="py-3 px-4" [attr.aria-sort]="ariaSortOf('title')">
            <button type="button" (click)="toggleSort('title')" class="flex w-full items-center gap-1.5 font-bold uppercase tracking-wider">
              <span>Bài tập &amp; Học sinh</span>
              <ol-icon [name]="sortColumn() !== 'title' ? 'sort' : sortDirection() === 'asc' ? 'alt-arrow-up' : 'alt-arrow-down'" size="xs" [class]="sortColumn() === 'title' ? 'text-fg-brand' : 'text-fg-disabled'" />
            </button>
          </th>
          <th scope="col" class="py-3 px-4" [attr.aria-sort]="ariaSortOf('deadline')">
            <button type="button" (click)="toggleSort('deadline')" class="flex w-full items-center gap-1.5 font-bold uppercase tracking-wider">
              <span>Hạn nộp</span>
              <ol-icon [name]="sortColumn() !== 'deadline' ? 'sort' : sortDirection() === 'asc' ? 'alt-arrow-up' : 'alt-arrow-down'" size="xs" [class]="sortColumn() === 'deadline' ? 'text-fg-brand' : 'text-fg-disabled'" />
            </button>
          </th>
          <th scope="col" class="py-3 px-4 text-center" [attr.aria-sort]="ariaSortOf('score')">
            <button type="button" (click)="toggleSort('score')" class="flex w-full items-center justify-center gap-1.5 font-bold uppercase tracking-wider">
              <span>Điểm</span>
              <ol-icon [name]="sortColumn() !== 'score' ? 'sort' : sortDirection() === 'asc' ? 'alt-arrow-up' : 'alt-arrow-down'" size="xs" [class]="sortColumn() === 'score' ? 'text-fg-brand' : 'text-fg-disabled'" />
            </button>
          </th>
          <th scope="col" class="py-3 px-4" [attr.aria-sort]="ariaSortOf('status')">
            <button type="button" (click)="toggleSort('status')" class="flex w-full items-center gap-1.5 font-bold uppercase tracking-wider">
              <span>Trạng thái</span>
              <ol-icon [name]="sortColumn() !== 'status' ? 'sort' : sortDirection() === 'asc' ? 'alt-arrow-up' : 'alt-arrow-down'" size="xs" [class]="sortColumn() === 'status' ? 'text-fg-brand' : 'text-fg-disabled'" />
            </button>
          </th>
          <th scope="col" class="py-3 px-4 text-right">Thao tác</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-default">
        @for (item of pagedAssignments(); track item.id) {
          <tr class="hover:bg-neutral-secondary/80 transition-colors">
            <td class="p-3.5 text-center">
              <ol-checkbox [standalone]="true" size="sm" [checked]="!!item.selected" (checkedChange)="toggleItem(item.id)" />
            </td>
            <td class="py-3 px-4">
              <div class="flex items-center gap-3">
                <ol-avatar [text]="item.avatarText" size="sm" shape="circle"></ol-avatar>
                <div class="min-w-0">
                  <div class="font-semibold text-heading truncate">{{ item.title }}</div>
                  <div class="text-2xs text-body-subtle mt-0.5">{{ item.studentName }} • {{ item.studentEmail }}</div>
                </div>
              </div>
            </td>
            <td class="py-3 px-4">
              <div class="flex items-center gap-1.5 text-body font-medium">
                <ol-icon name="calendar" size="xs" class="text-fg-disabled"></ol-icon>
                <span>{{ item.deadline }}</span>
              </div>
            </td>
            <td class="py-3 px-4 text-center font-bold text-sm" 
                [class.text-fg-success]="item.score >= 8" 
                [class.text-fg-warning]="item.score >= 6 && item.score < 8" 
                [class.text-fg-danger]="item.score < 6">
              {{ item.score }}
            </td>
            <td class="py-3 px-4">
              @if (item.status === 'graded') {
                <ol-badge color="green" size="xs" shape="pill">Đã chấm</ol-badge>
              } @else if (item.status === 'submitted') {
                <ol-badge color="brand" size="xs" shape="pill">Đã nộp</ol-badge>
              } @else if (item.status === 'pending') {
                <ol-badge color="yellow" size="xs" shape="pill">Chưa nộp</ol-badge>
              } @else {
                <ol-badge color="red" size="xs" shape="pill">Quá hạn</ol-badge>
              }
            </td>
            <td class="py-3 px-4 text-right space-x-1">
              <button type="button" class="p-1.5 text-body-subtle hover:text-fg-brand rounded-lg hover:bg-neutral-tertiary cursor-pointer" title="Chỉnh sửa">
                <ol-icon name="edit" size="xs"></ol-icon>
              </button>
              <button type="button" class="p-1.5 text-body-subtle hover:text-fg-danger rounded-lg hover:bg-danger-soft/40 cursor-pointer" title="Xóa">
                <ol-icon name="trash" size="xs"></ol-icon>
              </button>
            </td>
          </tr>
        }
      </tbody>
    </table>
  </div>

  <!-- Pagination -->
  <div class="px-4 py-3 bg-neutral-secondary/70 border-t border-default">
    <ol-pagination
      type="default"
      [total]="filteredAssignments().length"
      [(pageSize)]="pageSize"
      [(pageIndex)]="currentPage"
      [showInfo]="true"
    ></ol-pagination>
  </div>
</div>`;

  readonly interactiveTableTs = `import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlAvatar } from '@edmicro/olkit/avatar'
import { OlBadge } from '@edmicro/olkit/badge'
import { OlButton } from '@edmicro/olkit/button'
import { OlCheckbox } from '@edmicro/olkit/checkbox'
import { OlPagination } from '@edmicro/olkit/pagination';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

type SortColumn = 'title' | 'deadline' | 'score' | 'status';

interface AssignmentRecord {
  id: string;
  title: string;
  studentName: string;
  studentEmail: string;
  avatarText: string;
  deadline: string;
  score: number;
  status: 'submitted' | 'graded' | 'pending' | 'overdue';
  selected?: boolean;
}

@Component({
  selector: 'app-interactive-table',
  standalone: true,
  imports: [CommonModule, FormsModule, OlAvatar, OlBadge, OlButton, OlCheckbox, OlIcon, OlPagination],
  templateUrl: './interactive-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InteractiveTableComponent {
  readonly searchQuery = signal<string>('');
  readonly selectedFilter = signal<string>('all');
  readonly currentPage = signal<number>(1);
  readonly pageSize = signal<number>(5);

  readonly assignments = signal<AssignmentRecord[]>([
    {
      id: '1',
      title: 'Bài 1. Tính đơn điệu của hàm số',
      studentName: 'Nguyễn Minh Anh',
      studentEmail: 'minhanh.nguyen@onluyen.vn',
      avatarText: 'MA',
      deadline: '15/03/2026',
      score: 8.5,
      status: 'graded',
      selected: false,
    },
    {
      id: '2',
      title: 'Bài 2. Cực trị của hàm số',
      studentName: 'Trần Gia Bảo',
      studentEmail: 'giabao.tran@onluyen.vn',
      avatarText: 'GB',
      deadline: '17/03/2026',
      score: 6.0,
      status: 'graded',
      selected: false,
    },
    {
      id: '3',
      title: 'Bài 3. Đạo hàm và Khảo sát hàm số',
      studentName: 'Lê Phương Trang',
      studentEmail: 'phuongtrang.le@onluyen.vn',
      avatarText: 'PT',
      deadline: '10/04/2026',
      score: 9.0,
      status: 'submitted',
      selected: false,
    },
    {
      id: '4',
      title: 'Bài 4. Tích phân và Ứng dụng thực tế',
      studentName: 'Phạm Quốc Hưng',
      studentEmail: 'quochung.pham@onluyen.vn',
      avatarText: 'QH',
      deadline: '05/05/2026',
      score: 7.5,
      status: 'submitted',
      selected: false,
    },
    {
      id: '5',
      title: 'Bài 5. Số phức và Biểu diễn hình học',
      studentName: 'Vũ Hải Đăng',
      studentEmail: 'haidang.vu@onluyen.vn',
      avatarText: 'HĐ',
      deadline: '30/01/2026',
      score: 10.0,
      status: 'graded',
      selected: false,
    },
    {
      id: '6',
      title: 'Bài 6. Hình học không gian Oxyz',
      studentName: 'Đỗ Bảo Ngọc',
      studentEmail: 'baongoc.do@onluyen.vn',
      avatarText: 'BN',
      deadline: '12/06/2026',
      score: 5.5,
      status: 'pending',
      selected: false,
    },
    {
      id: '7',
      title: 'Bài 7. Xác suất và Biến cố ngẫu nhiên',
      studentName: 'Hoàng Tuấn Kiệt',
      studentEmail: 'tuankiet.hoang@onluyen.vn',
      avatarText: 'TK',
      deadline: '18/07/2026',
      score: 4.5,
      status: 'overdue',
      selected: false,
    },
    {
      id: '8',
      title: 'Bài 8. Tổ hợp và Chỉnh hợp nâng cao',
      studentName: 'Bùi Khánh Linh',
      studentEmail: 'khanhlinh.bui@onluyen.vn',
      avatarText: 'KL',
      deadline: '25/08/2026',
      score: 7.0,
      status: 'submitted',
      selected: false,
    },
  ]);

  readonly filteredAssignments = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const f = this.selectedFilter();
    return this.assignments().filter((item) => {
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.studentName.toLowerCase().includes(q) ||
        item.studentEmail.toLowerCase().includes(q);
      const matchFilter = f === 'all' || item.status === f;
      return matchQuery && matchFilter;
    });
  });

  readonly pagedAssignments = computed(() => {
    const list = this.filteredAssignments();
    const start = (this.currentPage() - 1) * this.pageSize();
    return list.slice(start, start + this.pageSize());
  });

  private readonly selectedOnPageCount = computed(
    () => this.pagedAssignments().filter((x) => x.selected).length
  );

  readonly allOnPageSelected = computed(() => {
    const n = this.pagedAssignments().length;
    return n > 0 && this.selectedOnPageCount() === n;
  });

  readonly partiallySelected = computed(() => {
    const daChon = this.selectedOnPageCount();
    return daChon > 0 && daChon < this.pagedAssignments().length;
  });

  toggleSelectAll(): void {
    const next = !this.allOnPageSelected();
    const idTrongTrang = new Set(this.pagedAssignments().map((x) => x.id));
    this.assignments.update((list) =>
      list.map((item) => (idTrongTrang.has(item.id) ? { ...item, selected: next } : item))
    );
  }

  toggleItem(id: string): void {
    this.assignments.update((list) =>
      list.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item))
    );
  }
}`;

  readonly stripedTableHtml = `<div class="w-full bg-neutral-primary rounded-md border border-default shadow-sm overflow-hidden">
  <div class="overflow-x-auto">
    <table class="w-full text-left border-collapse text-xs text-body">
      <thead class="bg-neutral-tertiary/80 font-bold uppercase text-2xs text-body border-b border-default">
        <tr>
          <th scope="col" class="py-3 px-4">Mã số</th>
          <th scope="col" class="py-3 px-4">Tên bài thi</th>
          <th scope="col" class="py-3 px-4 text-center">Số câu</th>
          <th scope="col" class="py-3 px-4 text-center">Thời gian</th>
          <th scope="col" class="py-3 px-4">Khối lớp</th>
          <th scope="col" class="py-3 px-4 text-right">Lượt thi</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-default">
        @for (exam of exams; track exam.id) {
          <tr 
            [class.bg-neutral-secondary]="$index % 2 === 0" 
            class="hover:bg-brand-soft/60 transition-colors"
          >
            <td class="py-3 px-4 font-mono font-medium text-fg-brand">{{ exam.code }}</td>
            <td class="py-3 px-4 font-semibold text-heading">{{ exam.title }}</td>
            <td class="py-3 px-4 text-center font-medium">{{ exam.questions }} câu</td>
            <td class="py-3 px-4 text-center font-medium">{{ exam.duration }} phút</td>
            <td class="py-3 px-4"><ol-badge color="brand" size="xs">{{ exam.grade }}</ol-badge></td>
            <td class="py-3 px-4 text-right font-bold text-heading">{{ exam.attempts }}</td>
          </tr>
        }
      </tbody>
    </table>
  </div>
</div>`;

  readonly stripedTableTs = `import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge';

interface ExamRecord {
  id: string;
  code: string;
  title: string;
  questions: number;
  duration: number;
  grade: string;
  attempts: number;
}

@Component({
  selector: 'app-striped-table',
  standalone: true,
  imports: [CommonModule, OlBadge],
  templateUrl: './striped-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StripedTableComponent {
  readonly exams: ExamRecord[] = [
    { id: '1', code: '#THPT-01', title: 'Đề thi thử Tốt nghiệp THPT 2026 môn Toán', questions: 50, duration: 90, grade: 'Khối 12', attempts: 1240 },
    { id: '2', code: '#THPT-02', title: 'Đề thi thử Tốt nghiệp THPT 2026 môn Vật Lý', questions: 40, duration: 50, grade: 'Khối 12', attempts: 1355 },
    { id: '3', code: '#THPT-03', title: 'Đề thi thử Tốt nghiệp THPT 2026 môn Hóa Học', questions: 40, duration: 50, grade: 'Khối 12', attempts: 1470 },
    { id: '4', code: '#THPT-04', title: 'Đề thi thử Tốt nghiệp THPT 2026 môn Sinh Học', questions: 40, duration: 50, grade: 'Khối 12', attempts: 1585 },
    { id: '5', code: '#THPT-05', title: 'Đề thi thử Tốt nghiệp THPT 2026 môn Tiếng Anh', questions: 50, duration: 60, grade: 'Khối 12', attempts: 1700 },
  ];
}`;

  readonly richCellTableHtml = `<div class="w-full bg-neutral-primary rounded-md border border-default shadow-sm overflow-hidden">
  <div class="overflow-x-auto">
    <table class="w-full text-left border-collapse text-xs text-body">
      <thead class="bg-neutral-secondary/80 font-bold uppercase text-2xs text-body-subtle border-b border-default">
        <tr>
          <th scope="col" class="py-3 px-4">Thí sinh</th>
          <th scope="col" class="py-3 px-4 text-center">Điểm A00</th>
          <th scope="col" class="py-3 px-4">Tiến độ ôn tập</th>
          <th scope="col" class="py-3 px-4">Đánh giá</th>
          <th scope="col" class="py-3 px-4 text-right">Xếp loại</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-default">
        @for (student of students; track student.id) {
          <tr class="hover:bg-neutral-secondary/50 transition-colors">
            <td class="py-3 px-4">
              <div class="flex items-center gap-2.5">
                <ol-avatar [text]="student.avatarText" size="sm"></ol-avatar>
                <span class="font-bold text-heading">{{ student.name }}</span>
              </div>
            </td>
            <td class="py-3 px-4 text-center font-bold text-fg-brand text-sm">
              {{ student.totalScore }}
            </td>
            <td class="py-3 px-4 w-48">
              <div class="space-y-1">
                <div class="flex justify-between text-2xs font-semibold">
                  <span>{{ student.progress }}%</span>
                </div>
                <ol-progress [progress]="student.progress" [color]="student.progress >= 80 ? 'success' : 'brand'" size="sm"></ol-progress>
              </div>
            </td>
            <td class="py-3 px-4">
              <ol-rating [rating]="student.rating"></ol-rating>
            </td>
            <td class="py-3 px-4 text-right">
              @if (student.rank === 'Xuất sắc') {
                <ol-badge color="green" size="xs">Xuất sắc</ol-badge>
              } @else if (student.rank === 'Giỏi') {
                <ol-badge color="brand" size="xs">Giỏi</ol-badge>
              } @else if (student.rank === 'Khá') {
                <ol-badge color="yellow" size="xs">Khá</ol-badge>
              } @else {
                <ol-badge color="gray" size="xs">Trung bình</ol-badge>
              }
            </td>
          </tr>
        }
      </tbody>
    </table>
  </div>
</div>`;

  readonly richCellTableTs = `import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlAvatar } from '@edmicro/olkit/avatar'
import { OlBadge } from '@edmicro/olkit/badge'
import { OlProgress } from '@edmicro/olkit/progress'
import { OlRating } from '@edmicro/olkit/rating';

interface StudentScoreRecord {
  id: string;
  name: string;
  avatarText: string;
  totalScore: number;
  progress: number;
  rating: number;
  rank: 'Xuất sắc' | 'Giỏi' | 'Khá' | 'Trung bình';
}

@Component({
  selector: 'app-rich-cell-table',
  standalone: true,
  imports: [CommonModule, OlAvatar, OlBadge, OlProgress, OlRating],
  templateUrl: './rich-cell-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RichCellTableComponent {
  readonly students: StudentScoreRecord[] = [
    { id: '1', name: 'Nguyễn Hoàng Long', avatarText: 'NL', totalScore: 28.2, progress: 94, rating: 5, rank: 'Xuất sắc' },
    { id: '2', name: 'Trần Minh Anh', avatarText: 'MA', totalScore: 25.9, progress: 86, rating: 4.5, rank: 'Giỏi' },
    { id: '3', name: 'Lê Quốc Bảo', avatarText: 'QB', totalScore: 21.7, progress: 72, rating: 4, rank: 'Khá' },
    { id: '4', name: 'Phạm Thu Trang', avatarText: 'TT', totalScore: 17.3, progress: 58, rating: 3, rank: 'Trung bình' },
  ];
}`;

  readonly rowStatesHtml = `<ol-table [hoverable]="true">
  <tbody>
    <ol-table-row>…</ol-table-row>
    <ol-table-row [striped]="true">…</ol-table-row>
    <ol-table-row [selected]="true">…</ol-table-row>
    <ol-table-row [disabled]="true">…</ol-table-row>
  </tbody>
</ol-table>`;

  readonly loadingSkeletonHtml = `<!-- Giữ ĐÚNG số cột của bảng thật, nếu không bố cục sẽ giật khi dữ liệu về -->
<ol-table-loading [columns]="5" [rows]="5" />`;

  readonly loadingSkeletonTs = `import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-skeleton-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loading-skeleton-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoadingSkeletonTableComponent {
  // Không cần data, chỉ render skeleton UI với animate-pulse
}`;

  readonly emptyStateHtml = `<div class="w-full bg-neutral-primary rounded-lg border border-default shadow-sm overflow-hidden">
  <ol-empty
    icon="document-text"
    title="Chưa có bài tập nào"
    description="Bấm Giao bài mới để tạo bài tập đầu tiên cho lớp học của bạn."
  >
    <ol-button actions color="brand" size="base">
      <ol-icon name="plus" size="xs" class="mr-1.5" />
      <span>Giao bài mới</span>
    </ol-button>
  </ol-empty>
</div>`;

  readonly emptyStateTs = `import { Component, ChangeDetectionStrategy } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlEmpty } from '@edmicro/olkit/empty';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { solar_filter_linear } from '@edmicro/olkit-icons/solar';
import { lucide_chevron_down, lucide_delete, lucide_info, lucide_plus, lucide_search } from '@edmicro/olkit-icons/lucide';
import { mynaui_edit } from '@edmicro/olkit-icons/mynaui';

@Component({
  selector: 'app-empty-state-table',
  standalone: true,
  imports: [OlButton, OlEmpty, OlIcon],
  templateUrl: './empty-state-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmptyStateTableComponent {
  // Không có dữ liệu, chỉ hiển thị Empty State UI
}`;

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'striped', type: 'boolean', value: true, default: false },
    { name: 'stripedColumns', type: 'boolean', value: false, default: false },
    { name: 'hoverable', type: 'boolean', value: true, default: false },
    { name: 'caption', type: 'text', value: '', default: '' },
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
}
