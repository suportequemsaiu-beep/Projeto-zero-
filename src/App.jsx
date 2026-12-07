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
  const [savedLabel, setSavedLabel] = useState('Salvo neste aparelho');
  const [selectedDate, setSelectedDate] = useState(TODAY);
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

  const renderAgenda = () => {
    const dayEvents = data.events.filter((item) => item.date === selectedDate)
      .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    const agendaDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(selectedDate + 'T12:00:00');
      date.setDate(date.getDate() + index - 3);
      const iso = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
      return { iso, weekday: new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(date).replace('.', ''), day: date.getDate() };
    });
    return (
      <>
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
              <Field label="Data"><input name="date" type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} required /></Field>
              <Field label="Horário"><input name="time" type="time" /></Field>
            </div>
            <Field label="Local (opcional)"><input name="location" placeholder="Onde será?" /></Field>
            <FormButton>Salvar compromisso</FormButton>
          </form>
        </Panel>
        <Panel title="Seus compromissos" description="Toque em um dia para ver o que está marcado." className="mobile-agenda-list"
          action={<Field label="Data selecionada"><input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} /></Field>}>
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
          <svg className="botanical-branch-art" viewBox="0 0 390 844" preserveAspectRatio="none" focusable="false">
            <defs><g id="botanical-leaf"><path d="M0 0 C-18 -12 -31 -28 -32 -45 C-12 -42 2 -25 0 0Z"/><path d="M0 0 C18 -13 32 -28 34 -45 C13 -42 -2 -25 0 0Z"/><path d="M0 0 C-14 8 -25 22 -24 35 C-8 31 1 17 0 0Z"/><path d="M0 0 C15 8 27 22 25 35 C9 31 -1 17 0 0Z"/></g></defs>
            <g className="branch branch-left"><path className="branch-stem" d="M-14 5 C38 94 13 160 72 244 S39 390 91 480 S51 637 108 835"/><use href="#botanical-leaf" x="27" y="75" transform="rotate(-35 27 75)"/><use href="#botanical-leaf" x="43" y="128" transform="rotate(28 43 128)"/><use href="#botanical-leaf" x="35" y="195" transform="rotate(-42 35 195)"/><use href="#botanical-leaf" x="66" y="270" transform="rotate(36 66 270)"/><use href="#botanical-leaf" x="54" y="346" transform="rotate(-38 54 346)"/><use href="#botanical-leaf" x="81" y="427" transform="rotate(32 81 427)"/><use href="#botanical-leaf" x="66" y="516" transform="rotate(-40 66 516)"/><use href="#botanical-leaf" x="94" y="605" transform="rotate(33 94 605)"/><use href="#botanical-leaf" x="77" y="704" transform="rotate(-37 77 704)"/></g>
            <g className="branch branch-right"><path className="branch-stem" d="M408 28 C344 104 378 190 316 278 S359 429 300 518 S351 680 278 848"/><use href="#botanical-leaf" x="359" y="94" transform="rotate(38 359 94)"/><use href="#botanical-leaf" x="340" y="163" transform="rotate(-30 340 163)"/><use href="#botanical-leaf" x="331" y="245" transform="rotate(40 331 245)"/><use href="#botanical-leaf" x="304" y="333" transform="rotate(-34 304 333)"/><use href="#botanical-leaf" x="322" y="414" transform="rotate(38 322 414)"/><use href="#botanical-leaf" x="286" y="505" transform="rotate(-35 286 505)"/><use href="#botanical-leaf" x="306" y="600" transform="rotate(39 306 600)"/><use href="#botanical-leaf" x="274" y="700" transform="rotate(-36 274 700)"/></g>
            <g className="branch-sprig"><path className="branch-stem" d="M105 8 C138 42 161 56 199 70"/><use href="#botanical-leaf" x="132" y="33" transform="rotate(-40 132 33)"/><use href="#botanical-leaf" x="159" y="49" transform="rotate(38 159 49)"/><use href="#botanical-leaf" x="184" y="64" transform="rotate(-35 184 64)"/></g>
            <g className="branch-sprig"><path className="branch-stem" d="M288 842 C256 808 235 791 201 775"/><use href="#botanical-leaf" x="263" y="815" transform="rotate(35 263 815)"/><use href="#botanical-leaf" x="238" y="795" transform="rotate(-40 238 795)"/><use href="#botanical-leaf" x="216" y="780" transform="rotate(33 216 780)"/></g>
          </svg>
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
          {NAV_ITEMS.map((item) => <button type="button" key={item.id} className={activeView === item.id ? 'active' : ''} onClick={() => { setActiveView(item.id); setMobileMenuOpen(false); }}><span>{item.icon}</span>{item.label}<span className="mobile-menu-arrow">›</span></button>)}
        </div>}
        <nav className="finance-mobile-bottom-nav mobile-app-bottom-nav" aria-label="Navegação do celular">
          <button type="button" className={activeView === 'agenda' ? 'active' : ''} onClick={() => { setActiveView('agenda'); setMobileMenuOpen(false); }} aria-label="Agenda"><span>▦</span><small>Agenda</small></button>
          <button type="button" className={activeView === 'tasks' ? 'active' : ''} onClick={() => { setActiveView('tasks'); setMobileMenuOpen(false); }} aria-label="Tarefas"><span>✓</span><small>Tarefas</small></button>
          <button type="button" className="finance-mobile-add" onClick={() => {
            if (activeView === 'overview' || activeView === 'appearance') {
              setActiveView('agenda');
              setMobileMenuOpen(false);
              return;
            }
            const createPanel = document.querySelector('.mobile-create-panel');
            createPanel?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            const firstInput = createPanel?.querySelector('input:not([type="hidden"]),textarea,select');
            firstInput?.focus({ preventScroll: true });
            setMobileMenuOpen(false);
          }} aria-label="Adicionar"><span>＋</span><small>Adicionar</small></button>
          <button type="button" className={activeView === 'habits' ? 'active' : ''} onClick={() => { setActiveView('habits'); setMobileMenuOpen(false); }} aria-label="Hábitos"><span>❧</span><small>Hábitos</small></button>
          <button type="button" className={mobileMenuOpen ? 'active' : ''} onClick={() => setMobileMenuOpen((open) => !open)} aria-label="Mais seções"><span>•••</span><small>Mais</small></button>
        </nav>
      </main>
    </div>
  );
}

export default App;
