# Grupo de Louvor — IPI Jac

Aplicação web para apoiar a organização do grupo de louvor, com áreas para consulta de músicas, membros e escalas.

> Repositório de uma aplicação em desenvolvimento. A documentação e os arquivos de configuração ainda precisam de uma revisão de consistência antes de considerar o projeto pronto para instalação ou deploy.

## Funcionalidades presentes no código

- **Músicas:** páginas de consulta do repertório e visualização individual por identificador amigável.
- **Membros:** área de consulta e gerenciamento de integrantes.
- **Escalas:** páginas para visualizar e administrar escalas.
- **Área administrativa:** interfaces para gerenciamento de músicas, membros e escalas.
- **PWA:** manifesto, ícones, componentes de instalação, indicador de conexão e service worker.
- **Uso offline:** módulos para armazenamento local, consulta de dados offline e sincronização.
- **Integração Appwrite:** cliente configurado para autenticação e banco de dados de músicas, membros e escalas.

## Tecnologias identificadas

- Next.js com App Router
- React e TypeScript
- Tailwind CSS
- Appwrite
- Serwist para integração do service worker
- IndexedDB para armazenamento local no navegador

## Estrutura principal

| Caminho | Responsabilidade |
|---|---|
| `app/home/` | Área principal: músicas, membros e escalas |
| `app/admin/` | Telas administrativas |
| `app/musicas/[slug]/` | Página individual de música |
| `components/` | Componentes de interface e recursos PWA |
| `hooks/` | Hooks de PWA e dados offline |
| `lib/` | Integração Appwrite, armazenamento e sincronização |
| `public/` | Manifesto, ícones e arquivos públicos |
| `PWA_*.md` | Anotações e guias das implementações PWA |

## Configuração necessária

A integração Appwrite lê as seguintes variáveis de ambiente:

- `NEXT_PUBLIC_APPWRITE_ENDPOINT`
- `NEXT_PUBLIC_APPWRITE_PROJECT_ID`
- `NEXT_PUBLIC_APPWRITE_DATABASE_ID`
- `NEXT_PUBLIC_APPWRITE_MUSICS_COLLECTION_ID`
- `NEXT_PUBLIC_APPWRITE_MEMBERS_COLLECTION_ID`
- `NEXT_PUBLIC_APPWRITE_SCHEDULES_COLLECTION_ID`

Configure os valores no ambiente local ou na plataforma de hospedagem. Não publique credenciais ou arquivos `.env` com valores reais.

## Pontos de atenção identificados na auditoria

- O layout de `app/admin/` não contém verificação de sessão ou bloqueio de acesso. A presença de uma área chamada “ADMINISTRADOR” na interface não é autenticação. Não publique nem utilize dados reais até implementar controle de acesso no servidor e permissões adequadas nas coleções Appwrite.
- As funções de consulta em `lib/queries.ts` acessam as coleções diretamente pelo SDK. As permissões de leitura e escrita precisam ser configuradas no Appwrite para cada coleção.
- O módulo `lib/push-notifications.ts` usa uma subscription fictícia armazenada no localStorage e notificações locais do navegador. Não há envio push real para dispositivos nem registro de subscription em servidor.
- A página raiz atual é uma página de teste; o redirecionamento para `/home` está configurado no Next.js.

## Estado da configuração

O código contém uma aplicação Next.js, mas o `package.json` e o `package-lock.json` ainda apresentam metadados de uma função inicial do Appwrite e não descrevem as dependências da aplicação web. Portanto, os comandos de instalação e build precisam ser revisados antes de serem documentados como funcionais.

Os arquivos `PWA_SETUP_GUIDE.md`, `PWA_OFFLINE_GUIDE.md` e os relatórios de correção registram etapas anteriores do desenvolvimento; suas afirmações de conclusão não substituem uma nova execução de build e testes.

## Próximas verificações técnicas

1. Alinhar `package.json` e `package-lock.json` às dependências realmente usadas pelo projeto.
2. Executar instalação limpa, lint e build de produção.
3. Implementar autenticação e autorização no servidor para as rotas administrativas.
4. Validar permissões de leitura e escrita no Appwrite.
5. Testar instalação, atualização e funcionamento offline em dispositivos reais.
6. Implementar Web Push real, se esse recurso continuar no escopo.
7. Revisar os service workers para evitar conflito entre arquivos gerados e personalizados.

## Objetivo

Centralizar em uma única aplicação os recursos de organização do Grupo de Louvor da IPI Jac, mantendo o projeto separado dos repositórios de pequenos estudos e exercícios.
