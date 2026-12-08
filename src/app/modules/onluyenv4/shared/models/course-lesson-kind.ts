import type { CourseLessonKind } from './course-detail.types';

/**
 * Bảy loại mục học của màn chi tiết khoá: nhãn hiện cho người học, icon, và
 * loại nào dựng trình phát.
 *
 * ## Vì sao gom một bảng thay vì rải `if` ở chỗ vẽ
 *
 * Mục lục cần icon, trình phát cần nhãn và cần biết có dựng khung phát không,
 * tài liệu cần danh sách đầy đủ. Ba chỗ tự đoán thì thêm loại thứ tám phải
 * nhớ sửa ba nơi — mà quên một nơi thì không có lỗi biên dịch nào, chỉ là
 * một mục im lặng hiện icon video.
 *
 * `Record<CourseLessonKind, …>` ép phải khai ĐỦ: thêm một giá trị vào kiểu
 * liên hợp mà quên bảng này thì TypeScript báo ngay tại đây.
 *
 * ## Icon
 *
 * Tên theo `@edmicro/olkit-icons` (bộ `solar`, dạng `solar_<tên>`). Bảy icon
 * cố ý KHÁC HÌNH nhau rõ rệt, không chỉ khác màu: từ lúc gỡ chip loại mục ở
 * mục lục (người dùng 2026-12-02), icon là thứ DUY NHẤT nói mục này là dạng
 * gì, nên hai hình na ná nhau là mất hẳn thông tin đó.
 */
export interface CourseLessonKindMeta {
  /** Nhãn tiếng Việt — nhãn trợ năng của mục lục, tiêu đề tấm chờ của trình phát. */
  label: string;
  /** Icon tròn ở đầu hàng mục lục (`@edmicro/olkit-icons`). */
  icon: string;
  /**
   * Có dựng trình phát (ảnh nền · nút phát · đồng hồ · toàn màn hình) không.
   *
   * CHỈ `video`. Sáu loại kia chưa có màn riêng; vẽ trình phát rồi để nút
   * phát bấm không ra gì là nói dối người học, nên chúng hiện tấm "đang được
   * xây dựng". Mốc này cũng quyết định mục có thời lượng hay không
   * (`core/data/course-detail-data.ts`).
   */
  hasPlayer: boolean;
}

export const COURSE_LESSON_KIND_META: Record<CourseLessonKind, CourseLessonKindMeta> = {
  video: { label: 'Video', icon: 'solar_play_circle_bold', hasPlayer: true },
  practice: { label: 'Tự luyện', icon: 'solar_pen_new_square_bold_duotone', hasPlayer: false },
  quiz: { label: 'Kiểm tra', icon: 'solar_clipboard_check_bold_duotone', hasPlayer: false },
  document: { label: 'Tài liệu', icon: 'solar_document_text_bold_duotone', hasPlayer: false },
  interactive: { label: 'Tương tác', icon: 'solar_cursor_square_bold_duotone', hasPlayer: false },
  speaking: { label: 'Speaking', icon: 'solar_microphone_3_bold_duotone', hasPlayer: false },
  media: { label: 'Media', icon: 'solar_gallery_wide_bold_duotone', hasPlayer: false },
};

/**
 * Bảy loại, viết thẳng thành mảng chứ không `Object.keys(…)`: thứ tự ở đây là
 * thứ tự người đọc tài liệu và người kiểm thử mong thấy, còn thứ tự khoá của
 * object là chuyện của runtime.
 */
export const COURSE_LESSON_KINDS: readonly CourseLessonKind[] = [
  'video',
  'practice',
  'quiz',
  'document',
  'interactive',
  'speaking',
  'media',
];
