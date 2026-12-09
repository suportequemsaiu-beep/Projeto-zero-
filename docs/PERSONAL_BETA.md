# Projeto Zero — beta pessoal local

**Branch:** `prototype/personal-beta`  
**Versão:** 0.2.0  
**Objetivo:** testar a experiência principal do planner em um aparelho, sem depender de Supabase.

## O que está disponível

- Painel inicial com resumo de tarefas, agenda, hábitos e lançamentos financeiros.
- Agenda com visualização semanal e mensal, navegação por datas, indicadores de compromissos/diário e edição/exclusão de eventos.
- Lembretes locais para compromissos, com escolha de antecedência e permissão do navegador.
- Tarefas com prazo, categoria e prioridade; criação, edição, conclusão e exclusão.
- Hábitos diários, semanais ou personalizados, com horários e registros de conclusão.
- Metas com data-alvo e progresso manual.
- Diário por data e cadernos livres com páginas, texto, desenho e imagens como objetos posicionáveis (mover, redimensionar, girar e organizar camadas), além de duplicação, ordenação e exportação em PDF.
- Anotações anteriores com busca, edição e exclusão.
- Financeiro manual com receitas, despesas, saldo, navegação por mês e limites de gastos por categoria.
- Dezessete temas visuais: Luxury, Coquette, Dark Academia, Botanical, Celestial, Mediterranean, Retro 70s, Y2K Chrome Pop, Enchanted Forest, Scandinavian Folk, Pixel Quest, Art Deco, Ocean Atelier, Dark Fairytale, Paper Collage, Marine Life e Vintage Stationery.
- Navegação inferior flutuante no celular, fixa à janela e independente da rolagem do conteúdo.
- Persistência local, exportação/importação de backup JSON, manifesto e service worker para instalação PWA e cache básico do app shell.

## Limitações importantes

Esta versão é para teste próprio, não para produção ou venda.

- Não tem login, contas de usuário, sincronização entre aparelhos ou conexão com Supabase.
- Os dados ficam no armazenamento local do navegador/aparelho. Limpar os dados do navegador pode apagá-los; exporte backups regularmente.
- Os lembretes são locais: dependem da permissão do navegador e do app aberto/ativo neste aparelho. Não são push remoto e não há garantia de entrega com o app fechado ou suspenso.
- A agenda tem visualização semanal e mensal, mas ainda não tem visualização anual, eventos recorrentes ou integração com Google/Outlook.
- Hábitos guardam frequência, horários e datas concluídas, mas não têm notificações nem metas de quantidade/duração.
- O financeiro é manual. Os limites mensais acompanham gastos registrados por categoria; não há conexão bancária, cartões, faturas, parcelas, conciliação ou importação automática.
- Lançamentos financeiros e metas não têm fluxo completo de edição; podem ser removidos e cadastrados novamente.
- No diário, as fotos continuam em uma grade de anexos. No Caderno livre, as imagens são objetos na tela de composição e podem ser movidas, redimensionadas, giradas e reordenadas.
- Não há checkout, liberação de compra, suporte operacional, termos, política de privacidade revisada ou infraestrutura de produção.
- O módulo 01 permanece fora desta beta até ser especificado.

## Executar localmente

Requer Node.js 20.19+.

```bash
npm install
npm run dev
```

Abra o endereço local mostrado pelo Vite. Para testar o build:

```bash
npm run build
npm run preview
```

Para instalar como PWA, publique em HTTPS e abra no navegador compatível. A disponibilidade da opção de instalação depende do navegador e do sistema operacional.

## Dados locais

A chave de armazenamento é `projeto-zero:personal-beta:v1`. O campo `budgets` foi adicionado ao formato de dados e aos novos backups; a importação aceita arquivos antigos sem esse campo e inicia os limites como lista vazia. Na tela **Aparência e dados**, use Exportar dados antes de limpar o navegador ou testar em outro aparelho.

## Próximas etapas técnicas

1. Publicar e verificar a implantação da branch beta.
2. Testar os fluxos de agenda mensal/semanal, edição, lembretes e limites financeiros em celular e tablet.
3. Validar backup e restauração com um arquivo anterior e um arquivo novo.
4. Planejar autenticação e persistência remota em ambiente separado quando houver necessidade real, sem alterar migrations aplicadas sem uma migration revisada.
