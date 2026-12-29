# Auditoria Final: Comparação de Repositórios Tchuno

**Data da verificação:** 2026-12-29
**Âmbito inicial:** auditoria comparativa de leitura e proposta de integração.
O trabalho de integração selectiva descrito na secção 12 foi autorizado e
executado posteriormente nesta branch de trabalho.

## 1. Resumo executivo

O `main` publicado do repositório oficial e o `main` do fork têm como ancestral
comum `b0ce71f153dabdbf692de107380a7c3675836d04`. No momento da consulta, o
`main` remoto oficial não tem commits exclusivos depois desse ponto; o fork tem
14 commits exclusivos, até `e027a2ead390018b0a3e1ab124bd622ab683d98b`, com
alterações em 160 caminhos relativamente ao remoto oficial.

O fork acrescenta valor principalmente na interface responsiva, nos percursos
guiados, na internacionalização PT/EN, numa PWA básica e num novo fluxo de
candidatura/aprovação de prestadores. Mantém o fluxo request-first e não altera
o backend financeiro nem adiciona integração de pagamento real.

Há, contudo, decisões de produto e riscos que impedem recomendar a integração
integral:

- aprovação administrativa obrigatória para novos prestadores e aprovação
  automática dos perfis existentes;
- mudança da semântica de papel: prestadores aprovados mantêm permissões de
  cliente;
- recolha e retenção de dados pessoais na candidatura;
- estado de idioma mutável globalmente em `tx()`, com risco de idioma cruzado
  entre renders simultâneos e textos calculados antes da sincronização;
- deploy Render de pré-visualização com promoção de `SUPER_ADMIN` por variável
  de ambiente, fora do fluxo normal de auditoria.

**Recomendação:** manter `Mr-marindze/tchuno` como repositório principal e
integrar selectivamente por PRs pequenos, começando por componentes isolados e
UX sem alterações de domínio. Não fazer merge do `main` do fork. A aprovação
de prestadores, a migração e o deploy Render devem aguardar decisão explícita
da equipa.

## 2. Repositórios e referências analisadas

| Referência | Estado observado |
| --- | --- |
| Oficial publicado: `Mr-marindze/tchuno`, `main` | `b0ce71f153dabdbf692de107380a7c3675836d04` |
| Fork: `demidovitch2/tchuno-fork`, `main` | `e027a2ead390018b0a3e1ab124bd622ab683d98b` |
| Fork: `feat/ui-responsive-pwa` | Mesmo SHA de `main`: `e027a2ead390018b0a3e1ab124bd622ab683d98b` |
| `main` local deste clone | `dc4acd81085eed0b1e8315538338dfbf5d50ae3c`, dois commits à frente do remoto oficial |
| Worktree desta auditoria | Branch `agents/tchuno-repo-audit-and-integration-plan`, HEAD inicial `b0ce71f153dabdbf692de107380a7c3675836d04` |

Os baselines anteriores foram confirmados, mas não descrevem todos o estado
publicado actual:

- `dc4acd81085eed0b1e8315538338dfbf5d50ae3c` continua disponível como `main`
  local, mas **não** é o HEAD de `origin/main`.
- `e027a2e` continua a ser o HEAD actual do fork.
- O HEAD publicado do oficial é `b0ce71f`, não `dc4acd8`.

As branches remotas consultadas foram:

- Oficial: `main` (`b0ce71f`), `chore/team-collaboration-foundation`
  (`3f25b6d`) e `codex/set-up-monorepo-structure-and-install-dependencies`
  (`cb17dc3`).
- Fork: `main` e `feat/ui-responsive-pwa`, ambas em `e027a2e`.

## 3. Relação entre históricos

```text
                         14 commits exclusivos
                        /                    \
b0ce71f (ancestral comum)                      e027a2e (fork/main)
                        \
                         3d90dbe -> dc4acd8 (main local: 2 commits exclusivos)
```

| Comparação | Exclusivos à esquerda | Exclusivos à direita |
| --- | ---: | ---: |
| `origin/main...refs/audit/fork/main` | 0 oficial | 14 fork |
| `origin/main...main` local | 0 remoto | 2 local |
| `main` local...fork | 2 local | 14 fork |

O primeiro commit exclusivo do `main` local é
`3d90dbe5c0af4c646f43e19632b0db8cae43f0c3`; o segundo é o merge
`dc4acd81085eed0b1e8315538338dfbf5d50ae3c`. O commit `3d90dbe` contém
alterações Web e documentação ainda não publicadas, incluindo alterações a
`apps/web/src/app/page.tsx`, `apps/web/src/app/app/pedidos/page.tsx`,
`apps/web/scripts/marketplace-smoke-e2e.mjs` e
`apps/web/src/lib/service-request-draft.ts`, além de relatórios de auditoria.
Parte dessas páginas e do smoke test também foi alterada no fork. Estes
ficheiros devem ser reconciliados antes de qualquer integração.

