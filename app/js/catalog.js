// Every choice a sender can make, keyed by a stable ID. Links store these IDs,
// so never rename or reuse one. Adding new entries is safe.

export const PAGE = { w: 360, h: 500 }; // the letter page and the parcel share this logical size

export const FONTS = [
  { id: 'caveat', name: 'Caveat', family: "'Caveat'", max: 27, min: 15 },
  { id: 'kalam', name: 'Kalam', family: "'Kalam'", max: 21, min: 12.5 },
  { id: 'dancing', name: 'Dancing', family: "'Dancing Script'", max: 24, min: 14 },
  { id: 'apple', name: 'Apple', family: "'Homemade Apple'", max: 17, min: 10.5 },
  { id: 'indie', name: 'Indie', family: "'Indie Flower'", max: 22, min: 13 },
  { id: 'garamond', name: 'Garamond', family: "'EB Garamond'", max: 22, min: 13.5 },
  { id: 'cormorant', name: 'Cormorant', family: "'Cormorant Garamond'", max: 23, min: 14 },
  { id: 'typewriter', name: 'Typewriter', family: "'Special Elite'", max: 18, min: 11.5 },
];

export const INKS = [
  { id: 'ink', name: 'Black ink', hex: '#38332E' },
  { id: 'red', name: 'Burgundy', hex: '#873D46' },
  { id: 'navy', name: 'Navy', hex: '#2F4A73' },
  { id: 'forest', name: 'Forest', hex: '#3F5A45' },
  { id: 'plum', name: 'Plum', hex: '#63416A' },
];

export const PAPERS = [
  { id: 'candy', name: 'Candy stripe' },
  { id: 'gingham', name: 'Sage gingham' },
  { id: 'dots', name: 'Butter dots' },
  { id: 'ticking', name: 'Blue ticking' },
  { id: 'kraft', name: 'Kraft' },
  { id: 'graph', name: 'Graph paper' },
  { id: 'stars', name: 'Night stars' },
  { id: 'berry', name: 'Berry patch' },
  { id: 'sage', name: 'Sage stripe' },
  { id: 'confetti', name: 'Confetti' },
  { id: 'scallop', name: 'Scallops' },
  { id: 'sprigs', name: 'Little sprigs' },
];

export const RIBBONS = [
  { id: 'bow', name: 'Bow' },
  { id: 'band', name: 'Flat band' },
  { id: 'twine', name: 'Twine' },
  { id: 'none', name: 'None' },
];

export const RCOLORS = [
  { id: 'red', name: 'Burgundy', hex: '#873D46' },
  { id: 'rose', name: 'Rose', hex: '#C9707F' },
  { id: 'sage', name: 'Sage', hex: '#7E8C6B' },
  { id: 'navy', name: 'Navy', hex: '#3F4A63' },
  { id: 'gold', name: 'Gold', hex: '#C99A2E' },
  { id: 'ivory', name: 'Ivory', hex: '#EFE3C8' },
];

export const TAPES = [
  { id: 'butter', name: 'Butter', hex: '#F3E3A2' },
  { id: 'rose', name: 'Rose', hex: '#E9CBC9' },
  { id: 'sage', name: 'Sage', hex: '#C3CAB3' },
  { id: 'kraft', name: 'Kraft', hex: '#D3BD97' },
  { id: 'none', name: 'No tape', hex: null },
];

// Sticker art is OpenMoji (openmoji.org), CC BY-SA 4.0.
const s = (id, code, label) => ({ id, code, label });
export const STICKER_THEMES = [
  { id: 'cute', name: 'Cute', stickers: [
    s('heart', '2764', 'heart'), s('letter', '1F48C', 'love letter'), s('cat', '1F431', 'cat'), s('dog', '1F436', 'dog'),
    s('bunny', '1F430', 'bunny'), s('bear', '1F9F8', 'teddy bear'), s('star', '2B50', 'star'), s('rainbow', '1F308', 'rainbow'),
    s('ribbon', '1F380', 'ribbon'), s('moon', '1F319', 'crescent moon'), s('butterfly', '1F98B', 'butterfly'), s('bee', '1F41D', 'bee'),
  ] },
  { id: 'food', name: 'Food', stickers: [
    s('cherry', '1F352', 'cherries'), s('strawberry', '1F353', 'strawberry'), s('lemon', '1F34B', 'lemon'), s('cupcake', '1F9C1', 'cupcake'),
    s('cake', '1F382', 'birthday cake'), s('donut', '1F369', 'doughnut'), s('cookie', '1F36A', 'cookie'), s('shortcake', '1F370', 'cake slice'),
    s('coffee', '2615', 'hot drink'), s('honey', '1F36F', 'honey pot'), s('chocolate', '1F36B', 'chocolate'), s('pancakes', '1F95E', 'pancakes'),
  ] },
  { id: 'flowers', name: 'Flowers', stickers: [
    s('tulip', '1F337', 'tulip'), s('blossom', '1F338', 'cherry blossom'), s('rose', '1F339', 'rose'), s('sunflower', '1F33B', 'sunflower'),
    s('daisy', '1F33C', 'daisy'), s('hibiscus', '1F33A', 'hibiscus'), s('bouquet', '1F490', 'bouquet'), s('lotus', '1FAB7', 'lotus'),
    s('clover', '1F340', 'four leaf clover'), s('herb', '1F33F', 'sprig'), s('maple', '1F341', 'maple leaf'), s('mushroom', '1F344', 'mushroom'),
  ] },
  { id: 'holiday', name: 'Holiday', stickers: [
    s('tree', '1F384', 'fir tree'), s('snowman', '26C4', 'snowman'), s('snowflake', '2744', 'snowflake'), s('gift', '1F381', 'present'),
    s('fireworks', '1F386', 'fireworks'), s('sparkler', '1F387', 'sparkler'), s('popper', '1F389', 'party popper'), s('balloon', '1F388', 'balloon'),
    s('diya', '1FA94', 'diya lamp'), s('candle', '1F56F', 'candle'), s('pumpkin', '1F383', 'pumpkin'), s('santa', '1F385', 'santa'),
  ] },
];
export const STICKERS = STICKER_THEMES.flatMap((t) => t.stickers);
export const stickerUrl = (code) => `https://cdn.jsdelivr.net/npm/openmoji@15.1.0/color/svg/${code}.svg`;

