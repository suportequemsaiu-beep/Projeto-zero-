import { useEffect, useId, useMemo, useRef, useState } from 'react';

const STORAGE_KEY = 'projeto-zero:personal-beta:v1';
const TODAY = toLocalIsoDate(new Date());

const NAV_ITEMS = [
  { id: 'overview', label: 'Início', icon: '⌂' },
  { id: 'agenda', label: 'Minha agenda', icon: '◷' },
  { id: 'tasks', label: 'Minhas tarefas', icon: '✓' },
  { id: 'habits', label: 'Minhas rotinas', icon: '◎' },
  { id: 'goals', label: 'Minhas conquistas', icon: '✧' },
  { id: 'notes', label: 'Diário e caderno', icon: '✎' },
  { id: 'themes', label: 'Temas', icon: '✿' }
];

const THEMES = [
  { id: 'luxury', name: 'Luxury', note: 'Branco luminoso, dourado e papelaria refinada', swatches: ['#ffffff', '#c99b35', '#37342d'] },
  { id: 'coquette', name: 'Coquette', note: 'Rosa blush, laços e renda', swatches: ['#f3d7e1', '#d79bb2', '#60364a'] },
  { id: 'dark-academia', name: 'Dark Academia', note: 'Carvão, vinho e atmosfera de biblioteca', swatches: ['#211b20', '#642f43', '#a85a68'] },
  { id: 'botanical', name: 'Botanical', note: 'Verde herbário e folhagens ilustradas', swatches: ['#e2eadb', '#789862', '#304634'] },

  { id: 'celestial', name: 'Sistema Solar', note: 'Planetas, órbitas e descobertas pelo espaço', swatches: ['#191b38', '#a98ad8', '#e4d6ff'] },
  { id: 'mediterranean', name: 'Mediterranean', note: 'Azulejos, limões e cerâmica azul-cobalto', swatches: ['#f3eddb', '#2356a2', '#e6b83f'] },
  { id: 'retro-70s', name: 'Retro 70s', note: 'Flower Power, ondas e cores setentistas', swatches: ['#e8c98d', '#c65d32', '#276c69'] },
  { id: 'y2k-chrome-pop', name: 'Y2K Chrome Pop', note: 'Cromado, pixels e cultura digital dos anos 2000', swatches: ['#dfe2f5', '#9b83e8', '#52cbd7'] },

  { id: 'enchanted-forest', name: 'Enchanted Forest', note: 'Cogumelos, lanternas e floresta encantada', swatches: ['#23372d', '#9a7545', '#d0b67a'] },
  { id: 'scandinavian-folk', name: 'Scandinavian Folk', note: 'Arte popular nórdica, flores e pássaros', swatches: ['#f0e7d4', '#315a83', '#b94f42'] },
  { id: 'pixel-quest', name: 'Pixel Quest', note: 'Pixel art, mapas e interface de RPG retrô', swatches: ['#171d32', '#8bdf82', '#9279db'] },
  { id: 'art-deco', name: 'Art Deco', note: 'Geometria arquitetônica, esmeralda e ouro', swatches: ['#102f2a', '#c39a4d', '#e7d6ac'] },

  { id: 'football-club', name: 'Football Club', note: 'Estádio, gramado e identidade de clube', swatches: ['#142c22', '#4f915f', '#d3ae65'] },
  { id: 'dark-fairytale', name: 'Dark Fairytale', note: 'Contos góticos, mariposas e espinhos', swatches: ['#241d2e', '#864d69', '#c8b7d7'] },
  { id: 'paper-collage', name: 'Paper Collage', note: 'Scrapbook, recortes, fitas e carimbos', swatches: ['#efe1c9', '#bd7857', '#405c62'] },
  { id: 'marine-life', name: 'Marine Life', note: 'Animais marinhos e vida subaquática ilustrada', swatches: ['#c9e5e1', '#16838a', '#ec9277'] },
  { id: 'vintage-stationery', name: 'Vintage Stationery', note: 'Cartas, selos, tinta e papel de correspondência', swatches: ['#f1e7d5', '#a4544c', '#33465b'] },
  { id: 'dinosaur-world', name: 'Mundo dos Dinossauros', note: 'Gigantes pré-históricos, fósseis e vulcões', swatches: ['#e8efcf', '#6f9453', '#c87f46'] },
  { id: 'princess-kingdom', name: 'Reino das Princesas', note: 'Castelos, coroas, estrelas e tons encantados', swatches: ['#f8e7f2', '#c28bb7', '#8c75b7'] },
  { id: 'cars-adventure', name: 'Mundo dos Carros', note: 'Relâmpago McQueen, pistas e bandeiras de corrida', swatches: ['#f7e4d9', '#dc5544', '#317ca8'] },
  { id: 'astronaut', name: 'Astronauta', note: 'Missões espaciais, foguetes e exploração', swatches: ['#e7f0f6', '#477baf', '#e17d52'] },
  { id: 'formula-one', name: 'Fórmula 1', note: 'Autódromos, boxes e velocidade', swatches: ['#252a31', '#e34c4b', '#e2c16c'] }
];


const COLORING_CATEGORIES = ['Todos', 'Animais', 'Fantasia', 'Veículos', 'Espaço', 'Natureza'];
const COLORING_PAGES = [
  { id: 'dino-friends', name: 'Amigos dinossauros', category: 'Animais', src: '/coloring-pages/dino-friends.svg' },
  { id: 'kitty-and-yarn', name: 'Gatinho e novelo', category: 'Animais', src: '/coloring-pages/kitty-and-yarn.svg' },
  { id: 'butterfly-garden', name: 'Borboleta no jardim', category: 'Animais', src: '/coloring-pages/butterfly-garden.svg' },
  { id: 'sea-friends', name: 'Amigos do oceano', category: 'Animais', src: '/coloring-pages/sea-friends.svg' },
  { id: 'unicorn-clouds', name: 'Unicórnio e nuvens', category: 'Fantasia', src: '/coloring-pages/unicorn-clouds.svg' },
  { id: 'princess-castle', name: 'Castelo encantado', category: 'Fantasia', src: '/coloring-pages/princess-castle.svg' },
  { id: 'friendly-dragon', name: 'Dragão amigável', category: 'Fantasia', src: '/coloring-pages/friendly-dragon.svg' },
  { id: 'cute-car', name: 'Carrinho sorridente', category: 'Veículos', src: '/coloring-pages/cute-car.svg' },
  { id: 'rocket-journey', name: 'Viagem de foguete', category: 'Espaço', src: '/coloring-pages/rocket-journey.svg' },
  { id: 'solar-system', name: 'Nosso sistema solar', category: 'Espaço', src: '/coloring-pages/solar-system.svg' },
  { id: 'flower-garden', name: 'Jardim de flores', category: 'Natureza', src: '/coloring-pages/flower-garden.svg' },
  { id: 'balloon-day', name: 'Dia de balões', category: 'Fantasia', src: '/coloring-pages/balloon-day.svg' }
];

const INITIAL_DATA = {
  theme: 'dinosaur-world',
  tasks: [],
  events: [],
  habits: [],
  goals: [],
  notes: [],
  diaryEntries: [],
  notebooks: [],
  transactions: [],
  budgets: []
};

function makeId() {
  return globalThis.crypto?.randomUUID?.() || String(Date.now()) + Math.random().toString(16).slice(2);
}


function normalizeNotebookImages(images) {
  const defaults = [
    { x: 5, y: 6 }, { x: 36, y: 6 }, { x: 67, y: 6 },
    { x: 5, y: 49 }, { x: 36, y: 49 }, { x: 67, y: 49 }
  ];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  return (Array.isArray(images) ? images : []).map((image, index) => {
    const fallback = defaults[index % defaults.length];
    const hasLayout = Number.isFinite(image?.x) && Number.isFinite(image?.y) && Number.isFinite(image?.width);
    return {
      ...image,
      x: hasLayout ? clamp(image.x, 0, 94) : fallback.x,
      y: hasLayout ? clamp(image.y, 0, 96) : fallback.y,
      width: hasLayout ? clamp(image.width, 12, 82) : 28,
      rotation: Number.isFinite(image?.rotation) ? image.rotation : 0,
      zIndex: Number.isFinite(image?.zIndex) ? image.zIndex : index + 10
    };
  });
}

function normalizeNotebookCollection(notebooks) {
  return Array.isArray(notebooks) ? notebooks.map((notebook) => ({
    ...notebook,
    pages: Array.isArray(notebook.pages) ? notebook.pages.map((page) => ({
      ...page,
      images: normalizeNotebookImages(page.images),
      imageLayout: 'objects'
    })) : []
  })) : [];
}

function normalizeDiaryCollection(entries) {
  return Array.isArray(entries) ? entries.map((entry) => ({
    ...entry,
    images: normalizeNotebookImages(entry.images),
    imageLayout: 'objects'
  })) : [];
}

function normalizeTheme(theme) {
  const candidate = theme === 'ocean-atelier' ? 'football-club' : theme;
  return THEMES.some((item) => item.id === candidate) ? candidate : 'dinosaur-world';
}

const PARENT_PIN_STORAGE_KEY = 'projeto-zero:responsible-pin:v1';
const PARENT_PIN_ITERATIONS = 310000;

function readParentPinRecord() {
  try {
    const record = JSON.parse(localStorage.getItem(PARENT_PIN_STORAGE_KEY) || 'null');
    if (
      record?.version === 1 &&
      record?.algorithm === 'PBKDF2-SHA256' &&
      typeof record.salt === 'string' &&
      /^[a-f0-9]{32}$/i.test(record.salt) &&
      typeof record.hash === 'string' &&
      /^[a-f0-9]{64}$/i.test(record.hash) &&
      Number.isInteger(record.iterations) &&
      record.iterations >= 100000 &&
      record.iterations <= 1000000
    ) return record;
  } catch (error) {
    console.warn('Não foi possível ler a configuração do PIN dos responsáveis:', error);
  }
  return null;
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(value) {
  if (typeof value !== 'string' || value.length % 2 !== 0 || !/^[a-f0-9]+$/i.test(value)) {
    throw new Error('Configuração do PIN inválida.');
  }
  return Uint8Array.from(value.match(/.{2}/g), (part) => parseInt(part, 16));
}

async function deriveParentPinHash(pin, salt, iterations = PARENT_PIN_ITERATIONS) {
  if (!globalThis.crypto?.subtle || !globalThis.crypto?.getRandomValues || typeof TextEncoder === 'undefined') {
    throw new Error('Este navegador não oferece a proteção necessária. Abra o aplicativo em uma conexão HTTPS atualizada.');
  }
  const material = await globalThis.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await globalThis.crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: hexToBytes(salt), iterations, hash: 'SHA-256' },
    material,
    256
  );
  return bytesToHex(new Uint8Array(derived));
}

async function createParentPinRecord(pin) {
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const saltHex = bytesToHex(salt);
  return {
    version: 1,
    algorithm: 'PBKDF2-SHA256',
    iterations: PARENT_PIN_ITERATIONS,
    salt: saltHex,
    hash: await deriveParentPinHash(pin, saltHex)
  };
}

async function verifyParentPin(pin, record) {
  if (!record || record.algorithm !== 'PBKDF2-SHA256') return false;
  const expected = record.hash.toLowerCase();
  const actual = await deriveParentPinHash(pin, record.salt, record.iterations);
  if (actual.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < actual.length; index += 1) {
    difference |= actual.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return difference === 0;
}

function readStoredData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return INITIAL_DATA;
    const parsed = JSON.parse(saved);
    return {
      ...INITIAL_DATA,
      ...parsed,
      theme: normalizeTheme(parsed.theme),
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      diaryEntries: normalizeDiaryCollection(parsed.diaryEntries),
      notebooks: normalizeNotebookCollection(parsed.notebooks),
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      budgets: Array.isArray(parsed.budgets) ? parsed.budgets : []
    };
  } catch (error) {
    console.error('Não foi possível ler os dados salvos:', error);
    return INITIAL_DATA;
  }
}

function formatDate(value, options = { day: '2-digit', month: 'short' }) {
  if (!value) return 'Sem data';
  const date = new Date(value + 'T12:00:00');
  return new Intl.DateTimeFormat('pt-BR', options).format(date);
}

function toLocalIsoDate(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

function shiftIsoDate(value, days) {
  const date = new Date(value + 'T12:00:00');
  date.setDate(date.getDate() + days);
  return toLocalIsoDate(date);
}

function getAgendaWeekStart(value) {
  const date = new Date(value + 'T12:00:00');
  date.setDate(date.getDate() - date.getDay());
  return toLocalIsoDate(date);
}

function formatMoney(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value) || 0);
}

const HABIT_CALENDAR_WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function getHabitCalendarMonth(monthValue) {
  const [year, month] = monthValue.split('-').map(Number);
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const label = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })
    .format(new Date(year, month - 1, 1));
  return { firstWeekday, daysInMonth, label };
}

function moveHabitCalendarMonth(monthValue, offset) {
  const [year, month] = monthValue.split('-').map(Number);
  const date = new Date(year, month - 1 + offset, 1);
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
}

function getHabitCalendarDate(monthValue, day) {
  const [year, month] = monthValue.split('-').map(Number);
  return year + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

const HABIT_WEEKDAYS = [
  { value: 1, short: 'Seg', label: 'segunda-feira' },
  { value: 2, short: 'Ter', label: 'terça-feira' },
  { value: 3, short: 'Qua', label: 'quarta-feira' },
  { value: 4, short: 'Qui', label: 'quinta-feira' },
  { value: 5, short: 'Sex', label: 'sexta-feira' },
  { value: 6, short: 'Sáb', label: 'sábado' },
  { value: 0, short: 'Dom', label: 'domingo' }
];

function getWeekKey(dateValue) {
  const date = new Date(dateValue + 'T12:00:00');
  const daysSinceMonday = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - daysSinceMonday);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

function isHabitDone(habit) {
  return (habit.completedDates || []).includes(TODAY);
}

function getCustomHabitOccurrences(habit) {
  if (Array.isArray(habit.customOccurrences)) return habit.customOccurrences;
  // Preserve dates created in earlier beta versions.
  return (habit.customDates || []).map((date) => ({ date, time: '' }));
}

function isHabitScheduledToday(habit) {
  const weekday = new Date(TODAY + 'T12:00:00').getDay();
  if (habit.frequency === 'Semanal') {
    if (!Array.isArray(habit.days) || habit.days.length === 0) return true;
    return habit.days.includes(weekday);
  }
  if (habit.frequency === 'Personalizada') {
    return getCustomHabitOccurrences(habit).some((item) => item.date === TODAY);
  }
  return true;
}

function getNextHabitDay(habit) {
  if (habit.frequency === 'Personalizada') {
    const next = getCustomHabitOccurrences(habit)
      .filter((item) => item.date >= TODAY)
      .sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time))[0];
    if (next) {
      const dateLabel = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(next.date + 'T12:00:00'));
      return dateLabel + (next.time ? ' às ' + next.time : '');
    }
    return 'nenhuma data futura selecionada';
  }
  if (habit.frequency === 'Diário') return 'todos os dias';
  const days = Array.isArray(habit.days) ? habit.days : [];
  if (days.length === 0) return 'dias não configurados';
  const today = new Date(TODAY + 'T12:00:00').getDay();
  for (let offset = 0; offset <= 7; offset += 1) {
    const nextDay = (today + offset) % 7;
    if (days.includes(nextDay)) {
      return HABIT_WEEKDAYS.find((day) => day.value === nextDay)?.label || 'próximo dia';
    }
  }
  return 'próximo dia';
}

function getHabitFrequencyLabel(habit) {
  if (habit.frequency === 'Semanal') {
    const days = (habit.days || []).map((value) => HABIT_WEEKDAYS.find((day) => day.value === value)?.short).filter(Boolean);
    return days.length ? 'Semanal · ' + days.join(', ') : 'Semanal';
  }
  if (habit.frequency === 'Personalizada') {
    const dates = getCustomHabitOccurrences(habit).slice().sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time)).map((item) => {
      const date = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(item.date + 'T12:00:00'));
      return date + (item.time ? ' às ' + item.time : '');
    });
    return dates.length ? 'Datas · ' + dates.join(' · ') : 'Datas personalizadas';
  }
  return 'Diário';
}

function getHabitTimeOnDate(habit, dateValue) {
  if (habit.frequency === 'Personalizada') {
    return getCustomHabitOccurrences(habit).find((item) => item.date === dateValue)?.time || '';
  }
  return (habit.timeOverrides || []).find((item) => item.date === dateValue)?.time || habit.time || '';
}

function formatHabitDate(dateValue) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
    .format(new Date(dateValue + 'T12:00:00'));
}

function getHabitTimeLabel(habit) {
  if (habit.frequency === 'Personalizada') return 'Horário definido para cada data';
  const todayTime = getHabitTimeOnDate(habit, TODAY);
  const baseTime = habit.time ? 'Horário padrão · ' + habit.time : 'Horário não definido';
  if (todayTime && todayTime !== habit.time) return baseTime + ' · Hoje: ' + todayTime;
  return baseTime;
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function ThemeMotif({ className = '' }) {
  return (
    <svg className={'theme-motif ' + className} viewBox="0 0 128 96" fill="none" aria-hidden="true" focusable="false">
      <g className="motif-botanical" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 86C29 73 40 59 54 42C70 23 90 13 116 8" />
        <path d="M30 69C13 68 7 55 10 43C24 42 37 52 30 69Z" />
        <path d="M30 68L14 47M47 49C29 47 25 32 31 21C46 25 54 36 47 49Z" />
        <path d="M47 49L34 26M62 34C50 22 54 8 64 2C76 12 76 25 62 34Z" />
        <path d="M62 34L64 8M73 25C70 9 82 1 94 3C95 18 86 28 73 25Z" />
        <path d="M73 25L90 8M82 17C84 33 98 38 110 30C107 16 96 10 82 17Z" />
        <path d="M82 17L104 29M50 55C51 70 65 77 78 69C75 55 64 47 50 55Z" />
        <path d="M50 55L72 67M35 65C33 80 44 91 58 86C59 72 49 62 35 65Z" />
        <path d="M35 65L53 82M91 13C98 23 111 23 119 15" />
        <path d="M19 81C11 87 7 91 5 95" />
      </g>
      <g className="motif-coquette" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
        <path d="M63 44C50 15 20 12 13 30C6 49 36 61 63 48Z" />
        <path d="M65 44C78 15 108 12 115 30C122 49 92 61 65 48Z" />
        <path d="M60 46C48 57 37 72 29 90C49 84 61 70 65 49" />
        <path d="M68 46C80 57 91 72 99 90C79 84 67 70 63 49" />
        <path d="M53 43C57 35 70 35 75 43L71 55C65 59 59 57 55 53Z" />
        <path d="M13 30C23 31 33 36 39 44M115 30C105 31 95 36 89 44" />
        <path d="M10 73C25 65 39 65 50 72M118 73C103 65 89 65 78 72" strokeDasharray="1.5 4" />
        <circle cx="17" cy="73" r="2.2" /><circle cx="111" cy="73" r="2.2" />
        <circle cx="64" cy="8" r="2" /><circle cx="64" cy="84" r="2" />
      </g>
      <g className="motif-luxury" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
        <path d="M64 88V10M64 88L19 24M64 88L109 24M64 88L37 14M64 88L91 14M64 88L7 47M64 88L121 47" />
        <path d="M17 88H111M26 79H102M37 70H91M47 61H81" />
        <path d="M64 8L73 19L64 30L55 19Z" />
        <path d="M13 47L23 57L13 67L3 57Z" />
        <path d="M115 47L125 57L115 67L105 57Z" />
        <path d="M64 40L77 53L64 66L51 53Z" />
        <path d="M27 88V77M101 88V77" />
        <circle cx="64" cy="53" r="3" />
      </g>
      <g className="motif-academia" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 80V15H113V80H15Z" />
        <path d="M20 75V20H108V75" />
        <path d="M26 69C39 62 52 64 64 75C76 64 89 62 102 69V38C87 29 75 32 64 42C53 32 41 29 26 38V69Z" />
        <path d="M64 42V75M31 43C42 39 51 43 59 49M97 43C86 39 77 43 69 49" />
        <path d="M23 14C35 4 47 5 55 14M73 14C81 5 93 4 105 14" />
        <path d="M64 6C58 13 58 20 64 25C70 20 70 13 64 6Z" />
        <path d="M17 29L7 21L17 18M111 29L121 21L111 18" />
        <path d="M31 85H97" />
      <g className="motif-celestial" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="64" cy="48" r="27"/><ellipse cx="64" cy="48" rx="52" ry="15" transform="rotate(-28 64 48)"/>
        <path d="M64 9L67 19L78 22L67 25L64 36L61 25L50 22L61 19Z"/>
        <path d="M20 72L22 78L29 80L22 82L20 89L18 82L11 80L18 78Z"/>
        <path d="M104 13L106 19L112 21L106 23L104 29L102 23L96 21L102 19Z"/>
        <path d="M86 75C76 65 78 52 91 43C86 58 91 69 102 76C95 78 90 77 86 75Z"/>
      </g>
      <g className="motif-mediterranean" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
        <path d="M64 6L77 19L64 32L51 19Z M64 64L77 77L64 90L51 77Z M9 48L22 35L35 48L22 61Z M93 48L106 35L119 48L106 61Z"/>
        <circle cx="64" cy="48" r="20"/><path d="M64 28V68M44 48H84M50 34L78 62M78 34L50 62"/>
        <path d="M28 18C41 12 49 19 49 29C38 34 28 29 28 18Z M79 68C90 61 101 67 100 79C88 85 79 79 79 68Z"/>
        <path d="M35 20L43 13M86 72L94 65"/>
      </g>
      <g className="motif-retro-70s" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 19C22 2 39 36 54 19S85 2 101 19S119 30 122 18"/>
        <path d="M7 78C22 61 39 95 54 78S85 61 101 78S119 89 122 77"/>
        <path d="M64 32C54 20 39 24 39 37C39 47 52 51 64 40C76 51 89 47 89 37C89 24 74 20 64 32Z"/>
        <circle cx="64" cy="42" r="6"/><path d="M64 10V20M64 64V75M30 42H40M88 42H98"/>
      </g>
      <g className="motif-y2k" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
        <rect x="15" y="14" width="98" height="68" rx="12"/>
        <path d="M15 29H113M28 21H29M39 21H40M50 21H51"/>
        <path d="M65 36L70 49L84 52L70 56L65 69L60 56L46 52L60 49Z"/>
        <path d="M24 43L27 49L34 51L27 53L24 60L21 53L14 51L21 49Z M102 57L105 63L112 65L105 67L102 74L99 67L92 65L99 63Z"/>
      </g>
      <g className="motif-enchanted-forest" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 83L36 49L54 83ZM24 65L36 39L48 65ZM76 83L94 49L112 83ZM82 65L94 39L106 65Z"/>
        <path d="M56 82C55 68 62 57 73 53C82 64 78 77 68 83Z"/>
        <path d="M57 49C49 39 54 28 65 27C77 27 81 39 72 49Z"/>
        <path d="M54 27Q65 14 78 27M57 27L53 42M75 27L79 42M65 18V11"/>
        <circle cx="13" cy="18" r="3"/><circle cx="106" cy="16" r="2.5"/><circle cx="93" cy="31" r="2"/>
      </g>
      <g className="motif-scandinavian-folk" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M64 48C48 30 24 35 25 53C26 70 48 75 64 56C80 75 102 70 103 53C104 35 80 30 64 48Z"/>
        <circle cx="64" cy="51" r="8"/><circle cx="64" cy="51" r="2"/>
        <path d="M64 13V33M64 69V89M25 51H45M83 51H103"/>
        <path d="M17 25C30 18 38 22 40 31C31 38 22 36 17 25Z M111 77C98 84 90 80 88 71C97 64 106 66 111 77Z"/>
        <path d="M40 31L32 23M88 71L96 79"/>
        <path d="M10 48L17 41L24 48L17 55Z M104 54L111 47L118 54L111 61Z"/>
      </g>
      <g className="motif-pixel-quest" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">
        <path d="M18 18H39V25H46V46H39V53H18V46H11V25H18Z"/>
        <path d="M82 43H96V50H103V64H96V71H82V64H75V50H82Z"/>
        <path d="M54 12H68V26H54Z M47 26H75V40H47Z M54 40H68V54H54Z"/>
        <path d="M18 72H32V79H18Z M39 65H53V72H39Z M68 75H82V82H68Z M96 18H110V25H96Z"/>
      </g>
      <g className="motif-art-deco" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 86V48C16 20 38 8 64 8S112 20 112 48V86"/>
        <path d="M25 86V49C25 27 42 17 64 17S103 27 103 49V86"/>
        <path d="M36 86V50C36 34 47 27 64 27S92 34 92 50V86"/>
        <path d="M16 86H112M25 77H103M36 68H92M47 59H81"/>
        <path d="M64 7L72 18L64 29L56 18Z M16 38L24 46L16 54L8 46Z M112 38L120 46L112 54L104 46Z"/>
      </g>
      <g className="motif-football-club" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 82V49Q22 25 64 14Q106 25 106 49V82"/>
        <path d="M31 82V51Q31 33 64 24Q97 33 97 51V82"/>
        <circle cx="64" cy="51" r="21"/>
        <path d="M64 38L75 46L71 59H57L53 46Z"/>
        <path d="M64 38V30M75 46L84 42M71 59L78 68M57 59L50 68M53 46L44 42"/>
        <path d="M13 88H115M18 94H110"/>
      </g>
      <g className="motif-dark-fairytale" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 86V45C14 20 35 8 64 8S114 20 114 45V86"/>
        <path d="M25 86V47C25 27 42 18 64 18S103 27 103 47V86"/>
        <path d="M13 73C32 59 36 89 54 72S83 56 99 77S113 74 118 67"/>
        <path d="M24 29L17 19L30 21L34 9L42 20M104 29L111 19L98 21L94 9L86 20"/>
        <path d="M64 29C52 20 45 30 51 39L64 48L77 39C83 30 76 20 64 29Z"/>
        <path d="M64 48V72M56 83L64 75L72 83"/>
        <circle cx="64" cy="58" r="3"/>
      </g>
      <g className="motif-paper-collage" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 12H112L108 22L114 32L107 42L113 53L107 64L112 84H16L20 73L14 62L20 51L14 40L20 29L15 20Z"/>
        <path d="M28 25H98V74H28Z M34 31H92V66H34Z"/>
        <path d="M43 58L57 43L70 54L81 42M39 69H86"/>
        <path d="M42 9L86 9L82 23L46 23Z"/>
        <path d="M21 15L33 15M95 78L108 78"/>
      </g>
      <g className="motif-marine-life" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 62C25 49 38 49 51 62S77 75 90 62S116 49 126 62"/>
        <path d="M64 22C49 22 40 33 40 45C40 58 54 66 64 58C74 66 88 58 88 45C88 33 79 22 64 22Z"/>
        <path d="M48 32L36 25M80 32L92 25M49 50L37 59M79 50L91 59"/>
        <path d="M64 58V80M56 80H72"/>
        <circle cx="16" cy="22" r="4"/><circle cx="108" cy="29" r="3"/><circle cx="101" cy="16" r="1.5"/>
      </g>
      <g className="motif-vintage-stationery" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 24L67 8L109 24V75L67 90L19 75Z"/>
        <path d="M19 24L67 55L109 24M67 55V90"/>
        <path d="M35 36L51 46M35 47L48 55M83 39L96 31" strokeDasharray="2 3"/>
        <path d="M73 14L91 20L85 38L67 32Z"/>
        <path d="M76 20L84 23L81 31L73 28Z"/>
        <path d="M10 78C26 70 40 74 52 84M76 10C84 2 96 2 104 8"/>
        <path d="M58 72C72 60 82 63 92 72C81 80 69 81 58 72Z"/>
        <path d="M65 72L88 72"/>
        <circle cx="18" cy="13" r="2.5"/><circle cx="116" cy="82" r="2.5"/>
      </g>
      <g className="motif-dinosaur-world" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 71L25 59L40 54L52 34L77 30L92 42L116 47L111 64L92 67L83 84L68 84L65 68L43 68L38 85L22 85L24 66Z"/>
        <path d="M75 35L82 20L94 36M96 51L109 55M26 59L13 45L7 57Z"/><circle cx="98" cy="44" r="2.5"/>
        <path d="M15 18L21 12L27 18L21 24Z M108 16L114 10L120 16L114 22Z"/>
      </g>
      <g className="motif-princess-kingdom" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 80V43L30 58L47 26L64 55L82 24L99 58L116 43V80Z M20 80V90H108V80"/>
        <path d="M48 90V72Q64 55 80 72V90M35 80V66H48V80M80 80V66H93V80"/>
        <circle cx="30" cy="58" r="3"/><circle cx="82" cy="24" r="3"/>
      </g>
      <g className="motif-cars-adventure" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 68L19 52L40 46L53 31H83L100 48L113 54L118 78H12Z M46 46L56 35H80L94 48"/>
        <circle cx="36" cy="78" r="9"/><circle cx="95" cy="78" r="9"/><circle cx="36" cy="78" r="3"/><circle cx="95" cy="78" r="3"/>
        <path d="M63 58L68 62L73 58M56 67Q68 75 80 67"/>
      </g>
      <g className="motif-astronaut" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="64" cy="40" r="30"/><path d="M43 42Q64 17 85 42Q79 63 64 64Q49 63 43 42Z"/>
        <path d="M45 70L37 88H91L83 70M52 87V95M76 87V95"/>
        <path d="M13 17L17 27L27 30L17 33L13 43L9 33L0 30L9 27Z M109 14L113 22L121 25L113 28L109 36L105 28L97 25L105 22Z"/>
      </g>
      <g className="motif-formula-one" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 56H31L43 43H84L97 56H120V70H103L96 81H81L74 70H47L40 81H25L17 70H8Z"/>
        <path d="M48 43L55 28H74L82 43M58 28V18H70V28M9 62H120"/>
        <circle cx="32" cy="74" r="7"/><circle cx="91" cy="74" r="7"/>
        <path d="M100 11L112 18L100 25L112 32M16 11L28 18L16 25L28 32"/>
      </g>
      </g>
    </svg>
  );
}

function Panel({ title, description, action, children, className = '' }) {
  return (
    <section className={'panel ' + className}>
      <div className="panel-engraving" aria-hidden="true"><ThemeMotif /></div>
      {(title || action) && (
        <div className="panel-heading">
          <div className="panel-heading-copy">
            {title && <span className="panel-kicker" aria-hidden="true"></span>}
            {title && <div className="panel-heading-title"><ThemeMotif className="panel-title-motif" /><h2>{title}</h2></div>}
            {description && <p>{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function EmptyState({ title, message }) {
  return (
    <div className="empty-state">
      <span className="empty-mark"><ThemeMotif /></span>
      <strong>{title}</strong>
      <p>{message}</p>
    </div>
  );
}

function Field({ label, children, className = '' }) {
  return (
    <label className={'field ' + className}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function FormButton({ children = 'Adicionar' }) {
  return <button className="button button-primary" type="submit">{children}</button>;
}



function compressNotebookImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('Escolha um arquivo de imagem.'));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('Cada imagem precisa ter até 10 MB.'));
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      try {
        const maxSide = 1440;
        const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Não foi possível processar a imagem.');
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/webp', 0.78);
        URL.revokeObjectURL(objectUrl);
        resolve({
          id: makeId(),
          name: String(file.name || 'Imagem').slice(0, 90),
          dataUrl
        });
      } catch (error) {
        URL.revokeObjectURL(objectUrl);
        reject(error);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Não foi possível abrir uma das imagens.'));
    };
    image.src = objectUrl;
  });
}

function ImageAttachments({ images = [], onChange }) {
  const [processing, setProcessing] = useState(false);
  const safeImages = Array.isArray(images) ? images : [];
  const addImages = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    const available = Math.max(0, 6 - safeImages.length);
    if (!available) {
      alert('Esta página já possui o limite de 6 imagens.');
      return;
    }
    if (files.length > available) alert('É possível adicionar até 6 imagens por página. Vou incluir as primeiras disponíveis.');
    setProcessing(true);
    try {
      const prepared = await Promise.all(files.slice(0, available).map(compressNotebookImage));
      onChange([...safeImages, ...prepared]);
    } catch (error) {
      alert(error.message || 'Não foi possível adicionar as imagens.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <section className="notebook-image-attachments" aria-label="Fotos e imagens da página">
      <div className="notebook-images-heading">
        <strong>Fotos e imagens</strong>
        <label className="notebook-image-add">
          <input type="file" accept="image/*" multiple disabled={processing || safeImages.length >= 6} onChange={addImages} />
          {processing ? 'Preparando…' : '＋ Adicionar imagem'}
        </label>
      </div>
      {safeImages.length > 0 && (
        <div className="notebook-image-grid">
          {safeImages.map((image) => (
            <figure className="notebook-image-item" key={image.id}>
              <img src={image.dataUrl} alt={image.name || 'Imagem adicionada à página'} loading="lazy" />
              <button type="button" onClick={() => onChange(safeImages.filter((item) => item.id !== image.id))} aria-label="Remover imagem">×</button>
              <figcaption>{image.name || 'Imagem'}</figcaption>
            </figure>
          ))}
        </div>
      )}
      <small>As imagens são reduzidas para ocupar menos espaço no armazenamento do aparelho.</small>
    </section>
  );
}

function escapePrintHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[character]);
}

function printableStrokeSvg(strokes = [], namespace = 'page', className = 'print-drawing') {
  const list = Array.isArray(strokes) ? strokes : [];
  const pointString = (stroke) => (stroke.points || []).map((point) => point[0] + ',' + point[1]).join(' ');
  const masks = list.map((stroke, index) => {
    if (stroke.tool === 'eraser' || !list.slice(index + 1).some((item) => item.tool === 'eraser')) return '';
    const erasers = list.slice(index + 1).filter((item) => item.tool === 'eraser');
    return '<mask id="' + namespace + '-erase-' + index + '"><rect width="1000" height="700" fill="white"/>' +
      erasers.map((eraser) => '<polyline points="' + pointString(eraser) + '" fill="none" stroke="black" stroke-width="' + Number(eraser.width || 28) + '" stroke-linecap="round" stroke-linejoin="round"/>').join('') +
      '</mask>';
  }).join('');
  const lines = list.map((stroke, index) => {
    if (stroke.tool === 'eraser') return '';
    const mask = list.slice(index + 1).some((item) => item.tool === 'eraser') ? ' mask="url(#' + namespace + '-erase-' + index + ')"' : '';
    const opacity = stroke.tool === 'highlighter' ? 0.28 : stroke.tool === 'pencil' ? 0.58 : 0.95;
    return '<polyline points="' + pointString(stroke) + '" fill="none" stroke="' + escapePrintHtml(stroke.color || '#26364a') + '" stroke-width="' + Number(stroke.width || 3) + '" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="' + opacity + '"' + mask + '/>';
  }).join('');
  return list.length ? '<svg class="' + className + '" viewBox="0 0 1000 700" preserveAspectRatio="none"><defs>' + masks + '</defs>' + lines + '</svg>' : '';
}

function exportNotebookPdf(title, pages) {
  const validPapers = ['lined','dotted','grid','blank','narrow-lined','cornell'];
  const clamp = (value, min, max, fallback) => Number.isFinite(Number(value)) ? Math.max(min, Math.min(max, Number(value))) : fallback;
  const pageHtml = (Array.isArray(pages) ? pages : []).map((page, index) => {
    const paper = validPapers.includes(page.paper) ? page.paper : 'lined';
    const date = page.date || page.createdAt?.slice(0, 10) || '';
    const pageImages = Array.isArray(page.images) ? page.images : [];
    const objectLayout = page.imageLayout === 'objects';
    const coloringBackground = page.coloringPage?.src
      ? '<img class="print-coloring-background" src="' + escapePrintHtml(new URL(page.coloringPage.src, window.location.href).href) + '" alt="' + escapePrintHtml('Desenho para colorir: ' + (page.coloringPage.name || 'Desenho')) + '"/>'
      : '';
    const imageItems = pageImages.map((image) =>
      '<figure class="print-image"><img src="' + escapePrintHtml(image.dataUrl) + '" alt="' + escapePrintHtml(image.name || 'Imagem') + '"/><figcaption>' + escapePrintHtml(image.name || '') + '</figcaption></figure>'
    ).join('');
    const imageGrid = imageItems ? '<div class="print-image-grid">' + imageItems + '</div>' : '';
    const positionedImages = objectLayout ? pageImages.map((image, imageIndex) => {
      const left = clamp(image.x, 0, 94, 5);
      const top = clamp(image.y, 0, 96, 5);
      const width = clamp(image.width, 12, 82, 28);
      const rotation = clamp(image.rotation, -180, 180, 0);
      const zIndex = clamp(image.zIndex, 1, 1000, imageIndex + 10);
      return '<img class="print-object-image" style="left:' + left + '%;top:' + top + '%;width:' + width + '%;transform:rotate(' + rotation + 'deg);z-index:' + zIndex + ';" src="' + escapePrintHtml(image.dataUrl) + '" alt="' + escapePrintHtml(image.name || 'Imagem') + '"/>';
    }).join('') : '';
    const body = escapePrintHtml(page.body || '').replace(/\n/g, '<br>');
    const drawing = printableStrokeSvg(page.strokes || [], 'page-' + index, objectLayout ? 'print-composition-drawing' : 'print-drawing');
    const objectCanvas = objectLayout && (positionedImages || drawing || coloringBackground)
      ? '<div class="print-object-canvas">' + coloringBackground + positionedImages + drawing + '</div>'
      : '';
    const images = objectLayout ? objectCanvas : imageGrid + drawing;
    return '<section class="print-sheet paper-' + paper + '">' +
      '<header><div><small>' + escapePrintHtml(title) + '</small><h1>' + escapePrintHtml(page.title || ('Página ' + (index + 1))) + '</h1></div><time>' + escapePrintHtml(date ? formatDate(date, { day:'2-digit', month:'long', year:'numeric' }) : '') + '</time></header>' +
      '<div class="print-body">' + body + '</div>' + images +
      '<footer>Projeto Zero · ' + (index + 1) + ' / ' + pages.length + '</footer></section>';
  }).join('');
  if (!pageHtml) {
    alert('Não há páginas para exportar.');
    return;
  }
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('O navegador bloqueou a janela de exportação. Permita janelas pop-up para este endereço e tente novamente.');
    return;
  }
  const documentHtml = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>' + escapePrintHtml(title) + '</title><style>' +
    '@page{size:A4;margin:14mm}*{box-sizing:border-box}body{margin:0;color:#303b47;font-family:Arial,sans-serif;background:#fff}.print-sheet{position:relative;min-height:265mm;padding:16mm 15mm 20mm;border:1px solid #ddd;margin:0 auto 12mm;break-after:page;page-break-after:always;overflow:hidden;background-color:#fffefa;background-image:repeating-linear-gradient(to bottom,transparent 0 30px,#e8edf2 31px,#fffefa 32px)}.print-sheet:last-child{break-after:auto;page-break-after:auto}.print-sheet.paper-dotted{background-image:radial-gradient(#d8dfe5 .8px,transparent 1px);background-size:18px 18px}.print-sheet.paper-grid{background-image:linear-gradient(#e1e7ec 1px,transparent 1px),linear-gradient(90deg,#e1e7ec 1px,transparent 1px);background-size:22px 22px}.print-sheet.paper-blank{background:#fff}.print-sheet.paper-narrow-lined{background-image:repeating-linear-gradient(to bottom,transparent 0 22px,#e8edf2 23px,#fffefa 24px)}.print-sheet.paper-cornell{background-image:repeating-linear-gradient(to bottom,transparent 0 30px,#e8edf2 31px,#fffefa 32px),linear-gradient(90deg,transparent 0 29%,#d9a7a0 29% 29.2%,transparent 29.2%);background-color:#fffefa}.print-sheet header{display:flex;justify-content:space-between;gap:18px;padding-bottom:14px;margin-bottom:16px;border-bottom:1px solid #d9d2c7}.print-sheet header small{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#8a7d6d}.print-sheet h1{margin:6px 0 0;font:600 25px Georgia,serif;color:#33475c}.print-sheet time{font-size:10px;color:#81786b;white-space:nowrap}.print-body{min-height:75mm;font-size:12px;line-height:1.9;white-space:normal;overflow-wrap:anywhere}.print-image-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.print-image{margin:10px 0;break-inside:avoid}.print-image img{display:block;max-width:100%;max-height:95mm;object-fit:contain;border:1px solid #ddd;padding:4px;background:#fff}.print-image figcaption{font-size:8px;color:#81786b;margin-top:3px}.print-object-canvas{position:relative;width:100%;aspect-ratio:1.48;min-height:110mm;margin:10mm 0 0;overflow:hidden;border:1px solid #ddd;background-color:#fffefa;background-image:repeating-linear-gradient(to bottom,transparent 0 30px,#e8edf2 31px,#fffefa 32px)}.print-object-image{position:absolute;display:block;height:auto;max-width:none;object-fit:contain;border:1px solid #c8c8c8;background:#fff;padding:2px}.print-composition-drawing{position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:auto}.print-drawing{display:block;width:100%;height:auto;max-height:110mm;margin-top:12mm;touch-action:auto}.print-sheet footer{position:absolute;bottom:8mm;left:15mm;right:15mm;border-top:1px solid #ddd;padding-top:6px;color:#999;font-size:8px;text-align:center}@media print{body{background:#fff}.print-sheet{margin:0;border:0;min-height:265mm}.print-sheet:last-child{break-after:auto}}' +
    '</style></head><body>' + pageHtml + '<script>window.addEventListener("load",function(){setTimeout(function(){window.focus();window.print();},350);});<\/script></body></html>';
  printWindow.document.open();
  printWindow.document.write(documentHtml);
  printWindow.document.close();
}

function DrawingPad({ strokes = [], onChange, paper = 'lined', onPaperChange, images = [], onImagesChange, coloringPage = null, onColoringPageChange }) {
  const [tool, setTool] = useState('pen');
  const [inkColor, setInkColor] = useState('#26364a');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [activeStroke, setActiveStroke] = useState(null);
  const [redoStack, setRedoStack] = useState([]);
  const activeStrokeRef = useRef(null);
  const generatedId = useId().replace(/:/g, '');
  const storedStrokes = Array.isArray(strokes) ? strokes : [];
  const storedImages = Array.isArray(images) ? images : [];
  const [selectedImageId, setSelectedImageId] = useState(null);
  const [processingImages, setProcessingImages] = useState(false);
  const [liveImageLayout, setLiveImageLayout] = useState(null);
  const [showColoringGallery, setShowColoringGallery] = useState(false);
  const [coloringCategory, setColoringCategory] = useState('Todos');
  const imageGestureRef = useRef(null);
  const selectedImage = storedImages.find((image) => image.id === selectedImageId);
  const maskPrefix = 'drawing-mask-' + generatedId;


  const addImageFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length || !onImagesChange) return;
    const available = Math.max(0, 6 - storedImages.length);
    if (!available) {
      alert('Esta página já possui o limite de 6 imagens.');
      return;
    }
    if (files.length > available) alert('É possível adicionar até 6 imagens por página. Vou incluir as primeiras disponíveis.');
    setProcessingImages(true);
    try {
      const prepared = await Promise.all(files.slice(0, available).map(compressNotebookImage));
      const topZ = storedImages.reduce((maximum, image) => Math.max(maximum, Number(image.zIndex) || 0), 9);
      const placed = prepared.map((image, index) => {
        const slot = storedImages.length + index;
        return {
          ...image,
          x: 5 + (slot % 3) * 31,
          y: 6 + Math.floor(slot / 3) * 43,
          width: 28,
          rotation: 0,
          zIndex: topZ + index + 1
        };
      });
      onImagesChange([...storedImages, ...placed]);
      setSelectedImageId(placed[0]?.id || null);
    } catch (error) {
      alert(error.message || 'Não foi possível adicionar as imagens.');
    } finally {
      setProcessingImages(false);
    }
  };

  const beginImageGesture = (event, image, mode) => {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const paperElement = event.currentTarget.closest('.drawing-paper');
    const bounds = paperElement?.getBoundingClientRect();
    if (!bounds?.width || !bounds?.height) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const layout = { x: Number(image.x) || 0, y: Number(image.y) || 0, width: Number(image.width) || 28 };
    imageGestureRef.current = {
      pointerId: event.pointerId,
      imageId: image.id,
      mode,
      startX: event.clientX,
      startY: event.clientY,
      pageWidth: bounds.width,
      pageHeight: bounds.height,
      layout
    };
    setSelectedImageId(image.id);
  };

  const moveImageGesture = (event) => {
    const gesture = imageGestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    event.preventDefault();
    const deltaX = ((event.clientX - gesture.startX) / gesture.pageWidth) * 100;
    const deltaY = ((event.clientY - gesture.startY) / gesture.pageHeight) * 100;
    const layout = gesture.mode === 'resize'
      ? { ...gesture.layout, width: Math.max(12, Math.min(82, gesture.layout.width + deltaX)) }
      : {
          ...gesture.layout,
          x: Math.max(0, Math.min(100 - gesture.layout.width, gesture.layout.x + deltaX)),
          y: Math.max(0, Math.min(96, gesture.layout.y + deltaY))
        };
    imageGestureRef.current = { ...gesture, liveLayout: layout };
    setLiveImageLayout({ imageId: gesture.imageId, ...layout });
  };

  const finishImageGesture = (event) => {
    const gesture = imageGestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const finalLayout = gesture.liveLayout || gesture.layout;
    imageGestureRef.current = null;
    setLiveImageLayout(null);
    onImagesChange?.(storedImages.map((image) => image.id === gesture.imageId ? { ...image, ...finalLayout } : image));
  };

  const updateSelectedImage = (changes) => {
    if (!selectedImage || !onImagesChange) return;
    onImagesChange(storedImages.map((image) => image.id === selectedImage.id ? { ...image, ...changes } : image));
  };

  const rotateSelectedImage = (degrees) => {
    if (!selectedImage) return;
    updateSelectedImage({ rotation: ((Number(selectedImage.rotation) || 0) + degrees + 360) % 360 });
  };

  const changeSelectedImageLayer = (direction) => {
    if (!selectedImage) return;
    const zValues = storedImages.map((image) => Number(image.zIndex) || 0);
    const nextZ = direction === 'front' ? Math.max(9, ...zValues) + 1 : Math.min(10, ...zValues) - 1;
    updateSelectedImage({ zIndex: nextZ });
  };

  const removeSelectedImage = () => {
    if (!selectedImage || !onImagesChange) return;
    onImagesChange(storedImages.filter((image) => image.id !== selectedImage.id));
    setSelectedImageId(null);
  };

  const pointFromEvent = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return [
      Math.max(0, Math.min(1000, ((event.clientX - bounds.left) / bounds.width) * 1000)),
      Math.max(0, Math.min(700, ((event.clientY - bounds.top) / bounds.height) * 700))
    ];
  };

  const beginStroke = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    const point = pointFromEvent(event);
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const nextStroke = {
      id: makeId(),
      points: [point],
      color: tool === 'eraser' ? '#ffffff' : inkColor,
      width: tool === 'eraser' ? 28 : tool === 'highlighter' ? Math.max(13, strokeWidth * 4) : tool === 'pencil' ? Math.max(1, strokeWidth * 0.72) : strokeWidth,
      tool
    };
    activeStrokeRef.current = nextStroke;
    setActiveStroke(nextStroke);
  };

  const continueStroke = (event) => {
    if (!activeStrokeRef.current) return;
    event.preventDefault();
    const point = pointFromEvent(event);
    const current = activeStrokeRef.current;
    const previous = current.points[current.points.length - 1];
    const distance = Math.hypot(point[0] - previous[0], point[1] - previous[1]);
    if (distance < 1.5) return;
    const nextStroke = { ...current, points: [...current.points, point] };
    activeStrokeRef.current = nextStroke;
    setActiveStroke(nextStroke);
  };

  const finishStroke = () => {
    const completed = activeStrokeRef.current;
    if (!completed) return;
    activeStrokeRef.current = null;
    setActiveStroke(null);
    onChange([...storedStrokes, completed]);
    setRedoStack([]);
  };

  const undo = () => {
    if (!storedStrokes.length) return;
    setRedoStack((items) => [...items, storedStrokes[storedStrokes.length - 1]]);
    onChange(storedStrokes.slice(0, -1));
  };
  const redo = () => {
    if (!redoStack.length) return;
    onChange([...storedStrokes, redoStack[redoStack.length - 1]]);
    setRedoStack((items) => items.slice(0, -1));
  };
  const clear = () => {
    if (!storedStrokes.length) return;
    if (window.confirm('Apagar todos os traços desta página?')) {
      onChange([]);
      setRedoStack([]);
    }
  };

  const renderLine = (stroke, key, mask) => (
    <polyline
      key={key}
      points={(stroke.points || []).map((point) => point[0] + ',' + point[1]).join(' ')}
      fill="none"
      stroke={stroke.color || '#26364a'}
      strokeWidth={stroke.width || 3}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeOpacity={stroke.tool === 'highlighter' ? 0.28 : stroke.tool === 'pencil' ? 0.58 : 0.95}
      vectorEffect="non-scaling-stroke"
      mask={mask || undefined}
    />
  );

  return (
    <div className="drawing-pad-wrap">
      <div className="drawing-toolbar" aria-label="Ferramentas de desenho">
        <div className="drawing-tool-group">
          <button type="button" className={tool === 'pen' ? 'selected' : ''} onClick={() => setTool('pen')}>Caneta</button>
          <button type="button" className={tool === 'pencil' ? 'selected' : ''} onClick={() => setTool('pencil')}>Lápis</button>
          <button type="button" className={tool === 'highlighter' ? 'selected' : ''} onClick={() => setTool('highlighter')}>Marca-texto</button>
          <button type="button" className={tool === 'eraser' ? 'selected' : ''} onClick={() => setTool('eraser')}>Borracha</button>
        </div>
        <label className="drawing-color-control" title="Cor da caneta">
          <span>Cor</span><input aria-label="Cor da caneta" type="color" value={inkColor} onChange={(event) => setInkColor(event.target.value)} disabled={tool === 'eraser'} />
        </label>
        <label className="drawing-width-control">
          <span>Traço</span><input aria-label="Espessura do traço" type="range" min="1" max="7" value={strokeWidth} onChange={(event) => setStrokeWidth(Number(event.target.value))} disabled={tool === 'eraser'} />
        </label>
        <label className="drawing-paper-control">
          <span>Papel</span>
          <select aria-label="Tipo de papel" value={paper} onChange={(event) => onPaperChange(event.target.value)}>
            <option value="lined">Pautado</option>
            <option value="narrow-lined">Linhas estreitas</option>
            <option value="cornell">Cornell (estudos)</option>
            <option value="dotted">Pontilhado</option>
            <option value="grid">Quadriculado</option>
            <option value="blank">Em branco</option>
          </select>
        </label>
        {onColoringPageChange && (
          <button type="button" className={showColoringGallery ? 'selected' : ''} onClick={() => setShowColoringGallery((open) => !open)}>
            ✎ Desenhos para colorir
          </button>
        )}
        {onImagesChange && (
          <>
            <label className="drawing-image-add">
              <input type="file" accept="image/*" multiple disabled={processingImages || storedImages.length >= 6} onChange={addImageFiles} />
              {processingImages ? 'Preparando…' : '＋ Adicionar imagem'}
            </label>
            {selectedImage && (
              <div className="drawing-object-tools" aria-label="Ajustes da imagem selecionada">
                <button type="button" onClick={() => rotateSelectedImage(-15)} aria-label="Girar imagem para a esquerda">↶ 15°</button>
                <button type="button" onClick={() => rotateSelectedImage(15)} aria-label="Girar imagem para a direita">↷ 15°</button>
                <button type="button" onClick={() => changeSelectedImageLayer('back')}>Enviar para trás</button>
                <button type="button" onClick={() => changeSelectedImageLayer('front')}>Trazer para frente</button>
                <button type="button" onClick={removeSelectedImage}>Remover imagem</button>
              </div>
            )}
          </>
        )}
        <div className="drawing-history">
          <button type="button" onClick={undo} disabled={!storedStrokes.length} aria-label="Desfazer último traço">↶</button>
          <button type="button" onClick={redo} disabled={!redoStack.length} aria-label="Refazer último traço">↷</button>
          <button type="button" onClick={clear} disabled={!storedStrokes.length} aria-label="Apagar todos os traços">Limpar</button>
        </div>
      </div>
      {showColoringGallery && onColoringPageChange && (
        <section className="coloring-gallery" aria-label="Biblioteca de desenhos para colorir">
          <div className="coloring-gallery-heading">
            <div><strong>Escolha um desenho</strong><small>Toque em uma ilustração para colocar na página e colorir com o dedo ou a caneta.</small></div>
            <button type="button" className="coloring-gallery-close" onClick={() => setShowColoringGallery(false)} aria-label="Fechar galeria">×</button>
          </div>
          <div className="coloring-category-list" aria-label="Categorias de desenhos">
            {COLORING_CATEGORIES.map((category) => (
              <button type="button" key={category} className={coloringCategory === category ? 'active' : ''} aria-pressed={coloringCategory === category} onClick={() => setColoringCategory(category)}>{category}</button>
            ))}
          </div>
          <div className="coloring-page-grid">
            {COLORING_PAGES.filter((page) => coloringCategory === 'Todos' || page.category === coloringCategory).map((page) => (
              <button type="button" className="coloring-page-option" key={page.id} onClick={() => {
                onColoringPageChange({ id: page.id, name: page.name, src: page.src });
                setShowColoringGallery(false);
              }}>
                <img src={page.src} alt="" loading="lazy" />
                <span>{page.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      {coloringPage && (
        <div className="drawing-coloring-current">
          <span>Desenho: <strong>{coloringPage.name || 'Página para colorir'}</strong></span>
          <button type="button" onClick={() => setShowColoringGallery(true)}>Trocar</button>
          <button type="button" onClick={() => onColoringPageChange?.(null)}>Remover</button>
        </div>
      )}
      <div className={'drawing-paper ' + 'paper-' + paper} onPointerMove={moveImageGesture} onPointerUp={finishImageGesture} onPointerCancel={finishImageGesture}>
        {coloringPage?.src && <img className="drawing-coloring-background" src={coloringPage.src} alt={'Desenho para colorir: ' + (coloringPage.name || 'ilustração')} draggable="false" />}
        <svg
          className="drawing-surface"
          viewBox="0 0 1000 700"
          preserveAspectRatio="none"
          role="img"
          aria-label="Área para escrever e desenhar com o dedo ou uma caneta digital"
          onPointerDown={beginStroke}
          onPointerMove={continueStroke}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        >
          <defs>
            {storedStrokes.map((stroke, index) => {
              if (stroke.tool === 'eraser') return null;
              const laterErasers = storedStrokes.slice(index + 1).filter((item) => item.tool === 'eraser');
              if (!laterErasers.length) return null;
              return (
                <mask id={maskPrefix + '-' + index} key={maskPrefix + '-' + index}>
                  <rect width="1000" height="700" fill="white" />
                  {laterErasers.map((eraser) => (
                    <polyline
                      key={eraser.id}
                      points={(eraser.points || []).map((point) => point[0] + ',' + point[1]).join(' ')}
                      fill="none"
                      stroke="black"
                      strokeWidth={eraser.width || 28}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                </mask>
              );
            })}
          </defs>
          {storedStrokes.map((stroke, index) => stroke.tool === 'eraser'
            ? null
            : renderLine(stroke, stroke.id || index, storedStrokes.slice(index + 1).some((item) => item.tool === 'eraser') ? 'url(#' + maskPrefix + '-' + index + ')' : null)
          )}
          {activeStroke && (
            <polyline
              points={activeStroke.points.map((point) => point[0] + ',' + point[1]).join(' ')}
              fill="none"
              stroke={activeStroke.tool === 'eraser' ? '#8290a0' : activeStroke.color}
              strokeWidth={activeStroke.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity={activeStroke.tool === 'eraser' ? 0.3 : activeStroke.tool === 'highlighter' ? 0.28 : activeStroke.tool === 'pencil' ? 0.58 : 0.95}
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
        {onImagesChange && storedImages.map((image) => {
          const layout = liveImageLayout?.imageId === image.id ? liveImageLayout : image;
          const isSelected = selectedImageId === image.id;
          return (
            <div
              key={image.id}
              className={'notebook-image-object ' + (isSelected ? 'selected' : '')}
              style={{
                left: (Number(layout.x) || 0) + '%',
                top: (Number(layout.y) || 0) + '%',
                width: (Number(layout.width) || 28) + '%',
                zIndex: Number(image.zIndex) || 10,
                transform: 'rotate(' + (Number(image.rotation) || 0) + 'deg)'
              }}
              onPointerDown={(event) => beginImageGesture(event, image, 'move')}
              role="group"
              aria-label={'Imagem ' + (image.name || 'sem nome') + '. Arraste para mover.'}
            >
              <img src={image.dataUrl} alt={image.name || 'Imagem adicionada à página'} draggable="false" />
              {isSelected && (
                <>
                  <button
                    type="button"
                    className="notebook-image-delete"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={removeSelectedImage}
                    aria-label="Remover imagem selecionada"
                  >×</button>
                  <button
                    type="button"
                    className="notebook-image-resize"
                    onPointerDown={(event) => beginImageGesture(event, image, 'resize')}
                    aria-label="Redimensionar imagem"
                  >↘</button>
                </>
              )}
            </div>
          );
        })}
        {!storedStrokes.length && !activeStroke && !storedImages.length && !coloringPage && (
          <span className="drawing-hint">{onImagesChange ? 'Desenhe, escreva à mão ou adicione imagens para criar uma colagem.' : 'Toque e arraste para escrever ou desenhar'}</span>
        )}
      </div>
      <p className="drawing-save-hint">{coloringPage ? 'Escolha uma cor e pinte o desenho com o dedo ou a caneta. Seus traços são salvos automaticamente neste aparelho.' : onImagesChange ? 'Sua página é salva automaticamente. Arraste as imagens para mover, use a alça no canto para redimensionar e os botões para girar ou organizar as camadas.' : 'Os traços são salvos automaticamente neste aparelho.'}</p>
    </div>
  );
}

function FinanceCategoryIcon({ value }) {
  const shared = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false, className: 'finance-category-icon' };
  if (['Alimentação'].includes(value)) return <svg {...shared}><path d="M6 3v7M9 3v7M6 7h3M7.5 10v11M16 3c-2 3-2 7 0 9h2V3M17 12v9" /></svg>;
  if (['Compras','Vendas'].includes(value)) return <svg {...shared}><path d="M4 8h16l-1.4 12H5.4L4 8Z" /><path d="M8 9V6a4 4 0 0 1 8 0v3M9 13h6" /></svg>;
  if (['Transporte'].includes(value)) return <svg {...shared}><path d="m4 13 1.7-5h12.6l1.7 5v5H4v-5Z" /><path d="M6 13h12M7 18v2M17 18v2M7 8l1-3h8l1 3" /><circle cx="7.5" cy="15.5" r="1" /><circle cx="16.5" cy="15.5" r="1" /></svg>;
  if (['Moradia'].includes(value)) return <svg {...shared}><path d="m3 11 9-7 9 7M5.5 10v10h13V10M10 20v-6h4v6" /></svg>;
  if (['Saúde'].includes(value)) return <svg {...shared}><path d="M12 20s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.7A4.5 4.5 0 0 1 20 9c0 6.2-8 11-8 11Z" /><path d="M12 8v6M9 11h6" /></svg>;
  if (['Estudos','Benefício'].includes(value)) return <svg {...shared}><path d="m3 8 9-4 9 4-9 4-9-4Z" /><path d="M7 10v5c3 2 7 2 10 0v-5M21 8v6" /><path d="M19 16h4" /></svg>;
  if (['Lazer','Extra','Prêmio'].includes(value)) return <svg {...shared}><path d="m12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z" /><path d="m19 2 .7 2.3L22 5l-2.3.7L19 8l-.7-2.3L16 5l2.3-.7L19 2Z" /></svg>;
  if (['Salário'].includes(value)) return <svg {...shared}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></svg>;
  if (['Presente'].includes(value)) return <svg {...shared}><path d="M3 10h18v11H3zM2 6h20v4H2zM12 6v15" /><path d="M12 6H7.5a2.5 2.5 0 1 1 2.5-2.5V6ZM12 6h4.5A2.5 2.5 0 1 0 14 3.5V6Z" /></svg>;
  if (['Reembolso'].includes(value)) return <svg {...shared}><path d="M4 9a8 8 0 0 1 13.7-3L20 8M20 4v4h-4M20 15a8 8 0 0 1-13.7 3L4 16m0 4v-4h4" /></svg>;
  return <svg {...shared}><path d="M12 4v16M4 12h16" /></svg>;
}

function App() {
  const [data, setData] = useState(readStoredData);
  const [clock, setClock] = useState(() => new Date());
  const [activeView, setActiveView] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileRadialOpen, setMobileRadialOpen] = useState(false);

  const [savedLabel, setSavedLabel] = useState('Salvo neste aparelho');
  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [agendaWeekStart, setAgendaWeekStart] = useState(() => getAgendaWeekStart(TODAY));
  const [agendaMode, setAgendaMode] = useState('week');
  const [agendaMonth, setAgendaMonth] = useState(TODAY.slice(0, 7));
  const [editingEventId, setEditingEventId] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const agendaDays = useMemo(() => {
    const weekdayFormatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
    return Array.from({ length: 7 }, (_, index) => {
      const iso = shiftIsoDate(agendaWeekStart, index);
      const date = new Date(iso + 'T12:00:00');
      return { iso, weekday: weekdayFormatter.format(date).replace('.', ''), day: date.getDate() };
    });
  }, [agendaWeekStart]);
  const agendaWeekLabel = useMemo(() => {
    const end = shiftIsoDate(agendaWeekStart, 6);
    const startDate = new Date(agendaWeekStart + 'T12:00:00');
    const endDate = new Date(end + 'T12:00:00');
    const sameMonth = startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear();
    const startLabel = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: sameMonth ? undefined : 'short' }).format(startDate);
    const endLabel = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(endDate);
    return startLabel + ' – ' + endLabel;
  }, [agendaWeekStart]);
  const agendaMonthInfo = useMemo(() => getHabitCalendarMonth(agendaMonth), [agendaMonth]);
  const agendaMonthCells = useMemo(() => [
    ...Array.from({ length: agendaMonthInfo.firstWeekday }, () => null),
    ...Array.from({ length: agendaMonthInfo.daysInMonth }, (_, index) => getHabitCalendarDate(agendaMonth, index + 1))
  ], [agendaMonth, agendaMonthInfo]);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [taskPriority, setTaskPriority] = useState('normal');
  const [taskCategory, setTaskCategory] = useState('Pessoal');
  const [taskCustomCategory, setTaskCustomCategory] = useState('');
  const [habitFrequency, setHabitFrequency] = useState('Diário');
  const [habitTime, setHabitTime] = useState('');
  const [weeklyHabitDays, setWeeklyHabitDays] = useState([]);
  const [customHabitDate, setCustomHabitDate] = useState(TODAY);
  const [customCalendarMonth, setCustomCalendarMonth] = useState(TODAY.slice(0, 7));
  const [customHabitTime, setCustomHabitTime] = useState('');
  const [customHabitOccurrences, setCustomHabitOccurrences] = useState([]);
  const [editingHabitScheduleId, setEditingHabitScheduleId] = useState(null);
  const [editingHabitBaseTime, setEditingHabitBaseTime] = useState('');
  const [editingHabitDate, setEditingHabitDate] = useState('');
  const [editingHabitTime, setEditingHabitTime] = useState('');
  const [financeKind, setFinanceKind] = useState('expense');
  const [financeCategory, setFinanceCategory] = useState('');
  const [financeCustomCategory, setFinanceCustomCategory] = useState('');
  const [financeMonth, setFinanceMonth] = useState(TODAY.slice(0, 7));
  const [budgetCategory, setBudgetCategory] = useState('Alimentação');
  const [budgetAmount, setBudgetAmount] = useState('');
  const [notificationPermission, setNotificationPermission] = useState(() => typeof window !== 'undefined' && 'Notification' in window ? window.Notification.permission : 'unsupported');
  const reminderInFlightRef = useRef(new Set());
  const [noteSearch, setNoteSearch] = useState('');
  const [diarySearch, setDiarySearch] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [notebookMode, setNotebookMode] = useState('diary');
  const [diaryDate, setDiaryDate] = useState(TODAY);
  const [selectedNotebookId, setSelectedNotebookId] = useState(null);
  const [selectedNotebookPageId, setSelectedNotebookPageId] = useState(null);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(
    typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches
  );
  const [parentPinRecord, setParentPinRecord] = useState(readParentPinRecord);
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [parentPinInput, setParentPinInput] = useState('');
  const [parentPinConfirm, setParentPinConfirm] = useState('');
  const [parentPinMessage, setParentPinMessage] = useState('');
  const [parentPinBusy, setParentPinBusy] = useState(false);
  const [parentPinChangeOpen, setParentPinChangeOpen] = useState(false);
  const [parentPinCurrent, setParentPinCurrent] = useState('');
  const [parentPinNext, setParentPinNext] = useState('');
  const [parentPinNextConfirm, setParentPinNextConfirm] = useState('');
  const [parentPinChangeMessage, setParentPinChangeMessage] = useState('');
  const [parentPinChangeBusy, setParentPinChangeBusy] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (activeView !== 'parents') {
      setParentUnlocked(false);
      setParentPinInput('');
      setParentPinConfirm('');
      setParentPinMessage('');
      setParentPinChangeOpen(false);
      setParentPinCurrent('');
      setParentPinNext('');
      setParentPinNextConfirm('');
      setParentPinChangeMessage('');
    }
  }, [activeView]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSavedLabel('Salvo neste aparelho');
    } catch (error) {
      console.error('Falha ao salvar os dados locais:', error);
      setSavedLabel('Não foi possível salvar');
    }
  }, [data]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return undefined;
    const checkReminders = () => {
      if (window.Notification.permission !== 'granted') return;
      const now = Date.now();
      const dueEvents = data.events.filter((item) => {
        const reminderMinutes = Number(item.reminderMinutes);
        if (item.reminderMinutes == null || !Number.isFinite(reminderMinutes) || reminderMinutes < 0 || item.remindedAt || !item.date) return false;
        const time = item.time || '09:00';
        const eventAt = new Date(item.date + 'T' + time + ':00').getTime();
        const reminderAt = eventAt - reminderMinutes * 60_000;
        return Number.isFinite(eventAt) && eventAt > now && reminderAt <= now;
      });
      dueEvents.forEach((item) => {
        if (reminderInFlightRef.current.has(item.id)) return;
        reminderInFlightRef.current.add(item.id);
        const body = (item.time ? 'Às ' + item.time : 'Ao longo do dia') + (item.location ? ' · ' + item.location : '');
        const options = { body, tag: 'projeto-zero-event-' + item.id };
        const show = async () => {
          try {
            if ('serviceWorker' in navigator) {
              const registration = await navigator.serviceWorker.ready;
              if (registration?.showNotification) {
                await registration.showNotification('Compromisso: ' + item.title, options);
              } else {
                new window.Notification('Compromisso: ' + item.title, options);
              }
            } else {
              new window.Notification('Compromisso: ' + item.title, options);
            }
            setData((current) => ({
              ...current,
              events: current.events.map((event) => event.id === item.id ? { ...event, remindedAt: new Date().toISOString() } : event)
            }));
          } catch (error) {
            console.warn('Não foi possível exibir o lembrete local:', error);
          } finally {
            reminderInFlightRef.current.delete(item.id);
          }
        };
        void show();
      });
    };
    checkReminders();
    const timer = window.setInterval(checkReminders, 20_000);
    return () => window.clearInterval(timer);
  }, [data.events]);

  useEffect(() => {
    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const updateList = (key, updater) => {
    setData((current) => ({
      ...current,
      [key]: typeof updater === 'function' ? updater(current[key]) : updater
    }));
  };

  const activeTasks = data.tasks.filter((task) => !task.done);
  const todayEvents = data.events.filter((event) => event.date === TODAY);
  const completedHabits = data.habits.filter((habit) => (habit.completedDates || []).includes(TODAY));
  const createdPagesCount = data.diaryEntries.length + data.notebooks.reduce((total, notebook) => total + (Array.isArray(notebook.pages) ? notebook.pages.length : 0), 0);
  const balance = data.transactions.reduce((total, item) => {
    return total + (item.kind === 'income' ? Number(item.amount) : -Number(item.amount));
  }, 0);
  const monthPrefix = TODAY.slice(0, 7);
  const monthlyIncome = data.transactions
    .filter((item) => item.kind === 'income' && item.date?.startsWith(monthPrefix))
    .reduce((sum, item) => sum + Number(item.amount), 0);
  const monthlyExpenses = data.transactions
    .filter((item) => item.kind === 'expense' && item.date?.startsWith(monthPrefix))
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const currentNav = NAV_ITEMS.find((item) => item.id === activeView)
    || (activeView === 'parents'
      ? { id: 'parents', label: 'Área dos responsáveis', icon: '⚙' }
      : activeView === 'finance'
        ? { id: 'finance', label: 'Financeiro', icon: '▤' }
        : NAV_ITEMS[0]);
  const editingEvent = data.events.find((item) => item.id === editingEventId) || null;
  const financeMonthTransactions = data.transactions.filter((item) => item.date?.startsWith(financeMonth));
  const financeMonthlyIncome = financeMonthTransactions
    .filter((item) => item.kind === 'income')
    .reduce((sum, item) => sum + Number(item.amount), 0);
  const financeMonthlyExpenses = financeMonthTransactions
    .filter((item) => item.kind === 'expense')
    .reduce((sum, item) => sum + Number(item.amount), 0);
  const financeMonthBudgets = (data.budgets || []).filter((item) => item.month === financeMonth);
  const filteredNotes = useMemo(() => {
    const query = noteSearch.trim().toLocaleLowerCase('pt-BR');
    if (!query) return data.notes;
    return data.notes.filter((note) =>
      (note.title + ' ' + note.body).toLocaleLowerCase('pt-BR').includes(query)
    );
  }, [data.notes, noteSearch]);

  const updateDiaryEntry = (date, changes) => {
    updateList('diaryEntries', (items) => {
      const existing = items.find((entry) => entry.date === date);
      if (existing) return items.map((entry) => entry.date === date
        ? { ...entry, ...changes, updatedAt: new Date().toISOString() }
        : entry
      );
      return [{
        id: makeId(),
        date,
        title: 'Meu dia',
        body: '',
        strokes: [],
        images: [],
        paper: 'lined',
        coloringPage: null,
        imageLayout: 'objects',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...changes
      }, ...items];
    });
  };

  const createNotebook = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('notebookTitle') || '').trim();
    if (!title) return;
    const page = {
      id: makeId(),
      title: 'Primeira página',
      body: '',
      strokes: [],
      images: [],
      imageLayout: 'objects',
      paper: 'lined',
      coloringPage: null,
      createdAt: new Date().toISOString()
    };
    const notebook = {
      id: makeId(),
      title,
      createdAt: new Date().toISOString(),
      pages: [page]
    };
    updateList('notebooks', (items) => [notebook, ...items]);
    setSelectedNotebookId(notebook.id);
    setSelectedNotebookPageId(page.id);
    event.currentTarget.reset();
  };

  const addNotebookPage = (notebookId) => {
    const page = {
      id: makeId(),
      title: 'Nova página',
      body: '',
      strokes: [],
      images: [],
      imageLayout: 'objects',
      paper: 'lined',
      coloringPage: null,
      createdAt: new Date().toISOString()
    };
    updateList('notebooks', (items) => items.map((notebook) => notebook.id === notebookId
      ? { ...notebook, pages: [...(notebook.pages || []), page] }
      : notebook
    ));
    setSelectedNotebookPageId(page.id);
  };

  const updateNotebookPage = (notebookId, pageId, changes) => {
    updateList('notebooks', (items) => items.map((notebook) => notebook.id === notebookId
      ? {
          ...notebook,
          pages: (notebook.pages || []).map((page) => page.id === pageId ? { ...page, ...changes, updatedAt: new Date().toISOString() } : page)
        }
      : notebook
    ));
  };

  const updateNotebook = (notebookId, changes) => {
    updateList('notebooks', (items) => items.map((notebook) => notebook.id === notebookId ? { ...notebook, ...changes, updatedAt: new Date().toISOString() } : notebook));
  };

  const deleteNotebook = (notebookId) => {
    const notebook = data.notebooks.find((item) => item.id === notebookId);
    if (!notebook || !window.confirm('Excluir o caderno “' + notebook.title + '” e todas as páginas dele?')) return;
    const remaining = data.notebooks.filter((item) => item.id !== notebookId);
    updateList('notebooks', remaining);
    if (selectedNotebookId === notebookId) {
      setSelectedNotebookId(remaining[0]?.id || null);
      setSelectedNotebookPageId(remaining[0]?.pages?.[0]?.id || null);
    }
  };

  const deleteNotebookPage = (notebookId, pageId) => {
    const notebook = data.notebooks.find((item) => item.id === notebookId);
    if (!notebook || (notebook.pages || []).length <= 1) {
      alert('Cada caderno precisa manter pelo menos uma página. Para remover a última, exclua o caderno.');
      return;
    }
    if (!window.confirm('Excluir esta página e todo o conteúdo dela?')) return;
    const pages = (notebook.pages || []).filter((page) => page.id !== pageId);
    updateList('notebooks', (items) => items.map((item) => item.id === notebookId ? { ...item, pages } : item));
    if (selectedNotebookPageId === pageId) setSelectedNotebookPageId(pages[0]?.id || null);
  };


  const duplicateNotebookPage = (notebookId, pageId) => {
    const notebook = data.notebooks.find((item) => item.id === notebookId);
    const source = notebook?.pages?.find((item) => item.id === pageId);
    if (!notebook || !source) return;
    const copy = {
      ...source,
      id: makeId(),
      title: (source.title || 'Página') + ' (cópia)',
      strokes: JSON.parse(JSON.stringify(source.strokes || [])),
      images: (source.images || []).map((image) => ({ ...image, id: makeId() })),
      imageLayout: 'objects',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    updateList('notebooks', (items) => items.map((item) => {
      if (item.id !== notebookId) return item;
      const pages = [...(item.pages || [])];
      const index = pages.findIndex((page) => page.id === pageId);
      pages.splice(index + 1, 0, copy);
      return { ...item, pages };
    }));
    setSelectedNotebookPageId(copy.id);
  };

  const moveNotebookPage = (notebookId, pageId, offset) => {
    updateList('notebooks', (items) => items.map((notebook) => {
      if (notebook.id !== notebookId) return notebook;
      const pages = [...(notebook.pages || [])];
      const index = pages.findIndex((page) => page.id === pageId);
      const target = index + offset;
      if (index < 0 || target < 0 || target >= pages.length) return notebook;
      [pages[index], pages[target]] = [pages[target], pages[index]];
      return { ...notebook, pages };
    }));
  };

  const exportDiaryPage = (date) => {
    const entry = data.diaryEntries.find((item) => item.date === date) || {
      date, title: 'Meu dia', body: '', strokes: [], images: [], imageLayout: 'objects', paper: 'lined'
    };
    exportNotebookPdf('Diário pessoal', [entry]);
  };

  const exportFreeNotebook = (notebookId) => {
    const notebook = data.notebooks.find((item) => item.id === notebookId);
    if (!notebook) return;
    exportNotebookPdf(notebook.title || 'Meu caderno', notebook.pages || []);
  };

  const openDiaryForDate = (date) => {
    setDiaryDate(date);
    setSelectedDate(date);
    setNotebookMode('diary');
    setActiveView('notes');
    setMobileMenuOpen(false);
    setMobileRadialOpen(false);
  };

  const addTask = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    if (!title) return;
    const category = taskCategory === 'Outra'
      ? String(form.get('categoryCustom') || '').trim() || 'Pessoal'
      : taskCategory;
    updateList('tasks', (items) => [{
      id: makeId(),
      title,
      dueDate: String(form.get('dueDate') || ''),
      priority: taskPriority,
      category,
      done: false,
      createdAt: new Date().toISOString()
    }, ...items]);
    event.currentTarget.reset();
    setTaskPriority('normal');
    setTaskCategory('Pessoal');
    setTaskCustomCategory('');
  };

  const addEvent = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    if (!title) return;
    const date = String(form.get('date') || selectedDate || TODAY);
    const rawReminder = Number(form.get('reminderMinutes'));
    const changes = {
      title,
      date,
      time: String(form.get('time') || ''),
      location: String(form.get('location') || '').trim(),
      reminderMinutes: Number.isFinite(rawReminder) && rawReminder >= 0 ? rawReminder : null,
      remindedAt: null
    };
    updateList('events', (items) => {
      const next = editingEventId
        ? items.map((item) => item.id === editingEventId ? { ...item, ...changes, updatedAt: new Date().toISOString() } : item)
        : [{ id: makeId(), ...changes, createdAt: new Date().toISOString() }, ...items];
      return next.sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
    });
    setEditingEventId(null);
    setSelectedDate(date);
    setAgendaMonth(date.slice(0, 7));
    setAgendaWeekStart(getAgendaWeekStart(date));
    event.currentTarget.reset();
  };

  const addHabit = (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const title = String(form.get('title') || '').trim();
    if (!title) return;
    if (habitFrequency === 'Semanal' && weeklyHabitDays.length === 0) {
      alert('Escolha pelo menos um dia da semana para o hábito semanal.');
      return;
    }
    if (habitFrequency === 'Personalizada' && customHabitOccurrences.length === 0) {
      alert('Escolha pelo menos uma data e um horário no calendário.');
      return;
    }
    updateList('habits', (items) => [{
      id: makeId(),
      title,
      frequency: habitFrequency,
      time: habitFrequency === 'Personalizada' ? '' : (habitTime || ''),
      days: habitFrequency === 'Semanal' ? [...weeklyHabitDays].sort((x, y) => x - y) : [],
      customOccurrences: habitFrequency === 'Personalizada'
        ? [...customHabitOccurrences].sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time))
        : [],
      completedDates: []
    }, ...items]);
    formElement.reset();
    setHabitFrequency('Diário');
    setHabitTime('');
    setWeeklyHabitDays([]);
    setCustomHabitDate(TODAY);
    setCustomHabitTime('');
    setCustomHabitOccurrences([]);
  };

  const addGoal = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    if (!title) return;
    updateList('goals', (items) => [{
      id: makeId(),
      title,
      targetDate: String(form.get('targetDate') || ''),
      progress: 0
    }, ...items]);
    event.currentTarget.reset();
  };

  const saveNote = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    const body = String(form.get('body') || '').trim();
    if (!title && !body) return;
    if (editingNoteId) {
      updateList('notes', (items) => items.map((note) => note.id === editingNoteId
        ? { ...note, title: title || 'Anotação sem título', body, updatedAt: new Date().toISOString() }
        : note
      ));
      setEditingNoteId(null);
    } else {
      updateList('notes', (items) => [{
        id: makeId(),
        title: title || 'Anotação sem título',
        body,
        createdAt: new Date().toISOString()
      }, ...items]);
    }
    event.currentTarget.reset();
  };

  const addTransaction = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const amount = Number(form.get('amount'));
    const category = financeCategory === 'Outra'
      ? String(form.get('categoryCustom') || '').trim() || 'Geral'
      : financeCategory || 'Geral';
    const description = String(form.get('description') || '').trim() || category;
    if (!Number.isFinite(amount) || amount <= 0) return;
    updateList('transactions', (items) => [{
      id: makeId(),
      description,
      amount: Math.round(amount * 100) / 100,
      kind: financeKind,
      category,
      date: String(form.get('date') || TODAY)
    }, ...items].sort((a, b) => b.date.localeCompare(a.date)));
    event.currentTarget.reset();
    setFinanceKind('expense');
    setFinanceCategory('');
    setFinanceCustomCategory('');
  };

  const saveTask = (event, task) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    if (!title) return;
    updateList('tasks', (items) => items.map((item) => item.id === task.id ? {
      ...item,
      title,
      dueDate: String(form.get('dueDate') || ''),
      priority: String(form.get('priority') || 'normal'),
      category: String(form.get('category') || 'Pessoal').trim() || 'Pessoal',
      updatedAt: new Date().toISOString()
    } : item));
    setEditingTaskId(null);
  };

  const saveBudget = (event) => {
    event.preventDefault();
    const amount = Number(budgetAmount);
    if (!budgetCategory || !Number.isFinite(amount) || amount <= 0) {
      alert('Informe uma categoria e um limite mensal válido.');
      return;
    }
    updateList('budgets', (items) => {
      const existing = items.find((item) => item.month === financeMonth && item.category === budgetCategory);
      if (existing) return items.map((item) => item.id === existing.id ? { ...item, amount: Math.round(amount * 100) / 100 } : item);
      return [{ id: makeId(), month: financeMonth, category: budgetCategory, amount: Math.round(amount * 100) / 100 }, ...items];
    });
    setBudgetAmount('');
  };

  const enableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationPermission('unsupported');
      return;
    }
    try {
      const permission = await window.Notification.requestPermission();
      setNotificationPermission(permission);
    } catch (error) {
      console.warn('Não foi possível solicitar permissão para lembretes:', error);
      setNotificationPermission('denied');
    }
  };

  const toggleTask = (id) => updateList('tasks', (items) =>
    items.map((task) => task.id === id ? { ...task, done: !task.done } : task)
  );

  const toggleHabit = (id) => updateList('habits', (items) => items.map((habit) => {
    if (habit.id !== id) return habit;
    const dates = habit.completedDates || [];
    if (habit.frequency === 'Semanal') {
      const currentWeek = getWeekKey(TODAY);
      const completedThisWeek = dates.some((date) => getWeekKey(date) === currentWeek);
      return {
        ...habit,
        completedDates: completedThisWeek
          ? dates.filter((date) => getWeekKey(date) !== currentWeek)
          : [...dates, TODAY]
      };
    }
    const completedToday = dates.includes(TODAY);
    return {
      ...habit,
      completedDates: completedToday ? dates.filter((date) => date !== TODAY) : [...dates, TODAY]
    };
  }));

  const changeGoalProgress = (id, progress) => updateList('goals', (items) =>
    items.map((goal) => goal.id === id ? { ...goal, progress: Number(progress) } : goal)
  );

  const removeItem = (key, id) => {
    if (!window.confirm('Excluir este item?')) return;
    updateList(key, (items) => items.filter((item) => item.id !== id));
    if (key === 'notes' && editingNoteId === id) setEditingNoteId(null);
    if (key === 'events' && editingEventId === id) setEditingEventId(null);
    if (key === 'tasks' && editingTaskId === id) setEditingTaskId(null);
  };

  const exportData = () => {
    const payload = {
      product: 'Projeto Zero',
      formatVersion: 2,
      exportedAt: new Date().toISOString(),
      data
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'projeto-zero-backup-' + TODAY + '.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const importData = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const imported = parsed.data || parsed;
      const valid = imported && ['tasks', 'events', 'habits', 'goals', 'notes', 'diaryEntries', 'notebooks', 'transactions', 'budgets']
        .every((key) => Array.isArray(imported[key] || []));
      if (!valid) throw new Error('Formato de backup não reconhecido.');
      if (!window.confirm('Importar este backup e substituir os dados atuais deste aparelho?')) return;
      setData({ ...INITIAL_DATA, ...imported, theme: normalizeTheme(imported.theme), diaryEntries: normalizeDiaryCollection(imported.diaryEntries), notebooks: normalizeNotebookCollection(imported.notebooks) });
      setActiveView('overview');
      alert('Backup importado.');
    } catch (error) {
      alert('Não foi possível importar: ' + error.message);
    } finally {
      event.target.value = '';
    }
  };

  const resetData = () => {
    const confirmed = window.confirm('Isso apagará todos os dados locais do Projeto Zero neste aparelho. Exporte um backup antes. Deseja continuar?');
    if (!confirmed) return;
    setData(INITIAL_DATA);
    setActiveView('overview');
    setEditingNoteId(null);
  };

  const handleParentPinSubmit = async (event) => {
    event.preventDefault();
    if (parentPinBusy) return;

    const pin = parentPinInput.trim();
    if (!/^\d{6,12}$/.test(pin)) {
      setParentPinMessage('Use um PIN numérico de 6 a 12 dígitos.');
      return;
    }
    if (!parentPinRecord && pin !== parentPinConfirm.trim()) {
      setParentPinMessage('Os dois códigos não são iguais. Confira e tente novamente.');
      return;
    }

    setParentPinBusy(true);
    setParentPinMessage('');
    try {
      if (parentPinRecord) {
        const valid = await verifyParentPin(pin, parentPinRecord);
        if (!valid) {
          setParentPinMessage('PIN incorreto. Confira o código e tente novamente.');
          return;
        }
      } else {
        const record = await createParentPinRecord(pin);
        localStorage.setItem(PARENT_PIN_STORAGE_KEY, JSON.stringify(record));
        setParentPinRecord(record);
      }
      setParentUnlocked(true);
      setParentPinInput('');
      setParentPinConfirm('');
      setParentPinMessage('');
    } catch (error) {
      setParentPinMessage(error?.message || 'Não foi possível configurar ou verificar o PIN.');
    } finally {
      setParentPinBusy(false);
    }
  };

  const handleParentPinChange = async (event) => {
    event.preventDefault();
    if (parentPinChangeBusy || !parentPinRecord) return;

    const currentPin = parentPinCurrent.trim();
    const nextPin = parentPinNext.trim();
    const confirmation = parentPinNextConfirm.trim();

    if (!/^\d{6,12}$/.test(currentPin) || !/^\d{6,12}$/.test(nextPin)) {
      setParentPinChangeMessage('Use códigos numéricos de 6 a 12 dígitos.');
      return;
    }
    if (nextPin !== confirmation) {
      setParentPinChangeMessage('O novo PIN e a confirmação não são iguais.');
      return;
    }
    if (currentPin === nextPin) {
      setParentPinChangeMessage('Escolha um PIN diferente do atual.');
      return;
    }

    setParentPinChangeBusy(true);
    setParentPinChangeMessage('');
    try {
      const valid = await verifyParentPin(currentPin, parentPinRecord);
      if (!valid) {
        setParentPinChangeMessage('O PIN atual está incorreto.');
        return;
      }
      const nextRecord = await createParentPinRecord(nextPin);
      localStorage.setItem(PARENT_PIN_STORAGE_KEY, JSON.stringify(nextRecord));
      setParentPinRecord(nextRecord);
      setParentPinCurrent('');
      setParentPinNext('');
      setParentPinNextConfirm('');
      setParentPinChangeMessage('PIN atualizado neste aparelho.');
      setParentPinChangeOpen(false);
    } catch (error) {
      setParentPinChangeMessage(error?.message || 'Não foi possível alterar o PIN.');
    } finally {
      setParentPinChangeBusy(false);
    }
  };

  const installApp = async () => {
    if (!installPrompt) {
      alert('No celular, abra o menu do navegador e escolha “Instalar aplicativo” ou “Adicionar à tela inicial”, caso essa opção esteja disponível.');
      return;
    }
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const renderOverview = () => (
    <>
      <div className="welcome-card kids-welcome-card">
        <div>
          <span className="eyebrow">SEU CANTINHO CRIATIVO</span>
          <h2>{greeting()}!</h2>
          <p>Vamos organizar suas ideias, cuidar das tarefas e criar algo legal hoje?</p>
          <span className="welcome-date">{new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(clock)}</span>
        </div>
        <div className="welcome-art" aria-hidden="true">
          {data.theme === 'football-club' ? (
            <div className="football-hero-illustration">
              <span className="football-hero-label">FOOTBALL CLUB</span>
              <svg viewBox="0 0 190 132" role="presentation">
                <path className="football-hero-stands" d="M12 56V39Q95 -8 178 39V56M20 48Q95 4 170 48M28 57Q95 20 162 57" />
                <path className="football-hero-lights" d="M25 27L17 18M31 23L29 11M165 27L173 18M159 23L161 11" />
                <g className="football-hero-scoreboard"><rect x="70" y="22" width="50" height="24" rx="4" /><path d="M82 29V39M108 29V39M94 28V40" /><circle cx="94" cy="34" r="1.5" /></g>
                <path className="football-hero-pitch" d="M25 112L42 67H148L165 112Z" />
                <path className="football-hero-pitch-lines" d="M95 67V112M70 112A25 25 0 0 1 120 112M42 67H148" />
                <g className="football-hero-ball"><circle cx="126" cy="78" r="20" /><path d="M126 66L137 73L133 86H119L115 73Z" /><path d="M126 66V58M137 73L146 69M133 86L141 96M119 86L111 96M115 73L106 69" /></g>
                <path className="football-hero-corner" d="M31 60V48M159 60V48M31 48L43 52M159 48L147 52" />
              </svg>
              <span className="football-hero-caption">JOGO · PAIXÃO · CONQUISTA</span>
            </div>
          ) : (
            <>
              <span className="art-circle art-circle-one"></span>
              <span className="art-circle art-circle-two"></span>
              <ThemeMotif className="welcome-theme-motif" />
            </>
          )}
        </div>
      </div>
      <div className="stats-grid kids-stats-grid">
        <div className="stat-card"><span className="stat-label">Tarefas por fazer</span><strong>{activeTasks.length}</strong><span className="stat-foot">um passo de cada vez</span></div>
        <div className="stat-card"><span className="stat-label">Coisas marcadas hoje</span><strong>{todayEvents.length}</strong><span className="stat-foot">na sua agenda</span></div>
        <div className="stat-card"><span className="stat-label">Rotinas feitas</span><strong>{completedHabits.length}<small> / {data.habits.length}</small></strong><span className="stat-foot">no seu ritmo</span></div>
        <div className="stat-card"><span className="stat-label">Páginas criadas</span><strong>{createdPagesCount}</strong><span className="stat-foot">no diário e caderno</span></div>
      </div>
      <div className="dashboard-grid kids-dashboard-grid">
        <Panel title="Próximas tarefas" description="Veja o que você escolheu fazer." action={<button className="text-button" onClick={() => setActiveView('tasks')}>Ver tarefas</button>}>
          {activeTasks.length === 0 ? <EmptyState title="Tudo começa com uma ideia" message="Adicione uma tarefa pequena para organizar seu dia." /> : (
            <div className="item-list">{activeTasks.slice(0, 4).map((task) => (
              <div className="task-row" key={task.id}><button className="check-button" aria-label="Marcar tarefa como concluída" onClick={() => toggleTask(task.id)}></button><div className="item-copy"><strong>{task.title}</strong><span>{task.dueDate ? 'Para ' + formatDate(task.dueDate) : 'Sem data marcada'}</span></div></div>
            ))}</div>
          )}
        </Panel>
        <Panel title="O que vem por aí?" description="Seus compromissos de hoje." action={<button className="text-button" onClick={() => setActiveView('agenda')}>Abrir agenda</button>}>
          {todayEvents.length === 0 ? <EmptyState title="Nenhum compromisso por enquanto" message="Quando tiver uma atividade marcada, ela vai aparecer aqui." /> : (
            <div className="item-list">{todayEvents.slice(0, 4).map((item) => (
              <div className="event-row" key={item.id}><div className="event-time">{item.time || 'Hoje'}</div><div className="item-copy"><strong>{item.title}</strong><span>{formatDate(item.date, { day: 'numeric', month: 'long' })}</span></div></div>
            ))}</div>
          )}
        </Panel>
      </div>
      <section className="kids-quick-actions" aria-label="Atalhos">
        <button type="button" className="kids-quick-action" onClick={() => setActiveView('tasks')}><span className="kids-quick-icon">✓</span><strong>Organizar tarefas</strong><small>Escolha seu próximo passo</small></button>
        <button type="button" className="kids-quick-action" onClick={() => { setNotebookMode('free'); setActiveView('notes'); }}><span className="kids-quick-icon">✎</span><strong>Desenhar e criar</strong><small>Abra o caderno livre e os desenhos</small></button>
        <button type="button" className="kids-quick-action" onClick={() => setActiveView('themes')}><span className="kids-quick-icon">✿</span><strong>Escolher um tema</strong><small>Deixe seu espaço com a sua cara</small></button>
      </section>
    </>
  );

  const changeAgendaDate = (value) => {
    if (!value) return;
    setSelectedDate(value);
    setAgendaMonth(value.slice(0, 7));
    const nextWeekStart = getAgendaWeekStart(value);
    if (nextWeekStart !== agendaWeekStart) setAgendaWeekStart(nextWeekStart);
  };

  const moveAgendaWeek = (offset) => {
    const nextWeekStart = shiftIsoDate(agendaWeekStart, offset * 7);
    const nextSelectedDate = shiftIsoDate(selectedDate, offset * 7);
    setAgendaWeekStart(nextWeekStart);
    setSelectedDate(nextSelectedDate);
    setAgendaMonth(nextSelectedDate.slice(0, 7));
  };

  const moveAgendaMonth = (offset) => {
    const nextMonth = moveHabitCalendarMonth(agendaMonth, offset);
    const nextDate = nextMonth + '-01';
    setAgendaMonth(nextMonth);
    setSelectedDate(nextDate);
    setAgendaWeekStart(getAgendaWeekStart(nextDate));
  };

  const renderAgenda = () => {
    const dayEvents = data.events.filter((item) => item.date === selectedDate)
      .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    return (
      <>
        <div className="agenda-view-switch" role="group" aria-label="Visualização da agenda">
          <button type="button" className={agendaMode === 'week' ? 'selected' : ''} aria-pressed={agendaMode === 'week'} onClick={() => setAgendaMode('week')}>Semana</button>
          <button type="button" className={agendaMode === 'month' ? 'selected' : ''} aria-pressed={agendaMode === 'month'} onClick={() => setAgendaMode('month')}>Mês</button>
        </div>
        <div className="agenda-week-toolbar">
          <button type="button" onClick={() => agendaMode === 'month' ? moveAgendaMonth(-1) : moveAgendaWeek(-1)} aria-label={agendaMode === 'month' ? 'Mês anterior' : 'Semana anterior'}>‹</button>
          <strong>{agendaMode === 'month' ? agendaMonthInfo.label : agendaWeekLabel}</strong>
          <button type="button" onClick={() => agendaMode === 'month' ? moveAgendaMonth(1) : moveAgendaWeek(1)} aria-label={agendaMode === 'month' ? 'Próximo mês' : 'Próxima semana'}>›</button>
          <button type="button" className="agenda-today-button" onClick={() => changeAgendaDate(TODAY)}>Hoje</button>
        </div>
        {agendaMode === 'week' ? (
          <div className="agenda-date-rail" aria-label="Escolher dia da agenda">
            {agendaDays.map((day) => {
              const hasDiary = data.diaryEntries.some((entry) => entry.date === day.iso);
              const eventCount = data.events.filter((event) => event.date === day.iso).length;
              return (
                <button type="button" key={day.iso} className={(selectedDate === day.iso ? 'selected' : '') + (hasDiary ? ' has-diary' : '') + (eventCount ? ' has-events' : '')} aria-pressed={selectedDate === day.iso} aria-label={day.weekday + ' ' + day.day + (eventCount ? ', ' + eventCount + ' compromissos' : '') + (hasDiary ? ', com registro no diário' : '')} onClick={() => changeAgendaDate(day.iso)}>
                  <small>{day.weekday}</small><strong>{day.day}</strong>{eventCount > 0 && <span className="agenda-event-count">{eventCount}</span>}{hasDiary && <span className="agenda-diary-dot" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="agenda-month-calendar" aria-label="Calendário mensal">
            <div className="agenda-month-weekdays">{HABIT_CALENDAR_WEEKDAYS.map((day) => <span key={day.value}>{day.short}</span>)}</div>
            <div className="agenda-month-days">
              {agendaMonthCells.map((date, index) => {
                if (!date) return <span className="agenda-month-empty" key={'empty-' + index} />;
                const eventCount = data.events.filter((event) => event.date === date).length;
                const hasDiary = data.diaryEntries.some((entry) => entry.date === date);
                const today = date === TODAY;
                return (
                  <button
                    type="button"
                    key={date}
                    className={'agenda-month-day' + (selectedDate === date ? ' selected' : '') + (today ? ' is-today' : '') + (eventCount ? ' has-events' : '') + (hasDiary ? ' has-diary' : '')}
                    aria-pressed={selectedDate === date}
                    aria-label={formatDate(date, { day: 'numeric', month: 'long', year: 'numeric' }) + (eventCount ? ', ' + eventCount + ' compromissos' : '') + (hasDiary ? ', com diário' : '')}
                    onClick={() => changeAgendaDate(date)}
                  >
                    <span>{Number(date.slice(-2))}</span>
                    {eventCount > 0 && <i>{eventCount}</i>}
                    {hasDiary && <b aria-hidden="true">•</b>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <div className="agenda-diary-bridge">
          <div><strong>{data.diaryEntries.some((entry) => entry.date === selectedDate) ? 'Você já tem um registro neste dia' : 'Guarde uma lembrança deste dia'}</strong><span>{formatDate(selectedDate, { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
          <button type="button" onClick={() => openDiaryForDate(selectedDate)}>{data.diaryEntries.some((entry) => entry.date === selectedDate) ? 'Abrir diário' : 'Escrever no diário'} <span aria-hidden="true">↗</span></button>
        </div>
        <Panel title={editingEvent ? 'Editar compromisso' : 'Novo compromisso'} description={editingEvent ? 'Atualize os dados deste compromisso.' : 'Guarde um horário importante.'} className="mobile-create-panel mobile-agenda-compose">
          <form key={editingEvent?.id || 'new-event'} className="entry-form" onSubmit={addEvent}>
            <Field label="O que você tem marcado?"><input name="title" defaultValue={editingEvent?.title || ''} maxLength="100" placeholder="Ex.: Aula de música, treino, passeio..." required /></Field>
            <div className="agenda-date-time-fields">
              <Field label="Data"><input name="date" type="date" value={selectedDate} onChange={(event) => changeAgendaDate(event.target.value)} required /></Field>
              <Field label="Horário"><input name="time" type="time" defaultValue={editingEvent?.time || ''} /></Field>
            </div>
            <input type="hidden" name="location" value={editingEvent?.location || ''} />
            <Field label="Lembrete (opcional)">
              <select name="reminderMinutes" defaultValue={editingEvent && editingEvent.reminderMinutes != null ? String(editingEvent.reminderMinutes) : '-1'}>
                <option value="-1">Sem lembrete</option>
                <option value="0">No horário</option>
                <option value="15">15 minutos antes</option>
              </select>
            </Field>
            <div className="form-actions">
              <FormButton>{editingEvent ? 'Salvar alterações' : 'Salvar compromisso'}</FormButton>
              {editingEvent && <button type="button" className="button button-secondary" onClick={() => setEditingEventId(null)}>Cancelar</button>}
            </div>
            {notificationPermission !== 'granted' && <small className="agenda-reminder-note">Os lembretes precisam ser ativados por um responsável na Área dos responsáveis. Eles funcionam neste aparelho.</small>}
          </form>
        </Panel>
        <Panel title="Seus compromissos" description="Toque em um dia para ver o que está marcado." className="mobile-agenda-list"
          action={<Field label="Data selecionada"><input type="date" value={selectedDate} onChange={(event) => changeAgendaDate(event.target.value)} /></Field>}>
          {dayEvents.length === 0 ? <EmptyState title="Nenhum compromisso nesta data" message="Use o formulário acima para adicionar um." /> : (
            <div className="item-list">
              {dayEvents.map((item) => (
                <div className="event-row event-row-large" key={item.id}>
                  <div className="event-time">{item.time || 'Dia todo'}</div>
                  <div className="item-copy"><strong>{item.title}</strong><span>{formatDate(item.date, { day: 'numeric', month: 'long', year: 'numeric' })}{item.reminderMinutes != null && item.reminderMinutes >= 0 ? ' · Com lembrete' : ''}</span></div>
                  <button className="icon-button" onClick={() => { setSelectedDate(item.date); setAgendaMonth(item.date.slice(0, 7)); setAgendaWeekStart(getAgendaWeekStart(item.date)); setEditingEventId(item.id); }} aria-label="Editar compromisso">✎</button>
                  <button className="icon-button" onClick={() => removeItem('events', item.id)} aria-label="Excluir compromisso">×</button>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </>
    );
  };

  const renderTasks = () => (
    <>
      <Panel title="O que você quer fazer?" description="Escolha uma coisa de cada vez. Você pode adicionar uma data se quiser." className="mobile-create-panel mobile-task-compose">
        <form className="entry-form kids-simple-form" onSubmit={addTask}>
          <Field label="Minha tarefa"><input name="title" maxLength="100" placeholder="Ex.: Ler um capítulo ou arrumar a mochila..." required /></Field>
          <Field label="Quando? (opcional)"><input name="dueDate" type="date" /></Field>
          <FormButton>＋ Adicionar tarefa</FormButton>
        </form>
      </Panel>
      <Panel title="Minhas tarefas" description={activeTasks.length + ' para fazer · ' + (data.tasks.length - activeTasks.length) + ' concluídas'} className="mobile-task-list">
        {data.tasks.length === 0 ? <EmptyState title="Sua lista está vazia" message="Adicione uma tarefa pequena para começar." /> : (
          <div className="item-list">
            {data.tasks.map((task) => (
              <div className={'task-row ' + (task.done ? 'is-done' : '')} key={task.id}>
                {editingTaskId === task.id ? (
                  <form className="task-edit-form kids-simple-form" onSubmit={(event) => saveTask(event, task)}>
                    <Field label="Minha tarefa"><input name="title" defaultValue={task.title} maxLength="100" required /></Field>
                    <Field label="Quando? (opcional)"><input name="dueDate" type="date" defaultValue={task.dueDate || ''} /></Field>
                    <input type="hidden" name="priority" value={task.priority || 'normal'} />
                    <input type="hidden" name="category" value={task.category || 'Pessoal'} />
                    <div className="form-actions"><FormButton>Salvar</FormButton><button type="button" className="button button-secondary" onClick={() => setEditingTaskId(null)}>Cancelar</button></div>
                  </form>
                ) : (
                  <>
                    <button className={'check-button ' + (task.done ? 'checked' : '')} aria-label={task.done ? 'Desmarcar tarefa' : 'Marcar tarefa como concluída'} onClick={() => toggleTask(task.id)}>{task.done ? '✓' : ''}</button>
                    <div className="item-copy"><strong>{task.title}</strong><span>{task.dueDate ? 'Para ' + formatDate(task.dueDate) : 'Sem data marcada'}</span></div>
                    <button className="icon-button" aria-label="Editar tarefa" onClick={() => setEditingTaskId(task.id)}>✎</button>
                    <button className="icon-button" aria-label="Excluir tarefa" onClick={() => removeItem('tasks', task.id)}>×</button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </Panel>
    </>
  );

  const saveHabitBaseTime = (habit) => {
    if (!editingHabitBaseTime) {
      alert('Escolha o novo horário padrão.');
      return;
    }
    updateList('habits', (items) => items.map((item) =>
      item.id === habit.id ? { ...item, time: editingHabitBaseTime } : item
    ));
  };

  const saveHabitOccurrenceTime = (habit) => {
    if (!editingHabitDate || !editingHabitTime) {
      alert('Escolha a data e o horário.');
      return;
    }
    if (editingHabitDate < TODAY) {
      alert('Escolha uma data de hoje em diante.');
      return;
    }
    if (habit.frequency === 'Semanal') {
      const weekday = new Date(editingHabitDate + 'T12:00:00').getDay();
      if (Array.isArray(habit.days) && habit.days.length > 0 && !habit.days.includes(weekday)) {
        alert('Essa data não corresponde a um dia semanal selecionado para este hábito.');
        return;
      }
    }
    updateList('habits', (items) => items.map((item) => {
      if (item.id !== habit.id) return item;
      if (item.frequency === 'Personalizada') {
        const occurrences = getCustomHabitOccurrences(item);
        return {
          ...item,
          customOccurrences: [
            ...occurrences.filter((occurrence) => occurrence.date !== editingHabitDate),
            { date: editingHabitDate, time: editingHabitTime }
          ].sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time))
        };
      }
      return {
        ...item,
        timeOverrides: [
          ...(item.timeOverrides || []).filter((override) => override.date !== editingHabitDate),
          { date: editingHabitDate, time: editingHabitTime }
        ].sort((x, y) => x.date.localeCompare(y.date))
      };
    }));
    setEditingHabitDate('');
    setEditingHabitTime('');
  };

  const removeHabitScheduledTime = (habit, date) => {
    updateList('habits', (items) => items.map((item) => {
      if (item.id !== habit.id) return item;
      if (item.frequency === 'Personalizada') {
        return {
          ...item,
          customOccurrences: getCustomHabitOccurrences(item).filter((occurrence) => occurrence.date !== date)
        };
      }
      return {
        ...item,
        timeOverrides: (item.timeOverrides || []).filter((override) => override.date !== date)
      };
    }));
  };

  const renderHabits = () => (
    <>
      <Panel title="Escolha uma rotina" description="Pode ser algo simples: ler, alongar, cuidar de uma planta ou praticar um instrumento." className="mobile-create-panel mobile-habit-compose">
        <form className="entry-form habit-form kids-simple-form" onSubmit={addHabit}>
          <Field label="O que você quer praticar?"><input name="title" maxLength="100" placeholder="Ex.: Ler por alguns minutos..." required /></Field>
          <div className="habit-frequency-picker">
            <strong>Quando você quer repetir?</strong>
            <div className="habit-frequency-options">
              {[{ value: 'Diário', label: 'Todos os dias' }, { value: 'Semanal', label: 'Escolher dias' }].map((item) => (
                <button type="button" key={item.value} className={habitFrequency === item.value ? 'selected' : ''} aria-pressed={habitFrequency === item.value} onClick={() => setHabitFrequency(item.value)}>{item.label}</button>
              ))}
            </div>
            <input type="hidden" name="frequency" value={habitFrequency} />
          </div>
          {habitFrequency === 'Semanal' && (
            <div className="habit-custom-days">
              <strong>Quais dias?</strong>
              <div className="habit-day-options">
                {HABIT_WEEKDAYS.map((day) => (
                  <label className={'habit-day-option ' + (weeklyHabitDays.includes(day.value) ? 'selected' : '')} key={day.value}>
                    <input type="checkbox" checked={weeklyHabitDays.includes(day.value)} onChange={(event) => setWeeklyHabitDays((current) => event.target.checked ? [...current, day.value] : current.filter((value) => value !== day.value))} />
                    <span>{day.short}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          <FormButton>＋ Adicionar rotina</FormButton>
        </form>
      </Panel>
      <Panel title="Minhas rotinas" description="Marque quando fizer. Você pode ajustar sua lista sempre que quiser.">
        {data.habits.length === 0 ? <EmptyState title="Comece com uma rotina" message="Escolha uma pequena atividade que gostaria de repetir." /> : (
          <div className="habit-grid">
            {data.habits.map((habit) => {
              const done = isHabitDone(habit);
              const scheduledToday = isHabitScheduledToday(habit);
              return (
                <article className={'habit-card ' + (done ? 'habit-done' : '')} key={habit.id}>
                  <div className="habit-card-top"><span className="habit-symbol">{done ? '✓' : '◎'}</span><button className="icon-button" onClick={() => removeItem('habits', habit.id)} aria-label="Excluir rotina">×</button></div>
                  <strong>{habit.title}</strong>
                  <span>{getHabitFrequencyLabel(habit)}</span>
                  {!scheduledToday && <small className="habit-next-day">Próxima vez: {getNextHabitDay(habit)}</small>}
                  <button className={'button ' + (done ? 'button-secondary' : 'button-primary')} disabled={!scheduledToday} onClick={() => toggleHabit(habit.id)}>
                    {done ? (habit.frequency === 'Semanal' ? 'Concluída nesta semana' : 'Feita por hoje') : scheduledToday ? 'Marcar como feita' : 'Dia de pausa'}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </Panel>
    </>
  );

  const renderGoals = () => (
    <>
      <Panel title="Uma coisa que quero conquistar" description="Escolha algo que gostaria de aprender, criar ou realizar." className="mobile-create-panel mobile-goal-compose">
        <form className="entry-form" onSubmit={addGoal}>
          <Field label="O que você quer conquistar?"><input name="title" maxLength="100" placeholder="Ex.: Aprender uma música nova..." required /></Field>
          <Field label="Data desejada (opcional)"><input name="targetDate" type="date" /></Field>
          <FormButton>Guardar objetivo</FormButton>
        </form>
      </Panel>
      <Panel title="Minhas conquistas" description="Acompanhe o que já conseguiu fazer, sem pressa." className="mobile-goal-list">
        {data.goals.length === 0 ? <EmptyState title="Nenhuma meta por enquanto" message="Adicione uma meta e acompanhe seu progresso." /> : (
          <div className="goal-list">
            {data.goals.map((goal) => (
              <article className="goal-card" key={goal.id}>
                <div className="goal-heading"><div><strong>{goal.title}</strong><span>{goal.targetDate ? 'Até ' + formatDate(goal.targetDate) : 'Sem prazo definido'}</span></div><strong>{goal.progress}%</strong></div>
                <input className="progress-slider" type="range" min="0" max="100" value={goal.progress} onChange={(event) => changeGoalProgress(goal.id, event.target.value)} aria-label={'Progresso de ' + goal.title} />
                <div className="goal-footer"><span>Progresso</span><button className="text-button danger-text" onClick={() => removeItem('goals', goal.id)}>Excluir meta</button></div>
              </article>
            ))}
          </div>
        )}
      </Panel>
    </>
  );

  const renderNotes = () => {
    const diaryEntry = data.diaryEntries.find((entry) => entry.date === diaryDate);
    const selectedNotebook = data.notebooks.find((notebook) => notebook.id === selectedNotebookId) || data.notebooks[0];
    const selectedPage = selectedNotebook?.pages?.find((page) => page.id === selectedNotebookPageId) || selectedNotebook?.pages?.[0];
    const diaryHistory = [...data.diaryEntries].sort((a, b) => b.date.localeCompare(a.date));
    const filteredDiaryHistory = diaryHistory.filter((entry) => !diarySearch.trim() || (entry.date + ' ' + (entry.title || '') + ' ' + (entry.body || '')).toLocaleLowerCase('pt-BR').includes(diarySearch.trim().toLocaleLowerCase('pt-BR')));
    const editingLegacyNote = data.notes.find((note) => note.id === editingNoteId);
    const pageLabel = (value) => new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value + 'T12:00:00'));

    return (
      <>
        <div className="notebook-intro">
          <span className="notebook-intro-mark">✎</span>
          <div><strong>Um lugar para escrever, desenhar e imaginar</strong><p>Conte sobre seu dia, pinte desenhos, faça colagens e crie páginas do seu jeito. Tudo fica salvo neste aparelho.</p></div>
          <button type="button" className="notebook-intro-link" onClick={() => { setSelectedDate(diaryDate); setAgendaWeekStart(getAgendaWeekStart(diaryDate)); setActiveView('agenda'); }}>Ver agenda</button>
        </div>
        <div className="notebook-mode-switch" role="tablist" aria-label="Tipo de caderno">
          <button type="button" role="tab" aria-selected={notebookMode === 'diary'} className={notebookMode === 'diary' ? 'active' : ''} onClick={() => { setNotebookMode('diary'); setEditingNoteId(null); }}>Diário</button>
          <button type="button" role="tab" aria-selected={notebookMode === 'free'} className={notebookMode === 'free' ? 'active' : ''} onClick={() => { setNotebookMode('free'); setEditingNoteId(null); }}>Caderno livre</button>
        </div>

        {notebookMode === 'diary' ? (
          <>
            <Panel title="Meu diário" description="Uma página para cada dia. Escreva, desenhe, pinte e crie do seu jeito." className="journal-editor-panel"
              action={<div className="journal-date-actions"><input aria-label="Data do diário" type="date" value={diaryDate} onChange={(event) => { setDiaryDate(event.target.value); setSelectedDate(event.target.value); }} /><button type="button" className="button button-secondary" onClick={() => { setDiaryDate(TODAY); setSelectedDate(TODAY); }}>Hoje</button></div>}>
              <div className={"journal-page-sheet paper-" + (diaryEntry?.paper || "lined")}>
                <div className="journal-page-meta"><span>{pageLabel(diaryDate)}</span><span>DIÁRIO PESSOAL</span></div>
                <input className="notebook-page-title" value={diaryEntry?.title || ''} onChange={(event) => updateDiaryEntry(diaryDate, { title: event.target.value })} placeholder="Dê um título ao seu dia..." aria-label="Título do registro diário" />
                <textarea className="notebook-page-text" value={diaryEntry?.body || ''} onChange={(event) => updateDiaryEntry(diaryDate, { body: event.target.value })} placeholder="Como foi seu dia? Escreva seus pensamentos, acontecimentos, ideias ou qualquer coisa que queira guardar..." rows={7} aria-label="Texto do diário" />
              </div>
              <DrawingPad
                strokes={diaryEntry?.strokes || []}
                onChange={(strokes) => updateDiaryEntry(diaryDate, { strokes })}
                paper={diaryEntry?.paper || 'lined'}
                onPaperChange={(paper) => updateDiaryEntry(diaryDate, { paper })}
                images={diaryEntry?.images || []}
                onImagesChange={(images) => updateDiaryEntry(diaryDate, { images, imageLayout: 'objects' })}
                coloringPage={diaryEntry?.coloringPage || null}
                onColoringPageChange={(coloringPage) => updateDiaryEntry(diaryDate, { coloringPage, paper: coloringPage ? 'blank' : (diaryEntry?.paper || 'blank') })}
              />
            </Panel>
            <Panel title="Seus registros" description={diaryHistory.length ? diaryHistory.length + (diaryHistory.length === 1 ? ' dia registrado' : ' dias registrados') : 'Os dias que você preencher aparecerão aqui.'} className="journal-history-panel">
              {!diaryHistory.length ? <EmptyState title="Seu diário começa aqui" message="Escolha uma data e escreva seu primeiro registro." /> : (
                <>
                  <div className="search-field diary-history-search"><span>⌕</span><input value={diarySearch} onChange={(event) => setDiarySearch(event.target.value)} placeholder="Buscar por data, título ou palavra..." /></div>
                  {!filteredDiaryHistory.length ? <EmptyState title="Nenhum registro encontrado" message="Experimente outra palavra ou data." /> : (
                    <div className="journal-history-list">
                      {filteredDiaryHistory.map((entry) => (
                        <button type="button" key={entry.id} className={'journal-history-item ' + (entry.date === diaryDate ? 'selected' : '')} onClick={() => { setDiaryDate(entry.date); setSelectedDate(entry.date); setAgendaWeekStart(getAgendaWeekStart(entry.date)); }}>
                          <span className="journal-history-date">{formatDate(entry.date, { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                          <strong>{entry.title || 'Meu dia'}</strong>
                          <small>{entry.body?.trim() ? entry.body.trim().slice(0, 88) + (entry.body.trim().length > 88 ? '…' : '') : (entry.images?.length ? 'Página com ' + entry.images.length + (entry.images.length === 1 ? ' imagem em colagem' : ' imagens em colagem') : entry.strokes?.length ? 'Página com desenhos ou escrita à mão' : 'Registro sem texto')}</small>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </Panel>
          </>
        ) : (
          <>
            <Panel title="Seus cadernos" description={data.notebooks.length ? data.notebooks.length + (data.notebooks.length === 1 ? ' caderno criado' : ' cadernos criados') : 'Crie cadernos separados para seus estudos, ideias e anotações.'} className="notebook-library-panel">
              <form className="notebook-create-form" onSubmit={createNotebook}>
                <Field label="Nome do novo caderno"><input name="notebookTitle" placeholder="Ex.: Estudos, Ideias, Projetos..." maxLength={48} required /></Field>
                <FormButton>Criar caderno</FormButton>
              </form>
              {!data.notebooks.length ? <EmptyState title="Nenhum caderno criado" message="Crie seu primeiro caderno para começar a adicionar páginas." /> : (
                <div className="notebook-library-grid">
                  {data.notebooks.map((notebook) => (
                    <button type="button" key={notebook.id} className={'notebook-library-card ' + ((selectedNotebook?.id === notebook.id) ? 'selected' : '')} onClick={() => { setSelectedNotebookId(notebook.id); setSelectedNotebookPageId(notebook.pages?.[0]?.id || null); }}>
                      <span className="notebook-library-icon">▤</span>
                      <strong>{notebook.title}</strong>
                      <small>{(notebook.pages || []).length} {(notebook.pages || []).length === 1 ? 'página' : 'páginas'}</small>
                    </button>
                  ))}
                </div>
              )}
            </Panel>
            {selectedNotebook && selectedPage && (
              <Panel title={selectedNotebook.title} description="Escreva, desenhe e adicione páginas como em um caderno físico." className="free-notebook-editor-panel">
                <div className="notebook-management-row">
                  <Field label="Nome do caderno"><input value={selectedNotebook.title || ''} maxLength={48} onChange={(event) => updateNotebook(selectedNotebook.id, { title: event.target.value })} aria-label="Nome do caderno" /></Field>
                  <button type="button" className="button button-danger notebook-delete-button" onClick={() => deleteNotebook(selectedNotebook.id)}>Excluir caderno</button>
                </div>
                <div className="notebook-page-tabs" role="tablist" aria-label="Páginas do caderno">
                  {(selectedNotebook.pages || []).map((page, index) => (
                    <button type="button" role="tab" aria-selected={page.id === selectedPage.id} key={page.id} className={page.id === selectedPage.id ? 'active' : ''} onClick={() => setSelectedNotebookPageId(page.id)}>{(page.title || '').trim() || 'Página ' + (index + 1)}</button>
                  ))}
                </div>
                <div className="notebook-page-actions">
                  <span>Página {(selectedNotebook.pages || []).findIndex((page) => page.id === selectedPage.id) + 1} de {(selectedNotebook.pages || []).length}</span>
                  <div>
                    <button type="button" className="button button-secondary" onClick={() => moveNotebookPage(selectedNotebook.id, selectedPage.id, -1)} disabled={(selectedNotebook.pages || []).findIndex((page) => page.id === selectedPage.id) <= 0} aria-label="Mover página para a esquerda">←</button>
                    <button type="button" className="button button-secondary" onClick={() => moveNotebookPage(selectedNotebook.id, selectedPage.id, 1)} disabled={(selectedNotebook.pages || []).findIndex((page) => page.id === selectedPage.id) >= (selectedNotebook.pages || []).length - 1} aria-label="Mover página para a direita">→</button>
                    <button type="button" className="button button-secondary" onClick={() => duplicateNotebookPage(selectedNotebook.id, selectedPage.id)}>Duplicar</button>
                    <button type="button" className="button button-primary" onClick={() => addNotebookPage(selectedNotebook.id)}>＋ Nova página</button>
                    <button type="button" className="button button-danger" onClick={() => deleteNotebookPage(selectedNotebook.id, selectedPage.id)} disabled={(selectedNotebook.pages || []).length <= 1}>Excluir página</button>
                    
                  </div>
                </div>
                <div className={"journal-page-sheet free-notebook-sheet paper-" + (selectedPage.paper || "lined")}>
                  <div className="journal-page-meta"><span>{formatDate((selectedPage.createdAt || TODAY).slice(0, 10), { day: '2-digit', month: 'long', year: 'numeric' })}</span><span>PÁGINA {(selectedNotebook.pages || []).findIndex((page) => page.id === selectedPage.id) + 1}</span></div>
                  <input className="notebook-page-title" value={selectedPage.title || ''} onChange={(event) => updateNotebookPage(selectedNotebook.id, selectedPage.id, { title: event.target.value })} placeholder="Título da página..." aria-label="Título da página" />
                  <textarea className="notebook-page-text" value={selectedPage.body || ''} onChange={(event) => updateNotebookPage(selectedNotebook.id, selectedPage.id, { body: event.target.value })} placeholder="Escreva suas anotações, ideias, listas ou rascunhos..." rows={7} aria-label="Texto da página" />
                  <DrawingPad
                    strokes={selectedPage.strokes || []}
                    onChange={(strokes) => updateNotebookPage(selectedNotebook.id, selectedPage.id, { strokes })}
                    paper={selectedPage.paper || 'lined'}
                    onPaperChange={(paper) => updateNotebookPage(selectedNotebook.id, selectedPage.id, { paper })}
                    images={selectedPage.images || []}
                    onImagesChange={(images) => updateNotebookPage(selectedNotebook.id, selectedPage.id, { images, imageLayout: 'objects' })}
                    coloringPage={selectedPage.coloringPage || null}
                    onColoringPageChange={(coloringPage) => updateNotebookPage(selectedNotebook.id, selectedPage.id, { coloringPage, paper: coloringPage ? 'blank' : (selectedPage.paper || 'blank') })}
                  />
                </div>
              </Panel>
            )}
          </>
        )}

        {data.notes.length > 0 && (
          <Panel title="Anotações anteriores" description="Suas anotações criadas na versão anterior continuam disponíveis." className="legacy-notes-panel">
            <div className="search-field"><span>⌕</span><input value={noteSearch} onChange={(event) => setNoteSearch(event.target.value)} placeholder="Buscar anotações anteriores..." /></div>
            {filteredNotes.length > 0 ? (
              <div className="notes-grid">
                {filteredNotes.map((note) => (
                  <article className="note-card" key={note.id}>
                    <div className="note-card-heading"><span>{formatDate((note.updatedAt || note.createdAt || TODAY).slice(0, 10))}</span><div><button type="button" className="icon-button" onClick={() => setEditingNoteId(note.id)} aria-label="Editar anotação">✎</button><button type="button" className="icon-button" onClick={() => removeItem('notes', note.id)} aria-label="Excluir anotação">×</button></div></div>
                    <strong>{note.title}</strong><p>{note.body || 'Sem conteúdo.'}</p>
                  </article>
                ))}
              </div>
            ) : <EmptyState title="Nenhuma anotação encontrada" message="Tente outra busca." />}
            {editingLegacyNote && (
              <form key={editingLegacyNote.id} className="note-form legacy-note-editor" onSubmit={saveNote}>
                <Field label="Título"><input name="title" defaultValue={editingLegacyNote.title || ''} /></Field>
                <Field label="Texto"><textarea name="body" rows={4} defaultValue={editingLegacyNote.body || ''} /></Field>
                <div className="form-actions"><FormButton>Salvar anotação anterior</FormButton><button type="button" className="button button-secondary" onClick={() => setEditingNoteId(null)}>Cancelar</button></div>
              </form>
            )}
          </Panel>
        )}
      </>
    );
  };

  const FINANCE_CATEGORIES = financeKind === 'income'
    ? [
        { value: 'Salário', icon: '↗' },
        { value: 'Extra', icon: '✧' },
        { value: 'Vendas', icon: '◇' },
        { value: 'Presente', icon: '♡' },
        { value: 'Reembolso', icon: '↺' },
        { value: 'Benefício', icon: '✦' },
        { value: 'Prêmio', icon: '☆' },
        { value: 'Outra', icon: '+' }
      ]
    : [
        { value: 'Alimentação', icon: '⌁' },
        { value: 'Compras', icon: '◇' },
        { value: 'Transporte', icon: '↗' },
        { value: 'Moradia', icon: '⌂' },
        { value: 'Saúde', icon: '♡' },
        { value: 'Estudos', icon: '▤' },
        { value: 'Lazer', icon: '✧' },
        { value: 'Outra', icon: '+' }
      ];

  const renderFinance = () => (
    <>
      <div className="finance-balance-card">
        <span>Saldo registrado</span>
        <strong>{formatMoney(balance)}</strong>
        <p>Calculado com base nas entradas e saídas que você cadastrar aqui.</p>
        <div className="finance-balance-detail"><div><span>Entradas no mês selecionado</span><b className="positive">{formatMoney(financeMonthlyIncome)}</b></div><div><span>Saídas no mês selecionado</span><b className="negative">{formatMoney(financeMonthlyExpenses)}</b></div></div>
      </div>
      <Panel title="Planejamento mensal" description="Acompanhe o mês escolhido e defina limites por categoria.">
        <div className="finance-month-toolbar">
          <button type="button" onClick={() => setFinanceMonth((month) => moveHabitCalendarMonth(month, -1))} aria-label="Mês anterior">‹</button>
          <strong>{getHabitCalendarMonth(financeMonth).label}</strong>
          <button type="button" onClick={() => setFinanceMonth((month) => moveHabitCalendarMonth(month, 1))} aria-label="Próximo mês">›</button>
          <button type="button" className="finance-month-today" onClick={() => setFinanceMonth(TODAY.slice(0, 7))}>Mês atual</button>
        </div>
        <div className="finance-month-summary">
          <div><span>Entradas</span><strong className="positive">{formatMoney(financeMonthlyIncome)}</strong></div>
          <div><span>Saídas</span><strong className="negative">{formatMoney(financeMonthlyExpenses)}</strong></div>
          <div><span>Resultado</span><strong>{formatMoney(financeMonthlyIncome - financeMonthlyExpenses)}</strong></div>
        </div>
        <form className="budget-create-form" onSubmit={saveBudget}>
          <Field label="Categoria"><select value={budgetCategory} onChange={(event) => setBudgetCategory(event.target.value)}>
            {['Alimentação','Moradia','Transporte','Saúde','Estudos','Compras','Lazer','Assinaturas','Contas','Pets','Outros'].map((category) => <option key={category} value={category}>{category}</option>)}
          </select></Field>
          <Field label="Limite no mês (R$)"><input type="number" min="0.01" step="0.01" inputMode="decimal" value={budgetAmount} onChange={(event) => setBudgetAmount(event.target.value)} placeholder="Ex.: 500,00" required /></Field>
          <button className="button button-primary" type="submit">Salvar limite</button>
        </form>
        {financeMonthBudgets.length ? (
          <div className="budget-list">
            {financeMonthBudgets.map((budget) => {
              const used = financeMonthTransactions.filter((item) => item.kind === 'expense' && item.category === budget.category).reduce((sum, item) => sum + Number(item.amount), 0);
              const percentage = budget.amount > 0 ? Math.round((used / Number(budget.amount)) * 100) : 0;
              const exceeded = used > Number(budget.amount);
              return (
                <article className={'budget-card' + (exceeded ? ' is-over' : '')} key={budget.id}>
                  <div className="budget-card-heading"><strong>{budget.category}</strong><button type="button" className="icon-button" onClick={() => removeItem('budgets', budget.id)} aria-label={'Excluir limite de ' + budget.category}>×</button></div>
                  <div className="budget-progress"><span style={{ width: Math.min(percentage, 100) + '%' }} /></div>
                  <small>{formatMoney(used)} de {formatMoney(budget.amount)} · {percentage}% utilizado{exceeded ? ' · Limite ultrapassado' : ''}</small>
                </article>
              );
            })}
          </div>
        ) : <EmptyState title="Nenhum limite definido" message="Adicione limites para acompanhar os gastos de cada categoria." />}
      </Panel>
      <Panel title="Novo lançamento" description="Registre uma receita ou despesa em poucos passos." className="finance-entry-panel mobile-create-panel">
        <div className="finance-entry-engraving finance-entry-engraving-top" aria-hidden="true"><ThemeMotif /></div>
        <div className="finance-entry-engraving finance-entry-engraving-bottom" aria-hidden="true"><ThemeMotif /></div>
        <form className="finance-entry-form" onSubmit={addTransaction}>
          <div className="finance-entry-flourish" aria-hidden="true">
            <span></span><ThemeMotif /><span></span>
          </div>
          <div className="finance-kind-switch" role="group" aria-label="Tipo de lançamento">
            <button type="button" className={'finance-kind-choice income-choice ' + (financeKind === 'income' ? 'selected' : '')} aria-pressed={financeKind === 'income'} onClick={() => { setFinanceKind('income'); setFinanceCategory(''); setFinanceCustomCategory(''); }}>
              <span className="finance-kind-icon">↗</span>
              <span><strong>Receita</strong><small>Dinheiro que entra</small></span>
            </button>
            <button type="button" className={'finance-kind-choice expense-choice ' + (financeKind === 'expense' ? 'selected' : '')} aria-pressed={financeKind === 'expense'} onClick={() => { setFinanceKind('expense'); setFinanceCategory(''); setFinanceCustomCategory(''); }}>
              <span className="finance-kind-icon">↘</span>
              <span><strong>Despesa</strong><small>Dinheiro que sai</small></span>
            </button>
          </div>

          <section className="finance-category-section" aria-label="Categoria do lançamento">
            <div className="finance-section-heading">
              <strong>Categoria</strong>
              <small>Escolha a que melhor representa este lançamento.</small>
            </div>
            <div className="finance-category-grid">
              {FINANCE_CATEGORIES.map((category) => (
                <button
                  type="button"
                  key={category.value}
                  className={'finance-category-chip ' + (financeCategory === category.value ? 'selected' : '')}
                  aria-pressed={financeCategory === category.value}
                  onClick={() => {
                    setFinanceCategory(category.value);
                    if (category.value !== 'Outra') setFinanceCustomCategory('');
                  }}
                >
                  <span className="finance-category-medallion"><FinanceCategoryIcon value={category.value} /></span>
                  <small>{category.value}</small>
                </button>
              ))}
            </div>
            {financeCategory === 'Outra' && (
              <Field label="Nome da categoria">
                <input name="categoryCustom" value={financeCustomCategory} onChange={(event) => setFinanceCustomCategory(event.target.value)} placeholder="Digite a categoria" />
              </Field>
            )}
          </section>

          <div className="finance-main-fields">
            <Field label="Valor">
              <div className="finance-amount-wrap">
                <span aria-hidden="true">R$</span>
                <input name="amount" type="number" min="0.01" step="0.01" inputMode="decimal" placeholder="0,00" required />
              </div>
            </Field>
            <Field label="Data">
              <input name="date" type="date" defaultValue={TODAY} required />
            </Field>
          </div>

          <Field label="Descrição (opcional)">
            <input name="description" placeholder={financeKind === 'income' ? 'Ex.: Pagamento recebido...' : 'Ex.: Compra no mercado...'} />
          </Field>
          <button className="button button-primary finance-submit" type="submit">✓ <span>Adicionar lançamento</span></button>
        </form>
      </Panel>
      <Panel title="Movimentações" description={financeMonthTransactions.length + ' lançamentos em ' + getHabitCalendarMonth(financeMonth).label}>
        {financeMonthTransactions.length === 0 ? <EmptyState title="Nenhuma movimentação neste mês" message="Adicione uma receita ou despesa para começar." /> : (
          <div className="item-list">
            {financeMonthTransactions.map((item) => (
              <div className="transaction-row" key={item.id}>
                <span className={'transaction-symbol ' + (item.kind === 'income' ? 'income-symbol' : 'expense-symbol')}>{item.kind === 'income' ? '↓' : '↑'}</span>
                <div className="item-copy"><strong>{item.description}</strong><span>{item.category} · {formatDate(item.date)}</span></div>
                <strong className={item.kind === 'income' ? 'positive' : 'negative'}>{item.kind === 'income' ? '+' : '−'} {formatMoney(item.amount)}</strong>
                <button className="icon-button" onClick={() => removeItem('transactions', item.id)} aria-label="Excluir lançamento">×</button>
              </div>
            ))}
          </div>
        )}
      </Panel>
      <p className="disclaimer">Este é um controle manual de teste. Não há conexão bancária, importação automática, cartão, fatura ou conciliação nesta versão.</p>
    </>
  );

  const renderThemes = () => (
    <>
      <div className="kids-section-intro"><span className="kids-section-mark">✿</span><div><strong>Qual tema combina com você?</strong><p>Escolha um visual e mude quando bater vontade. Seus desenhos e tarefas continuam salvos.</p></div></div>
      <Panel title="Seus mundos" description="Explore os temas e escolha o que mais gosta.">
        <div className="theme-grid">
          {THEMES.map((theme) => (
            <button type="button" key={theme.id} className={'theme-card ' + (data.theme === theme.id ? 'selected' : '')} aria-pressed={data.theme === theme.id} onClick={() => setData((current) => ({ ...current, theme: theme.id }))}>
              <div className={'theme-preview theme-preview-' + theme.id} style={{ background: theme.swatches[0] }}><span style={{ background: theme.swatches[1] }}></span><span style={{ background: theme.swatches[2] }}></span><span style={{ background: theme.swatches[1] }}></span></div>
              <strong>{theme.name}</strong><small>{theme.note}</small>{data.theme === theme.id && <span className="theme-selected">Em uso</span>}
            </button>
          ))}
        </div>
      </Panel>
    </>
  );

  const renderParents = () => (
    <>
      {!parentUnlocked ? (
        <section className="parent-gate" aria-labelledby="parent-gate-title">
          <div className="parent-gate-card">
            <span className="parent-gate-mark" aria-hidden="true">⚙</span>
            <span className="eyebrow">ACESSO PARA ADULTOS</span>
            <h2 id="parent-gate-title">{parentPinRecord ? 'Área protegida' : 'Configure o PIN do responsável'}</h2>
            <p>{parentPinRecord ? 'Digite o código criado pelo responsável para abrir as ferramentas de backup, impressão e configurações.' : 'Antes de entregar o aparelho à criança, um responsável deve criar um PIN para proteger esta área.'}</p>
            <form className="parent-pin-form" onSubmit={handleParentPinSubmit}>
              <label className="parent-pin-field">
                <span>{parentPinRecord ? 'PIN do responsável' : 'Crie um PIN numérico'}</span>
                <input
                  type="password"
                  inputMode="numeric"
                  autoComplete="current-password"
                  pattern="[0-9]{6,12}"
                  minLength={6}
                  maxLength={12}
                  value={parentPinInput}
                  onChange={(event) => setParentPinInput(event.target.value.replace(/[^0-9]/g, '').slice(0, 12))}
                  placeholder="De 6 a 12 dígitos"
                  aria-label={parentPinRecord ? 'PIN do responsável' : 'Criar PIN numérico'}
                  required
                />
              </label>
              {!parentPinRecord && (
                <label className="parent-pin-field">
                  <span>Digite o PIN novamente</span>
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="new-password"
                    pattern="[0-9]{6,12}"
                    minLength={6}
                    maxLength={12}
                    value={parentPinConfirm}
                    onChange={(event) => setParentPinConfirm(event.target.value.replace(/[^0-9]/g, '').slice(0, 12))}
                    placeholder="Confirme o PIN"
                    aria-label="Confirmar PIN"
                    required
                  />
                </label>
              )}
              {parentPinMessage && <p className="parent-pin-message" role="status">{parentPinMessage}</p>}
              <button className="button button-primary" type="submit" disabled={parentPinBusy}>
                {parentPinBusy ? 'Verificando…' : parentPinRecord ? 'Entrar na área dos responsáveis' : 'Criar PIN e continuar'}
              </button>
            </form>
            <p className="parent-gate-disclaimer">Este PIN cria apenas uma barreira local contra acesso acidental. Ele não criptografa os registros e não impede alguém com conhecimento técnico ou acesso completo ao aparelho de contornar o bloqueio. O PIN é salvo como hash, não como texto puro.</p>
          </div>
        </section>
      ) : (
        <>
      <div className="parents-intro"><span className="parents-intro-mark">⚙</span><div><strong>Área dos responsáveis</strong><p>Ferramentas de organização, cópia de segurança, impressão e instalação do aplicativo.</p></div><button type="button" className="button button-secondary" onClick={() => { setParentUnlocked(false); setParentPinChangeOpen(false); setParentPinCurrent(''); setParentPinNext(''); setParentPinNextConfirm(''); setParentPinChangeMessage(''); }}>Bloquear área</button></div>
      <Panel title="Segurança da área" description="Troque o código de acesso quando necessário.">
        {!parentPinChangeOpen ? (
          <div className="install-row">
            <div><strong>PIN do responsável</strong><p>O código é protegido como hash e fica salvo apenas neste aparelho.</p></div>
            <button type="button" className="button button-secondary" onClick={() => { setParentPinChangeOpen(true); setParentPinChangeMessage(''); }}>Alterar PIN</button>
          </div>
        ) : (
          <form className="parent-pin-form" onSubmit={handleParentPinChange}>
            <label className="parent-pin-field"><span>PIN atual</span><input type="password" inputMode="numeric" autoComplete="current-password" pattern="[0-9]{6,12}" minLength={6} maxLength={12} value={parentPinCurrent} onChange={(event) => setParentPinCurrent(event.target.value.replace(/[^0-9]/g, '').slice(0, 12))} required /></label>
            <label className="parent-pin-field"><span>Novo PIN</span><input type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{6,12}" minLength={6} maxLength={12} value={parentPinNext} onChange={(event) => setParentPinNext(event.target.value.replace(/[^0-9]/g, '').slice(0, 12))} required /></label>
            <label className="parent-pin-field"><span>Confirme o novo PIN</span><input type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{6,12}" minLength={6} maxLength={12} value={parentPinNextConfirm} onChange={(event) => setParentPinNextConfirm(event.target.value.replace(/[^0-9]/g, '').slice(0, 12))} required /></label>
            {parentPinChangeMessage && <p className="parent-pin-message" role="status">{parentPinChangeMessage}</p>}
            <div className="form-actions"><button className="button button-primary" type="submit" disabled={parentPinChangeBusy}>{parentPinChangeBusy ? 'Atualizando…' : 'Salvar novo PIN'}</button><button type="button" className="button button-secondary" onClick={() => { setParentPinChangeOpen(false); setParentPinCurrent(''); setParentPinNext(''); setParentPinNextConfirm(''); setParentPinChangeMessage(''); }}>Cancelar</button></div>
          </form>
        )}
        {parentPinChangeMessage && !parentPinChangeOpen && <p className="parent-pin-message" role="status">{parentPinChangeMessage}</p>}
      </Panel>
      <Panel title="Imprimir ou guardar em PDF" description="A impressão fica separada da experiência da criança.">
        <div className="parent-pdf-tools">
          <div className="parent-pdf-row">
            <Field label="Data do diário"><input type="date" value={diaryDate} onChange={(event) => setDiaryDate(event.target.value)} /></Field>
            <button type="button" className="button button-secondary" onClick={() => exportDiaryPage(diaryDate)} disabled={!data.diaryEntries.some((entry) => entry.date === diaryDate)}>Exportar diário em PDF</button>
          </div>
          <div className="parent-notebook-pdfs"><strong>Cadernos livres</strong>
            {data.notebooks.length === 0 ? <p>Ainda não há cadernos para imprimir.</p> : data.notebooks.map((notebook) => <button type="button" key={notebook.id} className="button button-secondary" onClick={() => exportFreeNotebook(notebook.id)}>PDF · {notebook.title}</button>)}
          </div>
        </div>
      </Panel>
      <Panel title="Dados deste aparelho" description="Os registros ficam salvos neste navegador e aparelho.">
        <div className="data-tools">
          <div><strong>Fazer backup</strong><p>Baixe uma cópia dos dados para guardar ou transferir manualmente.</p></div>
          <button className="button button-secondary" onClick={exportData}>Exportar backup</button>
          <div><strong>Restaurar backup</strong><p>Substitui os dados atuais pelos dados de um arquivo JSON exportado anteriormente.</p></div>
          <label className="button button-secondary file-button">Escolher arquivo<input type="file" accept="application/json,.json" onChange={importData} /></label>
          <div className="data-danger"><strong>Apagar dados deste aparelho</strong><p>Remove os registros salvos localmente no Projeto Zero.</p></div>
          <button className="button button-danger" onClick={resetData}>Apagar dados</button>
        </div>
      </Panel>
      <Panel title="Lembretes" description="Ative os alertas deste aparelho somente com a ajuda de um responsável.">
        <div className="notification-settings">
          <div>
            <strong>{notificationPermission === 'granted' ? 'Lembretes permitidos' : notificationPermission === 'denied' ? 'Permissão bloqueada — altere nas configurações do navegador' : notificationPermission === 'unsupported' ? 'Não suportado neste navegador' : 'Permissão ainda não concedida'}</strong>
            <p>Os lembretes são locais. Não há envio remoto e eles podem não aparecer quando o aplicativo ou navegador estiver fechado.</p>
          </div>
          <button type="button" className="button button-secondary" onClick={enableNotifications} disabled={notificationPermission === 'granted' || notificationPermission === 'unsupported' || notificationPermission === 'denied'}>{notificationPermission === 'granted' ? 'Ativado' : notificationPermission === 'denied' ? 'Permissão bloqueada' : 'Ativar lembretes'}</button>
        </div>
      </Panel>
      <Panel title="Instalação" description="Adicione o Projeto Zero à tela inicial do aparelho.">
        <div className="install-row"><div><strong>{isInstalled ? 'Aplicativo instalado' : 'Instalar no aparelho'}</strong><p>{isInstalled ? 'O Projeto Zero está em modo de aplicativo.' : 'A instalação depende do navegador e da hospedagem em HTTPS.'}</p></div><button className="button button-primary" onClick={installApp} disabled={isInstalled}>{isInstalled ? 'Instalado' : 'Instalar'}</button></div>
      </Panel>
      <div className="privacy-note"><strong>Privacidade e uso</strong><p>As tarefas, a agenda, o diário, os cadernos e as imagens adicionadas são guardados no armazenamento local deste navegador, sem conta ou sincronização com uma conta do Projeto Zero. Quem tiver acesso ao mesmo perfil do navegador ou ao aparelho poderá ver esses registros. O site é hospedado pela Vercel e carrega fontes e imagens de servidores externos, incluindo Google Fonts e servidores de imagens da Disney; esses pedidos podem transmitir dados técnicos de conexão, como endereço IP e informações do navegador. O conteúdo escrito pela criança e as imagens pessoais adicionadas não são enviados a esses servidores pelo funcionamento normal do planner. A criança não precisa informar nome completo, endereço ou escola. Antes de comercializar, publique uma política de privacidade completa e valide os fornecedores, os avisos aos responsáveis e as regras aplicáveis à faixa etária.</p></div>

        </>
      )}
    </>
  );

  const renderView = () => {
    switch (activeView) {
      case 'agenda': return renderAgenda();
      case 'tasks': return renderTasks();
      case 'habits': return renderHabits();
      case 'goals': return renderGoals();
      case 'notes': return renderNotes();
      case 'themes': return renderThemes();
      case 'parents': return renderParents();
      case 'finance': return renderFinance();
      default: return renderOverview();
    }
  };

  const themeScenery = useMemo(() => (
    <svg className="theme-scenery-art" viewBox="0 0 390 844" preserveAspectRatio="none" focusable="false">
            <defs>
              <clipPath id="princess-character-clip"><rect x="14" y="455" width="362" height="156" rx="15"/></clipPath>
              <clipPath id="astro-buzz-clip"><rect x="16" y="332" width="358" height="120" rx="15"/></clipPath>
              <clipPath id="astro-sox-clip"><rect x="239" y="651" width="136" height="76" rx="13"/></clipPath>
              <symbol id="scene-leaf" viewBox="-35 -50 70 90">
                <path d="M0 0C-19-10-31-28-30-47C-10-42 1-24 0 0Z"/>
                <path d="M0 0C18-12 31-29 30-47C10-42-1-24 0 0Z"/>
                <path d="M0 0C-15 9-25 23-22 39C-7 34 1 18 0 0Z"/>
                <path d="M0 0C15 9 25 23 22 39C7 34-1 18 0 0Z"/>
                <path d="M0-2L-23-39M0-2L23-39M0 0L-16 31M0 0L16 31" className="leaf-vein"/>
              </symbol>
              <symbol id="scene-bow" viewBox="-64 -35 128 100">
                <path d="M0 0C-17-24-54-32-58-9C-62 10-31 21-2 5C-17 22-24 40-31 57C-13 48-2 29 0 4C2 29 13 48 31 57C24 40 17 22 2 5C31 21 62 10 58-9C54-32 17-24 0 0Z"/>
                <path d="M-4 0C-17-6-20 11-9 17L0 12L9 17C20 11 17-6 4 0Z"/>
                <path d="M-44-15C-29-13-18-6-8 2M44-15C29-13 18-6 8 2M-27 44L-14 22M27 44L14 22" className="bow-detail"/>
              </symbol>
              <symbol id="scene-heart" viewBox="-28 -28 56 56">
                <path d="M0 22C-8 14-27 3-24-10C-21-24-4-24 0-11C4-24 21-24 24-10C27 3 8 14 0 22Z"/>
              </symbol>
              <symbol id="scene-rose" viewBox="-58 -45 116 95">
                <path d="M0-24C13-27 25-17 23-5C32 8 20 25 5 23C-6 33-24 21-22 7C-34-4-23-24-9-22Z"/>
                <path d="M0-19C13-19 17-7 8-1C21 3 17 17 5 15C-2 25-15 16-10 7C-21-1-12-17 0-19Z"/>
                <path d="M-1-11C7-11 8-3 2 0C10 6 3 13-4 9C-11 3-8-8-1-11Z"/>
                <path d="M-22 8C-34 15-37 26-33 37M20 11C32 20 34 29 31 39" className="rose-stem"/>
                <path d="M-31 27C-44 18-52 22-52 34C-42 39-34 36-31 27ZM28 31C40 20 49 23 50 35C41 41 32 39 28 31Z" className="rose-leaf"/>
              </symbol>
              <symbol id="scene-fan" viewBox="-95 -170 190 180">
                <path d="M0 0L-84-96M0 0L-62-112M0 0L-37-124M0 0L0-130M0 0L37-124M0 0L62-112M0 0L84-96"/>
                <path d="M-75-86Q0-164 75-86M-62-69Q0-135 62-69M-47-52Q0-106 47-52M-31-34Q0-79 31-34"/>
                <path d="M-84-96Q-91-65-74-42Q-48-10 0 0Q48-10 74-42Q91-65 84-96"/>
                <path d="M-5-3L0-18L5-3L0 5Z"/>
              <linearGradient id="chrome-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ffffff"/>
                <stop offset="22%" stop-color="#a9a8c7"/>
                <stop offset="43%" stop-color="#f9f8ff"/>
                <stop offset="63%" stop-color="#8f89b6"/>
                <stop offset="82%" stop-color="#e7faff"/>
                <stop offset="100%" stop-color="#9b94cb"/>
              </linearGradient>
              <symbol id="scene-flower" viewBox="-40 -40 80 80">
                <g><ellipse cx="0" cy="-20" rx="9" ry="17"/><ellipse cx="0" cy="-20" rx="9" ry="17" transform="rotate(60)"/><ellipse cx="0" cy="-20" rx="9" ry="17" transform="rotate(120)"/><ellipse cx="0" cy="-20" rx="9" ry="17" transform="rotate(180)"/><ellipse cx="0" cy="-20" rx="9" ry="17" transform="rotate(240)"/><ellipse cx="0" cy="-20" rx="9" ry="17" transform="rotate(300)"/><circle r="9"/></g>
              </symbol>
              <symbol id="scene-mushroom" viewBox="-42 -48 84 96">
                <path d="M-34-4C-31-29-14-43 0-43S31-29 34-4Z"/><path d="M-13-4L-17 42Q0 49 17 42L13-4Z"/><path d="M-20-21L-12-15M3-30L8-20M20-19L15-12M-4 9L-2 36"/>
              </symbol>
              <symbol id="scene-fish" viewBox="-44 -28 88 56">
                <path d="M-31 0C-14-24 18-24 31 0C18 24-14 24-31 0Z"/><path d="M29 0L43-17L43 17Z"/><path d="M-5-19L4-28L13-18M-5 19L4 28L13 18"/><circle cx="17" cy="-5" r="2.5"/><path d="M-7-15C2-5 2 5-7 15" className="fish-stripe"/>
              </symbol>
              <symbol id="scene-whale" viewBox="-78 -48 156 96">
                <path d="M-68 3C-58-34-9-47 31-30C49-22 58-8 61 3C67-6 76-13 77-13C75 2 75 14 78 23C66 17 59 10 57 8C43 35 8 42-26 31C-49 24-63 14-68 3Z"/>
                <path d="M-9 29L-19 44L5 35M-28-5C-14 0-6 7-1 18"/><circle cx="36" cy="-3" r="3"/>
                <path d="M43-31C38-43 48-45 46-55M53-29C52-42 63-44 62-54"/>
              </symbol>
              <symbol id="scene-turtle" viewBox="-58 -45 116 90">
                <path d="M-34-4C-28-37 17-42 36-12C44 5 34 30 3 34C-26 35-43 17-34-4Z"/>
                <path d="M-4-30L7-17L-7-5L-22-17M7-17L24-26M-7-5L-22 11M-7-5L8 12L24 4"/>
                <path d="M33-5C47-22 63-15 57-1C53 10 43 12 34 8Z"/>
                <path d="M-30-20L-47-32L-43-8L-30-3M-26 21L-42 37L-19 31M19 25L32 42L38 21"/>
                <circle cx="48" cy="-5" r="2"/>
              </symbol>
              <symbol id="scene-jellyfish" viewBox="-45 -58 90 116">
                <path d="M-36 0C-36-26-20-49 0-49S36-26 36 0C20 13-20 13-36 0Z"/>
                <path d="M-25 8C-29 28-18 31-19 48M-8 9C-10 30-2 32-4 55M9 9C9 29 18 34 16 49M26 8C33 27 25 34 31 45"/>
                <circle cx="-13" cy="-8" r="2"/><circle cx="13" cy="-8" r="2"/>
              </symbol>
              <symbol id="scene-shell" viewBox="-50 -44 100 88">
                <path d="M-42 28C-41-12-19-37 0-37S41-12 42 28C22 40-22 40-42 28Z"/>
                <path d="M0 28V-34M-25 32L-19-21M25 32L19-21M-12 33L-8-31M12 33L8-31M-38 25L-31-8M38 25L31-8"/>
                <path d="M-42 28Q0 50 42 28"/>
              </symbol>
              <symbol id="scene-football" viewBox="-48 -48 96 96">
                <circle cx="0" cy="0" r="39"/>
                <path d="M0-15L14-5L9 12H-9L-14-5Z"/>
                <path d="M0-15V-34M14-5L33-11M9 12L21 30M-9 12L-21 30M-14-5L-33-11"/>
                <path d="M-33-11L-27-29M33-11L27-29M-21 30L-7 39M21 30L7 39"/>
              </symbol>
              <symbol id="scene-moth" viewBox="-58 -42 116 84">
                <path d="M-7 0C-52-54-62-4-35 25C-20 38-9 22-3 7ZM7 0C52-54 62-4 35 25C20 38 9 22 3 7Z"/>
                <path d="M0-20V27M0-15L-9-28M0-15L9-28M-35 4L-16 9M35 4L16 9"/>
                <circle cx="-29" cy="0" r="5"/><circle cx="29" cy="0" r="5"/>
              </symbol>
              <symbol id="scene-lemon" viewBox="-44 -34 88 68">
                <path d="M-31 0C-24-22 24-22 31 0C24 22-24 22-31 0Z"/>
                <path d="M-31 0L-40-6L-34 5M31 0L40-6L34 5"/>
                <path d="M0-20C8-33 24-33 32-22C18-13 7-14 0-20Z"/>
                <path d="M7-20L25-25"/>
              </symbol>
              <symbol id="scene-bird" viewBox="-46 -40 92 80">
                <path d="M-34 12C-25-14-4-26 15-18C29-12 35 3 28 16C16 32-16 34-34 12Z"/>
                <path d="M-8-10C2-29 24-26 27-8C13-3 2 0-8-10Z"/>
                <path d="M27-9L44-2L27 3M-33 12L-44 19M-8 29L-12 39M12 29L16 39"/>
                <circle cx="19" cy="-8" r="2"/>
              </symbol>
              <symbol id="scene-pixel-star" viewBox="0 0 24 24">
                <path d="M8 0H16V8H24V16H16V24H8V16H0V8H8Z"/>
              </symbol>
              </symbol>
            </defs>
            <g className="scene-botanical">
              <path className="botanical-stem" d="M-18 5C34 76 3 137 50 207S22 339 70 414S42 573 88 650S72 765 110 848"/>
              <path className="botanical-stem" d="M408 5C353 87 389 160 337 229S374 371 320 448S355 600 303 676S315 785 270 849"/>
              <path className="botanical-stem thin" d="M-4 271C36 280 41 316 66 342M397 350C361 360 352 395 326 418M-5 615C35 608 51 630 79 662M397 605C359 600 344 626 315 657"/>
              <use href="#scene-leaf" x="0" y="25" width="44" height="56" transform="rotate(-35 22 53)"/>
              <use href="#scene-leaf" x="8" y="82" width="44" height="56" transform="rotate(30 30 110)"/>
              <use href="#scene-leaf" x="0" y="145" width="44" height="56" transform="rotate(-42 22 173)"/>
              <use href="#scene-leaf" x="32" y="205" width="44" height="56" transform="rotate(35 54 233)"/>
              <use href="#scene-leaf" x="10" y="270" width="44" height="56" transform="rotate(-35 32 298)"/>
              <use href="#scene-leaf" x="43" y="340" width="44" height="56" transform="rotate(35 65 368)"/>
              <use href="#scene-leaf" x="22" y="410" width="44" height="56" transform="rotate(-38 44 438)"/>
              <use href="#scene-leaf" x="52" y="485" width="44" height="56" transform="rotate(35 74 513)"/>
              <use href="#scene-leaf" x="31" y="555" width="44" height="56" transform="rotate(-37 53 583)"/>
              <use href="#scene-leaf" x="68" y="625" width="44" height="56" transform="rotate(33 90 653)"/>
              <use href="#scene-leaf" x="50" y="700" width="44" height="56" transform="rotate(-36 72 728)"/>
              <use href="#scene-leaf" x="74" y="770" width="44" height="56" transform="rotate(34 96 798)"/>
              <use href="#scene-leaf" x="349" y="30" width="44" height="56" transform="rotate(38 371 58)"/>
              <use href="#scene-leaf" x="332" y="100" width="44" height="56" transform="rotate(-33 354 128)"/>
              <use href="#scene-leaf" x="318" y="175" width="44" height="56" transform="rotate(39 340 203)"/>
              <use href="#scene-leaf" x="343" y="250" width="44" height="56" transform="rotate(-33 365 278)"/>
              <use href="#scene-leaf" x="307" y="320" width="44" height="56" transform="rotate(37 329 348)"/>
              <use href="#scene-leaf" x="329" y="395" width="44" height="56" transform="rotate(-35 351 423)"/>
              <use href="#scene-leaf" x="288" y="470" width="44" height="56" transform="rotate(38 310 498)"/>
              <use href="#scene-leaf" x="313" y="545" width="44" height="56" transform="rotate(-34 335 573)"/>
              <use href="#scene-leaf" x="278" y="625" width="44" height="56" transform="rotate(38 300 653)"/>
              <use href="#scene-leaf" x="293" y="700" width="44" height="56" transform="rotate(-32 315 728)"/>
              <use href="#scene-leaf" x="253" y="775" width="44" height="56" transform="rotate(37 275 803)"/>
              <path className="botanical-spark" d="M107 64l3-8 3 8 8 3-8 3-3 8-3-8-8-3ZM278 168l2-6 2 6 6 2-6 2-2 6-2-6-6-2ZM132 744l2-6 2 6 6 2-6 2-2 6-2-6-6-2Z"/>
              <circle className="botanical-berry" cx="28" cy="485" r="4"/><circle className="botanical-berry" cx="37" cy="497" r="3"/><circle className="botanical-berry" cx="363" cy="706" r="4"/>
            </g>
            <g className="scene-coquette">
              <path className="lace-line" d="M0 23H390M0 32H390M0 812H390M0 821H390"/>
              <path className="lace-scallop" d="M0 23Q10 7 20 23T40 23T60 23T80 23T100 23T120 23T140 23T160 23T180 23T200 23T220 23T240 23T260 23T280 23T300 23T320 23T340 23T360 23T380 23T400 23M0 812Q10 796 20 812T40 812T60 812T80 812T100 812T120 812T140 812T160 812T180 812T200 812T220 812T240 812T260 812T280 812T300 812T320 812T340 812T360 812T380 812T400 812"/>
              <path className="lace-stitch" d="M0 28H390M0 817H390"/>
              <use href="#scene-bow" x="10" y="150" width="66" height="58"/>
              <use href="#scene-bow" x="314" y="520" width="70" height="62"/>
              <use href="#scene-bow" x="324" y="74" width="42" height="38"/>
              <use href="#scene-heart" x="9" y="360" width="30" height="30"/>
              <use href="#scene-heart" x="348" y="285" width="26" height="26"/>
              <use href="#scene-heart" x="335" y="720" width="34" height="34"/>
              <use href="#scene-heart" x="45" y="770" width="22" height="22"/>
              <path className="coquette-flourish" d="M5 245C32 220 42 258 66 241M385 445C356 419 345 456 321 438M6 678C36 652 43 691 69 673M384 160C358 137 349 174 323 155"/>
            </g>
            <g className="scene-luxury">
              <path className="luxury-frame" d="M12 0V844M20 0V844M370 0V844M378 0V844"/>
              <path className="luxury-double-frame" d="M0 48H390M0 796H390"/>
              <use href="#scene-fan" x="-55" y="100" width="130" height="125"/>
              <use href="#scene-fan" x="315" y="100" width="130" height="125"/>
              <use href="#scene-fan" x="-38" y="740" width="100" height="96"/>
              <use href="#scene-fan" x="328" y="740" width="100" height="96"/>
              <path className="luxury-ray" d="M28 280L78 320M362 280L312 320M28 560L77 520M362 560L313 520"/>
              <path className="luxury-diamond" d="M195 70L204 81L195 92L186 81Z M195 752L204 763L195 774L186 763Z"/>
              <circle className="luxury-dot" cx="195" cy="81" r="2.5"/><circle className="luxury-dot" cx="195" cy="763" r="2.5"/>
            </g>
            <g className="scene-academia">
              <path className="academia-frame" d="M14 0V844M22 0V844M368 0V844M376 0V844"/>
              <path className="academia-arch" d="M22 180V68Q195-28 368 68V180M22 665V776Q195 872 368 776V665"/>
              <use href="#scene-rose" x="0" y="75" width="66" height="75"/>
              <use href="#scene-rose" x="328" y="120" width="62" height="70"/>
              <use href="#scene-rose" x="0" y="680" width="70" height="78"/>
              <use href="#scene-rose" x="325" y="655" width="70" height="78"/>
              <use href="#scene-rose" x="58" y="795" width="42" height="48"/>
              <use href="#scene-rose" x="292" y="4" width="42" height="48"/>
              <path className="academia-vine" d="M0 240C48 205 28 168 72 150M390 340C342 307 365 267 324 246M0 600C46 563 29 532 73 508M390 560C347 531 367 491 323 466"/>
              <path className="academia-book" d="M8 378H51V433H8ZM12 384H47M12 392H47M12 400H47M12 408H47M12 416H47M339 386H382V441H339ZM343 392H378M343 400H378M343 408H378M343 416H378M343 424H378"/>
              <path className="academia-seal" d="M195 27L204 38L195 49L186 38Z M195 795L204 806L195 817L186 806Z"/>
            </g>
            <g className="scene-celestial">
              <path className="celestial-orbit" d="M-38 420C-38 205 428 205 428 420S-38 635 -38 420Z"/>
              <path className="celestial-orbit" d="M-7 420C-7 275 397 275 397 420S-7 565 -7 420Z"/>
              <path className="celestial-orbit" d="M68 420C68 330 322 330 322 420S68 510 68 420Z"/>
              <circle className="solar-sun" cx="195" cy="420" r="47"/>
              <path className="solar-sun-rays" d="M195 345V324M195 516V495M120 420H99M291 420H270M142 367L127 352M263 488L248 473M248 367L263 352M127 488L142 473"/>
              <circle className="solar-planet solar-mercury" cx="116" cy="385" r="7"/>
              <circle className="solar-planet solar-venus" cx="76" cy="420" r="12"/>
              <circle className="solar-planet solar-earth" cx="195" cy="292" r="17"/>
              <path className="solar-earth-detail" d="M188 281L199 278L205 286L199 291L201 300L191 303L185 294Z"/>
              <circle className="solar-planet solar-mars" cx="315" cy="420" r="13"/>
              <circle className="solar-planet solar-jupiter" cx="195" cy="555" r="25"/>
              <path className="solar-jupiter-bands" d="M174 548Q195 556 216 548M172 560Q195 568 218 560"/>
              <circle className="solar-planet solar-saturn" cx="352" cy="315" r="18"/>
              <ellipse className="solar-saturn-ring" cx="352" cy="315" rx="31" ry="9" transform="rotate(-24 352 315)"/>
              <circle className="solar-planet solar-uranus" cx="55" cy="620" r="15"/>
              <circle className="solar-planet solar-neptune" cx="332" cy="650" r="16"/>
              <use href="#scene-pixel-star" x="24" y="75" width="17" height="17" className="celestial-star"/>
              <use href="#scene-pixel-star" x="342" y="250" width="13" height="13" className="celestial-star"/>
              <use href="#scene-pixel-star" x="82" y="710" width="14" height="14" className="celestial-star"/>
              <use href="#scene-pixel-star" x="280" y="130" width="11" height="11" className="celestial-star"/>
              <path d="M195 18V42M183 30H207M195 802V826M183 814H207" className="celestial-cross"/>
              <circle cx="35" cy="455" r="3" className="celestial-dot"/><circle cx="360" cy="520" r="2.5" className="celestial-dot"/><circle cx="284" cy="705" r="3" className="celestial-dot"/>
            </g>

            <g className="scene-mediterranean">
              <path className="med-tile-frame" d="M8 20H58V70H8ZM332 20H382V70H332ZM8 774H58V824H8ZM332 774H382V824H332Z"/>
              <path className="med-tile-star" d="M33 27L40 39L53 45L40 51L33 64L26 51L13 45L26 39Z M357 27L364 39L377 45L364 51L357 64L350 51L337 45L350 39Z M33 781L40 793L53 799L40 805L33 818L26 805L13 799L26 793Z M357 781L364 793L377 799L364 805L357 818L350 805L337 799L350 793Z"/>
              <path className="med-arch" d="M-12 250V120Q40 54 92 120V250M298 250V120Q350 54 402 120V250"/>
              <path className="med-vine" d="M0 320C48 280 24 238 73 210M390 470C344 438 366 400 317 370M0 620C42 578 30 548 75 520M390 700C350 663 365 631 320 605"/>
              <use href="#scene-lemon" x="10" y="286" width="56" height="44" className="med-lemon"/>
              <use href="#scene-lemon" x="323" y="450" width="55" height="43" className="med-lemon"/>
              <use href="#scene-lemon" x="28" y="650" width="45" height="36" className="med-lemon"/>
              <path className="med-leaf" d="M30 286C12 265 15 248 36 249C45 265 41 278 30 286ZM48 285C55 260 73 258 78 275C69 289 58 292 48 285ZM340 450C323 426 331 412 348 416C356 432 351 444 340 450Z"/>
              <path className="med-tile-lines" d="M0 95H390M0 100H390M0 744H390M0 749H390"/>
            </g>

            <g className="scene-retro-70s">
              <path className="retro-wave" d="M-20 100C30 60 80 140 130 100S230 60 280 100S380 140 420 100M-20 118C30 78 80 158 130 118S230 78 280 118S380 158 420 118"/>
              <path className="retro-wave" d="M-20 735C30 695 80 775 130 735S230 695 280 735S380 775 420 735M-20 753C30 713 80 793 130 753S230 713 280 753S380 793 420 753"/>
              <use href="#scene-flower" x="10" y="185" width="72" height="72" className="retro-flower"/>
              <use href="#scene-flower" x="306" y="298" width="64" height="64" className="retro-flower"/>
              <use href="#scene-flower" x="22" y="535" width="60" height="60" className="retro-flower"/>
              <use href="#scene-flower" x="321" y="625" width="72" height="72" className="retro-flower"/>
              <circle className="retro-sun" cx="195" cy="90" r="23"/>
              <path className="retro-ray" d="M195 54V42M195 138V126M159 90H147M243 90H231M170 65L161 56M220 115L229 124M220 65L229 56M170 115L161 124"/>
              <path className="retro-squiggle" d="M0 390C18 365 36 415 54 390S90 365 108 390S144 415 162 390M228 450C246 425 264 475 282 450S318 425 336 450S372 475 390 450"/>
            </g>

            <g className="scene-y2k-chrome-pop">
              <rect className="y2k-window" x="12" y="115" width="88" height="66" rx="12"/>
              <path className="y2k-window-bar" d="M13 132H99M25 123H26M36 123H37M47 123H48"/>
              <rect className="y2k-window" x="292" y="610" width="86" height="70" rx="12"/>
              <path className="y2k-window-bar" d="M293 628H377"/>
              <circle className="y2k-chrome" cx="335" cy="245" r="34"/>
              <circle className="y2k-chrome-highlight" cx="324" cy="234" r="11"/>
              <path className="y2k-spark" d="M52 260L59 282L82 289L59 296L52 319L45 296L22 289L45 282Z M270 70L275 86L291 91L275 96L270 112L265 96L249 91L265 86Z"/>
              <path className="y2k-pixel" d="M14 485H28V499H42V513H28V527H14V513H0V499H14ZM336 430H350V444H364V458H350V472H336V458H322V444H336Z"/>
              <path className="y2k-chrome-line" d="M0 750C40 710 75 790 115 750S190 710 230 750S305 790 345 750"/>
            </g>

            <g className="scene-enchanted-forest">
              <path className="forest-ground" d="M0 215C45 180 68 238 110 210S184 180 220 212S310 245 390 195V270H0Z"/>
              <path className="forest-tree" d="M-20 320L35 220L90 320H68L102 380H-2L29 320ZM330 280L365 210L402 280H386L415 328H315L346 280Z"/>
              <path className="forest-tree" d="M-12 720L28 645L68 720H52L82 770H-2L13 720ZM337 715L372 640L407 715H390L420 765H320L352 715Z"/>
              <use href="#scene-mushroom" x="14" y="400" width="70" height="82" className="forest-mushroom"/>
              <use href="#scene-mushroom" x="300" y="500" width="76" height="86" className="forest-mushroom"/>
              <use href="#scene-mushroom" x="70" y="690" width="52" height="60" className="forest-mushroom"/>
              <path className="forest-lantern" d="M290 300V350M277 350H303V395H277Z M274 350Q290 333 306 350"/>
              <path className="forest-light" d="M290 360L267 407H313Z"/>
              <circle className="forest-firefly" cx="115" cy="325" r="3"/><circle className="forest-firefly" cx="245" cy="448" r="2.5"/><circle className="forest-firefly" cx="180" cy="678" r="3"/>
            </g>

            <g className="scene-scandinavian-folk">
              <path className="folk-border" d="M0 42H390M0 50H390M0 794H390M0 802H390"/>
              <path className="folk-rosette" d="M195 28C174 7 156 27 176 45C153 63 176 82 195 62C214 82 237 63 214 45C234 27 216 7 195 28Z"/>
              <circle className="folk-center" cx="195" cy="45" r="7"/>
              <use href="#scene-bird" x="8" y="185" width="72" height="62" className="folk-bird"/>
              <use href="#scene-bird" x="310" y="555" width="72" height="62" className="folk-bird"/>
              <use href="#scene-flower" x="20" y="380" width="52" height="52" className="folk-flower"/>
              <use href="#scene-flower" x="320" y="265" width="54" height="54" className="folk-flower"/>
              <path className="folk-vine" d="M0 330C40 290 22 265 58 240M390 470C352 435 369 405 330 378M0 655C42 620 28 592 66 565M390 710C351 672 367 644 330 615"/>
              <path className="folk-diamond" d="M195 735L209 749L195 763L181 749Z M195 90L209 104L195 118L181 104Z"/>
            </g>

            <g className="scene-pixel-quest">
              <path className="pixel-frame" d="M12 90H40V78H350V90H378V165H366V679H378V754H350V766H40V754H12V679H24V165H12Z"/>
              <path className="pixel-grid" d="M0 260H390M0 266H390M0 610H390M0 616H390"/>
              <path className="pixel-path" d="M42 415H90V390H140V430H190V390H240V430H290V400H350"/>
              <path className="pixel-chest" d="M25 530H72V564H25Z M25 523H72V535H25Z M45 530V564"/>
              <path className="pixel-spark" d="M300 190H314V204H328V218H314V232H300V218H286V204H300Z M92 680H106V694H120V708H106V722H92V708H78V694H92Z"/>
              <path className="pixel-heart" d="M192 110H204V122H216V146H204V158H192V146H180V122H192Z"/>
              <path className="pixel-coins" d="M330 500H344V514H330Z M344 486H358V500H344Z M358 500H372V514H358Z"/>
            </g>

            <g className="scene-art-deco">
              <path className="deco-outer" d="M14 844V220A181 181 0 0 1 376 220V844M24 844V225A171 171 0 0 1 366 225V844"/>
              <path className="deco-fan" d="M195 190L65 55M195 190L105 30M195 190L145 15M195 190V8M195 190L245 15M195 190L285 30M195 190L325 55"/>
              <path className="deco-steps" d="M45 844H345M55 834H335M70 820H320M85 804H305M105 786H285"/>
              <path className="deco-lines" d="M0 470H92M298 470H390M0 486H70M320 486H390"/>
              <path className="deco-diamond" d="M195 405L211 421L195 437L179 421Z M195 690L211 706L195 722L179 706Z"/>
              <circle cx="195" cy="421" r="4" className="deco-dot"/>
            </g>

            <g className="scene-football-club">
              <path className="football-stadium-roof" d="M-24 182Q195 -44 414 182M-10 198Q195 -8 400 198"/>
              <path className="football-stand-line" d="M-8 218Q195 39 398 218M-8 246Q195 68 398 246M-8 274Q195 96 398 274"/>
              <path className="football-stand-seats" d="M10 214L22 205M43 192L55 183M76 174L88 166M302 166L314 174M335 183L347 192M368 205L380 214"/>
              <path className="football-pitch-edge" d="M35 300V778H355V300M35 300H355"/>
              <path className="football-pitch-line" d="M195 300V778"/>
              <circle className="football-center-circle" cx="195" cy="539" r="75"/>
              <circle className="football-center-spot" cx="195" cy="539" r="5"/>
              <path className="football-penalty-box" d="M35 405H103V673H35M355 405H287V673H355"/>
              <path className="football-goal-area" d="M35 468H72V610H35M355 468H318V610H355"/>
              <g className="football-goal">
                <path d="M118 300V258H166V300M118 270H166M127 258V300M138 258V300M151 258V300"/>
                <path d="M118 300L107 312M166 300L177 312"/>
              </g>
              <path className="football-corner-arcs" d="M35 324Q58 324 58 300M355 324Q332 324 332 300M35 754Q58 754 58 778M355 754Q332 754 332 778"/>
              <g className="football-lights">
                <path d="M24 155V112M366 155V112M18 112H44M353 112H379"/>
                <circle cx="21" cy="104" r="3"/><circle cx="31" cy="104" r="3"/><circle cx="41" cy="104" r="3"/>
                <circle cx="349" cy="104" r="3"/><circle cx="359" cy="104" r="3"/><circle cx="369" cy="104" r="3"/>
              </g>
              <g className="football-scoreboard">
                <path d="M145 82H245V127H145Z"/>
                <path d="M160 96H177V114H160ZM213 96H230V114H213Z"/>
                <path d="M193 100V110"/>
              </g>
              <use href="#scene-football" x="12" y="350" width="66" height="66" className="football-ball football-ball-one"/>
              <use href="#scene-football" x="305" y="690" width="48" height="48" className="football-ball football-ball-two"/>
              <path className="football-pennants" d="M12 286L38 298L12 310ZM378 286L352 298L378 310ZM12 710L38 722L12 734ZM378 710L352 722L378 734Z"/>
            </g>

            <g className="scene-dark-fairytale">
              <path className="fairytale-arch" d="M-20 844V190Q195-32 410 190V844M-2 844V205Q195 6 392 205V844"/>
              <path className="fairytale-thorn" d="M-10 270C48 245 18 210 70 180S115 140 100 100M400 405C342 380 372 340 320 310S275 270 290 230M-5 660C42 624 22 590 74 560M395 735C350 696 374 665 323 632"/>
              <path className="fairytale-thorn-leaf" d="M37 221L17 194L51 202ZM70 180L91 148L94 185ZM352 362L373 334L340 342ZM323 310L300 278L298 314Z"/>
              <use href="#scene-moth" x="8" y="340" width="82" height="60" className="fairytale-moth"/>
              <use href="#scene-moth" x="300" y="570" width="78" height="58" className="fairytale-moth"/>
              <use href="#scene-rose" x="2" y="700" width="70" height="80" className="fairytale-rose"/>
              <use href="#scene-rose" x="322" y="110" width="58" height="66" className="fairytale-rose"/>
              <path className="fairytale-moon" d="M195 52C166 76 171 119 205 130C181 147 146 128 148 92C150 57 178 38 195 52Z"/>
            </g>

            <g className="scene-paper-collage">
              <path className="collage-paper" d="M-8 120L24 114L51 121L78 115L107 122L135 116L166 122L193 116L225 123L254 116L286 122L318 115L350 123L398 116V180H-8Z"/>
              <path className="collage-paper-alt" d="M-6 664L20 658L44 666L71 659L96 666L122 660L150 666L179 660L208 666L236 660L264 666L294 659L324 666L352 659L398 667V730H-6Z"/>
              <path className="collage-tape" d="M36 105L105 105L98 131L29 131Z M282 642L355 642L348 669L275 669Z"/>
              <path className="collage-photo" d="M265 250H370V380H265Z M275 260H360V346H275Z M275 355H360V369H275Z"/>
              <path className="collage-doodle" d="M22 420C40 390 60 440 79 414S115 391 130 420M175 470C192 446 211 493 231 466S267 447 285 472"/>
              <path className="collage-stamp" d="M25 555H91V621H25Z M34 564H82V612H34Z"/>
              <use href="#scene-flower" x="38" y="570" width="42" height="42" className="collage-flower"/>
              <path className="collage-pin" d="M316 212C304 195 310 178 326 178S348 195 336 212L326 226Z"/>
              <circle className="collage-pin-dot" cx="326" cy="195" r="5"/>
            </g>

            <g className="scene-vintage-stationery">
              <path className="vintage-paper-edge" d="M-8 148L30 139L68 146L106 138L145 145L184 138L223 146L262 139L301 146L340 138L398 147V218H-8Z"/>
              <path className="vintage-letter" d="M18 300L166 268L235 396L87 428Z"/>
              <path className="vintage-letter-fold" d="M18 300L124 370L235 396M87 428L124 370L166 268"/>
              <path className="vintage-letter-lines" d="M61 326L150 307M70 346L159 327M80 367L170 347"/>
              <rect className="vintage-postmark-frame" x="274" y="292" width="88" height="92" rx="3" transform="rotate(7 274 292)"/>
              <path className="vintage-postmark-stamp" d="M286 309L346 316L340 368L280 361Z"/>
              <path className="vintage-postmark-rose" d="M311 323C325 318 335 330 327 340C335 352 320 361 309 351C294 351 292 335 305 330Z"/>
              <path className="vintage-postmark-lines" d="M295 373L364 381M299 382L360 390M303 391L356 399"/>
              <path className="vintage-quill" d="M48 664C80 608 125 557 199 500C185 571 133 634 48 664Z"/>
              <path className="vintage-quill-vein" d="M48 664C94 608 137 558 199 500M99 613L83 577M118 590L107 551M141 564L134 527M81 630L55 613M105 604L78 589M132 577L111 560M159 548L144 532"/>
              <path className="vintage-inkwell" d="M249 666L260 637H305L316 666V721H249Z"/>
              <path className="vintage-inkwell-neck" d="M263 637V624H302V637M257 666H308"/>
              <path className="vintage-inkwell-cap" d="M260 624L264 612H300L305 624Z"/>
              <path className="vintage-script" d="M24 756C46 736 58 780 82 757S119 738 139 761S176 782 194 757"/>
            </g>

            <g className="scene-marine-life">
              <path className="marine-depth" d="M0 150C54 130 95 164 145 148S240 132 290 150S355 165 390 146V205H0Z"/>
              <path className="marine-reef" d="M0 844V760C18 748 23 712 34 694C45 717 47 745 57 760C70 738 75 699 89 680C104 719 100 751 116 774C133 748 140 705 153 690C170 720 166 766 186 785V844Z"/>
              <path className="marine-reef" d="M390 844V772C367 751 365 719 353 697C338 720 339 750 328 772C310 750 304 711 289 691C274 724 279 760 262 782C245 755 238 717 225 701C209 735 215 772 197 791V844Z"/>
              <g className="marine-swimmer marine-swimmer-fish"><use href="#scene-fish" x="-10" y="385" width="74" height="48"/></g>
              <g className="marine-swimmer marine-swimmer-whale"><use href="#scene-whale" x="5" y="500" width="138" height="85"/></g>
              <g className="marine-swimmer marine-swimmer-turtle"><use href="#scene-turtle" x="20" y="650" width="98" height="76"/></g>
              <g className="marine-swimmer marine-swimmer-jelly"><use href="#scene-jellyfish" x="295" y="420" width="70" height="90"/></g>
              <use href="#scene-fish" x="305" y="220" width="66" height="42" className="marine-fish-static"/>
              <use href="#scene-shell" x="10" y="724" width="54" height="48" className="marine-shell"/>
              <path className="marine-bubbles" d="M70 350C56 329 77 320 66 300M86 370C100 348 85 335 97 318M280 520C264 500 282 486 271 468M300 535C314 513 300 499 312 482"/>
            </g>

            <g className="scene-dinosaur-world">
              <path className="dino-volcano" d="M-25 300L45 170L88 222L150 112L230 300Z"/>
              <path className="dino-lava" d="M131 151L150 112L168 155L156 176L144 161L136 180Z"/>
              <path className="dino-hill" d="M-20 700Q82 620 180 704T410 680V844H-20Z"/>
              <path className="dino-fern" d="M0 530Q35 480 58 425M24 492L4 462M42 465L27 438M57 430L77 405M0 790Q36 740 58 680"/>
              <g className="dino-trex" transform="translate(18 354)">
                <path d="M8 106Q-2 82 18 62L47 47Q59 18 91 12Q126 4 143 30L165 42L181 59L168 74L139 75L124 94L129 133L112 139L100 105L67 105L62 139L43 139L42 103L22 119Z"/>
                <path d="M89 20Q92 1 106 7Q118 13 112 26M140 42L160 48L169 59L145 58Z"/>
                <circle cx="143" cy="35" r="5" className="dino-eye"/><path d="M148 64L156 71L164 64M77 71L92 79L102 70" className="dino-mouth"/>
                <path d="M93 78L97 88L103 79M109 78L113 87L119 77" className="dino-teeth"/>
              </g>
              <g className="dino-stegosaurus" transform="translate(232 590)">
                <path d="M4 74Q8 38 43 35L94 42L121 58L111 76L92 72L82 96L66 96L62 74L34 74L30 96L15 96L15 71Z"/>
                <path d="M35 38L28 17L45 31L50 8L62 31L75 9L80 36L98 18L96 43"/><circle cx="111" cy="52" r="3"/>
              </g>
              <path className="dino-footprints" d="M305 155L315 142L325 155L320 165L310 165ZM338 194L348 181L358 194L353 204L343 204ZM28 245L38 232L48 245L43 255L33 255Z"/>
              <path className="dino-fossil" d="M268 760C250 738 274 714 294 728C311 741 302 767 281 769C261 771 260 746 278 743"/>
              <circle className="dino-egg" cx="86" cy="770" r="18"/><path className="dino-egg-crack" d="M83 753L91 765L84 774L94 788"/>
            </g>
            <g className="scene-princess-kingdom">
              <path className="princess-castle" d="M-12 844V260L28 228L68 260V844M322 844V260L362 228L402 260V844M65 844V335Q195 160 325 335V844Z"/>
              <path className="princess-tower" d="M-8 260V186L18 214L28 164L39 214L68 186V260M322 260V186L348 214L362 164L374 214L402 186V260"/>
              <path className="princess-main-arch" d="M119 844V478Q195 370 271 478V844"/>
              <path className="princess-window" d="M18 365V319Q38 290 58 319V365M332 365V319Q352 290 372 319V365M164 300V238Q195 197 226 238V300"/>
              <path className="princess-flags" d="M18 164V100L60 118L18 137M362 164V100L320 118L362 137M195 238V160L240 181L195 202"/>
              <path className="princess-garland" d="M0 80Q45 120 90 80T180 80T270 80T390 80"/>
              <path className="princess-star" d="M105 175L111 191L128 197L111 203L105 220L99 203L82 197L99 191Z M292 430L297 443L311 448L297 453L292 467L287 453L273 448L287 443Z"/>
              <path className="princess-rose-vine" d="M0 610Q45 565 20 520T58 445M390 610Q345 565 370 520T332 445"/><circle className="princess-gem" cx="195" cy="126" r="13"/>
              <g className="princess-character-stage">
                <rect className="princess-character-panel" x="8" y="449" width="374" height="168" rx="19"/>
                <image className="princess-official-cast" href="https://lumiere-a.akamaihd.net/v1/images/hb_disneyprincess_createyourworldcampaignportal_3497_v2_c34b141e.jpeg?region=0%2C0%2C2048%2C878&width=1536" x="14" y="455" width="362" height="156" preserveAspectRatio="xMidYMid slice" clipPath="url(#princess-character-clip)"/>
                <rect className="princess-character-frame" x="8" y="449" width="374" height="168" rx="19"/>
              </g>
            </g>
            <g className="scene-cars-adventure">
              <circle className="cars-sun" cx="314" cy="172" r="54"/>
              <path className="cars-mesa-back" d="M-18 360L26 304L62 322L112 248L151 282L194 218L242 279L278 242L325 300L364 266L410 329V520H-18Z"/>
              <path className="cars-mesa-front" d="M-20 430L30 378L68 394L120 330L168 376L214 298L264 367L304 334L352 390L412 350V620H-20Z"/>
              <path className="cars-town-roof" d="M-10 505L32 478L73 505L73 566H-10ZM270 488L312 455L354 488V562H270Z"/>
              <path className="cars-route-sign" d="M24 208H96L108 228L96 286H24L12 228Z"/>
              <text className="cars-route-text" x="60" y="242" textAnchor="middle">ROUTE</text>
              <text className="cars-route-number" x="60" y="271" textAnchor="middle">66</text>
              <path className="cars-track-outer" d="M-35 645C70 530 298 530 425 650"/>
              <path className="cars-track-inner" d="M-35 645C70 548 298 548 425 650"/>
              <path className="cars-checker-flag" d="M280 190V112H354V190M280 112H298V130H280M316 112H334V130H316M298 130H316V148H298M334 130H352V148H334M280 148H298V166H280M316 148H334V166H316"/>
              <image className="cars-official-mcqueen" href="https://lumiere-a.akamaihd.net/v1/images/lightningmcqueen_characterbio_2bd07a1c_78f6b425.jpeg?region=0%2C0%2C600%2C600" x="10" y="340" width="250" height="250" preserveAspectRatio="xMidYMid meet"/>
              <image className="cars-official-mater" href="https://lumiere-a.akamaihd.net/v1/images/mater_characterimage_b6ea14ea.jpeg?region=0%2C0%2C600%2C600" x="210" y="500" width="170" height="170" preserveAspectRatio="xMidYMid meet"/>
              <path className="cars-road-mark" d="M0 710H390M0 720H390"/>
              <path className="cars-speed-lines" d="M6 250H66M0 266H48M330 355H390M344 371H390M25 760H92M307 780H380"/>
            </g>
            <g className="scene-astronaut">
              <path className="astro-orbit" d="M-20 410C25 200 348 190 410 420S50 690 -20 410Z"/>
              <circle className="astro-planet astro-planet-one" cx="305" cy="180" r="56"/><path className="astro-planet-ring" d="M235 178Q305 115 375 178Q305 238 235 178Z"/>
              <circle className="astro-planet astro-planet-two" cx="72" cy="645" r="38"/><path className="astro-crater" d="M55 632Q67 618 78 632M84 651Q96 642 102 654M49 660Q59 653 66 665"/>
              <g className="astro-astronaut" transform="translate(115 320)">
                <circle cx="80" cy="78" r="57" className="astro-helmet"/><path d="M42 74Q80 26 118 74Q108 113 80 116Q52 113 42 74Z" className="astro-visor"/>
                <path d="M66 125L45 154L29 223H131L115 154L94 125Z" className="astro-suit"/>
                <path d="M31 163L4 190L20 204L48 182M129 163L156 190L140 204L112 182" className="astro-suit"/>
                <path d="M61 160H99V191H61Z" className="astro-panel"/><path d="M74 168H86M74 178H86M80 160V191" className="astro-panel-line"/>
                <path d="M57 222V248M103 222V248" className="astro-boot"/>
                <circle cx="62" cy="77" r="4" className="astro-eye"/><circle cx="98" cy="77" r="4" className="astro-eye"/>
              </g>
              <g className="astro-rocket" transform="translate(284 510) rotate(32)">
                <path d="M0 65Q-5 10 35 -20Q75 10 70 65L35 91Z"/><circle cx="35" cy="35" r="13" className="astro-rocket-window"/>
                <path d="M0 60L-20 86L6 80M70 60L90 86L64 80M24 88L20 111H50L46 88" className="astro-rocket-fin"/>
              </g>
              <path className="astro-star" d="M32 105L39 123L57 130L39 137L32 155L25 137L7 130L25 123Z M325 700L332 718L350 725L332 732L325 750L318 732L300 725L318 718Z"/>
              <path className="astro-satellite" d="M45 300L60 315L45 330L30 315Z M60 315L85 290M60 315L85 340M25 292L8 276L-7 291L10 307M65 346L82 362L97 347L80 331"/>
              <g className="astro-official-stage">
                <rect className="astro-buzz-frame" x="10" y="326" width="370" height="132" rx="19"/>
                <image className="astro-official-buzz" href="https://lumiere-a.akamaihd.net/v1/images/b_toystory_characterbanner_buzz_desktop_gradient_v2_78f93ff8.jpeg?region=0%2C0%2C2048%2C684&width=1536" x="16" y="332" width="358" height="120" preserveAspectRatio="xMidYMid slice" clipPath="url(#astro-buzz-clip)"/>
                <rect className="astro-sox-frame" x="232" y="644" width="150" height="90" rx="17"/>
                <image className="astro-official-sox" href="https://images.squarespace-cdn.com/content/v1/60241cb68df65b530cd84d95/1670461631952-F4HM2QOQJNZ688210LYV/b301_130_cs.sel16.1575.jpg" x="239" y="651" width="136" height="76" preserveAspectRatio="xMidYMid slice" clipPath="url(#astro-sox-clip)"/>
              </g>
            </g>
            <g className="scene-formula-one">
              <path className="f1-track-outer" d="M-35 110C90 5 400 90 385 260S-20 390 5 555S350 850 425 700"/>
              <path className="f1-track-inner" d="M-18 145C105 43 363 115 350 260S15 390 36 545S342 800 394 690"/>
              <path className="f1-track-center" d="M-26 128C98 24 380 100 367 260S-2 390 20 550S346 825 410 695"/>
              <path className="f1-curb" d="M-10 160L5 175M13 140L28 155M36 122L51 137M330 286L345 301M323 312L338 327M310 338L325 353M32 515L47 530M39 540L54 555"/>
              <g className="f1-car" transform="translate(82 330) rotate(-8)">
                <path d="M-10 0H10L22-24H47L57-10H92L105 0H125V18H104L95 34H76L67 18H34L25 34H6L-2 18H-10Z"/>
                <path d="M43-24L51-45H74L83-24M55-45V-57H70V-45" className="f1-cockpit"/>
                <path d="M-17-5H4M110-5H132M-12 27H12M105 27H129" className="f1-wing"/>
                <circle cx="18" cy="26" r="10" className="f1-tyre"/><circle cx="87" cy="26" r="10" className="f1-tyre"/>
              </g>
              <g className="f1-flag" transform="translate(270 160)">
                <path d="M0 0V85M0 4H80V52H0Z"/><path d="M0 4H20V28H0ZM40 4H60V28H40ZM20 28H40V52H20ZM60 28H80V52H60Z"/>
              </g>
              <path className="f1-speed" d="M20 740H140M38 758H126M255 80H350M273 98H335"/>
              <circle className="f1-trophy-star" cx="315" cy="610" r="24"/><path className="f1-trophy-star-lines" d="M315 573V647M278 610H352M289 584L341 636M341 584L289 636"/>
            </g>
          </svg>
  ), [data.theme]);

  return (
    <div className={'app-shell kids-experience theme-' + data.theme + ' mobile-designed-screen'}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><span>Z</span></div>
          <div><strong>Projeto Zero</strong><small>seu cantinho criativo</small></div>
        </div>
        <div className="sidebar-label">MEU ESPAÇO</div>
        <nav className="main-nav" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => (
            <button type="button" key={item.id} className={'nav-item ' + (activeView === item.id ? 'active' : '')} onClick={() => setActiveView(item.id)}>
              <span className="nav-icon">{item.icon}</span><span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-parent-area"><button type="button" className={activeView === 'parents' ? 'active' : ''} onClick={() => setActiveView('parents')}><span aria-hidden="true">⚙</span><span>Área dos responsáveis</span></button></div>
        <div className="sidebar-finance-area"><button type="button" className={activeView === 'finance' ? 'active' : ''} onClick={() => setActiveView('finance')}><span aria-hidden="true">R$</span><span>Financeiro</span></button></div>
        <div className="sidebar-bottom">
          <span className="local-indicator"></span>
          <div><strong>{savedLabel}</strong><small>neste aparelho</small></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="finance-mobile-header mobile-page-header">
          <button type="button" className="finance-mobile-back" onClick={() => setMobileMenuOpen((open) => !open)} aria-label="Abrir menu">☰</button>
          <div className="finance-mobile-brand">
            <span className="brand-mark">Z</span>
            <span><strong>Projeto Zero</strong><small>{currentNav.label}</small></span>
          </div>
          <button type="button" className="finance-mobile-home" onClick={() => setActiveView('overview')} aria-label="Início">⌂</button>
        </header>
        <div className="theme-atmosphere" aria-hidden="true">
          {themeScenery}
          <span className="atmosphere-leaf leaf-one">❧</span>
          <span className="atmosphere-leaf leaf-two">❦</span>
          <span className="atmosphere-leaf leaf-three">❧</span>
          <span className="atmosphere-leaf leaf-four">❀</span>
          <span className="atmosphere-leaf leaf-five">❧</span>
          <span className="atmosphere-leaf leaf-six">❦</span>
          <span className="atmosphere-leaf leaf-seven">❧</span>
          <span className="atmosphere-leaf leaf-eight">❀</span>
          <span className="atmosphere-ornament ornament-one">୨୧</span>
          <span className="atmosphere-ornament ornament-two">✧</span>
          <span className="atmosphere-ornament ornament-three">❦</span>
          <span className="atmosphere-ornament ornament-four">◇</span>
        </div>
        <header className="topbar">
          <div className="breadcrumbs"><span>Meu espaço</span><span className="crumb-separator">/</span><strong>{currentNav.label}</strong></div>
          <div className="topbar-actions">
            <span className="save-status"><i></i>{savedLabel}</span>
            <button className="install-top-button" onClick={installApp} disabled={isInstalled}>{isInstalled ? 'Instalado' : 'Instalar app'}</button>
          </div>
        </header>
        <div className="page-content">
          <div className="page-heading">
            <div><span className="eyebrow">PROJETO ZERO</span><h1>{currentNav.label}</h1><p>{activeView === 'overview' ? 'Seu cantinho para organizar, criar e guardar suas ideias.' : activeView === 'parents' ? 'Configurações e ferramentas para adultos.' : activeView === 'finance' ? 'Acompanhe receitas, despesas e limites do seu planejamento.' : 'Escolha, explore e faça no seu ritmo.'}</p></div>
            <ThemeMotif className="page-heading-motif" />
          </div>
          {renderView()}
        </div>
        <footer className="app-footer"><span>Projeto Zero · versão de teste pessoal</span><span>Seus dados ficam neste aparelho</span></footer>
        {mobileMenuOpen && <div className="mobile-menu-drawer" role="dialog" aria-label="Todas as seções">
          <div className="mobile-menu-title"><strong>Meu espaço</strong><button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Fechar menu">×</button></div>
          {NAV_ITEMS.map((item) => <button type="button" key={item.id} className={activeView === item.id ? 'active' : ''} onClick={() => { setActiveView(item.id); setMobileMenuOpen(false); setMobileRadialOpen(false); }}><span>{item.icon}</span>{item.label}<span className="mobile-menu-arrow">›</span></button>)}
          <div className="mobile-menu-parent-divider"></div>
          <button type="button" className={'mobile-menu-parent-link' + (activeView === 'parents' ? ' active' : '')} onClick={() => { setActiveView('parents'); setMobileMenuOpen(false); setMobileRadialOpen(false); }}><span>⚙</span>Área dos responsáveis<span className="mobile-menu-arrow">›</span></button>
          <button type="button" className={'mobile-menu-finance-link' + (activeView === 'finance' ? ' active' : '')} onClick={() => { setActiveView('finance'); setMobileMenuOpen(false); setMobileRadialOpen(false); }}><span>R$</span>Financeiro<span className="mobile-menu-arrow">›</span></button>
        </div>}
        {mobileRadialOpen && <button type="button" className="mobile-radial-backdrop" aria-label="Fechar menu Mais" onClick={() => setMobileRadialOpen(false)} />}
        <div className={'mobile-radial-menu' + (mobileRadialOpen ? ' is-open' : '')} role="menu" aria-label="Mais opções" aria-hidden={!mobileRadialOpen}>
          <button type="button" role="menuitem" className="mobile-radial-item radial-overview" tabIndex={mobileRadialOpen ? 0 : -1} onClick={() => { setActiveView('overview'); setMobileRadialOpen(false); }}><span>⌂</span><small>Início</small></button>
          <button type="button" role="menuitem" className="mobile-radial-item radial-notes" tabIndex={mobileRadialOpen ? 0 : -1} onClick={() => { setActiveView('notes'); setMobileRadialOpen(false); }}><span>✎</span><small>Diário e caderno</small></button>
          <button type="button" role="menuitem" className="mobile-radial-item radial-finance" tabIndex={mobileRadialOpen ? 0 : -1} onClick={() => { setActiveView('themes'); setMobileRadialOpen(false); }}><span>✿</span><small>Temas</small></button>
          <button type="button" role="menuitem" className="mobile-radial-item radial-appearance" tabIndex={mobileRadialOpen ? 0 : -1} onClick={() => { setActiveView('parents'); setMobileRadialOpen(false); }}><span>⚙</span><small>Responsáveis</small></button>
        </div>
      </main>
        <nav className="finance-mobile-bottom-nav mobile-app-bottom-nav" aria-label="Navegação do celular">
          <button type="button" className={activeView === 'agenda' ? 'active' : ''} onClick={() => { setActiveView('agenda'); setMobileMenuOpen(false); setMobileRadialOpen(false); }} aria-label="Agenda"><span>▦</span><small>Agenda</small></button>
          <button type="button" className={activeView === 'tasks' ? 'active' : ''} onClick={() => { setActiveView('tasks'); setMobileMenuOpen(false); setMobileRadialOpen(false); }} aria-label="Tarefas"><span>✓</span><small>Tarefas</small></button>
          <button type="button" className={'finance-mobile-add radial-menu-trigger' + (mobileRadialOpen ? ' is-open' : '')} aria-haspopup="menu" aria-expanded={mobileRadialOpen} onClick={() => { setMobileMenuOpen(false); setMobileRadialOpen((open) => !open); }} aria-label={mobileRadialOpen ? 'Fechar Mais' : 'Mais'}><span>{mobileRadialOpen ? '×' : '＋'}</span><small>{mobileRadialOpen ? 'Fechar' : 'Mais'}</small></button>
          <button type="button" className={activeView === 'habits' ? 'active' : ''} onClick={() => { setActiveView('habits'); setMobileMenuOpen(false); setMobileRadialOpen(false); }} aria-label="Hábitos"><span>❧</span><small>Rotinas</small></button>
          <button type="button" className={activeView === 'goals' ? 'active' : ''} onClick={() => { setActiveView('goals'); setMobileMenuOpen(false); setMobileRadialOpen(false); }} aria-label="Metas"><span>↗</span><small>Conquistas</small></button>
        </nav>
    </div>
  );
}

export default App;
 }
        : NAV_ITEMS[0]);
  const editingEvent = data.events.find((item) => item.id === editingEventId) || null;
  const financeMonthTransactions = data.transactions.filter((item) => item.date?.startsWith(financeMonth));
  const financeMonthlyIncome = financeMonthTransactions
    .filter((item) => item.kind === 'income')
    .reduce((sum, item) => sum + Number(item.amount), 0);
  const financeMonthlyExpenses = financeMonthTransactions
    .filter((item) => item.kind === 'expense')
    .reduce((sum, item) => sum + Number(item.amount), 0);
  const financeMonthBudgets = (data.budgets || []).filter((item) => item.month === financeMonth);
  const filteredNotes = useMemo(() => {
    const query = noteSearch.trim().toLocaleLowerCase('pt-BR');
    if (!query) return data.notes;
    return data.notes.filter((note) =>
      (note.title + ' ' + note.body).toLocaleLowerCase('pt-BR').includes(query)
    );
  }, [data.notes, noteSearch]);

  const updateDiaryEntry = (date, changes) => {
    updateList('diaryEntries', (items) => {
      const existing = items.find((entry) => entry.date === date);
      if (existing) return items.map((entry) => entry.date === date
        ? { ...entry, ...changes, updatedAt: new Date().toISOString() }
        : entry
      );
      return [{
        id: makeId(),
        date,
        title: 'Meu dia',
        body: '',
        strokes: [],
        images: [],
        paper: 'lined',
        coloringPage: null,
        imageLayout: 'objects',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...changes
      }, ...items];
    });
  };

  const createNotebook = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('notebookTitle') || '').trim();
    if (!title) return;
    const page = {
      id: makeId(),
      title: 'Primeira página',
      body: '',
      strokes: [],
      images: [],
      imageLayout: 'objects',
      paper: 'lined',
      coloringPage: null,
      createdAt: new Date().toISOString()
    };
    const notebook = {
      id: makeId(),
      title,
      createdAt: new Date().toISOString(),
      pages: [page]
    };
    updateList('notebooks', (items) => [notebook, ...items]);
    setSelectedNotebookId(notebook.id);
    setSelectedNotebookPageId(page.id);
    event.currentTarget.reset();
  };

  const addNotebookPage = (notebookId) => {
    const page = {
      id: makeId(),
      title: 'Nova página',
      body: '',
      strokes: [],
      images: [],
      imageLayout: 'objects',
      paper: 'lined',
      coloringPage: null,
      createdAt: new Date().toISOString()
    };
    updateList('notebooks', (items) => items.map((notebook) => notebook.id === notebookId
      ? { ...notebook, pages: [...(notebook.pages || []), page] }
      : notebook
    ));
    setSelectedNotebookPageId(page.id);
  };

  const updateNotebookPage = (notebookId, pageId, changes) => {
    updateList('notebooks', (items) => items.map((notebook) => notebook.id === notebookId
      ? {
          ...notebook,
          pages: (notebook.pages || []).map((page) => page.id === pageId ? { ...page, ...changes, updatedAt: new Date().toISOString() } : page)
        }
      : notebook
    ));
  };

  const updateNotebook = (notebookId, changes) => {
    updateList('notebooks', (items) => items.map((notebook) => notebook.id === notebookId ? { ...notebook, ...changes, updatedAt: new Date().toISOString() } : notebook));
  };

  const deleteNotebook = (notebookId) => {
    const notebook = data.notebooks.find((item) => item.id === notebookId);
    if (!notebook || !window.confirm('Excluir o caderno “' + notebook.title + '” e todas as páginas dele?')) return;
    const remaining = data.notebooks.filter((item) => item.id !== notebookId);
    updateList('notebooks', remaining);
    if (selectedNotebookId === notebookId) {
      setSelectedNotebookId(remaining[0]?.id || null);
      setSelectedNotebookPageId(remaining[0]?.pages?.[0]?.id || null);
    }
  };

  const deleteNotebookPage = (notebookId, pageId) => {
    const notebook = data.notebooks.find((item) => item.id === notebookId);
    if (!notebook || (notebook.pages || []).length <= 1) {
      alert('Cada caderno precisa manter pelo menos uma página. Para remover a última, exclua o caderno.');
      return;
    }
    if (!window.confirm('Excluir esta página e todo o conteúdo dela?')) return;
    const pages = (notebook.pages || []).filter((page) => page.id !== pageId);
    updateList('notebooks', (items) => items.map((item) => item.id === notebookId ? { ...item, pages } : item));
    if (selectedNotebookPageId === pageId) setSelectedNotebookPageId(pages[0]?.id || null);
  };


  const duplicateNotebookPage = (notebookId, pageId) => {
    const notebook = data.notebooks.find((item) => item.id === notebookId);
    const source = notebook?.pages?.find((item) => item.id === pageId);
    if (!notebook || !source) return;
    const copy = {
      ...source,
      id: makeId(),
      title: (source.title || 'Página') + ' (cópia)',
      strokes: JSON.parse(JSON.stringify(source.strokes || [])),
      images: (source.images || []).map((image) => ({ ...image, id: makeId() })),
      imageLayout: 'objects',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    updateList('notebooks', (items) => items.map((item) => {
      if (item.id !== notebookId) return item;
      const pages = [...(item.pages || [])];
      const index = pages.findIndex((page) => page.id === pageId);
      pages.splice(index + 1, 0, copy);
      return { ...item, pages };
    }));
    setSelectedNotebookPageId(copy.id);
  };

  const moveNotebookPage = (notebookId, pageId, offset) => {
    updateList('notebooks', (items) => items.map((notebook) => {
      if (notebook.id !== notebookId) return notebook;
      const pages = [...(notebook.pages || [])];
      const index = pages.findIndex((page) => page.id === pageId);
      const target = index + offset;
      if (index < 0 || target < 0 || target >= pages.length) return notebook;
      [pages[index], pages[target]] = [pages[target], pages[index]];
      return { ...notebook, pages };
    }));
  };

  const exportDiaryPage = (date) => {
    const entry = data.diaryEntries.find((item) => item.date === date) || {
      date, title: 'Meu dia', body: '', strokes: [], images: [], imageLayout: 'objects', paper: 'lined'
    };
    exportNotebookPdf('Diário pessoal', [entry]);
  };

  const exportFreeNotebook = (notebookId) => {
    const notebook = data.notebooks.find((item) => item.id === notebookId);
    if (!notebook) return;
    exportNotebookPdf(notebook.title || 'Meu caderno', notebook.pages || []);
  };

  const openDiaryForDate = (date) => {
    setDiaryDate(date);
    setSelectedDate(date);
    setNotebookMode('diary');
    setActiveView('notes');
    setMobileMenuOpen(false);
    setMobileRadialOpen(false);
  };

  const addTask = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    if (!title) return;
    const category = taskCategory === 'Outra'
      ? String(form.get('categoryCustom') || '').trim() || 'Pessoal'
      : taskCategory;
    updateList('tasks', (items) => [{
      id: makeId(),
      title,
      dueDate: String(form.get('dueDate') || ''),
      priority: taskPriority,
      category,
      done: false,
      createdAt: new Date().toISOString()
    }, ...items]);
    event.currentTarget.reset();
    setTaskPriority('normal');
    setTaskCategory('Pessoal');
    setTaskCustomCategory('');
  };

  const addEvent = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    if (!title) return;
    const date = String(form.get('date') || selectedDate || TODAY);
    const rawReminder = Number(form.get('reminderMinutes'));
    const changes = {
      title,
      date,
      time: String(form.get('time') || ''),
      location: String(form.get('location') || '').trim(),
      reminderMinutes: Number.isFinite(rawReminder) && rawReminder >= 0 ? rawReminder : null,
      remindedAt: null
    };
    updateList('events', (items) => {
      const next = editingEventId
        ? items.map((item) => item.id === editingEventId ? { ...item, ...changes, updatedAt: new Date().toISOString() } : item)
        : [{ id: makeId(), ...changes, createdAt: new Date().toISOString() }, ...items];
      return next.sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
    });
    setEditingEventId(null);
    setSelectedDate(date);
    setAgendaMonth(date.slice(0, 7));
    setAgendaWeekStart(getAgendaWeekStart(date));
    event.currentTarget.reset();
  };

  const addHabit = (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const title = String(form.get('title') || '').trim();
    if (!title) return;
    if (habitFrequency === 'Semanal' && weeklyHabitDays.length === 0) {
      alert('Escolha pelo menos um dia da semana para o hábito semanal.');
      return;
    }
    if (habitFrequency === 'Personalizada' && customHabitOccurrences.length === 0) {
      alert('Escolha pelo menos uma data e um horário no calendário.');
      return;
    }
    updateList('habits', (items) => [{
      id: makeId(),
      title,
      frequency: habitFrequency,
      time: habitFrequency === 'Personalizada' ? '' : (habitTime || ''),
      days: habitFrequency === 'Semanal' ? [...weeklyHabitDays].sort((x, y) => x - y) : [],
      customOccurrences: habitFrequency === 'Personalizada'
        ? [...customHabitOccurrences].sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time))
        : [],
      completedDates: []
    }, ...items]);
    formElement.reset();
    setHabitFrequency('Diário');
    setHabitTime('');
    setWeeklyHabitDays([]);
    setCustomHabitDate(TODAY);
    setCustomHabitTime('');
    setCustomHabitOccurrences([]);
  };

  const addGoal = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    if (!title) return;
    updateList('goals', (items) => [{
      id: makeId(),
      title,
      targetDate: String(form.get('targetDate') || ''),
      progress: 0
    }, ...items]);
    event.currentTarget.reset();
  };

  const saveNote = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    const body = String(form.get('body') || '').trim();
    if (!title && !body) return;
    if (editingNoteId) {
      updateList('notes', (items) => items.map((note) => note.id === editingNoteId
        ? { ...note, title: title || 'Anotação sem título', body, updatedAt: new Date().toISOString() }
        : note
      ));
      setEditingNoteId(null);
    } else {
      updateList('notes', (items) => [{
        id: makeId(),
        title: title || 'Anotação sem título',
        body,
        createdAt: new Date().toISOString()
      }, ...items]);
    }
    event.currentTarget.reset();
  };

  const addTransaction = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const amount = Number(form.get('amount'));
    const category = financeCategory === 'Outra'
      ? String(form.get('categoryCustom') || '').trim() || 'Geral'
      : financeCategory || 'Geral';
    const description = String(form.get('description') || '').trim() || category;
    if (!Number.isFinite(amount) || amount <= 0) return;
    updateList('transactions', (items) => [{
      id: makeId(),
      description,
      amount: Math.round(amount * 100) / 100,
      kind: financeKind,
      category,
      date: String(form.get('date') || TODAY)
    }, ...items].sort((a, b) => b.date.localeCompare(a.date)));
    event.currentTarget.reset();
    setFinanceKind('expense');
    setFinanceCategory('');
    setFinanceCustomCategory('');
  };

  const saveTask = (event, task) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    if (!title) return;
    updateList('tasks', (items) => items.map((item) => item.id === task.id ? {
      ...item,
      title,
      dueDate: String(form.get('dueDate') || ''),
      priority: String(form.get('priority') || 'normal'),
      category: String(form.get('category') || 'Pessoal').trim() || 'Pessoal',
      updatedAt: new Date().toISOString()
    } : item));
    setEditingTaskId(null);
  };

  const saveBudget = (event) => {
    event.preventDefault();
    const amount = Number(budgetAmount);
    if (!budgetCategory || !Number.isFinite(amount) || amount <= 0) {
      alert('Informe uma categoria e um limite mensal válido.');
      return;
    }
    updateList('budgets', (items) => {
      const existing = items.find((item) => item.month === financeMonth && item.category === budgetCategory);
      if (existing) return items.map((item) => item.id === existing.id ? { ...item, amount: Math.round(amount * 100) / 100 } : item);
      return [{ id: makeId(), month: financeMonth, category: budgetCategory, amount: Math.round(amount * 100) / 100 }, ...items];
    });
    setBudgetAmount('');
  };

  const enableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationPermission('unsupported');
      return;
    }
    try {
      const permission = await window.Notification.requestPermission();
      setNotificationPermission(permission);
    } catch (error) {
      console.warn('Não foi possível solicitar permissão para lembretes:', error);
      setNotificationPermission('denied');
    }
  };

  const toggleTask = (id) => updateList('tasks', (items) =>
    items.map((task) => task.id === id ? { ...task, done: !task.done } : task)
  );

  const toggleHabit = (id) => updateList('habits', (items) => items.map((habit) => {
    if (habit.id !== id) return habit;
    const dates = habit.completedDates || [];
    if (habit.frequency === 'Semanal') {
      const currentWeek = getWeekKey(TODAY);
      const completedThisWeek = dates.some((date) => getWeekKey(date) === currentWeek);
      return {
        ...habit,
        completedDates: completedThisWeek
          ? dates.filter((date) => getWeekKey(date) !== currentWeek)
          : [...dates, TODAY]
      };
    }
    const completedToday = dates.includes(TODAY);
    return {
      ...habit,
      completedDates: completedToday ? dates.filter((date) => date !== TODAY) : [...dates, TODAY]
    };
  }));

  const changeGoalProgress = (id, progress) => updateList('goals', (items) =>
    items.map((goal) => goal.id === id ? { ...goal, progress: Number(progress) } : goal)
  );

  const removeItem = (key, id) => {
    if (!window.confirm('Excluir este item?')) return;
    updateList(key, (items) => items.filter((item) => item.id !== id));
    if (key === 'notes' && editingNoteId === id) setEditingNoteId(null);
    if (key === 'events' && editingEventId === id) setEditingEventId(null);
    if (key === 'tasks' && editingTaskId === id) setEditingTaskId(null);
  };

  const exportData = () => {
    const payload = {
      product: 'Projeto Zero',
      formatVersion: 2,
      exportedAt: new Date().toISOString(),
      data
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'projeto-zero-backup-' + TODAY + '.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const importData = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const imported = parsed.data || parsed;
      const valid = imported && ['tasks', 'events', 'habits', 'goals', 'notes', 'diaryEntries', 'notebooks', 'transactions', 'budgets']
        .every((key) => Array.isArray(imported[key] || []));
      if (!valid) throw new Error('Formato de backup não reconhecido.');
      if (!window.confirm('Importar este backup e substituir os dados atuais deste aparelho?')) return;
      setData({ ...INITIAL_DATA, ...imported, theme: normalizeTheme(imported.theme), diaryEntries: normalizeDiaryCollection(imported.diaryEntries), notebooks: normalizeNotebookCollection(imported.notebooks) });
      setActiveView('overview');
      alert('Backup importado.');
    } catch (error) {
      alert('Não foi possível importar: ' + error.message);
    } finally {
      event.target.value = '';
    }
  };

  const resetData = () => {
    const confirmed = window.confirm('Isso apagará todos os dados locais do Projeto Zero neste aparelho. Exporte um backup antes. Deseja continuar?');
    if (!confirmed) return;
    setData(INITIAL_DATA);
    setActiveView('overview');
    setEditingNoteId(null);
  };

  const handleParentPinSubmit = async (event) => {
    event.preventDefault();
    if (parentPinBusy) return;

    const pin = parentPinInput.trim();
    if (!/^\d{6,12}$/.test(pin)) {
      setParentPinMessage('Use um PIN numérico de 6 a 12 dígitos.');
      return;
    }
    if (!parentPinRecord && pin !== parentPinConfirm.trim()) {
      setParentPinMessage('Os dois códigos não são iguais. Confira e tente novamente.');
      return;
    }

    setParentPinBusy(true);
    setParentPinMessage('');
    try {
      if (parentPinRecord) {
        const valid = await verifyParentPin(pin, parentPinRecord);
        if (!valid) {
          setParentPinMessage('PIN incorreto. Confira o código e tente novamente.');
          return;
        }
      } else {
        const record = await createParentPinRecord(pin);
        localStorage.setItem(PARENT_PIN_STORAGE_KEY, JSON.stringify(record));
        setParentPinRecord(record);
      }
      setParentUnlocked(true);
      setParentPinInput('');
      setParentPinConfirm('');
      setParentPinMessage('');
    } catch (error) {
      setParentPinMessage(error?.message || 'Não foi possível configurar ou verificar o PIN.');
    } finally {
      setParentPinBusy(false);
    }
  };

  const handleParentPinChange = async (event) => {
    event.preventDefault();
    if (parentPinChangeBusy || !parentPinRecord) return;

    const currentPin = parentPinCurrent.trim();
    const nextPin = parentPinNext.trim();
    const confirmation = parentPinNextConfirm.trim();

    if (!/^\d{6,12}$/.test(currentPin) || !/^\d{6,12}$/.test(nextPin)) {
      setParentPinChangeMessage('Use códigos numéricos de 6 a 12 dígitos.');
      return;
    }
    if (nextPin !== confirmation) {
      setParentPinChangeMessage('O novo PIN e a confirmação não são iguais.');
      return;
    }
    if (currentPin === nextPin) {
      setParentPinChangeMessage('Escolha um PIN diferente do atual.');
      return;
    }

    setParentPinChangeBusy(true);
    setParentPinChangeMessage('');
    try {
      const valid = await verifyParentPin(currentPin, parentPinRecord);
      if (!valid) {
        setParentPinChangeMessage('O PIN atual está incorreto.');
        return;
      }
      const nextRecord = await createParentPinRecord(nextPin);
      localStorage.setItem(PARENT_PIN_STORAGE_KEY, JSON.stringify(nextRecord));
      setParentPinRecord(nextRecord);
      setParentPinCurrent('');
      setParentPinNext('');
      setParentPinNextConfirm('');
      setParentPinChangeMessage('PIN atualizado neste aparelho.');
      setParentPinChangeOpen(false);
    } catch (error) {
      setParentPinChangeMessage(error?.message || 'Não foi possível alterar o PIN.');
    } finally {
      setParentPinChangeBusy(false);
    }
  };

  const installApp = async () => {
    if (!installPrompt) {
      alert('No celular, abra o menu do navegador e escolha “Instalar aplicativo” ou “Adicionar à tela inicial”, caso essa opção esteja disponível.');
      return;
    }
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const renderOverview = () => (
    <>
      <div className="welcome-card kids-welcome-card">
        <div>
          <span className="eyebrow">SEU CANTINHO CRIATIVO</span>
          <h2>{greeting()}!</h2>
          <p>Vamos organizar suas ideias, cuidar das tarefas e criar algo legal hoje?</p>
          <span className="welcome-date">{new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(clock)}</span>
        </div>
        <div className="welcome-art" aria-hidden="true">
          {data.theme === 'football-club' ? (
            <div className="football-hero-illustration">
              <span className="football-hero-label">FOOTBALL CLUB</span>
              <svg viewBox="0 0 190 132" role="presentation">
                <path className="football-hero-stands" d="M12 56V39Q95 -8 178 39V56M20 48Q95 4 170 48M28 57Q95 20 162 57" />
                <path className="football-hero-lights" d="M25 27L17 18M31 23L29 11M165 27L173 18M159 23L161 11" />
                <g className="football-hero-scoreboard"><rect x="70" y="22" width="50" height="24" rx="4" /><path d="M82 29V39M108 29V39M94 28V40" /><circle cx="94" cy="34" r="1.5" /></g>
                <path className="football-hero-pitch" d="M25 112L42 67H148L165 112Z" />
                <path className="football-hero-pitch-lines" d="M95 67V112M70 112A25 25 0 0 1 120 112M42 67H148" />
                <g className="football-hero-ball"><circle cx="126" cy="78" r="20" /><path d="M126 66L137 73L133 86H119L115 73Z" /><path d="M126 66V58M137 73L146 69M133 86L141 96M119 86L111 96M115 73L106 69" /></g>
                <path className="football-hero-corner" d="M31 60V48M159 60V48M31 48L43 52M159 48L147 52" />
              </svg>
              <span className="football-hero-caption">JOGO · PAIXÃO · CONQUISTA</span>
            </div>
          ) : (
            <>
              <span className="art-circle art-circle-one"></span>
              <span className="art-circle art-circle-two"></span>
              <ThemeMotif className="welcome-theme-motif" />
            </>
          )}
        </div>
      </div>
      <div className="stats-grid kids-stats-grid">
        <div className="stat-card"><span className="stat-label">Tarefas por fazer</span><strong>{activeTasks.length}</strong><span className="stat-foot">um passo de cada vez</span></div>
        <div className="stat-card"><span className="stat-label">Coisas marcadas hoje</span><strong>{todayEvents.length}</strong><span className="stat-foot">na sua agenda</span></div>
        <div className="stat-card"><span className="stat-label">Rotinas feitas</span><strong>{completedHabits.length}<small> / {data.habits.length}</small></strong><span className="stat-foot">no seu ritmo</span></div>
        <div className="stat-card"><span className="stat-label">Páginas criadas</span><strong>{createdPagesCount}</strong><span className="stat-foot">no diário e caderno</span></div>
      </div>
      <div className="dashboard-grid kids-dashboard-grid">
        <Panel title="Próximas tarefas" description="Veja o que você escolheu fazer." action={<button className="text-button" onClick={() => setActiveView('tasks')}>Ver tarefas</button>}>
          {activeTasks.length === 0 ? <EmptyState title="Tudo começa com uma ideia" message="Adicione uma tarefa pequena para organizar seu dia." /> : (
            <div className="item-list">{activeTasks.slice(0, 4).map((task) => (
              <div className="task-row" key={task.id}><button className="check-button" aria-label="Marcar tarefa como concluída" onClick={() => toggleTask(task.id)}></button><div className="item-copy"><strong>{task.title}</strong><span>{task.dueDate ? 'Para ' + formatDate(task.dueDate) : 'Sem data marcada'}</span></div></div>
            ))}</div>
          )}
        </Panel>
        <Panel title="O que vem por aí?" description="Seus compromissos de hoje." action={<button className="text-button" onClick={() => setActiveView('agenda')}>Abrir agenda</button>}>
          {todayEvents.length === 0 ? <EmptyState title="Nenhum compromisso por enquanto" message="Quando tiver uma atividade marcada, ela vai aparecer aqui." /> : (
            <div className="item-list">{todayEvents.slice(0, 4).map((item) => (
              <div className="event-row" key={item.id}><div className="event-time">{item.time || 'Hoje'}</div><div className="item-copy"><strong>{item.title}</strong><span>{formatDate(item.date, { day: 'numeric', month: 'long' })}</span></div></div>
            ))}</div>
          )}
        </Panel>
      </div>
      <section className="kids-quick-actions" aria-label="Atalhos">
        <button type="button" className="kids-quick-action" onClick={() => setActiveView('tasks')}><span className="kids-quick-icon">✓</span><strong>Organizar tarefas</strong><small>Escolha seu próximo passo</small></button>
        <button type="button" className="kids-quick-action" onClick={() => { setNotebookMode('free'); setActiveView('notes'); }}><span className="kids-quick-icon">✎</span><strong>Desenhar e criar</strong><small>Abra o caderno livre e os desenhos</small></button>
        <button type="button" className="kids-quick-action" onClick={() => setActiveView('themes')}><span className="kids-quick-icon">✿</span><strong>Escolher um tema</strong><small>Deixe seu espaço com a sua cara</small></button>
      </section>
    </>
  );

  const changeAgendaDate = (value) => {
    if (!value) return;
    setSelectedDate(value);
    setAgendaMonth(value.slice(0, 7));
    const nextWeekStart = getAgendaWeekStart(value);
    if (nextWeekStart !== agendaWeekStart) setAgendaWeekStart(nextWeekStart);
  };

  const moveAgendaWeek = (offset) => {
    const nextWeekStart = shiftIsoDate(agendaWeekStart, offset * 7);
    const nextSelectedDate = shiftIsoDate(selectedDate, offset * 7);
    setAgendaWeekStart(nextWeekStart);
    setSelectedDate(nextSelectedDate);
    setAgendaMonth(nextSelectedDate.slice(0, 7));
  };

  const moveAgendaMonth = (offset) => {
    const nextMonth = moveHabitCalendarMonth(agendaMonth, offset);
    const nextDate = nextMonth + '-01';
    setAgendaMonth(nextMonth);
    setSelectedDate(nextDate);
    setAgendaWeekStart(getAgendaWeekStart(nextDate));
  };

  const renderAgenda = () => {
    const dayEvents = data.events.filter((item) => item.date === selectedDate)
      .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    return (
      <>
        <div className="agenda-view-switch" role="group" aria-label="Visualização da agenda">
          <button type="button" className={agendaMode === 'week' ? 'selected' : ''} aria-pressed={agendaMode === 'week'} onClick={() => setAgendaMode('week')}>Semana</button>
          <button type="button" className={agendaMode === 'month' ? 'selected' : ''} aria-pressed={agendaMode === 'month'} onClick={() => setAgendaMode('month')}>Mês</button>
        </div>
        <div className="agenda-week-toolbar">
          <button type="button" onClick={() => agendaMode === 'month' ? moveAgendaMonth(-1) : moveAgendaWeek(-1)} aria-label={agendaMode === 'month' ? 'Mês anterior' : 'Semana anterior'}>‹</button>
          <strong>{agendaMode === 'month' ? agendaMonthInfo.label : agendaWeekLabel}</strong>
          <button type="button" onClick={() => agendaMode === 'month' ? moveAgendaMonth(1) : moveAgendaWeek(1)} aria-label={agendaMode === 'month' ? 'Próximo mês' : 'Próxima semana'}>›</button>
          <button type="button" className="agenda-today-button" onClick={() => changeAgendaDate(TODAY)}>Hoje</button>
        </div>
        {agendaMode === 'week' ? (
          <div className="agenda-date-rail" aria-label="Escolher dia da agenda">
            {agendaDays.map((day) => {
              const hasDiary = data.diaryEntries.some((entry) => entry.date === day.iso);
              const eventCount = data.events.filter((event) => event.date === day.iso).length;
              return (
                <button type="button" key={day.iso} className={(selectedDate === day.iso ? 'selected' : '') + (hasDiary ? ' has-diary' : '') + (eventCount ? ' has-events' : '')} aria-pressed={selectedDate === day.iso} aria-label={day.weekday + ' ' + day.day + (eventCount ? ', ' + eventCount + ' compromissos' : '') + (hasDiary ? ', com registro no diário' : '')} onClick={() => changeAgendaDate(day.iso)}>
                  <small>{day.weekday}</small><strong>{day.day}</strong>{eventCount > 0 && <span className="agenda-event-count">{eventCount}</span>}{hasDiary && <span className="agenda-diary-dot" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="agenda-month-calendar" aria-label="Calendário mensal">
            <div className="agenda-month-weekdays">{HABIT_CALENDAR_WEEKDAYS.map((day) => <span key={day.value}>{day.short}</span>)}</div>
            <div className="agenda-month-days">
              {agendaMonthCells.map((date, index) => {
                if (!date) return <span className="agenda-month-empty" key={'empty-' + index} />;
                const eventCount = data.events.filter((event) => event.date === date).length;
                const hasDiary = data.diaryEntries.some((entry) => entry.date === date);
                const today = date === TODAY;
                return (
                  <button
                    type="button"
                    key={date}
                    className={'agenda-month-day' + (selectedDate === date ? ' selected' : '') + (today ? ' is-today' : '') + (eventCount ? ' has-events' : '') + (hasDiary ? ' has-diary' : '')}
                    aria-pressed={selectedDate === date}
                    aria-label={formatDate(date, { day: 'numeric', month: 'long', year: 'numeric' }) + (eventCount ? ', ' + eventCount + ' compromissos' : '') + (hasDiary ? ', com diário' : '')}
                    onClick={() => changeAgendaDate(date)}
                  >
                    <span>{Number(date.slice(-2))}</span>
                    {eventCount > 0 && <i>{eventCount}</i>}
                    {hasDiary && <b aria-hidden="true">•</b>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <div className="agenda-diary-bridge">
          <div><strong>{data.diaryEntries.some((entry) => entry.date === selectedDate) ? 'Você já tem um registro neste dia' : 'Guarde uma lembrança deste dia'}</strong><span>{formatDate(selectedDate, { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
          <button type="button" onClick={() => openDiaryForDate(selectedDate)}>{data.diaryEntries.some((entry) => entry.date === selectedDate) ? 'Abrir diário' : 'Escrever no diário'} <span aria-hidden="true">↗</span></button>
        </div>
        <Panel title={editingEvent ? 'Editar compromisso' : 'Novo compromisso'} description={editingEvent ? 'Atualize os dados deste compromisso.' : 'Guarde um horário importante.'} className="mobile-create-panel mobile-agenda-compose">
          <form key={editingEvent?.id || 'new-event'} className="entry-form" onSubmit={addEvent}>
            <Field label="O que você tem marcado?"><input name="title" defaultValue={editingEvent?.title || ''} maxLength="100" placeholder="Ex.: Aula de música, treino, passeio..." required /></Field>
            <div className="agenda-date-time-fields">
              <Field label="Data"><input name="date" type="date" value={selectedDate} onChange={(event) => changeAgendaDate(event.target.value)} required /></Field>
              <Field label="Horário"><input name="time" type="time" defaultValue={editingEvent?.time || ''} /></Field>
            </div>
            <input type="hidden" name="location" value={editingEvent?.location || ''} />
            <Field label="Lembrete (opcional)">
              <select name="reminderMinutes" defaultValue={editingEvent && editingEvent.reminderMinutes != null ? String(editingEvent.reminderMinutes) : '-1'}>
                <option value="-1">Sem lembrete</option>
                <option value="0">No horário</option>
                <option value="15">15 minutos antes</option>
              </select>
            </Field>
            <div className="form-actions">
              <FormButton>{editingEvent ? 'Salvar alterações' : 'Salvar compromisso'}</FormButton>
              {editingEvent && <button type="button" className="button button-secondary" onClick={() => setEditingEventId(null)}>Cancelar</button>}
            </div>
            {notificationPermission !== 'granted' && <small className="agenda-reminder-note">Os lembretes precisam ser ativados por um responsável na Área dos responsáveis. Eles funcionam neste aparelho.</small>}
          </form>
        </Panel>
        <Panel title="Seus compromissos" description="Toque em um dia para ver o que está marcado." className="mobile-agenda-list"
          action={<Field label="Data selecionada"><input type="date" value={selectedDate} onChange={(event) => changeAgendaDate(event.target.value)} /></Field>}>
          {dayEvents.length === 0 ? <EmptyState title="Nenhum compromisso nesta data" message="Use o formulário acima para adicionar um." /> : (
            <div className="item-list">
              {dayEvents.map((item) => (
                <div className="event-row event-row-large" key={item.id}>
                  <div className="event-time">{item.time || 'Dia todo'}</div>
                  <div className="item-copy"><strong>{item.title}</strong><span>{formatDate(item.date, { day: 'numeric', month: 'long', year: 'numeric' })}{item.reminderMinutes != null && item.reminderMinutes >= 0 ? ' · Com lembrete' : ''}</span></div>
                  <button className="icon-button" onClick={() => { setSelectedDate(item.date); setAgendaMonth(item.date.slice(0, 7)); setAgendaWeekStart(getAgendaWeekStart(item.date)); setEditingEventId(item.id); }} aria-label="Editar compromisso">✎</button>
                  <button className="icon-button" onClick={() => removeItem('events', item.id)} aria-label="Excluir compromisso">×</button>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </>
    );
  };

  const renderTasks = () => (
    <>
      <Panel title="O que você quer fazer?" description="Escolha uma coisa de cada vez. Você pode adicionar uma data se quiser." className="mobile-create-panel mobile-task-compose">
        <form className="entry-form kids-simple-form" onSubmit={addTask}>
          <Field label="Minha tarefa"><input name="title" maxLength="100" placeholder="Ex.: Ler um capítulo ou arrumar a mochila..." required /></Field>
          <Field label="Quando? (opcional)"><input name="dueDate" type="date" /></Field>
          <FormButton>＋ Adicionar tarefa</FormButton>
        </form>
      </Panel>
      <Panel title="Minhas tarefas" description={activeTasks.length + ' para fazer · ' + (data.tasks.length - activeTasks.length) + ' concluídas'} className="mobile-task-list">
        {data.tasks.length === 0 ? <EmptyState title="Sua lista está vazia" message="Adicione uma tarefa pequena para começar." /> : (
          <div className="item-list">
            {data.tasks.map((task) => (
              <div className={'task-row ' + (task.done ? 'is-done' : '')} key={task.id}>
                {editingTaskId === task.id ? (
                  <form className="task-edit-form kids-simple-form" onSubmit={(event) => saveTask(event, task)}>
                    <Field label="Minha tarefa"><input name="title" defaultValue={task.title} maxLength="100" required /></Field>
                    <Field label="Quando? (opcional)"><input name="dueDate" type="date" defaultValue={task.dueDate || ''} /></Field>
                    <input type="hidden" name="priority" value={task.priority || 'normal'} />
                    <input type="hidden" name="category" value={task.category || 'Pessoal'} />
                    <div className="form-actions"><FormButton>Salvar</FormButton><button type="button" className="button button-secondary" onClick={() => setEditingTaskId(null)}>Cancelar</button></div>
                  </form>
                ) : (
                  <>
                    <button className={'check-button ' + (task.done ? 'checked' : '')} aria-label={task.done ? 'Desmarcar tarefa' : 'Marcar tarefa como concluída'} onClick={() => toggleTask(task.id)}>{task.done ? '✓' : ''}</button>
                    <div className="item-copy"><strong>{task.title}</strong><span>{task.dueDate ? 'Para ' + formatDate(task.dueDate) : 'Sem data marcada'}</span></div>
                    <button className="icon-button" aria-label="Editar tarefa" onClick={() => setEditingTaskId(task.id)}>✎</button>
                    <button className="icon-button" aria-label="Excluir tarefa" onClick={() => removeItem('tasks', task.id)}>×</button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </Panel>
    </>
  );

  const saveHabitBaseTime = (habit) => {
    if (!editingHabitBaseTime) {
      alert('Escolha o novo horário padrão.');
      return;
    }
    updateList('habits', (items) => items.map((item) =>
      item.id === habit.id ? { ...item, time: editingHabitBaseTime } : item
    ));
  };

  const saveHabitOccurrenceTime = (habit) => {
    if (!editingHabitDate || !editingHabitTime) {
      alert('Escolha a data e o horário.');
      return;
    }
    if (editingHabitDate < TODAY) {
      alert('Escolha uma data de hoje em diante.');
      return;
    }
    if (habit.frequency === 'Semanal') {
      const weekday = new Date(editingHabitDate + 'T12:00:00').getDay();
      if (Array.isArray(habit.days) && habit.days.length > 0 && !habit.days.includes(weekday)) {
        alert('Essa data não corresponde a um dia semanal selecionado para este hábito.');
        return;
      }
    }
    updateList('habits', (items) => items.map((item) => {
      if (item.id !== habit.id) return item;
      if (item.frequency === 'Personalizada') {
        const occurrences = getCustomHabitOccurrences(item);
        return {
          ...item,
          customOccurrences: [
            ...occurrences.filter((occurrence) => occurrence.date !== editingHabitDate),
            { date: editingHabitDate, time: editingHabitTime }
          ].sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time))
        };
      }
      return {
        ...item,
        timeOverrides: [
          ...(item.timeOverrides || []).filter((override) => override.date !== editingHabitDate),
          { date: editingHabitDate, time: editingHabitTime }
        ].sort((x, y) => x.date.localeCompare(y.date))
      };
    }));
    setEditingHabitDate('');
    setEditingHabitTime('');
  };

  const removeHabitScheduledTime = (habit, date) => {
    updateList('habits', (items) => items.map((item) => {
      if (item.id !== habit.id) return item;
      if (item.frequency === 'Personalizada') {
        return {
          ...item,
          customOccurrences: getCustomHabitOccurrences(item).filter((occurrence) => occurrence.date !== date)
        };
      }
      return {
        ...item,
        timeOverrides: (item.timeOverrides || []).filter((override) => override.date !== date)
      };
    }));
  };

  const renderHabits = () => (
    <>
      <Panel title="Escolha uma rotina" description="Pode ser algo simples: ler, alongar, cuidar de uma planta ou praticar um instrumento." className="mobile-create-panel mobile-habit-compose">
        <form className="entry-form habit-form kids-simple-form" onSubmit={addHabit}>
          <Field label="O que você quer praticar?"><input name="title" maxLength="100" placeholder="Ex.: Ler por alguns minutos..." required /></Field>
          <div className="habit-frequency-picker">
            <strong>Quando você quer repetir?</strong>
            <div className="habit-frequency-options">
              {[{ value: 'Diário', label: 'Todos os dias' }, { value: 'Semanal', label: 'Escolher dias' }].map((item) => (
                <button type="button" key={item.value} className={habitFrequency === item.value ? 'selected' : ''} aria-pressed={habitFrequency === item.value} onClick={() => setHabitFrequency(item.value)}>{item.label}</button>
              ))}
            </div>
            <input type="hidden" name="frequency" value={habitFrequency} />
          </div>
          {habitFrequency === 'Semanal' && (
            <div className="habit-custom-days">
              <strong>Quais dias?</strong>
              <div className="habit-day-options">
                {HABIT_WEEKDAYS.map((day) => (
                  <label className={'habit-day-option ' + (weeklyHabitDays.includes(day.value) ? 'selected' : '')} key={day.value}>
                    <input type="checkbox" checked={weeklyHabitDays.includes(day.value)} onChange={(event) => setWeeklyHabitDays((current) => event.target.checked ? [...current, day.value] : current.filter((value) => value !== day.value))} />
                    <span>{day.short}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          <FormButton>＋ Adicionar rotina</FormButton>
        </form>
      </Panel>
      <Panel title="Minhas rotinas" description="Marque quando fizer. Você pode ajustar sua lista sempre que quiser.">
        {data.habits.length === 0 ? <EmptyState title="Comece com uma rotina" message="Escolha uma pequena atividade que gostaria de repetir." /> : (
          <div className="habit-grid">
            {data.habits.map((habit) => {
              const done = isHabitDone(habit);
              const scheduledToday = isHabitScheduledToday(habit);
              return (
                <article className={'habit-card ' + (done ? 'habit-done' : '')} key={habit.id}>
                  <div className="habit-card-top"><span className="habit-symbol">{done ? '✓' : '◎'}</span><button className="icon-button" onClick={() => removeItem('habits', habit.id)} aria-label="Excluir rotina">×</button></div>
                  <strong>{habit.title}</strong>
                  <span>{getHabitFrequencyLabel(habit)}</span>
                  {!scheduledToday && <small className="habit-next-day">Próxima vez: {getNextHabitDay(habit)}</small>}
                  <button className={'button ' + (done ? 'button-secondary' : 'button-primary')} disabled={!scheduledToday} onClick={() => toggleHabit(habit.id)}>
                    {done ? (habit.frequency === 'Semanal' ? 'Concluída nesta semana' : 'Feita por hoje') : scheduledToday ? 'Marcar como feita' : 'Dia de pausa'}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </Panel>
    </>
  );

  const renderGoals = () => (
    <>
      <Panel title="Uma coisa que quero conquistar" description="Escolha algo que gostaria de aprender, criar ou realizar." className="mobile-create-panel mobile-goal-compose">
        <form className="entry-form" onSubmit={addGoal}>
          <Field label="O que você quer conquistar?"><input name="title" maxLength="100" placeholder="Ex.: Aprender uma música nova..." required /></Field>
          <Field label="Data desejada (opcional)"><input name="targetDate" type="date" /></Field>
          <FormButton>Guardar objetivo</FormButton>
        </form>
      </Panel>
      <Panel title="Minhas conquistas" description="Acompanhe o que já conseguiu fazer, sem pressa." className="mobile-goal-list">
        {data.goals.length === 0 ? <EmptyState title="Nenhuma meta por enquanto" message="Adicione uma meta e acompanhe seu progresso." /> : (
          <div className="goal-list">
            {data.goals.map((goal) => (
              <article className="goal-card" key={goal.id}>
                <div className="goal-heading"><div><strong>{goal.title}</strong><span>{goal.targetDate ? 'Até ' + formatDate(goal.targetDate) : 'Sem prazo definido'}</span></div><strong>{goal.progress}%</strong></div>
                <input className="progress-slider" type="range" min="0" max="100" value={goal.progress} onChange={(event) => changeGoalProgress(goal.id, event.target.value)} aria-label={'Progresso de ' + goal.title} />
                <div className="goal-footer"><span>Progresso</span><button className="text-button danger-text" onClick={() => removeItem('goals', goal.id)}>Excluir meta</button></div>
              </article>
            ))}
          </div>
        )}
      </Panel>
    </>
  );

  const renderNotes = () => {
    const diaryEntry = data.diaryEntries.find((entry) => entry.date === diaryDate);
    const selectedNotebook = data.notebooks.find((notebook) => notebook.id === selectedNotebookId) || data.notebooks[0];
    const selectedPage = selectedNotebook?.pages?.find((page) => page.id === selectedNotebookPageId) || selectedNotebook?.pages?.[0];
    const diaryHistory = [...data.diaryEntries].sort((a, b) => b.date.localeCompare(a.date));
    const filteredDiaryHistory = diaryHistory.filter((entry) => !diarySearch.trim() || (entry.date + ' ' + (entry.title || '') + ' ' + (entry.body || '')).toLocaleLowerCase('pt-BR').includes(diarySearch.trim().toLocaleLowerCase('pt-BR')));
    const editingLegacyNote = data.notes.find((note) => note.id === editingNoteId);
    const pageLabel = (value) => new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value + 'T12:00:00'));

    return (
      <>
        <div className="notebook-intro">
          <span className="notebook-intro-mark">✎</span>
          <div><strong>Um lugar para escrever, desenhar e imaginar</strong><p>Conte sobre seu dia, pinte desenhos, faça colagens e crie páginas do seu jeito. Tudo fica salvo neste aparelho.</p></div>
          <button type="button" className="notebook-intro-link" onClick={() => { setSelectedDate(diaryDate); setAgendaWeekStart(getAgendaWeekStart(diaryDate)); setActiveView('agenda'); }}>Ver agenda</button>
        </div>
        <div className="notebook-mode-switch" role="tablist" aria-label="Tipo de caderno">
          <button type="button" role="tab" aria-selected={notebookMode === 'diary'} className={notebookMode === 'diary' ? 'active' : ''} onClick={() => { setNotebookMode('diary'); setEditingNoteId(null); }}>Diário</button>
          <button type="button" role="tab" aria-selected={notebookMode === 'free'} className={notebookMode === 'free' ? 'active' : ''} onClick={() => { setNotebookMode('free'); setEditingNoteId(null); }}>Caderno livre</button>
        </div>

        {notebookMode === 'diary' ? (
          <>
            <Panel title="Meu diário" description="Uma página para cada dia. Escreva, desenhe, pinte e crie do seu jeito." className="journal-editor-panel"
              action={<div className="journal-date-actions"><input aria-label="Data do diário" type="date" value={diaryDate} onChange={(event) => { setDiaryDate(event.target.value); setSelectedDate(event.target.value); }} /><button type="button" className="button button-secondary" onClick={() => { setDiaryDate(TODAY); setSelectedDate(TODAY); }}>Hoje</button></div>}>
              <div className={"journal-page-sheet paper-" + (diaryEntry?.paper || "lined")}>
                <div className="journal-page-meta"><span>{pageLabel(diaryDate)}</span><span>DIÁRIO PESSOAL</span></div>
                <input className="notebook-page-title" value={diaryEntry?.title || ''} onChange={(event) => updateDiaryEntry(diaryDate, { title: event.target.value })} placeholder="Dê um título ao seu dia..." aria-label="Título do registro diário" />
                <textarea className="notebook-page-text" value={diaryEntry?.body || ''} onChange={(event) => updateDiaryEntry(diaryDate, { body: event.target.value })} placeholder="Como foi seu dia? Escreva seus pensamentos, acontecimentos, ideias ou qualquer coisa que queira guardar..." rows={7} aria-label="Texto do diário" />
              </div>
              <DrawingPad
                strokes={diaryEntry?.strokes || []}
                onChange={(strokes) => updateDiaryEntry(diaryDate, { strokes })}
                paper={diaryEntry?.paper || 'lined'}
                onPaperChange={(paper) => updateDiaryEntry(diaryDate, { paper })}
                images={diaryEntry?.images || []}
                onImagesChange={(images) => updateDiaryEntry(diaryDate, { images, imageLayout: 'objects' })}
                coloringPage={diaryEntry?.coloringPage || null}
                onColoringPageChange={(coloringPage) => updateDiaryEntry(diaryDate, { coloringPage, paper: coloringPage ? 'blank' : (diaryEntry?.paper || 'blank') })}
              />
            </Panel>
            <Panel title="Seus registros" description={diaryHistory.length ? diaryHistory.length + (diaryHistory.length === 1 ? ' dia registrado' : ' dias registrados') : 'Os dias que você preencher aparecerão aqui.'} className="journal-history-panel">
              {!diaryHistory.length ? <EmptyState title="Seu diário começa aqui" message="Escolha uma data e escreva seu primeiro registro." /> : (
                <>
                  <div className="search-field diary-history-search"><span>⌕</span><input value={diarySearch} onChange={(event) => setDiarySearch(event.target.value)} placeholder="Buscar por data, título ou palavra..." /></div>
                  {!filteredDiaryHistory.length ? <EmptyState title="Nenhum registro encontrado" message="Experimente outra palavra ou data." /> : (
                    <div className="journal-history-list">
                      {filteredDiaryHistory.map((entry) => (
                        <button type="button" key={entry.id} className={'journal-history-item ' + (entry.date === diaryDate ? 'selected' : '')} onClick={() => { setDiaryDate(entry.date); setSelectedDate(entry.date); setAgendaWeekStart(getAgendaWeekStart(entry.date)); }}>
                          <span className="journal-history-date">{formatDate(entry.date, { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                          <strong>{entry.title || 'Meu dia'}</strong>
                          <small>{entry.body?.trim() ? entry.body.trim().slice(0, 88) + (entry.body.trim().length > 88 ? '…' : '') : (entry.images?.length ? 'Página com ' + entry.images.length + (entry.images.length === 1 ? ' imagem em colagem' : ' imagens em colagem') : entry.strokes?.length ? 'Página com desenhos ou escrita à mão' : 'Registro sem texto')}</small>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </Panel>
          </>
        ) : (
          <>
            <Panel title="Seus cadernos" description={data.notebooks.length ? data.notebooks.length + (data.notebooks.length === 1 ? ' caderno criado' : ' cadernos criados') : 'Crie cadernos separados para seus estudos, ideias e anotações.'} className="notebook-library-panel">
              <form className="notebook-create-form" onSubmit={createNotebook}>
                <Field label="Nome do novo caderno"><input name="notebookTitle" placeholder="Ex.: Estudos, Ideias, Projetos..." maxLength={48} required /></Field>
                <FormButton>Criar caderno</FormButton>
              </form>
              {!data.notebooks.length ? <EmptyState title="Nenhum caderno criado" message="Crie seu primeiro caderno para começar a adicionar páginas." /> : (
                <div className="notebook-library-grid">
                  {data.notebooks.map((notebook) => (
                    <button type="button" key={notebook.id} className={'notebook-library-card ' + ((selectedNotebook?.id === notebook.id) ? 'selected' : '')} onClick={() => { setSelectedNotebookId(notebook.id); setSelectedNotebookPageId(notebook.pages?.[0]?.id || null); }}>
                      <span className="notebook-library-icon">▤</span>
                      <strong>{notebook.title}</strong>
                      <small>{(notebook.pages || []).length} {(notebook.pages || []).length === 1 ? 'página' : 'páginas'}</small>
                    </button>
                  ))}
                </div>
              )}
            </Panel>
            {selectedNotebook && selectedPage && (
              <Panel title={selectedNotebook.title} description="Escreva, desenhe e adicione páginas como em um caderno físico." className="free-notebook-editor-panel">
                <div className="notebook-management-row">
                  <Field label="Nome do caderno"><input value={selectedNotebook.title || ''} maxLength={48} onChange={(event) => updateNotebook(selectedNotebook.id, { title: event.target.value })} aria-label="Nome do caderno" /></Field>
                  <button type="button" className="button button-danger notebook-delete-button" onClick={() => deleteNotebook(selectedNotebook.id)}>Excluir caderno</button>
                </div>
                <div className="notebook-page-tabs" role="tablist" aria-label="Páginas do caderno">
                  {(selectedNotebook.pages || []).map((page, index) => (
                    <button type="button" role="tab" aria-selected={page.id === selectedPage.id} key={page.id} className={page.id === selectedPage.id ? 'active' : ''} onClick={() => setSelectedNotebookPageId(page.id)}>{(page.title || '').trim() || 'Página ' + (index + 1)}</button>
                  ))}
                </div>
                <div className="notebook-page-actions">
                  <span>Página {(selectedNotebook.pages || []).findIndex((page) => page.id === selectedPage.id) + 1} de {(selectedNotebook.pages || []).length}</span>
                  <div>
                    <button type="button" className="button button-secondary" onClick={() => moveNotebookPage(selectedNotebook.id, selectedPage.id, -1)} disabled={(selectedNotebook.pages || []).findIndex((page) => page.id === selectedPage.id) <= 0} aria-label="Mover página para a esquerda">←</button>
                    <button type="button" className="button button-secondary" onClick={() => moveNotebookPage(selectedNotebook.id, selectedPage.id, 1)} disabled={(selectedNotebook.pages || []).findIndex((page) => page.id === selectedPage.id) >= (selectedNotebook.pages || []).length - 1} aria-label="Mover página para a direita">→</button>
                    <button type="button" className="button button-secondary" onClick={() => duplicateNotebookPage(selectedNotebook.id, selectedPage.id)}>Duplicar</button>
                    <button type="button" className="button button-primary" onClick={() => addNotebookPage(selectedNotebook.id)}>＋ Nova página</button>
                    <button type="button" className="button button-danger" onClick={() => deleteNotebookPage(selectedNotebook.id, selectedPage.id)} disabled={(selectedNotebook.pages || []).length <= 1}>Excluir página</button>
                    
                  </div>
                </div>
                <div className={"journal-page-sheet free-notebook-sheet paper-" + (selectedPage.paper || "lined")}>
                  <div className="journal-page-meta"><span>{formatDate((selectedPage.createdAt || TODAY).slice(0, 10), { day: '2-digit', month: 'long', year: 'numeric' })}</span><span>PÁGINA {(selectedNotebook.pages || []).findIndex((page) => page.id === selectedPage.id) + 1}</span></div>
                  <input className="notebook-page-title" value={selectedPage.title || ''} onChange={(event) => updateNotebookPage(selectedNotebook.id, selectedPage.id, { title: event.target.value })} placeholder="Título da página..." aria-label="Título da página" />
                  <textarea className="notebook-page-text" value={selectedPage.body || ''} onChange={(event) => updateNotebookPage(selectedNotebook.id, selectedPage.id, { body: event.target.value })} placeholder="Escreva suas anotações, ideias, listas ou rascunhos..." rows={7} aria-label="Texto da página" />
                  <DrawingPad
                    strokes={selectedPage.strokes || []}
                    onChange={(strokes) => updateNotebookPage(selectedNotebook.id, selectedPage.id, { strokes })}
                    paper={selectedPage.paper || 'lined'}
                    onPaperChange={(paper) => updateNotebookPage(selectedNotebook.id, selectedPage.id, { paper })}
                    images={selectedPage.images || []}
                    onImagesChange={(images) => updateNotebookPage(selectedNotebook.id, selectedPage.id, { images, imageLayout: 'objects' })}
                    coloringPage={selectedPage.coloringPage || null}
                    onColoringPageChange={(coloringPage) => updateNotebookPage(selectedNotebook.id, selectedPage.id, { coloringPage, paper: coloringPage ? 'blank' : (selectedPage.paper || 'blank') })}
                  />
                </div>
              </Panel>
            )}
          </>
        )}

        {data.notes.length > 0 && (
          <Panel title="Anotações anteriores" description="Suas anotações criadas na versão anterior continuam disponíveis." className="legacy-notes-panel">
            <div className="search-field"><span>⌕</span><input value={noteSearch} onChange={(event) => setNoteSearch(event.target.value)} placeholder="Buscar anotações anteriores..." /></div>
            {filteredNotes.length > 0 ? (
              <div className="notes-grid">
                {filteredNotes.map((note) => (
                  <article className="note-card" key={note.id}>
                    <div className="note-card-heading"><span>{formatDate((note.updatedAt || note.createdAt || TODAY).slice(0, 10))}</span><div><button type="button" className="icon-button" onClick={() => setEditingNoteId(note.id)} aria-label="Editar anotação">✎</button><button type="button" className="icon-button" onClick={() => removeItem('notes', note.id)} aria-label="Excluir anotação">×</button></div></div>
                    <strong>{note.title}</strong><p>{note.body || 'Sem conteúdo.'}</p>
                  </article>
                ))}
              </div>
            ) : <EmptyState title="Nenhuma anotação encontrada" message="Tente outra busca." />}
            {editingLegacyNote && (
              <form key={editingLegacyNote.id} className="note-form legacy-note-editor" onSubmit={saveNote}>
                <Field label="Título"><input name="title" defaultValue={editingLegacyNote.title || ''} /></Field>
                <Field label="Texto"><textarea name="body" rows={4} defaultValue={editingLegacyNote.body || ''} /></Field>
                <div className="form-actions"><FormButton>Salvar anotação anterior</FormButton><button type="button" className="button button-secondary" onClick={() => setEditingNoteId(null)}>Cancelar</button></div>
              </form>
            )}
          </Panel>
        )}
      </>
    );
  };

  const FINANCE_CATEGORIES = financeKind === 'income'
    ? [
        { value: 'Salário', icon: '↗' },
        { value: 'Extra', icon: '✧' },
        { value: 'Vendas', icon: '◇' },
        { value: 'Presente', icon: '♡' },
        { value: 'Reembolso', icon: '↺' },
        { value: 'Benefício', icon: '✦' },
        { value: 'Prêmio', icon: '☆' },
        { value: 'Outra', icon: '+' }
      ]
    : [
        { value: 'Alimentação', icon: '⌁' },
        { value: 'Compras', icon: '◇' },
        { value: 'Transporte', icon: '↗' },
        { value: 'Moradia', icon: '⌂' },
        { value: 'Saúde', icon: '♡' },
        { value: 'Estudos', icon: '▤' },
        { value: 'Lazer', icon: '✧' },
        { value: 'Outra', icon: '+' }
      ];

  const renderFinance = () => (
    <>
      <div className="finance-balance-card">
        <span>Saldo registrado</span>
        <strong>{formatMoney(balance)}</strong>
        <p>Calculado com base nas entradas e saídas que você cadastrar aqui.</p>
        <div className="finance-balance-detail"><div><span>Entradas no mês selecionado</span><b className="positive">{formatMoney(financeMonthlyIncome)}</b></div><div><span>Saídas no mês selecionado</span><b className="negative">{formatMoney(financeMonthlyExpenses)}</b></div></div>
      </div>
      <Panel title="Planejamento mensal" description="Acompanhe o mês escolhido e defina limites por categoria.">
        <div className="finance-month-toolbar">
          <button type="button" onClick={() => setFinanceMonth((month) => moveHabitCalendarMonth(month, -1))} aria-label="Mês anterior">‹</button>
          <strong>{getHabitCalendarMonth(financeMonth).label}</strong>
          <button type="button" onClick={() => setFinanceMonth((month) => moveHabitCalendarMonth(month, 1))} aria-label="Próximo mês">›</button>
          <button type="button" className="finance-month-today" onClick={() => setFinanceMonth(TODAY.slice(0, 7))}>Mês atual</button>
        </div>
        <div className="finance-month-summary">
          <div><span>Entradas</span><strong className="positive">{formatMoney(financeMonthlyIncome)}</strong></div>
          <div><span>Saídas</span><strong className="negative">{formatMoney(financeMonthlyExpenses)}</strong></div>
          <div><span>Resultado</span><strong>{formatMoney(financeMonthlyIncome - financeMonthlyExpenses)}</strong></div>
        </div>
        <form className="budget-create-form" onSubmit={saveBudget}>
          <Field label="Categoria"><select value={budgetCategory} onChange={(event) => setBudgetCategory(event.target.value)}>
            {['Alimentação','Moradia','Transporte','Saúde','Estudos','Compras','Lazer','Assinaturas','Contas','Pets','Outros'].map((category) => <option key={category} value={category}>{category}</option>)}
          </select></Field>
          <Field label="Limite no mês (R$)"><input type="number" min="0.01" step="0.01" inputMode="decimal" value={budgetAmount} onChange={(event) => setBudgetAmount(event.target.value)} placeholder="Ex.: 500,00" required /></Field>
          <button className="button button-primary" type="submit">Salvar limite</button>
        </form>
        {financeMonthBudgets.length ? (
          <div className="budget-list">
            {financeMonthBudgets.map((budget) => {
              const used = financeMonthTransactions.filter((item) => item.kind === 'expense' && item.category === budget.category).reduce((sum, item) => sum + Number(item.amount), 0);
              const percentage = budget.amount > 0 ? Math.round((used / Number(budget.amount)) * 100) : 0;
              const exceeded = used > Number(budget.amount);
              return (
                <article className={'budget-card' + (exceeded ? ' is-over' : '')} key={budget.id}>
                  <div className="budget-card-heading"><strong>{budget.category}</strong><button type="button" className="icon-button" onClick={() => removeItem('budgets', budget.id)} aria-label={'Excluir limite de ' + budget.category}>×</button></div>
                  <div className="budget-progress"><span style={{ width: Math.min(percentage, 100) + '%' }} /></div>
                  <small>{formatMoney(used)} de {formatMoney(budget.amount)} · {percentage}% utilizado{exceeded ? ' · Limite ultrapassado' : ''}</small>
                </article>
              );
            })}
          </div>
        ) : <EmptyState title="Nenhum limite definido" message="Adicione limites para acompanhar os gastos de cada categoria." />}
      </Panel>
      <Panel title="Novo lançamento" description="Registre uma receita ou despesa em poucos passos." className="finance-entry-panel mobile-create-panel">
        <div className="finance-entry-engraving finance-entry-engraving-top" aria-hidden="true"><ThemeMotif /></div>
        <div className="finance-entry-engraving finance-entry-engraving-bottom" aria-hidden="true"><ThemeMotif /></div>
        <form className="finance-entry-form" onSubmit={addTransaction}>
          <div className="finance-entry-flourish" aria-hidden="true">
            <span></span><ThemeMotif /><span></span>
          </div>
          <div className="finance-kind-switch" role="group" aria-label="Tipo de lançamento">
            <button type="button" className={'finance-kind-choice income-choice ' + (financeKind === 'income' ? 'selected' : '')} aria-pressed={financeKind === 'income'} onClick={() => { setFinanceKind('income'); setFinanceCategory(''); setFinanceCustomCategory(''); }}>
              <span className="finance-kind-icon">↗</span>
              <span><strong>Receita</strong><small>Dinheiro que entra</small></span>
            </button>
            <button type="button" className={'finance-kind-choice expense-choice ' + (financeKind === 'expense' ? 'selected' : '')} aria-pressed={financeKind === 'expense'} onClick={() => { setFinanceKind('expense'); setFinanceCategory(''); setFinanceCustomCategory(''); }}>
              <span className="finance-kind-icon">↘</span>
              <span><strong>Despesa</strong><small>Dinheiro que sai</small></span>
            </button>
          </div>

          <section className="finance-category-section" aria-label="Categoria do lançamento">
            <div className="finance-section-heading">
              <strong>Categoria</strong>
              <small>Escolha a que melhor representa este lançamento.</small>
            </div>
            <div className="finance-category-grid">
              {FINANCE_CATEGORIES.map((category) => (
                <button
                  type="button"
                  key={category.value}
                  className={'finance-category-chip ' + (financeCategory === category.value ? 'selected' : '')}
                  aria-pressed={financeCategory === category.value}
                  onClick={() => {
                    setFinanceCategory(category.value);
                    if (category.value !== 'Outra') setFinanceCustomCategory('');
                  }}
                >
                  <span className="finance-category-medallion"><FinanceCategoryIcon value={category.value} /></span>
                  <small>{category.value}</small>
                </button>
              ))}
            </div>
            {financeCategory === 'Outra' && (
              <Field label="Nome da categoria">
                <input name="categoryCustom" value={financeCustomCategory} onChange={(event) => setFinanceCustomCategory(event.target.value)} placeholder="Digite a categoria" />
              </Field>
            )}
          </section>

          <div className="finance-main-fields">
            <Field label="Valor">
              <div className="finance-amount-wrap">
                <span aria-hidden="true">R$</span>
                <input name="amount" type="number" min="0.01" step="0.01" inputMode="decimal" placeholder="0,00" required />
              </div>
            </Field>
            <Field label="Data">
              <input name="date" type="date" defaultValue={TODAY} required />
            </Field>
          </div>

          <Field label="Descrição (opcional)">
            <input name="description" placeholder={financeKind === 'income' ? 'Ex.: Pagamento recebido...' : 'Ex.: Compra no mercado...'} />
          </Field>
          <button className="button button-primary finance-submit" type="submit">✓ <span>Adicionar lançamento</span></button>
        </form>
      </Panel>
      <Panel title="Movimentações" description={financeMonthTransactions.length + ' lançamentos em ' + getHabitCalendarMonth(financeMonth).label}>
        {financeMonthTransactions.length === 0 ? <EmptyState title="Nenhuma movimentação neste mês" message="Adicione uma receita ou despesa para começar." /> : (
          <div className="item-list">
            {financeMonthTransactions.map((item) => (
              <div className="transaction-row" key={item.id}>
                <span className={'transaction-symbol ' + (item.kind === 'income' ? 'income-symbol' : 'expense-symbol')}>{item.kind === 'income' ? '↓' : '↑'}</span>
                <div className="item-copy"><strong>{item.description}</strong><span>{item.category} · {formatDate(item.date)}</span></div>
                <strong className={item.kind === 'income' ? 'positive' : 'negative'}>{item.kind === 'income' ? '+' : '−'} {formatMoney(item.amount)}</strong>
                <button className="icon-button" onClick={() => removeItem('transactions', item.id)} aria-label="Excluir lançamento">×</button>
              </div>
            ))}
          </div>
        )}
      </Panel>
      <p className="disclaimer">Este é um controle manual de teste. Não há conexão bancária, importação automática, cartão, fatura ou conciliação nesta versão.</p>
    </>
  );

  const renderThemes = () => (
    <>
      <div className="kids-section-intro"><span className="kids-section-mark">✿</span><div><strong>Qual tema combina com você?</strong><p>Escolha um visual e mude quando bater vontade. Seus desenhos e tarefas continuam salvos.</p></div></div>
      <Panel title="Seus mundos" description="Explore os temas e escolha o que mais gosta.">
        <div className="theme-grid">
          {THEMES.map((theme) => (
            <button type="button" key={theme.id} className={'theme-card ' + (data.theme === theme.id ? 'selected' : '')} aria-pressed={data.theme === theme.id} onClick={() => setData((current) => ({ ...current, theme: theme.id }))}>
              <div className={'theme-preview theme-preview-' + theme.id} style={{ background: theme.swatches[0] }}><span style={{ background: theme.swatches[1] }}></span><span style={{ background: theme.swatches[2] }}></span><span style={{ background: theme.swatches[1] }}></span></div>
              <strong>{theme.name}</strong><small>{theme.note}</small>{data.theme === theme.id && <span className="theme-selected">Em uso</span>}
            </button>
          ))}
        </div>
      </Panel>
    </>
  );

  const renderParents = () => (
    <>
      {!parentUnlocked ? (
        <section className="parent-gate" aria-labelledby="parent-gate-title">
          <div className="parent-gate-card">
            <span className="parent-gate-mark" aria-hidden="true">⚙</span>
            <span className="eyebrow">ACESSO PARA ADULTOS</span>
            <h2 id="parent-gate-title">{parentPinRecord ? 'Área protegida' : 'Configure o PIN do responsável'}</h2>
            <p>{parentPinRecord ? 'Digite o código criado pelo responsável para abrir as ferramentas de backup, impressão e configurações.' : 'Antes de entregar o aparelho à criança, um responsável deve criar um PIN para proteger esta área.'}</p>
            <form className="parent-pin-form" onSubmit={handleParentPinSubmit}>
              <label className="parent-pin-field">
                <span>{parentPinRecord ? 'PIN do responsável' : 'Crie um PIN numérico'}</span>
                <input
                  type="password"
                  inputMode="numeric"
                  autoComplete="current-password"
                  pattern="[0-9]{6,12}"
                  minLength={6}
                  maxLength={12}
                  value={parentPinInput}
                  onChange={(event) => setParentPinInput(event.target.value.replace(/[^0-9]/g, '').slice(0, 12))}
                  placeholder="De 6 a 12 dígitos"
                  aria-label={parentPinRecord ? 'PIN do responsável' : 'Criar PIN numérico'}
                  required
                />
              </label>
              {!parentPinRecord && (
                <label className="parent-pin-field">
                  <span>Digite o PIN novamente</span>
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="new-password"
                    pattern="[0-9]{6,12}"
                    minLength={6}
                    maxLength={12}
                    value={parentPinConfirm}
                    onChange={(event) => setParentPinConfirm(event.target.value.replace(/[^0-9]/g, '').slice(0, 12))}
                    placeholder="Confirme o PIN"
                    aria-label="Confirmar PIN"
                    required
                  />
                </label>
              )}
              {parentPinMessage && <p className="parent-pin-message" role="status">{parentPinMessage}</p>}
              <button className="button button-primary" type="submit" disabled={parentPinBusy}>
                {parentPinBusy ? 'Verificando…' : parentPinRecord ? 'Entrar na área dos responsáveis' : 'Criar PIN e continuar'}
              </button>
            </form>
            <p className="parent-gate-disclaimer">Este PIN cria apenas uma barreira local contra acesso acidental. Ele não criptografa os registros e não impede alguém com conhecimento técnico ou acesso completo ao aparelho de contornar o bloqueio. O PIN é salvo como hash, não como texto puro.</p>
          </div>
        </section>
      ) : (
        <>
      <div className="parents-intro"><span className="parents-intro-mark">⚙</span><div><strong>Área dos responsáveis</strong><p>Ferramentas de organização, cópia de segurança, impressão e instalação do aplicativo.</p></div><button type="button" className="button button-secondary" onClick={() => { setParentUnlocked(false); setParentPinChangeOpen(false); setParentPinCurrent(''); setParentPinNext(''); setParentPinNextConfirm(''); setParentPinChangeMessage(''); }}>Bloquear área</button></div>
      <Panel title="Segurança da área" description="Troque o código de acesso quando necessário.">
        {!parentPinChangeOpen ? (
          <div className="install-row">
            <div><strong>PIN do responsável</strong><p>O código é protegido como hash e fica salvo apenas neste aparelho.</p></div>
            <button type="button" className="button button-secondary" onClick={() => { setParentPinChangeOpen(true); setParentPinChangeMessage(''); }}>Alterar PIN</button>
          </div>
        ) : (
          <form className="parent-pin-form" onSubmit={handleParentPinChange}>
            <label className="parent-pin-field"><span>PIN atual</span><input type="password" inputMode="numeric" autoComplete="current-password" pattern="[0-9]{6,12}" minLength={6} maxLength={12} value={parentPinCurrent} onChange={(event) => setParentPinCurrent(event.target.value.replace(/[^0-9]/g, '').slice(0, 12))} required /></label>
            <label className="parent-pin-field"><span>Novo PIN</span><input type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{6,12}" minLength={6} maxLength={12} value={parentPinNext} onChange={(event) => setParentPinNext(event.target.value.replace(/[^0-9]/g, '').slice(0, 12))} required /></label>
            <label className="parent-pin-field"><span>Confirme o novo PIN</span><input type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{6,12}" minLength={6} maxLength={12} value={parentPinNextConfirm} onChange={(event) => setParentPinNextConfirm(event.target.value.replace(/[^0-9]/g, '').slice(0, 12))} required /></label>
            {parentPinChangeMessage && <p className="parent-pin-message" role="status">{parentPinChangeMessage}</p>}
            <div className="form-actions"><button className="button button-primary" type="submit" disabled={parentPinChangeBusy}>{parentPinChangeBusy ? 'Atualizando…' : 'Salvar novo PIN'}</button><button type="button" className="button button-secondary" onClick={() => { setParentPinChangeOpen(false); setParentPinCurrent(''); setParentPinNext(''); setParentPinNextConfirm(''); setParentPinChangeMessage(''); }}>Cancelar</button></div>
          </form>
        )}
        {parentPinChangeMessage && !parentPinChangeOpen && <p className="parent-pin-message" role="status">{parentPinChangeMessage}</p>}
      </Panel>
      <Panel title="Imprimir ou guardar em PDF" description="A impressão fica separada da experiência da criança.">
        <div className="parent-pdf-tools">
          <div className="parent-pdf-row">
            <Field label="Data do diário"><input type="date" value={diaryDate} onChange={(event) => setDiaryDate(event.target.value)} /></Field>
            <button type="button" className="button button-secondary" onClick={() => exportDiaryPage(diaryDate)} disabled={!data.diaryEntries.some((entry) => entry.date === diaryDate)}>Exportar diário em PDF</button>
          </div>
          <div className="parent-notebook-pdfs"><strong>Cadernos livres</strong>
            {data.notebooks.length === 0 ? <p>Ainda não há cadernos para imprimir.</p> : data.notebooks.map((notebook) => <button type="button" key={notebook.id} className="button button-secondary" onClick={() => exportFreeNotebook(notebook.id)}>PDF · {notebook.title}</button>)}
          </div>
        </div>
      </Panel>
      <Panel title="Dados deste aparelho" description="Os registros ficam salvos neste navegador e aparelho.">
        <div className="data-tools">
          <div><strong>Fazer backup</strong><p>Baixe uma cópia dos dados para guardar ou transferir manualmente.</p></div>
          <button className="button button-secondary" onClick={exportData}>Exportar backup</button>
          <div><strong>Restaurar backup</strong><p>Substitui os dados atuais pelos dados de um arquivo JSON exportado anteriormente.</p></div>
          <label className="button button-secondary file-button">Escolher arquivo<input type="file" accept="application/json,.json" onChange={importData} /></label>
          <div className="data-danger"><strong>Apagar dados deste aparelho</strong><p>Remove os registros salvos localmente no Projeto Zero.</p></div>
          <button className="button button-danger" onClick={resetData}>Apagar dados</button>
        </div>
      </Panel>
      <Panel title="Lembretes" description="Ative os alertas deste aparelho somente com a ajuda de um responsável.">
        <div className="notification-settings">
          <div>
            <strong>{notificationPermission === 'granted' ? 'Lembretes permitidos' : notificationPermission === 'denied' ? 'Permissão bloqueada — altere nas configurações do navegador' : notificationPermission === 'unsupported' ? 'Não suportado neste navegador' : 'Permissão ainda não concedida'}</strong>
            <p>Os lembretes são locais. Não há envio remoto e eles podem não aparecer quando o aplicativo ou navegador estiver fechado.</p>
          </div>
          <button type="button" className="button button-secondary" onClick={enableNotifications} disabled={notificationPermission === 'granted' || notificationPermission === 'unsupported' || notificationPermission === 'denied'}>{notificationPermission === 'granted' ? 'Ativado' : notificationPermission === 'denied' ? 'Permissão bloqueada' : 'Ativar lembretes'}</button>
        </div>
      </Panel>
      <Panel title="Instalação" description="Adicione o Projeto Zero à tela inicial do aparelho.">
        <div className="install-row"><div><strong>{isInstalled ? 'Aplicativo instalado' : 'Instalar no aparelho'}</strong><p>{isInstalled ? 'O Projeto Zero está em modo de aplicativo.' : 'A instalação depende do navegador e da hospedagem em HTTPS.'}</p></div><button className="button button-primary" onClick={installApp} disabled={isInstalled}>{isInstalled ? 'Instalado' : 'Instalar'}</button></div>
      </Panel>
      <div className="privacy-note"><strong>Privacidade e uso</strong><p>As tarefas, a agenda, o diário, os cadernos e as imagens adicionadas são guardados no armazenamento local deste navegador, sem conta ou sincronização com uma conta do Projeto Zero. Quem tiver acesso ao mesmo perfil do navegador ou ao aparelho poderá ver esses registros. O site é hospedado pela Vercel e carrega fontes e imagens de servidores externos, incluindo Google Fonts e servidores de imagens da Disney; esses pedidos podem transmitir dados técnicos de conexão, como endereço IP e informações do navegador. O conteúdo escrito pela criança e as imagens pessoais adicionadas não são enviados a esses servidores pelo funcionamento normal do planner. A criança não precisa informar nome completo, endereço ou escola. Antes de comercializar, publique uma política de privacidade completa e valide os fornecedores, os avisos aos responsáveis e as regras aplicáveis à faixa etária.</p></div>

        </>
      )}
    </>
  );

  const renderView = () => {
    switch (activeView) {
      case 'agenda': return renderAgenda();
      case 'tasks': return renderTasks();
      case 'habits': return renderHabits();
      case 'goals': return renderGoals();
      case 'notes': return renderNotes();
      case 'themes': return renderThemes();
      case 'parents': return renderParents();
      default: return renderOverview();
    }
  };

  const themeScenery = useMemo(() => (
    <svg className="theme-scenery-art" viewBox="0 0 390 844" preserveAspectRatio="none" focusable="false">
            <defs>
              <clipPath id="princess-character-clip"><rect x="14" y="455" width="362" height="156" rx="15"/></clipPath>
              <clipPath id="astro-buzz-clip"><rect x="16" y="332" width="358" height="120" rx="15"/></clipPath>
              <clipPath id="astro-sox-clip"><rect x="239" y="651" width="136" height="76" rx="13"/></clipPath>
              <symbol id="scene-leaf" viewBox="-35 -50 70 90">
                <path d="M0 0C-19-10-31-28-30-47C-10-42 1-24 0 0Z"/>
                <path d="M0 0C18-12 31-29 30-47C10-42-1-24 0 0Z"/>
                <path d="M0 0C-15 9-25 23-22 39C-7 34 1 18 0 0Z"/>
                <path d="M0 0C15 9 25 23 22 39C7 34-1 18 0 0Z"/>
                <path d="M0-2L-23-39M0-2L23-39M0 0L-16 31M0 0L16 31" className="leaf-vein"/>
              </symbol>
              <symbol id="scene-bow" viewBox="-64 -35 128 100">
                <path d="M0 0C-17-24-54-32-58-9C-62 10-31 21-2 5C-17 22-24 40-31 57C-13 48-2 29 0 4C2 29 13 48 31 57C24 40 17 22 2 5C31 21 62 10 58-9C54-32 17-24 0 0Z"/>
                <path d="M-4 0C-17-6-20 11-9 17L0 12L9 17C20 11 17-6 4 0Z"/>
                <path d="M-44-15C-29-13-18-6-8 2M44-15C29-13 18-6 8 2M-27 44L-14 22M27 44L14 22" className="bow-detail"/>
              </symbol>
              <symbol id="scene-heart" viewBox="-28 -28 56 56">
                <path d="M0 22C-8 14-27 3-24-10C-21-24-4-24 0-11C4-24 21-24 24-10C27 3 8 14 0 22Z"/>
              </symbol>
              <symbol id="scene-rose" viewBox="-58 -45 116 95">
                <path d="M0-24C13-27 25-17 23-5C32 8 20 25 5 23C-6 33-24 21-22 7C-34-4-23-24-9-22Z"/>
                <path d="M0-19C13-19 17-7 8-1C21 3 17 17 5 15C-2 25-15 16-10 7C-21-1-12-17 0-19Z"/>
                <path d="M-1-11C7-11 8-3 2 0C10 6 3 13-4 9C-11 3-8-8-1-11Z"/>
                <path d="M-22 8C-34 15-37 26-33 37M20 11C32 20 34 29 31 39" className="rose-stem"/>
                <path d="M-31 27C-44 18-52 22-52 34C-42 39-34 36-31 27ZM28 31C40 20 49 23 50 35C41 41 32 39 28 31Z" className="rose-leaf"/>
              </symbol>
              <symbol id="scene-fan" viewBox="-95 -170 190 180">
                <path d="M0 0L-84-96M0 0L-62-112M0 0L-37-124M0 0L0-130M0 0L37-124M0 0L62-112M0 0L84-96"/>
                <path d="M-75-86Q0-164 75-86M-62-69Q0-135 62-69M-47-52Q0-106 47-52M-31-34Q0-79 31-34"/>
                <path d="M-84-96Q-91-65-74-42Q-48-10 0 0Q48-10 74-42Q91-65 84-96"/>
                <path d="M-5-3L0-18L5-3L0 5Z"/>
              <linearGradient id="chrome-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ffffff"/>
                <stop offset="22%" stop-color="#a9a8c7"/>
                <stop offset="43%" stop-color="#f9f8ff"/>
                <stop offset="63%" stop-color="#8f89b6"/>
                <stop offset="82%" stop-color="#e7faff"/>
                <stop offset="100%" stop-color="#9b94cb"/>
              </linearGradient>
              <symbol id="scene-flower" viewBox="-40 -40 80 80">
                <g><ellipse cx="0" cy="-20" rx="9" ry="17"/><ellipse cx="0" cy="-20" rx="9" ry="17" transform="rotate(60)"/><ellipse cx="0" cy="-20" rx="9" ry="17" transform="rotate(120)"/><ellipse cx="0" cy="-20" rx="9" ry="17" transform="rotate(180)"/><ellipse cx="0" cy="-20" rx="9" ry="17" transform="rotate(240)"/><ellipse cx="0" cy="-20" rx="9" ry="17" transform="rotate(300)"/><circle r="9"/></g>
              </symbol>
              <symbol id="scene-mushroom" viewBox="-42 -48 84 96">
                <path d="M-34-4C-31-29-14-43 0-43S31-29 34-4Z"/><path d="M-13-4L-17 42Q0 49 17 42L13-4Z"/><path d="M-20-21L-12-15M3-30L8-20M20-19L15-12M-4 9L-2 36"/>
              </symbol>
              <symbol id="scene-fish" viewBox="-44 -28 88 56">
                <path d="M-31 0C-14-24 18-24 31 0C18 24-14 24-31 0Z"/><path d="M29 0L43-17L43 17Z"/><path d="M-5-19L4-28L13-18M-5 19L4 28L13 18"/><circle cx="17" cy="-5" r="2.5"/><path d="M-7-15C2-5 2 5-7 15" className="fish-stripe"/>
              </symbol>
              <symbol id="scene-whale" viewBox="-78 -48 156 96">
                <path d="M-68 3C-58-34-9-47 31-30C49-22 58-8 61 3C67-6 76-13 77-13C75 2 75 14 78 23C66 17 59 10 57 8C43 35 8 42-26 31C-49 24-63 14-68 3Z"/>
                <path d="M-9 29L-19 44L5 35M-28-5C-14 0-6 7-1 18"/><circle cx="36" cy="-3" r="3"/>
                <path d="M43-31C38-43 48-45 46-55M53-29C52-42 63-44 62-54"/>
              </symbol>
              <symbol id="scene-turtle" viewBox="-58 -45 116 90">
                <path d="M-34-4C-28-37 17-42 36-12C44 5 34 30 3 34C-26 35-43 17-34-4Z"/>
                <path d="M-4-30L7-17L-7-5L-22-17M7-17L24-26M-7-5L-22 11M-7-5L8 12L24 4"/>
                <path d="M33-5C47-22 63-15 57-1C53 10 43 12 34 8Z"/>
                <path d="M-30-20L-47-32L-43-8L-30-3M-26 21L-42 37L-19 31M19 25L32 42L38 21"/>
                <circle cx="48" cy="-5" r="2"/>
              </symbol>
              <symbol id="scene-jellyfish" viewBox="-45 -58 90 116">
                <path d="M-36 0C-36-26-20-49 0-49S36-26 36 0C20 13-20 13-36 0Z"/>
                <path d="M-25 8C-29 28-18 31-19 48M-8 9C-10 30-2 32-4 55M9 9C9 29 18 34 16 49M26 8C33 27 25 34 31 45"/>
                <circle cx="-13" cy="-8" r="2"/><circle cx="13" cy="-8" r="2"/>
              </symbol>
              <symbol id="scene-shell" viewBox="-50 -44 100 88">
                <path d="M-42 28C-41-12-19-37 0-37S41-12 42 28C22 40-22 40-42 28Z"/>
                <path d="M0 28V-34M-25 32L-19-21M25 32L19-21M-12 33L-8-31M12 33L8-31M-38 25L-31-8M38 25L31-8"/>
                <path d="M-42 28Q0 50 42 28"/>
              </symbol>
              <symbol id="scene-football" viewBox="-48 -48 96 96">
                <circle cx="0" cy="0" r="39"/>
                <path d="M0-15L14-5L9 12H-9L-14-5Z"/>
                <path d="M0-15V-34M14-5L33-11M9 12L21 30M-9 12L-21 30M-14-5L-33-11"/>
                <path d="M-33-11L-27-29M33-11L27-29M-21 30L-7 39M21 30L7 39"/>
              </symbol>
              <symbol id="scene-moth" viewBox="-58 -42 116 84">
                <path d="M-7 0C-52-54-62-4-35 25C-20 38-9 22-3 7ZM7 0C52-54 62-4 35 25C20 38 9 22 3 7Z"/>
                <path d="M0-20V27M0-15L-9-28M0-15L9-28M-35 4L-16 9M35 4L16 9"/>
                <circle cx="-29" cy="0" r="5"/><circle cx="29" cy="0" r="5"/>
              </symbol>
              <symbol id="scene-lemon" viewBox="-44 -34 88 68">
                <path d="M-31 0C-24-22 24-22 31 0C24 22-24 22-31 0Z"/>
                <path d="M-31 0L-40-6L-34 5M31 0L40-6L34 5"/>
                <path d="M0-20C8-33 24-33 32-22C18-13 7-14 0-20Z"/>
                <path d="M7-20L25-25"/>
              </symbol>
              <symbol id="scene-bird" viewBox="-46 -40 92 80">
                <path d="M-34 12C-25-14-4-26 15-18C29-12 35 3 28 16C16 32-16 34-34 12Z"/>
                <path d="M-8-10C2-29 24-26 27-8C13-3 2 0-8-10Z"/>
                <path d="M27-9L44-2L27 3M-33 12L-44 19M-8 29L-12 39M12 29L16 39"/>
                <circle cx="19" cy="-8" r="2"/>
              </symbol>
              <symbol id="scene-pixel-star" viewBox="0 0 24 24">
                <path d="M8 0H16V8H24V16H16V24H8V16H0V8H8Z"/>
              </symbol>
              </symbol>
            </defs>
            <g className="scene-botanical">
              <path className="botanical-stem" d="M-18 5C34 76 3 137 50 207S22 339 70 414S42 573 88 650S72 765 110 848"/>
              <path className="botanical-stem" d="M408 5C353 87 389 160 337 229S374 371 320 448S355 600 303 676S315 785 270 849"/>
              <path className="botanical-stem thin" d="M-4 271C36 280 41 316 66 342M397 350C361 360 352 395 326 418M-5 615C35 608 51 630 79 662M397 605C359 600 344 626 315 657"/>
              <use href="#scene-leaf" x="0" y="25" width="44" height="56" transform="rotate(-35 22 53)"/>
              <use href="#scene-leaf" x="8" y="82" width="44" height="56" transform="rotate(30 30 110)"/>
              <use href="#scene-leaf" x="0" y="145" width="44" height="56" transform="rotate(-42 22 173)"/>
              <use href="#scene-leaf" x="32" y="205" width="44" height="56" transform="rotate(35 54 233)"/>
              <use href="#scene-leaf" x="10" y="270" width="44" height="56" transform="rotate(-35 32 298)"/>
              <use href="#scene-leaf" x="43" y="340" width="44" height="56" transform="rotate(35 65 368)"/>
              <use href="#scene-leaf" x="22" y="410" width="44" height="56" transform="rotate(-38 44 438)"/>
              <use href="#scene-leaf" x="52" y="485" width="44" height="56" transform="rotate(35 74 513)"/>
              <use href="#scene-leaf" x="31" y="555" width="44" height="56" transform="rotate(-37 53 583)"/>
              <use href="#scene-leaf" x="68" y="625" width="44" height="56" transform="rotate(33 90 653)"/>
              <use href="#scene-leaf" x="50" y="700" width="44" height="56" transform="rotate(-36 72 728)"/>
              <use href="#scene-leaf" x="74" y="770" width="44" height="56" transform="rotate(34 96 798)"/>
              <use href="#scene-leaf" x="349" y="30" width="44" height="56" transform="rotate(38 371 58)"/>
              <use href="#scene-leaf" x="332" y="100" width="44" height="56" transform="rotate(-33 354 128)"/>
              <use href="#scene-leaf" x="318" y="175" width="44" height="56" transform="rotate(39 340 203)"/>
              <use href="#scene-leaf" x="343" y="250" width="44" height="56" transform="rotate(-33 365 278)"/>
              <use href="#scene-leaf" x="307" y="320" width="44" height="56" transform="rotate(37 329 348)"/>
              <use href="#scene-leaf" x="329" y="395" width="44" height="56" transform="rotate(-35 351 423)"/>
              <use href="#scene-leaf" x="288" y="470" width="44" height="56" transform="rotate(38 310 498)"/>
              <use href="#scene-leaf" x="313" y="545" width="44" height="56" transform="rotate(-34 335 573)"/>
              <use href="#scene-leaf" x="278" y="625" width="44" height="56" transform="rotate(38 300 653)"/>
              <use href="#scene-leaf" x="293" y="700" width="44" height="56" transform="rotate(-32 315 728)"/>
              <use href="#scene-leaf" x="253" y="775" width="44" height="56" transform="rotate(37 275 803)"/>
              <path className="botanical-spark" d="M107 64l3-8 3 8 8 3-8 3-3 8-3-8-8-3ZM278 168l2-6 2 6 6 2-6 2-2 6-2-6-6-2ZM132 744l2-6 2 6 6 2-6 2-2 6-2-6-6-2Z"/>
              <circle className="botanical-berry" cx="28" cy="485" r="4"/><circle className="botanical-berry" cx="37" cy="497" r="3"/><circle className="botanical-berry" cx="363" cy="706" r="4"/>
            </g>
            <g className="scene-coquette">
              <path className="lace-line" d="M0 23H390M0 32H390M0 812H390M0 821H390"/>
              <path className="lace-scallop" d="M0 23Q10 7 20 23T40 23T60 23T80 23T100 23T120 23T140 23T160 23T180 23T200 23T220 23T240 23T260 23T280 23T300 23T320 23T340 23T360 23T380 23T400 23M0 812Q10 796 20 812T40 812T60 812T80 812T100 812T120 812T140 812T160 812T180 812T200 812T220 812T240 812T260 812T280 812T300 812T320 812T340 812T360 812T380 812T400 812"/>
              <path className="lace-stitch" d="M0 28H390M0 817H390"/>
              <use href="#scene-bow" x="10" y="150" width="66" height="58"/>
              <use href="#scene-bow" x="314" y="520" width="70" height="62"/>
              <use href="#scene-bow" x="324" y="74" width="42" height="38"/>
              <use href="#scene-heart" x="9" y="360" width="30" height="30"/>
              <use href="#scene-heart" x="348" y="285" width="26" height="26"/>
              <use href="#scene-heart" x="335" y="720" width="34" height="34"/>
              <use href="#scene-heart" x="45" y="770" width="22" height="22"/>
              <path className="coquette-flourish" d="M5 245C32 220 42 258 66 241M385 445C356 419 345 456 321 438M6 678C36 652 43 691 69 673M384 160C358 137 349 174 323 155"/>
            </g>
            <g className="scene-luxury">
              <path className="luxury-frame" d="M12 0V844M20 0V844M370 0V844M378 0V844"/>
              <path className="luxury-double-frame" d="M0 48H390M0 796H390"/>
              <use href="#scene-fan" x="-55" y="100" width="130" height="125"/>
              <use href="#scene-fan" x="315" y="100" width="130" height="125"/>
              <use href="#scene-fan" x="-38" y="740" width="100" height="96"/>
              <use href="#scene-fan" x="328" y="740" width="100" height="96"/>
              <path className="luxury-ray" d="M28 280L78 320M362 280L312 320M28 560L77 520M362 560L313 520"/>
              <path className="luxury-diamond" d="M195 70L204 81L195 92L186 81Z M195 752L204 763L195 774L186 763Z"/>
              <circle className="luxury-dot" cx="195" cy="81" r="2.5"/><circle className="luxury-dot" cx="195" cy="763" r="2.5"/>
            </g>
            <g className="scene-academia">
              <path className="academia-frame" d="M14 0V844M22 0V844M368 0V844M376 0V844"/>
              <path className="academia-arch" d="M22 180V68Q195-28 368 68V180M22 665V776Q195 872 368 776V665"/>
              <use href="#scene-rose" x="0" y="75" width="66" height="75"/>
              <use href="#scene-rose" x="328" y="120" width="62" height="70"/>
              <use href="#scene-rose" x="0" y="680" width="70" height="78"/>
              <use href="#scene-rose" x="325" y="655" width="70" height="78"/>
              <use href="#scene-rose" x="58" y="795" width="42" height="48"/>
              <use href="#scene-rose" x="292" y="4" width="42" height="48"/>
              <path className="academia-vine" d="M0 240C48 205 28 168 72 150M390 340C342 307 365 267 324 246M0 600C46 563 29 532 73 508M390 560C347 531 367 491 323 466"/>
              <path className="academia-book" d="M8 378H51V433H8ZM12 384H47M12 392H47M12 400H47M12 408H47M12 416H47M339 386H382V441H339ZM343 392H378M343 400H378M343 408H378M343 416H378M343 424H378"/>
              <path className="academia-seal" d="M195 27L204 38L195 49L186 38Z M195 795L204 806L195 817L186 806Z"/>
            </g>
            <g className="scene-celestial">
              <path className="celestial-orbit" d="M-38 420C-38 205 428 205 428 420S-38 635 -38 420Z"/>
              <path className="celestial-orbit" d="M-7 420C-7 275 397 275 397 420S-7 565 -7 420Z"/>
              <path className="celestial-orbit" d="M68 420C68 330 322 330 322 420S68 510 68 420Z"/>
              <circle className="solar-sun" cx="195" cy="420" r="47"/>
              <path className="solar-sun-rays" d="M195 345V324M195 516V495M120 420H99M291 420H270M142 367L127 352M263 488L248 473M248 367L263 352M127 488L142 473"/>
              <circle className="solar-planet solar-mercury" cx="116" cy="385" r="7"/>
              <circle className="solar-planet solar-venus" cx="76" cy="420" r="12"/>
              <circle className="solar-planet solar-earth" cx="195" cy="292" r="17"/>
              <path className="solar-earth-detail" d="M188 281L199 278L205 286L199 291L201 300L191 303L185 294Z"/>
              <circle className="solar-planet solar-mars" cx="315" cy="420" r="13"/>
              <circle className="solar-planet solar-jupiter" cx="195" cy="555" r="25"/>
              <path className="solar-jupiter-bands" d="M174 548Q195 556 216 548M172 560Q195 568 218 560"/>
              <circle className="solar-planet solar-saturn" cx="352" cy="315" r="18"/>
              <ellipse className="solar-saturn-ring" cx="352" cy="315" rx="31" ry="9" transform="rotate(-24 352 315)"/>
              <circle className="solar-planet solar-uranus" cx="55" cy="620" r="15"/>
              <circle className="solar-planet solar-neptune" cx="332" cy="650" r="16"/>
              <use href="#scene-pixel-star" x="24" y="75" width="17" height="17" className="celestial-star"/>
              <use href="#scene-pixel-star" x="342" y="250" width="13" height="13" className="celestial-star"/>
              <use href="#scene-pixel-star" x="82" y="710" width="14" height="14" className="celestial-star"/>
              <use href="#scene-pixel-star" x="280" y="130" width="11" height="11" className="celestial-star"/>
              <path d="M195 18V42M183 30H207M195 802V826M183 814H207" className="celestial-cross"/>
              <circle cx="35" cy="455" r="3" className="celestial-dot"/><circle cx="360" cy="520" r="2.5" className="celestial-dot"/><circle cx="284" cy="705" r="3" className="celestial-dot"/>
            </g>

            <g className="scene-mediterranean">
              <path className="med-tile-frame" d="M8 20H58V70H8ZM332 20H382V70H332ZM8 774H58V824H8ZM332 774H382V824H332Z"/>
              <path className="med-tile-star" d="M33 27L40 39L53 45L40 51L33 64L26 51L13 45L26 39Z M357 27L364 39L377 45L364 51L357 64L350 51L337 45L350 39Z M33 781L40 793L53 799L40 805L33 818L26 805L13 799L26 793Z M357 781L364 793L377 799L364 805L357 818L350 805L337 799L350 793Z"/>
              <path className="med-arch" d="M-12 250V120Q40 54 92 120V250M298 250V120Q350 54 402 120V250"/>
              <path className="med-vine" d="M0 320C48 280 24 238 73 210M390 470C344 438 366 400 317 370M0 620C42 578 30 548 75 520M390 700C350 663 365 631 320 605"/>
              <use href="#scene-lemon" x="10" y="286" width="56" height="44" className="med-lemon"/>
              <use href="#scene-lemon" x="323" y="450" width="55" height="43" className="med-lemon"/>
              <use href="#scene-lemon" x="28" y="650" width="45" height="36" className="med-lemon"/>
              <path className="med-leaf" d="M30 286C12 265 15 248 36 249C45 265 41 278 30 286ZM48 285C55 260 73 258 78 275C69 289 58 292 48 285ZM340 450C323 426 331 412 348 416C356 432 351 444 340 450Z"/>
              <path className="med-tile-lines" d="M0 95H390M0 100H390M0 744H390M0 749H390"/>
            </g>

            <g className="scene-retro-70s">
              <path className="retro-wave" d="M-20 100C30 60 80 140 130 100S230 60 280 100S380 140 420 100M-20 118C30 78 80 158 130 118S230 78 280 118S380 158 420 118"/>
              <path className="retro-wave" d="M-20 735C30 695 80 775 130 735S230 695 280 735S380 775 420 735M-20 753C30 713 80 793 130 753S230 713 280 753S380 793 420 753"/>
              <use href="#scene-flower" x="10" y="185" width="72" height="72" className="retro-flower"/>
              <use href="#scene-flower" x="306" y="298" width="64" height="64" className="retro-flower"/>
              <use href="#scene-flower" x="22" y="535" width="60" height="60" className="retro-flower"/>
              <use href="#scene-flower" x="321" y="625" width="72" height="72" className="retro-flower"/>
              <circle className="retro-sun" cx="195" cy="90" r="23"/>
              <path className="retro-ray" d="M195 54V42M195 138V126M159 90H147M243 90H231M170 65L161 56M220 115L229 124M220 65L229 56M170 115L161 124"/>
              <path className="retro-squiggle" d="M0 390C18 365 36 415 54 390S90 365 108 390S144 415 162 390M228 450C246 425 264 475 282 450S318 425 336 450S372 475 390 450"/>
            </g>

            <g className="scene-y2k-chrome-pop">
              <rect className="y2k-window" x="12" y="115" width="88" height="66" rx="12"/>
              <path className="y2k-window-bar" d="M13 132H99M25 123H26M36 123H37M47 123H48"/>
              <rect className="y2k-window" x="292" y="610" width="86" height="70" rx="12"/>
              <path className="y2k-window-bar" d="M293 628H377"/>
              <circle className="y2k-chrome" cx="335" cy="245" r="34"/>
              <circle className="y2k-chrome-highlight" cx="324" cy="234" r="11"/>
              <path className="y2k-spark" d="M52 260L59 282L82 289L59 296L52 319L45 296L22 289L45 282Z M270 70L275 86L291 91L275 96L270 112L265 96L249 91L265 86Z"/>
              <path className="y2k-pixel" d="M14 485H28V499H42V513H28V527H14V513H0V499H14ZM336 430H350V444H364V458H350V472H336V458H322V444H336Z"/>
              <path className="y2k-chrome-line" d="M0 750C40 710 75 790 115 750S190 710 230 750S305 790 345 750"/>
            </g>

            <g className="scene-enchanted-forest">
              <path className="forest-ground" d="M0 215C45 180 68 238 110 210S184 180 220 212S310 245 390 195V270H0Z"/>
              <path className="forest-tree" d="M-20 320L35 220L90 320H68L102 380H-2L29 320ZM330 280L365 210L402 280H386L415 328H315L346 280Z"/>
              <path className="forest-tree" d="M-12 720L28 645L68 720H52L82 770H-2L13 720ZM337 715L372 640L407 715H390L420 765H320L352 715Z"/>
              <use href="#scene-mushroom" x="14" y="400" width="70" height="82" className="forest-mushroom"/>
              <use href="#scene-mushroom" x="300" y="500" width="76" height="86" className="forest-mushroom"/>
              <use href="#scene-mushroom" x="70" y="690" width="52" height="60" className="forest-mushroom"/>
              <path className="forest-lantern" d="M290 300V350M277 350H303V395H277Z M274 350Q290 333 306 350"/>
              <path className="forest-light" d="M290 360L267 407H313Z"/>
              <circle className="forest-firefly" cx="115" cy="325" r="3"/><circle className="forest-firefly" cx="245" cy="448" r="2.5"/><circle className="forest-firefly" cx="180" cy="678" r="3"/>
            </g>

            <g className="scene-scandinavian-folk">
              <path className="folk-border" d="M0 42H390M0 50H390M0 794H390M0 802H390"/>
              <path className="folk-rosette" d="M195 28C174 7 156 27 176 45C153 63 176 82 195 62C214 82 237 63 214 45C234 27 216 7 195 28Z"/>
              <circle className="folk-center" cx="195" cy="45" r="7"/>
              <use href="#scene-bird" x="8" y="185" width="72" height="62" className="folk-bird"/>
              <use href="#scene-bird" x="310" y="555" width="72" height="62" className="folk-bird"/>
              <use href="#scene-flower" x="20" y="380" width="52" height="52" className="folk-flower"/>
              <use href="#scene-flower" x="320" y="265" width="54" height="54" className="folk-flower"/>
              <path className="folk-vine" d="M0 330C40 290 22 265 58 240M390 470C352 435 369 405 330 378M0 655C42 620 28 592 66 565M390 710C351 672 367 644 330 615"/>
              <path className="folk-diamond" d="M195 735L209 749L195 763L181 749Z M195 90L209 104L195 118L181 104Z"/>
            </g>

            <g className="scene-pixel-quest">
              <path className="pixel-frame" d="M12 90H40V78H350V90H378V165H366V679H378V754H350V766H40V754H12V679H24V165H12Z"/>
              <path className="pixel-grid" d="M0 260H390M0 266H390M0 610H390M0 616H390"/>
              <path className="pixel-path" d="M42 415H90V390H140V430H190V390H240V430H290V400H350"/>
              <path className="pixel-chest" d="M25 530H72V564H25Z M25 523H72V535H25Z M45 530V564"/>
              <path className="pixel-spark" d="M300 190H314V204H328V218H314V232H300V218H286V204H300Z M92 680H106V694H120V708H106V722H92V708H78V694H92Z"/>
              <path className="pixel-heart" d="M192 110H204V122H216V146H204V158H192V146H180V122H192Z"/>
              <path className="pixel-coins" d="M330 500H344V514H330Z M344 486H358V500H344Z M358 500H372V514H358Z"/>
            </g>

            <g className="scene-art-deco">
              <path className="deco-outer" d="M14 844V220A181 181 0 0 1 376 220V844M24 844V225A171 171 0 0 1 366 225V844"/>
              <path className="deco-fan" d="M195 190L65 55M195 190L105 30M195 190L145 15M195 190V8M195 190L245 15M195 190L285 30M195 190L325 55"/>
              <path className="deco-steps" d="M45 844H345M55 834H335M70 820H320M85 804H305M105 786H285"/>
              <path className="deco-lines" d="M0 470H92M298 470H390M0 486H70M320 486H390"/>
              <path className="deco-diamond" d="M195 405L211 421L195 437L179 421Z M195 690L211 706L195 722L179 706Z"/>
              <circle cx="195" cy="421" r="4" className="deco-dot"/>
            </g>

            <g className="scene-football-club">
              <path className="football-stadium-roof" d="M-24 182Q195 -44 414 182M-10 198Q195 -8 400 198"/>
              <path className="football-stand-line" d="M-8 218Q195 39 398 218M-8 246Q195 68 398 246M-8 274Q195 96 398 274"/>
              <path className="football-stand-seats" d="M10 214L22 205M43 192L55 183M76 174L88 166M302 166L314 174M335 183L347 192M368 205L380 214"/>
              <path className="football-pitch-edge" d="M35 300V778H355V300M35 300H355"/>
              <path className="football-pitch-line" d="M195 300V778"/>
              <circle className="football-center-circle" cx="195" cy="539" r="75"/>
              <circle className="football-center-spot" cx="195" cy="539" r="5"/>
              <path className="football-penalty-box" d="M35 405H103V673H35M355 405H287V673H355"/>
              <path className="football-goal-area" d="M35 468H72V610H35M355 468H318V610H355"/>
              <g className="football-goal">
                <path d="M118 300V258H166V300M118 270H166M127 258V300M138 258V300M151 258V300"/>
                <path d="M118 300L107 312M166 300L177 312"/>
              </g>
              <path className="football-corner-arcs" d="M35 324Q58 324 58 300M355 324Q332 324 332 300M35 754Q58 754 58 778M355 754Q332 754 332 778"/>
              <g className="football-lights">
                <path d="M24 155V112M366 155V112M18 112H44M353 112H379"/>
                <circle cx="21" cy="104" r="3"/><circle cx="31" cy="104" r="3"/><circle cx="41" cy="104" r="3"/>
                <circle cx="349" cy="104" r="3"/><circle cx="359" cy="104" r="3"/><circle cx="369" cy="104" r="3"/>
              </g>
              <g className="football-scoreboard">
                <path d="M145 82H245V127H145Z"/>
                <path d="M160 96H177V114H160ZM213 96H230V114H213Z"/>
                <path d="M193 100V110"/>
              </g>
              <use href="#scene-football" x="12" y="350" width="66" height="66" className="football-ball football-ball-one"/>
              <use href="#scene-football" x="305" y="690" width="48" height="48" className="football-ball football-ball-two"/>
              <path className="football-pennants" d="M12 286L38 298L12 310ZM378 286L352 298L378 310ZM12 710L38 722L12 734ZM378 710L352 722L378 734Z"/>
            </g>

            <g className="scene-dark-fairytale">
              <path className="fairytale-arch" d="M-20 844V190Q195-32 410 190V844M-2 844V205Q195 6 392 205V844"/>
              <path className="fairytale-thorn" d="M-10 270C48 245 18 210 70 180S115 140 100 100M400 405C342 380 372 340 320 310S275 270 290 230M-5 660C42 624 22 590 74 560M395 735C350 696 374 665 323 632"/>
              <path className="fairytale-thorn-leaf" d="M37 221L17 194L51 202ZM70 180L91 148L94 185ZM352 362L373 334L340 342ZM323 310L300 278L298 314Z"/>
              <use href="#scene-moth" x="8" y="340" width="82" height="60" className="fairytale-moth"/>
              <use href="#scene-moth" x="300" y="570" width="78" height="58" className="fairytale-moth"/>
              <use href="#scene-rose" x="2" y="700" width="70" height="80" className="fairytale-rose"/>
              <use href="#scene-rose" x="322" y="110" width="58" height="66" className="fairytale-rose"/>
              <path className="fairytale-moon" d="M195 52C166 76 171 119 205 130C181 147 146 128 148 92C150 57 178 38 195 52Z"/>
            </g>

            <g className="scene-paper-collage">
              <path className="collage-paper" d="M-8 120L24 114L51 121L78 115L107 122L135 116L166 122L193 116L225 123L254 116L286 122L318 115L350 123L398 116V180H-8Z"/>
              <path className="collage-paper-alt" d="M-6 664L20 658L44 666L71 659L96 666L122 660L150 666L179 660L208 666L236 660L264 666L294 659L324 666L352 659L398 667V730H-6Z"/>
              <path className="collage-tape" d="M36 105L105 105L98 131L29 131Z M282 642L355 642L348 669L275 669Z"/>
              <path className="collage-photo" d="M265 250H370V380H265Z M275 260H360V346H275Z M275 355H360V369H275Z"/>
              <path className="collage-doodle" d="M22 420C40 390 60 440 79 414S115 391 130 420M175 470C192 446 211 493 231 466S267 447 285 472"/>
              <path className="collage-stamp" d="M25 555H91V621H25Z M34 564H82V612H34Z"/>
              <use href="#scene-flower" x="38" y="570" width="42" height="42" className="collage-flower"/>
              <path className="collage-pin" d="M316 212C304 195 310 178 326 178S348 195 336 212L326 226Z"/>
              <circle className="collage-pin-dot" cx="326" cy="195" r="5"/>
            </g>

            <g className="scene-vintage-stationery">
              <path className="vintage-paper-edge" d="M-8 148L30 139L68 146L106 138L145 145L184 138L223 146L262 139L301 146L340 138L398 147V218H-8Z"/>
              <path className="vintage-letter" d="M18 300L166 268L235 396L87 428Z"/>
              <path className="vintage-letter-fold" d="M18 300L124 370L235 396M87 428L124 370L166 268"/>
              <path className="vintage-letter-lines" d="M61 326L150 307M70 346L159 327M80 367L170 347"/>
              <rect className="vintage-postmark-frame" x="274" y="292" width="88" height="92" rx="3" transform="rotate(7 274 292)"/>
              <path className="vintage-postmark-stamp" d="M286 309L346 316L340 368L280 361Z"/>
              <path className="vintage-postmark-rose" d="M311 323C325 318 335 330 327 340C335 352 320 361 309 351C294 351 292 335 305 330Z"/>
              <path className="vintage-postmark-lines" d="M295 373L364 381M299 382L360 390M303 391L356 399"/>
              <path className="vintage-quill" d="M48 664C80 608 125 557 199 500C185 571 133 634 48 664Z"/>
              <path className="vintage-quill-vein" d="M48 664C94 608 137 558 199 500M99 613L83 577M118 590L107 551M141 564L134 527M81 630L55 613M105 604L78 589M132 577L111 560M159 548L144 532"/>
              <path className="vintage-inkwell" d="M249 666L260 637H305L316 666V721H249Z"/>
              <path className="vintage-inkwell-neck" d="M263 637V624H302V637M257 666H308"/>
              <path className="vintage-inkwell-cap" d="M260 624L264 612H300L305 624Z"/>
              <path className="vintage-script" d="M24 756C46 736 58 780 82 757S119 738 139 761S176 782 194 757"/>
            </g>

            <g className="scene-marine-life">
              <path className="marine-depth" d="M0 150C54 130 95 164 145 148S240 132 290 150S355 165 390 146V205H0Z"/>
              <path className="marine-reef" d="M0 844V760C18 748 23 712 34 694C45 717 47 745 57 760C70 738 75 699 89 680C104 719 100 751 116 774C133 748 140 705 153 690C170 720 166 766 186 785V844Z"/>
              <path className="marine-reef" d="M390 844V772C367 751 365 719 353 697C338 720 339 750 328 772C310 750 304 711 289 691C274 724 279 760 262 782C245 755 238 717 225 701C209 735 215 772 197 791V844Z"/>
              <g className="marine-swimmer marine-swimmer-fish"><use href="#scene-fish" x="-10" y="385" width="74" height="48"/></g>
              <g className="marine-swimmer marine-swimmer-whale"><use href="#scene-whale" x="5" y="500" width="138" height="85"/></g>
              <g className="marine-swimmer marine-swimmer-turtle"><use href="#scene-turtle" x="20" y="650" width="98" height="76"/></g>
              <g className="marine-swimmer marine-swimmer-jelly"><use href="#scene-jellyfish" x="295" y="420" width="70" height="90"/></g>
              <use href="#scene-fish" x="305" y="220" width="66" height="42" className="marine-fish-static"/>
              <use href="#scene-shell" x="10" y="724" width="54" height="48" className="marine-shell"/>
              <path className="marine-bubbles" d="M70 350C56 329 77 320 66 300M86 370C100 348 85 335 97 318M280 520C264 500 282 486 271 468M300 535C314 513 300 499 312 482"/>
            </g>

            <g className="scene-dinosaur-world">
              <path className="dino-volcano" d="M-25 300L45 170L88 222L150 112L230 300Z"/>
              <path className="dino-lava" d="M131 151L150 112L168 155L156 176L144 161L136 180Z"/>
              <path className="dino-hill" d="M-20 700Q82 620 180 704T410 680V844H-20Z"/>
              <path className="dino-fern" d="M0 530Q35 480 58 425M24 492L4 462M42 465L27 438M57 430L77 405M0 790Q36 740 58 680"/>
              <g className="dino-trex" transform="translate(18 354)">
                <path d="M8 106Q-2 82 18 62L47 47Q59 18 91 12Q126 4 143 30L165 42L181 59L168 74L139 75L124 94L129 133L112 139L100 105L67 105L62 139L43 139L42 103L22 119Z"/>
                <path d="M89 20Q92 1 106 7Q118 13 112 26M140 42L160 48L169 59L145 58Z"/>
                <circle cx="143" cy="35" r="5" className="dino-eye"/><path d="M148 64L156 71L164 64M77 71L92 79L102 70" className="dino-mouth"/>
                <path d="M93 78L97 88L103 79M109 78L113 87L119 77" className="dino-teeth"/>
              </g>
              <g className="dino-stegosaurus" transform="translate(232 590)">
                <path d="M4 74Q8 38 43 35L94 42L121 58L111 76L92 72L82 96L66 96L62 74L34 74L30 96L15 96L15 71Z"/>
                <path d="M35 38L28 17L45 31L50 8L62 31L75 9L80 36L98 18L96 43"/><circle cx="111" cy="52" r="3"/>
              </g>
              <path className="dino-footprints" d="M305 155L315 142L325 155L320 165L310 165ZM338 194L348 181L358 194L353 204L343 204ZM28 245L38 232L48 245L43 255L33 255Z"/>
              <path className="dino-fossil" d="M268 760C250 738 274 714 294 728C311 741 302 767 281 769C261 771 260 746 278 743"/>
              <circle className="dino-egg" cx="86" cy="770" r="18"/><path className="dino-egg-crack" d="M83 753L91 765L84 774L94 788"/>
            </g>
            <g className="scene-princess-kingdom">
              <path className="princess-castle" d="M-12 844V260L28 228L68 260V844M322 844V260L362 228L402 260V844M65 844V335Q195 160 325 335V844Z"/>
              <path className="princess-tower" d="M-8 260V186L18 214L28 164L39 214L68 186V260M322 260V186L348 214L362 164L374 214L402 186V260"/>
              <path className="princess-main-arch" d="M119 844V478Q195 370 271 478V844"/>
              <path className="princess-window" d="M18 365V319Q38 290 58 319V365M332 365V319Q352 290 372 319V365M164 300V238Q195 197 226 238V300"/>
              <path className="princess-flags" d="M18 164V100L60 118L18 137M362 164V100L320 118L362 137M195 238V160L240 181L195 202"/>
              <path className="princess-garland" d="M0 80Q45 120 90 80T180 80T270 80T390 80"/>
              <path className="princess-star" d="M105 175L111 191L128 197L111 203L105 220L99 203L82 197L99 191Z M292 430L297 443L311 448L297 453L292 467L287 453L273 448L287 443Z"/>
              <path className="princess-rose-vine" d="M0 610Q45 565 20 520T58 445M390 610Q345 565 370 520T332 445"/><circle className="princess-gem" cx="195" cy="126" r="13"/>
              <g className="princess-character-stage">
                <rect className="princess-character-panel" x="8" y="449" width="374" height="168" rx="19"/>
                <image className="princess-official-cast" href="https://lumiere-a.akamaihd.net/v1/images/hb_disneyprincess_createyourworldcampaignportal_3497_v2_c34b141e.jpeg?region=0%2C0%2C2048%2C878&width=1536" x="14" y="455" width="362" height="156" preserveAspectRatio="xMidYMid slice" clipPath="url(#princess-character-clip)"/>
                <rect className="princess-character-frame" x="8" y="449" width="374" height="168" rx="19"/>
              </g>
            </g>
            <g className="scene-cars-adventure">
              <circle className="cars-sun" cx="314" cy="172" r="54"/>
              <path className="cars-mesa-back" d="M-18 360L26 304L62 322L112 248L151 282L194 218L242 279L278 242L325 300L364 266L410 329V520H-18Z"/>
              <path className="cars-mesa-front" d="M-20 430L30 378L68 394L120 330L168 376L214 298L264 367L304 334L352 390L412 350V620H-20Z"/>
              <path className="cars-town-roof" d="M-10 505L32 478L73 505L73 566H-10ZM270 488L312 455L354 488V562H270Z"/>
              <path className="cars-route-sign" d="M24 208H96L108 228L96 286H24L12 228Z"/>
              <text className="cars-route-text" x="60" y="242" textAnchor="middle">ROUTE</text>
              <text className="cars-route-number" x="60" y="271" textAnchor="middle">66</text>
              <path className="cars-track-outer" d="M-35 645C70 530 298 530 425 650"/>
              <path className="cars-track-inner" d="M-35 645C70 548 298 548 425 650"/>
              <path className="cars-checker-flag" d="M280 190V112H354V190M280 112H298V130H280M316 112H334V130H316M298 130H316V148H298M334 130H352V148H334M280 148H298V166H280M316 148H334V166H316"/>
              <image className="cars-official-mcqueen" href="https://lumiere-a.akamaihd.net/v1/images/lightningmcqueen_characterbio_2bd07a1c_78f6b425.jpeg?region=0%2C0%2C600%2C600" x="10" y="340" width="250" height="250" preserveAspectRatio="xMidYMid meet"/>
              <image className="cars-official-mater" href="https://lumiere-a.akamaihd.net/v1/images/mater_characterimage_b6ea14ea.jpeg?region=0%2C0%2C600%2C600" x="210" y="500" width="170" height="170" preserveAspectRatio="xMidYMid meet"/>
              <path className="cars-road-mark" d="M0 710H390M0 720H390"/>
              <path className="cars-speed-lines" d="M6 250H66M0 266H48M330 355H390M344 371H390M25 760H92M307 780H380"/>
            </g>
            <g className="scene-astronaut">
              <path className="astro-orbit" d="M-20 410C25 200 348 190 410 420S50 690 -20 410Z"/>
              <circle className="astro-planet astro-planet-one" cx="305" cy="180" r="56"/><path className="astro-planet-ring" d="M235 178Q305 115 375 178Q305 238 235 178Z"/>
              <circle className="astro-planet astro-planet-two" cx="72" cy="645" r="38"/><path className="astro-crater" d="M55 632Q67 618 78 632M84 651Q96 642 102 654M49 660Q59 653 66 665"/>
              <g className="astro-astronaut" transform="translate(115 320)">
                <circle cx="80" cy="78" r="57" className="astro-helmet"/><path d="M42 74Q80 26 118 74Q108 113 80 116Q52 113 42 74Z" className="astro-visor"/>
                <path d="M66 125L45 154L29 223H131L115 154L94 125Z" className="astro-suit"/>
                <path d="M31 163L4 190L20 204L48 182M129 163L156 190L140 204L112 182" className="astro-suit"/>
                <path d="M61 160H99V191H61Z" className="astro-panel"/><path d="M74 168H86M74 178H86M80 160V191" className="astro-panel-line"/>
                <path d="M57 222V248M103 222V248" className="astro-boot"/>
                <circle cx="62" cy="77" r="4" className="astro-eye"/><circle cx="98" cy="77" r="4" className="astro-eye"/>
              </g>
              <g className="astro-rocket" transform="translate(284 510) rotate(32)">
                <path d="M0 65Q-5 10 35 -20Q75 10 70 65L35 91Z"/><circle cx="35" cy="35" r="13" className="astro-rocket-window"/>
                <path d="M0 60L-20 86L6 80M70 60L90 86L64 80M24 88L20 111H50L46 88" className="astro-rocket-fin"/>
              </g>
              <path className="astro-star" d="M32 105L39 123L57 130L39 137L32 155L25 137L7 130L25 123Z M325 700L332 718L350 725L332 732L325 750L318 732L300 725L318 718Z"/>
              <path className="astro-satellite" d="M45 300L60 315L45 330L30 315Z M60 315L85 290M60 315L85 340M25 292L8 276L-7 291L10 307M65 346L82 362L97 347L80 331"/>
              <g className="astro-official-stage">
                <rect className="astro-buzz-frame" x="10" y="326" width="370" height="132" rx="19"/>
                <image className="astro-official-buzz" href="https://lumiere-a.akamaihd.net/v1/images/b_toystory_characterbanner_buzz_desktop_gradient_v2_78f93ff8.jpeg?region=0%2C0%2C2048%2C684&width=1536" x="16" y="332" width="358" height="120" preserveAspectRatio="xMidYMid slice" clipPath="url(#astro-buzz-clip)"/>
                <rect className="astro-sox-frame" x="232" y="644" width="150" height="90" rx="17"/>
                <image className="astro-official-sox" href="https://images.squarespace-cdn.com/content/v1/60241cb68df65b530cd84d95/1670461631952-F4HM2QOQJNZ688210LYV/b301_130_cs.sel16.1575.jpg" x="239" y="651" width="136" height="76" preserveAspectRatio="xMidYMid slice" clipPath="url(#astro-sox-clip)"/>
              </g>
            </g>
            <g className="scene-formula-one">
              <path className="f1-track-outer" d="M-35 110C90 5 400 90 385 260S-20 390 5 555S350 850 425 700"/>
              <path className="f1-track-inner" d="M-18 145C105 43 363 115 350 260S15 390 36 545S342 800 394 690"/>
              <path className="f1-track-center" d="M-26 128C98 24 380 100 367 260S-2 390 20 550S346 825 410 695"/>
              <path className="f1-curb" d="M-10 160L5 175M13 140L28 155M36 122L51 137M330 286L345 301M323 312L338 327M310 338L325 353M32 515L47 530M39 540L54 555"/>
              <g className="f1-car" transform="translate(82 330) rotate(-8)">
                <path d="M-10 0H10L22-24H47L57-10H92L105 0H125V18H104L95 34H76L67 18H34L25 34H6L-2 18H-10Z"/>
                <path d="M43-24L51-45H74L83-24M55-45V-57H70V-45" className="f1-cockpit"/>
                <path d="M-17-5H4M110-5H132M-12 27H12M105 27H129" className="f1-wing"/>
                <circle cx="18" cy="26" r="10" className="f1-tyre"/><circle cx="87" cy="26" r="10" className="f1-tyre"/>
              </g>
              <g className="f1-flag" transform="translate(270 160)">
                <path d="M0 0V85M0 4H80V52H0Z"/><path d="M0 4H20V28H0ZM40 4H60V28H40ZM20 28H40V52H20ZM60 28H80V52H60Z"/>
              </g>
              <path className="f1-speed" d="M20 740H140M38 758H126M255 80H350M273 98H335"/>
              <circle className="f1-trophy-star" cx="315" cy="610" r="24"/><path className="f1-trophy-star-lines" d="M315 573V647M278 610H352M289 584L341 636M341 584L289 636"/>
            </g>
          </svg>
  ), [data.theme]);

  return (
    <div className={'app-shell kids-experience theme-' + data.theme + ' mobile-designed-screen'}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><span>Z</span></div>
          <div><strong>Projeto Zero</strong><small>seu cantinho criativo</small></div>
        </div>
        <div className="sidebar-label">MEU ESPAÇO</div>
        <nav className="main-nav" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => (
            <button type="button" key={item.id} className={'nav-item ' + (activeView === item.id ? 'active' : '')} onClick={() => setActiveView(item.id)}>
              <span className="nav-icon">{item.icon}</span><span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-parent-area"><button type="button" className={activeView === 'parents' ? 'active' : ''} onClick={() => setActiveView('parents')}><span aria-hidden="true">⚙</span><span>Área dos responsáveis</span></button></div>
        <div className="sidebar-bottom">
          <span className="local-indicator"></span>
          <div><strong>{savedLabel}</strong><small>neste aparelho</small></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="finance-mobile-header mobile-page-header">
          <button type="button" className="finance-mobile-back" onClick={() => setMobileMenuOpen((open) => !open)} aria-label="Abrir menu">☰</button>
          <div className="finance-mobile-brand">
            <span className="brand-mark">Z</span>
            <span><strong>Projeto Zero</strong><small>{currentNav.label}</small></span>
          </div>
          <button type="button" className="finance-mobile-home" onClick={() => setActiveView('overview')} aria-label="Início">⌂</button>
        </header>
        <div className="theme-atmosphere" aria-hidden="true">
          {themeScenery}
          <span className="atmosphere-leaf leaf-one">❧</span>
          <span className="atmosphere-leaf leaf-two">❦</span>
          <span className="atmosphere-leaf leaf-three">❧</span>
          <span className="atmosphere-leaf leaf-four">❀</span>
          <span className="atmosphere-leaf leaf-five">❧</span>
          <span className="atmosphere-leaf leaf-six">❦</span>
          <span className="atmosphere-leaf leaf-seven">❧</span>
          <span className="atmosphere-leaf leaf-eight">❀</span>
          <span className="atmosphere-ornament ornament-one">୨୧</span>
          <span className="atmosphere-ornament ornament-two">✧</span>
          <span className="atmosphere-ornament ornament-three">❦</span>
          <span className="atmosphere-ornament ornament-four">◇</span>
        </div>
        <header className="topbar">
          <div className="breadcrumbs"><span>Meu espaço</span><span className="crumb-separator">/</span><strong>{currentNav.label}</strong></div>
          <div className="topbar-actions">
            <span className="save-status"><i></i>{savedLabel}</span>
            <button className="install-top-button" onClick={installApp} disabled={isInstalled}>{isInstalled ? 'Instalado' : 'Instalar app'}</button>
          </div>
        </header>
        <div className="page-content">
          <div className="page-heading">
            <div><span className="eyebrow">PROJETO ZERO</span><h1>{currentNav.label}</h1><p>{activeView === 'overview' ? 'Seu cantinho para organizar, criar e guardar suas ideias.' : activeView === 'parents' ? 'Configurações e ferramentas para adultos.' : 'Escolha, explore e faça no seu ritmo.'}</p></div>
            <ThemeMotif className="page-heading-motif" />
          </div>
          {renderView()}
        </div>
        <footer className="app-footer"><span>Projeto Zero · versão de teste pessoal</span><span>Seus dados ficam neste aparelho</span></footer>
        {mobileMenuOpen && <div className="mobile-menu-drawer" role="dialog" aria-label="Todas as seções">
          <div className="mobile-menu-title"><strong>Meu espaço</strong><button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Fechar menu">×</button></div>
          {NAV_ITEMS.map((item) => <button type="button" key={item.id} className={activeView === item.id ? 'active' : ''} onClick={() => { setActiveView(item.id); setMobileMenuOpen(false); setMobileRadialOpen(false); }}><span>{item.icon}</span>{item.label}<span className="mobile-menu-arrow">›</span></button>)}
          <div className="mobile-menu-parent-divider"></div>
          <button type="button" className={'mobile-menu-parent-link' + (activeView === 'parents' ? ' active' : '')} onClick={() => { setActiveView('parents'); setMobileMenuOpen(false); setMobileRadialOpen(false); }}><span>⚙</span>Área dos responsáveis<span className="mobile-menu-arrow">›</span></button>
        </div>}
        {mobileRadialOpen && <button type="button" className="mobile-radial-backdrop" aria-label="Fechar menu Mais" onClick={() => setMobileRadialOpen(false)} />}
        <div className={'mobile-radial-menu' + (mobileRadialOpen ? ' is-open' : '')} role="menu" aria-label="Mais opções" aria-hidden={!mobileRadialOpen}>
          <button type="button" role="menuitem" className="mobile-radial-item radial-overview" tabIndex={mobileRadialOpen ? 0 : -1} onClick={() => { setActiveView('overview'); setMobileRadialOpen(false); }}><span>⌂</span><small>Início</small></button>
          <button type="button" role="menuitem" className="mobile-radial-item radial-notes" tabIndex={mobileRadialOpen ? 0 : -1} onClick={() => { setActiveView('notes'); setMobileRadialOpen(false); }}><span>✎</span><small>Diário e caderno</small></button>
          <button type="button" role="menuitem" className="mobile-radial-item radial-finance" tabIndex={mobileRadialOpen ? 0 : -1} onClick={() => { setActiveView('themes'); setMobileRadialOpen(false); }}><span>✿</span><small>Temas</small></button>
          <button type="button" role="menuitem" className="mobile-radial-item radial-appearance" tabIndex={mobileRadialOpen ? 0 : -1} onClick={() => { setActiveView('parents'); setMobileRadialOpen(false); }}><span>⚙</span><small>Responsáveis</small></button>
        </div>
      </main>
        <nav className="finance-mobile-bottom-nav mobile-app-bottom-nav" aria-label="Navegação do celular">
          <button type="button" className={activeView === 'agenda' ? 'active' : ''} onClick={() => { setActiveView('agenda'); setMobileMenuOpen(false); setMobileRadialOpen(false); }} aria-label="Agenda"><span>▦</span><small>Agenda</small></button>
          <button type="button" className={activeView === 'tasks' ? 'active' : ''} onClick={() => { setActiveView('tasks'); setMobileMenuOpen(false); setMobileRadialOpen(false); }} aria-label="Tarefas"><span>✓</span><small>Tarefas</small></button>
          <button type="button" className={'finance-mobile-add radial-menu-trigger' + (mobileRadialOpen ? ' is-open' : '')} aria-haspopup="menu" aria-expanded={mobileRadialOpen} onClick={() => { setMobileMenuOpen(false); setMobileRadialOpen((open) => !open); }} aria-label={mobileRadialOpen ? 'Fechar Mais' : 'Mais'}><span>{mobileRadialOpen ? '×' : '＋'}</span><small>{mobileRadialOpen ? 'Fechar' : 'Mais'}</small></button>
          <button type="button" className={activeView === 'habits' ? 'active' : ''} onClick={() => { setActiveView('habits'); setMobileMenuOpen(false); setMobileRadialOpen(false); }} aria-label="Hábitos"><span>❧</span><small>Rotinas</small></button>
          <button type="button" className={activeView === 'goals' ? 'active' : ''} onClick={() => { setActiveView('goals'); setMobileMenuOpen(false); setMobileRadialOpen(false); }} aria-label="Metas"><span>↗</span><small>Conquistas</small></button>
        </nav>
    </div>
  );
}

export default App;