Em timestamps UTC, o commit de código local `3d90dbe` é posterior ao último
commit do fork (`e027a2e`), embora o fork tenha 14 commits exclusivos e o remoto
oficial publicado esteja parado no ancestral comum. Portanto, a resposta a
“qual contém o histórico mais recente?” depende da referência:

1. **Entre os HEADs publicados:** o fork contém o trabalho mais recente.
2. **Incluindo o `main` local não publicado:** o oficial tem commits locais
   posteriores e trabalho Web/documental não presente no fork.
3. **A quantidade de commits não determina qualidade nem compatibilidade.**

A comparação do fork com `origin/main` apresenta 160 caminhos diferentes:
76 adicionados, 81 modificados e 3 removidos. O fork não apagou o fluxo
request-first nem os módulos financeiros; grande parte da contagem é
reformulação de UI e de páginas existentes.

## 4. Commits exclusivos do fork

| SHA curto | Alteração observada |
| --- | --- |
| `a98cce1` | Design system, shells responsivos, páginas públicas e PWA |
| `bcc8ca6` | Formatters/componentes partilhados e divisão de helpers |
| `41de840` | Polimento de português europeu pré-AO1990 |
| `0f53336` | Alternância PT/EN com `next-intl` |
| `fde5c2b` | Blueprint Render para pré-visualização |
| `8acf206` | Corrige limite de utilizadores pedido pela UI admin |
| `3b3ddd5` | API de candidatura e aprovação de prestadores |
| `095b111` | UI de candidatura, fila admin e identidade visual |
| `3117796` | ADR 0006 e actualizações de domínio/segurança/status |
| `1e27d34` | Reformulação visual das áreas internas e tratamento defensivo de listas/datas |
| `0bfc46e` | Inglês nas áreas internas e endurecimento de contratos de listas |
| `39b395b` | Ajustes de arranque Render, loopback da API e limites de memória |
| `5ccd419` | Fluxos guiados e interactivos para cliente, prestador e admin |
| `e027a2e` | Toasts nas acções do pedido e actualização do teste de integração real |

## 5. Comparação funcional

| Área | Classificação | Evidência e diferença |
| --- | --- | --- |
| Autenticação e contas | **EXISTENTE NAS DUAS VERSÕES**; **ALTERADA NO FORK** | JWT, refresh sessions, cookies e gestão de sessões já existem no principal. O fork reformula formulários e acrescenta `providerStatus` à resposta de `/auth/me`; não substitui o mecanismo de autenticação. |
| Roles e permissões (RBAC) | **ALTERADA NO FORK** | No principal, provider é inferido pela existência de `WorkerProfile`. No fork, só perfil `APPROVED` recebe poderes de provider; providers aprovados também herdam permissões de cliente. Admin subroles não foram removidas. |
| Registo/aprovação de prestadores | **NOVA NO FORK** | API, histórico de eventos, decisão admin, pedido de alterações, rejeição, suspensão/reintegração, notificações e UI de candidatura/fila. É aprovação manual, não KYC automatizado: não há upload nem verificação documental. |
| Painel administrativo | **EXISTENTE NAS DUAS VERSÕES**; **ALTERADA NO FORK** | O principal já tem áreas de admin, pagamentos, suporte, auditoria e utilizadores. A fila de prestadores é nova; páginas existentes foram em grande parte redesenhadas. |
| Marketplace | **EXISTENTE NAS DUAS VERSÕES**; **ALTERADA NO FORK** | Mantém `ServiceRequest -> Proposal -> Selection -> Job`. O fork melhora wizard, detalhe do pedido, inbox, passos e feedback. Não há substituição do backend request-first. |
| Anúncios e catálogo de serviços | **INCOMPLETA NAS DUAS VERSÕES** | Ambos usam perfis de prestador e categorias controladas. Não foi encontrado modelo/API dedicado de anúncios ou `ServiceListing`; a candidatura não equivale a gestão de anúncios. |
| Pagamentos e transacções | **EXISTENTE NAS DUAS VERSÕES** | Não há alterações nos serviços API de pagamentos nem novo gateway. Ledger, intents, refunds/payouts e estado financeiro continuam sob as regras existentes; os adaptadores continuam simulados. UI foi reformulada. |
| Notificações | **EXISTENTE NAS DUAS VERSÕES**; **ALTERADA NO FORK** | Notificações in-app já existiam. O fork acrescenta um tipo para actualizações de candidatura; não foi identificada implementação de push notifications. |
| Segurança/abuso | **EXISTENTE NAS DUAS VERSÕES**; **ALTERADA NO FORK** | Guardas, ownership, auditoria, reauth e trust/safety existentes continuam. O gate de aprovação é novo; não foi encontrada nova engine anti-abuso. |
| Interface responsiva | **ALTERADA NO FORK** | Shells móveis/desktop, navegação inferior, componentes e estilos foram ampliados. O CI passou os testes configurados, mas não foi executada nesta auditoria uma matriz manual de dispositivos. |
| Internacionalização PT/EN | **NOVA NO FORK**, com correcção necessária | `next-intl`, cookie `NEXT_LOCALE`, mensagens PT/EN e helper de frases. Há estado global mutável em `tx()` e uma tabela de rótulos calculada no carregamento do módulo; ver riscos abaixo. |
| PWA | **NOVA NO FORK**, parcial | Manifest, ícones, instalação e página offline; service worker não guarda dados de API nem páginas privadas. Não implementa push/background sync e não foi validada em dispositivos reais nesta auditoria. |
| Fluxos e experiência | **ALTERADA NO FORK** | Wizard multi-etapas, journey stepper, confirmações/toasts e novas páginas de onboarding. O `main` local não publicado também altera o início e a criação de pedidos; existe sobreposição a resolver. |

