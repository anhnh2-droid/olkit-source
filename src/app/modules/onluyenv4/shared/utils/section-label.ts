/**
 * Nhãn phần thi đầy đủ + gợi ý — theo thiết kế Stitch SC02/SC06.
 *
 * Dữ liệu chỉ có tên ngắn ("Phần 1"); hậu tố theo dạng câu của phần:
 * trắc nghiệm → "Câu hỏi Trắc nghiệm", Đúng/Sai → "Câu hỏi Đúng / Sai".
 */
export function sectionDisplay(
  sectionName: string,
  hasTrueFalse: boolean,
): { label: string; hint: string } {
  return hasTrueFalse
    ? {
        label: `${sectionName}: Câu hỏi Đúng / Sai`,
        hint: 'Trong mỗi ý a, b, c, d ở mỗi câu, hãy chọn Đúng hoặc Sai.',
      }
    : {
        label: `${sectionName}: Câu hỏi Trắc nghiệm`,
        hint: 'Hãy chọn một đáp án đúng nhất cho mỗi câu hỏi.',
      };
}
