"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WEEKDAYS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { createHabit, updateHabit } from "@/lib/actions/habits";
import type { Category, Goal, Habit, HabitFrequency } from "@/types/database";

interface HabitFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habit?: Habit | null;
  categories: Category[];
  goals: Goal[];
}

export function HabitFormDialog({
  open,
  onOpenChange,
  habit,
  categories,
  goals,
}: HabitFormDialogProps) {
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [goalId, setGoalId] = React.useState("");
  const [frequency, setFrequency] = React.useState<HabitFrequency>("daily");
  const [daysOfWeek, setDaysOfWeek] = React.useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [weeklyTarget, setWeeklyTarget] = React.useState("7");
  const [active, setActive] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setTitle(habit?.title ?? "");
      setDescription(habit?.description ?? "");
      setCategoryId(habit?.category_id ?? "");
      setGoalId(habit?.goal_id ?? "");
      setFrequency(habit?.frequency ?? "daily");
      setDaysOfWeek(habit?.days_of_week ?? [0, 1, 2, 3, 4, 5, 6]);
      setWeeklyTarget(String(habit?.weekly_target ?? 7));
      setActive(habit?.active ?? true);
    }
  }, [open, habit]);

  function toggleDay(day: number) {
    setDaysOfWeek((prev) => {
      const next = prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort((a, b) => a - b);
      setWeeklyTarget(String(Math.max(1, next.length)));
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (frequency === "custom" && daysOfWeek.length === 0) {
      toast.error("Selecione pelo menos um dia da semana.");
      return;
    }

    setSaving(true);
    const payload = {
      title,
      description: description || null,
      category_id: categoryId || null,
      goal_id: goalId || null,
      frequency,
      days_of_week: frequency === "daily" ? [0, 1, 2, 3, 4, 5, 6] : daysOfWeek,
      weekly_target: frequency === "daily" ? 7 : Number(weeklyTarget) || 1,
      active,
    };

    const res = habit
      ? await updateHabit(habit.id, payload)
      : await createHabit(payload);

    setSaving(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success(habit ? "Hábito atualizado." : "Hábito criado com sucesso.");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{habit ? "Editar hábito" : "Novo hábito"}</DialogTitle>
          <DialogDescription>
            Defina a frequência semanal e acompanhe sua consistência diária.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="habit-title">Nome do hábito *</Label>
            <Input
              id="habit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Devocional diário"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="habit-desc">Descrição</Label>
            <Textarea
              id="habit-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Como e quando pretende praticar?"
              rows={2}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="habit-category">Categoria</Label>
              <select
                id="habit-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Sem categoria</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="habit-goal">Contribui para meta (opcional)</Label>
              <select
                id="habit-goal"
                value={goalId}
                onChange={(e) => setGoalId(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Nenhuma</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="habit-frequency">Frequência</Label>
              <select
                id="habit-frequency"
                value={frequency}
                onChange={(e) => {
                  const next = e.target.value as HabitFrequency;
                  setFrequency(next);
                  if (next === "daily") {
                    setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
                    setWeeklyTarget("7");
                  } else if (next === "weekly") {
                    setWeeklyTarget("3");
                  }
                }}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="daily">Diário</option>
                <option value="custom">Dias específicos</option>
                <option value="weekly">Meta semanal flexível</option>
              </select>
            </div>

            {frequency !== "daily" ? (
              <div className="space-y-1.5">
                <Label htmlFor="habit-target">Meta semanal (dias)</Label>
                <Input
                  id="habit-target"
                  type="number"
                  min={1}
                  max={7}
                  value={weeklyTarget}
                  onChange={(e) => setWeeklyTarget(e.target.value)}
                />
              </div>
            ) : null}
          </div>

          {frequency === "custom" ? (
            <div className="space-y-2">
              <Label>Dias da semana</Label>
              <div className="grid grid-cols-7 gap-1.5">
                {WEEKDAYS.map((day) => {
                  const selected = daysOfWeek.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleDay(day.value)}
                      className={cn(
                        "rounded-lg border py-2 text-xs font-medium transition-colors",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input bg-background text-muted-foreground hover:bg-muted"
                      )}
                    >
                      {day.short}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-600"
            />
            <span>Hábito ativo</span>
          </label>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : habit ? "Salvar alterações" : "Criar hábito"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