## 6. Comparação técnica

### Arquitectura, API e dependências

- A base mantém Next.js Web -> REST -> NestJS API -> Prisma -> PostgreSQL.
- O fork acrescenta `ProviderApplicationsModule`, os endpoints autenticados
  `/provider-applications/me` e endpoints admin em
  `/admin/provider-applications`; o cliente não escolhe o `userId`.
- A autorização administrativa usa JWT, `AccessPolicyGuard`, permissões
  `admin.providers.manage` e `AdminActionAuditInterceptor`.
- O fork modifica `AuthorizationService` e o payload de `/auth/me`; esta é uma
  alteração de contrato aditiva, mas a semântica de `provider` muda.
- Dependências Web e `yarn.lock` mudam para i18n, ícones e primitives de UI.
  O pipeline de CI (`.github/workflows`) não foi alterado.
- É acrescentado um proxy same-origin Next `/api/*` e uma imagem Render que
  executa Web e API num serviço. A documentação do fork chama-lhe
  pré-visualização; não é a topologia normal suportada no principal.

### Base de dados e compatibilidade

A migration
`packages/database/prisma/migrations/20261219100000_provider_applications/migration.sql`
é aditiva e:

- cria os enums `ProviderVerificationStatus`, `ProviderIdDocumentType` e
  `ProviderApplicationEventType`;
- adiciona `WorkerProfile.verificationStatus` e
  `verificationUpdatedAt`, mais índice;
- cria `ProviderApplication` (única por utilizador) e
  `ProviderApplicationEvent`;
- acrescenta `PROVIDER_APPLICATION_UPDATE` ao enum de notificações;
- actualiza os perfis existentes para `APPROVED`.

Não foram observadas remoções de colunas, alteração do ledger, nem alteração de
modelos financeiros. A migration não foi executada nesta auditoria.

Apesar do DDL ser aditivo, a actualização de todos os perfis existentes para
`APPROVED` é uma regra de confiança com impacto em dados existentes, não uma
decisão puramente técnica. Perfis novos passam a `PENDING`. Se o gate for
activado, o deploy da migration e da API deve ser coordenado; reverter apenas
para a autorização antiga, que confere poderes a qualquer perfil existente,
pode contornar o gate para novos prestadores.

`ProviderApplication` contém nome legal, telefone, localização, tipo e últimos
quatro caracteres do documento, referência opcional e aceite de termos. O
documento completo não é armazenado. A relação de eventos usa cascade com a
candidatura; a retenção do histórico quando uma conta é eliminada deve ser
decidida/documentada antes de produção.

### Segurança

**Controlos observados no fork:**

- a listagem pública e o perfil público filtram `verificationStatus=APPROVED`;
- operações de pedido também exigem perfil aprovado;
- o E2E verifica utilizador não autenticado, candidato sem poderes de provider,
  perfil não público, proibição de acesso admin, pedido de alterações,
  resubmissão, aprovação, decisão duplicada e reauth para suspensão;
- a decisão admin usa actualização condicional de estado dentro de transacção,
  com tratamento de conflito concorrente;
- `internalNote` não é devolvida à candidatura.

**Riscos/revisões necessárias:**

1. `apps/web/src/i18n/tx.ts` mantém `currentLocale` num `let` ao nível do módulo;
   `PhraseLocaleSync` chama `setPhraseLocale()` durante render. Em SSR, estado
   global partilhado pode cruzar pedidos simultâneos de idiomas. Não foi feito
   teste concorrente para confirmar a ocorrência, mas a implementação não é
   request-scoped.
2. Em `apps/web/src/app/admin/audit/page.tsx`, `statusLabel` chama `tx()` no
   topo do módulo antes de o componente sincronizar o idioma. Esses três rótulos
   são calculados uma vez e podem permanecer em português na UI inglesa.
