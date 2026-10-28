import { autoUpdate, computePosition, flip, offset, shift, size } from '@floating-ui/dom';

/**
 * Định vị popup lịch: tự LẬT LÊN TRÊN khi ô nhập sát đáy màn, và giới hạn chiều
 * cao theo chỗ trống thật.
 *
 * Vì sao không dùng `absolute top-full` thuần CSS: nó luôn đổ xuống dưới và
 * không biết đáy màn ở đâu. Đo /datepicker: ô nhập ở nửa dưới trang thì popup
 * bị màn hình cắt cụt — người dùng không thấy lưới ngày lẫn nút bấm.
 *
 * Bản trước của hàm này chỉ đặt trần chiều cao: popup hết tràn nhưng VẪN nằm
 * dưới và bị thu nhỏ, tức mới giảm nhẹ chứ chưa giải quyết. Nay dùng Floating
 * UI (đã có sẵn trong `positioning.service.ts`, không thêm phụ thuộc).
 *
 * Thứ tự middleware quan trọng: `offset` → `flip` → `shift` → `size`. `size`
 * phải chạy CUỐI để đo trên vị trí đã chốt; đặt trước `flip` thì nó đo chỗ
 * trống ở vị trí ban đầu rồi mới lật, ra trần sai.
 *
 * `flip` một mình chưa đủ: nó chỉ đổi phía khi phía kia RỘNG HƠN. Ô nhập nằm
 * giữa màn thì cả trên lẫn dưới đều chật, popup vẫn tràn — nên cần `size` cho
 * một trần thật để cuộn bên trong.
 *
 * Hàm trả về hàm huỷ — gọi khi đóng popup.
 */

/** Chừa mép màn. */
const VIEWPORT_PADDING = 12;
/** Khoảng cách từ ô nhập tới popup. */
const ANCHOR_OFFSET = 6;

export function trackPopupMaxHeight(anchorEl: HTMLElement, panelEl: HTMLElement): () => void {
  const update = (): void => {
    computePosition(anchorEl, panelEl, {
      placement: 'bottom-start',
      strategy: 'absolute',
      middleware: [
        offset(ANCHOR_OFFSET),
        /**
         * `bestFit`: khi cả trên lẫn dưới đều chật, chọn phía RỘNG HƠN thay vì
         * cố giữ phía dưới. Đây là thứ quyết định popup có lật lên hay không.
         */
        flip({
          padding: VIEWPORT_PADDING,
          fallbackStrategy: 'bestFit',
        }),
        shift({ padding: VIEWPORT_PADDING }),
        size({
          padding: VIEWPORT_PADDING,
          apply({ availableHeight }) {
            // KHÔNG kẹp sàn tối thiểu ở đây: sàn ép trần vượt quá chỗ thật và
            // popup lại tràn — đo ở 375×812, ô "Ngày sinh" còn 216px phía dưới
            // mà sàn 240 đẩy trần lên 240, **vượt đáy 18px**. `flip` đã chọn
            // phía rộng hơn rồi, ở đây chỉ việc tôn trọng con số nó đưa.
            panelEl.style.setProperty('--ol-dp-max-height', `${Math.floor(availableHeight)}px`);
          },
        }),
      ],
    }).then(({ x, y, placement }) => {
      Object.assign(panelEl.style, {
        position: 'absolute',
        left: `${x}px`,
        top: `${y}px`,
      });
      // Cho template biết popup đang ở trên hay dưới.
      panelEl.dataset['placement'] = placement;
    });
  };

  return autoUpdate(anchorEl, panelEl, update);
}
