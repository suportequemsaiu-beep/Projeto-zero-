# Projeto Zero — prontidão para beta e lançamento comercial

**Data da revisão:** 1º de dezembro de 2026  
**Objetivo:** separar a base técnica já validada do trabalho necessário para colocar o Planner Essencial nas mãos de usuários e, depois, anunciar vendas.

## 1. Diagnóstico executivo

**Estado atual: base de banco validada; produto ainda não implementado. Não está pronto para anúncios de venda.**

O repositório principal contém documentação de produto e revisões técnicas. Na branch padrão, não foram encontrados `package.json`, `src/app/page.tsx`, `app/page.tsx`, `index.html`, `next.config.ts`, `vite.config.ts` ou `vercel.json`. Portanto, não há neste repositório uma aplicação web/PWA executável para um cliente acessar e usar.

O banco de desenvolvimento está ativo e sua base estrutural foi validada:

- Supabase `Projeto Zero - Desenvolvimento`, ref `wgqndgogxmkfnfifmxdh`, região `sa-east-1`.
- Nove migrations aplicadas (001–009).
- 67 tabelas públicas com RLS habilitada (67/67).
- Testes funcionais transacionais de provisionamento, notas, isolamento A/B, notificações e sincronização passaram nas execuções documentadas.
- Os dados temporários dos testes foram revertidos. Duas identidades temporárias de Auth permanecem cadastradas para novas verificações.

Isso valida uma parte importante da infraestrutura, mas **não significa que telas, regras de negócio, backend da aplicação, checkout, suporte ou operação comercial estejam prontos**.

## 2. O que já está feito

| Área | Estado observado |
|---|---|
| Documento mestre e requisitos iniciais | Existe, v1.0 |
| Dicionário técnico e revisões de banco | Existem, até v0.7 |
| Banco Supabase de desenvolvimento | Ativo |
| Migrations 001–009 | Aplicadas e reconciliadas |
| RLS nas tabelas públicas | 67/67 habilitadas |
| Teste A/B de isolamento em notas e notificações | Executado com sucesso nos fluxos registrados |
| Provisionamento de perfil, preferências e categorias padrão | Executado com sucesso para duas contas de teste |
| Aplicação web/PWA no repositório | **Não encontrada** |
| Hospedagem de produção e domínio | Não confirmados |
| Checkout, webhooks e concessão de acesso | Pendentes |
| Termos, privacidade, suporte e operação | Pendentes |

## 3. O que falta antes de vender

### P0 — transformar o banco em um produto utilizável

1. **Fechar o escopo da primeira versão.** O Documento Mestre descreve o Planner Essencial com painel, calendário, tarefas, hábitos, metas, notas, quatro temas e financeiro manual. O módulo 01 continua sem especificação. Antes de implementá-lo, decidir se ele entra no primeiro lançamento ou fica formalmente fora do MVP.
2. **Desenhar os fluxos e telas.** Wireframes e estados vazios, carregamento, erro e sucesso ainda estão pendentes. Priorizar celular e validar também tablet e computador.
3. **Criar a aplicação PWA.** Definir e implementar a stack final (React/Next.js/TypeScript é a proposta do documento, ainda não uma decisão final), estrutura do repositório, navegação, design system, manifest, ícones e estratégia de atualização.
4. **Implementar autenticação na aplicação.** Cadastro, confirmação de e-mail quando exigida, login, logout, redefinição de senha, sessão e proteção das rotas.
5. **Implementar os módulos do escopo aprovado.** Painel, calendário, tarefas, hábitos/metas, notas e financeiro manual — incluindo cálculos, estados, filtros, recorrências e validações. O banco sozinho não fornece essas telas nem a lógica de aplicação.
6. **Implementar temas de ponta a ponta.** Os quatro temas estão descritos no documento, mas o catálogo/produtos ainda precisa de dados iniciais e a aplicação precisa de preferências visuais persistidas e completas.

