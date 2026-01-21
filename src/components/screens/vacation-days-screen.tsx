"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronDown, ChevronUp, ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface VacationDaysScreenProps {
  className?: string;
  vacationDays: number;
  onVacationDaysChange: (days: number) => void;
  onNext: () => void;
  onBack: () => void;
}

const seniorityTable = [
  { years: 1, days: 12 },
  { years: 2, days: 14 },
  { years: 3, days: 16 },
  { years: 4, days: 18 },
  { years: 5, days: 20 },
  { years: 6, days: 20 },
  { years: 7, days: 20 },
  { years: 8, days: 20 },
  { years: 9, days: 20 },
  { years: 10, days: 22 },
];

function calculateVacationDays(years: number): number {
  if (years <= 0) return 0;
  if (years <= 5) {
    return 12 + (years - 1) * 2; // 12, 14, 16, 18, 20
  }
  // After 5 years: 20 days + 2 days every 5 additional years
  const additionalPeriods = Math.floor((years - 5) / 5);
  return 20 + additionalPeriods * 2;
}

export default function VacationDaysScreen({
  className,
  vacationDays,
  onVacationDaysChange,
  onNext,
  onBack,
}: VacationDaysScreenProps) {
  const [showCalculator, setShowCalculator] = useState(false);
  const [seniorityYears, setSeniorityYears] = useState(1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && vacationDays > 0) {
        onNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [vacationDays, onNext]);

  const handleSeniorityCalculate = () => {
    const days = calculateVacationDays(seniorityYears);
    onVacationDaysChange(days);
  };

  return (
    <div className={cn("space-y-8", className)}>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground animate-fade-in">Pregunta 1</p>
        <h2 className="text-2xl md:text-3xl font-bold animate-fade-in-delay-1">
          &iquest;Cu&aacute;ntos d&iacute;as de vacaciones tienes al a&ntilde;o?
        </h2>
      </div>

      <div className="space-y-6 animate-fade-in-delay-2">
        <div className="flex items-center gap-4">
          <Input
            ref={inputRef}
            type="number"
            min={1}
            max={60}
            value={vacationDays}
            onChange={(e) => onVacationDaysChange(Math.max(1, parseInt(e.target.value) || 1))}
            className="text-3xl h-16 w-32 text-center font-bold"
          />
          <span className="text-xl text-muted-foreground">d&iacute;as</span>
        </div>

        {/* Seniority Calculator Accordion */}
        <div className="border rounded-lg overflow-hidden">
          <button
            onClick={() => setShowCalculator(!showCalculator)}
            className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors"
          >
            <span className="text-muted-foreground">
              No s&eacute; cu&aacute;ntos d&iacute;as me tocan
            </span>
            {showCalculator ? (
              <ChevronUp className="h-5 w-5 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-5 w-5 text-muted-foreground" />
            )}
          </button>

          {showCalculator && (
            <div className="p-4 border-t bg-muted/30 space-y-4 animate-fade-in">
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  &iquest;Cu&aacute;ntos a&ntilde;os de antig&uuml;edad tienes?
                </label>
                <div className="flex items-center gap-4">
                  <Input
                    type="number"
                    min={1}
                    max={50}
                    value={seniorityYears}
                    onChange={(e) => setSeniorityYears(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-24 text-center"
                  />
                  <span className="text-muted-foreground">a&ntilde;os</span>
                  <Button
                    variant="secondary"
                    onClick={handleSeniorityCalculate}
                  >
                    Calcular
                  </Button>
                </div>
              </div>

              <div className="text-sm text-muted-foreground space-y-1">
                <p className="font-medium">Seg&uacute;n la Ley Federal del Trabajo:</p>
                <ul className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2">
                  {seniorityTable.map(({ years, days }) => (
                    <li key={years} className={cn(
                      "flex justify-between",
                      seniorityYears === years && "text-emerald-500 font-medium"
                    )}>
                      <span>{years} a&ntilde;o{years > 1 ? "s" : ""}:</span>
                      <span>{days} d&iacute;as</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs mt-2">
                  Despu&eacute;s de 10 a&ntilde;os: +2 d&iacute;as cada 5 a&ntilde;os
                </p>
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
          disabled={vacationDays < 1}
          className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
        >
          Siguiente
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
