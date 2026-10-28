export interface OlTreeNode {
  id: string;
  label: string;
  icon?: string;
  count?: number;
  badge?: string;
  badgeColor?: 'brand' | 'green' | 'yellow' | 'red' | 'gray';
  children?: OlTreeNode[];
  expanded?: boolean;
  selected?: boolean;
  disabled?: boolean;
  data?: any;
}
