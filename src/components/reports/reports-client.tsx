"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, CheckCircle2, Flame, Target, TrendingUp } from "lucide-react";
import {
  calculateHabitStreak,
  getEffectiveGoalProgress,
  isGoalOverdue,
} from "@/lib/domain/calculations";
import { getTodayISO } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Category, DashboardSummary, Goal, Habit, HabitLog } from "@/types/database";

interface ReportsClientProps {
  selectedYear: number;
  summary: DashboardSummary;
  goals: Goal[];
  habits: Habit[];
  habitLogs: HabitLog[];
  categories: Category[];
}

export function ReportsClient({
  selectedYear,
  summary,
  goals,
  habits,
  habitLogs,
  categories,
}: ReportsClientProps) {
  const todayISO = getTodayISO();
  const activeGoals = goals.filter((g) => !g.archived && g.status !== "cancelled");
  const overdueGoals = activeGoals.filter((g) => isGoalOverdue(g, todayISO));
  const totalHabitLogsYear = habitLogs.filter(
    (l) => l.completed && l.log_date.startsWith(String(selectedYear))
  ).length;

  const categoryBreakdown = React.useMemo(() => {
    const map = new Map<
      string,
      { name: string; color: string; count: number; totalProgress: number }
    >();
    for (const goal of activeGoals) {
      const cat = categories.find((c) => c.id === goal.category_id);
      const key = cat?.id ?? "none";
      const current = map.get(key) ?? {
        name: cat?.name ?? "Sem categoria",
        color: cat?.color ?? "#64748b",
        count: 0,
        totalProgress: 0,
      };
      current.count += 1;
      current.totalProgress += getEffectiveGoalProgress(goal);
      map.set(key, current);
    }
    return Array.from(map.values())
      .map((item) => ({
        ...item,
        avgProgress: Math.round(item.totalProgress / item.count),
      }))
      .sort((a, b) => b.count - a.count);
  }, [activeGoals, categories]);

  const bestStreak = React.useMemo(() => {
    return habits.reduce((best, habit) => {
      const s = calculateHabitStreak(habit, habitLogs, todayISO);
      return Math.max(best, s);
    }, 0);
  }, [habits, habitLogs, todayISO]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Relatórios</h1>
        <p className="text-sm text-muted-foreground">
          Indicadores reais calculados exclusivamente a partir dos seus registros em{" "}
          {selectedYear}.
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Concluídas</span>
              <Target className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">
              {summary.completedGoals}/{summary.totalGoals}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Progresso médio: {summary.overallProgress}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Atrasadas</span>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{overdueGoals.length}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {overdueGoals.length === 0 ? "Tudo em dia" : "Exigem atenção"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Hábitos realizados</span>
              <CheckCircle2 className="h-4 w-4 text-sky-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">{totalHabitLogsYear}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Registros em {selectedYear}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Maior sequência</span>
              <Flame className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">{bestStreak}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {bestStreak === 1 ? "dia consecutivo" : "dias consecutivos"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span>Taxa de consistência mensal (%)</span>
            </CardTitle>
            <CardDescription>
              Percentual de hábitos previstos que foram concluídos em cada mês.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={summary.monthlyEvolution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} className="text-xs fill-muted-foreground" />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} width={32} className="text-xs fill-muted-foreground" />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "0.75rem",
                      border: "1px solid hsl(var(--border))",
                      backgroundColor: "hsl(var(--card))",
                      color: "hsl(var(--foreground))",
                      fontSize: "12px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="consistencyRate"
                    name="Consistência (%)"
                    stroke="#059669"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hábitos concluídos por mês</CardTitle>
            <CardDescription>
              Volume total de check-ins registrados no período.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.monthlyEvolution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} className="text-xs fill-muted-foreground" />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} className="text-xs fill-muted-foreground" />
                  <Tooltip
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
                    name="Conclusões"
                    fill="#0ea5e9"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Progresso por categoria</CardTitle>
          <CardDescription>
            Distribuição e evolução média das suas metas ativas em cada área.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {categoryBreakdown.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Cadastre metas para visualizar a análise por categoria.
            </p>
          ) : (
            <div className="space-y-4">
              {categoryBreakdown.map((item) => (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-medium">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {item.count} meta{item.count === 1 ? "" : "s"} · {item.avgProgress}%
                    </span>
                  </div>
                  <Progress value={item.avgProgress} className="h-2" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
