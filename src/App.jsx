import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'projeto-zero:personal-beta:v1';
const TODAY = new Date().toISOString().slice(0, 10);

const NAV_ITEMS = [
  { id: 'overview', label: 'Visão geral', icon: '⌂' },
  { id: 'agenda', label: 'Agenda', icon: '◷' },
  { id: 'tasks', label: 'Tarefas', icon: '✓' },
  { id: 'habits', label: 'Hábitos', icon: '◎' },
  { id: 'goals', label: 'Metas', icon: '↗' },
  { id: 'notes', label: 'Anotações', icon: '▤' },
  { id: 'finance', label: 'Financeiro', icon: '◈' },
  { id: 'appearance', label: 'Aparência e dados', icon: '⚙' }
];

const THEMES = [
  { id: 'luxury', name: 'Luxury', note: 'Neutro, bege e dourado', swatches: ['#f5f0e7', '#c3a574', '#354139'] },
  { id: 'coquette', name: 'Coquette', note: 'Rosa suave e delicado', swatches: ['#fbf0f2', '#d79eae', '#714957'] },
  { id: 'dark-academia', name: 'Dark Academia', note: 'Carvão, vinho e atmosfera de biblioteca', swatches: ['#211b20', '#642f43', '#a85a68'] },
  { id: 'botanical', name: 'Botanical', note: 'Verde natural e leve', swatches: ['#eef2e9', '#8ca17e', '#354b3a'] }
];

const INITIAL_DATA = {
  theme: 'luxury',
  tasks: [],
  events: [],
  habits: [],
  goals: [],
  notes: [],
  transactions: []
};

function makeId() {
  return globalThis.crypto?.randomUUID?.() || String(Date.now()) + Math.random().toString(16).slice(2);
}