3. O fluxo Render opcional promove uma conta existente para
   `ADMIN/SUPER_ADMIN` através de `BOOTSTRAP_ADMIN_EMAIL` e escrita directa por
   Prisma. O script não cria conta/senha, mas a promoção não passa pelo fluxo de
   auditoria de acções admin do produto. Se usado num ambiente de pré-visualização,
   limitar a utilização a uma promoção controlada e remover a variável depois.
   Não usar como mecanismo normal de produção.
4. Dados de candidatura são pessoais e aparecem na área de revisão admin.
   Confirmar necessidade, permissões exactas (incluindo acesso de
   `support_admin`), retenção, eliminação, aviso/consentimento e procedimento
   operacional de revisão.
5. O backfill `APPROVED` não comprova identidade; linguagem de UI/ops não deve
   chamar esses perfis de KYC/verificados.

### Qualidade e validação

O fork não alterou workflows de CI. A execução GitHub mais recente consultada
para o fork, no SHA `e027a2e`, terminou com sucesso nos jobs `coverage`,
`docker-build`, `e2e`, `lint-and-test`, `smoke-web` e `integration-web-api`.
Uma execução anterior no SHA `5ccd419` falhou apenas em
`integration-web-api`; não foi inferida a causa a partir do estado do job.

Os testes de onboarding estão no E2E API e cobrem o percurso principal e
vários casos negativos. Para integração ainda se recomenda acrescentar teste
real de duas decisões simultâneas, falha de notificação após commit e cobertura
específica de idioma/SSR. O teste de UI smoke não é prova de funcionamento da
PWA em dispositivos reais.

## 7. Melhorias e recomendação

| Melhoria | Origem | Valor | Risco | Dependências | Recomendação |
| --- | --- | --- | --- | --- | --- |
| Componentes reutilizáveis, formatters e navegação responsiva | Fork `a98cce1`, `bcc8ca6`, `1e27d34` | Médio/alto | Médio: muitas páginas e CSS mudam; dependências novas | Compatibilidade Tailwind/UI e revisão das alterações locais de `main` | **INTEGRAR APÓS CORRECÇÃO**: portar primitives/utilitários isolados; não substituir todas as páginas num único PR |
| Wizard de pedidos, journey stepper e feedback/toasts | Fork `5ccd419`, `e027a2e` | Alto para UX | Médio/alto: páginas de pedido e smoke test também mudaram no `main` local | Reconciliar `service-request-draft.ts` com `new-request-wizard.tsx`/`request-journey.ts` | **INTEGRAR APÓS CORRECÇÃO**: prototipar em branch e preservar o contrato request-first |
| PT/EN | Fork `41de840`, `0f53336`, `0bfc46e` | Alto se EN for prioridade | Alto até remover estado global e cobrir strings | `next-intl`, mensagens e substituição/isolamento de `tx()` | **INTEGRAR APÓS CORRECÇÃO**: usar locale request-scoped e testar SSR concorrente e fallback |
| PWA instalável/offline | Fork `a98cce1` | Médio | Baixo/médio: cache offline e service worker; sem push | Ícones, manifest, serviço worker e validação browser/dispositivo | **INTEGRAR APÓS CORRECÇÃO**: manter páginas privadas/API fora de cache e testar instalação/actualização |
| Candidatura e aprovação de prestadores | Fork `3b3ddd5`, `095b111`, ADR `3117796` | Alto, se houver operação de revisão | Alto: política de confiança, RBAC, PII e impacto nas contas existentes | Decisão humana, migration, processo operacional, privacidade e suporte | **REVER COM A EQUIPA** |
| Migration e alteração de role/status | Fork `3b3ddd5` | Médio/alto | Alto: backfill e rollback de autorização | Aprovação do modelo e validação em cópia isolada de dados | **REVER COM A EQUIPA**; integrar só depois da decisão e ensaio |
| Preview Render num serviço combinado | Fork `fde5c2b`, `39b395b` | Médio para demo | Alto fora de preview; promoção de superadmin e migrations no arranque | Decisão de hosting, segredos, backup, carga e bootstrap admin | **REVER COM A EQUIPA**; não adoptar como produção |
| Ajuste do limite de utilizadores admin | Fork `8acf206` | Baixo, corrige contrato UI/API | Baixo | Limite máximo real da API e paginação | **INTEGRAR** após confirmar a paginação no contrato actual |
| Alterações em pagamentos e ledger | Não existe alteração backend no fork | Nenhum valor novo identificado | N/A | Nenhuma | **NÃO INTEGRAR** como “melhoria de pagamentos”; manter o modo simulado aprovado |
| `.yarn/install-state.gz` | Fork e `main` local | Nenhum valor de produto | Risco de estado local gerado | Instalação Yarn | **NÃO INTEGRAR** |

