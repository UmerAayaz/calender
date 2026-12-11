import type { Dayjs } from 'dayjs';

export type Row = { id: number; [key: string]: unknown };
export type Values = Record<string, unknown>;

export interface WorkingDayOption {
  code: string;
  label: string;
  days: number[];
}

export const WORKING_DAYS_OPTIONS: WorkingDayOption[] = [
  { code: 'mon-fri', label: 'Mon – Fri', days: [1, 2, 3, 4, 5] },
  { code: 'mon-sat', label: 'Mon – Sat', days: [1, 2, 3, 4, 5, 6] },
  { code: 'mon-sun', label: 'Mon – Sun', days: [1, 2, 3, 4, 5, 6, 7] },
];

export interface CalendarView {
  id: number;
  name: string;
  timeZone: string;
  workStart: string;
  workEnd: string;
  daysId: string;
  isDefault: boolean;
  
  /** Toggle state for Ramadan hours */
  isRamadan: boolean;
  ramadanStart: string;
  ramadanEnd: string;
  ramadanStartDate: string;
  ramadanEndDate: string;
}

export interface HolidayView {
  id: number;
  calendarId: number;
  name: string;
  date: string; // YYYY-MM-DD
}

export function mapCalendar(row: Row): CalendarView {
  return {
    id: Number(row.id),
    name: String(row.name ?? 'Untitled'),
    timeZone: String(row.timeZone ?? ''),
    workStart: String(row.workStart ?? ''),
    workEnd: String(row.workEnd ?? ''),
    daysId: String(row.daysId ?? ''),
    isDefault: Boolean(row.isDefault),
    isRamadan: Boolean(row.isRamadan),
    ramadanStart: String(row.ramadanStart ?? ''),
    ramadanEnd: String(row.ramadanEnd ?? ''),
    ramadanStartDate: String(row.ramadanStartDate ?? '').slice(0, 10),
    ramadanEndDate: String(row.ramadanEndDate ?? '').slice(0, 10),
  };
}

export function mapHoliday(row: Row): HolidayView {
  const raw = String(row.holidayDate ?? '');
  return {
    id: Number(row.id),
    calendarId: Number(row.calendarId ?? 0),
    name: String(row.name ?? ''),
    date: raw.slice(0, 10),
  };
}

export const isoDay = (d: Dayjs): number => (d.day() === 0 ? 7 : d.day());

export const shortTime = (time: string | null | undefined): string =>
  (time ?? '').replace(/^0(\d)/, '$1');

/** Kya yeh date calendar ke ramadan range ke andar hai? */
export function isRamadanDate(calendar: CalendarView, date: string): boolean {
  if (!calendar.isRamadan) return false;
  if (!calendar.ramadanStartDate || !calendar.ramadanEndDate) return false;
  return date >= calendar.ramadanStartDate && date <= calendar.ramadanEndDate;
}