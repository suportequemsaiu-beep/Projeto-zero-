# Projeto Zero — beta pessoal local

**Branch:** `prototype/personal-beta`  
**Versão:** 0.1.0  
**Objetivo:** permitir testar a experiência principal do planner em um aparelho, sem depender de Supabase.

## O que está disponível

- Painel inicial com resumo de tarefas, agenda, hábitos e lançamentos financeiros.
- Agenda com criação e exclusão de compromissos.
- Tarefas com prazo, categoria, prioridade e conclusão.
- Hábitos com marcação diária.
- Metas com progresso manual.
- Anotações com busca, edição e exclusão.
- Financeiro manual básico com receitas, despesas e saldo calculado.
- Dezesseis temas visuais: Luxury, Coquette, Dark Academia, Botanical, Celestial, Mediterranean, Retro 70s, Y2K Chrome Pop, Enchanted Forest, Scandinavian Folk, Pixel Quest, Art Deco, Ocean Atelier, Dark Fairytale, Paper Collage e Marine Life.
- Navegação inferior flutuante no celular, fixa à janela e independente da rolagem do conteúdo.
- Persistência no armazenamento local do navegador.
- Exportação e importação de backup JSON.
- Manifesto e service worker para instalação PWA e cache básico do app shell.

## Limitações importantes

Esta versão é para teste próprio, não para produção ou venda.

- Não tem login, contas de usuário, sincronização entre aparelhos ou conexão com Supabase.
- Os dados ficam no armazenamento local do navegador/aparelho. Limpar dados do navegador pode apagá-los; exporte backups.
- O financeiro é apenas um registro manual simples. Não implementa cartões, parcelas, faturas, orçamentos, contas múltiplas, relatórios avançados nem Open Finance.
- A agenda ainda não tem visualizações completas de mês/semana/dia, recorrência ou lembretes.
- Hábitos não têm calendário histórico nem metas de quantidade/duração.
- Não há checkout, permissões comerciais, suporte, termos, política de privacidade ou infraestrutura de produção.
- Notificações externas, push, workers e sincronização não estão implementados.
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

Para instalar como PWA, publique em um host HTTPS e abra no navegador compatível. A disponibilidade da opção de instalação depende do navegador e do sistema operacional.

## Dados locais

A chave de armazenamento é `projeto-zero:personal-beta:v1`. Na tela **Aparência e dados**, use Exportar dados antes de limpar o navegador ou testar em outro aparelho.

## Próximas etapas técnicas

1. Executar build e corrigir os erros encontrados.
2. Testar fluxos básicos em celular e tablet.
3. Confirmar se a experiência e o escopo atendem ao uso pessoal.
4. Reativar o projeto Supabase somente quando houver necessidade real de testar autenticação ou persistência remota; conferir antes o custo e o status do projeto.
5. Planejar a migração da persistência local para serviços autenticados, sem alterar migrations 001–009 já aplicadas.
