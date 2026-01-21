import { Holiday } from "@/data/holidays";

export type GodinStyle = "long-trips" | "short-trips" | "balanced";

export interface OptimizationResult {
  vacationDays: Date[];
  holidays: Date[];
  weekends: Date[];
  totalRestDays: number;
  periods: RestPeriod[];
  startDate: Date;
  endDate: Date;
}

export interface RestPeriod {
  startDate: Date;
  endDate: Date;
  totalDays: number;
  vacationDaysUsed: number;
  holidaysIncluded: string[];
}

interface DayInfo {
  date: Date;
  isWeekend: boolean;
  isHoliday: boolean;
  holidayName?: string;
  isWorkDay: boolean;
}

function dateToString(date: Date): string {
  return date.toISOString().split("T")[0];
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function isWeekend(date: Date, includesSaturday: boolean): boolean {
  const day = date.getDay();
  if (includesSaturday) {
    // L-S schedule: only Sunday is weekend
    return day === 0;
  }
  // L-V schedule: Saturday and Sunday are weekend
  return day === 0 || day === 6;
}

function buildYearCalendar(
  year: number,
  holidays: Holiday[],
  includesSaturday: boolean
): Map<string, DayInfo> {
  const calendar = new Map<string, DayInfo>();
  const holidayMap = new Map(holidays.map((h) => [h.date, h]));

  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  const current = new Date(start);

  while (current <= end) {
    const dateStr = dateToString(current);
    const holiday = holidayMap.get(dateStr);
    const weekend = isWeekend(current, includesSaturday);

    calendar.set(dateStr, {
      date: new Date(current),
      isWeekend: weekend,
      isHoliday: !!holiday,
      holidayName: holiday?.name,
      isWorkDay: !weekend && !holiday,
    });

    current.setDate(current.getDate() + 1);
  }

  return calendar;
}

interface Bridge {
  workDays: Date[];
  score: number; // total rest days gained per vacation day used
  totalRestDays: number;
  holidaysConnected: string[];
}

function findBridgeOpportunities(
  calendar: Map<string, DayInfo>,
  maxGap: number = 5
): Bridge[] {
  const bridges: Bridge[] = [];
  const entries = Array.from(calendar.entries()).sort(
    ([a], [b]) => new Date(a).getTime() - new Date(b).getTime()
  );

  // Find sequences of non-working days separated by small gaps of working days
  let i = 0;
  while (i < entries.length) {
    const [, dayInfo] = entries[i];

    // Start from a non-working day
    if (!dayInfo.isWorkDay) {
      // Find the end of this non-working period
      let periodEnd = i;
      while (
        periodEnd + 1 < entries.length &&
        !entries[periodEnd + 1][1].isWorkDay
      ) {
        periodEnd++;
      }

      // Look for a gap of working days followed by another non-working period
      const gapStart = periodEnd + 1;
      let gapEnd = gapStart;

      // Count consecutive working days
      while (
        gapEnd < entries.length &&
        entries[gapEnd][1].isWorkDay &&
        gapEnd - gapStart < maxGap
      ) {
        gapEnd++;
      }

      const gapSize = gapEnd - gapStart;

      // Check if there's a non-working day after the gap
      if (gapSize > 0 && gapSize <= maxGap && gapEnd < entries.length && !entries[gapEnd][1].isWorkDay) {
        // Calculate the full rest period if we bridge this gap
        let restStart = i;
        // Go back to find start of rest period
        while (restStart > 0 && !entries[restStart - 1][1].isWorkDay) {
          restStart--;
        }

        let restEnd = gapEnd;
        // Go forward to find end of rest period after the gap
        while (restEnd + 1 < entries.length && !entries[restEnd + 1][1].isWorkDay) {
          restEnd++;
        }

        const workDays = entries.slice(gapStart, gapEnd).map(([, info]) => info.date);
        const totalRestDays = restEnd - restStart + 1;

        // Collect holidays in this period
        const holidaysConnected: string[] = [];
        for (let j = restStart; j <= restEnd; j++) {
          const holidayName = entries[j][1].holidayName;
          if (entries[j][1].isHoliday && holidayName) {
            holidaysConnected.push(holidayName);
          }
        }

        bridges.push({
          workDays,
          score: totalRestDays / gapSize, // efficiency score
          totalRestDays,
          holidaysConnected,
        });
      }

      i = periodEnd + 1;
    } else {
      i++;
    }
  }

  // Sort by score (best efficiency first)
  bridges.sort((a, b) => b.score - a.score);

  return bridges;
}

function findStandaloneBridges(
  calendar: Map<string, DayInfo>,
  selectedDays: Set<string>
): Bridge[] {
  const bridges: Bridge[] = [];
  const entries = Array.from(calendar.entries()).sort(
    ([a], [b]) => new Date(a).getTime() - new Date(b).getTime()
  );

  // Look for single working days between non-working days
  for (let i = 1; i < entries.length - 1; i++) {
    const [dateStr, dayInfo] = entries[i];
    const [, prevDay] = entries[i - 1];
    const [, nextDay] = entries[i + 1];

    if (
      dayInfo.isWorkDay &&
      !selectedDays.has(dateStr) &&
      (!prevDay.isWorkDay || selectedDays.has(entries[i - 1][0])) &&
      (!nextDay.isWorkDay || selectedDays.has(entries[i + 1][0]))
    ) {
      // Calculate rest period
      let restStart = i - 1;
      while (
        restStart > 0 &&
        (!entries[restStart - 1][1].isWorkDay ||
          selectedDays.has(entries[restStart - 1][0]))
      ) {
        restStart--;
      }

      let restEnd = i + 1;
      while (
        restEnd + 1 < entries.length &&
        (!entries[restEnd + 1][1].isWorkDay ||
          selectedDays.has(entries[restEnd + 1][0]))
      ) {
        restEnd++;
      }

      const totalRestDays = restEnd - restStart + 1;
      const holidaysConnected: string[] = [];

      for (let j = restStart; j <= restEnd; j++) {
        const holidayName = entries[j][1].holidayName;
        if (entries[j][1].isHoliday && holidayName) {
          holidaysConnected.push(holidayName);
        }
      }

      bridges.push({
        workDays: [dayInfo.date],
        score: totalRestDays,
        totalRestDays,
        holidaysConnected,
      });
    }
  }

  return bridges.sort((a, b) => b.score - a.score);
}

export function optimizeVacation(
  vacationDaysCount: number,
  holidays: Holiday[],
  includesSaturday: boolean
): OptimizationResult {
  const year = new Date(holidays[0]?.date || "2025-01-01").getFullYear();
  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31);
  const calendar = buildYearCalendar(year, holidays, includesSaturday);
  const selectedVacationDays = new Set<string>();

  let remainingDays = vacationDaysCount;

  // First pass: find the best bridge opportunities
  const bridges = findBridgeOpportunities(calendar);

  for (const bridge of bridges) {
    if (remainingDays <= 0) break;

    // Check if we can afford this bridge and if days aren't already selected
    const availableDays = bridge.workDays.filter(
      (d) => !selectedVacationDays.has(dateToString(d))
    );

    if (availableDays.length <= remainingDays && availableDays.length > 0) {
      for (const day of availableDays) {
        selectedVacationDays.add(dateToString(day));
        remainingDays--;
      }
    }
  }

  // Second pass: fill remaining days with best individual opportunities
  while (remainingDays > 0) {
    const standaloneBridges = findStandaloneBridges(calendar, selectedVacationDays);

    if (standaloneBridges.length > 0) {
      const best = standaloneBridges[0];
      for (const day of best.workDays) {
        if (remainingDays <= 0) break;
        const dateStr = dateToString(day);
        if (!selectedVacationDays.has(dateStr)) {
          selectedVacationDays.add(dateStr);
          remainingDays--;
        }
      }
    } else {
      // No more bridge opportunities, find any work day near a weekend
      const entries = Array.from(calendar.entries())
        .filter(([dateStr, info]) => info.isWorkDay && !selectedVacationDays.has(dateStr))
        .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime());

      // Find days adjacent to non-working days
      for (const [dateStr, dayInfo] of entries) {
        if (remainingDays <= 0) break;

        const prevDate = dateToString(addDays(dayInfo.date, -1));
        const nextDate = dateToString(addDays(dayInfo.date, 1));
        const prevDay = calendar.get(prevDate);
        const nextDay = calendar.get(nextDate);

        const adjacentToRest =
          (prevDay && (!prevDay.isWorkDay || selectedVacationDays.has(prevDate))) ||
          (nextDay && (!nextDay.isWorkDay || selectedVacationDays.has(nextDate)));

        if (adjacentToRest) {
          selectedVacationDays.add(dateStr);
          remainingDays--;
        }
      }

      // If still remaining, just pick any work day
      if (remainingDays > 0) {
        for (const [dateStr] of entries) {
          if (remainingDays <= 0) break;
          if (!selectedVacationDays.has(dateStr)) {
            selectedVacationDays.add(dateStr);
            remainingDays--;
          }
        }
      }
    }
  }

  // Build the result
  const vacationDays: Date[] = [];
  const weekends: Date[] = [];
  const holidayDates: Date[] = [];
  const calendarEntries = Array.from(calendar.entries());

  for (const [dateStr, dayInfo] of calendarEntries) {
    if (selectedVacationDays.has(dateStr)) {
      vacationDays.push(dayInfo.date);
    }
    if (dayInfo.isWeekend) {
      weekends.push(dayInfo.date);
    }
    if (dayInfo.isHoliday) {
      holidayDates.push(dayInfo.date);
    }
  }

  // Calculate rest periods
  const periods = calculateRestPeriods(
    calendar,
    selectedVacationDays,
    holidays
  );

  // Calculate total rest days
  const allRestDays = new Set<string>();
  for (const [dateStr, dayInfo] of calendarEntries) {
    if (!dayInfo.isWorkDay || selectedVacationDays.has(dateStr)) {
      // Check if this day is part of a connected rest period with vacation days
      const isConnectedToVacation = isInRestPeriodWithVacation(
        dateStr,
        calendar,
        selectedVacationDays
      );
      if (isConnectedToVacation || selectedVacationDays.has(dateStr)) {
        allRestDays.add(dateStr);
      }
    }
  }

  return {
    vacationDays: vacationDays.sort((a, b) => a.getTime() - b.getTime()),
    holidays: holidayDates.sort((a, b) => a.getTime() - b.getTime()),
    weekends: weekends.sort((a, b) => a.getTime() - b.getTime()),
    totalRestDays: allRestDays.size,
    periods: periods.sort((a, b) => a.startDate.getTime() - b.startDate.getTime()),
    startDate,
    endDate,
  };
}

