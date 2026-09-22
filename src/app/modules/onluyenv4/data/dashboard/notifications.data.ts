import { NotificationItem } from '../api.types';
import { fromNow } from '../mock.helper';

/**
 * Thông báo — `GET /notification/messages`, bọc trong khoá `notifications`
 * (không phải `data`).
 *
 * `typeNotification` quyết định icon hiển thị. Các mã dưới đây lấy theo bản cũ.
 */
export const NOTIFICATIONS: NotificationItem[] = [
  {
    id: '68bbb0923420353da05ad001',
    title: 'Bài tập Toán sắp hết hạn',
    content: 'Bài tập tuần 12: Nguyên hàm và tích phân còn 2 ngày nữa là hết hạn nộp.',
    time: fromNow({ minutes: -10 }),
    isRead: false,
    link: '/onluyenv4/lop-hoc-so',
    typeNotification: 'Assign_Class_Student_AlmostOutOfTime',
  },
  {
    id: '68bbb0923420353da05ad002',
    title: 'Cô Hiền đã trả lời câu hỏi của bạn',
    content: 'Câu hỏi về bài Nguyên hàm từng phần đã được giáo viên phản hồi.',
    time: fromNow({ hours: -1 }),
    isRead: false,
    link: '',
    typeNotification: 'Teacher_Assign_Class_CheckPoint',
  },
  {
    id: '68bbb0923420353da05ad003',
    title: 'Bạn đạt 9,0 bài kiểm tra Vật lí',
    content: 'Kiểm tra giữa kì I môn Vật lí đã được chấm xong.',
    time: fromNow({ days: -1 }),
    isRead: true,
    link: '/onluyenv4/lop-hoc-so',
    typeNotification: 'Assign_Class_Student',
  },
  {
    id: '68bbb0923420353da05ad004',
    title: 'Nhiệm vụ mới từ lớp 12D5 - Tiếng Anh',
    content: 'Giáo viên vừa giao nhiệm vụ: Làm 15 câu Từ vựng Unit 6.',
    time: fromNow({ days: -2 }),
    isRead: true,
    link: '',
    typeNotification: 'Mission_Student',
  },
];
