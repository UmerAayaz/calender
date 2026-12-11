import type { Row, Values } from './calendarHelpers';

// ─── Storage keys ────────────────────────────────────────────────
const KEY_CALENDARS = 'bcdemo.calendars';
const KEY_HOLIDAYS = 'bcdemo.holidays';
const KEY_SEQ = 'bcdemo.seq';

// ─── Seed data ───────────────────────────────────────────────────
const SEED_CALENDARS: Row[] = [
  {
    id: 1,
    name: 'Default Business Calendar',
    timeZone: 'Asia/Karachi',
    workStart: '09:00:00',
    workEnd: '17:00:00',
    daysId: 'mon-fri',
    isDefault: true,
    isRamadan: true,
    ramadanStart: '09:00:00',
    ramadanEnd: '14:00:00',
    ramadanStartDate: '2026-02-18',
    ramadanEndDate: '2026-03-19',
  },
  {
    id: 2,
    name: 'Branch Operations (Mon–Sat)',
    timeZone: 'Asia/Karachi',
    workStart: '10:00:00',
    workEnd: '18:00:00',
    daysId: 'mon-sat',
    isDefault: false,
    isRamadan: true,
    ramadanStart: '10:00:00',
    ramadanEnd: '15:00:00',
    ramadanStartDate: '2026-02-18',
    ramadanEndDate: '2026-03-19',
  },
  {
    id: 3,
    name: '24/7 Support',
    timeZone: 'Asia/Karachi',
    workStart: '00:00:00',
    workEnd: '23:59:00',
    daysId: 'mon-sun',
    isDefault: false,
    isRamadan: false,
    ramadanStart: '',
    ramadanEnd: '',
    ramadanStartDate: '',
    ramadanEndDate: '',
  },
];

const SEED_HOLIDAYS: Row[] = [
  { id: 1, calendarId: 1, name: 'Kashmir Day', holidayDate: '2026-02-05T00:00:00' },
  { id: 2, calendarId: 1, name: 'Pakistan Day', holidayDate: '2026-03-23T00:00:00' },
  { id: 3, calendarId: 1, name: 'Eid ul-Fitr (Day 1)', holidayDate: '2026-03-20T00:00:00' },
  { id: 4, calendarId: 1, name: 'Eid ul-Fitr (Day 2)', holidayDate: '2026-03-21T00:00:00' },
  { id: 5, calendarId: 2, name: 'Labour Day', holidayDate: '2026-05-01T00:00:00' },
  { id: 6, calendarId: 2, name: 'Independence Day', holidayDate: '2026-08-14T00:00:00' },
  { id: 7, calendarId: 2, name: 'Iqbal Day', holidayDate: '2026-11-09T00:00:00' },
  { id: 8, calendarId: 3, name: 'New Year', holidayDate: '2026-01-01T00:00:00' },
];

// ─── Helpers ─────────────────────────────────────────────────────
const delay = (ms = 250) => new Promise<void>((res) => setTimeout(res, ms));

function load<T>(key: string, seed: T): T {
  const raw = localStorage.getItem(key);
  if (!raw) {
    localStorage.setItem(key, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return seed;
  }
}

function persist(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

function nextId(): number {
  const n = Number(localStorage.getItem(KEY_SEQ) ?? '100');
  const next = n + 1;
  localStorage.setItem(KEY_SEQ, String(next));
  return next;
}

/** Console ya button se call karo — mock data reset kar dega. */
export function resetMockData() {
  localStorage.removeItem(KEY_CALENDARS);
  localStorage.removeItem(KEY_HOLIDAYS);
  localStorage.removeItem(KEY_SEQ);
  window.location.reload();
}

export function apiErrorText(e: unknown): string {
  return (e as Error)?.message ?? 'Something went wrong';
}

// ─── CALENDARS ───────────────────────────────────────────────────
export async function getCalendars(): Promise<Row[]> {
  await delay();
  return load(KEY_CALENDARS, SEED_CALENDARS);
}

export async function getCalendar(id: number): Promise<Row> {
  await delay();
  const all = load(KEY_CALENDARS, SEED_CALENDARS);
  const found = all.find((c) => Number(c.id) === id);
  if (!found) throw new Error('Calendar not found');
  return found;
}

export async function saveBusinessCalendar(data: Values): Promise<unknown> {
  await delay();
  const all = load(KEY_CALENDARS, SEED_CALENDARS);
  const incomingId = Number(data.id ?? 0);

  if (incomingId > 0) {
    const idx = all.findIndex((c) => Number(c.id) === incomingId);
    if (idx < 0) throw new Error('Calendar not found');
    all[idx] = { ...all[idx], ...data, id: incomingId };
  } else {
    all.push({ ...data, id: nextId() } as Row);
  }
  persist(KEY_CALENDARS, all);
  return { isSuccess: true };
}

export async function removeBusinessCalendar(
  id: number,
  _userId: number,
): Promise<unknown> {
  await delay();
  const all = load(KEY_CALENDARS, SEED_CALENDARS);
  const filtered = all.filter((c) => Number(c.id) !== id);
  if (filtered.length === all.length) throw new Error('Calendar not found');
  persist(KEY_CALENDARS, filtered);

  // Cascade: remove its holidays
  const hs = load(KEY_HOLIDAYS, SEED_HOLIDAYS);
  persist(
    KEY_HOLIDAYS,
    hs.filter((h) => Number(h.calendarId) !== id),
  );
  return { isSuccess: true };
}

// ─── HOLIDAYS ────────────────────────────────────────────────────
export async function getHolidays(): Promise<Row[]> {
  await delay();
  return load(KEY_HOLIDAYS, SEED_HOLIDAYS);
}

export async function saveHoliday(data: Values): Promise<unknown> {
  await delay();
  const all = load(KEY_HOLIDAYS, SEED_HOLIDAYS);
  const incomingId = Number(data.id ?? 0);

  if (incomingId > 0) {
    const idx = all.findIndex((h) => Number(h.id) === incomingId);
    if (idx < 0) throw new Error('Holiday not found');
    all[idx] = { ...all[idx], ...data, id: incomingId };
  } else {
    all.push({ ...data, id: nextId() } as Row);
  }
  persist(KEY_HOLIDAYS, all);
  return { isSuccess: true };
}

export async function removeHoliday(
  id: number,
  calendarId: number,
): Promise<unknown> {
  await delay();
  const all = load(KEY_HOLIDAYS, SEED_HOLIDAYS);
  const filtered = all.filter(
    (h) => !(Number(h.id) === id && Number(h.calendarId) === calendarId),
  );
  if (filtered.length === all.length) throw new Error('Holiday not found');
  persist(KEY_HOLIDAYS, filtered);
  return { isSuccess: true };
}