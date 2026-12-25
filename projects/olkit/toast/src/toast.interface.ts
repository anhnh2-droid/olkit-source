export interface ToastConfig {
  /** Gọi lại với cùng `id` thì đổi nội dung toast đang hiện, không thêm toast mới. */
  id?: string;
  type?: 'success' | 'danger' | 'warning' | 'info' | 'neutral';
  title?: string;
  message: string;
  duration?: number; // 0 = no auto-dismiss, default 5000ms
  position?: ToastPosition;
  actionLabel?: string;
  onAction?: () => void;
  showProgress?: boolean;
  avatar?: string;
  icon?: string | boolean; // true = auto icon
  dismissible?: boolean; // default true
}

export type ToastPosition =
  'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center';

export interface Toast extends ToastConfig {
  id: string;
  createdAt: number;
}
