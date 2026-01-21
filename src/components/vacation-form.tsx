"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mexicoHolidays2025 } from "@/data/holidays";
import { optimizeVacation, OptimizationResult } from "@/lib/vacation-optimizer";
import { VacationResults } from "@/components/vacation-results";
import { Sparkles } from "lucide-react";

export function VacationForm() {
  const [vacationDays, setVacationDays] = useState<number>(6);
  const [includesSaturday, setIncludesSaturday] = useState<boolean>(false);
  const [optimizationResult, setOptimizationResult] = useState<OptimizationResult | null>(null);
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);

  const handleOptimize = () => {
    setIsOptimizing(true);
    // Small delay for UI feedback
    setTimeout(() => {
      const result = optimizeVacation(vacationDays, mexicoHolidays2025, includesSaturday);
      setOptimizationResult(result);
      setIsOptimizing(false);
    }, 500);
  };

  const handleBack = () => {
    setOptimizationResult(null);
  };

  if (optimizationResult) {
    return (
      <VacationResults
        result={optimizationResult}
        vacationDaysUsed={vacationDays}
        onBack={handleBack}
      />
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Configuración de Vacaciones</CardTitle>
          <CardDescription>
            Ingresa tus días de vacaciones disponibles y tu jornada laboral
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="vacation-days">Días de vacaciones disponibles</Label>
            <Input
              id="vacation-days"
              type="number"
              min={1}
              max={30}
              value={vacationDays}
              onChange={(e) => setVacationDays(parseInt(e.target.value) || 0)}
              placeholder="Ej: 6"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="work-schedule">Jornada laboral</Label>
              <p className="text-sm text-muted-foreground">
                {includesSaturday ? "Lunes a Sábado" : "Lunes a Viernes"}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">L-V</span>
              <Switch
                id="work-schedule"
                checked={includesSaturday}
                onCheckedChange={setIncludesSaturday}
              />
              <span className="text-sm text-muted-foreground">L-S</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Días Festivos México 2025</CardTitle>
          <CardDescription>
            Días no laborables oficiales y bancarios
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mexicoHolidays2025.map((holiday) => (
              <div
                key={holiday.date}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div className="flex items-center gap-3">
                  <span className="font-medium">{holiday.name}</span>
                  <Badge variant={holiday.type === "oficial" ? "default" : "secondary"}>
                    {holiday.type}
                  </Badge>
                </div>
                <span className="text-muted-foreground">
                  {new Date(holiday.date + "T00:00:00").toLocaleDateString("es-MX", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  })}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Resumen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Días de vacaciones:</span>
              <span className="ml-2 font-medium">{vacationDays}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Jornada:</span>
              <span className="ml-2 font-medium">
                {includesSaturday ? "L-S" : "L-V"}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Días festivos:</span>
              <span className="ml-2 font-medium">{mexicoHolidays2025.length}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Días laborales/semana:</span>
              <span className="ml-2 font-medium">{includesSaturday ? 6 : 5}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button
        size="lg"
        className="w-full text-lg py-6"
        onClick={handleOptimize}
        disabled={isOptimizing || vacationDays < 1}
      >
        {isOptimizing ? (
          <>
            <Sparkles className="mr-2 h-5 w-5 animate-spin" />
            Calculando los mejores puentes...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-5 w-5" />
            Optimizar mis vacaciones
          </>
        )}
      </Button>
    </div>
  );
}
