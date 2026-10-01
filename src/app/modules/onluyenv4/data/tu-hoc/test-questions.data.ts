/**
 * 22 câu trắc nghiệm A–D dùng chung cho MỌI đề giả.
 *
 * Mỗi đề thật có câu riêng; ở đây một bộ là đủ để dựng và kiểm màn làm bài.
 * Đề bài là HTML như API trả (`question`, `options[].content`), có chỉ số
 * dưới `<sub>` để kiểm phần hiển thị HTML.
 */
export interface MockQuestion {
  question: string;
  options: [string, string, string, string];
}

export const TEST_QUESTIONS: MockQuestion[] = [
  {
    question:
      'Cho cấp số cộng (u<sub>n</sub>) biết số hạng đầu u<sub>1</sub> = −5 và công sai d = 3. Tính tổng của 15 số hạng đầu của dãy số (u<sub>n</sub>).',
    options: [
      'S<sub>15</sub> = 270.',
      'S<sub>15</sub> = 480.',
      'S<sub>15</sub> = 525/2.',
      'S<sub>15</sub> = 240.',
    ],
  },
  {
    question: 'Tập xác định của hàm số y = log<sub>2</sub>(x − 1) là',
    options: ['(1; +∞).', '[1; +∞).', '(−∞; 1).', 'ℝ \\ {1}.'],
  },
  {
    question: 'Đạo hàm của hàm số y = x<sup>3</sup> − 3x + 2 là',
    options: [
      "y' = 3x<sup>2</sup> − 3.",
      "y' = 3x<sup>2</sup> + 3.",
      "y' = x<sup>2</sup> − 3.",
      "y' = 3x − 3.",
    ],
  },
  {
    question: 'Hàm số y = x<sup>4</sup> − 2x<sup>2</sup> + 1 có bao nhiêu điểm cực trị?',
    options: ['3.', '2.', '1.', '0.'],
  },
  {
    question: 'Giá trị lớn nhất của hàm số y = −x<sup>2</sup> + 4x trên đoạn [0; 3] bằng',
    options: ['4.', '3.', '0.', '5.'],
  },
  {
    question: 'Nguyên hàm của hàm số f(x) = 2x là',
    options: ['x<sup>2</sup> + C.', '2x<sup>2</sup> + C.', 'x + C.', '2 + C.'],
  },
  {
    question: 'Tích phân ∫<sub>0</sub><sup>1</sup> 3x<sup>2</sup> dx bằng',
    options: ['1.', '3.', '1/3.', '0.'],
  },
  {
    question: 'Số phức z = 3 − 4i có môđun bằng',
    options: ['5.', '7.', '1.', '25.'],
  },
  {
    question: 'Thể tích khối lập phương cạnh a bằng',
    options: ['a<sup>3</sup>.', 'a<sup>2</sup>.', '3a.', 'a<sup>3</sup>/3.'],
  },
  {
    question: 'Trong không gian Oxyz, khoảng cách từ gốc toạ độ O đến điểm A(1; 2; 2) bằng',
    options: ['3.', '5.', '9.', '√5.'],
  },
  {
    question:
      'Cho cấp số nhân (u<sub>n</sub>) có u<sub>1</sub> = 2 và công bội q = 3. Giá trị u<sub>4</sub> bằng',
    options: ['54.', '18.', '162.', '24.'],
  },
  {
    question: 'Nghiệm của phương trình 2<sup>x</sup> = 8 là',
    options: ['x = 3.', 'x = 4.', 'x = 2.', 'x = 8.'],
  },
  {
    question: 'Tiệm cận ngang của đồ thị hàm số y = (2x + 1)/(x − 1) là',
    options: ['y = 2.', 'y = 1.', 'x = 1.', 'y = −1.'],
  },
  {
    question: 'Có bao nhiêu cách chọn 2 học sinh từ một nhóm 10 học sinh?',
    options: ['45.', '90.', '20.', '100.'],
  },
  {
    question: 'Gieo một con xúc xắc cân đối. Xác suất xuất hiện mặt có số chấm chẵn là',
    options: ['1/2.', '1/3.', '1/6.', '2/3.'],
  },
  {
    question: 'Diện tích mặt cầu bán kính r bằng',
    options: ['4πr<sup>2</sup>.', 'πr<sup>2</sup>.', '4πr<sup>3</sup>/3.', '2πr<sup>2</sup>.'],
  },
  {
    question: 'Hàm số y = x<sup>3</sup> − 3x đồng biến trên khoảng nào sau đây?',
    options: ['(1; +∞).', '(−1; 1).', '(−∞; 1).', '(0; 2).'],
  },
  {
    question: 'Giá trị của log<sub>3</sub> 81 bằng',
    options: ['4.', '3.', '27.', '9.'],
  },
  {
    question: 'Trong không gian Oxyz, vectơ pháp tuyến của mặt phẳng 2x − y + 3z − 1 = 0 là',
    options: ['(2; −1; 3).', '(2; 1; 3).', '(−1; 3; −1).', '(2; −1; −1).'],
  },
  {
    question: 'Số giao điểm của đồ thị hàm số y = x<sup>3</sup> − x với trục hoành là',
    options: ['3.', '2.', '1.', '0.'],
  },
  {
    question: 'Cho hình nón có bán kính đáy r = 3 và chiều cao h = 4. Độ dài đường sinh bằng',
    options: ['5.', '7.', '√7.', '12.'],
  },
  {
    question: 'Tập nghiệm của bất phương trình 3<sup>x</sup> > 9 là',
    options: ['(2; +∞).', '(−∞; 2).', '[2; +∞).', '(3; +∞).'],
  },
];
