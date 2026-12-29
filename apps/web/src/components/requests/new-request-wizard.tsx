"use client";

import { FormEvent, useState } from "react";
import type { Category } from "@/lib/categories";

export type NewRequestInput = {
  categoryId: string;
  title: string;
  description: string;
  location?: string;
};

type Props = {
  categories: Category[];
  initialDraft?: NewRequestInput | null;
  saving: boolean;
  error?: string | null;
  categoryUnavailable?: boolean;
  onSubmit: (input: NewRequestInput) => void | Promise<void>;
  onCancel: () => void;
};

const steps = ["Categoria", "Descrição", "Zona", "Confirmar"];

export function NewRequestWizard({
  categories,
  initialDraft,
  saving,
  error,
  categoryUnavailable = false,
  onSubmit,
  onCancel,
}: Props) {
  const [step, setStep] = useState(() => {
    if (initialDraft?.categoryId && initialDraft.title && initialDraft.description) {
      return 3;
    }
    return initialDraft?.categoryId ? 1 : 0;
  });
  const [categoryId, setCategoryId] = useState(initialDraft?.categoryId ?? "");
  const [title, setTitle] = useState(initialDraft?.title ?? "");
  const [description, setDescription] = useState(initialDraft?.description ?? "");
  const [location, setLocation] = useState(initialDraft?.location ?? "");

  function canContinue(): boolean {
    if (step === 0) {
      return Boolean(categoryId);
    }
    if (step === 1) {
      return title.trim().length >= 3 && description.trim().length >= 10;
    }
    return true;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) {
      return;
    }

    if (step < steps.length - 1) {
      if (canContinue()) {
        setStep((current) => current + 1);
      }
      return;
    }

    void onSubmit({
      categoryId,
      title: title.trim(),
      description: description.trim(),
      location: location.trim() || undefined,
    });
  }

  const selectedCategory = categories.find((category) => category.id === categoryId);

  return (
    <form
      id="novo-pedido"
      onSubmit={handleSubmit}
      className="mt-4 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      aria-label="Novo pedido"
    >
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Passo {step + 1} de {steps.length}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">
            Novo pedido: {steps[step]}
          </h2>
        </div>
        <button
          type="button"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          onClick={onCancel}
          disabled={saving}
        >
          Fechar formulário
        </button>
      </header>

      <div className="h-1 overflow-hidden rounded bg-slate-100" aria-hidden="true">
        <div
          className="h-full bg-brand-600 transition-[width]"
          style={{ width: `${((step + 1) / steps.length) * 100}%` }}
        />
      </div>

      {categoryUnavailable && !categoryId ? (
        <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          A categoria do rascunho já não está disponível. Escolhe outra para continuar.
        </p>
      ) : null}

      {step === 0 ? (
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-slate-700">
            Que tipo de serviço precisas?
          </legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={categoryId === category.id}
                onClick={() => setCategoryId(category.id)}
                className={`min-h-16 rounded-lg border px-3 py-2 text-left text-sm font-medium ${
                  categoryId === category.id
                    ? "border-brand-600 bg-brand-50 text-brand-900 ring-2 ring-brand-200"
                    : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      {step === 1 ? (
        <div className="space-y-4">
          {selectedCategory ? (
            <p className="text-sm text-slate-600">
              Categoria: <strong>{selectedCategory.name}</strong>
            </p>
          ) : null}
          <label className="block space-y-1 text-sm font-medium text-slate-700">
            <span>Título</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              minLength={3}
              maxLength={140}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
            />
          </label>
          <label className="block space-y-1 text-sm font-medium text-slate-700">
            <span>Descrição</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              minLength={10}
              maxLength={2000}
              rows={4}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
            />
            <span className="block text-xs font-normal text-slate-500">
              Descreve o trabalho; não incluas uma morada exacta.
            </span>
          </label>
        </div>
      ) : null}

      {step === 2 ? (
        <label className="block space-y-1 text-sm font-medium text-slate-700">
          <span>Zona (opcional)</span>
          <input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            maxLength={240}
            placeholder="Bairro ou cidade"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
          />
          <span className="block text-xs font-normal text-slate-500">
            Indica só a cidade ou o bairro. A morada exacta não é necessária.
          </span>
        </label>
      ) : null}

      {step === 3 ? (
        <section className="space-y-3 rounded-xl bg-slate-50 p-4" aria-label="Resumo do pedido">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Categoria</p>
            <p className="mt-1 text-sm text-slate-900">{selectedCategory?.name ?? "Por escolher"}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Título</p>
            <p className="mt-1 text-sm text-slate-900">{title}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Descrição</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-900">{description}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Zona</p>
            <p className="mt-1 text-sm text-slate-900">{location || "Não indicada"}</p>
          </div>
        </section>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </p>
      ) : null}

      <footer className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          onClick={() => setStep((current) => Math.max(0, current - 1))}
          disabled={step === 0 || saving}
        >
          Voltar
        </button>
        <button
          type="submit"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={saving || !canContinue()}
        >
          {saving
            ? "A guardar..."
            : step === steps.length - 1
              ? "Publicar pedido"
              : "Continuar"}
        </button>
      </footer>
    </form>
  );
}
