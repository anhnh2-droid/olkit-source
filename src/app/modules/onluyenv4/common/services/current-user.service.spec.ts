import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { NAV_MENUS } from '../models/nav-menus';
import { CurrentUserService } from './current-user.service';

/**
 * Vai hiện tại → menu, nhãn vai, tên, chữ cái đầu, mục được vào.
 *
 * Mọi thứ là `computed` từ MỘT signal vai: đổi vai thì cả khung đổi theo,
 * không chỗ nào giữ bản sao cũ.
 */
describe('CurrentUserService', () => {
  let service: CurrentUserService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CurrentUserService);
    service.setRole('student');
  });

  it('đối chứng dương: mặc định là học sinh, menu học sinh', () => {
    expect(service.role()).toBe('student');
    expect(service.roleLabel()).toBe('Học sinh');
    expect(service.config()).toBe(NAV_MENUS.student);
  });

  it('đổi vai thì menu, nhãn và mục được vào đổi theo', () => {
    service.setRole('teacher');

    expect(service.roleLabel()).toBe('Giáo viên');
    expect(service.config()).toBe(NAV_MENUS.teacher);
    const teacherIds = NAV_MENUS.teacher.groups.flatMap((g) => g.items.map((i) => i.id));
    expect([...service.allowedIds()].sort()).toEqual([...teacherIds].sort());
  });

  it('chữ cái đầu lấy HAI TỪ CUỐI — tên Việt đặt họ trước', () => {
    expect(service.displayName()).toBe('Nguyễn Nhật Linh');
    expect(service.initials()).toBe('NL');
  });
});
