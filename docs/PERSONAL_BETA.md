# Projeto Zero — beta infantil local

**Branch:** `prototype/personal-beta`  
**Versão da beta:** 0.2.0  
**Direção atual:** primeira versão de teste voltada a crianças de até 12 anos, com os recursos principais simples e o lado mais lúdico concentrado no Diário e no Caderno.

## O que está disponível

- Início com resumo de tarefas, agenda e rotinas.
- Agenda semanal e mensal, com criação, edição e exclusão de compromissos.
- Lembretes locais neste aparelho, sujeitos às permissões e limitações do navegador.
- Tarefas com data opcional e marcação de conclusão.
- Rotinas e hábitos com frequências e registros de conclusão.
- Conquistas/metas com progresso manual.
- Diário por data e Caderno livre, com escrita, desenho, colagens e imagens posicionáveis.
- Galeria com **12 desenhos vetoriais originais** para escolher e colorir com o dedo ou uma caneta, tanto no Diário quanto no Caderno. Os traços e a página escolhida são salvos junto do registro e aparecem na impressão em PDF.
- **22 temas visuais**, incluindo Mundo dos Dinossauros, Reino das Princesas, Mundo dos Carros, Astronauta e Fórmula 1.
- Navegação inferior flutuante no celular.
- Área dos responsáveis com barreira local por PIN, backup/restauração, impressão em PDF, lembretes e instalação do PWA.
- Armazenamento local, exportação/importação de backup JSON e cache básico do aplicativo e das ilustrações de colorir.

O módulo Financeiro não aparece na navegação desta versão infantil e não deve ser considerado parte da oferta atual. Alguns campos antigos permanecem no formato de dados para preservar compatibilidade.

## Limitações importantes

Esta é uma beta pessoal para validação, **não está pronta para venda ou para receber dados reais de crianças**.

- Não há cadastro, login, perfis familiares, sincronização entre aparelhos nem conexão com Supabase. Os registros ficam no armazenamento local do navegador.
- Apagar os dados do navegador/aplicativo pode apagar os registros. Fazer backups regularmente é importante.
- O PIN dos responsáveis é apenas uma barreira local contra acesso acidental. Ele não criptografa os registros, não substitui autenticação e não impede alguém com acesso técnico ao aparelho de contornar o bloqueio.
- O PIN não é incluído no backup de dados. Em outro aparelho será necessário configurar um novo PIN.
- Os lembretes são locais e não têm garantia de entrega com o aplicativo/navegador fechado ou suspenso.
- O cache PWA cobre o app shell e as ilustrações locais; isso não equivale a um modo offline completo. Imagens de personagens e fontes externas dependem de conexão e podem não aparecer offline.
- A interface dos temas de personagens consulta imagens em servidores externos. O fato de uma imagem oficial estar acessível por URL não concede licença para uso comercial, redistribuição ou incorporação em um produto pago. Antes de vender, é necessário obter autorização/licença adequada ou substituir essas imagens por arte própria ou material com licença comercial comprovada.
- O site também carrega fontes de serviço externo. Esses pedidos podem transmitir dados técnicos de conexão, como IP e informações do navegador. O conteúdo escrito e as imagens pessoais adicionadas ao Diário/Caderno ficam localmente no funcionamento normal da beta.
- Não há checkout, liberação automática após compra, termos, política de privacidade final, suporte operacional ou infraestrutura de produção.
- A agenda não tem recorrência nem integração com calendários externos. As metas e os hábitos ainda têm funcionalidades simplificadas; o financeiro não faz parte da experiência infantil atual.
- A compilação automatizada verifica se o projeto constrói, mas não substitui testes manuais de interação, acessibilidade, responsividade e restauração em celulares e tablets reais.

## Dados locais e backup

A chave de armazenamento é `projeto-zero:personal-beta:v1`. A área dos responsáveis permite exportar e importar um arquivo JSON. A importação substitui os dados atuais, então deve ser feita somente depois de guardar um backup do aparelho de destino. O PIN é mantido separadamente e não acompanha o arquivo.

## Executar localmente

Requer Node.js 20.19+.

```bash
npm install
npm run dev
```

Para validar a compilação:

```bash
npm run build
```

## Próximas etapas antes de qualquer lançamento

1. Testar no celular e no tablet: criar/editar tarefas e compromissos, usar rotinas, colorir e salvar páginas, exportar PDF e restaurar backups.
2. Revisar acessibilidade, contraste, alvos de toque e estados vazios em cada tema.
3. Resolver a estratégia de privacidade infantil: minimização de dados, avisos aos responsáveis, fornecedores externos, retenção e exclusão.
4. Confirmar licenças de todas as imagens, fontes e demais recursos visuais. Não presumir autorização comercial por serem imagens encontradas em sites oficiais.
5. Definir arquitetura de contas/sincronização e segurança caso o produto precise funcionar em mais de um aparelho.
6. Só depois implementar checkout, concessão de acesso, reembolso, suporte, termos, política de privacidade e ambiente de produção separado.

A branch `prototype/personal-beta` deve continuar separada da `main` até que o escopo e a implementação sejam revisados.
