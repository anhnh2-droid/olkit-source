import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_USERS } from '../../shared/models/demo-users';
import { AuthService } from './auth.service';

/**
 * Vai hiện tại → nhãn vai, người dùng, chữ cái đầu. Menu theo vai ghép ở
 * `MainLayout` (spec `main-layout.spec.ts`), không ở đây.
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

  it('đối chứng dương: mặc định là học sinh, người dùng học sinh', () => {
    expect(service.role()).toBe('student');
    expect(service.roleLabel()).toBe('Học sinh');
    expect(service.user()).toBe(DEMO_USERS.student);
  });

  it('đổi vai thì nhãn và người dùng đổi theo', () => {
    service.setRole('teacher');

    expect(service.roleLabel()).toBe('Giáo viên');
    expect(service.user()).toBe(DEMO_USERS.teacher);
    expect(service.displayName()).toBe('Nguyễn Thị Lan');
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

    it('Quản trị trường mở ở "Quản trị" — vai quản trị, nhãn vẫn là loại tài khoản', () => {
      service.setRole('school-admin');

      expect(service.workspaces()).toEqual(['MANAGING', 'TEACHING']);
      expect(service.workspace()).toBe('MANAGING');
      expect(service.role()).toBe('school-admin');
      expect(service.user()).toBe(DEMO_USERS['school-admin']);
      expect(service.roleLabel()).toBe('Quản trị trường');
    });

    it('đổi sang "Giảng dạy" thì dùng vai giáo viên, loại tài khoản giữ nguyên', () => {
      service.setRole('school-admin');
      service.setWorkspace('TEACHING');

      expect(service.role()).toBe('teacher');
      expect(service.user()).toBe(DEMO_USERS.teacher);
      expect(service.accountType()).toBe('school-admin');
    });

    it('tài khoản không có không gian thì setWorkspace bị bỏ qua', () => {
      service.setRole('student');
      service.setWorkspace('MANAGING');
      expect(service.role()).toBe('student');
    });
  });
});