function isInRestPeriodWithVacation(
  dateStr: string,
  calendar: Map<string, DayInfo>,
  selectedVacationDays: Set<string>
): boolean {
  const entries = Array.from(calendar.entries()).sort(
    ([a], [b]) => new Date(a).getTime() - new Date(b).getTime()
  );

  const index = entries.findIndex(([d]) => d === dateStr);
  if (index === -1) return false;

  // Check if connected to vacation day by traversing left and right
  // through non-working days
  let hasVacation = false;

  // Check left
  let i = index;
  while (i >= 0) {
    const [d, info] = entries[i];
    if (info.isWorkDay && !selectedVacationDays.has(d)) break;
    if (selectedVacationDays.has(d)) {
      hasVacation = true;
      break;
    }
    i--;
  }

  if (hasVacation) return true;

  // Check right
  i = index;
  while (i < entries.length) {
    const [d, info] = entries[i];
    if (info.isWorkDay && !selectedVacationDays.has(d)) break;
    if (selectedVacationDays.has(d)) {
      hasVacation = true;
      break;
    }
    i++;
  }

  return hasVacation;
}

function calculateRestPeriods(
  calendar: Map<string, DayInfo>,
  selectedVacationDays: Set<string>,
  holidays: Holiday[]
): RestPeriod[] {
  const periods: RestPeriod[] = [];
  const entries = Array.from(calendar.entries()).sort(
    ([a], [b]) => new Date(a).getTime() - new Date(b).getTime()
  );

  const holidayMap = new Map(holidays.map((h) => [h.date, h.name]));
  let currentPeriod: {
    start: number;
    end: number;
    hasVacation: boolean;
  } | null = null;

  for (let i = 0; i < entries.length; i++) {
    const [dateStr, dayInfo] = entries[i];
    const isRestDay = !dayInfo.isWorkDay || selectedVacationDays.has(dateStr);

    if (isRestDay) {
      if (!currentPeriod) {
        currentPeriod = {
          start: i,
          end: i,
          hasVacation: selectedVacationDays.has(dateStr),
        };
      } else {
        currentPeriod.end = i;
        if (selectedVacationDays.has(dateStr)) {
          currentPeriod.hasVacation = true;
        }
      }
    } else {
      if (currentPeriod && currentPeriod.hasVacation) {
        // End current period
        const startDate = entries[currentPeriod.start][1].date;
        const endDate = entries[currentPeriod.end][1].date;

        let vacationDaysUsed = 0;
        const holidaysIncluded: string[] = [];

        for (let j = currentPeriod.start; j <= currentPeriod.end; j++) {
          const [d] = entries[j];
          if (selectedVacationDays.has(d)) vacationDaysUsed++;
          const holidayName = holidayMap.get(d);
          if (holidayName) holidaysIncluded.push(holidayName);
        }

        periods.push({
          startDate,
          endDate,
          totalDays: currentPeriod.end - currentPeriod.start + 1,
          vacationDaysUsed,
          holidaysIncluded,
        });
      }
      currentPeriod = null;
    }
  }

  // Don't forget the last period
  if (currentPeriod && currentPeriod.hasVacation) {
    const startDate = entries[currentPeriod.start][1].date;
    const endDate = entries[currentPeriod.end][1].date;

    let vacationDaysUsed = 0;
    const holidaysIncluded: string[] = [];

    for (let j = currentPeriod.start; j <= currentPeriod.end; j++) {
      const [d] = entries[j];
      if (selectedVacationDays.has(d)) vacationDaysUsed++;
      const holidayName = holidayMap.get(d);
      if (holidayName) holidaysIncluded.push(holidayName);
    }

    periods.push({
      startDate,
      endDate,
      totalDays: currentPeriod.end - currentPeriod.start + 1,
      vacationDaysUsed,
      holidaysIncluded,
    });
  }

  return periods;
}

