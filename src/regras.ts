import type { Pessoa } from "./tipos.ts"


export function direitoAMeia (pessoa: Pessoa) {
    if (pessoa.idade >= 60 || pessoa.estudante || pessoa.pcd){
        return true
    }
    return false
}