O ADR 0006 do fork está marcado como aceite pelo owner do fork; isso **não**
equivale a decisão aceite pelo principal. A equipa principal mantém as decisões
documentadas em ADRs 0001–0005 e a regra actual de provider derivado de
`WorkerProfile`. Não copiar ADR 0006 para as decisões aceites sem aprovação.

## 8. Plano de integração por etapas

### Etapa 0 — Fixar a base e reconciliar trabalho local

- **Funcionalidade:** escolher a base oficial publicada e reconciliar o commit
  local `3d90dbe` com o fork antes de criar PRs.
- **Ficheiros:** `apps/web/src/app/page.tsx`,
  `apps/web/src/app/app/pedidos/page.tsx`,
  `apps/web/src/lib/service-request-draft.ts`,
  `apps/web/scripts/marketplace-smoke-e2e.mjs`,
  `docs/current-status.md` e os relatórios de auditoria locais.
- **Commits de origem:** principal local `3d90dbe5c0af4c646f43e19632b0db8cae43f0c3`;
  fork `5ccd419a0ea40b8c4e4f143ca4d9515215ddd6ac` e
  `e027a2ead390018b0a3e1ab124bd622ab683d98b`.
- **Dependências:** decisão da equipa sobre publicar/manter o trabalho local;
  nenhum dos dois heads deve ser assumido como já publicado no remoto oficial.
- **Riscos:** perder comportamento ou sobrescrever implementação concorrente nas
  mesmas páginas.
- **Testes/aceitação:** inventário de diferenças por página; smoke e integração
  Web/API passam no branch consolidado; nenhuma URL/API existente deixa de
  funcionar.
- **Rollback:** não fazer merge automático; manter branches separados até o
  PR de reconciliação ser aceite.

### Etapa 1 — Componentes e melhorias visuais isoladas

- **Funcionalidade:** portar formatters, `StatCard`, primitives e melhorias
  responsivas pequenas, sem substituir de uma vez todas as áreas admin/client/
  provider.
- **Ficheiros:** `apps/web/src/components/ui/`,
  `apps/web/src/components/dashboard/`,
  `apps/web/src/lib/format.ts`, `apps/web/src/app/globals.css`,
  `apps/web/package.json` e `yarn.lock`, apenas conforme necessário.
- **Commits de origem:** `a98cce15492e81ea5dba475d2b78d468f28429bf`,
  `bcc8ca6b39d722b1b3cfe12d19d87d923dec18ac`,
  `1e27d34b3b2aa9671b0000395f20b128ba633d71`.
- **Dependências:** Etapa 0; rever dependências e Tailwind/UI no principal.
- **Riscos:** regressões visuais/acessibilidade e conflito com alterações locais.
- **Testes/aceitação:** lint, testes existentes, build Web e smoke; verificar
  navegação móvel/desktop e estados vazios/erro.
- **Rollback:** reverter o PR isolado, sem alterações de API/schema.

### Etapa 2 — Fluxos guiados do marketplace

- **Funcionalidade:** adoptar wizard/stepper e mensagens de resultado, mantendo
  a API real e o fluxo `ServiceRequest -> Proposal -> Selection -> Job`.
- **Ficheiros:** `apps/web/src/components/requests/`,
  `apps/web/src/components/flow/`,
  `apps/web/src/app/app/pedidos/`,
  `apps/web/src/app/pro/pedidos/` e scripts de integração/smoke.
- **Commits de origem:** `5ccd419a0ea40b8c4e4f143ca4d9515215ddd6ac`,
  `e027a2ead390018b0a3e1ab124bd622ab683d98b`.
- **Dependências:** Etapas 0–1 e compatibilidade com o helper de pedido que a
  equipa decidir manter.
- **Riscos:** UX pode divergir do API ou remover campos/estados existentes;
  pedidos, propostas e pagamentos são fluxo central.
- **Testes/aceitação:** `yarn test:integration:web-api`,
  `yarn test:smoke:web`, E2E API; confirmar criação, proposta, escolha,
  pagamento simulado e contacto desbloqueado sem reactivar `POST /jobs`.
- **Rollback:** reverter só a UI; manter backend e dados sem alterações.

### Etapa 3 — PT/EN e PWA

- **Funcionalidade:** adicionar inglês e instalação/offline apenas após corrigir
  o estado global de `tx()` e a inicialização de labels.
- **Ficheiros:** `apps/web/src/i18n/`,
  `apps/web/messages/`, `apps/web/src/components/i18n/`,
  `apps/web/src/components/pwa/`, `apps/web/public/sw.js`,
  `apps/web/src/app/manifest.ts` e layout Web.
