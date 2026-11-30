import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Movimentacao, MovimentacoesService } from '../services/movimentacoes.service';

@Component({
  selector: 'app-movimentacoes',
  imports: [FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './movimentacoes.html',
  styleUrl: './movimentacoes.css'
})
export class Movimentacoes implements OnInit {
  private api = inject(MovimentacoesService);
  categorias = ['Salário', 'Alimentação', 'Transporte', 'Moradia', 'Lazer', 'Outros'];
  lista: Movimentacao[] = [];
  formulario = this.novoFormulario();
  filtro = '';
  erro = '';
  ocupado = false;
  listaCarregada = false;

  ngOnInit() {
    this.carregar();
  }

  novoFormulario(): Movimentacao {
    return { descricao: '', tipo: 'Receita', categoria: '', data: '', valor: 0 };
  }

  carregar() {
    this.ocupado = true;
    this.erro = '';
    this.api.listar().subscribe({
      next: itens => {
        this.lista = itens;
        this.listaCarregada = true;
        this.ocupado = false;
      },
      error: () => {
        this.listaCarregada = false;
        this.mostrarErro('Não foi possível carregar a lista. Confira se a API está ligada e clique em Atualizar.');
      }
    });
  }

  get listaFiltrada() {
    if (!this.filtro) return this.lista;
    return this.lista.filter(item => item.categoria === this.filtro);
  }

  get saldo() {
    let centavos = 0;
    for (const item of this.lista) {
      const valor = Math.round(item.valor * 100);
      if (item.tipo === 'Receita') centavos += valor;
      else centavos -= valor;
    }
    return centavos / 100;
  }

  editar(item: Movimentacao) {
    this.formulario = { ...item };
    this.erro = '';
  }

  limpar() {
    this.formulario = this.novoFormulario();
    this.erro = '';
  }

  salvar() {
    if (!this.formulario.descricao.trim()) {
      this.mostrarErro('Preencha a descrição da movimentação.');
      return;
    }
    const id = this.formulario._id;
    const pedido = id ? this.api.atualizar(id, this.formulario) : this.api.criar(this.formulario);
    this.ocupado = true;
    pedido.subscribe({
      next: () => {
        this.limpar();
        this.filtro = '';
        this.carregar();
      },
      error: resposta => this.mostrarErro(resposta.error?.erro || 'Não foi possível salvar. Confira se a API está ligada.')
    });
  }

  excluir(item: Movimentacao) {
    if (!item._id || !window.confirm('Excluir "' + item.descricao + '"?')) return;
    this.ocupado = true;
    this.api.excluir(item._id).subscribe({
      next: () => {
        if (item._id === this.formulario._id) this.limpar();
        this.carregar();
      },
      error: resposta => this.mostrarErro(resposta.error?.erro || 'Não foi possível excluir. Confira se a API está ligada.')
    });
  }

  mostrarErro(mensagem: string) {
    this.erro = mensagem;
    this.ocupado = false;
  }
}
