# Projeto Zero — Documento Mestre v1.0 (exportação textual)

> Extraído do DOCX original para facilitar a leitura no repositório. A estrutura de tabelas e elementos visuais pode ter sido simplificada nesta exportação. Consulte o DOCX original para conferência de formatação.

<PARSED TEXT FOR PAGE: 1 / 13>
                                                                              PROJETO ZERO / DOCUMENTO MESTRE DE PRODUTO

DOCUMENTO MESTRE


Projeto Zero
Especificação inicial de produto, experiência e desenvolvimento

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Versão 1.0 | 29 de novembro de 2026
Documento de trabalho para orientar decisões de produto, arquitetura, implementação e testes. Não substitui validação técnica,
análise jurídica, orçamento de fornecedores ou termos comerciais finais.

    OBJETIVO Construir um planner digital app-first, instalável como PWA, com organização pessoal completa, quatro
    temas visuais e módulo financeiro manual. A conexão bancária será um complemento opcional por assinatura,
    condicionado à viabilidade técnica, comercial e regulatória.




Como ler este documento
    Marcação                                                        Significado
    DECIDIDO                                                        Escolha já confirmada durante o planejamento.
    PROPOSTA                                                        Direção recomendada, ainda sujeita a teste e aprovação.
    PENDENTE                                                        Decisão ou validação necessária antes de implementar.
                                                                    Não faz parte da primeira versão funcional; pode ser avaliado
    FORA DO MVP
                                                                    depois.




Índice
     1. Resumo do produto
     2. Decisões já tomadas
     3. Modelo de produto e cobrança
     4. Público e princípios de experiência
     5. Requisitos funcionais por módulo
     6. Fluxos principais do usuário
     7. Plataforma, design e acessibilidade
     8. Arquitetura técnica proposta
     9. Dados e regras de negócio
     10. Segurança, privacidade e Open Finance
     11. Notificações e sincronização
     12. Requisitos não funcionais
     13. Plano de desenvolvimento
     14. Testes e critérios de aceite
     15. Riscos e decisões pendentes
     16. Referências técnicas




                                               Documento de trabalho • versão 1.0 • 1
<PARSED TEXT FOR PAGE: 2 / 13>
                                                                       PROJETO ZERO / DOCUMENTO MESTRE DE PRODUTO


1. Resumo do produto
Projeto Zero é um planner digital de uso geral, pensado principalmente para celular, mas adaptável a tablet e
computador. A experiência principal será semelhante à de um aplicativo: o usuário poderá instalá-lo na tela inicial e
abri-lo em modo standalone nos dispositivos compatíveis.

O produto reúne organização de rotina, calendário, tarefas, hábitos, metas, anotações, personalização e controle
financeiro. A proposta comercial inicial é uma compra única para o planner principal e uma assinatura opcional
para recursos que geram custos contínuos, especialmente a conexão bancária automatizada.

 PROPOSTA DE VALOR Um único espaço para organizar rotina e dinheiro, com interface personalizável,
 sincronização entre dispositivos e opção de automatizar o acompanhamento financeiro.


 Dimensão                                                    Definição inicial
                                                             Brasil; interface e operação inicialmente em português e reais
 Mercado inicial
                                                             (BRL).
 Público                                                     Público amplo; não restringir o produto a estudantes.
                                                             Progressive Web App (PWA), app-first e instalável na tela
 Formato
                                                             inicial.
                                                             Celular, tablet e computador, com prioridade de design
 Dispositivos
                                                             mobile-first.
 Conta                                                       Conta individual com e-mail, senha e recuperação de acesso.
                                                             Compra única do planner principal + assinatura opcional para
 Modelo comercial
                                                             recursos conectados/recorrentes.
                                                             Controle manual completo no produto principal; integração
 Financeiro
                                                             bancária como complemento opcional.
                                                             Luxury, Coquette, Dark Academia e Botanical, todos incluídos
 Temas
                                                             na compra.




2. Decisões já tomadas
 Área                                                        Decisão
                                                             Aplicativo PWA app-first; modo standalone quando suportado.
 Experiência                                                 Não bloquear o acesso por navegador, pois ele pode ser
                                                             necessário para instalação, recuperação e compatibilidade.
 Público                                                     Amplo/generalista.
 Layout                                                      Mobile-first e responsivo para tablet e desktop.
 Acesso                                                      Conta individual com e-mail e senha.
 Sincronização                                               Dados vinculados à conta e sincronizados entre dispositivos.
                                                             Quatro temas incluídos na compra; troca de tema não altera
 Temas
                                                             dados.
                                                             Cores, fontes disponíveis, tamanho do texto, elementos
 Personalização                                              decorativos e opção clara/escura/automática, com limites para
                                                             preservar legibilidade.
                                                             Módulo manual completo, incluindo contas, receitas, despesas,
 Financeiro principal
                                                             cartões, orçamentos, metas e relatórios.
                                                             Open Finance por integração de terceiro, opcional e sujeito a
 Financeiro conectado
                                                             assinatura.
                                                             Lembretes para compromissos, tarefas e hábitos; usuário
 Notificações
                                                             escolhe horários e pode ter múltiplos lembretes.
 Novos temas                                                 Não prometer lançamento contínuo de novos temas.


                                         Documento de trabalho • versão 1.0 • 2
