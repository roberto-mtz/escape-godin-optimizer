"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface RestDaysScreenProps {
  className?: string;
  restDays: number[];
  onRestDaysChange: (days: number[]) => void;
  onOptimize: () => void;
  onBack: () => void;
}

const weekDays = [
  { id: 0, short: "Dom", full: "Domingo" },
  { id: 1, short: "Lun", full: "Lunes" },
  { id: 2, short: "Mar", full: "Martes" },
  { id: 3, short: "Mi\u00e9", full: "Mi\u00e9rcoles" },
  { id: 4, short: "Jue", full: "Jueves" },
  { id: 5, short: "Vie", full: "Viernes" },
  { id: 6, short: "S\u00e1b", full: "S\u00e1bado" },
];

export default function RestDaysScreen({
  className,
  restDays,
  onRestDaysChange,
  onOptimize,
  onBack,
}: RestDaysScreenProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && restDays.length > 0) {
        onOptimize();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [restDays, onOptimize]);

  const toggleDay = (dayId: number) => {
    if (restDays.includes(dayId)) {
      onRestDaysChange(restDays.filter((d) => d !== dayId));
    } else {
      onRestDaysChange([...restDays, dayId].sort());
    }
  };

  const selectPreset = (preset: "standard" | "saturday") => {
    if (preset === "standard") {
      onRestDaysChange([0, 6]); // Sunday and Saturday
    } else {
      onRestDaysChange([0]); // Only Sunday
    }
  };

  return (
    <div className={cn("space-y-8", className)}>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground animate-fade-in">Pregunta 5</p>
        <h2 className="text-2xl md:text-3xl font-bold animate-fade-in-delay-1">
          &iquest;Qu&eacute; d&iacute;as descansas a la semana?
        </h2>
      </div>

      {/* Quick presets */}
      <div className="flex gap-4 animate-fade-in-delay-2">
        <button
          onClick={() => selectPreset("standard")}
          className={cn(
            "flex-1 p-4 rounded-lg border-2 transition-all text-center",
            restDays.length === 2 && restDays.includes(0) && restDays.includes(6)
              ? "border-emerald-500 bg-emerald-500/10"
              : "border-border hover:border-emerald-500/50"
          )}
        >
          <p className="font-medium">Lunes a Viernes</p>
          <p className="text-sm text-muted-foreground">Descanso S&aacute;b y Dom</p>
        </button>

        <button
          onClick={() => selectPreset("saturday")}
          className={cn(
            "flex-1 p-4 rounded-lg border-2 transition-all text-center",
            restDays.length === 1 && restDays.includes(0)
              ? "border-emerald-500 bg-emerald-500/10"
              : "border-border hover:border-emerald-500/50"
          )}
        >
          <p className="font-medium">Lunes a S&aacute;bado</p>
          <p className="text-sm text-muted-foreground">Solo descanso Dom</p>
        </button>
      </div>

      {/* Day toggles */}
      <div className="animate-fade-in-delay-2">
        <p className="text-sm text-muted-foreground mb-4">
          O selecciona manualmente tus d&iacute;as de descanso:
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {weekDays.map((day) => {
            const isSelected = restDays.includes(day.id);
            return (
              <button
                key={day.id}
                onClick={() => toggleDay(day.id)}
                className={cn(
                  "w-14 h-14 md:w-16 md:h-16 rounded-xl border-2 font-medium transition-all hover:scale-105",
                  isSelected
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-border bg-muted/50 hover:border-emerald-500/50"
                )}
              >
                <span className="text-sm md:text-base">{day.short}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between pt-8 animate-fade-in-delay-3">
        <Button
          variant="ghost"
          onClick={onBack}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Atr&aacute;s
        </Button>

        <Button
          size="lg"
          onClick={onOptimize}
          disabled={restDays.length === 0}
          className="gap-2 h-14 px-8 text-lg bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all"
        >
          <Sparkles className="h-5 w-5" />
          &iexcl;GENERAR MIS VACACIONES!
        </Button>
      </div>
    </div>
  );
}
