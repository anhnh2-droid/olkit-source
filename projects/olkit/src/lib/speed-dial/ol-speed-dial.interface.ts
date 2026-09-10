export type SpeedDialDirection = 'top' | 'bottom' | 'left' | 'right';
export type SpeedDialType = 'default' | 'rounded' | 'menu';
export type SpeedDialTrigger = 'click' | 'hover';
export type SpeedDialColor = 'brand' | 'neutral' | 'success' | 'danger' | 'warning';

export interface SpeedDialAction {
  id?: string;
  label: string;
  icon?: string;
  svgPath?: string;
  tooltip?: string;
  disabled?: boolean;
  class?: string;
  onClick?: () => void;
}
