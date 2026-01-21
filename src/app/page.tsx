import { VacationForm } from "@/components/vacation-form";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto py-10 px-4 max-w-2xl">
        <div className="space-y-2 mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            Escape Godin Optimizer
          </h1>
          <p className="text-muted-foreground">
            Optimiza tus días de vacaciones para maximizar tu tiempo libre
          </p>
        </div>
        <VacationForm />
      </main>
    </div>
  );
}