<PARSED TEXT FOR PAGE: 3 / 13>
                                                                           PROJETO ZERO / DOCUMENTO MESTRE DE PRODUTO

    Área                                                         Decisão
                                                                 Não definir preços ainda; primeiro medir custos e validar
    Cobrança
                                                                 valor percebido.




3. Modelo de produto e cobrança
3.1 Planner Essencial — compra única
A compra única dá acesso aos módulos principais do planner, conforme os termos comerciais que serão publicados.
A descrição comercial deverá ser clara sobre o que está incluído e não deve prometer disponibilidade eterna sem
que exista capacidade financeira e operacional para sustentar o serviço.

      Painel inicial personalizável.
      Calendário, tarefas, hábitos e metas.
      Anotações e organização de conteúdo.
      Financeiro manual completo.
      Quatro temas visuais e opções de personalização previstas.
      Conta individual, sincronização e recursos essenciais de segurança.


3.2 Financeiro Conectado — assinatura opcional
A assinatura poderá incluir recursos com custo variável ou contínuo: conexão com instituições financeiras via Open
Finance, importação de movimentações, saldos, dados de cartões e informações de investimentos disponíveis,
categorização automática, análises avançadas e atualização periódica.

    REGRA DE CONTINUIDADE Ao cancelar a assinatura, o usuário deve manter acesso ao planner principal e ao
    financeiro manual. O histórico já importado deve receber tratamento de continuidade claramente definido: a proposta é
    permitir consulta/exportação por período razoável, sem novas atualizações bancárias enquanto a assinatura estiver
    inativa. A política exata precisa ser definida antes da venda.



3.3 Outros recursos que podem ser pagos no futuro
Assistente de IA, análises inteligentes, armazenamento adicional e geração de relatórios avançados são
possibilidades futuras, não compromissos da primeira versão. Não criar novas assinaturas sem demonstrar valor e
calcular custo marginal.


3.4 Regras financeiras do modelo
      Não definir preço mensal/anual antes de obter propostas comerciais de fornecedores e estimar custo por
       usuário ativo.
      Calcular taxas de pagamento, tributos, hospedagem, suporte, armazenamento, notificações, custos de integração
       e margem de segurança.
      Avaliar cenários de 50, 100, 250 e 500 usuários conectados, incluindo uso desigual e usuários inativos.
      Separar contabilmente receita de compra única e receita recorrente.
      Definir cancelamento, renovação, falha de pagamento, período de tolerância e acesso após cancelamento.


4. Público e princípios de experiência
O produto será generalista. A interface deve funcionar para pessoas que usam poucos recursos e para quem deseja
organizar muitos aspectos da rotina. O usuário não deve ser obrigado a configurar tudo antes de começar.




                                             Documento de trabalho • versão 1.0 • 3
<PARSED TEXT FOR PAGE: 4 / 13>
                                                                             PROJETO ZERO / DOCUMENTO MESTRE DE PRODUTO

4.1 Princípios de experiência
      Começar simples: abrir o painel com conteúdo vazio bem explicado e ações claras.
      Personalizar sem complicar: oferecer um padrão pronto e permitir reorganização posterior.
      Evitar duplicação: tarefas, compromissos e hábitos têm significados e comportamentos distintos.
      Salvar automaticamente com indicação de estado quando necessário.
      Dar controle ao usuário: editar, exportar, arquivar e excluir dados.
      Não transformar hábitos e metas em mecanismos punitivos; mostrar evolução sem penalizar pausas.
      Priorizar legibilidade, contraste, navegação previsível e acessibilidade.


4.2 Conceitos que não devem ser confundidos
    Objeto                                  Definição                                 Exemplo
                                            Atividade a realizar; pode ter prazo,
    Tarefa                                                                            Entregar um trabalho.
                                            prioridade, subtarefas e estado.
                                            Evento com data/horário na agenda;
    Compromisso                                                                       Consulta às 14h.
                                            pode ter local, repetição e lembrete.
                                            Atividade recorrente que se acompanha
    Hábito                                                                            Ler 20 minutos em dias úteis.
                                            por ocorrência.
                                            Resultado desejado, com prazo opcional
    Meta                                                                              Concluir um curso.
                                            e etapas/progresso.
                                            Conteúdo livre para registrar
    Anotação                                                                          Notas de uma reunião.
                                            informação ou ideia.




