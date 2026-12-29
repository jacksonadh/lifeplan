"use client";

import * as React from "react";
import { Check, Flame, Pencil, Plus, Repeat, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn, getTodayISO } from "@/lib/utils";
import { HABIT_FREQUENCY_LABELS, WEEKDAYS } from "@/lib/constants";
import {
  calculateHabitStreak,
  calculateMonthlyHabitConsistency,
  countHabitLogsInWeek,
  isHabitScheduledForDate,
} from "@/lib/domain/calculations";
import { deleteHabit, toggleHabitLog } from "@/lib/actions/habits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import { HabitFormDialog } from "@/components/habits/habit-form-dialog";
import type { Category, Goal, Habit, HabitLog } from "@/types/database";

interface HabitsClientProps {
  habits: Habit[];
  habitLogs: HabitLog[];
  categories: Category[];
  goals: Goal[];
  todayISO: string;
}

function getLast7Days(todayISO: string) {
  const days: { iso: string; label: string; dayNum: string; isToday: boolean }[] = [];
  const base = new Date(`${todayISO}T12:00:00`);
  for (let i = 6; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    const iso = getTodayISO(d);
    const weekday = WEEKDAYS[d.getDay()];
    days.push({
      iso,
      label: weekday.short,
      dayNum: String(d.getDate()).padStart(2, "0"),
      isToday: i === 0,
    });
  }
  return days;
}

