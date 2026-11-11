import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ExploreCard, type ExploreItem } from '../explore-card/explore-card';

/**
 * Sáu thẻ mặc định, đúng thứ tự Figma node `161:1965`.
 *
 * Để ở đây chứ không ở `core/data/home.json`: đây KHÔNG phải dữ liệu mẫu thay
 * cho dữ liệu người dùng, mà là bản đồ tính năng của chính ứng dụng — sáu lối
 * vào cố định, đổi khi sản phẩm thêm bớt tính năng chứ không đổi theo người
 * dùng. Đổi thẻ là đổi mã, không đổi dữ liệu.
 *
 * Đường dẫn khớp `onluyenv4.routes.ts`; lệch thì bấm ra trang trắng và không
 * có gì báo lỗi.
 */
export const EXPLORE_DEFAULT_ITEMS: ExploreItem[] = [
  {
    id: 'assignment',
    tone: 'assignment',
    eyebrow: 'TRƯỜNG HỌC',
    title: 'Bài tập Nhiệm vụ',
    description: 'Bài tập và nhiệm vụ giáo viên giao.',
    action: 'Làm ngay',
    route: '/onluyenv4/classes',
  },
  {
    id: 'learn',
    tone: 'learn',
    eyebrow: 'TỰ HỌC',
    title: 'Bài giảng tương tác',
    description: 'Video bài giảng chi tiết theo chương trình học',
    action: 'Làm bài',
    route: '/onluyenv4/self-study',
  },
  {
    id: 'practice',
    tone: 'practice',
    eyebrow: 'TỰ LUYỆN',
    title: 'Luyện theo chuyên đề',
    description: '+500.000 câu hỏi, phân loại theo độ khó.',
    action: 'Luyện tập',
    route: '/onluyenv4/self-study',
  },
  {
    id: 'test',
    tone: 'test',
    eyebrow: 'KIỂM TRA',
    title: 'Đề thi thử',
    description: 'Đề thi bám sát cấu trúc, chấm và chữa chi tiết.',
    action: 'Làm bài',
    route: '/onluyenv4/self-study/tests',
  },
  {
    id: 'olplus',
    tone: 'olplus',
    eyebrow: 'ÔN LUYỆN PLUS',
    title: 'Khóa học mở rộng',
    description: 'Chuyên đề nâng cao và luyện đề chuyên sâu theo từng môn.',
    action: 'Học ngay',
    route: '/onluyenv4/plus',
  },
  {
    id: 'lab',
    tone: 'lab',
    eyebrow: 'THỰC HÀNH',
    title: 'Phòng thí nghiệm',
    description: 'Thí nghiệm ảo Lí, Hoá, Sinh — làm thử an toàn, xem kết quả ngay.',
    action: 'Khám phá',
    route: '/onluyenv4/materials',
  },
];

