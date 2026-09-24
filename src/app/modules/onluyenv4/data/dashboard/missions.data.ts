import { Mission, MissionStatus } from '../api.types';
import { fromNow } from '../mock.helper';

/**
 * Nhiệm vụ — `GET /school-online/mission/list-mission-suggest`, **mảng trần**.
 *
 * Bản ghi cuối cố ý đặt `statusMission: Doing` với `endTime` đã qua: backend
 * KHÔNG tự đổi trạng thái theo thời gian, giao diện phải tự suy ra "Hết hạn".
 * Không có bản ghi nào như vậy thì nhánh xử lý đó không bao giờ chạy và lỗi ở
 * đấy sẽ không lộ.
 */
export const MISSIONS: Mission[] = [
  {
    _id: '68bbb0923420353da05ace01',
    title: 'Hoàn thành 20 câu Nguyên hàm',
    classSubjectName: '12D5 - Toán',
    statusMission: MissionStatus.ToDo,
    endTime: fromNow({ days: 3 }),
  },
  {
    _id: '68bbb0923420353da05ace02',
    title: 'Luyện tập Dao động điều hoà',
    classSubjectName: '12D5 - Vật lí',
    statusMission: MissionStatus.Doing,
    endTime: fromNow({ days: 1 }),
  },
  {
    _id: '68bbb0923420353da05ace03',
    title: 'Xem hết bài giảng Este',
    classSubjectName: '12D5 - Hoá học',
    statusMission: MissionStatus.Done,
    endTime: fromNow({ days: -2 }),
  },
  {
    _id: '68bbb0923420353da05ace04',
    title: 'Làm 15 câu Từ vựng Unit 6',
    classSubjectName: '12D5 - Tiếng Anh',
    statusMission: MissionStatus.ToDo,
    endTime: fromNow({ days: 5 }),
  },
  {
    _id: '68bbb0923420353da05ace05',
    title: 'Ôn tập chương Sóng cơ',
    classSubjectName: '12D5 - Vật lí',
    statusMission: MissionStatus.Doing,
    endTime: fromNow({ days: -1 }),
  },
];