export function HabitsClient({
  habits,
  habitLogs,
  categories,
  goals,
  todayISO,
}: HabitsClientProps) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingHabit, setEditingHabit] = React.useState<Habit | null>(null);
  const [localLogs, setLocalLogs] = React.useState<HabitLog[]>(habitLogs);
  const [busyKey, setBusyKey] = React.useState<string | null>(null);

  React.useEffect(() => {
    setLocalLogs(habitLogs);
  }, [habitLogs]);

  const last7Days = React.useMemo(() => getLast7Days(todayISO), [todayISO]);
  const todayDate = new Date(`${todayISO}T12:00:00`);
  const monthlyConsistency = calculateMonthlyHabitConsistency(
    habits,
    localLogs,
    todayDate.getFullYear(),
    todayDate.getMonth(),
    todayISO
  );

  function isCompleted(habitId: string, dateISO: string) {
    return localLogs.some(
      (l) => l.habit_id === habitId && l.log_date === dateISO && l.completed
    );
  }

  async function handleToggle(habitId: string, dateISO: string) {
    const key = `${habitId}::${dateISO}`;
    const done = isCompleted(habitId, dateISO);
    const nextDone = !done;

    setBusyKey(key);
    setLocalLogs((prev) => {
      if (nextDone) {
        return [
          ...prev.filter((l) => !(l.habit_id === habitId && l.log_date === dateISO)),
          {
            id: `temp-${key}`,
            habit_id: habitId,
            user_id: "",
            log_date: dateISO,
            completed: true,
            notes: null,
            created_at: new Date().toISOString(),
          },
        ];
      }
      return prev.filter((l) => !(l.habit_id === habitId && l.log_date === dateISO));
    });

    const res = await toggleHabitLog(habitId, dateISO, nextDone);
    setBusyKey(null);

    if (res.error) {
      setLocalLogs(habitLogs);
      toast.error(res.error);
      return;
    }

    toast.success(nextDone ? "Registro salvo!" : "Registro removido.");
  }

  async function handleDelete(habit: Habit) {
    if (!window.confirm(`Excluir o hábito "${habit.title}" e todo seu histórico?`)) {
      return;
    }
    const res = await deleteHabit(habit.id);
    if (res.error) toast.error(res.error);
    else toast.success("Hábito excluído.");
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Hábitos</h1>
          <p className="text-sm text-muted-foreground">
            Construa consistência diária com acompanhamento simples de um toque.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingHabit(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>Novo hábito</span>
        </Button>
      </div>

      {/* Consistency Summary */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Consistência do mês atual
            </p>
            <p className="mt-1 text-2xl font-bold">{monthlyConsistency}%</p>
          </div>
          <div className="w-full max-w-sm space-y-1.5">
            <Progress value={monthlyConsistency} className="h-2.5" />
            <p className="text-right text-xs text-muted-foreground">
              {habits.filter((h) => h.active).length} hábito
              {habits.filter((h) => h.active).length === 1 ? "" : "s"} ativo
              {habits.filter((h) => h.active).length === 1 ? "" : "s"}
            </p>
          </div>
        </CardContent>
      </Card>

      {habits.length === 0 ? (
        <EmptyState
          icon={Repeat}
          title="Nenhum hábito cadastrado"
          description="Crie hábitos diários ou semanais para transformar sua rotina em resultados."
          action={
            <Button
              onClick={() => {
                setEditingHabit(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              <span>Criar primeiro hábito</span>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {habits.map((habit) => {
            const streak = calculateHabitStreak(habit, localLogs, todayISO);
            const weekCount = countHabitLogsInWeek(habit.id, localLogs, todayISO);
            const weekPercent = Math.min(
              100,
              Math.round((weekCount / Math.max(1, habit.weekly_target)) * 100)
            );
            const todayDone = isCompleted(habit.id, todayISO);

            return (
              <Card key={habit.id}>
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    {/* Left info */}
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggle(habit.id, todayISO)}
                          disabled={busyKey === `${habit.id}::${todayISO}`}
                          aria-label={
                            todayDone
                              ? `Desmarcar ${habit.title} hoje`
                              : `Concluir ${habit.title} hoje`
                          }
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors",
                            todayDone
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-muted-foreground/40 bg-background hover:border-primary"
                          )}
                        >
                          {todayDone ? <Check className="h-4 w-4 stroke-[3]" /> : null}
                        </button>
                        <h2
                          className={cn(
                            "text-base font-semibold",
                            !habit.active && "text-muted-foreground"
                          )}
                        >
                          {habit.title}
                        </h2>
                        <Badge variant="secondary">
                          {HABIT_FREQUENCY_LABELS[habit.frequency]}
                        </Badge>
                        {!habit.active ? <Badge variant="outline">Inativo</Badge> : null}
                      </div>

                      {habit.description ? (
                        <p className="text-xs text-muted-foreground">
                          {habit.description}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                          <Flame className="h-3.5 w-3.5" />
                          {streak} {streak === 1 ? "dia seguido" : "dias seguidos"}
                        </span>
                        <span>
                          Semana: {weekCount}/{habit.weekly_target} ({weekPercent}%)
                        </span>
                        {habit.category ? <span>{habit.category.name}</span> : null}
                      </div>
                    </div>

                    {/* 7-day history strip */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="grid grid-cols-7 gap-1.5">
                        {last7Days.map((day) => {
                          const done = isCompleted(habit.id, day.iso);
                          const scheduled = isHabitScheduledForDate(habit, day.iso);
                          return (
                            <button
                              key={day.iso}
                              type="button"
                              onClick={() => handleToggle(habit.id, day.iso)}
                              disabled={busyKey === `${habit.id}::${day.iso}`}
                              title={`${day.label} (${day.dayNum})`}
                              className={cn(
                                "flex h-11 w-9 flex-col items-center justify-center rounded-lg border text-[10px] font-medium transition-colors",
                                done
                                  ? "border-emerald-600 bg-emerald-600 text-white"
                                  : day.isToday
                                    ? "border-primary/60 bg-primary/5 text-primary"
                                    : scheduled
                                      ? "border-border bg-background text-foreground hover:bg-muted"
                                      : "border-dashed border-border/60 bg-muted/30 text-muted-foreground"
                              )}
                            >
                              <span>{day.label.slice(0, 3)}</span>
                              <span className="text-[11px] font-bold">{day.dayNum}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-col gap-1 sm:flex-row">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setEditingHabit(habit);
                            setDialogOpen(true);
                          }}
                          aria-label="Editar hábito"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => handleDelete(habit)}
                          aria-label="Excluir hábito"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <HabitFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        habit={editingHabit}
        categories={categories}
        goals={goals}
      />
    </div>
  );
}
