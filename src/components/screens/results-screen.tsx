"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { OptimizationResult, RestPeriod } from "@/lib/vacation-optimizer";
import { ArrowLeft, Calendar, Palmtree, PartyPopper, RotateCcw, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { FormData } from "../typeform-flow";

interface ResultsScreenProps {
  className?: string;
  result: OptimizationResult | null;
  formData: FormData;
  onBack: () => void;
  onRestart: () => void;
}

function dateToString(date: Date): string {
  return date.toISOString().split("T")[0];
}

function getMonthsToDisplay(result: OptimizationResult): Date[] {
  const months = new Set<string>();

  for (const day of result.vacationDays) {
    const monthKey = `${day.getFullYear()}-${day.getMonth()}`;
    months.add(monthKey);
  }

  const monthList = Array.from(months).map((key) => {
    const [year, month] = key.split("-").map(Number);
    return new Date(year, month, 1);
  });

  return monthList.sort((a, b) => a.getTime() - b.getTime());
}

function CalendarMonth({
  month,
  result,
  restDays,
}: {
  month: Date;
  result: OptimizationResult;
  restDays: number[];
}) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();

  const vacationSet = new Set(result.vacationDays.map((d) => dateToString(d)));
  const holidaySet = new Set(result.holidays.map((d) => dateToString(d)));

  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay();

  const weeks: (number | null)[][] = [];
  let currentWeek: (number | null)[] = [];

  for (let i = 0; i < startDayOfWeek; i++) {
    currentWeek.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  const monthName = month.toLocaleDateString("es-MX", {
    month: "long",
    year: "numeric",
  });
  const dayNames = ["Dom", "Lun", "Mar", "Mi\u00e9", "Jue", "Vie", "S\u00e1b"];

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
            const currentDate = new Date(year, monthIndex, day);
            const isVacation = vacationSet.has(dateStr);
            const isHoliday = holidaySet.has(dateStr);
            const isRestDay = restDays.includes(currentDate.getDay());

            let bgColor = "";
            let textColor = "";

            if (isVacation) {
              bgColor = "bg-emerald-500";
              textColor = "text-white font-bold";
            } else if (isHoliday) {
              bgColor = "bg-red-500";
              textColor = "text-white font-bold";
            } else if (isRestDay) {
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
                      ? "D\u00eda festivo"
                      : isRestDay
                        ? "D\u00eda de descanso"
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
    <div className="border-l-4 border-l-emerald-500 bg-card rounded-lg p-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="font-semibold text-lg flex items-center gap-2">
            <Palmtree className="h-5 w-5 text-emerald-600" />
            Periodo {index + 1}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {formatDate(period.startDate)} - {formatDate(period.endDate)}
          </p>
        </div>
        <Badge variant="secondary" className="text-lg px-3 py-1">
          {period.totalDays} d&iacute;as
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-muted-foreground">D&iacute;as de vacaciones:</span>
          <span className="ml-2 font-medium text-emerald-600">
            {period.vacationDaysUsed}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">D&iacute;as festivos:</span>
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
    </div>
  );
}

export default function ResultsScreen({
  className,
  result,
  formData,
  onBack,
  onRestart,
}: ResultsScreenProps) {
  if (!result) {
    return (
      <div className={cn("text-center py-12", className)}>
        <p className="text-muted-foreground">Cargando resultados...</p>
      </div>
    );
  }

  const monthsToDisplay = getMonthsToDisplay(result);
  const vacationDaysUsed = formData.vacationDays;

  const handleShare = async () => {
    const text = `Con ${vacationDaysUsed} d\u00edas de vacaciones obtengo ${result.totalRestDays} d\u00edas de descanso. Optimiza tus vacaciones en: ${window.location.href}`;
    if (navigator.share) {
      try {
        await navigator.share({ text, url: window.location.href });
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(text);
      alert("Enlace copiado al portapapeles");
    }
  };

  return (
    <div className={cn("space-y-6 max-w-4xl mx-auto", className)}>
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Atr&aacute;s
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleShare} className="gap-2">
            <Share2 className="h-4 w-4" />
            Compartir
          </Button>
          <Button variant="outline" onClick={onRestart} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            Reiniciar
          </Button>
        </div>
      </div>

      {/* Summary Card */}
      <Card className="bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-emerald-950 dark:to-blue-950 border-emerald-200 dark:border-emerald-800 animate-fade-in-delay-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PartyPopper className="h-6 w-6 text-emerald-600" />
            Tu plan de vacaciones optimizado
          </CardTitle>
          <CardDescription>
            Maximiza tu descanso aprovechando los puentes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
              <div className="text-3xl font-bold text-emerald-600">
                {vacationDaysUsed}
              </div>
              <div className="text-sm text-muted-foreground">
                D&iacute;as pedidos
              </div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
              <div className="text-3xl font-bold text-blue-600">
                {result.totalRestDays}
              </div>
              <div className="text-sm text-muted-foreground">
                D&iacute;as de descanso
              </div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
              <div className="text-3xl font-bold text-red-600">
                {result.periods.reduce(
                  (sum, p) => sum + p.holidaysIncluded.length,
                  0
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                Festivos usados
              </div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
              <div className="text-3xl font-bold text-purple-600">
                {result.periods.length}
              </div>
              <div className="text-sm text-muted-foreground">
                Periodos
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-white dark:bg-gray-900 rounded-lg text-center">
            <p className="text-lg">
              Con{" "}
              <span className="font-bold text-emerald-600">
                {vacationDaysUsed} d&iacute;as
              </span>{" "}
              de vacaciones obtienes{" "}
              <span className="font-bold text-blue-600">
                {result.totalRestDays} d&iacute;as
              </span>{" "}
              de descanso
              {result.totalRestDays > vacationDaysUsed && (
                <span className="block mt-1 text-muted-foreground">
                  ({Math.round((result.totalRestDays / vacationDaysUsed) * 10) /
                    10}
                  x m&aacute;s descanso por cada d&iacute;a pedido)
                </span>
              )}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-6 p-4 border rounded-lg animate-fade-in-delay-2">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-emerald-500" />
          <span className="text-sm">Pedir vacaciones</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-red-500" />
          <span className="text-sm">D&iacute;a festivo</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-200 dark:bg-blue-900" />
          <span className="text-sm">D&iacute;a de descanso</span>
        </div>
      </div>

      {/* Calendar */}
      <Card className="animate-fade-in-delay-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Calendario
          </CardTitle>
          <CardDescription>
            Meses con d&iacute;as de vacaciones optimizados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {monthsToDisplay.map((month) => (
              <CalendarMonth
                key={`${month.getFullYear()}-${month.getMonth()}`}
                month={month}
                result={result}
                restDays={formData.restDays}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Rest Periods */}
      <Card className="animate-fade-in-delay-3">
        <CardHeader>
          <CardTitle>Tus periodos de descanso</CardTitle>
          <CardDescription>
            Detalle de cada puente que conseguir&aacute;s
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
            &iquest;Te gust&oacute;? Ya tienes tus fechas, ahora a viajar
          </h3>
          <p className="text-muted-foreground mb-4">
            Aprovecha tus puentes y cotiza tu pr&oacute;ximo viaje
          </p>
          <Button
            size="lg"
            className="bg-orange-500 hover:bg-orange-600 text-white"
          >
            Cotizar paquete de viaje
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