### P1 — tornar a versão confiável

7. **Conectar a aplicação ao backend com segurança.** Criar serviços/rotas server-side para as operações que não podem ser feitas diretamente pelo cliente. Nunca colocar `service_role` ou segredos no navegador.
8. **Completar as operações financeiras.** O dicionário e as decisões pendentes registram que as operações multi-registro, consultas oficiais de saldo, relatórios, recorrências, parcelas e faturas dependem de serviços da aplicação e testes específicos.
9. **Completar sincronização e notificações.** A estrutura de fila existe, mas ainda faltam scheduler/worker, endpoints, adapters de push/e-mail, gestão de chaves e a gravação transacional do change log em cada mutação. Para acelerar o primeiro beta, push externo pode ser adiado se o escopo comercial não prometer esse recurso; a limitação precisa ficar explícita.
10. **Testar em aparelhos reais.** Dois dispositivos, sincronização, conflitos, responsividade, acessibilidade, navegação e os quatro temas. Não prometer modo offline completo; o Documento Mestre o deixa fora do MVP.
11. **Preparar produção separada do desenvolvimento.** Hospedagem e domínio, projeto Supabase de produção, variáveis seguras, deploy, backups e restauração, monitoramento e plano de incidentes. Não usar o banco de desenvolvimento como banco de clientes.

### P1 — tornar possível cobrar

12. **Definir preço e oferta.** O Documento Mestre diz expressamente para não fixar preço antes de estimar custos e validar valor percebido. Definir o que a compra única inclui, o que não inclui e a política de continuidade do serviço.
13. **Escolher o provedor de pagamento e implementar o fluxo completo.** Catálogo/SKUs, checkout, webhook validado e idempotente, liberação/revogação de entitlements, reembolso, cancelamento e falha de pagamento. Não liberar acesso só porque o usuário voltou para uma página de “pagamento aprovado”.
14. **Fazer uma compra e um reembolso de teste.** Validar o caminho completo em sandbox antes de aceitar dinheiro de clientes.

### P1 — operar de forma responsável

15. **Publicar termos e política de privacidade.** Definir controlador/operador, finalidades, bases legais, compartilhamentos, retenção, exportação, exclusão, direitos do titular e resposta a incidentes. O Documento Mestre exige revisão profissional antes do lançamento.
16. **Definir atendimento.** Canal de suporte, FAQ, prazo de resposta, reporte de erros e procedimento para indisponibilidade e encerramento do serviço.
17. **Concluir revisão independente de segurança e privacidade.** Os testes A/B são importantes, mas não substituem revisão profissional nem testes de todos os fluxos da aplicação.

## 4. O que pode ficar fora do primeiro lançamento

Para não atrasar o Planner Essencial, o Documento Mestre permite separar recursos opcionais/futuros:

- Open Finance e importação bancária: deixar para um piloto posterior, depois de escolher fornecedor, validar contrato, cobertura, consentimento e custo por usuário.
- Assistente de IA, anexos grandes, OCR, áudio/transcrição e relatórios avançados: fora do MVP.
- Funcionamento offline completo e calendário externo: não prometer na primeira versão.
- Push: pode ser adiado se não for parte da oferta inicial; a central interna e os lembretes que forem prometidos ainda precisam funcionar.

Não retirar silenciosamente recursos que forem anunciados como incluídos na compra.

## 5. O que fazer sobre anúncios

### Agora: preparar audiência, não vender um produto inexistente

É possível avançar em conteúdo orgânico e pesquisa de público, mostrando o conceito e o desenvolvimento com transparência. Uma página de interesse pode ser feita antes do app, mas deve dizer claramente que o produto está em desenvolvimento, não prometer data/recursos ainda não validados e informar como o e-mail será usado antes de coletá-lo.

