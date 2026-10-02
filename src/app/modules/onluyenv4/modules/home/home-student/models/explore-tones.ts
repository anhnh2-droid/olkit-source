/**
 * Sáu tone màu của thẻ "Gợi ý khám phá" — HEX GHIM, cố ý không dùng token.
 *
 * ## Vì sao ghim hex ở đây thay vì đưa vào token olkit
 *
 * Anh Vinh đã chốt: sáu bảng màu pastel này chỉ dùng ở ĐÚNG một màn (trang chủ
 * học sinh). Đưa vào `projects/olkit/src/styles/tokens.css` là thêm 30 token
 * ngữ nghĩa mà 120 component còn lại không bao giờ đọc, và mỗi token phải có
 * cả khối sáng lẫn khối `.dark` — chi phí bảo trì lớn hơn lợi ích.
 *
 * HỆ QUẢ: guard `npm run check:tokens*` sẽ báo đỏ file này vì thấy hex thô.
 * CẦN NGƯỜI KHÁC LÀM: thêm nhánh miễn trừ cho đúng đường dẫn file này trong
 * `scripts/check-tokens.js` và `scripts/check-tokens-docs.js`. Miễn trừ phải
 * khoanh theo TÊN FILE, không khoanh cả thư mục — khoanh cả thư mục thì
 * `explore-card.component.ts` cạnh đây cũng thoát guard, và màu thô lọt vào đó
 * sẽ không ai bắt được.
 *
 * ## Số đo đọc từ Figma `OckDRYqRuFcR2w0itFWLS6`
 *
 * Node cha `161:1965`, component gốc `118:615` ("Explore Card", 12 biến thể =
 * 6 tone x 2 size). Gradient góc 167,172°, KHÔNG phải 178° như bản mô tả đầu
 * — đọc lại từ `backgroundImage` của từng node mới ra con số này.
 *
 * Điểm dừng đầu của gradient LỆCH NHAU từng tone (43% · 56% · 55% · 45% · 55%
 * · 0%) chứ không phải một con số chung. Đừng "dọn cho gọn" thành một giá trị:
 * hai tone cạnh nhau sẽ chuyển màu ở hai độ cao khác nhau, đó là chủ ý của bản
 * thiết kế chứ không phải lỗi nhập liệu.
 *
 * Bóng đổ dùng chính sắc tối của tone ở alpha .5, nên bóng thẻ vàng ngả nâu
 * còn bóng thẻ xanh ngọc ngả lam — bóng xám chung làm sáu thẻ trông rời rạc.
 */

/** Tên sáu tone. Trùng đúng trục `tone` của biến thể Figma. */
export type ExploreTone = 'assignment' | 'learn' | 'practice' | 'test' | 'olplus' | 'lab';

/** Màu của một tone. Mọi giá trị là chuỗi CSS dùng thẳng được. */
export interface ExploreToneStyle {
  /** Nền thẻ — `linear-gradient(...)` đầy đủ. */
  background: string;
  /** Bóng đổ — `box-shadow` đầy đủ. */
  shadow: string;
  /**
   * Màu chữ của nhãn nhóm VÀ của chữ trong nút CTA.
   *
   * Figma dùng CÙNG một hex cho hai chỗ này ở cả sáu tone — đã đối chiếu từng
   * node, không phải suy từ một mẫu. Tách làm hai thuộc tính là mời gọi hai
   * giá trị trôi khỏi nhau về sau.
   */
  accent: string;
}

/**
 * Bảng sáu tone.
 *
 * `satisfies` chứ không phải `:` — nó vừa bắt buộc đủ sáu khoá, vừa giữ kiểu
 * hẹp để `TONE_ORDER` bên dưới suy ra được, còn chú kiểu thẳng thì mất.
 */
export const EXPLORE_TONES = {
  /** Vàng — Bài tập Nhiệm vụ. Node `161:1970`. */
  assignment: {
    background: 'linear-gradient(167.172deg, rgb(255, 242, 204) 43%, rgb(255, 228, 158) 100%)',
    shadow: '0 18px 32px -22px rgba(138, 97, 0, 0.5)',
    accent: '#8a6100',
  },
  /** Xanh lá — Bài giảng tương tác. Node `161:1967`. */
  learn: {
    background: 'linear-gradient(167.172deg, rgb(208, 250, 229) 56%, rgb(169, 233, 202) 100%)',
    shadow: '0 18px 32px -22px rgba(0, 122, 85, 0.5)',
    accent: '#007a55',
  },
  /** Cam — Luyện theo chuyên đề. Node `161:1969`. */
  practice: {
    background: 'linear-gradient(167.172deg, rgb(254, 236, 220) 55%, rgb(255, 211, 175) 100%)',
    shadow: '0 18px 32px -22px rgba(180, 52, 3, 0.5)',
    accent: '#b43403',
  },
  /** Hồng — Đề thi thử. Node `161:1966`. */
  test: {
    background: 'linear-gradient(167.172deg, rgb(252, 229, 239) 45%, rgb(248, 205, 228) 100%)',
    shadow: '0 18px 32px -22px rgba(158, 20, 90, 0.5)',
    accent: '#9e145a',
  },
  /** Tím — Khóa học mở rộng. Node `161:1968`. */
  olplus: {
    background: 'linear-gradient(167.172deg, rgb(226, 224, 253) 55%, rgb(203, 188, 255) 100%)',
    shadow: '0 18px 32px -22px rgba(76, 29, 149, 0.5)',
    accent: '#5b21b6',
  },
  /**
   * Xanh ngọc — Phòng thí nghiệm. Node `161:1971`.
   *
   * Tone DUY NHẤT có điểm dừng đầu ở 0%: thẻ này chuyển màu đều từ đỉnh xuống,
   * năm tone kia giữ màu nhạt gần nửa thẻ rồi mới chuyển.
   */
  lab: {
    background: 'linear-gradient(167.172deg, rgb(214, 241, 246) 0%, rgb(174, 227, 238) 100%)',
    shadow: '0 18px 32px -22px rgba(11, 105, 124, 0.5)',
    accent: '#0b697c',
  },
} satisfies Record<ExploreTone, ExploreToneStyle>;

/**
 * Màu chữ tiêu đề và mô tả — CHUNG cho cả sáu tone.
 *
 * Figma vẽ `#1c274c` / `#4a5565` trên mọi thẻ, không đổi theo tone. Để ngoài
 * bảng trên để không phải chép sáu lần rồi một ngày sáu bản lệch nhau.
 */
export const EXPLORE_TEXT = {
  /** Tiêu đề thẻ. */
  title: '#1c274c',
  /** Mô tả dưới tiêu đề. */
  description: '#4a5565',
} as const;