function readStoredData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return INITIAL_DATA;
    const parsed = JSON.parse(saved);
    return {
      ...INITIAL_DATA,
      ...parsed,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : []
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

  const handleMobileQuickAdd = () => {
    setMobileRadialOpen(false);
    setMobileMenuOpen(false);
    if (activeView === 'overview' || activeView === 'appearance') {
      setActiveView('agenda');
      return;
    }
    const createPanel = document.querySelector('.mobile-create-panel');
    createPanel?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const firstInput = createPanel?.querySelector('input:not([type="hidden"]),textarea,select');
    firstInput?.focus({ preventScroll: true });
  };
  const [savedLabel, setSavedLabel] = useState('Salvo neste aparelho');
  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [agendaWeekStart, setAgendaWeekStart] = useState(() => getAgendaWeekStart(TODAY));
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
  const [noteSearch, setNoteSearch] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(
    typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches
  );

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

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

  const currentNav = NAV_ITEMS.find((item) => item.id === activeView) || NAV_ITEMS[0];
  const filteredNotes = useMemo(() => {
    const query = noteSearch.trim().toLocaleLowerCase('pt-BR');
    if (!query) return data.notes;
    return data.notes.filter((note) =>
      (note.title + ' ' + note.body).toLocaleLowerCase('pt-BR').includes(query)
    );
  }, [data.notes, noteSearch]);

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
    const date = String(form.get('date') || TODAY);
    updateList('events', (items) => [{
      id: makeId(),
      title,
      date,
      time: String(form.get('time') || ''),
      location: String(form.get('location') || ''),
      createdAt: new Date().toISOString()
    }, ...items].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)));
    setSelectedDate(date);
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
    if (habitFrequency !== 'Personalizada' && !habitTime) {
      alert('Escolha um horário para este hábito.');
      return;
    }
    updateList('habits', (items) => [{
      id: makeId(),
      title,
      frequency: habitFrequency,
      time: habitFrequency === 'Personalizada' ? '' : habitTime,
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
  };

  const exportData = () => {
    const payload = {
      product: 'Projeto Zero',
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      data
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'projeto-zero-backup-' + TODAY + '.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const importData = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const imported = parsed.data || parsed;
      const valid = imported && ['tasks', 'events', 'habits', 'goals', 'notes', 'transactions']
        .every((key) => Array.isArray(imported[key] || []));
      if (!valid) throw new Error('Formato de backup não reconhecido.');
      if (!window.confirm('Importar este backup e substituir os dados atuais deste aparelho?')) return;
      setData({ ...INITIAL_DATA, ...imported });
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
      <div className="welcome-card">
        <div>
          <span className="eyebrow">SEU ESPAÇO, NO SEU RITMO</span>
          <h2>{greeting()}.</h2>
          <p>Um lugar para organizar o que importa, sem complicar.</p>
          <span className="welcome-date">{new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(clock)} <span className="welcome-time">· {new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(clock)}</span></span>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="art-circle art-circle-one"></span>
          <span className="art-circle art-circle-two"></span>
          <span className="art-leaf">✳</span>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Tarefas em aberto</span>
          <strong>{activeTasks.length}</strong>
          <span className="stat-foot">no seu planejamento</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Compromissos hoje</span>
          <strong>{todayEvents.length}</strong>
          <span className="stat-foot">na sua agenda</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Hábitos concluídos</span>
          <strong>{completedHabits.length}<small> / {data.habits.length}</small></strong>
          <span className="stat-foot">registrados hoje</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Saldo registrado</span>
          <strong className="stat-money">{formatMoney(balance)}</strong>
          <span className="stat-foot">com base nos lançamentos manuais</span>
        </div>
      </div>

      <div className="dashboard-grid">
        <Panel title="Próximas tarefas" description="O que ainda está em aberto."
          action={<button className="text-button" onClick={() => setActiveView('tasks')}>Ver todas</button>}>
          {activeTasks.length === 0 ? (
            <EmptyState title="Tudo começa por aqui" message="Adicione uma tarefa para organizar seu dia." />
          ) : (
            <div className="item-list">
              {activeTasks.slice(0, 4).map((task) => (
                <div className="task-row" key={task.id}>
                  <button className="check-button" aria-label="Concluir tarefa" onClick={() => toggleTask(task.id)}></button>
                  <div className="item-copy">
                    <strong>{task.title}</strong>
                    <span>{task.dueDate ? 'Prazo: ' + formatDate(task.dueDate) : task.category}</span>
                  </div>
                  <span className={'priority priority-' + task.priority}>{task.priority === 'urgent' ? 'Urgente' : task.priority === 'high' ? 'Alta' : task.priority === 'low' ? 'Baixa' : 'Normal'}</span>
                </div>
              ))}
            </div>
          )}
        </Panel>
        <Panel title="Agenda de hoje" description="Seus compromissos do dia."
          action={<button className="text-button" onClick={() => setActiveView('agenda')}>Abrir agenda</button>}>
          {todayEvents.length === 0 ? (
            <EmptyState title="Seu dia está livre" message="Quando adicionar um compromisso, ele aparecerá aqui." />
          ) : (
            <div className="item-list">
              {todayEvents.slice(0, 4).map((item) => (
                <div className="event-row" key={item.id}>
                  <div className="event-time">{item.time || 'Dia todo'}</div>
                  <div className="item-copy"><strong>{item.title}</strong><span>{item.location || 'Compromisso'}</span></div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Visão financeira do mês" description="Acompanhamento manual, sem conexão bancária.">
        <div className="finance-overview">
          <div><span>Entradas</span><strong className="positive">{formatMoney(monthlyIncome)}</strong></div>
          <div><span>Saídas</span><strong className="negative">{formatMoney(monthlyExpenses)}</strong></div>
          <div><span>Resultado</span><strong>{formatMoney(monthlyIncome - monthlyExpenses)}</strong></div>
          <button className="button button-secondary" onClick={() => setActiveView('finance')}>Abrir financeiro</button>
        </div>
      </Panel>
    </>
  );

  const changeAgendaDate = (value) => {
    if (!value) return;
    setSelectedDate(value);
    const nextWeekStart = getAgendaWeekStart(value);
    if (nextWeekStart !== agendaWeekStart) setAgendaWeekStart(nextWeekStart);
  };

  const moveAgendaWeek = (offset) => {
    const nextWeekStart = shiftIsoDate(agendaWeekStart, offset * 7);
    setAgendaWeekStart(nextWeekStart);
    setSelectedDate(shiftIsoDate(selectedDate, offset * 7));
  };

  const renderAgenda = () => {
    const dayEvents = data.events.filter((item) => item.date === selectedDate)
      .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    return (
      <>
        <div className="agenda-week-toolbar">
          <button type="button" onClick={() => moveAgendaWeek(-1)} aria-label="Semana anterior">‹</button>
          <strong>{agendaWeekLabel}</strong>
          <button type="button" onClick={() => moveAgendaWeek(1)} aria-label="Próxima semana">›</button>
        </div>
        <div className="agenda-date-rail" aria-label="Escolher dia da agenda">
          {agendaDays.map((day) => (
            <button type="button" key={day.iso} className={selectedDate === day.iso ? 'selected' : ''} aria-pressed={selectedDate === day.iso} onClick={() => setSelectedDate(day.iso)}>
              <small>{day.weekday}</small><strong>{day.day}</strong>
            </button>
          ))}
        </div>
        <Panel title="Novo compromisso" description="Guarde um horário importante." className="mobile-create-panel mobile-agenda-compose">
          <form className="entry-form" onSubmit={addEvent}>
            <Field label="O que está marcado?"><input name="title" placeholder="Ex.: Consulta, aula, reunião..." required /></Field>
            <div className="agenda-date-time-fields">
              <Field label="Data"><input name="date" type="date" value={selectedDate} onChange={(event) => changeAgendaDate(event.target.value)} required /></Field>
              <Field label="Horário"><input name="time" type="time" /></Field>
            </div>
            <Field label="Local (opcional)"><input name="location" placeholder="Onde será?" /></Field>
            <FormButton>Salvar compromisso</FormButton>
          </form>
        </Panel>
        <Panel title="Seus compromissos" description="Toque em um dia para ver o que está marcado." className="mobile-agenda-list"
          action={<Field label="Data selecionada"><input type="date" value={selectedDate} onChange={(event) => changeAgendaDate(event.target.value)} /></Field>}>
          {dayEvents.length === 0 ? <EmptyState title="Nenhum compromisso nesta data" message="Use o formulário acima para adicionar um." /> : (
            <div className="item-list">
              {dayEvents.map((item) => (
                <div className="event-row event-row-large" key={item.id}>
                  <div className="event-time">{item.time || 'Dia todo'}</div>
                  <div className="item-copy"><strong>{item.title}</strong><span>{item.location || formatDate(item.date, { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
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
      <Panel title="Nova tarefa" description="Anote o próximo passo e siga no seu ritmo." className="mobile-create-panel mobile-task-compose">
        <form className="entry-form" onSubmit={addTask}>
          <Field label="O que você precisa fazer?"><input name="title" placeholder="Ex.: Estudar, comprar, resolver..." required /></Field>
          <Field label="Prazo (opcional)"><input name="dueDate" type="date" /></Field>
          <div className="task-choice-group">
            <strong>Prioridade</strong>
            <div className="task-choice-chips">
              {[{value:'low',label:'Baixa'},{value:'normal',label:'Normal'},{value:'high',label:'Alta'},{value:'urgent',label:'Urgente'}].map((item) => (
                <button type="button" key={item.value} className={'task-choice-chip priority-choice priority-' + item.value + (taskPriority === item.value ? ' selected' : '')} aria-pressed={taskPriority === item.value} onClick={() => setTaskPriority(item.value)}>{item.label}</button>
              ))}
            </div>
          </div>
          <div className="task-choice-group">
            <strong>Área</strong>
            <div className="task-choice-chips">
              {['Pessoal','Estudos','Trabalho','Casa','Outra'].map((item) => (
                <button type="button" key={item} className={'task-choice-chip ' + (taskCategory === item ? 'selected' : '')} aria-pressed={taskCategory === item} onClick={() => setTaskCategory(item)}>{item}</button>
              ))}
            </div>
            {taskCategory === 'Outra' && <Field label="Nome da área"><input name="categoryCustom" value={taskCustomCategory} onChange={(event) => setTaskCustomCategory(event.target.value)} placeholder="Ex.: Saúde, projeto..." /></Field>}
          </div>
          <FormButton>Adicionar à lista</FormButton>
        </form>
      </Panel>
      <Panel title="Sua lista" description={activeTasks.length + ' em aberto · ' + (data.tasks.length - activeTasks.length) + ' concluídas'} className="mobile-task-list">
        {data.tasks.length === 0 ? <EmptyState title="Nenhuma tarefa cadastrada" message="Adicione sua primeira tarefa no formulário acima." /> : (
          <div className="item-list">
            {data.tasks.map((task) => (
              <div className={'task-row ' + (task.done ? 'is-done' : '')} key={task.id}>
                <button className={'check-button ' + (task.done ? 'checked' : '')} aria-label="Alterar conclusão" onClick={() => toggleTask(task.id)}>{task.done ? '✓' : ''}</button>
                <div className="item-copy"><strong>{task.title}</strong><span>{task.dueDate ? 'Prazo: ' + formatDate(task.dueDate) : 'Sem prazo'} · {task.category}</span></div>
                <span className={'priority priority-' + task.priority}>{task.priority === 'urgent' ? 'Urgente' : task.priority === 'high' ? 'Alta' : task.priority === 'low' ? 'Baixa' : 'Normal'}</span>
                <button className="icon-button" aria-label="Excluir tarefa" onClick={() => removeItem('tasks', task.id)}>×</button>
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
      <Panel title="Nova rotina" description="Escolha algo pequeno que queira repetir." className="mobile-create-panel mobile-habit-compose">
        <form className="entry-form habit-form" onSubmit={addHabit}>
          <Field label="Hábito"><input name="title" placeholder="Ex.: Ler, caminhar, estudar..." required /></Field>
          <div className="habit-frequency-picker">
            <strong>Quando acontece?</strong>
            <div className="habit-frequency-options">
              {['Diário','Semanal','Personalizada'].map((frequency) => (
                <button type="button" key={frequency} className={habitFrequency === frequency ? 'selected' : ''} aria-pressed={habitFrequency === frequency} onClick={() => {
                  setHabitFrequency(frequency);
                  if (frequency === 'Personalizada') setCustomCalendarMonth(customHabitDate.slice(0, 7));
                }}>{frequency}</button>
              ))}
            </div>
            <input type="hidden" name="frequency" value={habitFrequency} />
          </div>
          {habitFrequency !== 'Personalizada' && (
            <Field label="Horário">
              <input type="time" value={habitTime} onChange={(event) => setHabitTime(event.target.value)} required />
            </Field>
          )}
          {habitFrequency === 'Semanal' && (
            <div className="habit-custom-days">
              <strong>Quais dias da semana?</strong>
              <p>O hábito ficará programado nos dias selecionados.</p>
              <div className="habit-day-options">
                {HABIT_WEEKDAYS.map((day) => (
                  <label className={'habit-day-option ' + (weeklyHabitDays.includes(day.value) ? 'selected' : '')} key={day.value}>
                    <input
                      type="checkbox"
                      checked={weeklyHabitDays.includes(day.value)}
                      onChange={(event) => setWeeklyHabitDays((current) => event.target.checked
                        ? [...current, day.value]
                        : current.filter((value) => value !== day.value)
                      )}
                    />
                    <span>{day.short}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          {habitFrequency === 'Personalizada' && (
            <div className="habit-custom-days habit-date-picker">
              <strong>Escolha as datas e horários</strong>
              <p>O calendário já fica aberto. Selecione um dia, defina o horário e adicione a ocorrência.</p>
              <div className="habit-inline-calendar">
                <div className="habit-calendar-header">
                  <button
                    className="habit-calendar-nav"
                    type="button"
                    aria-label="Mês anterior"
                    disabled={customCalendarMonth <= TODAY.slice(0, 7)}
                    onClick={() => setCustomCalendarMonth((month) => moveHabitCalendarMonth(month, -1))}
                  >‹</button>
                  <strong>{getHabitCalendarMonth(customCalendarMonth).label}</strong>
                  <button
                    className="habit-calendar-nav"
                    type="button"
                    aria-label="Próximo mês"
                    onClick={() => setCustomCalendarMonth((month) => moveHabitCalendarMonth(month, 1))}
                  >›</button>
                </div>
                <div className="habit-calendar-grid">
                  {HABIT_CALENDAR_WEEKDAYS.map((day) => (
                    <span className="habit-calendar-weekday" key={day}>{day}</span>
                  ))}
                  {Array.from({ length: getHabitCalendarMonth(customCalendarMonth).firstWeekday }, (_, index) => (
                    <span className="habit-calendar-empty" key={'blank-' + index}></span>
                  ))}
                  {Array.from({ length: getHabitCalendarMonth(customCalendarMonth).daysInMonth }, (_, index) => index + 1).map((day) => {
                    const date = getHabitCalendarDate(customCalendarMonth, day);
                    const scheduled = customHabitOccurrences.some((item) => item.date === date);
                    const selected = customHabitDate === date;
                    return (
                      <button
                        className={'habit-calendar-day ' + (selected ? 'selected' : '') + (scheduled ? ' scheduled' : '')}
                        type="button"
                        key={date}
                        disabled={date < TODAY}
                        aria-pressed={selected}
                        aria-label={formatHabitDate(date) + (scheduled ? ', já adicionada' : '')}
                        onClick={() => {
                          setCustomHabitDate(date);
                          setCustomHabitTime(customHabitOccurrences.find((item) => item.date === date)?.time || '');
                        }}
                      >
                        {day}
                        {scheduled && <span className="habit-calendar-dot"></span>}
                      </button>
                    );
                  })}
                </div>
                <small className="habit-calendar-selection">
                  Data selecionada: <strong>{formatHabitDate(customHabitDate)}</strong>
                </small>
              </div>
              <div className="habit-date-add-row habit-date-add-row-custom">
                <Field label="Horário dessa data"><input type="time" value={customHabitTime} onChange={(event) => setCustomHabitTime(event.target.value)} required /></Field>
                <button
                  className="button button-secondary"
                  type="button"
                  disabled={!customHabitDate || !customHabitTime || customHabitOccurrences.some((item) => item.date === customHabitDate)}
                  onClick={() => setCustomHabitOccurrences((current) => [...current, { date: customHabitDate, time: customHabitTime }].sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time)))}
                >
                  Adicionar data
                </button>
              </div>
              {customHabitOccurrences.length > 0 ? (
                <div className="habit-selected-dates">
                  {customHabitOccurrences.map((item) => (
                    <span className="habit-date-chip" key={item.date}>
                      {formatHabitDate(item.date)} · {item.time}
                      <button type="button" aria-label="Remover data" onClick={() => setCustomHabitOccurrences((current) => current.filter((value) => value.date !== item.date))}>×</button>
                    </span>
                  ))}
                </div>
              ) : <small className="habit-date-empty">Nenhuma data e horário adicionados ainda.</small>}
            </div>
          )}
          <FormButton>Adicionar hábito</FormButton>
        </form>
      </Panel>
      <Panel title="Suas rotinas" description="Marque quando concluir. O registro pode ser desfeito.">
        {data.habits.length === 0 ? <EmptyState title="Comece com um hábito" message="Adicione uma rotina para acompanhar sua regularidade." /> : (
          <div className="habit-grid">
            {data.habits.map((habit) => {
              const done = isHabitDone(habit);
              const scheduledToday = isHabitScheduledToday(habit);
              return (
                <article className={'habit-card ' + (done ? 'habit-done' : '')} key={habit.id}>
                  <div className="habit-card-top"><span className="habit-symbol">{done ? '✓' : '◎'}</span><button className="icon-button" onClick={() => removeItem('habits', habit.id)} aria-label="Excluir hábito">×</button></div>
                  <strong>{habit.title}</strong>
                  <span>{getHabitFrequencyLabel(habit)}</span>
                  <small className="habit-time-label">{getHabitTimeLabel(habit)}</small>
                  {habit.frequency === 'Personalizada' ? (
                    <div className="habit-time-overrides">
                      {getCustomHabitOccurrences(habit).map((item) => (
                        <span className="habit-time-override" key={item.date}>
                          {formatHabitDate(item.date)} · {item.time || 'sem horário'}
                          <button type="button" aria-label="Remover data e horário" onClick={() => removeHabitScheduledTime(habit, item.date)}>×</button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="habit-time-overrides">
                      {(habit.timeOverrides || []).slice().sort((x, y) => x.date.localeCompare(y.date)).map((item) => (
                        <span className="habit-time-override" key={item.date}>
                          {formatHabitDate(item.date)} · {item.time}
                          <button type="button" aria-label="Voltar ao horário padrão" onClick={() => removeHabitScheduledTime(habit, item.date)}>×</button>
                        </span>
                      ))}
                    </div>
                  )}
                  <button
                    className="button button-secondary habit-edit-time"
                    type="button"
                    onClick={() => {
                      const opening = editingHabitScheduleId !== habit.id;
                      setEditingHabitScheduleId(opening ? habit.id : null);
                      setEditingHabitBaseTime(habit.time || '');
                      setEditingHabitDate('');
                      setEditingHabitTime('');
                    }}
                  >
                    {editingHabitScheduleId === habit.id ? 'Fechar horários' : 'Ajustar horários'}
                  </button>
                  {editingHabitScheduleId === habit.id && (
                    <div className="habit-saved-time-editor">
                      {habit.frequency !== 'Personalizada' && (
                        <div className="habit-base-time-editor">
                          <Field label="Horário padrão"><input type="time" value={editingHabitBaseTime} onChange={(event) => setEditingHabitBaseTime(event.target.value)} /></Field>
                          <button className="button button-secondary" type="button" onClick={() => saveHabitBaseTime(habit)}>Salvar padrão</button>
                        </div>
                      )}
                      <div className="habit-date-add-row">
                        <Field label="Data da ocorrência"><input type="date" min={TODAY} value={editingHabitDate} onChange={(event) => setEditingHabitDate(event.target.value)} /></Field>
                        <Field label="Horário dessa data"><input type="time" value={editingHabitTime} onChange={(event) => setEditingHabitTime(event.target.value)} /></Field>
                        <button className="button button-primary" type="button" disabled={!editingHabitDate || !editingHabitTime} onClick={() => saveHabitOccurrenceTime(habit)}>
                          {habit.frequency === 'Personalizada' ? 'Adicionar data' : 'Salvar exceção'}
                        </button>
                      </div>
                      <small className="habit-date-empty">
                        {habit.frequency === 'Personalizada'
                          ? 'Adicione uma data com seu próprio horário ou altere uma data já existente.'
                          : 'O horário escolhido vale apenas para essa data. Nas outras, vale o horário padrão.'}
                      </small>
                    </div>
                  )}
                  {!scheduledToday && <small className="habit-next-day">Próximo: {getNextHabitDay(habit)}</small>}
                  <button
                    className={'button ' + (done ? 'button-secondary' : 'button-primary')}
                    disabled={!scheduledToday}
                    onClick={() => toggleHabit(habit.id)}
                  >
                    {done ? (habit.frequency === 'Semanal' ? 'Concluído nesta semana' : 'Concluído hoje') : scheduledToday ? 'Marcar como feito' : 'Fora dos dias escolhidos'}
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
      <Panel title="Novo objetivo" description="Transforme uma intenção em um próximo passo." className="mobile-create-panel mobile-goal-compose">
        <form className="entry-form" onSubmit={addGoal}>
          <Field label="O que você quer alcançar?"><input name="title" placeholder="Ex.: Concluir um curso..." required /></Field>
          <Field label="Data desejada (opcional)"><input name="targetDate" type="date" /></Field>
          <FormButton>Guardar objetivo</FormButton>
        </form>
      </Panel>
      <Panel title="Seus objetivos" description="Acompanhe cada conquista no seu ritmo." className="mobile-goal-list">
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
    const editing = data.notes.find((note) => note.id === editingNoteId);
    return (
      <>
        <Panel title={editing ? 'Editar página' : 'Nova página'} description="Um espaço livre para suas ideias e lembretes." className="mobile-create-panel mobile-note-compose">
          <form key={editing?.id || 'new-note'} className="note-form" onSubmit={saveNote}>
            <Field label="Título da página"><input name="title" defaultValue={editing?.title || ''} placeholder="Dê um nome para esta ideia..." /></Field>
            <Field label="Escreva livremente"><textarea name="body" rows="6" defaultValue={editing?.body || ''} placeholder="Comece a escrever..." /></Field>
            <div className="form-actions"><FormButton>{editing ? 'Salvar página' : 'Guardar anotação'}</FormButton>{editing && <button type="button" className="button button-secondary" onClick={() => setEditingNoteId(null)}>Cancelar</button>}</div>
          </form>
        </Panel>
        <Panel title="Seu caderno" description={data.notes.length + ' páginas guardadas'} className="mobile-notes-list">
          <div className="search-field"><span>⌕</span><input value={noteSearch} onChange={(event) => setNoteSearch(event.target.value)} placeholder="Buscar nas anotações..." /></div>
          {filteredNotes.length === 0 ? <EmptyState title="Nenhuma anotação encontrada" message="Crie uma anotação ou tente outra busca." /> : (
            <div className="notes-grid">
              {filteredNotes.map((note) => (
                <article className="note-card" key={note.id}>
                  <div className="note-card-heading"><span>{formatDate((note.updatedAt || note.createdAt || TODAY).slice(0, 10))}</span><div><button className="icon-button" onClick={() => setEditingNoteId(note.id)} aria-label="Editar anotação">✎</button><button className="icon-button" onClick={() => removeItem('notes', note.id)} aria-label="Excluir anotação">×</button></div></div>
                  <strong>{note.title}</strong><p>{note.body || 'Sem conteúdo.'}</p>
                </article>
              ))}
            </div>
          )}
        </Panel>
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
        <div className="finance-balance-detail"><div><span>Entradas no mês</span><b className="positive">{formatMoney(monthlyIncome)}</b></div><div><span>Saídas no mês</span><b className="negative">{formatMoney(monthlyExpenses)}</b></div></div>
      </div>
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
      <Panel title="Movimentações" description={data.transactions.length + ' lançamentos registrados'}>
        {data.transactions.length === 0 ? <EmptyState title="Seu financeiro está vazio" message="Adicione uma receita ou despesa para começar." /> : (
          <div className="item-list">
            {data.transactions.map((item) => (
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

    const renderAppearance = () => (
    <>
      <Panel title="Temas incluídos" description="A aparência muda sem alterar seus dados.">
        <div className="theme-grid">
          {THEMES.map((theme) => (
            <button type="button" key={theme.id} className={'theme-card ' + (data.theme === theme.id ? 'selected' : '')} onClick={() => setData((current) => ({ ...current, theme: theme.id }))}>
              <div className={'theme-preview theme-preview-' + theme.id} style={{ background: theme.swatches[0] }}><span style={{ background: theme.swatches[1] }}></span><span style={{ background: theme.swatches[2] }}></span><span style={{ background: theme.swatches[1] }}></span></div>
              <strong>{theme.name}</strong><small>{theme.note}</small>
              {data.theme === theme.id && <span className="theme-selected">Selecionado</span>}
            </button>
          ))}
        </div>
      </Panel>
      <Panel title="Seus dados" description="Por enquanto, os dados ficam somente neste navegador e aparelho.">
        <div className="data-tools">
          <div><strong>Exportar backup</strong><p>Baixe uma cópia em JSON para guardar ou transferir manualmente.</p></div>
          <button className="button button-secondary" onClick={exportData}>Exportar dados</button>
          <div><strong>Importar backup</strong><p>Substitui os dados locais pelos dados de um arquivo JSON exportado.</p></div>
          <label className="button button-secondary file-button">Escolher arquivo<input type="file" accept="application/json,.json" onChange={importData} /></label>
          <div className="data-danger"><strong>Limpar dados deste aparelho</strong><p>Apaga tarefas, agenda, hábitos, metas, anotações e lançamentos locais.</p></div>
          <button className="button button-danger" onClick={resetData}>Limpar dados</button>
        </div>
      </Panel>
      <Panel title="Instalação" description="Use o Projeto Zero como um aplicativo na tela inicial.">
        <div className="install-row"><div><strong>{isInstalled ? 'Aplicativo instalado' : 'Instalar no aparelho'}</strong><p>{isInstalled ? 'O Projeto Zero está em modo de aplicativo.' : 'A instalação depende do navegador e da hospedagem em HTTPS.'}</p></div><button className="button button-primary" onClick={installApp} disabled={isInstalled}> {isInstalled ? 'Instalado' : 'Instalar'}</button></div>
      </Panel>
      <div className="privacy-note"><strong>Privacidade nesta versão</strong><p>Não cadastre senhas, documentos, dados bancários ou informações que você não queira manter no armazenamento do navegador. Limpar os dados do navegador pode apagar este planner. Exporte backups regularmente.</p></div>
    </>
  );

  const renderView = () => {
    switch (activeView) {
      case 'agenda': return renderAgenda();
      case 'tasks': return renderTasks();
      case 'habits': return renderHabits();
      case 'goals': return renderGoals();
      case 'notes': return renderNotes();
      case 'finance': return renderFinance();
      case 'appearance': return renderAppearance();
      default: return renderOverview();
    }
  };

  const themeScenery = useMemo(() => (
    <svg className="theme-scenery-art" viewBox="0 0 390 844" preserveAspectRatio="none" focusable="false">
            <defs>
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
          </svg>
  ), [data.theme]);

  return (
    <div className={'app-shell theme-' + data.theme + ' mobile-designed-screen' + (activeView === 'finance' ? ' finance-screen' : '')}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><span>Z</span></div>
          <div><strong>Projeto Zero</strong><small>organize seu mundo</small></div>
        </div>
        <div className="sidebar-label">ESPAÇO PESSOAL</div>
        <nav className="main-nav" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => (
            <button type="button" key={item.id} className={'nav-item ' + (activeView === item.id ? 'active' : '')} onClick={() => setActiveView(item.id)}>
              <span className="nav-icon">{item.icon}</span><span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <span className="local-indicator"></span>
          <div><strong>{savedLabel}</strong><small>modo de teste pessoal</small></div>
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
            <div><span className="eyebrow">PROJETO ZERO</span><h1>{currentNav.label}</h1><p>{activeView === 'overview' ? 'Seu dia, suas prioridades e seu espaço.' : 'Organize e acompanhe suas informações.'}</p></div>
            <ThemeMotif className="page-heading-motif" />
          </div>
          {renderView()}
        </div>
        <footer className="app-footer"><span>Projeto Zero · versão de teste pessoal</span><span>Seus dados ficam neste aparelho</span></footer>
        {mobileMenuOpen && <div className="mobile-menu-drawer" role="dialog" aria-label="Todas as seções">
          <div className="mobile-menu-title"><strong>Seu espaço</strong><button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Fechar menu">×</button></div>
          {NAV_ITEMS.map((item) => <button type="button" key={item.id} className={activeView === item.id ? 'active' : ''} onClick={() => { setActiveView(item.id); setMobileMenuOpen(false); setMobileRadialOpen(false); }}><span>{item.icon}</span>{item.label}<span className="mobile-menu-arrow">›</span></button>)}
        </div>}
        {mobileRadialOpen && <button type="button" className="mobile-radial-backdrop" aria-label="Fechar menu Mais" onClick={() => setMobileRadialOpen(false)} />}
        <div className={'mobile-radial-menu' + (mobileRadialOpen ? ' is-open' : '')} role="menu" aria-label="Mais opções" aria-hidden={!mobileRadialOpen}>
          <button type="button" role="menuitem" className="mobile-radial-item radial-overview" tabIndex={mobileRadialOpen ? 0 : -1} onClick={() => { setActiveView('overview'); setMobileRadialOpen(false); }}><span>⌂</span><small>Visão geral</small></button>
          <button type="button" role="menuitem" className="mobile-radial-item radial-notes" tabIndex={mobileRadialOpen ? 0 : -1} onClick={() => { setActiveView('notes'); setMobileRadialOpen(false); }}><span>▤</span><small>Anotações</small></button>
          <button type="button" role="menuitem" className="mobile-radial-item radial-add" tabIndex={mobileRadialOpen ? 0 : -1} onClick={handleMobileQuickAdd}><span>✚</span><small>Adicionar</small></button>
          <button type="button" role="menuitem" className="mobile-radial-item radial-finance" tabIndex={mobileRadialOpen ? 0 : -1} onClick={() => { setActiveView('finance'); setMobileRadialOpen(false); }}><span>◈</span><small>Financeiro</small></button>
          <button type="button" role="menuitem" className="mobile-radial-item radial-appearance" tabIndex={mobileRadialOpen ? 0 : -1} onClick={() => { setActiveView('appearance'); setMobileRadialOpen(false); }}><span>⚙</span><small>Aparência</small></button>
        </div>
        <nav className="finance-mobile-bottom-nav mobile-app-bottom-nav" aria-label="Navegação do celular">
          <button type="button" className={activeView === 'agenda' ? 'active' : ''} onClick={() => { setActiveView('agenda'); setMobileMenuOpen(false); setMobileRadialOpen(false); }} aria-label="Agenda"><span>▦</span><small>Agenda</small></button>
          <button type="button" className={activeView === 'tasks' ? 'active' : ''} onClick={() => { setActiveView('tasks'); setMobileMenuOpen(false); setMobileRadialOpen(false); }} aria-label="Tarefas"><span>✓</span><small>Tarefas</small></button>
          <button type="button" className={'finance-mobile-add radial-menu-trigger' + (mobileRadialOpen ? ' is-open' : '')} aria-haspopup="menu" aria-expanded={mobileRadialOpen} onClick={() => { setMobileMenuOpen(false); setMobileRadialOpen((open) => !open); }} aria-label={mobileRadialOpen ? 'Fechar Mais' : 'Mais'}><span>{mobileRadialOpen ? '×' : '＋'}</span><small>{mobileRadialOpen ? 'Fechar' : 'Mais'}</small></button>
          <button type="button" className={activeView === 'habits' ? 'active' : ''} onClick={() => { setActiveView('habits'); setMobileMenuOpen(false); setMobileRadialOpen(false); }} aria-label="Hábitos"><span>❧</span><small>Hábitos</small></button>
          <button type="button" className={activeView === 'goals' ? 'active' : ''} onClick={() => { setActiveView('goals'); setMobileMenuOpen(false); setMobileRadialOpen(false); }} aria-label="Metas"><span>↗</span><small>Metas</small></button>
        </nav>
      </main>
    </div>
  );
}

export default App;
