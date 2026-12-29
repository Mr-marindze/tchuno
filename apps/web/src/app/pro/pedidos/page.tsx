'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ProviderInboxNotifications } from '@/components/provider/provider-inbox-notifications';
import { ensureSession } from '@/lib/auth';
import { humanizeUnknownError } from '@/lib/http-errors';
import {
  listMyNotifications,
  markAllNotificationsRead,
} from '@/lib/notifications';
import type { InboxNotification } from '@/lib/notifications';
import { buildProviderInboxModel } from '@/lib/provider-inbox';
import {
  declineRequestInvitation,
  listMyRequestInvitations,
  listMyProviderProposals,
  listOpenServiceRequests,
  ProviderProposalFeedItem,
  ProviderRequestInvitation,
  ServiceRequest,
  submitProposal,
} from '@/lib/service-requests';
import {
  getMyWorkerProfile,
  WorkerProfile,
} from '@/lib/worker-profile';

const invitationStatusLabel: Record<string, string> = {
  SENT: 'Convite enviado',
  ACCEPTED: 'Aceite',
  DECLINED: 'Recusado',
  EXPIRED: 'Expirado',
};

function getInvitationTone(status: string) {
  if (status === 'ACCEPTED') {
    return 'bg-emerald-100 text-emerald-700 border-emerald-200';
  }

  if (status === 'DECLINED') {
    return 'bg-rose-100 text-rose-700 border-rose-200';
  }

  if (status === 'EXPIRED') {
    return 'bg-slate-100 text-slate-700 border-slate-200';
  }

  return 'bg-brand-100 text-brand-700 border-brand-200';
}

function formatCurrencyMzn(value: number): string {
  return new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency: 'MZN',
    maximumFractionDigits: 0,
  }).format(value);
}

function getPriorityTone(priority: 'high' | 'medium' | 'low') {
  if (priority === 'high') {
    return 'border-rose-200 bg-rose-50 text-rose-700';
  }

  if (priority === 'medium') {
    return 'border-amber-200 bg-amber-50 text-amber-700';
  }

  return 'border-slate-200 bg-slate-100 text-slate-700';
}