/**
 * Khối "Gợi ý khám phá" — lưới sáu thẻ pastel.
 *
 * Figma node cha `161:1965`: 3 cột x 2 hàng ở 1014px, khoảng cách cột 18px
 * (344 - 326) và hàng 27px (231 - 204).
 *
 * ## Ngưỡng cột — ĐÃ ĐO, đừng chép từ trực giác
 *
 * Khung (`layouts/`) cho thanh bên hiện từ `md` (768px) và thanh đó chiếm chỗ thật,
 * nên bề ngang cửa sổ KHÔNG bằng bề ngang cột nội dung. Đo trên Chrome ngày
 * 2026-09-24 (đo ở chính trang `/onluyenv4`, có in `location.port` và
 * `location.pathname` trong phép đo):
 *
 * | cửa sổ | cột nội dung | cột lưới | thẻ rộng | tràn | cắt chữ |
 * |--------|--------------|----------|----------|------|---------|
 * |  320px |      288px   |    1     |   288px  |   0  |    0    |
 * |  390px |      358px   |    1     |   358px  |   0  |    0    |
 * |  640px |      608px   |    2     |   295px  |   0  |    0    |
 * |  768px |      434px   |    1     |   434px  |   0  |    0    |
 * | 1024px |      690px   |    2     |   336px  |   0  |    0    |
 * | 1280px |      946px   |    3     |   303px  |   0  |    0    |
 * | 1440px |     1106px   |    3     |   357px  |   0  |    0    |
 * | 1920px |     1586px   |    3     |   517px  |   0  |    0    |
 *
 * Thẻ cao đúng 204px ở CẢ TÁM mốc — kể cả mốc 768px nơi thẻ rộng 434px, mô tả
 * dài nhất vẫn gói trong hai dòng.
 *
 * Vì sao ngưỡng đặt ở `@container` chứ không `sm:`/`lg:` thường: nhìn cột "cột
 * nội dung" sẽ thấy nó KHÔNG đơn điệu theo cửa sổ — tại 768px nó TỤT từ 608px
 * xuống 434px vì thanh bên vừa hiện và ăn mất chỗ. Breakpoint theo bề ngang
 * CỬA SỔ sẽ tăng số cột đúng lúc chỗ chứa hẹp lại: `md:grid-cols-2` sẽ nhét
 * hai thẻ vào 434px. Truy vấn theo bề ngang của CHÍNH KHỐI thì không dính bẫy
 * đó — bảng trên cho thấy 768px tự rơi về 1 cột.
 *
 * Cách đo (giữ lại để đo lại được): mở `/onluyenv4` thật trên Chrome, tiêm
 * markup vào đúng `<app-home-student>` rồi đọc `getBoundingClientRect`. Tiêm vào
 * `document.body` là SAI — lượt đo đầu làm vậy và ra cột nội dung bằng đúng bề
 * ngang cửa sổ ở cả tám mốc, tức là thanh bên chưa bao giờ được tính vào.
 */
@Component({
  selector: 'app-explore-grid',
  standalone: true,
  imports: [ExploreCard],
  templateUrl: './explore-grid.html',
  styleUrl: './explore-grid.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExploreGrid {
  /** Sáu thẻ. Truyền vào để trang cha bớt thẻ được (học sinh lẻ chỉ có 5). */
  readonly items = input<ExploreItem[]>(EXPLORE_DEFAULT_ITEMS);

  /** Tập id đang được ghim. Trang cha giữ, khối này chỉ vẽ. */
  readonly pinnedIds = input<readonly string[]>([]);

  /** Bấm nút ghim trên một thẻ. */
  readonly pinToggle = output<string>();

  /**
   * Bấm nút "Hướng dẫn sử dụng" ở đầu khối.
   *
   * Trang chủ nối sang modal onboarding: mở lại từ màn 1, không ảnh
   * hưởng trạng thái hoàn tất (modal tự lo phần đó).
   */
  readonly guideClick = output<void>();

  /**
   * Thẻ đã ghim lên đầu, giữ nguyên thứ tự tương đối trong từng nhóm.
   *
   * `sort` trên BẢN SAO (`[...]`): `sort` sửa tại chỗ, mà mảng ở đây là giá trị
   * của `input()` — mảng của trang cha. Sắp tại chỗ là lặng lẽ đổi dữ liệu nhà
   * người khác, và với `OnPush` thì trang cha không hay biết để vẽ lại.
   *
   * So sánh bằng hiệu số boolean nên `sort` ổn định của JS giữ nguyên thứ tự
   * Figma trong mỗi nhóm — không có nó thì sáu thẻ đảo chỗ ngẫu nhiên mỗi lần
   * ghim, người dùng mất dấu thẻ vừa bấm.
   */
  protected readonly orderedItems = computed(() => {
    const pinned = new Set(this.pinnedIds());
    return [...this.items()]
      .map((item) => ({ ...item, pinned: pinned.has(item.id) }))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  });
}
