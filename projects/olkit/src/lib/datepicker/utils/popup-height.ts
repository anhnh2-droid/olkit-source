/**
 * Giới hạn chiều maxHeight popup lịch theo khoảng trống THỰC TẾ quanh ô nhập.
 *
 * Vì sao cần: popup mở bằng `absolute top-full`, tức luôn đổ xuống dưới ô nhập
 * và không có trần chiều maxHeight. Đo /datepicker ở 375×812 (range picker, hai
 * tháng): popup maxHeight 770px, **vượt đáy màn 445px**, tháng thứ hai và toàn bộ
 * footer chứa nút "Xác nhận" nằm ngoài màn, `overflow-y: visible` nên không
 * cuộn tới được — ở mobile người dùng không chốt nổi dải ngày.
 *
 * Không dùng `max-h-[85svh]` được: đó là chiều maxHeight MÀN, còn popup mở dưới một ô
 * nhập vốn đã nằm giữa màn nên chỗ còn lại ít hơn nhiều. Đo lại sau khi thử
 * `85svh`: vẫn vượt đáy 365px, footer vẫn khuất.
 *
 * Hàm trả về hàm huỷ để gỡ listener — gọi khi đóng popup.
 */

/** Chừa mép dưới màn cho đỡ sát, và chặn dưới để popup không co tới mức vô dụng. */
const BOTTOM_MARGIN = 12;
const MIN_HEIGHT = 240;

export function trackPopupMaxHeight(anchorEl: HTMLElement, panelEl: HTMLElement): () => void {
  const update = (): void => {
    const r = anchorEl.getBoundingClientRect();
    const spaceBelow = window.innerHeight - r.bottom - BOTTOM_MARGIN;
    const spaceAbove = r.top - BOTTOM_MARGIN;

    // Popup luôn đổ xuống (`top-full`), nên chỗ dưới là chỗ dùng được. Lấy thêm
    // `spaceAbove` làm cận trên cho trường hợp ô nhập gần đáy: khi đó thà cho popup
    // cuộn trong một khung thấp còn hơn để nó tràn khỏi màn.
    const usable = Math.max(
      spaceBelow,
      Math.min(spaceAbove, window.innerHeight - BOTTOM_MARGIN * 2),
    );
    const maxHeight = Math.max(MIN_HEIGHT, Math.round(usable));

    panelEl.style.setProperty('--ol-dp-max-height', `${maxHeight}px`);
  };

  update();
  window.addEventListener('scroll', update, { passive: true, capture: true });
  window.addEventListener('resize', update, { passive: true });

  return () => {
    window.removeEventListener('scroll', update, { capture: true });
    window.removeEventListener('resize', update);
    panelEl.style.removeProperty('--ol-dp-max-height');
  };
}
