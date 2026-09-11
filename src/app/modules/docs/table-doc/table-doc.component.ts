import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AvatarComponent,
  BadgeComponent,
  ButtonComponent,
  IconComponent,
  PaginationComponent,
  RatingComponent,
  ProgressComponent,
} from '@edmicro/olkit';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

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
    AvatarComponent,
    BadgeComponent,
    ButtonComponent,
    IconComponent,
    PaginationComponent,
    RatingComponent,
    ProgressComponent,
    DocApiTableComponent,
    DocExampleComponent,
    FigmaLinkComponent,
  ],
  templateUrl: './table-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableDocComponent {
  readonly searchQuery = signal<string>('');
  readonly selectedFilter = signal<string>('all');
  readonly selectAll = signal<boolean>(false);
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

  // Lọc và tìm kiếm dữ liệu bảng bài tập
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

  // Phân trang danh sách bài tập
  readonly pagedAssignments = computed(() => {
    const list = this.filteredAssignments();
    const start = (this.currentPage() - 1) * this.pageSize();
    return list.slice(start, start + this.pageSize());
  });

  toggleSelectAll(): void {
    const next = !this.selectAll();
    this.selectAll.set(next);
    this.assignments.update((list) => list.map((item) => ({ ...item, selected: next })));
  }

  toggleItem(id: string): void {
    this.assignments.update((list) =>
      list.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item)),
    );
    const allChecked = this.assignments().every((item) => item.selected);
    this.selectAll.set(allChecked);
  }

  readonly tableApiProperties: DocApiProperty[] = [
    {
      name: 'striped',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bật chế độ kẻ sọc xen kẽ các dòng bảng chẵn lẻ.',
    },
    {
      name: 'hoverable',
      type: 'input<boolean>',
      default: 'true',
      description: 'Bật hiệu ứng sáng nền khi rê chuột vào từng dòng.',
    },
    {
      name: 'bordered',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiển thị viền bao quanh bảng và giữa các ô.',
    },
    {
      name: 'compact',
      type: 'input<boolean>',
      default: 'false',
      description: 'Giảm padding dọc các dòng để tiết kiệm không gian.',
    },
  ];

  // ============================================================================
  // CODE EXAMPLES ĐẦY ĐỦ CHO TỪ EXAMPLE (htmlCode, tsCode)
  // ============================================================================

  readonly interactiveTableHtml = `<div class="w-full bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
  <!-- Top Toolbar -->
  <div class="p-4 bg-gray-50/70 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3">
    <div class="relative w-64">
      <ol-icon name="search" size="xs" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></ol-icon>
      <input
        type="text"
        placeholder="Tìm học sinh hoặc bài tập..."
        [(ngModel)]="searchQuery"
        class="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
      />
    </div>

    <div class="flex items-center gap-2">
      <!-- Filter Dropdown -->
      <div class="relative flex items-center rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-200 shadow-2xs">
        <ol-icon name="filter" size="xs" class="text-gray-400 mr-2"></ol-icon>
        <select
          [(ngModel)]="selectedFilter"
          class="bg-transparent border-none focus:outline-none text-xs text-gray-700 dark:text-gray-200 cursor-pointer pr-4 appearance-none"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="graded">Đã chấm</option>
          <option value="submitted">Đã nộp</option>
          <option value="pending">Chưa nộp</option>
          <option value="overdue">Quá hạn</option>
        </select>
        <ol-icon name="chevron-down" size="xs" class="text-gray-400 pointer-events-none -ml-3"></ol-icon>
      </div>

      <ol-button color="brand" size="sm">
        <ol-icon name="plus" size="xs" class="mr-1.5"></ol-icon>
        <span>Giao bài mới</span>
      </ol-button>
    </div>
  </div>

  <!-- Table Content -->
  <div class="overflow-x-auto">
    <table class="w-full text-left border-collapse text-xs text-gray-700 dark:text-gray-200">
      <thead class="bg-brand-50/50 dark:bg-gray-800/90 text-2xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
        <tr>
          <th class="p-3.5 w-12 text-center">
            <input type="checkbox" [(ngModel)]="selectAll" (change)="toggleSelectAll()" class="rounded text-brand-700 focus:ring-brand-500 cursor-pointer" />
          </th>
          <th class="py-3 px-4">
            <div class="flex items-center gap-1.5">
              <span>Bài tập & Học sinh</span>
              <ol-icon name="sort" size="xs" class="text-gray-400"></ol-icon>
            </div>
          </th>
          <th class="py-3 px-4">
            <div class="flex items-center gap-1.5">
              <span>Hạn nộp</span>
              <ol-icon name="sort" size="xs" class="text-gray-400"></ol-icon>
            </div>
          </th>
          <th class="py-3 px-4 text-center">
            <div class="flex items-center justify-center gap-1.5">
              <span>Điểm</span>
              <ol-icon name="sort" size="xs" class="text-gray-400"></ol-icon>
            </div>
          </th>
          <th class="py-3 px-4">
            <div class="flex items-center gap-1.5">
              <span>Trạng thái</span>
              <ol-icon name="sort" size="xs" class="text-gray-400"></ol-icon>
            </div>
          </th>
          <th class="py-3 px-4 text-right">Thao tác</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
        @for (item of pagedAssignments(); track item.id) {
          <tr class="hover:bg-gray-50/80 dark:hover:bg-gray-800/40 transition-colors">
            <td class="p-3.5 text-center">
              <input type="checkbox" [checked]="item.selected" (change)="toggleItem(item.id)" class="rounded text-brand-700 focus:ring-brand-500 cursor-pointer" />
            </td>
            <td class="py-3 px-4">
              <div class="flex items-center gap-3">
                <ol-avatar [text]="item.avatarText" size="sm" shape="circle"></ol-avatar>
                <div class="min-w-0">
                  <div class="font-semibold text-gray-900 dark:text-white truncate">{{ item.title }}</div>
                  <div class="text-2xs text-gray-400 mt-0.5">{{ item.studentName }} • {{ item.studentEmail }}</div>
                </div>
              </div>
            </td>
            <td class="py-3 px-4">
              <div class="flex items-center gap-1.5 text-gray-600 dark:text-gray-300 font-medium">
                <ol-icon name="calendar" size="xs" class="text-gray-400"></ol-icon>
                <span>{{ item.deadline }}</span>
              </div>
            </td>
            <td class="py-3 px-4 text-center font-bold text-sm" 
                [class.text-emerald-600]="item.score >= 8" 
                [class.text-amber-600]="item.score >= 6 && item.score < 8" 
                [class.text-red-600]="item.score < 6">
              {{ item.score }}
            </td>
            <td class="py-3 px-4">
              @if (item.status === 'graded') {
                <ol-badge theme="green" size="xs" shape="pill">Đã chấm</ol-badge>
              } @else if (item.status === 'submitted') {
                <ol-badge theme="brand" size="xs" shape="pill">Đã nộp</ol-badge>
              } @else if (item.status === 'pending') {
                <ol-badge theme="yellow" size="xs" shape="pill">Chưa nộp</ol-badge>
              } @else {
                <ol-badge theme="red" size="xs" shape="pill">Quá hạn</ol-badge>
              }
            </td>
            <td class="py-3 px-4 text-right space-x-1">
              <button type="button" class="p-1.5 text-gray-400 hover:text-brand-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer" title="Chỉnh sửa">
                <ol-icon name="edit" size="xs"></ol-icon>
              </button>
              <button type="button" class="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer" title="Xóa">
                <ol-icon name="trash" size="xs"></ol-icon>
              </button>
            </td>
          </tr>
        }
      </tbody>
    </table>
  </div>

  <!-- Pagination -->
  <div class="px-4 py-3 bg-gray-50/70 dark:bg-gray-800/60 border-t border-gray-100 dark:border-gray-800">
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
import { AvatarComponent, BadgeComponent, ButtonComponent, IconComponent, PaginationComponent } from '@edmicro/olkit';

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
  imports: [CommonModule, FormsModule, AvatarComponent, BadgeComponent, ButtonComponent, IconComponent, PaginationComponent],
  templateUrl: './interactive-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InteractiveTableComponent {
  readonly searchQuery = signal<string>('');
  readonly selectedFilter = signal<string>('all');
  readonly selectAll = signal<boolean>(false);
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

  toggleSelectAll(): void {
    const next = !this.selectAll();
    this.selectAll.set(next);
    this.assignments.update((list) => list.map((item) => ({ ...item, selected: next })));
  }

  toggleItem(id: string): void {
    this.assignments.update((list) =>
      list.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item))
    );
    const allChecked = this.assignments().every((item) => item.selected);
    this.selectAll.set(allChecked);
  }
}`;

  readonly stripedTableHtml = `<div class="w-full bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
  <div class="overflow-x-auto">
    <table class="w-full text-left border-collapse text-xs text-gray-700 dark:text-gray-200">
      <thead class="bg-gray-100/80 dark:bg-gray-800 font-bold uppercase text-2xs text-gray-600 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
        <tr>
          <th class="py-3 px-4">Mã số</th>
          <th class="py-3 px-4">Tên bài thi</th>
          <th class="py-3 px-4 text-center">Số câu</th>
          <th class="py-3 px-4 text-center">Thời gian</th>
          <th class="py-3 px-4">Khối lớp</th>
          <th class="py-3 px-4 text-right">Lượt thi</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
        @for (exam of exams; track exam.id) {
          <tr 
            [class.bg-gray-50]="$index % 2 === 0" 
            [class.dark:bg-gray-800/40]="$index % 2 === 0" 
            class="hover:bg-brand-50/60 dark:hover:bg-gray-800/70 transition-colors"
          >
            <td class="py-3 px-4 font-mono font-medium text-brand-700 dark:text-brand-400">{{ exam.code }}</td>
            <td class="py-3 px-4 font-semibold text-gray-900 dark:text-white">{{ exam.title }}</td>
            <td class="py-3 px-4 text-center font-medium">{{ exam.questions }} câu</td>
            <td class="py-3 px-4 text-center font-medium">{{ exam.duration }} phút</td>
            <td class="py-3 px-4"><ol-badge theme="brand" size="xs">{{ exam.grade }}</ol-badge></td>
            <td class="py-3 px-4 text-right font-bold text-gray-900 dark:text-white">{{ exam.attempts }}</td>
          </tr>
        }
      </tbody>
    </table>
  </div>
</div>`;

  readonly stripedTableTs = `import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BadgeComponent } from '@edmicro/olkit';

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
  imports: [CommonModule, BadgeComponent],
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

  readonly richCellTableHtml = `<div class="w-full bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
  <div class="overflow-x-auto">
    <table class="w-full text-left border-collapse text-xs text-gray-700 dark:text-gray-200">
      <thead class="bg-gray-50 dark:bg-gray-800/80 font-bold uppercase text-2xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
        <tr>
          <th class="py-3 px-4">Thí sinh</th>
          <th class="py-3 px-4 text-center">Điểm A00</th>
          <th class="py-3 px-4">Tiến độ ôn tập</th>
          <th class="py-3 px-4">Đánh giá</th>
          <th class="py-3 px-4 text-right">Xếp loại</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
        @for (student of students; track student.id) {
          <tr class="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
            <td class="py-3 px-4">
              <div class="flex items-center gap-2.5">
                <ol-avatar [text]="student.avatarText" size="sm"></ol-avatar>
                <span class="font-bold text-gray-900 dark:text-white">{{ student.name }}</span>
              </div>
            </td>
            <td class="py-3 px-4 text-center font-bold text-brand-700 dark:text-brand-400 text-sm">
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
                <ol-badge theme="green" size="xs">Xuất sắc</ol-badge>
              } @else if (student.rank === 'Giỏi') {
                <ol-badge theme="brand" size="xs">Giỏi</ol-badge>
              } @else if (student.rank === 'Khá') {
                <ol-badge theme="yellow" size="xs">Khá</ol-badge>
              } @else {
                <ol-badge theme="gray" size="xs">Trung bình</ol-badge>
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
import { AvatarComponent, BadgeComponent, ProgressComponent, RatingComponent } from '@edmicro/olkit';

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
  imports: [CommonModule, AvatarComponent, BadgeComponent, ProgressComponent, RatingComponent],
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

  readonly loadingSkeletonHtml = `<div class="w-full bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden animate-pulse">
  <div class="overflow-x-auto">
    <table class="w-full text-left border-collapse text-xs">
      <thead class="bg-brand-50/50 dark:bg-gray-800/90 border-b border-gray-200 dark:border-gray-700">
        <tr>
          <th class="p-3.5 w-12 text-center">
            <div class="w-4 h-4 bg-brand-100 dark:bg-gray-700 rounded mx-auto"></div>
          </th>
          <th class="py-3 px-4">
            <div class="w-32 h-3.5 bg-brand-100 dark:bg-gray-700 rounded"></div>
          </th>
          <th class="py-3 px-4">
            <div class="w-20 h-3.5 bg-brand-100 dark:bg-gray-700 rounded"></div>
          </th>
          <th class="py-3 px-4 text-center">
            <div class="w-12 h-3.5 bg-brand-100 dark:bg-gray-700 rounded mx-auto"></div>
          </th>
          <th class="py-3 px-4">
            <div class="w-20 h-3.5 bg-brand-100 dark:bg-gray-700 rounded"></div>
          </th>
          <th class="py-3 px-4 text-right">
            <div class="w-16 h-3.5 bg-brand-100 dark:bg-gray-700 rounded ml-auto"></div>
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
        @for (row of [1, 2, 3, 4, 5]; track $index) {
          <tr>
            <td class="p-3.5 text-center">
              <div class="w-4 h-4 bg-gray-200 dark:bg-gray-800 rounded mx-auto"></div>
            </td>
            <td class="py-3 px-4 space-y-2">
              <div class="w-48 h-3.5 bg-gray-200 dark:bg-gray-800 rounded"></div>
              <div class="w-32 h-2.5 bg-gray-100 dark:bg-gray-850 rounded"></div>
            </td>
            <td class="py-3 px-4">
              <div class="w-24 h-3.5 bg-gray-200 dark:bg-gray-800 rounded"></div>
            </td>
            <td class="py-3 px-4 text-center">
              <div class="w-8 h-3.5 bg-gray-200 dark:bg-gray-800 rounded mx-auto"></div>
            </td>
            <td class="py-3 px-4">
              <div class="w-16 h-5 bg-gray-200 dark:bg-gray-800 rounded-full"></div>
            </td>
            <td class="py-3 px-4 text-right">
              <div class="w-14 h-3.5 bg-gray-200 dark:bg-gray-800 rounded ml-auto"></div>
            </td>
          </tr>
        }
      </tbody>
    </table>
  </div>
</div>`;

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

  readonly emptyStateHtml = `<div class="w-full bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden p-12 text-center flex flex-col items-center justify-center">
  <div class="w-14 h-14 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 mb-3">
    <ol-icon name="document-text" size="lg"></ol-icon>
  </div>
  <h3 class="text-base font-bold text-gray-900 dark:text-white">Chưa có bài tập nào</h3>
  <p class="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-sm">
    Bấm "Giao bài mới" để tạo bài tập đầu tiên cho lớp học của bạn.
  </p>
  <div class="mt-4">
    <ol-button color="brand" size="base">
      <ol-icon name="plus" size="xs" class="mr-1.5"></ol-icon>
      <span>Giao bài mới</span>
    </ol-button>
  </div>
</div>`;

  readonly emptyStateTs = `import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ButtonComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-empty-state-table',
  standalone: true,
  imports: [ButtonComponent, IconComponent],
  templateUrl: './empty-state-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmptyStateTableComponent {
  // Không có dữ liệu, chỉ hiển thị Empty State UI
}`;
}