export default function ProviderRequestsPage() {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [providerProfile, setProviderProfile] = useState<WorkerProfile | null>(null);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [invitations, setInvitations] = useState<ProviderRequestInvitation[]>([]);
  const [proposals, setProposals] = useState<ProviderProposalFeedItem[]>([]);
  const [notifications, setNotifications] = useState<InboxNotification[]>([]);
  const [notificationUnreadCount, setNotificationUnreadCount] = useState(0);
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(null);
  const [priceInputByRequest, setPriceInputByRequest] = useState<
    Record<string, string>
  >({});
  const [commentInputByRequest, setCommentInputByRequest] = useState<
    Record<string, string>
  >({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [decliningInvitationId, setDecliningInvitationId] = useState<string | null>(
    null,
  );
  const [markingNotificationsRead, setMarkingNotificationsRead] = useState(false);
  const [status, setStatus] = useState('A carregar pedidos disponíveis...');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setStatus('A carregar pedidos disponíveis...');

      try {
        const session = await ensureSession();
        if (!session?.auth.accessToken) {
          if (active) {
            setStatus('Sessão inválida. Faz login novamente.');
            setRequests([]);
            setAccessToken(null);
          }
          return;
        }

        const token = session.auth.accessToken;
        const [
          response,
          nextInvitations,
          nextProposals,
          nextNotifications,
          nextProfile,
        ] =
          await Promise.all([
          listOpenServiceRequests(token, {
            status: 'OPEN',
            page: 1,
            limit: 80,
          }),
          listMyRequestInvitations(token),
          listMyProviderProposals(token),
          listMyNotifications(token, {
            page: 1,
            limit: 12,
          }),
          getMyWorkerProfile(token),
        ]);

        if (!active) {
          return;
        }

        const inbox = buildProviderInboxModel({
          requests: response.data,
          invitations: nextInvitations,
          proposals: nextProposals,
          providerProfile: nextProfile,
        });

        setAccessToken(token);
        setProviderProfile(nextProfile);
        setRequests(response.data);
        setInvitations(nextInvitations);
        setProposals(nextProposals);
        setNotifications(nextNotifications.data);
        setNotificationUnreadCount(nextNotifications.unreadCount);
        setStatus(
          inbox.pendingInvitations.length > 0 || inbox.openMarketRequests.length > 0
            ? `${inbox.pendingInvitations.length} convite(s) e ${inbox.openMarketRequests.length} pedido(s) no mercado aberto.`
            : 'Sem novas oportunidades neste momento.',
        );
      } catch (error) {
        if (active) {
          setStatus(humanizeUnknownError(error, 'Falha ao carregar pedidos.'));
          setRequests([]);
          setInvitations([]);
          setProposals([]);
          setNotifications([]);
          setNotificationUnreadCount(0);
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

    const [
      response,
      nextInvitations,
      nextProposals,
      nextNotifications,
      nextProfile,
    ] =
      await Promise.all([
      listOpenServiceRequests(accessToken, {
        status: 'OPEN',
        page: 1,
        limit: 80,
      }),
      listMyRequestInvitations(accessToken),
      listMyProviderProposals(accessToken),
      listMyNotifications(accessToken, {
        page: 1,
        limit: 12,
      }),
      getMyWorkerProfile(accessToken),
    ]);

    setProviderProfile(nextProfile);
    setRequests(response.data);
    setInvitations(nextInvitations);
    setProposals(nextProposals);
    setNotifications(nextNotifications.data);
    setNotificationUnreadCount(nextNotifications.unreadCount);
  }

  async function handleMarkAllNotificationsRead() {
    if (!accessToken) {
      setStatus('Sessão inválida. Faz login novamente.');
      return;
    }

    setMarkingNotificationsRead(true);

    try {
      await markAllNotificationsRead(accessToken);
      const nextNotifications = await listMyNotifications(accessToken, {
        page: 1,
        limit: 12,
      });
      setNotifications(nextNotifications.data);
      setNotificationUnreadCount(nextNotifications.unreadCount);
      setStatus('Notificações marcadas como lidas.');
    } catch (error) {
      setStatus(
        humanizeUnknownError(error, 'Falha ao atualizar notificações.'),
      );
    } finally {
      setMarkingNotificationsRead(false);
    }
  }

  async function handleSubmitProposal(requestId: string) {
    if (!accessToken) {
      setStatus('Sessão inválida. Faz login novamente.');
      return;
    }

    const parsedPrice = Number(priceInputByRequest[requestId] ?? '0');
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setStatus('Define um preço válido para enviar proposta.');
      return;
    }

    setSaving(true);
    setStatus('A enviar proposta...');

    try {
      await submitProposal(accessToken, requestId, {
        price: Math.trunc(parsedPrice),
        comment: commentInputByRequest[requestId]?.trim() || undefined,
      });

      setStatus('Proposta enviada com sucesso.');
      setExpandedRequestId(null);
      await reloadRequests();
    } catch (error) {
      setStatus(humanizeUnknownError(error, 'Falha ao enviar proposta.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDeclineInvitation(invitationId: string) {
    if (!accessToken) {
      setStatus('Sessão inválida. Faz login novamente.');
      return;
    }

    setDecliningInvitationId(invitationId);
    setStatus('A recusar convite...');

    try {
      await declineRequestInvitation(accessToken, invitationId);
      setStatus('Convite recusado.');
      await reloadRequests();
    } catch (error) {
      setStatus(humanizeUnknownError(error, 'Falha ao recusar convite.'));
    } finally {
      setDecliningInvitationId(null);
    }
  }

  const inbox = useMemo(
    () =>
      buildProviderInboxModel({
        requests,
        invitations,
        proposals,
        providerProfile,
      }),
    [invitations, proposals, providerProfile, requests],
  );
  const persistedNotifications = useMemo(
    () =>
      notifications.filter(
        (item) =>
          item.kind === 'REQUEST_INVITATION_RECEIVED' ||
          item.kind === 'PROPOSAL_SELECTED' ||
          item.kind === 'JOB_MESSAGE_RECEIVED',
      ),
    [notifications],
  );

  const highPriorityCount = useMemo(
    () =>
      [...inbox.requestFitById.values()].filter((item) => item.priority === 'high')
        .length,
    [inbox.requestFitById],
  );
  const localPriorityCount = useMemo(
    () =>
      [...inbox.requestFitById.values()].filter((item) =>
        item.geographicLabel.startsWith('Mesma'),
      ).length,
    [inbox.requestFitById],
  );
  const profileNeedsTuning = useMemo(
    () =>
      !providerProfile ||
      providerProfile.categories.length === 0 ||
      (!providerProfile.location &&
        providerProfile.serviceAreaPreferences.length === 0),
    [providerProfile],
  );

  function applySuggestedResponse(requestId: string) {
    const fit = inbox.requestFitById.get(requestId);
    if (!fit) {
      return;
    }

    if (typeof fit.suggestionPrice === 'number') {
      setPriceInputByRequest((current) => ({
        ...current,
        [requestId]: String(fit.suggestionPrice),
      }));
    }

    setCommentInputByRequest((current) => ({
      ...current,
      [requestId]: fit.suggestionComment,
    }));
    setExpandedRequestId(requestId);
    setStatus('Sugestao aplicada ao rascunho da proposta.');
  }

  function renderProposalComposer(requestId: string) {
    const fit = inbox.requestFitById.get(requestId) ?? null;

    return (
      <div className='mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3'>
        {fit ? (
          <div className='rounded-xl border border-brand-100 bg-brand-50 p-3 text-sm text-brand-800'>
            <p className='font-semibold'>Resposta assistida</p>
            <p className='mt-1'>{fit.suggestionReason}</p>
            <p className='mt-1'>{fit.suggestionComment}</p>
          </div>
        ) : null}

        <label className='block space-y-1 text-sm text-slate-700'>
          <span>Preço (MZN)</span>
          <input
            type='number'
            min={1}
            value={priceInputByRequest[requestId] ?? ''}
            onChange={(event) =>
              setPriceInputByRequest((current) => ({
                ...current,
                [requestId]: event.target.value,
              }))
            }
            className='w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand-500'
          />
        </label>

        <label className='block space-y-1 text-sm text-slate-700'>
          <span>Comentário</span>
          <textarea
            value={commentInputByRequest[requestId] ?? ''}
            onChange={(event) =>
              setCommentInputByRequest((current) => ({
                ...current,
                [requestId]: event.target.value,
              }))
            }
            maxLength={320}
            className='min-h-24 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand-500'
          />
        </label>

        <button
          type='button'
          className='inline-flex items-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60'
          onClick={() => {
            void handleSubmitProposal(requestId);
          }}
          disabled={saving}
        >
          {saving ? 'A enviar...' : 'Confirmar proposta'}
        </button>

        {fit ? (
          <button
            type='button'
            className='inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100'
            onClick={() => applySuggestedResponse(requestId)}
            disabled={saving}
          >
            Usar sugestao assistida
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <main className='space-y-4'>
      <section className='rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
          <div>
            <h1 className='text-2xl font-semibold text-slate-900'>
              Inbox do prestador
            </h1>
            <p className='mt-1 text-sm text-slate-600'>
              Vê convites e mercado aberto ordenados por fit real: categoria,
              disponibilidade, zona e historico recente.
            </p>
          </div>
          <Link
            href='/pro/propostas'
            className='inline-flex items-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100'
          >
            Ver propostas
          </Link>
        </div>

        <div className='mt-4 grid gap-3 sm:grid-cols-3'>
          <article className='rounded-xl border border-slate-200 bg-slate-50 p-3'>
            <p className='text-xs font-medium uppercase tracking-wide text-slate-500'>
              Mercado aberto
            </p>
            <p className='mt-1 text-lg font-semibold text-slate-900'>
              {inbox.openMarketRequests.length}
            </p>
          </article>
          <article className='rounded-xl border border-emerald-200 bg-emerald-50 p-3'>
            <p className='text-xs font-medium uppercase tracking-wide text-emerald-700'>
              Convites pendentes
            </p>
            <p className='mt-1 text-lg font-semibold text-emerald-700'>
              {inbox.pendingInvitations.length}
            </p>
          </article>
          <article className='rounded-xl border border-rose-200 bg-rose-50 p-3'>
            <p className='text-xs font-medium uppercase tracking-wide text-rose-700'>
              Alta prioridade
            </p>
            <p className='mt-1 text-lg font-semibold text-rose-700'>
              {highPriorityCount}
            </p>
          </article>
          <article className='rounded-xl border border-brand-200 bg-brand-50 p-3'>
            <p className='text-xs font-medium uppercase tracking-wide text-brand-700'>
              Correspondencia local
            </p>
            <p className='mt-1 text-lg font-semibold text-brand-700'>
              {localPriorityCount}
            </p>
          </article>
          <article className='rounded-xl border border-brand-200 bg-brand-50 p-3'>
            <p className='text-xs font-medium uppercase tracking-wide text-brand-700'>
              Em analise
            </p>
            <p className='mt-1 text-lg font-semibold text-brand-700'>
              {inbox.awaitingProposals.length}
            </p>
          </article>
          <article className='rounded-xl border border-purple-200 bg-purple-50 p-3 sm:col-span-2'>
            <p className='text-xs font-medium uppercase tracking-wide text-purple-700'>
              Disponibilidade atual
            </p>
            <p className='mt-1 text-lg font-semibold text-purple-700'>
              {providerProfile
                ? providerProfile.availabilityStatus === 'AVAILABLE_NOW'
                  ? 'Disponivel agora'
                  : providerProfile.availabilityStatus === 'LIMITED_THIS_WEEK'
                    ? 'Agenda limitada esta semana'
                    : providerProfile.availabilityStatus === 'NEXT_WEEK'
                      ? 'Entrada na proxima semana'
                      : 'Indisponivel'
                : 'Perfil por completar'}
            </p>
          </article>
        </div>

        {profileNeedsTuning ? (
          <div className='mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900'>
            Completa categorias, localizacao e zonas preferidas em{' '}
            <Link href='/pro/perfil' className='font-semibold underline'>
              Perfil profissional
            </Link>{' '}
            para melhorar o ranking do feed e as sugestoes assistidas.
          </div>
        ) : null}

        <p className={`mt-4 text-sm ${loading ? 'text-brand-700' : 'text-slate-600'}`}>
          {status}
        </p>
      </section>

      <ProviderInboxNotifications
        title='Atualizações importantes'
        subtitle='Estas notificações já vêm de uma entidade persistida com histórico e estado de leitura.'
        items={persistedNotifications}
        emptyLabel='Sem alertas novos na tua inbox persistida.'
        action={
          notificationUnreadCount > 0 ? (
            <button
              type='button'
              className='inline-flex items-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60'
              onClick={() => {
                void handleMarkAllNotificationsRead();
              }}
              disabled={markingNotificationsRead}
            >
              {markingNotificationsRead
                ? 'A atualizar...'
                : `Marcar ${notificationUnreadCount} como lidas`}
            </button>
          ) : null
        }
      />

      {invitations.length > 0 ? (
        <section
          id='convites'
          className='rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5'
        >
          <div className='flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between'>
            <div>
              <h2 className='text-lg font-semibold text-slate-900'>
                Convites para proposta
              </h2>
              <p className='mt-1 text-sm text-slate-600'>
                Pedidos em que o cliente pediu diretamente a tua proposta, separados
                do mercado aberto.
              </p>
            </div>
            <span className='rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700'>
              {invitations.length} convite(s)
            </span>
          </div>

          <div className='mt-4 space-y-3'>
            {invitations.map((invitation) => {
              const ownProposal = invitation.request.proposals?.[0] ?? null;
              const isPending = invitation.status === 'SENT';
              const requestStillOpen = invitation.request.status === 'OPEN';
              const fit = inbox.requestFitById.get(invitation.request.id) ?? null;

              return (
                <article
                  key={invitation.id}
                  className='rounded-2xl border border-slate-200 bg-slate-50 p-4'
                >
                  <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
                    <div className='space-y-2'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <h3 className='text-base font-semibold text-slate-900'>
                          {invitation.request.title}
                        </h3>
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getInvitationTone(invitation.status)}`}
                        >
                          {invitationStatusLabel[invitation.status] ?? invitation.status}
                        </span>
                      </div>

                      <p className='text-sm text-slate-600'>
                        {invitation.request.description.length > 180
                          ? `${invitation.request.description.slice(0, 180)}...`
                          : invitation.request.description}
                      </p>

                      <div className='text-xs text-slate-500'>
                        <p>Local: {invitation.request.location ?? 'n/d'}</p>
                        <p>
                          Categoria:{' '}
                          {invitation.request.category?.name ??
                            invitation.request.categoryId}
                        </p>
                      </div>

                      {fit ? (
                        <div className='grid gap-2 text-xs text-slate-600 sm:grid-cols-2 xl:grid-cols-4'>
                          <span
                            className={`inline-flex w-fit rounded-full border px-2.5 py-1 font-semibold ${getPriorityTone(
                              fit.priority,
                            )}`}
                          >
                            {fit.priorityLabel}
                          </span>
                          <span>{fit.categoryLabel}</span>
                          <span>{fit.geographicLabel}</span>
                          <span>{fit.historyLabel}</span>
                        </div>
                      ) : null}

                      {ownProposal ? (
                        <p className='text-xs text-emerald-700'>
                          Tua proposta: {formatCurrencyMzn(ownProposal.price)} (
                          {ownProposal.status})
                        </p>
                      ) : null}
                    </div>

                    <div className='flex flex-wrap items-center gap-2'>
                      {requestStillOpen ? (
                        <button
                          type='button'
                          className='inline-flex items-center rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60'
                          onClick={() =>
                            setExpandedRequestId((current) =>
                              current === invitation.request.id
                                ? null
                                : invitation.request.id,
                            )
                          }
                        >
                          {ownProposal ? 'Atualizar proposta' : 'Enviar proposta'}
                        </button>
                      ) : (
                        <span className='text-xs text-slate-500'>
                          Pedido já não está aberto para novas ações.
                        </span>
                      )}
                      {isPending ? (
                        <button
                          type='button'
                          className='inline-flex items-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60'
                          onClick={() => {
                            void handleDeclineInvitation(invitation.id);
                          }}
                          disabled={decliningInvitationId === invitation.id}
                        >
                          {decliningInvitationId === invitation.id
                            ? 'A recusar...'
                            : 'Recusar convite'}
                        </button>
                      ) : null}
                      {fit ? (
                        <button
                          type='button'
                          className='inline-flex items-center rounded-lg border border-brand-300 px-3 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50'
                          onClick={() => applySuggestedResponse(invitation.request.id)}
                        >
                          Usar sugestao
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {fit ? (
                    <div className='mt-4 rounded-xl border border-brand-100 bg-brand-50 p-3 text-sm text-brand-800'>
                      <p className='font-semibold'>{fit.suggestionReason}</p>
                      <p className='mt-1'>{fit.suggestionComment}</p>
                      {typeof fit.suggestionPrice === 'number' ? (
                        <p className='mt-1'>
                          Preco sugerido: {formatCurrencyMzn(fit.suggestionPrice)}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  {requestStillOpen && expandedRequestId === invitation.request.id
                    ? renderProposalComposer(invitation.request.id)
                    : null}
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      <section
        id='mercado'
        className='rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5'
      >
        <div className='flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between'>
          <div>
            <h2 className='text-lg font-semibold text-slate-900'>Mercado aberto</h2>
            <p className='mt-1 text-sm text-slate-600'>
              Pedidos públicos sem convite direto e ainda sem tua proposta.
            </p>
          </div>
          <span className='rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700'>
            {inbox.openMarketRequests.length} pedido(s)
          </span>
        </div>

        {inbox.openMarketRequests.length === 0 ? (
          <div className='mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600'>
            Sem pedidos novos no mercado aberto neste momento.
          </div>
        ) : (
          <div className='mt-4 space-y-3'>
            {inbox.openMarketRequests.map((request) => {
              const isExpanded = expandedRequestId === request.id;
              const fit = inbox.requestFitById.get(request.id) ?? null;

              return (
                <article
                  key={request.id}
                  id={`provider-request-${request.id}`}
                  className='rounded-2xl border border-slate-200 bg-slate-50 p-4'
                >
                  <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
                    <div className='space-y-2'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <h3 className='text-base font-semibold text-slate-900'>
                          {request.title}
                        </h3>
                        <span className='rounded-full border border-brand-200 bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-700'>
                          Mercado aberto
                        </span>
                      </div>
                      <p className='text-sm text-slate-600'>
                        {request.description.length > 180
                          ? `${request.description.slice(0, 180)}...`
                          : request.description}
                      </p>
                      <div className='text-xs text-slate-500'>
                        <p>Local: {request.location ?? 'n/d'}</p>
                        <p>Categoria: {request.category?.name ?? request.categoryId}</p>
                      </div>
                      <p className='text-xs text-brand-700'>Ainda sem tua proposta.</p>
                      {fit ? (
                        <div className='grid gap-2 text-xs text-slate-600 sm:grid-cols-2 xl:grid-cols-4'>
                          <span
                            className={`inline-flex w-fit rounded-full border px-2.5 py-1 font-semibold ${getPriorityTone(
                              fit.priority,
                            )}`}
                          >
                            {fit.priorityLabel}
                          </span>
                          <span>{fit.categoryLabel}</span>
                          <span>{fit.geographicLabel}</span>
                          <span>{fit.availabilityLabel}</span>
                        </div>
                      ) : null}
                    </div>

                    <div className='flex shrink-0 flex-wrap items-center gap-2'>
                      <button
                        type='button'
                        className='inline-flex items-center rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700'
                        onClick={() =>
                          setExpandedRequestId((current) =>
                            current === request.id ? null : request.id,
                          )
                        }
                      >
                        {isExpanded ? 'Fechar' : 'Enviar proposta'}
                      </button>
                      {fit ? (
                        <button
                          type='button'
                          className='inline-flex items-center rounded-lg border border-brand-300 px-3 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50'
                          onClick={() => applySuggestedResponse(request.id)}
                        >
                          Usar sugestao
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {fit ? (
                    <div className='mt-4 rounded-xl border border-brand-100 bg-brand-50 p-3 text-sm text-brand-800'>
                      <p className='font-semibold'>{fit.historyLabel}</p>
                      <p className='mt-1'>{fit.suggestionReason}</p>
                      <p className='mt-1'>{fit.suggestionComment}</p>
                      {typeof fit.suggestionPrice === 'number' ? (
                        <p className='mt-1'>
                          Preco sugerido: {formatCurrencyMzn(fit.suggestionPrice)}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  {isExpanded ? renderProposalComposer(request.id) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