export const CARD_CATEGORIES = [
  { id: 'all', name: 'All' },
  { id: 'birthday', name: 'Birthday' },
  { id: 'love', name: 'Love' },
  { id: 'thanks', name: 'Thank you' },
  { id: 'holiday', name: 'Holidays' },
  { id: 'because', name: 'Just because' },
  { id: 'sorry', name: 'Sorry' },
  { id: 'blank', name: 'Blank' },
];

// motif: drawing in art.js. trim: how the card face is framed. verse: printed inside, on the left.
const card = (id, cat, bg, ink, motif, trim, caption, verse) => ({ id, cat, bg, ink, motif, trim, caption, verse });
export const CARDS = [
  card('bd-cake', 'birthday', '#F6E8B4', '#38332E', 'cake', 'frame', 'happy birthday', 'make a wish, a good one'),
  card('bd-balloons', 'birthday', '#D9E0CF', '#3F5A45', 'balloons', 'dots', 'hooray for you', 'up, up and another year'),
  card('bd-candle', 'birthday', '#F1D3D6', '#873D46', 'cupcake', 'scallop', 'blow it out', 'one candle, all my wishes'),
  card('bd-bunting', 'birthday', '#FBF6E6', '#2F4A73', 'bunting', 'frame', 'your day', 'today the fuss is for you'),

  card('lv-heart', 'love', '#F1D3D6', '#873D46', 'stitched', 'frame', 'all my love', 'for the one who remembers'),
  card('lv-thread', 'love', '#873D46', '#F6E8B4', 'twohearts', 'stitch', 'tied to you', 'near or far, the same thread'),
  card('lv-envelope', 'love', '#EAE3D3', '#873D46', 'envelope', 'post', 'by hand, to you', 'sealed with more than glue'),
  card('lv-rose', 'love', '#FCF6EE', '#6E2F3A', 'rose', 'double', 'still you', 'today, and the day after'),

  card('ty-tulips', 'thanks', '#E3E7D8', '#3F5A45', 'tulips', 'frame', 'thank you', 'you made it easier'),
  card('ty-teacup', 'thanks', '#EAD9C0', '#6B4A2E', 'teacup', 'double', 'so kind', 'the next pot is on me'),
  card('ty-wreath', 'thanks', '#FCFAF3', '#3F5A45', 'wreath', 'none', 'thank you', 'more than I said at the time'),
  card('ty-jar', 'thanks', '#F6E8B4', '#6B4A2E', 'jar', 'dots', 'you are a gem', 'picked these just for you'),

  card('hd-holly', 'holiday', '#38486A', '#F6E8B4', 'holly', 'stitch', 'warm wishes', 'wishing you a slow, soft season'),
  card('hd-tree', 'holiday', '#E9E4D2', '#3F5A45', 'tree', 'frame', 'merry everything', 'save me a biscuit'),
  card('hd-newyear', 'holiday', '#2F3550', '#F3E3A2', 'fireworks', 'dots', 'happy new year', 'a kinder one to you'),
  card('hd-diya', 'holiday', '#6E2F3A', '#F3E3A2', 'diya', 'scallop', 'light and sweets', 'may your home stay bright'),

  card('jb-lemon', 'because', '#FBF6E6', '#38332E', 'lemon', 'frame', 'just because', 'no reason at all'),
  card('jb-moon', 'because', '#3F4A63', '#F6E8B4', 'moon', 'none', 'thinking of you', 'same moon, you know'),
  card('jb-cat', 'because', '#D9A9B1', '#4A2027', 'cat', 'scallop', 'oh, hello', 'this is me poking you'),
  card('jb-mushroom', 'because', '#D9E0CF', '#4A3A2A', 'mushroom', 'double', 'found you', 'saw something small and nice'),

  card('sr-plaster', 'sorry', '#F1D3D6', '#6E2F3A', 'plaster', 'stitch', 'I\u2019m sorry', 'let me help mend it'),
  card('sr-olive', 'sorry', '#EAE3D3', '#3F5A45', 'olive', 'frame', 'peace?', 'an olive branch, from me'),
  card('sr-cloud', 'sorry', '#D5DCE6', '#2F4A73', 'raincloud', 'double', 'my mistake', 'I was the rain on your day'),
  card('sr-daisy', 'sorry', '#D9A9B1', '#4A2027', 'daisy', 'scallop', 'forgive me?', 'I have been missing us'),

  card('blank', 'blank', '#FCFAF3', '#38332E', null, 'none', '', ''),
];

export const byId = (list, id) => list.find((x) => x.id === id);
