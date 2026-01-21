"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Plane, Sparkles, Scale, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { GodinStyle } from "@/lib/vacation-optimizer";

interface GodinStyleScreenProps {
  className?: string;
  selectedStyle: GodinStyle;
  onStyleChange: (style: GodinStyle) => void;
  onNext: () => void;
  onBack: () => void;
}

const styles = [
  {
    id: "long-trips" as GodinStyle,
    title: "God\u00edn de viajes largos",
    description: "Prioriza vacaciones extensas de 10+ d\u00edas para escapar lejos",
    icon: Plane,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500",
  },
  {
    id: "short-trips" as GodinStyle,
    title: "God\u00edn de viajes cortos",
    description: "Muchos puentes y escapadas de 3-5 d\u00edas para recargar energ\u00eda",
    icon: Sparkles,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500",
  },
  {
    id: "balanced" as GodinStyle,
    title: "God\u00edn en balance",
    description: "Mix equilibrado de ambos: escapadas cortas y un viaje largo",
    icon: Scale,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500",
  },
];

export default function GodinStyleScreen({
  className,
  selectedStyle,
  onStyleChange,
  onNext,
  onBack,
}: GodinStyleScreenProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        onNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onNext]);

  return (
    <div className={cn("space-y-8", className)}>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground animate-fade-in">Pregunta 3</p>
        <h2 className="text-2xl md:text-3xl font-bold animate-fade-in-delay-1">
          &iquest;Cu&aacute;l es tu estilo god&iacute;n?
        </h2>
      </div>

      <div className="space-y-4 animate-fade-in-delay-2">
        {styles.map((style, index) => {
          const Icon = style.icon;
          const isSelected = selectedStyle === style.id;

          return (
            <button
              key={style.id}
              onClick={() => onStyleChange(style.id)}
              className={cn(
                "relative w-full p-6 rounded-xl border-2 text-left transition-all hover:scale-[1.02]",
                isSelected
                  ? `${style.borderColor} ${style.bgColor}`
                  : "border-border hover:border-muted-foreground/50 hover:bg-muted/50"
              )}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-start gap-4">
                <div className={cn(
                  "p-3 rounded-lg",
                  isSelected ? style.bgColor : "bg-muted"
                )}>
                  <Icon className={cn("h-6 w-6", style.color)} />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-lg">{style.title}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {style.description}
                  </p>
                </div>
                {isSelected && (
                  <Check className={cn("h-6 w-6", style.color)} />
                )}
              </div>
            </button>
          );
        })}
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
          className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
        >
          Siguiente
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
