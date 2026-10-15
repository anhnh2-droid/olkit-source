import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { mynaui_star, mynaui_star_solid } from '@edmicro/olkit-icons/mynaui';
import {
  EXPLORE_TEXT,
  EXPLORE_TONES,
  type ExploreTone,
} from '../../../../../shared/models/explore-tones';

/** Một thẻ trong khối "Gợi ý khám phá". */
export interface ExploreItem {
  /** Khoá bền, dùng cho `track` và cho sự kiện ghim. */
  id: string;
  /** Tone màu — quyết định nền, bóng, màu nhãn và màu chữ nút. */
  tone: ExploreTone;
  /** Nhãn nhóm in hoa phía trên: "TRƯỜNG HỌC", "TỰ HỌC"… */
  eyebrow: string;
  /** Tiêu đề thẻ. */
  title: string;
  /** Mô tả một tới hai dòng. */
  description: string;
  /** Chữ trên nút: "Làm ngay", "Luyện tập"… */
  action: string;
  /** Đích điều hướng khi bấm nút. */
  route: string;
  /** Thẻ đang được ghim lên đầu hay chưa. */
  pinned?: boolean;
}

/**
 * Một thẻ "Gợi ý khám phá".
 *
 * Figma `OckDRYqRuFcR2w0itFWLS6`, component gốc `118:615`. Số đo bản Web:
 * 326x204, bo góc 22px, đệm `14px 14px 16px 20px`. Nhãn nhóm 10px/14px giãn
 * chữ 1,4px; tiêu đề 18px/28px; mô tả 16px/24px; nút cao 32px đệm `8px 13px`
 * chữ 12px; nút ghim tròn 32px icon 20px; hình minh hoạ cao 54px.
 *
 * ## Vì sao màu đi qua `[style]` chứ không phải class Tailwind
 *
 * Sáu gradient và sáu bóng này là hex ghim trong `explore-tones.ts` (xem lý do
 * ở đó). Tailwind v4 CHỈ sinh CSS cho class nó thấy dạng chuỗi tĩnh lúc quét
 * mã nguồn — `bg-[${tone.background}]` ghép lúc chạy vẫn nằm trong `classList`
 * mà không có luật CSS nào, phần tử mất nền và build vẫn xanh. Đặt thẳng qua
 * `[style.background]` thì trình duyệt luôn nhận, không phụ thuộc bước quét.
 *
 * Phần KHÔNG đổi theo tone (bố cục, cỡ chữ, khoảng cách) vẫn dùng Tailwind như
 * mọi component khác trong module.
 *
 * ## Vì sao nút ghim là `<button>` lồng trong `<a>` của nút CTA, không phải cả
 * thẻ là một liên kết
 *
 * Bọc CẢ thẻ trong `<a>` rồi đặt nút ghim bên trong là lồng phần tử tương tác
 * trong phần tử tương tác — HTML không hợp lệ, và bàn phím không tới được nút
 * ghim một cách đoán được. Ở đây thẻ là `<article>` trơ, bên trong có đúng hai
 * đích bấm tách bạch: nút ghim và nút CTA.
 *
 * ## LỆCH FIGMA CÓ CHỦ Ý
 *
 * Hình minh hoạ là PNG có NỀN GRADIENT nướng sẵn, không phải PNG trong suốt.
 * Export node minh hoạ đứng một mình từ Figma trả ảnh TRẮNG TRƠN (đo: 387 byte
 * cho khung 276x216) — component nguồn không render ngoài ngữ cảnh thẻ. Nên
 * ảnh được cắt từ bản render 4x của cả khung lưới, kèm theo nền.
 *
 * HỆ QUẢ PHẢI BIẾT: nền trong ảnh chỉ khớp tuyệt đối khi thẻ rộng ĐÚNG 326px.
 * Đo ngày 2026-09-24: ở thẻ rộng 517px (cửa sổ 1920px) hiện rõ một hình chữ
 * nhật sáng hơn quanh ảnh. Đã chữa bằng mặt nạ mờ mép ở
 * `explore-card.css` — chi tiết và ngưỡng đo trong file đó.
 *
 * Mặt nạ là cách CHỮA TRIỆU CHỨNG. Muốn hết hẳn thì phải xin thiết kế xuất lại
 * sáu PNG nền trong suốt; khi có rồi thì gỡ `.explore-illustration` đi.
 */
@Component({
  selector: 'app-explore-card',
  standalone: true,
  imports: [RouterLink, OlIcon],
  templateUrl: './explore-card.html',
  styleUrl: './explore-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ mynaui_star, mynaui_star_solid })],
})
export class ExploreCard {
  /** Dữ liệu thẻ. */
  readonly item = input.required<ExploreItem>();

  /** Người dùng bấm nút ghim — phát id thẻ, trang cha tự đổi thứ tự. */
  readonly pinToggle = output<string>();

  /** Màu chữ tiêu đề và mô tả, chung cho mọi tone. */
  protected readonly text = EXPLORE_TEXT;

  /** Bảng màu của tone hiện tại. */
  protected readonly tone = computed(() => EXPLORE_TONES[this.item().tone]);

  /**
   * Đường dẫn hình minh hoạ, suy từ tone.
   *
   * Suy từ tone chứ không thêm một trường `image` vào `ExploreItem`: tên tệp
   * và tên tone là một-một theo thiết kế, thêm trường nữa là mở đường cho hai
   * thứ lệch nhau mà không có gì báo.
   */
  protected readonly illustration = computed(
    () => `assets/images/onluyenv4/explore-${this.item().tone}.png`,
  );

  /**
   * Icon nút ghim — đặc khi đã ghim, rỗng khi chưa.
   *
   * Cả hai tên đã tra trong `mynaui.registry.ts` (2667 khoá): `mynaui:star` và
   * `mynaui:star-solid` đều có. Đừng đổi sang `star-fill` hay `star-bold` —
   * hai tên đó KHÔNG có trong bộ này, icon sẽ lặng lẽ không vẽ gì.
   */
  protected readonly pinIcon = computed(() =>
    this.item().pinned ? 'mynaui:star-solid' : 'mynaui:star',
  );

  /** Nhãn trợ năng của nút ghim, đổi theo trạng thái. */
  protected readonly pinLabel = computed(() =>
    this.item().pinned ? `Bỏ ghim ${this.item().title}` : `Ghim ${this.item().title} lên đầu`,
  );
}