5. Requisitos funcionais por módulo
5.1 Painel inicial
      Exibir saudação, data e resumo do dia.
      Mostrar compromissos próximos, tarefas relevantes, progresso de hábitos e resumo financeiro.
      Permitir mostrar/ocultar e reorganizar cartões do painel.
      Disponibilizar atalhos de criação rápida.
      Fornecer configuração padrão útil, sem exigir personalização inicial.


5.2 Calendário
      Visualizações mês, semana e dia.
      Criar e editar eventos com título, descrição, data, horário de início/fim, dia inteiro, categoria, cor, repetição,
       local/link opcional e lembretes.
      Permitir múltiplos lembretes por evento, com horários predefinidos e personalizados.
      Exibir tarefas com prazo no calendário, distinguindo visualmente tarefas e compromissos.
      Filtros por categoria/tipo e busca por título.
      Avisar sobre sobreposição de horário, mas permitir salvar após confirmação.
      Arrastar e soltar para mudar horário/data é desejável; confirmar suporte e usabilidade em telas touch antes de
       considerar requisito obrigatório.


5.3 Tarefas
      Campos: título, descrição, prazo opcional, horário opcional, prioridade, categoria, subtarefas, lembretes,
       recorrência e estado.
      Prioridades: urgente, alta, normal e baixa. Prioridade não é a mesma coisa que prazo.
      Estados sugeridos: pendente, em andamento, concluída e arquivada.
      Filtros por data, prioridade, categoria e estado; busca por título/conteúdo.
                                             Documento de trabalho • versão 1.0 • 4
<PARSED TEXT FOR PAGE: 5 / 13>
                                                                         PROJETO ZERO / DOCUMENTO MESTRE DE PRODUTO

   Exibir tarefas atrasadas sem apagar histórico.
   Ações de editar, arquivar, excluir com confirmação/desfazer e marcar como concluída.


5.4 Hábitos e metas
   Hábitos com frequência diária, semanal ou personalizada, dias selecionados, horário/meta opcional, categoria e
    lembretes.
   Dois métodos de registro: conclusão simples e quantidade/duração.
   Histórico editável para corrigir esquecimentos de registro.
   Permitir pausar e arquivar hábitos.
   Metas com título, descrição, prazo opcional, categoria, etapas e progresso manual ou calculado pelas etapas.
   Permitir arquivar metas concluídas ou interrompidas.
   Mostrar regularidade e evolução sem mensagens punitivas por dias não realizados.


5.5 Financeiro manual
O financeiro manual será parte do Planner Essencial. Deve continuar útil sem conexão bancária.

   Registrar receitas e despesas com descrição, valor em BRL, data, categoria, conta, estado (pago/recebido ou
    pendente), recorrência e observações.
   Criar categorias personalizadas.
   Cadastrar contas/carteiras e calcular saldo a partir das movimentações.
   Permitir transferências entre contas sem contabilizá-las como receita ou despesa.
   Cadastrar cartões, limite, fechamento, vencimento, compras, parcelas e faturas.
   Evitar dupla contagem: compra no cartão é despesa; pagamento da fatura liquida o saldo do cartão/conta, sem
    registrar nova despesa.
   Cadastrar receitas/despesas recorrentes com opção de revisar lançamentos futuros.
   Criar orçamentos por categoria e período; alertar ao se aproximar ou ultrapassar limite.
   Criar metas financeiras com valor desejado, aportes e progresso.
   Gerar relatórios de receitas/despesas, categorias, evolução de saldo e comparações por período.
   Permitir filtros por conta, período, categoria e tipo de movimentação.


5.6 Financeiro Conectado — complemento opcional
   Conectar instituições por fluxo de consentimento do Open Finance, através de fornecedor especializado a
    selecionar.
   Importar somente dados cobertos pela autorização do usuário: contas, saldos, transações, cartões e
    investimentos quando suportados.
   Mostrar instituição, estado da conexão, última atualização e permissões/consentimentos aplicáveis.
   Permitir desconectar e explicar como revogar consentimento.
   Classificar transações automaticamente, com correção manual e aprendizagem apenas se houver base legal,
    transparência e desenho adequado.
   Combinar registros manuais e importados sem duplicação; oferecer identificação de origem e conciliação.
   Exibir investimentos como informação de acompanhamento, sem recomendação personalizada de
    compra/venda na primeira versão.
   Deixar explícito que cobertura, frequência e atualização dependem da instituição, do fornecedor e dos dados
    efetivamente disponibilizados.


5.7 Anotações
   Criar/editar textos com título, conteúdo e formatação básica: títulos, negrito, itálico, listas, links e checklist.
   Organizar por pastas, categorias e tags; suportar favoritas e fixadas.
   Pesquisar títulos e conteúdo; filtrar por categoria, data e tags.
   Arquivar e oferecer lixeira recuperável por período definido.


                                           Documento de trabalho • versão 1.0 • 5
