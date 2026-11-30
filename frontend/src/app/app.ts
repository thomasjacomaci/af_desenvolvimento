import { Component } from '@angular/core';
import { Movimentacoes } from './movimentacoes/movimentacoes';

@Component({
  selector: 'app-root',
  imports: [Movimentacoes],
  template: '<app-movimentacoes />'
})
export class App {}
