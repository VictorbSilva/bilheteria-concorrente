import { Evento } from "./dominio.ts";
import { criarBilheteria } from "./bilheteria.ts";
import { criarPagamentoFalso } from "./pagamento.ts";
import { criarServidor } from "./servidor.ts";

const eventos: Evento[] = [new Evento(1, "Festival", 80, 100), new Evento(2, "Aniversário da Cidade", 40, 300), new Evento(3, "Show Internacional", 89.9, 260)];

const pagar = criarPagamentoFalso({
    latenciaMs: 80,
    taxaDeFalha: 0.1
})

const bilheteria = criarBilheteria({ eventos: eventos, pagar: pagar, limitePagamentoMs: 500});

criarServidor(bilheteria).listen(3000);