# Auditoria de prontidão comercial — 18/12/2026

## Resultado

A versão comercial está tecnicamente preparada em ambiente de teste, mas **não está pronta para receber compradores nem deve ser anunciada como disponível para venda**.

## O que foi confirmado

- Branch de trabalho: `commercial/login-pix-v1`, commit `7c9f2209174c306a3a21b14ceaf806e6c53eb1e4`.
- GitHub Actions, execução 82: compilação do app e verificação de tipos das Edge Functions concluídas com sucesso.
- Vercel: Preview da branch comercial em estado `READY`.
- O Preview tem somente as variáveis públicas do Supabase e `VITE_CHECKOUT_ENABLED=false`.
- O único projeto Supabase conectado é `Projeto Zero - Desenvolvimento`; não há projeto separado de produção na conta conectada.
- Edge Functions de sandbox e webhook estão ativas no projeto de desenvolvimento.
- Um pedido Pix de sandbox foi criado e consultado. O Mercado Pago enviou uma notificação real de teste ao webhook e recebeu HTTP 200.
- Esse pedido continua em `action_required`; não houve confirmação de pagamento aprovado.
- As tabelas `purchases`, `payment_attempts`, `payment_events` e `entitlements` continuam com zero registros.
- Produto `SUA-PRANCHETA-DIGITAL-001`: R$ 23,00, pagamento único, status `draft`.

## Bloqueios para o lançamento

1. **Backend de produção:** criar e configurar um ambiente Supabase de produção separado, sem reutilizar o banco de desenvolvimento. Antes de qualquer criação, verificar o custo e o plano para não gerar cobranças.
2. **Credenciais de produção:** a responsável pela conta deverá configurar as credenciais de produção do Mercado Pago diretamente nos segredos do backend, nunca no navegador, GitHub ou chat.
3. **Pagamento aprovado ponta a ponta:** ainda falta validar, em sandbox, que um pagamento aprovado libera exatamente um acesso; também testar notificações repetidas, assinatura inválida, cancelamento, expiração e reembolso.
4. **Autenticação e dados:** ainda falta concluir o teste de duas contas diferentes no mesmo aparelho e validar exportação/restauração do backup.
5. **Informações comerciais e proteção infantil:** a landing page não contém links ou textos de Termos, Política de Privacidade, reembolso/cancelamento ou contato/suporte. Esses materiais devem ser definidos e revisados com a responsável antes de coletar dados ou vender a crianças.
6. **Publicação:** a implantação de produção atual continua vinculada ao commit antigo da branch `main`; a branch comercial está somente em Preview. A publicação comercial deve ocorrer apenas depois de todos os itens acima.

## Travas que devem permanecer

- `VITE_CHECKOUT_ENABLED=false`.
- Produto em `draft`.
- Nenhum Access Token de produção configurado.
- Nenhuma cobrança real, anúncio pago ou ativação comercial.
- Não mesclar `commercial/login-pix-v1` para `main` nem publicar a versão comercial em produção sem autorização explícita da responsável e validação completa.

## Próxima ordem de trabalho

1. Concluir os testes que podem ser feitos no ambiente atual sem pagamento real.
2. Preparar os textos comerciais e de privacidade para revisão da responsável.
3. Só então planejar a separação/configuração de produção, depois de conferir custos e disponibilidade do plano.
4. Fazer a publicação e ativação comercial apenas quando os critérios de lançamento estiverem satisfeitos.