// New advanced function that supports custom rest days and date ranges
function buildCalendarForPeriod(
  startDate: Date,
  endDate: Date,
  holidays: Holiday[],
  restDays: number[] // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
): Map<string, DayInfo> {
  const calendar = new Map<string, DayInfo>();
  const holidayMap = new Map(holidays.map((h) => [h.date, h]));

  const current = new Date(startDate);
  current.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  while (current <= end) {
    const dateStr = dateToString(current);
    const holiday = holidayMap.get(dateStr);
    const isRestDay = restDays.includes(current.getDay());

    calendar.set(dateStr, {
      date: new Date(current),
      isWeekend: isRestDay,
      isHoliday: !!holiday,
      holidayName: holiday?.name,
      isWorkDay: !isRestDay && !holiday,
    });

    current.setDate(current.getDate() + 1);
  }

  return calendar;
}

export function optimizeVacationAdvanced(
  vacationDaysCount: number,
  holidays: Holiday[],
  restDays: number[],
  startDate: Date,
  endDate: Date,
  style: GodinStyle = "balanced"
): OptimizationResult {
  const calendar = buildCalendarForPeriod(startDate, endDate, holidays, restDays);
  const selectedVacationDays = new Set<string>();

  let remainingDays = vacationDaysCount;

  // Adjust bridge finding based on style
  let maxGap = 5;
  let minPeriodLength = 1;

  if (style === "long-trips") {
    maxGap = 7; // Allow larger gaps for longer periods
    minPeriodLength = 7; // Prefer periods of 7+ days
  } else if (style === "short-trips") {
    maxGap = 3; // Smaller gaps for shorter periods
    minPeriodLength = 1;
  }

  // First pass: find the best bridge opportunities
  const bridges = findBridgeOpportunitiesAdvanced(calendar, maxGap, style, minPeriodLength);

  for (const bridge of bridges) {
    if (remainingDays <= 0) break;

    const availableDays = bridge.workDays.filter(
      (d) => !selectedVacationDays.has(dateToString(d))
    );

    if (availableDays.length <= remainingDays && availableDays.length > 0) {
      for (const day of availableDays) {
        selectedVacationDays.add(dateToString(day));
        remainingDays--;
      }
    }
  }

  // Second pass: fill remaining days
  while (remainingDays > 0) {
    const standaloneBridges = findStandaloneBridges(calendar, selectedVacationDays);

    if (standaloneBridges.length > 0) {
      const best = standaloneBridges[0];
      for (const day of best.workDays) {
        if (remainingDays <= 0) break;
        const dateStr = dateToString(day);
        if (!selectedVacationDays.has(dateStr)) {
          selectedVacationDays.add(dateStr);
          remainingDays--;
        }
      }
    } else {
      // No more bridge opportunities, find any work day near a weekend
      const entries = Array.from(calendar.entries())
        .filter(([dateStr, info]) => info.isWorkDay && !selectedVacationDays.has(dateStr))
        .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime());

      for (const [dateStr, dayInfo] of entries) {
        if (remainingDays <= 0) break;

        const prevDate = dateToString(addDays(dayInfo.date, -1));
        const nextDate = dateToString(addDays(dayInfo.date, 1));
        const prevDay = calendar.get(prevDate);
        const nextDay = calendar.get(nextDate);

        const adjacentToRest =
          (prevDay && (!prevDay.isWorkDay || selectedVacationDays.has(prevDate))) ||
          (nextDay && (!nextDay.isWorkDay || selectedVacationDays.has(nextDate)));

        if (adjacentToRest) {
          selectedVacationDays.add(dateStr);
          remainingDays--;
        }
      }

      if (remainingDays > 0) {
        for (const [dateStr] of entries) {
          if (remainingDays <= 0) break;
          if (!selectedVacationDays.has(dateStr)) {
            selectedVacationDays.add(dateStr);
            remainingDays--;
          }
        }
      }
    }
  }

  // Build the result
  const vacationDaysList: Date[] = [];
  const weekends: Date[] = [];
  const holidayDates: Date[] = [];
  const calendarEntries = Array.from(calendar.entries());

  for (const [dateStr, dayInfo] of calendarEntries) {
    if (selectedVacationDays.has(dateStr)) {
      vacationDaysList.push(dayInfo.date);
    }
    if (dayInfo.isWeekend) {
      weekends.push(dayInfo.date);
    }
    if (dayInfo.isHoliday) {
      holidayDates.push(dayInfo.date);
    }
  }

  // Calculate rest periods
  const periods = calculateRestPeriods(
    calendar,
    selectedVacationDays,
    holidays
  );

  // Calculate total rest days
  const allRestDays = new Set<string>();
  for (const [dateStr, dayInfo] of calendarEntries) {
    if (!dayInfo.isWorkDay || selectedVacationDays.has(dateStr)) {
      const isConnectedToVacation = isInRestPeriodWithVacation(
        dateStr,
        calendar,
        selectedVacationDays
      );
      if (isConnectedToVacation || selectedVacationDays.has(dateStr)) {
        allRestDays.add(dateStr);
      }
    }
  }

  return {
    vacationDays: vacationDaysList.sort((a, b) => a.getTime() - b.getTime()),
    holidays: holidayDates.sort((a, b) => a.getTime() - b.getTime()),
    weekends: weekends.sort((a, b) => a.getTime() - b.getTime()),
    totalRestDays: allRestDays.size,
    periods: periods.sort((a, b) => a.startDate.getTime() - b.startDate.getTime()),
    startDate,
    endDate,
  };
}

