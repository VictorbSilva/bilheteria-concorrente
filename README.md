# Bilheteria concorrente

Projeto final de Paradigmas de Linguagens de Programação. Enunciado completo no Blackboard.

Os arquivos de `src/` que vocês escrevem já existem, vazios; o `tipos.ts` e o `servidor.ts` vêm prontos. O que vai em cada um está no passo
indicado do enunciado:

| Arquivo | Passo do enunciado |
| :--- | :--- |
| `src/tipos.ts` (pronto) | 1: os tipos |
| `src/regras.ts` | 2: meia-entrada |
| `src/preco.ts` | 3: preço (funcional) |
| `src/dominio.ts` | 4: evento e erros (orientado a objetos) |
| `src/bilheteria.ts` | 5: a venda, onde a concorrência aparece |
| `src/servidor.ts` (pronto) e `src/main.ts` | 6: ligar o servidor |

Não alterem `src/pagamento.ts`, `src/servidor.ts`, `src/bench.ts` nem `testes/`: a correção usa os originais.

Para começar, sigam o `GUIA.md`. Depois dele, os comandos são:

```bash
npm install
npm test          # correção automática: mostra os pontos
npm start         # serviço em http://localhost:3000
npm run bench     # com o serviço no ar: 200 pedidos simultâneos no evento 1, dois por poltrona
```

Exemplo de pedido:

```bash
curl -X POST localhost:3000/reservas -H 'Content-Type: application/json' \
  -d '{"eventoId":1,"ingressos":[{"nome":"Ana","idade":20,"estudante":true,"pcd":false,"poltrona":7}]}'
```

---

## Preencham (avaliado no vídeo)

