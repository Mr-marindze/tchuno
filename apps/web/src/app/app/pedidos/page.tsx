'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ensureSession } from '@/lib/auth';
import { Category, listCategories } from '@/lib/categories';
import { NewRequestInput, NewRequestWizard } from '@/components/requests/new-request-wizard';
import { humanizeUnknownError } from '@/lib/http-errors';
import { consumePendingServiceRequestDraft } from '@/lib/service-request-draft';
import {
  createServiceRequest,
  listMyServiceRequests,
  recreateServiceRequest,
  ServiceRequest,
} from '@/lib/service-requests';

type FlowStateKey =
  | 'awaiting'
  | 'selecting'
  | 'payment_pending'
  | 'in_progress'
  | 'completed'
  | 'expired'
  | 'canceled';

type FlowState = {
  key: FlowStateKey;
  label: string;
  hint: string;
  badgeClass: string;
};

const pendingIntentStatuses = new Set([
  'CREATED',
  'AWAITING_PAYMENT',
  'PENDING_CONFIRMATION',
  'FAILED',
]);

function getRequestFlowState(request: ServiceRequest): FlowState {
  if (request.status === 'EXPIRED') {
    return {
      key: 'expired',
      label: 'Expirado',
      hint: 'Pedido expirado sem seleção. Cria um novo pedido para voltar a receber propostas.',
      badgeClass: 'bg-slate-200 text-slate-700 ring-1 ring-inset ring-slate-300',
    };
  }

  if (request.job?.status === 'CANCELED') {
    return {
      key: 'canceled',
      label: 'Cancelado',
      hint: 'Fluxo encerrado sem conclusão.',
      badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200',
    };
  }

  if (request.job?.status === 'COMPLETED') {
    return {
      key: 'completed',
      label: 'Concluído',
      hint: request.job.review
        ? 'Serviço finalizado e já avaliado.'
        : 'Serviço finalizado. Falta a tua avaliação.',
      badgeClass: 'bg-emerald-800 text-white ring-1 ring-inset ring-emerald-700',
    };
  }

  const hasPendingIntent =
    request.job?.paymentIntents?.some((intent) =>
      pendingIntentStatuses.has(intent.status),
    ) ?? false;

  if (
    hasPendingIntent ||
    (request.selectedProposalId && request.job && !request.job.contactUnlockedAt)
  ) {
    return {
      key: 'payment_pending',
      label: 'Pagamento pendente',
      hint: 'Contacto bloqueado até pagamento do sinal.',
      badgeClass:
        'bg-orange-100 text-orange-700 ring-1 ring-inset ring-orange-200',
    };
  }

  if (
    request.job?.contactUnlockedAt ||
    request.job?.status === 'ACCEPTED' ||
    request.job?.status === 'IN_PROGRESS'
  ) {
    return {
      key: 'in_progress',
      label: 'Em execução',
      hint: 'Serviço em curso com contacto desbloqueado.',
      badgeClass:
        'bg-emerald-100 text-emerald-700 ring-1 ring-inset ring-emerald-200',
    };
  }

  if ((request.proposals?.length ?? 0) > 0) {
    return {
      key: 'selecting',
      label: 'Escolher prestador',
      hint: 'Já existem propostas para seleção.',
      badgeClass: 'bg-amber-100 text-amber-700 ring-1 ring-inset ring-amber-200',
    };
  }

  return {
    key: 'awaiting',
    label: 'Aguardando propostas',
    hint: 'Pedido aberto à espera de propostas.',
    badgeClass: 'bg-brand-100 text-brand-700 ring-1 ring-inset ring-brand-200',
  };
}

function formatRequestExpiryText(request: ServiceRequest): string {
  const formattedDate = new Date(request.expiresAt).toLocaleString('pt-PT');

  if (request.status === 'EXPIRED') {
    return `Expirou em ${formattedDate}`;
  }

  if (request.status === 'OPEN') {
    return `Expira em ${formattedDate}`;
  }

  return `Validade inicial: ${formattedDate}`;
}