- **Commits de origem:** `41de840bcb701ca80a5305716ea09c45f5dc8a7f`,
  `0f53336ea20a8b5831253cf9f04764b3eaa97524`,
  `0bfc46eea4c6a4ba6a82604458c63117b3b35e98`,
  `a98cce15492e81ea5dba475d2b78d468f28429bf`.
- **Dependências:** Etapas 0–1; idioma por pedido/SSR, não por singleton mutável.
- **Riscos:** fuga de idioma entre pedidos, cobertura incompleta, cache indevido
  ou service worker desactualizado.
- **Testes/aceitação:** executar smoke PT e EN; testar requests SSR concorrentes
  em idiomas diferentes; confirmar que `/app`, `/pro`, `/admin`, auth e `/api`
  não são servidos do cache offline; testar actualização/remoção do service
  worker.
- **Rollback:** desligar registo do service worker e a alternância EN por PR;
  versionar/limpar caches instaladas sem guardar dados privados.

### Etapa 4 — Aprovação e candidatura de prestadores

- **Funcionalidade:** só avançar depois de decisão explícita sobre gate,
  permissões, tratamento de dados, cooldown, suspensão e grandfathering.
- **Ficheiros:** `apps/api/src/provider-applications/`,
  `apps/api/src/auth/authorization.service.ts`,
  `apps/api/src/worker-profile/`,
  `apps/api/src/service-requests/`,
  `apps/web/src/app/app/prestador/`,
  `apps/web/src/app/admin/prestadores/`,
  `packages/database/prisma/schema.prisma`,
  `packages/database/prisma/migrations/20261219100000_provider_applications/migration.sql`
  e documentação/ADR aprovada.
- **Commits de origem:** `3b3ddd57d9cdbec9502c58c54ae305bf44139e84`,
  `095b11187225d5c01d85ceadf5ac596342b7c50c`,
  `3117796c99d0de9af785ceb47786e6c383dc44cb`.
- **Dependências:** decisão de produto; análise de impacto nos dados existentes;
  política de retenção e definição de quem pode rever PII.
- **Riscos:** mudança de autorização e de regra de negócio; migration é
  forward-only na prática; rollback para código antigo pode desbloquear perfis
  pendentes.
- **Testes/aceitação:** Prisma validate/generate; migration em base descartável
  com cópia representativa; E2E autenticado/401/403/ownership/estados inválidos/
  duplicados/conflito concorrente; validar filtros públicos, perfil legado,
  notificações e acesso de cada subrole.
- **Rollback:** não apagar tabelas/enum/colunas nem executar migration destrutiva.
  Em caso de falha, manter schema, reverter UI se necessário e corrigir/rolar
  para a frente a autorização. Não voltar à regra “qualquer WorkerProfile é
  provider” enquanto existirem candidaturas pendentes.

### Etapa 5 — Preview Render opcional

- **Funcionalidade:** considerar apenas ambiente isolado de preview, nunca
  substituição imediata da topologia oficial.
- **Ficheiros:** `render.yaml`, `deploy/render/Dockerfile`,
  `deploy/render/start.sh`, `deploy/render/bootstrap-admin.mjs`,
  `apps/web/src/app/api/[...path]/route.ts` e `docs/DEPLOY_RENDER.md`.
- **Commits de origem:** `fde5c2b585313fbe3535bf63df8939fb1e64ac39`,
  `39b395bc339c8f6e469c0f9582116d97308a8336`.
- **Dependências:** decisão de hosting, configuração de segredos, backup/
  restore, limites de recursos e processo admin de uma só utilização.
- **Riscos:** API e Web partilham recursos; migrations correm no arranque;
  bootstrap promove directamente para `SUPER_ADMIN`. O job CI `docker-build`
  não prova por si só o deploy deste Dockerfile Render.
- **Testes/aceitação:** build explícito da imagem Render, ambiente isolado,
  health/readiness, fluxo HTTP/cookies same-origin, restart, migration já
  aplicada, backup/restore e remoção verificada de `BOOTSTRAP_ADMIN_EMAIL`.
- **Rollback:** desligar o serviço preview e regressar à topologia suportada;
  não apagar base de dados. Manter migrations aplicadas e documentar compatibilidade.

## 9. Testes e evidências

Esta tabela regista as verificações da auditoria comparativa original, antes da
decisão de avançar com a primeira integração UX selectiva.

