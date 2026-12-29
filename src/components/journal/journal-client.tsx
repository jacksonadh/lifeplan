"use client";

import * as React from "react";
import { BookOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatDateTimeBR } from "@/lib/utils";
import { JOURNAL_TYPE_META } from "@/lib/constants";
import {
  createJournalEntry,
  deleteJournalEntry,
  updateJournalEntry,
} from "@/lib/actions/journal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Goal, JournalEntry } from "@/types/database";

interface JournalClientProps {
  entries: JournalEntry[];
  goals: Goal[];
}

export function JournalClient({ entries, goals }: JournalClientProps) {
  const [typeFilter, setTypeFilter] = React.useState<"all" | JournalEntry["entry_type"]>("all");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<JournalEntry | null>(null);

  const [title, setTitle] = React.useState("");
  const [content, setContent] = React.useState("");
  const [entryType, setEntryType] = React.useState<JournalEntry["entry_type"]>("reflection");
  const [goalId, setGoalId] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const filtered = React.useMemo(() => {
    if (typeFilter === "all") return entries;
    return entries.filter((entry) => entry.entry_type === typeFilter);
  }, [entries, typeFilter]);

  function openNew() {
    setEditing(null);
    setTitle("");
    setContent("");
    setEntryType("reflection");
    setGoalId("");
    setDialogOpen(true);
  }

  function openEdit(entry: JournalEntry) {
    setEditing(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setEntryType(entry.entry_type);
    setGoalId(entry.goal_id ?? "");
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title,
      content,
      entry_type: entryType,
      goal_id: goalId || null,
    };

    const res = editing
      ? await updateJournalEntry(editing.id, payload)
      : await createJournalEntry(payload);

    setSaving(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success(editing ? "Registro atualizado." : "Registro salvo no diário.");
    setDialogOpen(false);
  }

  async function handleDelete(entry: JournalEntry) {
    if (!window.confirm(`Excluir o registro "${entry.title}"?`)) return;
    const res = await deleteJournalEntry(entry.id);
    if (res.error) toast.error(res.error);
    else toast.success("Registro excluído.");
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Diário e reflexões</h1>
          <p className="text-sm text-muted-foreground">
            Espaço privado para registrar conquistas, desafios e aprendizados.
          </p>
        </div>

        <Button onClick={openNew}>
          <Plus className="h-4 w-4" />
          <span>Novo registro</span>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: "Todos" },
            { id: "reflection", label: "Reflexões" },
            { id: "achievement", label: "Conquistas" },
            { id: "challenge", label: "Dificuldades" },
            { id: "learning", label: "Aprendizados" },
          ] as const
        ).map((item) => (
          <Button
            key={item.id}
            variant={typeFilter === item.id ? "default" : "outline"}
            size="sm"
            onClick={() => setTypeFilter(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Nenhum registro encontrado"
          description="Anote suas reflexões, vitórias e lições aprendidas para acompanhar sua jornada."
          action={
            <Button onClick={openNew}>
              <Plus className="h-4 w-4" />
              <span>Escrever primeiro registro</span>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => (
            <Card key={entry.id}>
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={JOURNAL_TYPE_META[entry.entry_type].color}>
                        {JOURNAL_TYPE_META[entry.entry_type].label}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDateTimeBR(entry.recorded_at)}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold">{entry.title}</h2>
                  </div>

                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEdit(entry)}
                      aria-label="Editar registro"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => handleDelete(entry)}
                      aria-label="Excluir registro"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                  {entry.content}
                </p>

                {entry.goal ? (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Meta relacionada:{" "}
                    <span className="font-medium text-foreground">
                      {entry.goal.title}
                    </span>
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar registro" : "Novo registro no diário"}
            </DialogTitle>
            <DialogDescription>
              Apenas você tem acesso às suas anotações pessoais.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="journal-title">Título *</Label>
              <Input
                id="journal-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Aprendizado da semana"
                required
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="journal-type">Tipo</Label>
                <select
                  id="journal-type"
                  value={entryType}
                  onChange={(e) =>
                    setEntryType(e.target.value as JournalEntry["entry_type"])
                  }
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="reflection">Reflexão</option>
                  <option value="achievement">Conquista</option>
                  <option value="challenge">Dificuldade</option>
                  <option value="learning">Aprendizado</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="journal-goal">Meta associada (opcional)</Label>
                <select
                  id="journal-goal"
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

            <div className="space-y-1.5">
              <Label htmlFor="journal-content">Anotação *</Label>
              <Textarea
                id="journal-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Escreva com liberdade..."
                rows={6}
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Salvando..." : editing ? "Salvar alterações" : "Salvar registro"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
