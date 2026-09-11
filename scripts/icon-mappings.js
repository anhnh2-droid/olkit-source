/**
 * Mapping của icons đang dùng -> icons thay thế có sẵn trong registry
 */

module.exports = {
  // Icons có trong collections - cần add vào registry
  inCollections: {
    'book-open': 'MYNAUI_BOOK_OPEN',
    'chart-bar': 'MYNAUI_CHART_BAR', 
    'chart-pie': 'MYNAUI_CHART_PIE',
    'chevron-down': 'MYNAUI_CHEVRON_DOWN',
    'chevron-left': 'MYNAUI_CHEVRON_LEFT',
    'chevron-right': 'MYNAUI_CHEVRON_RIGHT',
    'cog': 'MYNAUI_COG',
    'credit-card': 'MYNAUI_CREDIT_CARD',
    'edit': 'MYNAUI_EDIT',
    'filter': 'MYNAUI_FILTER',
    'globe': 'MYNAUI_GLOBE',
    'headphones': 'MYNAUI_HEADPHONES',
    'inbox-full': 'MYNAUI_INBOX_FULL',
    'link': 'MYNAUI_LINK',
    'list': 'MYNAUI_LIST',
    'mail': 'MYNAUI_MAIL',
    'menu': 'MYNAUI_MENU',
    'minus': 'MYNAUI_MINUS',
    'pencil': 'MYNAUI_PENCIL',
    'phone': 'MYNAUI_PHONE',
    'plus': 'MYNAUI_PLUS',
    'printer': 'MYNAUI_PRINTER',
    'rocket': 'MYNAUI_ROCKET',
    'search': 'MYNAUI_SEARCH',
    'shield-check': 'MYNAUI_SHIELD_CHECK',
    'shopping-bag': 'MYNAUI_SHOPPING_BAG',
    'shuffle': 'MYNAUI_SHUFFLE',
    'sort': 'MYNAUI_SORT',
    'sparkles': 'MYNAUI_SPARKLES',
    'store': 'MYNAUI_STORE',
    'trash': 'MYNAUI_TRASH',
    'x': 'MYNAUI_X',
    'wallet': 'SOLAR_WALLET_LINEAR',
    'play': 'SOLAR_PLAY_LINEAR'
  },
  
  // Icons không tồn tại - map sang icons có sẵn
  replacements: {
    'academic-cap': 'graduation-cap', // OLKIT_GRADUATION_CAP
    'adjustments-horizontal': 'slider-horizontal', // hoặc 'settings'
    'adjustments-vertical': 'slider-vertical',
    'alert-circle': 'info-circle', // OLKIT_INFO_CIRCLE
    'alert-triangle': 'triangle-exclamation', // warning icon
    'align-center': 'text-align-center',
    'align-justify': 'text-align-justify',
    'angle-down': 'chevron-down',
    'angle-left': 'chevron-left',
    'angle-right': 'chevron-right',
    'arrow-right-to-bracket': 'arrow-right',
    'arrows-repeat': 'refresh',
    'backward-step': 'skip-back',
    'bars': 'menu',
    'bullhorn': 'megaphone',
    'caption': 'text',
    'card': 'credit-card',
    'cash-register': 'calculator',
    'chat': 'message',
    'check': 'heart', // đã thay ở icon-shape
    'clock': 'bell', // đã thay ở icon-shape
    'code-branch': 'git-branch',
    'database': 'server',
    'desktop-computer': 'monitor',
    'document-text': 'file',
    'dots-horizontal': 'more-horizontal',
    'dots-vertical': 'more-vertical',
    'envelope': 'mail',
    'expand': 'fullscreen',
    'face-grin': 'smile',
    'file-circle-plus': 'file-plus',
    'file-lines': 'bookmark', // đã thay
    'font-color': 'palette',
    'font-family': 'text',
    'forward-step': 'skip-forward',
    'insert-table-alt': 'table',
    'letter-bold': 'bold',
    'letter-italic': 'italic',
    'letter-underline': 'underline',
    'life-saver': 'help-circle',
    'list-music': 'list',
    'mail-box': 'inbox',
    'message-square': 'message',
    'messages': 'message',
    'microphone': 'mic',
    'monitor': 'desktop',
    'ordered-list': 'list-ol',
    'paint': 'palette',
    'phone-hangup': 'phone-x',
    'photograph': 'image',
    'qr-code': 'qrcode',
    'responsive': 'mobile',
    'share-2': 'share',
    'text-size': 'font-size',
    'text-slash': 'text-strike',
    'user-headset': 'headphones',
    'users': 'users-group',
    'users-group': 'users',
    'video-camera': 'video',
    'volume-up': 'volume'
  }
};