| Verificação | Resultado |
| --- | --- |
| `git fetch --all --prune` e fetch isolado do fork | Executado; refs actualizadas sem checkout/merge/rebase |
| `git merge-base`, `git rev-list --left-right --count`, `git log`, `git diff` | Executados; ancestral e divergência documentados acima |
| `git diff --check origin/main...refs/audit/fork/main` | **PASS** |
| GitHub Actions fork `e027a2e`, run `52542370704`, 2026-12-29 | **PASS**: coverage, docker-build, e2e, lint-and-test, smoke-web, integration-web-api |
| GitHub Actions fork `5ccd419`, run `52534031646`, 2026-12-29 | **FAIL** em `integration-web-api`; os outros jobs listados terminaram com sucesso |
| GitHub Actions oficial `b0ce71f`, run `33164832904`, 2026-08-28 | **PASS** no último run consultado para `main` |
| `yarn lint`, testes, builds e Prisma validate executados localmente nesta auditoria | **NOT RUN**; análise não fez checkout do fork nem alterou dependências |
| Migration aplicada ou base de dados alterada | **NOT RUN**, conforme instrução |
| Validação manual em browser/dispositivos e teste de concorrência SSR | **NOT RUN** |

Os resultados de GitHub são evidência dos runs indicados, não uma execução local
feita nesta auditoria. A conclusão positiva de CI do fork não cobre os riscos de
idioma concorrente, dispositivo PWA real, política de retenção ou exploração do
bootstrap Render.

## 10. Decisões necessárias

**DECISION REQUIRED** antes da Etapa 4:

1. A aprovação manual de novos prestadores deve ser requisito de produto?
2. Perfis existentes devem ser automaticamente aprovados ou passar por revisão?
3. Um prestador aprovado deve também ter todas as permissões de cliente?
4. Que subroles podem ver nome legal, telefone, localização e dados de documento?
5. Qual é a política de retenção/eliminação de candidatura e eventos?
6. Que procedimento operacional comprova a revisão, dado que não há upload nem
   validação documental?
7. O Render é aceitável apenas como preview? Como deve ser tratado o bootstrap
   de superadmin?

## 11. Conclusão e recomendação final

O fork não é uma substituição do principal nem uma simples actualização em linha:
é um conjunto de 14 commits com uma grande reformulação Web e uma alteração
substancial ao onboarding/autorização de prestadores. Há valor real em partes da
UI, nos percursos guiados e na PWA básica; as áreas de pagamentos e o fluxo
request-first permanecem essencialmente os do principal.

Integrar primeiro alterações Web isoladas e verificáveis, reconciliando-as com
o `main` local não publicado. Corrigir e testar o helper de idioma antes de
activar PT/EN. Tratar aprovação de prestadores, alteração RBAC e migration como
uma decisão de produto com rollout e rollback próprios. Manter Render como
opção de preview, não como arquitectura de produção.

**Estado da auditoria:** relatório comparativo concluído. A auditoria original
não executou melhorias nem alterou `main`. Após aprovação humana, a primeira
integração UX selectiva foi implementada nesta branch; o estado e a validação
actualizados estão descritos na secção seguinte.

## 12. Estado da integração selectiva autorizada

A equipa aprovou integração selectiva por PRs pequenos, sem merge integral do
fork. Para a primeira etapa, aprovou-se apenas o UX do wizard de pedidos, sem a
reformulação responsiva geral das restantes áreas. O pedido iniciado na página
pública preserva categoria, título, descrição e zona aproximada durante o login;
depois da autenticação, os dados pré-preenchem o wizard e o utilizador revê-os e
confirma antes do envio. O fluxo continua a usar o endpoint existente
`POST /service-requests`.

Posteriormente, a equipa também aprovou adoptar a paleta visual do fork em toda
a Web, sem copiar a reformulação de layout: verde-floresta (`#13704b`),
neutros quentes (`#faf9f6`, `#f6f5f1`) e maize (`#f2b705`). As cores funcionais
de erro e aviso continuam semanticamente distintas.

**Estado:** implementado nesta branch de trabalho, baseado em
`b0ce71f153dabdbf692de107380a7c3675836d04`; não foi feito commit, push ou merge.

**Ficheiros envolvidos:**

- `apps/web/src/lib/service-request-draft.ts`: rascunho em `sessionStorage`,
  validade de 30 minutos, validação e consumo único.
- `apps/web/src/components/requests/new-request-wizard.tsx`: etapas de
  categoria, descrição, zona e confirmação.
- `apps/web/src/app/page.tsx` e `apps/web/src/app/page.module.css`: início
  público do pedido e continuação para login com os campos preservados.
- `apps/web/src/app/app/pedidos/page.tsx`: recuperação do rascunho após login
  e pré-preenchimento.
- `apps/web/src/app/globals.css`, `apps/web/src/app/page.module.css` e classes
  de cor nas páginas/componentes Web: tokens da paleta de marca e aplicação das
  cores verde, neutros quentes e maize, sem alterações de layout.
- `apps/web/src/components/marketplace/use-marketplace-discovery.ts`: lista de
  categorias sem o limite anterior de dez.
- `apps/web/scripts/marketplace-smoke-e2e.mjs` e
  `apps/web/scripts/marketplace-real-integration.mjs`: cobertura do rascunho e
  do wizard no fluxo real.

