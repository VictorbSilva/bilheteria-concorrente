import type {Comprovante, ConfigBilheteria, EventoInfo, Pedido} from "./tipos.ts";
import {DadosInvalidosErro, NaoEncontradoErro, PagamentoErro} from "./dominio.ts";
import {calcularTotal, montarIngressos} from "./preco.ts";
import {direitoAMeia} from "./regras.ts";

export class Bilheteria {
    #eventos: ConfigBilheteria["eventos"];
    #pagar: ConfigBilheteria["pagar"];
    #limitePagamentoMs: ConfigBilheteria["limitePagamentoMs"]
    #reservaId: number = 0
    constructor(config: ConfigBilheteria) {
    this.#eventos = config.eventos;
    this.#pagar = config.pagar;
    this.#limitePagamentoMs = config.limitePagamentoMs;
    }
    listarEventos(): EventoInfo[] {
        return this.#eventos.map(evento => {
            return evento.info()
        })
    }
    async reservar(pedido: Pedido): Promise<Comprovante> {
        if (!pedido.ingressos || pedido.ingressos.length === 0) {
            throw new DadosInvalidosErro("ingressos inexistentes.")
        }
        const evento = this.#eventos.find(evento => pedido.eventoId === evento.id)
        if (!evento) {
            throw new NaoEncontradoErro("Evento não encontrado.")
        }
        const poltronas = pedido.ingressos.map((pessoa) => {
            return pessoa.poltrona
        })
        evento.reservar(poltronas)

        const ingressos = montarIngressos(evento.preco, pedido.ingressos, direitoAMeia)

        const total = calcularTotal(ingressos)

        try{
            await comTempoLimite(this.#pagar(total), this.#limitePagamentoMs)
        } catch {
            evento.liberar(poltronas)
            throw new PagamentoErro("Erro no pagamento. Poltrona liberada.")
        }

        this.#reservaId += 1

        return {
            reservaId: this.#reservaId,
            eventoId: evento.id,
            ingressos: ingressos,
            total: total
        }
    }
}

export function criarBilheteria(config: ConfigBilheteria): Bilheteria {
    return new Bilheteria(config)
}

function comTempoLimite<T>(promessa: Promise<T>, ms: number): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const limite = new Promise<never>((_, rejeitar) => {
        timer = setTimeout(() => rejeitar(new Error("tempo esgotado")), ms);
    });

    return Promise.race([promessa, limite])
        .finally(() => clearTimeout(timer));
}