<PARSED TEXT FOR PAGE: 6 / 13>
                                                                           PROJETO ZERO / DOCUMENTO MESTRE DE PRODUTO

      Salvar automaticamente e sincronizar.
      Permitir copiar/exportar conteúdo em formato aberto ou simples.
      Anexos grandes, OCR, gravação/transcrição e IA ficam fora do MVP.


5.8 Personalização
      Quatro temas incluídos: Luxury (bege/dourado), Coquette (rosa/delicado), Dark Academia (marrom/vintage) e
       Botanical (verde/natural).
      Troca instantânea de tema sem alterar dados.
      Permitir paleta/cor principal, fontes de uma lista controlada, tamanho de texto e elementos decorativos
       opcionais.
      Oferecer modo claro, escuro e automático, caso a implementação mantenha contraste e coerência entre
       componentes.
      Separar dados do usuário das preferências visuais no armazenamento.
      Não prometer lançamento futuro de temas.


5.9 Conta e configurações
      Cadastro, login, logout, redefinição de senha e verificação de e-mail quando exigida.
      Editar dados básicos e consultar sessões/dispositivos.
      Preferências de notificações e horários silenciosos.
      Gerenciar instituições conectadas e consentimentos Open Finance.
      Consultar compra, assinatura, cobrança e cancelamento.
      Exportar dados, solicitar exclusão de conta e consultar política de privacidade.
      Ajuda, FAQ, contato de suporte e reporte de erros.


6. Fluxos principais do usuário
6.1 Primeiro acesso
    1. Usuário chega à página de apresentação/compra.
    2. Após confirmação segura do pagamento, recebe instruções para criar conta ou entrar.
    3. Cria conta, confirma e-mail quando aplicável e faz login.
    4. Escolhe um dos quatro temas ou mantém o padrão.
    5. Recebe um breve onboarding opcional sobre painel, agenda, tarefas e notificações.
    6. Pode instalar o PWA na tela inicial; instruções variam por sistema/navegador.


6.2 Compra e liberação de acesso
    REQUISITO DE SEGURANÇA A liberação não pode depender apenas de uma página de retorno do checkout. A
    confirmação deve ocorrer no servidor através de evento/webhook validado do provedor de pagamento, com tratamento
    idempotente para evitar liberações duplicadas ou falsas.



6.3 Conexão bancária
    1. Usuário abre Financeiro Conectado e vê claramente quais dados serão solicitados e para qual finalidade.
    2. Escolhe instituição e é encaminhado ao fluxo de autenticação/consentimento previsto pelo Open Finance.
    3. Retorna ao planner após a autorização; o servidor recebe/consulta os dados por integração segura.
    4. O app exibe estado da conexão, horário da última atualização e possíveis falhas.
    5. Usuário pode revogar/desconectar; o produto explica o que acontece com dados já importados.



                                             Documento de trabalho • versão 1.0 • 6
<PARSED TEXT FOR PAGE: 7 / 13>
                                                                            PROJETO ZERO / DOCUMENTO MESTRE DE PRODUTO

6.4 Cancelamento da assinatura
    1. Usuário cancela pelo fluxo simples e acessível.
    2. Sistema registra data final do período pago e interrompe futuras cobranças conforme regra contratual.
    3. No fim do período, desativa novas sincronizações/recursos pagos.
    4. Preserva o acesso ao Planner Essencial e segue a política documentada para consulta/exportação de dados
        conectados.


7. Plataforma, design e acessibilidade
7.1 PWA e modo app
      Manifest com nome, ícones, cores de apresentação, orientação e display standalone quando suportado.
      Service worker para recursos PWA e estratégia controlada de atualização.
      Tela de instalação/onboarding conforme navegador e sistema operacional; não presumir que todo aparelho
       oferece a mesma experiência.
      Não prometer funcionamento offline completo no MVP. Definir posteriormente quais telas e dados podem
       funcionar sem rede e como resolver conflitos.
      O acesso por navegador continua disponível, mesmo com foco no uso instalado.


7.2 Layout responsivo
    Dispositivo                                                   Direção de interface
                                                                  Navegação inferior com Início, Agenda, Tarefas, Finanças e
    Celular
                                                                  Mais; ações principais acessíveis com uma mão.
                                                                  Aproveitar largura adicional com navegação lateral ou layout
    Tablet
                                                                  expandido, sem simplesmente esticar a interface de celular.
                                                                  Navegação lateral/expandida, calendário e listas com melhor
    Computador
                                                                  aproveitamento de espaço.




7.3 Acessibilidade e legibilidade
      Garantir contraste adequado em todos os temas; decoração não pode prejudicar leitura.
      Não depender apenas da cor para indicar prioridade, categoria, estado ou alerta.
      Áreas de toque confortáveis, navegação por teclado e foco visível.
      Rótulos acessíveis em ícones, controles e campos.
      Respeitar tamanho de fonte e zoom do sistema quando possível.
      Evitar animações excessivas e oferecer redução de movimento quando aplicável.


