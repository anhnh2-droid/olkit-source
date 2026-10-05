import SUBJECTS from './subjects.json';
import type { TestSubject } from '../../shared/models/subject.types';

/** 12 môn THPT + số đề, xếp theo `order` — dùng chung cho mọi màn con Tự học. */
export const TEST_SUBJECTS: TestSubject[] = [...SUBJECTS].sort((a, b) => a.order - b.order);
