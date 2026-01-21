export interface Holiday {
  date: string;
  name: string;
  type: "oficial" | "bancario";
}

export const mexicoHolidays2025: Holiday[] = [
  { date: "2025-01-01", name: "Año Nuevo", type: "oficial" },
  { date: "2025-02-03", name: "Día de la Constitución", type: "oficial" },
  { date: "2025-03-17", name: "Natalicio de Benito Juárez", type: "oficial" },
  { date: "2025-04-17", name: "Jueves Santo", type: "bancario" },
  { date: "2025-04-18", name: "Viernes Santo", type: "bancario" },
  { date: "2025-05-01", name: "Día del Trabajo", type: "oficial" },
  { date: "2025-09-16", name: "Día de la Independencia", type: "oficial" },
  { date: "2025-11-17", name: "Revolución Mexicana", type: "oficial" },
  { date: "2025-12-25", name: "Navidad", type: "oficial" },
];

export const mexicoHolidays2026: Holiday[] = [
  { date: "2026-01-01", name: "Año Nuevo", type: "oficial" },
  { date: "2026-02-02", name: "Día de la Constitución", type: "oficial" },
  { date: "2026-03-16", name: "Natalicio de Benito Juárez", type: "oficial" },
  { date: "2026-04-02", name: "Jueves Santo", type: "bancario" },
  { date: "2026-04-03", name: "Viernes Santo", type: "bancario" },
  { date: "2026-05-01", name: "Día del Trabajo", type: "oficial" },
  { date: "2026-09-16", name: "Día de la Independencia", type: "oficial" },
  { date: "2026-11-16", name: "Revolución Mexicana", type: "oficial" },
  { date: "2026-12-25", name: "Navidad", type: "oficial" },
];

export function getHolidaysForPeriod(startDate: Date, endDate: Date): Holiday[] {
  const allHolidays = [...mexicoHolidays2025, ...mexicoHolidays2026];
  return allHolidays.filter((holiday) => {
    const holidayDate = new Date(holiday.date);
    return holidayDate >= startDate && holidayDate <= endDate;
  });
}

export function getHolidaysForYear(year: number): Holiday[] {
  if (year === 2025) return mexicoHolidays2025;
  if (year === 2026) return mexicoHolidays2026;
  return [];
}