**Link do vídeo:** [Assistir à apresentação](https://youtu.be/sdTASabqZOs)

### Integrantes

| Nome | Usuário do GitHub | Parte principal |
| :--- | :--- | :--- |
| Victor Gabriel Basilio e Silva | VictorbSilva | Desenvolvimento individual de todas as etapas propostas: regras de meia-entrada, cálculo de preços, domínio, bilheteria, inicialização do servidor e documentação; validação com testes e bench. |

### Decisões

1. **Concorrência.** Como vocês garantem que duas pessoas não ficam com a mesma poltrona? Onde estava o
   `await` perigoso?

   Reservamos as poltronas antes do `await` para garantir que, caso uma poltrona já esteja reservada, o usuário não tenha seu dinheiro descontado antes de o sistema alertar que ela não está mais disponível. Antes do `await`, o sistema valida o pedido e marca as poltronas como ocupadas. Se alguma já estiver reservada, o pedido é recusado antes da cobrança.

   Durante o `await`, o Node pode atender outros pedidos enquanto espera a operadora. Como as poltronas já estão marcadas, outros usuários não conseguem comprá-las. Com um `await` de pagamento antes da reserva, vários usuários poderiam ser cobrados pela mesma poltrona. Só após o retorno do pagamento descobririam que apenas um deles poderia ocupá-la.

   Depois do `await`, se o pagamento for aprovado, o sistema gera o comprovante e mantém as poltronas ocupadas. Se o pagamento falhar ou ultrapassar o tempo limite, as poltronas são liberadas e o pedido recebe um erro de pagamento.

2. **OO.** O que o `Evento` esconde e por quê? Por que o `reservar` é tudo ou nada? Por que os erros são uma hierarquia de classes?

   O `#` permite que apenas a classe acesse diretamente a lista de poltronas ocupadas. Isso impede que qualquer outra parte do código altere essa lista sem passar pelas validações de `reservar` e `liberar`, mantendo o controle da venda das poltronas. O getter `disponivel` permite consultar quantas restam sem expor a lista.

   O "tudo ou nada" de `reservar` impede que um pedido de mais de uma poltrona seja concluído parcialmente. Todas precisam estar livres e ser válidas antes de qualquer uma ser marcada. Se a poltrona 2 fosse marcada e só depois fosse descoberto que a 5 já estava ocupada, o pedido seria recusado antes do pagamento, mas a 2 ficaria ocupada sem a compra ter sido concluída.

   A hierarquia aumenta a legibilidade do código e facilita a manutenção ao centralizar a mensagem e o status em uma classe base. As classes específicas permitem identificar qual problema ocorreu. O servidor consegue reconhecer todos como `ErroDeNegocio` e devolver o status correspondente, sem repetir o tratamento para cada classe.

3. **Funcional.** O que ganhamos com `preco.ts` puro? Como vocês testariam ele sem subir o servidor?

   Com os mesmos dados e a mesma regra de meia, espero resultados iguais, independentemente da quantidade de vezes que as funções forem chamadas. Elas calculam os valores sem alterar as pessoas ou os ingressos recebidos, o que facilita entender e testar o resultado.

   Para testar sem subir o servidor, podemos chamar as funções diretamente e comparar o retorno com o valor esperado. Por exemplo, uma meia de um ingresso de R$ 80 deve custar R$ 40, e uma taxa de 10% sobre R$ 100 deve resultar em R$ 110. Isso também ajuda a cobrir casos de borda, como arredondamentos e uma lista vazia de ingressos, antes de descobrir o erro em produção.

4. **Se fosse em outro paradigma.** Escolham uma das partes e expliquem como ficaria em outro
   paradigma, e se ficaria melhor ou pior.

   O cálculo dos preços poderia ser feito de forma imperativa, percorrendo as pessoas com `for`, adicionando os ingressos com `push` e somando os valores em uma variável.

   Considero `map` e `reduce` mais legíveis nesse caso porque deixam explícito que estamos transformando uma lista e acumulando um resultado, além de evitar laços e atribuições espalhados pelo arquivo. A vantagem não está só na redução de linhas. As duas formas podem percorrer os dados em tempo linear, mas o desempenho exato depende da implementação e não foi medido nesta comparação. Prefiro a versão funcional pela clareza e por não alterar os dados recebidos.

5. **Concorrente × paralelo.** O Node roda o JavaScript numa linha só: os pedidos de vocês são
   concorrentes, não paralelos. O que mudaria se a venda rodasse em vários núcleos ao mesmo tempo?

   Em uma única instância, reservar antes do `await` impede que duas pessoas comprem a mesma poltrona. Quem o sistema processar primeiro fica com a reserva; quem não conseguiu não tem seu dinheiro debitado e pode escolher outra. Enquanto um pedido espera o pagamento, o Node pode atender os outros.

   Se a venda rodasse em várias instâncias em núcleos diferentes, cada uma teria sua própria memória e poderia enxergar a mesma poltrona como livre. Reservar antes do `await` em cada instância não seria suficiente. Seria necessário compartilhar o controle, por exemplo em um banco de dados, e fazer a verificação e a reserva como uma operação atômica. Isso não significa executar literalmente no mesmo instante, mas garantir que outra operação não consiga reservar a mesma poltrona entre a verificação e a gravação. Uma consulta e uma gravação separadas ainda permitiriam duas vendas; com essa garantia, apenas uma reserva seria confirmada e a outra seria recusada antes da cobrança.

### Resultados do bench

| Cenário | Pedidos | Tempo (ms) | Vendidos | Poltrona ocupada | Falha de pagamento |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Padrão (`main.ts`) | 200 | 200 | 91 | 100 | 9 |

O bench ocupa as poltronas do evento 1: para rodar de novo, parem o `npm start` (Ctrl+C) e subam outra
vez.

O que os números mostram:

Dos 200 pedidos, com 200 ms de tempo de conclusão, foram vendidas 91 poltronas, sem vender a mesma duas vezes. As 100 respostas de "poltrona ocupada" significam que o sistema barra tentativas de reserva em cima de uma poltrona já reservada, antes de cobrar o usuário. Das 100 tentativas de pagamento, 9 falharam, um resultado próximo dos 10% de probabilidade de falha configurados em `taxaDeFalha: 0.1`. Essa probabilidade não exige exatamente 10 falhas em cada execução, então o resultado pode variar. Com essas falhas, 9 poltronas foram liberadas e ficaram disponíveis novamente. O tempo de conclusão é compatível com os pagamentos sendo aguardados de forma concorrente, sem um pedido precisar esperar pelo pagamento de outro.
