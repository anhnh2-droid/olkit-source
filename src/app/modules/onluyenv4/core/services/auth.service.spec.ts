import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { NAV_MENUS } from '../../shared/models/nav-menus';
import { AuthService } from './auth.service';

/**
 * Vai hiện tại → menu, nhãn vai, tên, chữ cái đầu, mục được vào.
 *
 * Mọi thứ là `computed` từ MỘT signal vai: đổi vai thì cả khung đổi theo,
 * không chỗ nào giữ bản sao cũ.
 */
describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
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

  describe('tài khoản nhiều không gian (Quản trị trường)', () => {
    it('đối chứng dương: tài khoản một vai không có bộ chọn không gian', () => {
      service.setRole('teacher');
      expect(service.workspaces()).toEqual([]);
      expect(service.workspace()).toBeNull();
    });

    it('Quản trị trường mở ở "Quản trị" — menu quản trị, nhãn vẫn là loại tài khoản', () => {
      service.setRole('school-admin');

      expect(service.workspaces()).toEqual(['MANAGING', 'TEACHING']);
      expect(service.workspace()).toBe('MANAGING');
      expect(service.role()).toBe('school-admin');
      expect(service.config()).toBe(NAV_MENUS['school-admin']);
      expect(service.roleLabel()).toBe('Quản trị trường');
    });

    it('đổi sang "Giảng dạy" thì dùng menu giáo viên, loại tài khoản giữ nguyên', () => {
      service.setRole('school-admin');
      service.setWorkspace('TEACHING');

      expect(service.role()).toBe('teacher');
      expect(service.config()).toBe(NAV_MENUS.teacher);
      expect(service.accountType()).toBe('school-admin');
    });

    it('tài khoản không có không gian thì setWorkspace bị bỏ qua', () => {
      service.setRole('student');
      service.setWorkspace('MANAGING');
      expect(service.role()).toBe('student');
    });
  });
});