8. Arquitetura técnica proposta
A arquitetura abaixo é uma proposta inicial para discutir com o parceiro de desenvolvimento e validar com um
pequeno protótipo. Não é uma decisão irreversível nem uma autorização para criar toda a aplicação de uma vez.

    Camada                                  Tecnologia candidata                         Responsabilidade
                                                                                         Telas, componentes, navegação,
    Interface                               React + Next.js + TypeScript
                                                                                         responsividade e lógica de apresentação.
                                            Web App Manifest + Service Worker +          Instalação, modo standalone, cache
    PWA
                                            Web Push                                     controlado e notificações compatíveis.
                                            Supabase Auth ou alternativa                 Cadastro, login, recuperação de senha e
    Autenticação
                                            equivalente                                  sessão.



                                             Documento de trabalho • versão 1.0 • 7
<PARSED TEXT FOR PAGE: 8 / 13>
                                                                              PROJETO ZERO / DOCUMENTO MESTRE DE PRODUTO

    Camada                                 Tecnologia candidata                           Responsabilidade
                                                                                          Armazenar registros, preferências e
    Banco de dados                         PostgreSQL gerenciado
                                                                                          metadados.
                                                                                          Garantir que cada usuário acesse apenas
    Autorização                            Row Level Security (RLS)
                                                                                          seus próprios dados.
                                                                                          Regras de negócio, webhooks,
    Servidor/API                           Rotas server-side / funções seguras
                                                                                          agendamento, integrações e segredos.
    Hospedagem                             Vercel ou alternativa a comparar               Publicação da aplicação e endpoints.
                                                                                          Checkout, cobrança única, assinatura e
    Pagamentos                             Provedor a selecionar
                                                                                          webhooks.
                                                                                          Conexão com instituições e
    Open Finance                           Agregador a selecionar
                                                                                          normalização de dados.


    RECOMENDAÇÃO Usar TypeScript e uma arquitetura modular. Manter integrações bancárias, cobrança e notificações
    no lado servidor; nunca expor chaves privadas no navegador ou no repositório.



8.1 Princípios de implementação
      Separar interface, regras de negócio e integrações externas.
      Criar componentes reutilizáveis para campos, cartões, listas, modais e estados vazios.
      Manter ambientes separados de desenvolvimento, teste e produção.
      Usar migrações versionadas de banco de dados.
      Guardar segredos em variáveis seguras do ambiente de servidor.
      Usar logs e monitoramento sem gravar dados financeiros sensíveis desnecessários.
      Documentar APIs, decisões técnicas e procedimentos de deploy.


9. Dados e regras de negócio
O modelo abaixo é um mapa conceitual. As tabelas e campos definitivos serão desenhados após o fluxo de telas e
casos de uso, evitando criar estrutura maior do que a necessária.

    Grupo de dados                                                 Entidades/conceitos previstos
    Conta e preferências                                           users/auth, profiles, user_preferences, device_sessions
                                                                   events, event_recurrences, reminders, tasks, subtasks,
    Agenda e tarefas
                                                                   task_categories
    Hábitos e metas                                                habits, habit_entries, goals, goal_steps
    Anotações                                                      notes, folders, tags, note_tags
                                                                   financial_accounts, transactions, categories, budgets, cards,
    Financeiro manual
                                                                   card_statements, savings_goals
                                                                   bank_connections, consent_metadata, imported_accounts,
    Financeiro conectado
                                                                   imported_transactions, investment_positions, sync_logs
    Notificações                                                   push_subscriptions, notification_jobs, notification_log
    Comercial                                                      purchases, subscriptions, entitlements, payment_events




9.1 Regras críticas de consistência
      Todo registro privado tem identificador de proprietário e políticas de acesso no banco.
      Transferência entre contas movimenta saldos, mas não altera receita/despesa consolidada.
      Pagamento de fatura não duplica despesas já lançadas pelas compras do cartão.
      Importações bancárias precisam de identificador externo/idempotência para não criar transações duplicadas.
      Registros manuais e importados devem ter origem identificável e regra de conciliação.

                                            Documento de trabalho • versão 1.0 • 8
<PARSED TEXT FOR PAGE: 9 / 13>
                                                                           PROJETO ZERO / DOCUMENTO MESTRE DE PRODUTO

      Recorrências devem definir como tratar alteração, cancelamento, fuso horário e ocorrências já criadas.
      Exclusões e arquivamentos devem ter comportamento documentado, inclusive recuperação quando aplicável.
      Valores monetários devem ser armazenados com precisão decimal adequada, não como ponto flutuante
       binário.


