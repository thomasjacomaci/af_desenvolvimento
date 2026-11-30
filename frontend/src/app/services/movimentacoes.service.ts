import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Movimentacao {
  _id?: string;
  descricao: string;
  tipo: string;
  categoria: string;
  data: string;
  valor: number;
}

@Injectable({ providedIn: 'root' })
export class MovimentacoesService {
  private http = inject(HttpClient);
  private url = 'http://localhost:3000/movimentacoes';

  listar() {
    return this.http.get<Movimentacao[]>(this.url);
  }

  criar(item: Movimentacao) {
    return this.http.post<Movimentacao>(this.url, item);
  }

  atualizar(id: string, item: Movimentacao) {
    return this.http.put<Movimentacao>(this.url + '/' + id, item);
  }

  excluir(id: string) {
    return this.http.delete(this.url + '/' + id);
  }
}
