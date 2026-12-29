"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { completeOnboarding } from "@/lib/actions/profile";

interface OnboardingClientProps {
  defaultName: string;
  defaultYear: number;
}

export function OnboardingClient({ defaultName, defaultYear }: OnboardingClientProps) {
  const router = useRouter();
  const [name, setName] = React.useState(defaultName);
  const [year, setYear] = React.useState(String(defaultYear));
  const [firstGoalTitle, setFirstGoalTitle] = React.useState("");
  const [firstHabitTitle, setFirstHabitTitle] = React.useState("");
  const [loadSamples, setLoadSamples] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericYear = Number(year);
    if (!Number.isInteger(numericYear) || numericYear < 2020 || numericYear > 2100) {
      toast.error("Informe um ano de planejamento válido.");
      return;
    }

    setSubmitting(true);
    const res = await completeOnboarding({
      name,
      year: numericYear,
      firstGoalTitle,
      firstHabitTitle,
      loadSamples,
    });
    setSubmitting(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success("Tudo pronto! Seu planejamento foi iniciado.");
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-background to-muted/40 px-4 py-10">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo className="mb-3" />
          <h1 className="text-2xl font-bold tracking-tight">Configure seu LifePlan</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Leva menos de um minuto. Você poderá alterar tudo depois.
          </p>
        </div>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Primeiros passos</CardTitle>
            <CardDescription>
              Escolha como prefere iniciar seu ano de planejamento.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="name">Como podemos chamar você?</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="year">Ano inicial</Label>
                  <Input
                    id="year"
                    type="number"
                    min={2020}
                    max={2100}
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-3 rounded-xl border bg-muted/40 p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={loadSamples}
                    onChange={(e) => setLoadSamples(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-input accent-emerald-600"
                  />
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-medium">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      Carregar metas e hábitos de exemplo
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Opcional: adiciona 3 metas com etapas e 4 hábitos para facilitar seu início. Você pode editar ou excluir tudo quando quiser.
                    </p>
                  </div>
                </label>
              </div>

              {!loadSamples ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="firstGoal">Sua primeira meta (opcional)</Label>
                    <Input
                      id="firstGoal"
                      value={firstGoalTitle}
                      onChange={(e) => setFirstGoalTitle(e.target.value)}
                      placeholder="Ex.: Conseguir um emprego como desenvolvedor pleno"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="firstHabit">Seu primeiro hábito (opcional)</Label>
                    <Input
                      id="firstHabit"
                      value={firstHabitTitle}
                      onChange={(e) => setFirstHabitTitle(e.target.value)}
                      placeholder="Ex.: Devocional diário"
                    />
                  </div>
                </div>
              ) : null}

              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                <span>{submitting ? "Salvando..." : "Começar a planejar"}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
