# Decisões que dependem de você (2 de dezembro de 2026)

Esta lista traz **só** o que eu não posso decidir nem fazer sozinho. Tudo o
que era técnico e independente já foi feito. Os itens estão em ordem de
prioridade para a beta privada. Cada um tem uma recomendação, mas a decisão é
sua.

Detalhes técnicos: `docs/PENDENCIAS.md`, `docs/REAL_SCHEMA_COMPARISON.md`.

## Antes de tudo: duas ações suas (não são decisões)

| # | Ação | Onde | Por quê |
| --- | --- | --- | --- |
| A1 | Disponibilizar a chave **publicável** (`sb_publishable_…`) do projeto `wgqndgogxmkfnfifmxdh` | Painel do ambiente "Projeto-zero-" → Edit → Environment variables → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (vale a partir da próxima sessão), **ou** no `.env.local` da sua máquina | Sem ela o app não fala com o banco real. Hoje `npm run check:real-env` mostra 1 pendência: exatamente essa chave |
| A2 | Executar `docs/ROTEIRO_TESTE_BANCO_REAL.md` com **duas contas descartáveis** (não a sua pessoal) e me mandar a tabela de resultados | Sua máquina, ou esta sessão depois do A1 | **A beta não está pronta enquanto este teste não passar.** O banco real tem 40 validações internas que a réplica não reproduz |

## Bloqueiam a beta privada

### D1. Onde hospedar o app
- **O que decidir:** o provedor e a conta onde o app vai rodar para você
  abrir no tablet.
- **Opções:** Vercel (plano Hobby, gratuito, feito para Next.js; os termos
  restringem o Hobby a uso não comercial); Netlify ou Cloudflare (gratuitos,
  com adaptação para Next.js); servidor próprio com `npm start`.
- **Recomendação:** Vercel Hobby durante a beta privada, sem plano pago.
  Quando houver cobrança, reavaliar.
- **Depois da decisão:** configurar as 3 variáveis públicas no provedor e as
  Redirect URLs do Auth (`docs/SETUP.md` §6). Nenhuma chave secreta é
  necessária.

### D2. Como as contas da beta são criadas
- **O que decidir:** cadastro aberto ou só por convite.
- **Opções:**
  1. Desligar o cadastro público no Supabase e criar as contas no painel
     (Authentication → Users → Add user, com Auto Confirm).
  2. Deixar `/cadastro` aberto.
- **Recomendação:** opção 1 na beta privada. Evita cadastros de estranhos
  e não depende de e-mail (veja D3). O app já funciona assim sem mudança.

### D3. E-mails de autenticação (confirmação e recuperação de senha)
- **O que decidir:** se a beta vai depender de e-mail.
- **Contexto:** o envio padrão do Supabase é limitado e serve para testes.
  Para e-mails confiáveis é preciso um SMTP próprio, que pode ter custo.
- **Recomendação:** com D2 = convite, criar as contas já confirmadas e adiar
  o SMTP. A recuperação de senha passa a ser feita por você no painel
  (Send password recovery / redefinir).

## Podem esperar o início da beta, mas precisam de resposta

### D4. Exclusão da conta pelo próprio usuário (LGPD, F.2/F.3)
- **Hoje:** a exportação dos próprios dados já existe (Conta → "Baixar meus
  dados"). A exclusão é feita por você, sob pedido, no painel.
- **O que decidir:**
  - (a) se a exclusão vira autosserviço. Apagar o usuário do Auth exige uma
    chave de servidor (service_role), guardada só no provedor de hospedagem e
    nunca no navegador;
  - (b) a regra de retenção para o histórico financeiro, quando Finanças
    existir.
- **Recomendação:** manter sob pedido na beta. Decidir (b) junto com Finanças.

### D5. Termos de uso e política de privacidade (F.1)
- `/privacidade` hoje é um aviso factual de beta, não um documento jurídico.
- **O que decidir:** o texto definitivo, o controlador, o contato do
  encarregado e a base legal. É um trabalho jurídico, fora do meu alcance.

### D6. Prazo da lixeira de anotações (E.4)
- **Hoje (provisório):** 30 dias. O banco exige um prazo futuro e nada é
  apagado automaticamente.
- **O que decidir:** o prazo (por exemplo 30, 60 ou 90 dias) e se haverá
  limpeza automática. A limpeza automática exige um processo no servidor.

### D7. Editar ou excluir só uma ocorrência de evento repetido
- A tabela `event_exceptions` existe, mas a **chave da ocorrência** não está
  documentada: é a data local ou o instante em UTC?
- **O que decidir ou enviar:** essa convenção, ou o SQL que a define. Até lá,
  editar um evento repetido vale para a série inteira, e o app avisa.

### D8. Entrega de lembretes (push, e-mail, central de notificações)
- Os lembretes são salvos, mas nada é enviado. A entrega exige um processo
  agendado no servidor, que usa service_role, e talvez um provedor pago.
- **O que decidir:** os canais, o provedor e a política de horários.
- **Recomendação:** começar pela central de notificações dentro do app, que
  não precisa de serviço externo.

### D9. Fuso horário
- Hoje é sempre `America/Sao_Paulo`.
- **O que decidir:** se o usuário pode escolher o fuso. Isso é simples de
  fazer quando você aprovar.

## Depois da beta, ou bloqueado por material seu

### D10. Finanças (bloqueado)
- **O que enviar:** o SQL das migrations 006/007, ou o corpo das funções
  `private` do razão financeiro.
- **O que decidir:** o desenho do serviço de escrita no servidor. O usuário
  só tem SELECT nas tabelas financeiras.
- **Regras de produto que eu não posso inventar:**
  - ciclo e fechamento de fatura;
  - parcelamento e distribuição de centavos;
  - pagamento parcial;
  - estornos;
  - recorrências;
  - orçamento por cartão;
  - **D.7**: a compra no cartão conta no orçamento na data da compra ou na
    competência da parcela?
- Até lá: a página "Em preparação", sem gravações financeiras.

### D11. Loja de temas
- Preços, catálogo e direitos de uso. A arquitetura está pronta, mas não há
  checkout nem cobrança.

### D12. Monitoramento de erros em produção (F.5)
- **O que decidir:** se haverá um serviço de monitoramento de erros e qual.
  Existem planos gratuitos; não contratei nada.
- Hoje os erros vão só para o log do servidor, sem dados pessoais nem
  detalhes internos.

## Observação sobre a exportação de dados

Cinco tabelas internas não são legíveis pela própria conta no schema real:
`notification_jobs`, `notification_deliveries`,
`notification_delivery_attempts`, `push_subscriptions` e
`sync_mutation_receipts`. Elas saem marcadas como "indisponível" no arquivo
exportado. Hoje estão vazias, porque nada as preenche. Quando a entrega de
notificações (D8) existir, a exportação completa dessas tabelas terá de ser
feita pelo servidor. Isso entra na decisão D4(a).