**Impacto e limites:** não houve alteração de API, backend, schema, migration,
roles, permissões ou pagamentos. O rascunho permanece no armazenamento de sessão
do browser, expira em 30 minutos e é consumido uma vez após autenticação. A zona
continua aproximada; o fluxo não cria pedido antes do login.

**Validação executada após a implementação:**

| Verificação | Resultado |
| --- | --- |
| `corepack yarn workspace @tchuno/web lint` | **PASS** |
| `corepack yarn workspace @tchuno/web build` | **PASS** |
| `corepack yarn test:smoke:web` | **PASS** em desktop e mobile |
| `corepack yarn test:integration:web-api` | **PASS**: criação do pedido pelo wizard, proposta, selecção, pagamento simulado e desbloqueio de contacto |
| `git diff --check` | **PASS** |
| Migration em schema existente | **NOT RUN** |
| Migrations para o teste Web/API | Executadas num schema temporário isolado; limpeza confirmada, nenhum schema `integration_*` permaneceu |

Os testes não cobrem uma matriz manual de acessibilidade/dispositivos nem
reformulação responsiva global. A paleta global muda a apresentação, não o
comportamento dos fluxos. A integração deve seguir para revisão humana como PR
pequeno e separado; a equipa pode avaliar as restantes melhorias de UX noutras
etapas, sem alargar este primeiro escopo.

## Referências de código

Fontes do principal no ancestral comum `b0ce71f`:

- [Estado actual](https://github.com/Mr-marindze/tchuno/blob/b0ce71f153dabdbf692de107380a7c3675836d04/docs/current-status.md),
  [arquitectura](https://github.com/Mr-marindze/tchuno/blob/b0ce71f153dabdbf692de107380a7c3675836d04/docs/architecture.md),
  [domínio](https://github.com/Mr-marindze/tchuno/blob/b0ce71f153dabdbf692de107380a7c3675836d04/docs/domain-model.md) e
  [segurança](https://github.com/Mr-marindze/tchuno/blob/b0ce71f153dabdbf692de107380a7c3675836d04/docs/security-model.md).
- Decisões existentes:
  [fluxo request-first](https://github.com/Mr-marindze/tchuno/blob/b0ce71f153dabdbf692de107380a7c3675836d04/docs/decisions/0001-marketplace-request-first-flow.md),
  [categorias](https://github.com/Mr-marindze/tchuno/blob/b0ce71f153dabdbf692de107380a7c3675836d04/docs/decisions/0002-controlled-categories-flexible-requests.md),
  [reviews](https://github.com/Mr-marindze/tchuno/blob/b0ce71f153dabdbf692de107380a7c3675836d04/docs/decisions/0003-reviews-require-completed-jobs.md),
  [pagamentos](https://github.com/Mr-marindze/tchuno/blob/b0ce71f153dabdbf692de107380a7c3675836d04/docs/decisions/0004-payments-domain-live-gateways-deferred.md) e
  [localização](https://github.com/Mr-marindze/tchuno/blob/b0ce71f153dabdbf692de107380a7c3675836d04/docs/decisions/0005-approximate-location-before-precise-public-location.md).

Fontes do fork em `e027a2ead390018b0a3e1ab124bd622ab683d98b`:

- [Autorização](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/apps/api/src/auth/authorization.service.ts),
  [módulo de candidaturas](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/apps/api/src/provider-applications/provider-applications.service.ts),
  [controller admin](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/apps/api/src/provider-applications/admin-provider-applications.controller.ts) e
  [testes E2E API](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/apps/api/test/app.e2e-spec.ts#L3211).
- [Schema Prisma](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/packages/database/prisma/schema.prisma),
  [migration](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/packages/database/prisma/migrations/20261219100000_provider_applications/migration.sql) e
  [ADR 0006 do fork](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/docs/decisions/0006-provider-onboarding-requires-admin-approval.md).
- [Helper `tx()`](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/apps/web/src/i18n/tx.ts),
  [sincronização de idioma](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/apps/web/src/components/i18n/phrase-locale-sync.tsx),
  [rótulos de auditoria](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/apps/web/src/app/admin/audit/page.tsx#L13),
  [service worker](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/apps/web/public/sw.js) e
  [manifest PWA](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/apps/web/src/app/manifest.ts).
- [Blueprint Render](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/render.yaml),
  [arranque Render](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/deploy/render/start.sh) e
  [bootstrap admin](https://github.com/demidovitch2/tchuno-fork/blob/e027a2ead390018b0a3e1ab124bd622ab683d98b/deploy/render/bootstrap-admin.mjs).

O commit local `3d90dbe5c0af4c646f43e19632b0db8cae43f0c3` não é publicado no
GitHub consultado; por isso, os ficheiros locais mencionados nas secções 2–3
são identificados por caminho e hash, sem permalink remoto.
