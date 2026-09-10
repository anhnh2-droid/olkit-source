// Script để trích xuất TẤT CẢ màu từ Figma Design System
// Sẽ được chạy bằng MCP tool get_figma_data

const FILE_KEY = 'lip4g3PkcupVurtCxXCkEz';
const ROOT_NODE = '0-1';

// Các node ID của từng thang màu (sẽ được lấy từ API)
const COLOR_SCALES = {
  brand: '5201-22287',      // Thang · Thương hiệu
  gray: '5201-22348',       // Thang · Trung tính  
  slate: null,              // Cần tìm
  zinc: null,
  neutral: null,
  stone: null,
  red: null,
  orange: null,
  amber: null,
  yellow: null,
  lime: null,
  green: null,
  emerald: null,
  teal: null,
  cyan: null,
  sky: null,
  blue: null,
  indigo: null,
  violet: null,
  purple: null,
  fuchsia: null,
  pink: null,
  rose: null,
};

console.log('Cần gọi MCP tool get_figma_data cho từng node để lấy toàn bộ màu');
console.log('File key:', FILE_KEY);
console.log('Root node:', ROOT_NODE);
