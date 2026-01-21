"use client";

import { useState, useCallback, useEffect } from "react";
import { Holiday, getHolidaysForYear, getHolidaysForPeriod } from "@/data/holidays";
import { optimizeVacationAdvanced, OptimizationResult, GodinStyle } from "@/lib/vacation-optimizer";
import WelcomeScreen from "./screens/welcome-screen";
import VacationDaysScreen from "./screens/vacation-days-screen";
import PeriodScreen from "./screens/period-screen";
import GodinStyleScreen from "./screens/godin-style-screen";
import HolidaysScreen from "./screens/holidays-screen";
import RestDaysScreen from "./screens/rest-days-screen";
import ResultsScreen from "./screens/results-screen";

export interface FormData {
  vacationDays: number;
  periodType: "2025" | "2026" | "custom";
  customStartDate: string;
  customEndDate: string;
  godinStyle: GodinStyle;
  holidays: Holiday[];
  customHolidays: Holiday[];
  restDays: number[]; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
}

const TOTAL_SCREENS = 7;

export default function TypeformFlow() {
  const [currentScreen, setCurrentScreen] = useState(0);
  const [direction, setDirection] = useState<"forward" | "backward">("forward");
  const [isAnimating, setIsAnimating] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<OptimizationResult | null>(null);

  const [formData, setFormData] = useState<FormData>({
    vacationDays: 12,
    periodType: "2025",
    customStartDate: "",
    customEndDate: "",
    godinStyle: "balanced",
    holidays: getHolidaysForYear(2025),
    customHolidays: [],
    restDays: [0, 6], // Sunday and Saturday
  });

  const updateFormData = useCallback((updates: Partial<FormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  }, []);

  const goToNextScreen = useCallback(() => {
    if (isAnimating || currentScreen >= TOTAL_SCREENS - 1) return;
    setDirection("forward");
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentScreen((prev) => prev + 1);
      setIsAnimating(false);
    }, 400);
  }, [currentScreen, isAnimating]);

  const goToPreviousScreen = useCallback(() => {
    if (isAnimating || currentScreen <= 0) return;
    setDirection("backward");
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentScreen((prev) => prev - 1);
      setIsAnimating(false);
    }, 400);
  }, [currentScreen, isAnimating]);

  const handleOptimize = useCallback(() => {
    // Get holidays based on period selection
    let startDate: Date;
    let endDate: Date;

    if (formData.periodType === "custom") {
      startDate = new Date(formData.customStartDate);
      endDate = new Date(formData.customEndDate);
    } else {
      const year = formData.periodType === "2025" ? 2025 : 2026;
      startDate = new Date(year, 0, 1);
      endDate = new Date(year, 11, 31);
    }

    // Combine official holidays with custom ones
    const allHolidays = [...formData.holidays, ...formData.customHolidays];

    // Run optimization
    const result = optimizeVacationAdvanced(
      formData.vacationDays,
      allHolidays,
      formData.restDays,
      startDate,
      endDate,
      formData.godinStyle
    );

    setOptimizationResult(result);
    goToNextScreen();
  }, [formData, goToNextScreen]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !isAnimating) {
        // Don't auto-advance on results screen or welcome screen with Enter
        if (currentScreen === 0 || currentScreen === TOTAL_SCREENS - 1) return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentScreen, isAnimating]);

  const getAnimationClass = () => {
    if (isAnimating) {
      return direction === "forward" ? "animate-slide-out-left" : "animate-slide-out-right";
    }
    return direction === "forward" ? "animate-slide-in-right" : "animate-slide-in-left";
  };

  const renderScreen = () => {
    const animationClass = getAnimationClass();

    switch (currentScreen) {
      case 0:
        return (
          <WelcomeScreen
            className={animationClass}
            onStart={goToNextScreen}
          />
        );
      case 1:
        return (
          <VacationDaysScreen
            className={animationClass}
            vacationDays={formData.vacationDays}
            onVacationDaysChange={(days) => updateFormData({ vacationDays: days })}
            onNext={goToNextScreen}
            onBack={goToPreviousScreen}
          />
        );
      case 2:
        return (
          <PeriodScreen
            className={animationClass}
            periodType={formData.periodType}
            customStartDate={formData.customStartDate}
            customEndDate={formData.customEndDate}
            onPeriodChange={(type, start, end) => {
              const updates: Partial<FormData> = { periodType: type };
              if (start) updates.customStartDate = start;
              if (end) updates.customEndDate = end;

              // Update holidays based on period
              if (type === "2025") {
                updates.holidays = getHolidaysForYear(2025);
              } else if (type === "2026") {
                updates.holidays = getHolidaysForYear(2026);
              } else if (start && end) {
                updates.holidays = getHolidaysForPeriod(new Date(start), new Date(end));
              }

              updateFormData(updates);
            }}
            onNext={goToNextScreen}
            onBack={goToPreviousScreen}
          />
        );
      case 3:
        return (
          <GodinStyleScreen
            className={animationClass}
            selectedStyle={formData.godinStyle}
            onStyleChange={(style) => updateFormData({ godinStyle: style })}
            onNext={goToNextScreen}
            onBack={goToPreviousScreen}
          />
        );
      case 4:
        return (
          <HolidaysScreen
            className={animationClass}
            holidays={formData.holidays}
            customHolidays={formData.customHolidays}
            onHolidaysChange={(holidays) => updateFormData({ holidays })}
            onCustomHolidaysChange={(customHolidays) => updateFormData({ customHolidays })}
            onNext={goToNextScreen}
            onBack={goToPreviousScreen}
          />
        );
      case 5:
        return (
          <RestDaysScreen
            className={animationClass}
            restDays={formData.restDays}
            onRestDaysChange={(restDays) => updateFormData({ restDays })}
            onOptimize={handleOptimize}
            onBack={goToPreviousScreen}
          />
        );
      case 6:
        return (
          <ResultsScreen
            className={animationClass}
            result={optimizationResult}
            formData={formData}
            onBack={goToPreviousScreen}
            onRestart={() => {
              setCurrentScreen(0);
              setOptimizationResult(null);
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Progress bar */}
      {currentScreen > 0 && currentScreen < TOTAL_SCREENS - 1 && (
        <div className="fixed top-0 left-0 right-0 h-1 bg-muted z-50">
          <div
            className="h-full bg-emerald-500 transition-all duration-500 ease-out"
            style={{ width: `${((currentScreen) / (TOTAL_SCREENS - 2)) * 100}%` }}
          />
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-2xl">
          {renderScreen()}
        </div>
      </div>

      {/* Screen counter */}
      {currentScreen > 0 && currentScreen < TOTAL_SCREENS - 1 && (
        <div className="fixed bottom-4 right-4 text-sm text-muted-foreground">
          {currentScreen} / {TOTAL_SCREENS - 2}
        </div>
      )}
    </div>
  );
}
