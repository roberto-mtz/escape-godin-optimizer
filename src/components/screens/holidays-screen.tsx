"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ArrowRight, Check, Plus, X, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { Holiday } from "@/data/holidays";

interface HolidaysScreenProps {
  className?: string;
  holidays: Holiday[];
  customHolidays: Holiday[];
  onHolidaysChange: (holidays: Holiday[]) => void;
  onCustomHolidaysChange: (holidays: Holiday[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function HolidaysScreen({
  className,
  holidays,
  customHolidays,
  onHolidaysChange,
  onCustomHolidaysChange,
  onNext,
  onBack,
}: HolidaysScreenProps) {
  const [enabledHolidays, setEnabledHolidays] = useState<Set<string>>(
    new Set(holidays.map((h) => h.date))
  );
  const [newHolidayDate, setNewHolidayDate] = useState("");
  const [newHolidayName, setNewHolidayName] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !newHolidayDate && !newHolidayName) {
        onNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onNext, newHolidayDate, newHolidayName]);

  const toggleHoliday = (date: string) => {
    const newEnabled = new Set(enabledHolidays);
    if (newEnabled.has(date)) {
      newEnabled.delete(date);
    } else {
      newEnabled.add(date);
    }
    setEnabledHolidays(newEnabled);

    // Update parent with filtered holidays
    const filtered = holidays.filter((h) => newEnabled.has(h.date));
    onHolidaysChange(filtered);
  };

  const addCustomHoliday = () => {
    if (!newHolidayDate || !newHolidayName) return;

    const newHoliday: Holiday = {
      date: newHolidayDate,
      name: newHolidayName,
      type: "bancario",
    };

    onCustomHolidaysChange([...customHolidays, newHoliday]);
    setNewHolidayDate("");
    setNewHolidayName("");
  };

  const removeCustomHoliday = (date: string) => {
    onCustomHolidaysChange(customHolidays.filter((h) => h.date !== date));
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T12:00:00");
    return date.toLocaleDateString("es-MX", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  };

  // Get all unique holidays from the list (without duplicates by date)
  const uniqueHolidays = holidays.reduce((acc, holiday) => {
    if (!acc.find(h => h.date === holiday.date)) {
      acc.push(holiday);
    }
    return acc;
  }, [] as Holiday[]);

  return (
    <div className={cn("space-y-6", className)}>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground animate-fade-in">Pregunta 4</p>
        <h2 className="text-2xl md:text-3xl font-bold animate-fade-in-delay-1">
          Casi estamos listos
        </h2>
        <p className="text-muted-foreground animate-fade-in-delay-2">
          Estos son los d&iacute;as festivos oficiales. Desmarca los que no apliquen para ti.
        </p>
      </div>

      {/* Official holidays */}
      <div className="space-y-2 animate-fade-in-delay-2 max-h-64 overflow-y-auto">
        {uniqueHolidays.map((holiday) => {
          const isEnabled = enabledHolidays.has(holiday.date);
          return (
            <button
              key={holiday.date}
              onClick={() => toggleHoliday(holiday.date)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-lg border transition-all",
                isEnabled
                  ? "border-emerald-500/50 bg-emerald-500/10"
                  : "border-border bg-muted/30 opacity-60"
              )}
            >
              <div
                className={cn(
                  "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                  isEnabled
                    ? "border-emerald-500 bg-emerald-500"
                    : "border-muted-foreground"
                )}
              >
                {isEnabled && <Check className="h-3 w-3 text-white" />}
              </div>
              <div className="flex-1 text-left">
                <span className="font-medium">{holiday.name}</span>
                <span
                  className={cn(
                    "ml-2 text-xs px-2 py-0.5 rounded-full",
                    holiday.type === "oficial"
                      ? "bg-emerald-500/20 text-emerald-600"
                      : "bg-amber-500/20 text-amber-600"
                  )}
                >
                  {holiday.type}
                </span>
              </div>
              <span className="text-sm text-muted-foreground">
                {formatDate(holiday.date)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Custom holidays section */}
      <div className="space-y-4 pt-4 border-t animate-fade-in-delay-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-amber-500" />
          <p className="font-medium">&iquest;Tu empresa te da m&aacute;s d&iacute;as?</p>
        </div>

        {/* Existing custom holidays */}
        {customHolidays.length > 0 && (
          <div className="space-y-2">
            {customHolidays.map((holiday) => (
              <div
                key={holiday.date}
                className="flex items-center gap-3 p-3 rounded-lg border border-amber-500/50 bg-amber-500/10"
              >
                <div className="flex-1">
                  <span className="font-medium">{holiday.name}</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  {formatDate(holiday.date)}
                </span>
                <button
                  onClick={() => removeCustomHoliday(holiday.date)}
                  className="p-1 rounded hover:bg-destructive/20 transition-colors"
                >
                  <X className="h-4 w-4 text-destructive" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add new custom holiday */}
        <div className="flex gap-2">
          <Input
            type="date"
            value={newHolidayDate}
            onChange={(e) => setNewHolidayDate(e.target.value)}
            placeholder="Fecha"
            className="w-40"
            min="2025-01-01"
            max="2026-12-31"
          />
          <Input
            type="text"
            value={newHolidayName}
            onChange={(e) => setNewHolidayName(e.target.value)}
            placeholder="Nombre del d&iacute;a (ej: D&iacute;a de la Virgen)"
            className="flex-1"
          />
          <Button
            variant="secondary"
            size="icon"
            onClick={addCustomHoliday}
            disabled={!newHolidayDate || !newHolidayName}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Agrega d&iacute;as extra como: Semana Santa completa, 12 dic para bancos, d&iacute;a del Santo Patr&oacute;n, etc.
        </p>
      </div>

      <div className="flex items-center justify-between pt-4">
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
          className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
        >
          Siguiente
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