export default function CustomerOrdersPage() {
  const router = useRouter();
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [recreatingRequestId, setRecreatingRequestId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [status, setStatus] = useState('A carregar pedidos...');
  const [initialDraft, setInitialDraft] = useState<NewRequestInput | null>(null);
  const [draftCategoryUnavailable, setDraftCategoryUnavailable] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setStatus('A carregar pedidos...');

      try {
        const session = await ensureSession();
        if (!session?.auth.accessToken) {
          if (active) {
            setStatus('Sessão inválida. Faz login novamente.');
            setRequests([]);
            setCategories([]);
            setAccessToken(null);
          }
          return;
        }

        const token = session.auth.accessToken;
        const [requestResponse, allCategories] = await Promise.all([
          listMyServiceRequests(token, { page: 1, limit: 30 }),
          listCategories(),
        ]);

        if (!active) {
          return;
        }

        setAccessToken(token);
        setRequests(requestResponse.data);
        const activeCategories = allCategories.filter((category) => category.isActive);
        setCategories(activeCategories);

        const pendingDraft = consumePendingServiceRequestDraft();
        if (pendingDraft) {
          const matchingCategory = activeCategories.find(
            (category) => category.slug === pendingDraft.categorySlug,
          );
          setInitialDraft({
            categoryId: matchingCategory?.id ?? '',
            title: pendingDraft.title,
            description: pendingDraft.description,
            location: pendingDraft.location,
          });
          setDraftCategoryUnavailable(!matchingCategory);
          setShowCreateForm(true);
          setStatus(
            matchingCategory
              ? 'Rascunho carregado. Revê os dados antes de publicar o pedido.'
              : 'Rascunho carregado. Escolhe uma categoria disponível antes de publicar.',
          );
        } else {
          setShowCreateForm(window.location.hash === '#novo-pedido');
          setStatus(
            requestResponse.data.length > 0
              ? `Encontrados ${requestResponse.data.length} pedido(s).`
              : 'Ainda não tens pedidos. Cria o teu primeiro pedido.',
          );
        }
      } catch (error) {
        if (active) {
          setStatus(humanizeUnknownError(error, 'Falha ao carregar pedidos.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, []);

  async function reloadRequests() {
    if (!accessToken) {
      return;
    }

    const response = await listMyServiceRequests(accessToken, {
      page: 1,
      limit: 30,
    });

    setRequests(response.data);
  }

  async function handleCreateRequest(input: NewRequestInput) {
    if (!accessToken) {
      setCreateError('Sessão inválida. Faz login novamente.');
      return;
    }

    setSaving(true);
    setCreateError(null);

    try {
      const createdRequest = await createServiceRequest(accessToken, input);
      setInitialDraft(null);
      setShowCreateForm(false);
      setStatus('Pedido criado com sucesso.');
      router.push(`/app/pedidos/${createdRequest.id}`);
    } catch (error) {
      setCreateError(humanizeUnknownError(error, 'Falha ao criar pedido.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleRecreateRequest(requestId: string) {
    if (!accessToken) {
      setStatus('Sessão inválida. Faz login novamente.');
      return;
    }

    setRecreatingRequestId(requestId);
    setStatus('A criar um novo pedido a partir do pedido expirado...');

    try {
      const recreated = await recreateServiceRequest(accessToken, requestId);
      setStatus('Novo pedido criado a partir do pedido expirado.');
      router.push(`/app/pedidos/${recreated.id}`);
    } catch (error) {
      setStatus(humanizeUnknownError(error, 'Falha ao recriar pedido.'));
    } finally {
      setRecreatingRequestId(null);
    }
  }

  const metrics = useMemo(() => {
    return requests.reduce(
      (acc, request) => {
        const state = getRequestFlowState(request).key;
        if (state === 'awaiting') {
          acc.awaiting += 1;
        }
        if (state === 'payment_pending') {
          acc.pendingPayment += 1;
        }
        return acc;
      },
      {
        awaiting: 0,
        pendingPayment: 0,
      },
    );
  }, [requests]);

  return (
    <main className='space-y-5'>
      <section
        id='novo-pedido'
        className='scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6'
      >
        <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
          <div>
            <h1 className='text-2xl font-semibold text-slate-900'>Pedidos</h1>
            <p className='mt-1 text-sm text-slate-600'>
              Acompanha os pedidos e avança no fluxo de propostas, seleção e
              pagamento.
            </p>
          </div>

          <button
            type='button'
            className='inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700'
            onClick={() => setShowCreateForm((current) => !current)}
          >
            {showCreateForm ? 'Fechar formulário' : 'Novo pedido'}
          </button>
        </div>

        <div className='mt-4 grid gap-3 sm:grid-cols-3'>
          <article className='rounded-xl border border-slate-200 bg-slate-50 p-3'>
            <p className='text-xs font-medium uppercase tracking-wide text-slate-500'>
              Pedidos
            </p>
            <p className='mt-1 text-lg font-semibold text-slate-900'>
              {requests.length}
            </p>
          </article>
          <article className='rounded-xl border border-brand-200 bg-brand-50 p-3'>
            <p className='text-xs font-medium uppercase tracking-wide text-brand-700'>
              Aguardando propostas
            </p>
            <p className='mt-1 text-lg font-semibold text-brand-700'>
              {metrics.awaiting}
            </p>
          </article>
          <article className='rounded-xl border border-orange-200 bg-orange-50 p-3'>
            <p className='text-xs font-medium uppercase tracking-wide text-orange-700'>
              Pagamento pendente
            </p>
            <p className='mt-1 text-lg font-semibold text-orange-700'>
              {metrics.pendingPayment}
            </p>
          </article>
        </div>

        {showCreateForm ? (
          <>
            <NewRequestWizard
              categories={categories}
              initialDraft={initialDraft}
              saving={saving}
              error={createError}
              categoryUnavailable={draftCategoryUnavailable}
              onSubmit={handleCreateRequest}
              onCancel={() => setShowCreateForm(false)}
            />
            <button
              type='button'
              className='rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100'
              onClick={() => {
                void reloadRequests();
              }}
            >
              Recarregar lista
            </button>
          </>
        ) : null}

        <p className={`mt-4 text-sm ${loading ? 'text-brand-700' : 'text-slate-600'}`}>
          {status}
        </p>
      </section>

      <section className='space-y-3'>
        {requests.length === 0 ? (
          <article className='rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600'>
            Ainda não tens pedidos. Usa o botão <strong>Novo pedido</strong> para
            começar.
          </article>
        ) : (
          requests.map((request) => {
            const state = getRequestFlowState(request);
            const canReview =
              request.job?.status === 'COMPLETED' && !request.job.review;

            return (
              <article
                key={request.id}
                className='rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5'
              >
                <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
                  <div className='space-y-2'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <h2 className='text-base font-semibold text-slate-900'>
                        {request.title}
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${state.badgeClass}`}
                      >
                        {state.label}
                      </span>
                    </div>

                    <p className='text-sm text-slate-600'>
                      {request.description.length > 180
                        ? `${request.description.slice(0, 180)}...`
                        : request.description}
                    </p>

                    <p className='text-xs text-slate-500'>
                      {request.location ? `Local: ${request.location}` : 'Local não definido'}
                    </p>
                    <p className='text-xs text-slate-500'>
                      {formatRequestExpiryText(request)}
                    </p>
                    {request.job?.review ? (
                      <p className='text-xs text-slate-500'>
                        Avaliação enviada: {request.job.review.rating}/5
                      </p>
                    ) : null}
                    <p className='text-xs text-slate-500'>{state.hint}</p>
                  </div>

                  <div className='flex shrink-0 flex-wrap items-center gap-2'>
                    {canReview ? (
                      <Link
                        href={`/app/pedidos/${request.id}#avaliacao`}
                        className='inline-flex items-center justify-center rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700'
                      >
                        Avaliar agora
                      </Link>
                    ) : null}

                    {state.key === 'expired' ? (
                      <button
                        type='button'
                        className='inline-flex items-center justify-center rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60'
                        onClick={() => {
                          void handleRecreateRequest(request.id);
                        }}
                        disabled={recreatingRequestId === request.id}
                      >
                        {recreatingRequestId === request.id
                          ? 'A criar...'
                          : 'Criar novo pedido igual'}
                      </button>
                    ) : null}

                    <Link
                      href={`/app/pedidos/${request.id}`}
                      className='inline-flex items-center justify-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100'
                    >
                      Ver detalhe
                    </Link>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>
    </main>
  );
}
