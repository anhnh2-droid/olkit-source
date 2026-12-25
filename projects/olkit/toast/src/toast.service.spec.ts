import { TestBed } from '@angular/core/testing';
import { OlToastService } from './toast.service';

describe('OlToastService', () => {
  // Dự án chạy zoneless nên không có zone.js/testing -> fakeAsync/tick của
  // Angular không dùng được. Thay bằng fake timers của Vitest.
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  let service: OlToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OlToastService);
  });

  afterEach(() => {
    service.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('show()', () => {
    it('should create and add a toast', () => {
      const id = service.show({ message: 'Test message' });

      expect(id).toBeTruthy();
      expect(service.toasts$().length).toBe(1);
      expect(service.toasts$()[0].message).toBe('Test message');
    });

    it('should use default values when not provided', () => {
      service.show({ message: 'Test' });
      const toast = service.toasts$()[0];

      expect(toast.type).toBe('neutral');
      expect(toast.position).toBe('top-right');
      expect(toast.duration).toBe(5000);
      expect(toast.showProgress).toBe(true);
      expect(toast.dismissible).toBe(true);
      expect(toast.icon).toBe(true);
    });

    it('should use custom config values', () => {
      service.show({
        message: 'Test',
        type: 'success',
        title: 'Success!',
        position: 'bottom-left',
        duration: 3000,
        showProgress: false,
        dismissible: false,
        icon: 'custom-icon',
      });

      const toast = service.toasts$()[0];
      expect(toast.type).toBe('success');
      expect(toast.title).toBe('Success!');
      expect(toast.position).toBe('bottom-left');
      expect(toast.duration).toBe(3000);
      expect(toast.showProgress).toBe(false);
      expect(toast.dismissible).toBe(false);
      expect(toast.icon).toBe('custom-icon');
    });

    it('should use custom id when provided', () => {
      const id = service.show({ id: 'custom-id', message: 'Test' });

      expect(id).toBe('custom-id');
      expect(service.toasts$()[0].id).toBe('custom-id');
    });

    it('should set createdAt timestamp', () => {
      const before = Date.now();
      service.show({ message: 'Test' });
      const after = Date.now();

      const toast = service.toasts$()[0];
      expect(toast.createdAt).toBeGreaterThanOrEqual(before);
      expect(toast.createdAt).toBeLessThanOrEqual(after);
    });

    it('should auto-dismiss after duration', () => {
      service.show({ message: 'Test', duration: 1000 });

      expect(service.toasts$().length).toBe(1);

      vi.advanceTimersByTime(1000);

      expect(service.toasts$().length).toBe(0);
    });
    it('should not auto-dismiss when duration is 0', () => {
      service.show({ message: 'Test', duration: 0 });

      expect(service.toasts$().length).toBe(1);

      vi.advanceTimersByTime(10000);

      expect(service.toasts$().length).toBe(1);
    });
  });

  describe('giờ tắt', () => {
    it('đang dừng thì không tắt; chạy tiếp đúng phần còn lại', () => {
      const id = service.show({ message: 'x', duration: 1000 });
      vi.advanceTimersByTime(600);
      service.pause(id);
      vi.advanceTimersByTime(5000);
      expect(service.toasts$()).toHaveLength(1);

      service.resume(id);
      vi.advanceTimersByTime(399);
      expect(service.toasts$()).toHaveLength(1);
      vi.advanceTimersByTime(1);
      expect(service.toasts$()).toHaveLength(0);
    });

    it('trùng id: đổi tại chỗ, giờ tắt cũ không tắt nhầm nội dung mới', () => {
      service.show({ id: 'mang', message: 'Mất kết nối', duration: 1000 });
      service.show({ message: 'khác', duration: 0 });
      vi.advanceTimersByTime(900);
      service.show({ id: 'mang', message: 'Đã có kết nối lại', duration: 1000 });
      expect(service.toasts$().map((t) => t.message)).toEqual(['Đã có kết nối lại', 'khác']);

      vi.advanceTimersByTime(900);
      expect(service.toasts$()).toHaveLength(2);
      vi.advanceTimersByTime(100);
      expect(service.toasts$().map((t) => t.message)).toEqual(['khác']);
    });

    it('đóng tay rồi hiện lại cùng id: không bị giờ tắt cũ đóng', () => {
      service.show({ id: 'a', message: '1', duration: 1000 });
      service.dismiss('a');
      service.show({ id: 'a', message: '2', duration: 0 });
      vi.advanceTimersByTime(5000);
      expect(service.toasts$().map((t) => t.message)).toEqual(['2']);
    });
  });

  describe('success()', () => {
    it('should create success toast', () => {
      service.success('Success message');

      const toast = service.toasts$()[0];
      expect(toast.type).toBe('success');
      expect(toast.message).toBe('Success message');
    });

    it('should merge additional config', () => {
      service.success('Success', { title: 'Great!', duration: 3000 });

      const toast = service.toasts$()[0];
      expect(toast.type).toBe('success');
      expect(toast.title).toBe('Great!');
      expect(toast.duration).toBe(3000);
    });
  });

  describe('error()', () => {
    it('should create danger toast', () => {
      service.error('Error message');

      const toast = service.toasts$()[0];
      expect(toast.type).toBe('danger');
      expect(toast.message).toBe('Error message');
    });
  });

  describe('warning()', () => {
    it('should create warning toast', () => {
      service.warning('Warning message');

      const toast = service.toasts$()[0];
      expect(toast.type).toBe('warning');
      expect(toast.message).toBe('Warning message');
    });
  });

  describe('info()', () => {
    it('should create info toast', () => {
      service.info('Info message');

      const toast = service.toasts$()[0];
      expect(toast.type).toBe('info');
      expect(toast.message).toBe('Info message');
    });
  });

  describe('dismiss()', () => {
    it('should remove toast by id', () => {
      const id1 = service.show({ message: 'Toast 1' });
      const id2 = service.show({ message: 'Toast 2' });

      expect(service.toasts$().length).toBe(2);

      service.dismiss(id1);

      expect(service.toasts$().length).toBe(1);
      expect(service.toasts$()[0].id).toBe(id2);
    });

    it('should do nothing if id not found', () => {
      service.show({ message: 'Toast' });

      service.dismiss('non-existent-id');

      expect(service.toasts$().length).toBe(1);
    });
  });

  describe('clear()', () => {
    beforeEach(() => {
      service.show({ message: 'Top right 1', position: 'top-right' });
      service.show({ message: 'Top right 2', position: 'top-right' });
      service.show({ message: 'Bottom left 1', position: 'bottom-left' });
      service.show({ message: 'Bottom left 2', position: 'bottom-left' });
    });

    it('should clear all toasts when no position provided', () => {
      expect(service.toasts$().length).toBe(4);

      service.clear();

      expect(service.toasts$().length).toBe(0);
    });

    it('should clear toasts for specific position', () => {
      expect(service.toasts$().length).toBe(4);

      service.clear('top-right');

      expect(service.toasts$().length).toBe(2);
      expect(service.toasts$().every((t) => t.position === 'bottom-left')).toBe(true);
    });

    it('should not affect other positions', () => {
      service.clear('bottom-left');

      const remaining = service.toasts$();
      expect(remaining.length).toBe(2);
      expect(remaining.every((t) => t.position === 'top-right')).toBe(true);
    });
  });

  describe('Queue management', () => {
    it('should respect max toasts limit per position', () => {
      // Add 6 toasts to same position (max is 5)
      for (let i = 0; i < 6; i++) {
        service.show({ message: `Toast ${i}`, position: 'top-right' });
      }

      const toasts = service.toasts$();
      expect(toasts.length).toBe(5);

      // Should keep the newest 5
      expect(toasts[0].message).toBe('Toast 1');
      expect(toasts[4].message).toBe('Toast 5');
    });

    it('should maintain separate queues for different positions', () => {
      // Add max toasts to multiple positions
      for (let i = 0; i < 5; i++) {
        service.show({ message: `Top ${i}`, position: 'top-right' });
        service.show({ message: `Bottom ${i}`, position: 'bottom-left' });
      }

      expect(service.toasts$().length).toBe(10);

      // Add one more to each
      service.show({ message: 'Top 6', position: 'top-right' });
      service.show({ message: 'Bottom 6', position: 'bottom-left' });

      // Should still be 10 total (5 per position)
      expect(service.toasts$().length).toBe(10);

      const topToasts = service.toasts$().filter((t) => t.position === 'top-right');
      const bottomToasts = service.toasts$().filter((t) => t.position === 'bottom-left');

      expect(topToasts.length).toBe(5);
      expect(bottomToasts.length).toBe(5);
    });

    it('should remove oldest toast when limit exceeded', () => {
      const ids: string[] = [];

      // Add 5 toasts
      for (let i = 0; i < 5; i++) {
        ids.push(service.show({ message: `Toast ${i}`, position: 'top-right' }));
      }

      // Add 6th toast
      const newId = service.show({ message: 'Toast 5', position: 'top-right' });

      // First toast should be removed
      expect(service.toasts$().find((t) => t.id === ids[0])).toBeUndefined();

      // New toast should be present
      expect(service.toasts$().find((t) => t.id === newId)).toBeDefined();
    });
  });

  describe('Toast with action', () => {
    it('should store action callback', () => {
      const actionFn = vi.fn();

      service.show({
        message: 'Test',
        actionLabel: 'Click me',
        onAction: actionFn,
      });

      const toast = service.toasts$()[0];
      expect(toast.actionLabel).toBe('Click me');
      expect(toast.onAction).toBe(actionFn);
    });
  });

  describe('Toast with avatar', () => {
    it('should store avatar URL', () => {
      service.show({
        message: 'Test',
        avatar: 'https://example.com/avatar.jpg',
      });

      const toast = service.toasts$()[0];
      expect(toast.avatar).toBe('https://example.com/avatar.jpg');
    });
  });

  describe('ID generation', () => {
    it('should generate unique IDs', () => {
      const id1 = service.show({ message: 'Toast 1' });
      const id2 = service.show({ message: 'Toast 2' });
      const id3 = service.show({ message: 'Toast 3' });

      expect(id1).not.toBe(id2);
      expect(id2).not.toBe(id3);
      expect(id1).not.toBe(id3);
    });

    it('should generate IDs with correct format', () => {
      const id = service.show({ message: 'Test' });

      expect(id).toMatch(/^toast-\d+-[a-z0-9]+$/);
    });
  });
});
