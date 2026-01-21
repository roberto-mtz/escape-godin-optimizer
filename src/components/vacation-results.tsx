"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { OptimizationResult, RestPeriod } from "@/lib/vacation-optimizer";
import { ArrowLeft, Calendar, Palmtree, PartyPopper } from "lucide-react";

interface VacationResultsProps {
  result: OptimizationResult;
  vacationDaysUsed: number;
  onBack: () => void;
}

function dateToString(date: Date): string {
  return date.toISOString().split("T")[0];
}

function getMonthsToDisplay(result: OptimizationResult): Date[] {
  const months = new Set<string>();

  // Get all months that have vacation days
  for (const day of result.vacationDays) {
    const monthKey = `${day.getFullYear()}-${day.getMonth()}`;
    months.add(monthKey);
  }

  // Add adjacent months for context
  const monthList = Array.from(months).map(key => {
    const [year, month] = key.split("-").map(Number);
    return new Date(year, month, 1);
  });

  // Sort and return
  return monthList.sort((a, b) => a.getTime() - b.getTime());
}

function CalendarMonth({
  month,
  result,
}: {
  month: Date;
  result: OptimizationResult;
}) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();

  // Create sets for quick lookup
  const vacationSet = new Set(result.vacationDays.map(d => dateToString(d)));
  const holidaySet = new Set(result.holidays.map(d => dateToString(d)));
  const weekendSet = new Set(result.weekends.map(d => dateToString(d)));

  // Get first day of month and total days
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay(); // 0 = Sunday

  // Create calendar grid
  const weeks: (number | null)[][] = [];
  let currentWeek: (number | null)[] = [];

  // Add empty cells for days before first of month
  for (let i = 0; i < startDayOfWeek; i++) {
    currentWeek.push(null);
  }

  // Add days of month
  for (let day = 1; day <= daysInMonth; day++) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  // Fill remaining days of last week
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  const monthName = month.toLocaleDateString("es-MX", { month: "long", year: "numeric" });
  const dayNames = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

  return (
    <div className="border rounded-lg p-4">
      <h3 className="text-lg font-semibold capitalize mb-3 text-center">
        {monthName}
      </h3>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {dayNames.map((name) => (
          <div key={name} className="font-medium text-muted-foreground py-1">
            {name}
          </div>
        ))}
        {weeks.map((week, weekIndex) =>
          week.map((day, dayIndex) => {
            if (day === null) {
              return <div key={`${weekIndex}-${dayIndex}`} className="p-2" />;
            }

            const dateStr = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const isVacation = vacationSet.has(dateStr);
            const isHoliday = holidaySet.has(dateStr);
            const isWeekend = weekendSet.has(dateStr);

            let bgColor = "";
            let textColor = "";

            if (isVacation) {
              bgColor = "bg-green-500";
              textColor = "text-white font-bold";
            } else if (isHoliday) {
              bgColor = "bg-red-500";
              textColor = "text-white font-bold";
            } else if (isWeekend) {
              bgColor = "bg-blue-200 dark:bg-blue-900";
              textColor = "text-blue-900 dark:text-blue-100";
            }

            return (
              <div
                key={`${weekIndex}-${dayIndex}`}
                className={`p-2 rounded-md text-sm ${bgColor} ${textColor}`}
                title={
                  isVacation
                    ? "Pedir vacaciones"
                    : isHoliday
                    ? "Día festivo"
                    : isWeekend
                    ? "Fin de semana"
                    : ""
                }
              >
                {day}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function PeriodCard({ period, index }: { period: RestPeriod; index: number }) {
  const formatDate = (date: Date) =>
    date.toLocaleDateString("es-MX", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });

  return (
    <Card className="border-l-4 border-l-green-500">
      <CardContent className="pt-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="font-semibold text-lg flex items-center gap-2">
              <Palmtree className="h-5 w-5 text-green-600" />
              Periodo {index + 1}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {formatDate(period.startDate)} - {formatDate(period.endDate)}
            </p>
          </div>
          <Badge variant="secondary" className="text-lg px-3 py-1">
            {period.totalDays} días
          </Badge>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Días de vacaciones:</span>
            <span className="ml-2 font-medium text-green-600">
              {period.vacationDaysUsed}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Días festivos:</span>
            <span className="ml-2 font-medium text-red-600">
              {period.holidaysIncluded.length}
            </span>
          </div>
        </div>

        {period.holidaysIncluded.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {period.holidaysIncluded.map((holiday) => (
              <Badge key={holiday} variant="outline" className="text-xs">
                {holiday}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function VacationResults({ result, vacationDaysUsed, onBack }: VacationResultsProps) {
  const monthsToDisplay = getMonthsToDisplay(result);

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Volver a configurar
      </Button>

      {/* Summary Card */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950 border-green-200 dark:border-green-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PartyPopper className="h-6 w-6 text-green-600" />
            Tu plan de vacaciones optimizado
          </CardTitle>
          <CardDescription>
            Maximiza tu descanso aprovechando los puentes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
              <div className="text-3xl font-bold text-green-600">
                {vacationDaysUsed}
              </div>
              <div className="text-sm text-muted-foreground">
                Días de vacaciones
              </div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
              <div className="text-3xl font-bold text-blue-600">
                {result.totalRestDays}
              </div>
              <div className="text-sm text-muted-foreground">
                Días de descanso total
              </div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
              <div className="text-3xl font-bold text-red-600">
                {result.periods.reduce((sum, p) => sum + p.holidaysIncluded.length, 0)}
              </div>
              <div className="text-sm text-muted-foreground">
                Festivos aprovechados
              </div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
              <div className="text-3xl font-bold text-purple-600">
                {result.periods.length}
              </div>
              <div className="text-sm text-muted-foreground">
                Periodos de descanso
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-white dark:bg-gray-900 rounded-lg">
            <p className="text-center text-lg">
              Con <span className="font-bold text-green-600">{vacationDaysUsed} días</span> de vacaciones
              obtienes <span className="font-bold text-blue-600">{result.totalRestDays} días</span> de descanso
              {result.totalRestDays > vacationDaysUsed && (
                <span className="block mt-1 text-muted-foreground">
                  ({Math.round((result.totalRestDays / vacationDaysUsed) * 10) / 10}x más descanso por cada día pedido)
                </span>
              )}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap justify-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-green-500" />
              <span className="text-sm">Pedir vacaciones</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-red-500" />
              <span className="text-sm">Día festivo</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-blue-200 dark:bg-blue-900" />
              <span className="text-sm">Fin de semana</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calendar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Calendario
          </CardTitle>
          <CardDescription>
            Meses con días de vacaciones optimizados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {monthsToDisplay.map((month) => (
              <CalendarMonth
                key={`${month.getFullYear()}-${month.getMonth()}`}
                month={month}
                result={result}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Rest Periods */}
      <Card>
        <CardHeader>
          <CardTitle>Tus periodos de descanso</CardTitle>
          <CardDescription>
            Detalle de cada puente que conseguirás
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {result.periods.map((period, index) => (
            <PeriodCard key={index} period={period} index={index} />
          ))}
        </CardContent>
      </Card>

      {/* CTA */}
      <Card className="bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-950 dark:to-yellow-950 border-orange-200 dark:border-orange-800">
        <CardContent className="pt-6 text-center">
          <h3 className="text-xl font-bold mb-2">
            Ya tienes tus fechas, ahora a viajar
          </h3>
          <p className="text-muted-foreground mb-4">
            Aprovecha tus puentes y cotiza tu próximo viaje
          </p>
          <Button size="lg" className="bg-orange-500 hover:bg-orange-600">
            Cotizar paquete de viaje
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