10. Segurança, privacidade e Open Finance
10.1 Segurança geral
      RLS/políticas de autorização em todas as tabelas com dados privados.
      Testes para provar que um usuário não consegue consultar, alterar ou excluir dados de outro.
      HTTPS em trânsito e criptografia em repouso conforme a infraestrutura contratada.
      Proteção contra abuso de login, recuperação de senha e endpoints sensíveis.
      Backups, plano de restauração e política de retenção.
      Não incluir dados pessoais/financeiros em logs, URLs, analytics ou relatórios de erro sem necessidade.
      Revisão de dependências, permissões, segredos e configurações antes de produção.

10.2 Open Finance: premissas
O Banco Central informa que o compartilhamento depende de autorização do cliente e pode abranger dados de
contas, cartões, crédito, câmbio e investimentos. O usuário deve verificar finalidade, prazo e condições e pode
cancelar a autorização. O modelo prevê autenticação na instituição transmissora; credenciais bancárias não devem
ser coletadas pelo planner. (Ver referências oficiais no final.)

      O fornecedor de integração ainda não foi escolhido. Avaliar Pluggy, Belvo e outros fornecedores por cobertura,
       preço, suporte, requisitos de elegibilidade, contrato, segurança e SLA.
      Confirmar se o modelo de negócio e a empresa operadora podem contratar o fornecedor e utilizar os dados na
       finalidade planejada.
      Confirmar quais produtos e instituições oferecem dados de investimento e com que nível de
       detalhe/atualização.
      Obter autorização explícita e explicar escopo, finalidade, prazo, revogação e consequências.
      Armazenar somente os dados necessários e respeitar a finalidade informada.
      Definir como desconexão, expiração, falha de sincronização e exclusão de dados serão tratados.


10.3 Privacidade e LGPD
O produto deve ser desenvolvido com privacidade desde o início. É necessário mapear papéis de controlador e
operador, bases legais, finalidades, retenção, compartilhamentos com fornecedores, atendimento a solicitações dos
titulares e resposta a incidentes. A política de privacidade e os termos devem ser revisados por profissional
qualificado antes do lançamento.

    ATENÇÃO ESPECIAL Dados financeiros são altamente sensíveis na prática, mesmo quando a LGPD não os classifica
    automaticamente como “dados pessoais sensíveis” no sentido técnico do art. 5º. O produto deve aplicar proteção
    reforçada e minimização desde o desenho.



10.4 Investimentos
Na primeira versão, a área de investimentos deve ser informativa: exibir posições e dados recebidos das
instituições, data de referência e origem. Não prometer atualização em tempo real, rentabilidade garantida,
recomendação personalizada ou execução de ordens. Qualquer evolução para aconselhamento ou recomendação
financeira exige avaliação regulatória e jurídica própria.




                                             Documento de trabalho • versão 1.0 • 9
<PARSED TEXT FOR PAGE: 10 / 13>
                                                                         PROJETO ZERO / DOCUMENTO MESTRE DE PRODUTO

10.5 Idade, contratos e operação
A contratação de provedores de pagamento, hospedagem, APIs bancárias e serviços comerciais deve respeitar as
regras de idade e capacidade contratual aplicáveis. Como o responsável pelo projeto é menor de idade, a operação
contratual e financeira deve envolver responsável legal quando exigido e orientação profissional adequada. Não
contornar verificações de idade ou regras dos fornecedores.


11. Notificações e sincronização
11.1 Notificações
      Usuário define lembretes por evento, tarefa e hábito; múltiplos lembretes por item são permitidos.
      Oferecer opções comuns (no horário, 5/15/30 minutos, 1 hora, 1 dia antes) e configuração personalizada.
      Central interna de notificações permanece acessível mesmo sem permissão de push.
      Push depende de permissão, navegador/sistema, conexão, instalação e políticas do dispositivo; não prometer
       entrega garantida no segundo exato.
      Cancelar lembretes quando o registro de origem for apagado ou quando o lembrete for removido.
      Definir fuso horário por perfil e comportamento para viagens/alterações de fuso.


11.2 Compatibilidade de PWA/Push
A Apple documenta suporte a Web Push para web apps adicionados à tela inicial a partir do iOS/iPadOS 16.4, além
de Safari no macOS. A experiência varia entre sistemas e navegadores; precisa ser testada em aparelhos reais e
comunicada com honestidade.


11.3 Sincronização
      Alterações sincronizam entre dispositivos autenticados.
      Indicar estados de salvamento/sincronização quando houver espera ou falha.
      Definir estratégia de conflito para edição simultânea do mesmo registro.
      Usar operações idempotentes em notificações, importações e webhooks.
      Backups não substituem exportação de dados oferecida ao usuário.