**Não recomendo iniciar anúncios pagos com objetivo de venda neste momento.** Não há app funcional, checkout nem entrega confirmada. Isso pode gerar cliques e pagamentos sem uma experiência que consiga cumprir a promessa.

### Antes de anunciar vendas

- Demo real do produto, com as funções anunciadas disponíveis.
- Página de venda com oferta, preço, limites, compatibilidade e condições claras.
- Termos, política de privacidade, reembolso/cancelamento e suporte publicados.
- Checkout/webhook testados, incluindo pagamento recusado, duplicado, reembolso e liberação de acesso.
- Medição de visitas, cadastro, checkout e compra com aviso/consentimento quando aplicável.
- Teste controlado com usuários beta e correção dos bloqueadores encontrados.
- Campanha inicial com orçamento pequeno e limite de perda definido pelo responsável pela conta.

A revisão de anúncios do Meta pode avaliar também a página de destino, além da peça criativa: https://www.facebook.com/business/ads/review-policy-guidelines

## 6. Responsáveis: quem precisa fazer o quê

| Responsável | Próxima responsabilidade |
|---|---|
| Claude Code | Implementar a aplicação no repositório: fundação PWA, autenticação, navegação, telas e módulos aprovados; criar testes e abrir commits/PRs para revisão. Não alterar migrations aplicadas sem uma nova migration revisada. |
| ChatGPT | Revisar requisitos, código e PRs; conferir segurança, testes, integração com Supabase e atualizar documentação. |
| Você | Decidir o escopo do módulo 01, aprovar wireframes/experiência, nome/oferta/preço e o que será prometido ao comprador; participar dos testes de usabilidade. |
| Responsável legal, quando exigido | Participar da operação contratual/financeira, contratação de serviços, pagamentos e contas publicitárias que exijam maioridade. Não usar idade falsa nem contornar verificações de plataforma. |

Como o responsável pelo projeto é menor de 18 anos, contratos e contas de publicidade/pagamento devem respeitar as condições de cada fornecedor e envolver responsável legal quando necessário. O Código Civil brasileiro classifica pessoas de 16 a 18 anos como relativamente incapazes para certos atos (art. 4º): https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm. Google Ads exige usuários com 18 anos ou mais: https://support.google.com/adspolicy/answer/1350409?hl=pt-BR. O TikTok também restringe participação de criadores menores de 18 anos em Spark Ads: https://ads.tiktok.com/resources/help/article/about-updates-to-the-spark-ads-creator-age-requirement?lang=pt-BR. Essas regras não devem ser contornadas.

## 7. Critério de “pronto para anunciar vendas”

Só marcar como **GO** quando todos estes pontos forem verdadeiros:

- [ ] Aplicação PWA acessível por URL de produção e funcionando em celular.
- [ ] Cadastro/login/recuperação e segurança de sessão validados.
- [ ] Todos os módulos e temas prometidos funcionam de ponta a ponta.
- [ ] Dados de duas contas permanecem isolados por API e interface.
- [ ] Financeiro manual validado com casos conhecidos, sem dupla contagem.
- [ ] Sincronização e notificações anunciadas funcionam nos dispositivos suportados.
- [ ] Backup/restauração, monitoramento e suporte estão operacionais.
- [ ] Produto, preço, checkout, webhook, liberação, cancelamento e reembolso foram testados.
- [ ] Termos, privacidade, política de dados e atendimento publicados e revisados.
- [ ] Página de venda e anúncios descrevem somente o que está entregue.
- [ ] Conta de anúncio, faturamento e contratos estão sob titularidade e gestão compatíveis com as regras de idade dos fornecedores.

**Conclusão:** o banco está avançado; o produto comercial ainda está na etapa de implementação. A próxima tarefa técnica é a fundação da aplicação PWA, não configurar campanhas de venda. O primeiro objetivo deve ser uma beta real do Planner Essencial, com escopo explícito e testado; depois, checkout e operação; só então anúncios de venda.