function findBridgeOpportunitiesAdvanced(
  calendar: Map<string, DayInfo>,
  maxGap: number,
  style: GodinStyle,
  minPeriodLength: number
): Bridge[] {
  const bridges: Bridge[] = [];
  const entries = Array.from(calendar.entries()).sort(
    ([a], [b]) => new Date(a).getTime() - new Date(b).getTime()
  );

  let i = 0;
  while (i < entries.length) {
    const [, dayInfo] = entries[i];

    if (!dayInfo.isWorkDay) {
      let periodEnd = i;
      while (
        periodEnd + 1 < entries.length &&
        !entries[periodEnd + 1][1].isWorkDay
      ) {
        periodEnd++;
      }

      const gapStart = periodEnd + 1;
      let gapEnd = gapStart;

      while (
        gapEnd < entries.length &&
        entries[gapEnd][1].isWorkDay &&
        gapEnd - gapStart < maxGap
      ) {
        gapEnd++;
      }

      const gapSize = gapEnd - gapStart;

      if (gapSize > 0 && gapSize <= maxGap && gapEnd < entries.length && !entries[gapEnd][1].isWorkDay) {
        let restStart = i;
        while (restStart > 0 && !entries[restStart - 1][1].isWorkDay) {
          restStart--;
        }

        let restEnd = gapEnd;
        while (restEnd + 1 < entries.length && !entries[restEnd + 1][1].isWorkDay) {
          restEnd++;
        }

        const workDays = entries.slice(gapStart, gapEnd).map(([, info]) => info.date);
        const totalRestDays = restEnd - restStart + 1;

        const holidaysConnected: string[] = [];
        for (let j = restStart; j <= restEnd; j++) {
          const holidayName = entries[j][1].holidayName;
          if (entries[j][1].isHoliday && holidayName) {
            holidaysConnected.push(holidayName);
          }
        }

        // Adjust scoring based on style
        let score = totalRestDays / gapSize;

        if (style === "long-trips") {
          // Bonus for longer periods
          if (totalRestDays >= 10) score *= 1.5;
          else if (totalRestDays >= 7) score *= 1.2;
        } else if (style === "short-trips") {
          // Bonus for shorter, efficient periods
          if (totalRestDays <= 5 && totalRestDays >= 3) score *= 1.3;
        }

        // Only include if meets minimum period length for long-trips style
        if (style !== "long-trips" || totalRestDays >= minPeriodLength) {
          bridges.push({
            workDays,
            score,
            totalRestDays,
            holidaysConnected,
          });
        }
      }

      i = periodEnd + 1;
    } else {
      i++;
    }
  }

  bridges.sort((a, b) => b.score - a.score);

  return bridges;
}
