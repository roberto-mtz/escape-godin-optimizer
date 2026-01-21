"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ArrowRight, Calendar, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface PeriodScreenProps {
  className?: string;
  periodType: "2025" | "2026" | "custom";
  customStartDate: string;
  customEndDate: string;
  onPeriodChange: (type: "2025" | "2026" | "custom", startDate?: string, endDate?: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function PeriodScreen({
  className,
  periodType,
  customStartDate,
  customEndDate,
  onPeriodChange,
  onNext,
  onBack,
}: PeriodScreenProps) {
  const isValid = periodType !== "custom" || (customStartDate && customEndDate);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && isValid) {
        onNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isValid, onNext]);

  return (
    <div className={cn("space-y-8", className)}>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground animate-fade-in">Pregunta 2</p>
        <h2 className="text-2xl md:text-3xl font-bold animate-fade-in-delay-1">
          &iquest;De cu&aacute;ndo a cu&aacute;ndo quieres optimizar?
        </h2>
        <p className="text-muted-foreground animate-fade-in-delay-2">
          Algunas empresas renuevan vacaciones en tu fecha de ingreso
        </p>
      </div>

      <div className="space-y-4 animate-fade-in-delay-2">
        {/* Quick options */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => onPeriodChange("2025")}
            className={cn(
              "relative p-6 rounded-xl border-2 text-left transition-all hover:border-emerald-500/50",
              periodType === "2025"
                ? "border-emerald-500 bg-emerald-500/10"
                : "border-border hover:bg-muted/50"
            )}
          >
            <Calendar className="h-6 w-6 mb-2 text-emerald-500" />
            <p className="font-bold text-lg">A&ntilde;o 2025</p>
            <p className="text-sm text-muted-foreground">1 ene - 31 dic 2025</p>
            {periodType === "2025" && (
              <Check className="absolute top-4 right-4 h-5 w-5 text-emerald-500" />
            )}
          </button>

          <button
            onClick={() => onPeriodChange("2026")}
            className={cn(
              "relative p-6 rounded-xl border-2 text-left transition-all hover:border-emerald-500/50",
              periodType === "2026"
                ? "border-emerald-500 bg-emerald-500/10"
                : "border-border hover:bg-muted/50"
            )}
          >
            <Calendar className="h-6 w-6 mb-2 text-emerald-500" />
            <p className="font-bold text-lg">A&ntilde;o 2026</p>
            <p className="text-sm text-muted-foreground">1 ene - 31 dic 2026</p>
            {periodType === "2026" && (
              <Check className="absolute top-4 right-4 h-5 w-5 text-emerald-500" />
            )}
          </button>
        </div>

        {/* Custom range */}
        <div
          className={cn(
            "p-6 rounded-xl border-2 transition-all",
            periodType === "custom"
              ? "border-emerald-500 bg-emerald-500/10"
              : "border-border"
          )}
        >
          <button
            onClick={() => onPeriodChange("custom", customStartDate, customEndDate)}
            className="w-full text-left"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-bold text-lg">Rango personalizado</p>
                <p className="text-sm text-muted-foreground">
                  Define tus propias fechas
                </p>
              </div>
              {periodType === "custom" && (
                <Check className="h-5 w-5 text-emerald-500" />
              )}
            </div>
          </button>

          {periodType === "custom" && (
            <div className="grid grid-cols-2 gap-4 mt-4 animate-fade-in">
              <div className="space-y-2">
                <label className="text-sm font-medium">Fecha inicio</label>
                <Input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => onPeriodChange("custom", e.target.value, customEndDate)}
                  min="2025-01-01"
                  max="2026-12-31"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Fecha fin</label>
                <Input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => onPeriodChange("custom", customStartDate, e.target.value)}
                  min={customStartDate || "2025-01-01"}
                  max="2026-12-31"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 animate-fade-in-delay-3">
        <Button
          variant="ghost"
          onClick={onBack}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Atr&aacute;s
        </Button>

        <Button
          onClick={onNext}
          disabled={!isValid}
          className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
        >
          Siguiente
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
