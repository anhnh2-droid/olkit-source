import {
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
  size,
  type ReferenceElement,
} from '@floating-ui/dom';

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
  /**
   * Phần tử quyết định MÉP TRÊN của ô neo, khi overlay lật lên trên. Thường là
   * nhãn `top` của ô nhập.
   *
   * Vì sao cần: `ol-select` / `ol-autocomplete` / `ol-timepicker` neo vào Ô CÓ
   * VIỀN chứ không vào host (BUG-039) để panel rơi ngay dưới ô, không dưới chữ
   * trợ giúp hay mép nhãn trái. Nhưng khi hết chỗ phía dưới và `flip` đẩy panel
   * lên trên, panel nằm sát trên ô — tức ĐÈ lên nhãn của chính ô đó. Neo vào
   * host thì sửa được ca lật lên nhưng làm hỏng lại ca đổ xuống.
   *
   * Khi truyền vào, Floating UI nhận một ô neo ảo: trái, rộng và ĐÁY lấy từ
   * ô neo thật; chỉ mép TRÊN lấy từ phần tử này. Nên:
   * - đổ xuống (`bottom-*`): y hệt không truyền — đáy ô + `offset`;
   * - lật lên (`top-*`): đáy panel = mép trên phần tử này − `offset`, tức nằm
   *   trên nhãn.
   * `flip` / `size` đo chỗ trống trên khung ảo này, nên phía trên được tính từ
   * mép trên nhãn, phía dưới từ đáy ô — đúng chỗ panel sẽ nằm.
   *
   * Mép trên lấy `min(ô neo, phần tử này)`: nhãn đặt bên trái và căn giữa dọc
   * có mép trên THẤP hơn ô, dùng nguyên giá trị đó thì panel lật lên lại đè ô.
   *
   * Phần tử phải đang hiển thị: `display: none` cho toạ độ 0, kéo mép trên về
   * đỉnh màn và phía trên coi như không bao giờ đủ chỗ.
   *
   * `autoUpdate` vẫn theo dõi ô neo thật (`contextElement`): cuộn, đổi cỡ màn,
   * đổi cỡ / dời chỗ ô. Nhãn cao lên thì đẩy ô xuống, nên cũng được bắt.
   * `matchWidth` vẫn đo bề rộng ô neo thật.
   */
  topEdgeEl?: HTMLElement;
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
    topEdgeEl,
  } = options;

  const reference: ReferenceElement = topEdgeEl
    ? {
        contextElement: anchorEl,
        getBoundingClientRect() {
          const a = anchorEl.getBoundingClientRect();
          const top = Math.min(a.top, topEdgeEl.getBoundingClientRect().top);
          return {
            x: a.left,
            y: top,
            left: a.left,
            right: a.right,
            top,
            bottom: a.bottom,
            width: a.width,
            height: a.bottom - top,
          };
        },
      }
    : anchorEl;

  const update = (): void => {
    computePosition(reference, panelEl, {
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

  return autoUpdate(reference, panelEl, update);
}
