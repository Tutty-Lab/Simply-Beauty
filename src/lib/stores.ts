import type { Employee, Schedule } from "../types";
import { type WeekdayKey } from "./demand";
import { type DemandBand, type StaffingRule } from "./staffing";
import { DEFAULT_WORK_HOURS, type WorkHoursConfig } from "./workHours";
import { simplyBeautyEmployees } from "./restaurantData";
import { COMPANY_NAME, COMPANY_ADDRESS } from "./company";
import { publicHolidays } from "./holidays";
export type StoreConfig = {
  /** Schlüssel der Zeile in store_data – nach dem Anlegen NICHT mehr ändern. */
  id: string;
  name: string;
  /** Kurzname für den Umschalter in der Kopfzeile. */
  shortName: string;
  address: string;
  /** Belegschaft beim allerersten Öffnen. */
  sampleEmployees: () => Employee[];
  workHours?: WorkHoursConfig;
  notes?: string;
  demandProfile?: readonly DemandBand[];
  /** Welche Wochentage stark sind (Umsatz) – steuert die Stundenverteilung. */
  dayWeights: Record<WeekdayKey, number>;
  /** Wie viele Leute wann im Haus sein sollen. */
  staffingRules: readonly StaffingRule[];
};

const peakDays: WeekdayKey[] = ["monday", "wednesday", "thursday", "friday"];
const dayWeights: Record<WeekdayKey, number> = {
  monday: 1.15, tuesday: 1, wednesday: 1.15, thursday: 1.15, friday: 1.15, saturday: 1, sunday: 0,
};
const weekday = [{ startMinutes: 600, endMinutes: 1200 }];
const saturday = [{ startMinutes: 600, endMinutes: 1080 }];

export const STORES: StoreConfig[] = [{
  id: "simply-beauty",
  name: COMPANY_NAME,
  shortName: COMPANY_NAME,
  address: COMPANY_ADDRESS,
  sampleEmployees: simplyBeautyEmployees,
  workHours: {
    dayWeights,
    perWeekday: {
      monday: weekday, tuesday: weekday, wednesday: weekday, thursday: weekday,
      friday: weekday, saturday, sunday: [],
    },
    holiday: weekday,
    closedWeekdays: {
      monday: false, tuesday: false, wednesday: false, thursday: false,
      friday: false, saturday: false, sunday: true,
    },
  },
  demandProfile: [
    { startMinutes: 840, endMinutes: 1080, level: 1.5, label: "Cao điểm 14:00–18:00", weekdays: peakDays },
  ],
  dayWeights,
  staffingRules: [],
  notes: "Thứ 2–6 10:00–20:00, Thứ 7 10:00–18:00. Cao điểm Thứ 2, 4, 5, 6 từ 14:00–18:00. Chủ ở tiệm 24/7, không tính vào định mức nhân viên. Tạm đặt Chủ nhật và ngày lễ nghỉ.",
}];
export const DEFAULT_STORE_ID = STORES[0].id;

/** Merkt sich die zuletzt gewählte Filiale auf diesem Gerät. */
const STORE_KEY = "simply-beauty-app:store";

export function loadStoreId(): string {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved && STORES.some((s) => s.id === saved)) return saved;
  } catch {
    /* ignorieren */
  }
  return DEFAULT_STORE_ID;
}

export function saveStoreId(id: string): void {
  try {
    localStorage.setItem(STORE_KEY, id);
  } catch {
    /* ignorieren */
  }
}

export function storeById(id: string): StoreConfig {
  return STORES.find((s) => s.id === id) ?? STORES[0];
}

/**
 * Ältere Stände (gespeichert, bevor Nieu 37 dazukam) kennen noch keinen
 * personKey. Dann erkennt „Tạo lịch làm việc" nicht, dass Bá Việt Nguyen im
 * Shin und im Nieu derselbe Mensch ist, und plant ihn am selben Tag in beiden
 * Läden. Fehlt der personKey, übernimmt ein Mitarbeiter mit derselben id und
 * demselben Namen wie in der Startbelegschaft personKey und – nur in diesem
 * einen Schritt – auch maxDaysPerWeek. Danach steht der personKey im Stand, und
 * ein später geleertes „tối đa … ngày/tuần" bleibt leer. Löst man die
 * Verbindung im Tab Nhân viên, steht dort "" statt nichts.
 */
export function withSharedPersonDefaults(employees: Employee[], store: StoreConfig): Employee[] {
  const starters = new Map(store.sampleEmployees().map((e) => [e.id, e]));
  return employees.map((employee) => {
    const starter = starters.get(employee.id);
    // "" = im Tab Nhân viên bewusst gelöst – dann nicht wieder verbinden.
    if (employee.personKey !== undefined || !starter?.personKey || starter.name !== employee.name) return employee;
    return {
      ...employee,
      personKey: starter.personKey,
      maxDaysPerWeek: employee.maxDaysPerWeek ?? starter.maxDaysPerWeek,
    };
  });
}

/** Startstand der Filiale. */
export function initialScheduleFor(store: StoreConfig): Schedule {
  return {
    companyName: store.name,
    address: store.address,
    year: 2026,
    month: 12,
    workHours: structuredClone(store.workHours ?? DEFAULT_WORK_HOURS),
    dateOverrides: Array.from({ length: 5 }, (_, i) => 2026 + i).flatMap(year =>
      [...publicHolidays(year)].map(date => ({ date, closed: true, note: "Nghỉ ngày lễ" })),
    ),
    employees: store.sampleEmployees(),
    shifts: [],
  };
}
