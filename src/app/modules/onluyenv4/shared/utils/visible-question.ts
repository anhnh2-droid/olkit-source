/**
 * Chọn câu "đang xem" từ vị trí các thẻ câu so với band đọc (vùng dưới header dính).
 *
 * - Ưu tiên câu đầu tiên đang giao với band (theo chiều dọc, câu trên cùng).
 * - Nếu đã cuộn tới đáy trang (`isAtBottom`) thì câu cuối là câu đang xem — vì câu
 *   cuối không cuộn lên tới được band (đáy trang chặn, vd dừng ở top=409 trong khi
 *   band chỉ tới 40% chiều cao viewport) nên band sẽ nhận nhầm câu phía trên nó.
 * - Nếu không câu nào giao band và chưa tới đáy thì lấy câu đầu tiên nằm dưới band.
 * - Trả về null khi danh sách rỗng hoặc mọi câu đã cuộn qua khỏi band.
 *
 * Dùng chung cho màn làm bài (SC02) và màn xem chi tiết kết quả (SC06): cả hai đều
 * dùng IntersectionObserver với cùng band này để tô ring ô đang xem; chỉ dựa vào
 * `isIntersecting` thì ring không theo khi bấm ô cuối sidebar (bug phát hiện ở
 * verify v5: bấm ô cuối -> cuộn đúng nhưng ring vẫn ở câu trước đó).
 */
export interface QuestionRect {
  id: string;
  top: number;
  bottom: number;
}

export function pickVisibleQuestion(
  items: QuestionRect[],
  bandTop: number,
  bandBottom: number,
  isAtBottom = false,
): string | null {
  const sorted = [...items].sort((a, b) => a.top - b.top);
  if (!sorted.length) return null;
  if (isAtBottom) return sorted[sorted.length - 1].id;
  const inBand = sorted.find((i) => i.bottom > bandTop && i.top < bandBottom);
  if (inBand) return inBand.id;
  const below = sorted.find((i) => i.top >= bandTop);
  return below?.id ?? null;
}
