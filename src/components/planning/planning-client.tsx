"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarRange, CheckCircle2, Plus, Target } from "lucide-react";
import { toast } from "sonner";
import { cn, formatShortDateBR } from "@/lib/utils";
import { GOAL_STATUS_META, MONTHS_SHORT_PT } from "@/lib/constants";
import {
  filterGoalsByPeriod,
  getEffectiveGoalProgress,
  isGoalOverdue,
} from "@/lib/domain/calculations";
import { createPlanningYear, setActivePlanningYear } from "@/lib/actions/profile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import type { Goal, PlanningYear } from "@/types/database";

interface PlanningClientProps {
  planningYears: PlanningYear[];
  goals: Goal[];
}

type ViewMode = "year" | "quarter" | "month";

export function PlanningClient({ planningYears, goals }: PlanningClientProps) {
  const activeYear = planningYears.find((y) => y.is_active) ?? planningYears[0] ?? null;
  const [selectedYearId, setSelectedYearId] = React.useState(activeYear?.id ?? "");
  const [viewMode, setViewMode] = React.useState<ViewMode>("year");
  const [selectedQuarter, setSelectedQuarter] = React.useState(
    Math.floor(new Date().getMonth() / 3) + 1
  );
  const [selectedMonth, setSelectedMonth] = React.useState(new Date().getMonth());
  const [newYear, setNewYear] = React.useState(String(new Date().getFullYear() + 1));
  const [creatingYear, setCreatingYear] = React.useState(false);

  const selectedYearObj =
    planningYears.find((y) => y.id === selectedYearId) ?? activeYear;

  const yearGoals = React.useMemo(() => {
    if (!selectedYearObj) return goals;
    return goals.filter(
      (g) => g.planning_year_id === selectedYearObj.id || g.planning_year_id === null
    );
  }, [goals, selectedYearObj]);

  const displayedGoals = React.useMemo(() => {
    if (viewMode === "year") return yearGoals;
    if (viewMode === "quarter") {
      return filterGoalsByPeriod(yearGoals, { quarter: selectedQuarter });
    }
    return filterGoalsByPeriod(yearGoals, { month: selectedMonth });
  }, [yearGoals, viewMode, selectedQuarter, selectedMonth]);

  async function handleSelectYear(py: PlanningYear) {
    setSelectedYearId(py.id);
    const res = await setActivePlanningYear(py.id, py.year);
    if (res.error) toast.error(res.error);
    else toast.success(`Ano ativo alterado para ${py.year}.`);
  }

  async function handleCreateYear(e: React.FormEvent) {
    e.preventDefault();
    const numericYear = Number(newYear);
    if (!Number.isInteger(numericYear) || numericYear < 2020 || numericYear > 2100) {
      toast.error("Informe um ano válido.");
      return;
    }
    setCreatingYear(true);
    const res = await createPlanningYear({
      year: numericYear,
      title: `Planejamento ${numericYear}`,
    });
    setCreatingYear(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    if (res.id) setSelectedYearId(res.id);
    toast.success(`Ano ${numericYear} criado e selecionado.`);
  }

  const unscheduledGoals = yearGoals.filter((g) => !g.due_date && !g.start_date);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Planejamento</h1>
          <p className="text-sm text-muted-foreground">
            Visualize suas metas e prazos por ano, trimestre ou mês.
          </p>
        </div>

        <form onSubmit={handleCreateYear} className="flex items-center gap-2">
          <Input
            type="number"
            min={2020}
            max={2100}
            value={newYear}
            onChange={(e) => setNewYear(e.target.value)}
            className="h-9 w-24"
            aria-label="Novo ano de planejamento"
          />
          <Button type="submit" size="sm" variant="outline" disabled={creatingYear}>
            <Plus className="h-4 w-4" />
            <span>Adicionar ano</span>
          </Button>
        </form>
      </div>

      {/* Planning Year Selector */}
      {planningYears.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {planningYears.map((py) => (
            <Button
              key={py.id}
              variant={selectedYearObj?.id === py.id ? "default" : "outline"}
              size="sm"
              onClick={() => handleSelectYear(py)}
            >
              {py.year}
            </Button>
          ))}
        </div>
      ) : null}

      {/* View Mode Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-lg border bg-muted/50 p-1">
          {(
            [
              { id: "year", label: "Ano" },
              { id: "quarter", label: "Trimestre" },
              { id: "month", label: "Mês" },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setViewMode(mode.id)}
              className={cn(
                "rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors",
                viewMode === mode.id
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {viewMode === "quarter" ? (
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((q) => (
              <Button
                key={q}
                variant={selectedQuarter === q ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedQuarter(q)}
              >
                {q}º Trim.
              </Button>
            ))}
          </div>
        ) : null}

        {viewMode === "month" ? (
          <select
            aria-label="Selecionar mês"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
          >
            {MONTHS_SHORT_PT.map((label, idx) => (
              <option key={label} value={idx}>
                {label} de {selectedYearObj?.year ?? new Date().getFullYear()}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {/* Annual Quarter Timeline Overview */}
      {viewMode === "year" ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((q) => {
            const qGoals = filterGoalsByPeriod(yearGoals, { quarter: q });
            const range =
              q === 1
                ? "Jan – Mar"
                : q === 2
                  ? "Abr – Jun"
                  : q === 3
                    ? "Jul – Set"
                    : "Out – Dez";
            return (
              <Card key={q}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center justify-between text-sm">
                    <span>{q}º Trimestre</span>
                    <Badge variant="secondary">{qGoals.length}</Badge>
                  </CardTitle>
                  <CardDescription>{range}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {qGoals.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Sem metas com prazo neste trimestre.
                    </p>
                  ) : (
                    qGoals.map((goal) => {
                      const progress = getEffectiveGoalProgress(goal);
                      const overdue = isGoalOverdue(goal);
                      return (
                        <div
                          key={goal.id}
                          className="rounded-lg border bg-background/70 p-2.5"
                        >
                          <p className="line-clamp-2 text-xs font-medium leading-snug">
                            {goal.title}
                          </p>
                          <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                            <span className={overdue ? "font-medium text-rose-600" : ""}>
                              {formatShortDateBR(goal.due_date || goal.start_date)}
                            </span>
                            <span>{progress}%</span>
                          </div>
                          <Progress value={progress} className="mt-1 h-1.5" />
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : null}

      {/* Detailed Period List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarRange className="h-4.5 w-4.5 text-primary" />
            <span>
              {viewMode === "year"
                ? `Todas as metas (${selectedYearObj?.year ?? "Geral"})`
                : viewMode === "quarter"
                  ? `Metas do ${selectedQuarter}º Trimestre`
                  : `Metas de ${MONTHS_SHORT_PT[selectedMonth]}`}
            </span>
          </CardTitle>
          <CardDescription>
            {displayedGoals.length} meta{displayedGoals.length === 1 ? "" : "s"} encontrada
            {displayedGoals.length === 1 ? "" : "s"} neste período.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {displayedGoals.length === 0 ? (
            <EmptyState
              icon={Target}
              title="Nenhuma meta neste período"
              description="Defina prazos nas suas metas para visualizá-las organizadas na linha do tempo."
              action={
                <Button size="sm" asChild>
                  <Link href="/goals">Gerenciar metas</Link>
                </Button>
              }
              className="py-8"
            />
          ) : (
            <div className="space-y-3">
              {displayedGoals.map((goal) => {
                const progress = getEffectiveGoalProgress(goal);
                const milestones = goal.milestones ?? [];
                const completedCount = milestones.filter((m) => m.completed).length;
                return (
                  <div
                    key={goal.id}
                    className="flex flex-col gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{goal.title}</p>
                        <Badge className={GOAL_STATUS_META[goal.status].badgeClass}>
                          {GOAL_STATUS_META[goal.status].label}
                        </Badge>
                      </div>
                      <p className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span>Prazo: {formatShortDateBR(goal.due_date)}</span>
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          {completedCount}/{milestones.length} etapas
                        </span>
                      </p>
                    </div>
                    <div className="flex w-full items-center gap-2 sm:w-44">
                      <Progress value={progress} className="h-2 flex-1" />
                      <span className="w-9 text-right text-xs font-semibold">
                        {progress}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {viewMode === "year" && unscheduledGoals.length > 0 ? (
            <div className="mt-5 rounded-lg border border-dashed bg-muted/30 p-3 text-xs text-muted-foreground">
              <strong className="text-foreground">
                {unscheduledGoals.length} meta
                {unscheduledGoals.length === 1 ? "" : "s"} sem prazo definido:
              </strong>{" "}
              {unscheduledGoals.map((g) => g.title).join(" · ")}. Edite-as em{" "}
              <Link href="/goals" className="font-medium text-primary underline">
                Metas
              </Link>{" "}
              para distribuí-las nos trimestres.
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
