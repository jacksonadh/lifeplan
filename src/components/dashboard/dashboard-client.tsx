"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  Plus,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { cn, formatShortDateBR, getGreeting } from "@/lib/utils";
import { GOAL_PRIORITY_META } from "@/lib/constants";
import { getEffectiveGoalProgress, isGoalOverdue } from "@/lib/domain/calculations";
import { toggleHabitLog } from "@/lib/actions/habits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import type { DashboardSummary, Habit } from "@/types/database";

interface DashboardClientProps {
  userName: string | null;
  selectedYear: number;
  summary: DashboardSummary;
  todayHabits: Habit[];
  completedTodayIds: string[];
  todayISO: string;
}

export function DashboardClient({
  userName,
  selectedYear,
  summary,
  todayHabits,
  completedTodayIds: initialCompletedIds,
  todayISO,
}: DashboardClientProps) {
  const [completedIds, setCompletedIds] = React.useState<Set<string>>(
    () => new Set(initialCompletedIds)
  );
  const [pendingId, setPendingId] = React.useState<string | null>(null);

  const completedTodayCount = todayHabits.filter((h) => completedIds.has(h.id)).length;
  const todayRate =
    todayHabits.length === 0
      ? 0
      : Math.round((completedTodayCount / todayHabits.length) * 100);

  async function handleQuickToggle(habitId: string) {
    const currentlyDone = completedIds.has(habitId);
    const nextDone = !currentlyDone;

    setPendingId(habitId);
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (nextDone) next.add(habitId);
      else next.delete(habitId);
      return next;
    });

    const res = await toggleHabitLog(habitId, todayISO, nextDone);
    setPendingId(null);

    if (res.error) {
      // Revert optimistic state
      setCompletedIds((prev) => {
        const next = new Set(prev);
        if (currentlyDone) next.add(habitId);
        else next.delete(habitId);
        return next;
      });
      toast.error(res.error);
      return;
    }

    toast.success(nextDone ? "Hábito concluído!" : "Marcação removida.");
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Planejamento {selectedYear}
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {getGreeting()}
            {userName ? `, ${userName}` : ""}.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/journal">
              <BookOpen className="h-4 w-4" />
              <span>Diário</span>
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/goals">
              <Plus className="h-4 w-4" />
              <span>Nova meta</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Metas ({selectedYear})</span>
              <Target className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight">
              {summary.totalGoals}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {summary.completedGoals} concluída{summary.completedGoals === 1 ? "" : "s"} ·{" "}
              {summary.inProgressGoals} em andamento
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Progresso geral</span>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight">
              {summary.overallProgress}%
            </p>
            <Progress value={summary.overallProgress} className="mt-2 h-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Hábitos de hoje</span>
              <CheckCircle2 className="h-4 w-4 text-sky-600" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight">
              {completedTodayCount}/{todayHabits.length}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {todayHabits.length === 0
                ? "Nenhum previsto hoje"
                : `${todayRate}% concluído hoje`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Consistência mensal</span>
              {summary.overdueGoals > 0 ? (
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              ) : (
                <CalendarClock className="h-4 w-4 text-primary" />
              )}
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight">
              {summary.monthlyConsistencyRate}%
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {summary.overdueGoals > 0
                ? `${summary.overdueGoals} meta${summary.overdueGoals === 1 ? "" : "s"} atrasada${summary.overdueGoals === 1 ? "" : "s"}`
                : "Nenhum prazo atrasado"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Today's Habits + Upcoming Deadlines */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle>Foco de hoje</CardTitle>
              <CardDescription>
                Marque seus hábitos previstos com apenas um toque.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/habits">
                <span>Ver todos</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {todayHabits.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="Sem hábitos previstos para hoje"
                description="Cadastre hábitos recorrentes para acompanhar sua consistência diária."
                action={
                  <Button size="sm" asChild>
                    <Link href="/habits">Criar hábito</Link>
                  </Button>
                }
                className="py-8"
              />
            ) : (
              <ul className="space-y-2.5">
                {todayHabits.map((habit) => {
                  const done = completedIds.has(habit.id);
                  return (
                    <li key={habit.id}>
                      <button
                        type="button"
                        onClick={() => handleQuickToggle(habit.id)}
                        disabled={pendingId === habit.id}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-all",
                          done
                            ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30"
                            : "bg-card hover:border-primary/40 hover:bg-muted/40"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                            done
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-muted-foreground/40 bg-background"
                          )}
                        >
                          {done ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : null}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "truncate text-sm font-medium",
                              done && "text-muted-foreground line-through"
                            )}
                          >
                            {habit.title}
                          </p>
                          {habit.category ? (
                            <p className="text-xs text-muted-foreground">
                              {habit.category.name}
                            </p>
                          ) : null}
                        </div>
                        <Badge variant={done ? "default" : "secondary"}>
                          {done ? "Feito" : "Pendente"}
                        </Badge>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle>Próximos prazos</CardTitle>
              <CardDescription>Metas com vencimento mais próximo.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/planning">
                <span>Plano</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {summary.upcomingDeadlines.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title="Nenhum prazo definido"
                description="Defina datas nas suas metas para acompanhar entregas por aqui."
                action={
                  <Button size="sm" variant="outline" asChild>
                    <Link href="/goals">Ir para Metas</Link>
                  </Button>
                }
                className="py-8"
              />
            ) : (
              <ul className="space-y-3">
                {summary.upcomingDeadlines.map((goal) => {
                  const overdue = isGoalOverdue(goal, todayISO);
                  const progress = getEffectiveGoalProgress(goal);
                  return (
                    <li
                      key={goal.id}
                      className="rounded-xl border bg-background/60 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="line-clamp-1 text-sm font-medium">{goal.title}</p>
                        <span
                          className={cn(
                            "shrink-0 text-xs font-medium",
                            overdue
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-muted-foreground"
                          )}
                        >
                          {formatShortDateBR(goal.due_date)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <Progress value={progress} className="h-1.5 flex-1" />
                        <span className="text-[11px] font-medium text-muted-foreground">
                          {progress}%
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <Badge className={GOAL_PRIORITY_META[goal.priority].badgeClass}>
                          {GOAL_PRIORITY_META[goal.priority].label}
                        </Badge>
                        {overdue ? (
                          <Badge variant="destructive">Atrasada</Badge>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly Evolution Chart */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle>Evolução mensal ({selectedYear})</CardTitle>
            <CardDescription>
              Quantidade de hábitos concluídos registrados ao longo do ano.
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/reports">
              <span>Relatórios</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.monthlyEvolution}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  className="text-xs fill-muted-foreground"
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  width={28}
                  className="text-xs fill-muted-foreground"
                />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))", opacity: 0.5 }}
                  contentStyle={{
                    borderRadius: "0.75rem",
                    border: "1px solid hsl(var(--border))",
                    backgroundColor: "hsl(var(--card))",
                    color: "hsl(var(--foreground))",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="habitCompletions"
                  name="Hábitos concluídos"
                  fill="#059669"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
