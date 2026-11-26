import type {Ingresso, Pessoa, TipoIngresso} from "./tipos.ts";

export function valorDoIngresso(precoBase: number){
    return function ingressoFinal(tipo: TipoIngresso){
        if (tipo == "meia") return Math.round((precoBase / 2) *100) / 100
        return precoBase;
    };
}

export function aplicarTaxa(percentual: number){
    return function valorComTaxa(valor: number){
        return Math.round((valor + valor * percentual) * 100) / 100;
    }

}

export function calcularTotal(ingressos: Ingresso[]){
    const subtotal = ingressos.reduce((acumulado, ingresso) => {
        return acumulado + ingresso.valor;
    }, 0);
    return aplicarTaxa(0.1)(subtotal);
}


export function montarIngressos(precoBase: number, pessoas: Pessoa[], temDireitoAMeia: (pessoa: Pessoa) => boolean): Ingresso[] {
   return pessoas.map(pessoa => {
        const tipo = temDireitoAMeia(pessoa)? "meia" : "inteira";
        return {
            nome: pessoa.nome,
            poltrona: pessoa.poltrona,
            tipo: tipo,
            valor: valorDoIngresso(precoBase)(tipo),
        }
    })
}