12. Requisitos não funcionais
    Categoria                                                 Requisito inicial
                                                              Telas comuns devem abrir rapidamente em rede móvel;
    Desempenho
                                                              carregar dados paginados quando listas crescerem.
                                                              Definir meta de disponibilidade após escolher hospedagem e
    Disponibilidade
                                                              orçamento; não anunciar SLA antes disso.
                                                              RLS, gestão de segredos, HTTPS, backups, revisão e testes de
    Segurança
                                                              autorização.
                                                              Minimização, finalidade clara, exportação, exclusão e gestão
    Privacidade
                                                              de consentimentos.
                                                              Testar navegadores móveis atuais, instalação PWA, tablet e
    Compatibilidade
                                                              desktop.
                                                              Contraste, teclado, rótulos, foco visível, tamanho de texto e
    Acessibilidade
                                                              não depender só de cores.
                                                              Código modular, padrões de estilo, documentação e testes
    Manutenibilidade
                                                              automatizados.
                                                              Logs técnicos sem dados desnecessários, alertas de falha e
    Observabilidade
                                                              monitoramento de integrações.




                                          Documento de trabalho • versão 1.0 • 10
<PARSED TEXT FOR PAGE: 11 / 13>
                                                                                PROJETO ZERO / DOCUMENTO MESTRE DE PRODUTO


13. Plano de desenvolvimento
A sequência proposta reduz risco: primeiro validar a experiência e a arquitetura, depois entregar o núcleo do
planner e, somente após medir custos e exigências, implementar Open Finance.

    Etapa                                   Escopo                                      Resultado esperado
                                            Wireframes de todas as telas,
                                            especificação de campos/estados,
    0. Preparação                                                                       Escopo testável e protótipo aprovado.
                                            modelo de dados, decisões de stack e
                                            estimativa de custos.
                                            Projeto, design system, navegação,
    1. Fundação                             autenticação, perfil, banco, RLS, PWA       App instalável, conta e base segura.
                                            básico, temas.
                                            Painel, calendário, tarefas, lembretes
    2. Organização                                                                      Planner central utilizável.
                                            internos, hábitos, metas e anotações.
                                            Contas, receitas/despesas,
                                                                                        Financeiro completo sem bancos
    3. Financeiro manual                    transferências, cartões, faturas,
                                                                                        conectados.
                                            orçamentos, metas e relatórios.
                                            Push onde suportado, central interna,
    4. Notificações e qualidade             sincronização, exportação,                  Versão beta para testes reais.
                                            acessibilidade, testes e monitoramento.
                                            Checkout, webhook, concessão de
    5. Comercial                            acesso, assinatura opcional,                Fluxo de compra e entitlement seguro.
                                            cancelamento e termos.
                                            Pesquisa/contratação de agregador,
                                                                                        Decisão informada sobre lançar o
    6. Open Finance piloto                  prova de conceito, consentimento,
                                                                                        complemento.
                                            importação e conciliação.
                                            Correções, segurança, documentação,
    7. Preparação de lançamento             suporte, política de privacidade e          Lançamento controlado.
                                            operação.


    ORDEM IMPORTANTE Não começar com Open Finance. Primeiro provar que o planner principal funciona, que o
    financeiro manual é confiável e que a economia da assinatura pode sustentar o custo do fornecedor.




14. Testes e critérios de aceite
14.1 Testes funcionais
      Criar, editar, concluir, arquivar e excluir tarefas; validar prioridade e filtros.
      Criar evento recorrente e lembretes; validar mudança, remoção e fuso horário.
      Registrar hábitos em dias escolhidos e corrigir registros passados.
      Atualizar meta por etapas e manualmente.
      Criar anotação, tag, pasta, favorita, busca e exportação.
      Trocar entre os quatro temas e confirmar que nenhum dado muda.
      Registrar receitas, despesas, transferências, compras de cartão e pagamento de fatura sem duplicar totais.
      Verificar relatórios e orçamentos com casos conhecidos.
      Confirmar que a sincronização funciona em dois dispositivos e tratar edição concorrente.


14.2 Testes de segurança e privacidade
      Conta A não acessa registros da Conta B por API, URL, consulta, exportação ou interface.
      Usuário não consegue elevar privilégios alterando campos no navegador.


                                            Documento de trabalho • versão 1.0 • 11
<PARSED TEXT FOR PAGE: 12 / 13>
                                                                            PROJETO ZERO / DOCUMENTO MESTRE DE PRODUTO

      Chaves privadas e tokens não aparecem no bundle do cliente ou no repositório.
      Webhook inválido/repetido não libera acesso indevido nem duplica pagamento.
      Revogar conexão bancária interrompe sincronização conforme a integração.
      Exportar e excluir conta seguem o fluxo e a política definidos.


14.3 Critérios mínimos para beta
      Nenhum defeito crítico que permita acesso cruzado a dados.
      Fluxos essenciais testados em celular, tablet e computador.
      Quatro temas legíveis e completos nas telas principais.
      Backup e restauração testados.
      Termos, política de privacidade, suporte e regras de cobrança revisados antes de cobrar usuários.
      Plano para incidentes, indisponibilidade e encerramento do serviço documentado.


