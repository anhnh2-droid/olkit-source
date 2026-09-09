import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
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
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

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
      list.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item))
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
  ];
}
