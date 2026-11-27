import type { EventoInfo } from "./tipos.ts";

export abstract class ErroDeNegocio extends Error{
    status: number;
    constructor(mensagem: string, status: number) {
        super(mensagem);
        this.status = status;
    }
}

export class DadosInvalidosErro extends ErroDeNegocio {
    constructor(mensagem: string){
        super(mensagem, 400)
    }
}

export class NaoEncontradoErro extends ErroDeNegocio {
    constructor(mensagem: string){
        super(mensagem, 404)
    }
}

export class PoltronaOcupadaErro extends ErroDeNegocio {
    constructor(mensagem: string) {
        super(mensagem, 409);
    }
}

export class PagamentoErro extends ErroDeNegocio {
    constructor(mensagem: string) {
        super(mensagem, 502);
    }
}

export class Evento{
    id: number;
    nome: string;
    preco: number;
    capacidade: number;
    #poltronasOcupadas: number[] = [];
    constructor(id: number, nome: string, preco: number, capacidade: number){
    this.id = id;
    this.nome = nome;
    this.preco = preco;
    this.capacidade = capacidade;
    }
    get disponivel(): number{
        return this.capacidade - this.#poltronasOcupadas.length
    }
    info(): EventoInfo{
        return {
            id: this.id,
            nome: this.nome,
            preco: this.preco,
            capacidade: this.capacidade,
            disponivel: this.disponivel,
        }

    }

    reservar(poltronas: number[]): void{
        if (!poltronas.length){
            throw new DadosInvalidosErro("Selecione pelo menos uma poltrona.")
        }
        if (poltronas.some(poltrona => poltrona < 1 || poltrona > this.capacidade)){
            throw new DadosInvalidosErro("Poltrona inválida")
        }
        const poltronasUnicas = new Set(poltronas)
        if (poltronasUnicas.size !== poltronas.length){
            throw new DadosInvalidosErro("Poltronas repetidas")
        }
        if(poltronas.some(poltrona => this.#poltronasOcupadas.includes(poltrona))) {
            throw new PoltronaOcupadaErro("Poltrona ocupada. Selecione uma disponível.")
        }
        this.#poltronasOcupadas.push(...poltronas)
    }

    liberar(poltronas: number[]): void{
        if (poltronas.some(poltrona => !this.#poltronasOcupadas.includes(poltrona))){
            throw new DadosInvalidosErro("Poltrona já desocupada")
        }
       this.#poltronasOcupadas = this.#poltronasOcupadas.filter(poltrona => !poltronas.includes(poltrona))
    }
}