15. Riscos e decisões pendentes
    Tema                                                          Estado atual / trabalho necessário
                                                                  PENDENTE: validar nome comercial, domínio, logo e
    Nome, marca e identidade final
                                                                  disponibilidade de marca.
                                                                  PENDENTE: desenhar cada tela e seus estados vazios,
    Wireframes detalhados
                                                                  carregando, erro e sucesso.
                                                                  PENDENTE: estimar custo total e testar disposição a pagar;
    Preços
                                                                  não definir agora.
                                                                  PENDENTE: comparar cobertura, preço, elegibilidade,
    Fornecedor Open Finance
                                                                  contrato, segurança e SLA.
                                                                  PENDENTE: confirmar categorias, instituições, campos,
    Investimentos
                                                                  frequência e limitações reais dos dados.
                                                                  PENDENTE: comparar pagamento único, recorrência,
    Provedor de pagamentos
                                                                  webhooks, taxas e requisitos de idade/empresa.
                                                                  PENDENTE: estimar banco, armazenamento, tráfego, e-mail,
    Hospedagem e custos
                                                                  push, logs e ambientes.
                                                                  PENDENTE: definir com clareza duração/continuidade e plano
    Acesso pós-compra                                             de encerramento, sem prometer serviço eterno sem
                                                                  sustentação.
                                                                  PENDENTE: definir consulta, exportação, retenção e exclusão
    Política de dados após cancelamento
                                                                  do histórico importado.
                                                                  FORA DO MVP: não prometer; decidir depois por módulo e
    Modo offline
                                                                  política de conflitos.
                                                                  FORA DO MVP: considerar após o calendário interno estar
    Integração com calendário externo
                                                                  estável.
    Anexos, OCR, áudio e IA                                       FORA DO MVP: avaliar custos e demanda depois.
                                                                  PENDENTE: primeira versão focada em BRL e português;
    Multi-moeda e idiomas
                                                                  expansão não definida.
                                                                  PENDENTE: canal, prazo, capacidade operacional, exportação
    Suporte e encerramento
                                                                  e aviso prévio aos compradores.
                                                                  PENDENTE: revisão profissional de LGPD, termos, direitos do
    Conformidade e contratos
                                                                  consumidor, idade e contratos com fornecedores.




16. Referências técnicas e fontes oficiais
As referências abaixo sustentam requisitos e pontos técnicos que precisam permanecer atualizados. Consultar novamente antes da
implementação e do lançamento, pois documentação, preços e condições comerciais podem mudar.

                                             Documento de trabalho • versão 1.0 • 12
<PARSED TEXT FOR PAGE: 13 / 13>
                                                                            PROJETO ZERO / DOCUMENTO MESTRE DE PRODUTO

Banco Central do Brasil — Perguntas frequentes sobre Open Finance
  https://www.bcb.gov.br/meubc/faqs/s/open-finance
  Consentimento, fluxo de compartilhamento, tipos de dados, revogação e credenciais.

Banco Central do Brasil — Tipos de dados que podem ser compartilhados
  https://www.bcb.gov.br/meubc/faqs/p/tipos-de-dados-e-servicos-que-podem-ser-compartilhados-com-o-open-finance
  Contas, cartões, crédito, câmbio e investimentos.

Apple Developer — Web Push em web apps e navegadores
  https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers
  Suporte a Web Push em web apps adicionados à tela inicial no iOS/iPadOS 16.4 ou posterior.

Supabase — Row Level Security
  https://supabase.com/docs/guides/database/postgres/row-level-security
  Políticas para limitar operações aos registros do próprio usuário.

ANPD — Direitos dos titulares
  https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados-1/direito-dos-titulares
  Acesso, correção, eliminação, portabilidade e revogação de consentimento conforme hipóteses legais.

Ministério da Justiça — LGPD, direitos do titular
  https://www.gov.br/mj/pt-br/acesso-a-informacao/tratamento-de-dados-pessoais/lgpd/
  Texto de referência sobre os direitos previstos na LGPD.


Encerramento
Este documento estabelece uma base inicial suficientemente concreta para iniciar prototipação e validação técnica.
Ele não autoriza implementar todos os módulos de uma vez. Cada etapa deve produzir algo testável, receber revisão
e atualizar este documento quando uma decisão mudar.

 PRÓXIMO PASSO RECOMENDADO Transformar os módulos em wireframes de baixa fidelidade e fechar o modelo
 de dados mínimo da Etapa 0. Depois, validar a arquitetura com um pequeno protótipo de autenticação, navegação, tema
 e sincronização antes de ampliar o escopo.




                                            Documento de trabalho • versão 1.0 • 13