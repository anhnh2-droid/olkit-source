import { CourseProgress } from '../api.types';
import { fromNow } from '../mock.helper';

/**
 * Bài giảng đang học — `GET {ETS}Student/list-course-by-time`, bọc `{ data }`.
 *
 * Phủ cả ba mốc tiến độ: chưa bắt đầu (0), đang dở, gần xong — để kiểm thanh
 * tiến trình ở cả hai đầu thang chứ không chỉ khoảng giữa.
 */
export const COURSES: CourseProgress[] = [
  {
    _id: '68bbb0923420353da05acf01',
    name: 'Chuyên đề Nguyên hàm - Tích phân',
    classSubjectName: '12D5 - Toán',
    progress: 72,
    timeEnd: fromNow({ days: 14 }),
  },
  {
    _id: '68bbb0923420353da05acf02',
    name: 'Dao động cơ học từ cơ bản đến nâng cao',
    classSubjectName: '12D5 - Vật lí',
    progress: 35,
    timeEnd: fromNow({ days: 21 }),
  },
  {
    _id: '68bbb0923420353da05acf03',
    name: 'Este - Lipit: Lý thuyết trọng tâm',
    classSubjectName: '12D5 - Hoá học',
    progress: 0,
    timeEnd: fromNow({ days: 30 }),
  },
  {
    _id: '68bbb0923420353da05acf04',
    name: 'IELTS Reading: Chiến lược làm bài',
    classSubjectName: '12D5 - Tiếng Anh',
    progress: 95,
    timeEnd: fromNow({ days: 7 }),
  },
];
