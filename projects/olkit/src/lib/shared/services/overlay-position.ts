import { autoUpdate, computePosition, flip, offset, shift, size } from '@floating-ui/dom';

/**
 * Định vị overlay (panel select, danh sách gợi ý, lịch…): tự LẬT LÊN TRÊN khi ô
 * neo sát đáy màn, và giới hạn chiều cao theo chỗ trống thật.
 *
 * Vì sao cần: các component mở overlay bằng `absolute top-full` thuần CSS —
 * luôn đổ xuống dưới, không biết đáy màn ở đâu. Đo /select ở 500×780 với ô neo
 * sát đáy: **5/6 panel tràn khỏi màn** (vượt 73–253px), không cái nào lật.
 * Người dùng không thấy danh sách lẫn nút bấm.
 *
 * Floating UI vốn đã có trong `positioning.service.ts` nhưng CHỈ chạy khi
 * `appendTo="body"` — nhánh `if (!mo || !raBody || !el) return;` thoát sớm ở ca
 * mặc định, tức ca phổ biến nhất. Hàm này áp cho MỌI trường hợp.
 *
 * Thứ tự middleware quan trọng: `offset` → `flip` → `shift` → `size`. `size`
 * phải chạy CUỐI để đo trên vị trí đã chốt; đặt trước `flip` thì nó đo chỗ
 * trống ở vị trí ban đầu rồi mới lật, ra trần sai.
 *
 * `flip` một mình chưa đủ: nó chỉ đổi phía khi phía kia RỘNG HƠN. Ô neo nằm
 * giữa màn thì cả trên lẫn dưới đều chật, overlay vẫn tràn — nên cần `size` cho
 * một trần thật để cuộn bên trong.
 *
 * Hàm trả về hàm huỷ — gọi khi đóng overlay.
 */
export interface OverlayPositionOptions {
  /** Khoảng cách từ ô neo tới overlay. Mặc định 6px. */
  offset?: number;
  /** Chừa mép màn. Mặc định 12px. */
  padding?: number;
  /**
   * Ép overlay rộng bằng ô neo. Dùng cho select/autocomplete — danh sách hẹp
   * hơn ô nhập trông như lệch hàng.
   */
  matchWidth?: boolean;
  /**
   * Tên biến CSS nhận trần chiều cao. Mặc định `--ol-overlay-max-height`.
   * Component phải dùng nó trong class `max-h-` với biến đó, nếu không trần vô
   * tác dụng — xem `select.component.html` làm mẫu.
   *
   * Đừng viết tên class đầy đủ kèm dấu ba chấm ra đây: Tailwind quét file thô,
   * không phân biệt chú thích với mã, nên chuỗi đó cũng bị sinh thành luật CSS
   * và làm build cảnh báo `Unexpected token Delim`.
   */
  maxHeightVar?: string;
}

export function trackOverlayPosition(
  anchorEl: HTMLElement,
  panelEl: HTMLElement,
  options: OverlayPositionOptions = {},
): () => void {
  const {
    offset: offsetValue = 6,
    padding = 12,
    matchWidth = false,
    maxHeightVar = '--ol-overlay-max-height',
  } = options;

  const update = (): void => {
    computePosition(anchorEl, panelEl, {
      placement: 'bottom-start',
      strategy: 'absolute',
      middleware: [
        offset(offsetValue),
        /**
         * `bestFit`: khi cả trên lẫn dưới đều chật, chọn phía RỘNG HƠN thay vì
         * cố giữ phía dưới. Đây là thứ quyết định overlay có lật lên hay không.
         */
        flip({ padding, fallbackStrategy: 'bestFit' }),
        shift({ padding }),
        size({
          padding,
          apply({ availableHeight }) {
            // KHÔNG kẹp sàn tối thiểu: sàn ép trần vượt quá chỗ thật và overlay
            // lại tràn. `flip` đã chọn phía rộng hơn, ở đây chỉ việc tôn trọng.
            panelEl.style.setProperty(maxHeightVar, `${Math.floor(availableHeight)}px`);
          },
        }),
      ],
    }).then(({ x, y, placement }) => {
      if (matchWidth) {
        panelEl.style.width = `${anchorEl.getBoundingClientRect().width}px`;
      }
      Object.assign(panelEl.style, {
        position: 'absolute',
        left: `${x}px`,
        top: `${y}px`,
      });
      // Cho template biết overlay đang ở trên hay dưới.
      panelEl.dataset['placement'] = placement;
    });
  };

  return autoUpdate(anchorEl, panelEl, update);
}
