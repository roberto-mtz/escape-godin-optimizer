"use client";

import { Button } from "@/components/ui/button";
import { Palmtree, PartyPopper } from "lucide-react";
import { cn } from "@/lib/utils";

interface WelcomeScreenProps {
  className?: string;
  onStart: () => void;
}

export default function WelcomeScreen({ className, onStart }: WelcomeScreenProps) {
  return (
    <div className={cn("text-center space-y-8", className)}>
      <div className="space-y-2 animate-fade-in">
        <div className="flex justify-center gap-4 mb-6">
          <Palmtree className="h-12 w-12 text-emerald-500" />
          <PartyPopper className="h-12 w-12 text-amber-500" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
          Optimizador God&iacute;n
          <br />
          <span className="text-emerald-500">de Vacaciones</span>
        </h1>
      </div>

      <p className="text-lg md:text-xl text-muted-foreground max-w-lg mx-auto animate-fade-in-delay-1">
        Esta herramienta es mejor que un Excel. Danos info de tus d&iacute;as de vacaciones
        y te ayudamos a aprovecharlos al m&aacute;ximo.
      </p>

      <p className="text-base text-muted-foreground max-w-lg mx-auto animate-fade-in-delay-2">
        Comp&aacute;rtela con tus compa&ntilde;eros god&iacute;nez
        <span className="text-amber-500"> (excepto con RH y tu jefe, porque te van a odiar</span>
        <span className="text-xl"> 😈</span>
        <span className="text-amber-500">)</span>
      </p>

      <div className="pt-4 animate-fade-in-delay-3">
        <Button
          size="lg"
          onClick={onStart}
          className="h-14 px-12 text-lg bg-emerald-500 hover:bg-emerald-600 text-white"
        >
          Iniciar
        </Button>
        <p className="text-sm text-muted-foreground mt-4">
          Presiona Enter o haz click para comenzar
        </p>
      </div>
    </div>
  );
}
