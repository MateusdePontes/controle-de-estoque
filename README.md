# Controle de estoque

Aplicação web para cadastrar categorias e produtos e registrar entradas e saídas, com saldo calculado automaticamente.

![Tela do controle de estoque](controle-estoque/print.png)

## Funcionalidades
- Cadastro, edição e exclusão de categorias, produtos e movimentações
- Entradas e saídas, com bloqueio de saldo negativo
- Saldo automático e alerta de reposição
- Busca por nome e filtros por categoria e situação
- Preço de custo e valor total em estoque

## Tecnologias
| Parte | Tecnologia |
|---|---|
| Interface | HTML e CSS |
| Lógica | JavaScript |
| Armazenamento | `localStorage` do navegador |

## Problemas resolvidos
| Problema | Solução |
|---|---|
| Calcular o saldo à mão | Saldo calculado a partir das movimentações |
| Saída maior que o estoque disponível | Bloqueio de saldo negativo |
| Perceber tarde que um produto está acabando | Alerta de reposição |
| Dificuldade para encontrar produtos | Busca e filtros |
| Não saber quanto há investido em estoque | Valor total calculado pelo preço de custo |

## Como executar
Abra o arquivo `index.html` no navegador. Não há dependências para instalar.

## Limitações
- Os dados ficam apenas no navegador usado, sem sincronização entre dispositivos.
- Limpar os dados do navegador apaga o estoque cadastrado.
