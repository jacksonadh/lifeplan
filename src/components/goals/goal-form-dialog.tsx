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
import { createGoal, updateGoal } from "@/lib/actions/goals";
import type { Category, Goal, GoalPriority, GoalStatus, PlanningYear } from "@/types/database";

interface GoalFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal?: Goal | null;
  categories: Category[];
  planningYears: PlanningYear[];
}

export function GoalFormDialog({
  open,
  onOpenChange,
  goal,
  categories,
  planningYears,
}: GoalFormDialogProps) {
  const activeYear = planningYears.find((y) => y.is_active) ?? planningYears[0];

  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [planningYearId, setPlanningYearId] = React.useState("");
  const [priority, setPriority] = React.useState<GoalPriority>("medium");
  const [status, setStatus] = React.useState<GoalStatus>("not_started");
  const [startDate, setStartDate] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [progress, setProgress] = React.useState("0");
  const [useMilestoneProgress, setUseMilestoneProgress] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setTitle(goal?.title ?? "");
      setDescription(goal?.description ?? "");
      setNotes(goal?.notes ?? "");
      setCategoryId(goal?.category_id ?? "");
      setPlanningYearId(goal?.planning_year_id ?? activeYear?.id ?? "");
      setPriority(goal?.priority ?? "medium");
      setStatus(goal?.status ?? "not_started");
      setStartDate(goal?.start_date ?? "");
      setDueDate(goal?.due_date ?? "");
      setProgress(String(goal?.progress ?? 0));
      setUseMilestoneProgress(goal?.use_milestone_progress ?? true);
    }
  }, [open, goal, activeYear?.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      title,
      description: description || null,
      notes: notes || null,
      category_id: categoryId || null,
      planning_year_id: planningYearId || null,
      priority,
      status,
      start_date: startDate || null,
      due_date: dueDate || null,
      progress: Number(progress) || 0,
      use_milestone_progress: useMilestoneProgress,
    };

    const res = goal
      ? await updateGoal(goal.id, payload)
      : await createGoal(payload);

    setSaving(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success(goal ? "Meta atualizada." : "Meta criada com sucesso.");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{goal ? "Editar meta" : "Nova meta"}</DialogTitle>
          <DialogDescription>
            Defina objetivos claros, prazo e acompanhamento de progresso.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="goal-title">Título *</Label>
            <Input
              id="goal-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Conseguir um emprego como desenvolvedor pleno"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="goal-desc">Descrição</Label>
            <Textarea
              id="goal-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="O que você deseja alcançar e por que isso importa?"
              rows={2}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="goal-category">Categoria</Label>
              <select
                id="goal-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
              <Label htmlFor="goal-year">Ano de planejamento</Label>
              <select
                id="goal-year"
                value={planningYearId}
                onChange={(e) => setPlanningYearId(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Geral</option>
                {planningYears.map((py) => (
                  <option key={py.id} value={py.id}>
                    {py.year} — {py.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="goal-priority">Prioridade</Label>
              <select
                id="goal-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as GoalPriority)}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="low">Baixa</option>
                <option value="medium">Média</option>
                <option value="high">Alta</option>
                <option value="critical">Essencial</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="goal-status">Status</Label>
              <select
                id="goal-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as GoalStatus)}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="not_started">Não iniciada</option>
                <option value="in_progress">Em andamento</option>
                <option value="completed">Concluída</option>
                <option value="paused">Pausada</option>
                <option value="cancelled">Cancelada</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="goal-start">Data de início</Label>
              <Input
                id="goal-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="goal-due">Prazo</Label>
              <Input
                id="goal-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2 rounded-lg border bg-muted/40 p-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={useMilestoneProgress}
                onChange={(e) => setUseMilestoneProgress(e.target.checked)}
                className="h-4 w-4 rounded accent-emerald-600"
              />
              <span>Calcular progresso automaticamente pelas etapas</span>
            </label>

            {!useMilestoneProgress ? (
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <Label htmlFor="goal-progress">Progresso manual</Label>
                  <span className="font-semibold text-foreground">{progress}%</span>
                </div>
                <input
                  id="goal-progress"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={progress}
                  onChange={(e) => setProgress(e.target.value)}
                  className="w-full accent-emerald-600"
                />
              </div>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="goal-notes">Observações</Label>
            <Textarea
              id="goal-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anotações livres, recursos ou critérios de sucesso."
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : goal ? "Salvar alterações" : "Criar meta"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
