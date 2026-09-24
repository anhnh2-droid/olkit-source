import { TrendingTestItem } from '../api.types';

/**
 * Bài kiểm tra thịnh hành — endpoint ĐỀ NGHỊ, backend chưa có.
 *
 * Xem `docs/api-contract.md` mục 4c. Đề xuất
 * `GET /school-online/exam/trending?limit=10`.
 *
 * ## Vì sao dữ liệu mẫu có đủ năm môn
 *
 * Bộ lọc môn rút danh sách TỪ dữ liệu, không ghim cứng. Mẫu chỉ một môn thì
 * nút lọc không hiện (component ẩn nó khi `subjects().length <= 1`) và nhánh
 * lọc không bao giờ chạy — lỗi ở đấy sẽ không lộ cho tới khi nối API thật.
 *
 * ## `thumbnail` để RỖNG hết, không dùng ảnh ngoài
 *
 * Bản đầu dùng ảnh Unsplash cho sinh động. Kiểm 5 đường dẫn thì **1 cái trả
 * 404** — và đó mới là vấn đề nhỏ: ảnh ngoài có thể hỏng bất kỳ lúc nào, làm
 * giao diện lúc dựng trông vỡ vì lý do chẳng liên quan gì tới mã.
 *
 * Để rỗng thì thẻ hiện nền gradient của `.trending-thumb` — vừa sạch, vừa
 * chạy đúng nhánh "backend chưa có ảnh", vốn là nhánh dễ quên kiểm nhất.
 * Nối API thật thì backend trả đường dẫn của nó.
 */
export const TRENDING_TESTS: TrendingTestItem[] = [
  {
    id: 'trend-001',
    title: 'Đề kiểm tra Toán 12 - Hàm số và ứng dụng của hàm số',
    duration: 3600,
    thumbnail: '',
    subjectName: 'Toán',
    attemptCount: 2847,
  },
  {
    id: 'trend-002',
    title: 'Đề thi thử Tiếng Anh - Reading & Writing nâng cao',
    duration: 3600,
    thumbnail: '',
    subjectName: 'Tiếng Anh',
    attemptCount: 2103,
  },
  {
    id: 'trend-003',
    title: 'Kiểm tra Vật lí 12 - Dao động và sóng cơ',
    duration: 2700,
    thumbnail: '',
    subjectName: 'Vật lí',
    attemptCount: 1756,
  },
  {
    id: 'trend-004',
    title: 'Đề kiểm tra Hoá học - Este, Lipit và Amino axit',
    duration: 2700,
    thumbnail: '',
    subjectName: 'Hoá học',
    attemptCount: 1489,
  },
  {
    id: 'trend-005',
    title: 'Ôn tập Sinh học 12 - Di truyền học quần thể',
    duration: 1800,
    thumbnail: '',
    subjectName: 'Sinh học',
    attemptCount: 1122,
  },
  {
    id: 'trend-006',
    title: 'Đề luyện Ngữ văn - Nghị luận văn học',
    duration: 5400,
    thumbnail: '',
    subjectName: 'Ngữ văn',
    attemptCount: 978,
  },
];
