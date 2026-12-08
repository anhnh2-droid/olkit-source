import { describe, expect, it } from 'vitest';
import {
  DATA_TABLE_PREFS_PREFIX,
  clearPrefs,
  readPrefs,
  resolvePrefsStorage,
  sanitizePrefs,
  writePrefs,
  type DataTablePrefsContext,
} from './data-table-prefs';

/** `Storage` tối thiểu trên Map — test không đụng `localStorage` thật. */
class MemoryStorage implements Storage {
  readonly data = new Map<string, string>();
  get length(): number {
    return this.data.size;
  }
  clear(): void {
    this.data.clear();
  }
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  key(index: number): string | null {
    return [...this.data.keys()][index] ?? null;
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
  setItem(key: string, value: string): void {
    this.data.set(key, String(value));
  }
}

/** Bộ nhớ ném ở mọi thao tác (Safari riêng tư, quota đầy, bị chặn). */
class ThrowingStorage extends MemoryStorage {
  override getItem(): string | null {
    throw new Error('SecurityError');
  }
  override setItem(): void {
    throw new Error('QuotaExceededError');
  }
  override removeItem(): void {
    throw new Error('SecurityError');
  }
}

const CONTEXT: DataTablePrefsContext = {
  columnKeys: ['name', 'email', 'phone', 'note'],
  allowedViews: ['table', 'compact', 'card'],
};

describe('data-table-prefs', () => {
  describe('sanitizePrefs', () => {
    it('giữ phần hợp lệ', () => {
      expect(
        sanitizePrefs({ hiddenColumns: ['email'], view: 'card', density: 'compact' }, CONTEXT),
      ).toEqual({ hiddenColumns: ['email'], view: 'card', density: 'compact' });
    });

    it('khoá cột không còn trong columns bị lọc, trùng và không phải chuỗi cũng bỏ', () => {
      expect(
        sanitizePrefs({ hiddenColumns: ['email', 'gone', 3, null, 'email', 'note'] }, CONTEXT),
      ).toEqual({ hiddenColumns: ['email', 'note'] });
    });

    it('view hợp lệ nhưng không thuộc allowedViews → table', () => {
      expect(sanitizePrefs({ view: 'grid' }, CONTEXT)).toEqual({ view: 'table' });
    });

    it('phần sai kiểu bị bỏ (bảng giữ giá trị hiện có)', () => {
      expect(
        sanitizePrefs({ hiddenColumns: 'email', view: 'mosaic', density: 7 }, CONTEXT),
      ).toEqual({});
    });

    it('không phải object → rỗng', () => {
      for (const raw of [null, undefined, 42, 'x', ['email']]) {
        expect(sanitizePrefs(raw, CONTEXT)).toEqual({});
      }
    });
  });

  describe('readPrefs / writePrefs / clearPrefs', () => {
    it('ghi rồi đọc lại đúng khoá có tiền tố', () => {
      const storage = new MemoryStorage();
      expect(writePrefs(storage, 'students', { hiddenColumns: ['phone'], view: 'compact' })).toBe(
        true,
      );
      expect(storage.data.has(DATA_TABLE_PREFS_PREFIX + 'students')).toBe(true);
      expect(readPrefs(storage, 'students', CONTEXT)).toEqual({
        hiddenColumns: ['phone'],
        view: 'compact',
      });
    });

    it('chưa có gì → null', () => {
      expect(readPrefs(new MemoryStorage(), 'students', CONTEXT)).toBeNull();
    });

    it('JSON hỏng → null, không ném', () => {
      const storage = new MemoryStorage();
      storage.setItem(DATA_TABLE_PREFS_PREFIX + 'students', '{"view":');
      expect(readPrefs(storage, 'students', CONTEXT)).toBeNull();
    });

    it('clearPrefs xoá khoá', () => {
      const storage = new MemoryStorage();
      writePrefs(storage, 'students', { view: 'card' });
      clearPrefs(storage, 'students');
      expect(storage.length).toBe(0);
    });

    it('không có bộ nhớ hoặc khoá rỗng: bỏ qua im lặng', () => {
      expect(readPrefs(null, 'students', CONTEXT)).toBeNull();
      expect(writePrefs(null, 'students', { view: 'card' })).toBe(false);
      expect(() => clearPrefs(null, 'students')).not.toThrow();
      const storage = new MemoryStorage();
      expect(writePrefs(storage, '', { view: 'card' })).toBe(false);
      expect(storage.length).toBe(0);
    });

    it('bộ nhớ ném lỗi ở mọi thao tác: không ném ra ngoài', () => {
      const storage = new ThrowingStorage();
      expect(readPrefs(storage, 'students', CONTEXT)).toBeNull();
      expect(writePrefs(storage, 'students', { view: 'card' })).toBe(false);
      expect(() => clearPrefs(storage, 'students')).not.toThrow();
    });
  });

  describe('resolvePrefsStorage', () => {
    it('truy cập localStorage ném (bị chặn) → null', () => {
      const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        get() {
          throw new Error('SecurityError');
        },
      });
      try {
        expect(resolvePrefsStorage()).toBeNull();
      } finally {
        if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
        else delete (globalThis as { localStorage?: unknown }).localStorage;
      }
    });

    it('có localStorage → trả về nó', () => {
      expect(resolvePrefsStorage()).toBe(globalThis.localStorage);
    });
  });
});
