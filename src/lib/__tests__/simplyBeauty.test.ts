import { expect, it } from "vitest";
import { publicHolidays } from "../holidays";
import { generateSchedule } from "../scheduler";
import { workloadAt } from "../staffing";
import { initialScheduleFor, STORES } from "../stores";
import { resolveDay } from "../workHours";

it("schedules Simply Beauty monthly targets within opening hours", () => {
  const store = STORES[0];
  const schedule = initialScheduleFor(store);
  const holidays = publicHolidays(schedule.year);
  const overrides = Object.fromEntries(schedule.dateOverrides.map(day => [day.date, day]));
  expect(schedule.employees.map(employee => employee.targetMinutes / 60)).toEqual([112, 48, 48, 40, 60]);
  expect(resolveDay(schedule.workHours, "2026-12-05", holidays, overrides).window.endMinutes).toBe(1080);
  expect(resolveDay(schedule.workHours, "2026-12-06", holidays, overrides).closed).toBe(true);
  expect(resolveDay(schedule.workHours, "2026-12-25", holidays, overrides).closed).toBe(true);
  expect(workloadAt(900, "monday", store.dayWeights, store.demandProfile)).toBe(1.5);
  expect(workloadAt(900, "tuesday", store.dayWeights, store.demandProfile)).toBe(1);
  const shifts = generateSchedule({
    ...schedule, holidays, overrides, weights: store.dayWeights,
    demandProfile: store.demandProfile, rules: store.staffingRules, storeTag: store.id,
  });
  for (const employee of schedule.employees) {
    expect(shifts.filter(shift => shift.employeeId === employee.id)
      .reduce((sum, shift) => sum + shift.paidMinutes, 0), employee.name).toBe(employee.targetMinutes);
  }
  for (const shift of shifts) {
    const day = resolveDay(schedule.workHours, shift.date, holidays, overrides);
    expect(day.closed).toBe(false);
    expect(shift.startMinutes).toBeGreaterThanOrEqual(day.window.startMinutes);
    expect(shift.endMinutes).toBeLessThanOrEqual(day.window.endMinutes);
  }
});
