import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import morgan from 'morgan';

const app = express();
app.use(cors({ origin: 'http://localhost:4200' }));
app.use(morgan('dev'));
app.use(express.json());

function dataValida(texto) {
  const dia = new Date(texto + 'T00:00:00Z');
  return !Number.isNaN(dia.getTime()) && dia.toISOString().slice(0, 10) === texto;
}

const categorias = ['Salário', 'Alimentação', 'Transporte', 'Moradia', 'Lazer', 'Outros'];

const esquema = new mongoose.Schema({
  descricao: { type: String, required: true, trim: true },
  tipo: { type: String, required: true, enum: ['Receita', 'Despesa'] },
  categoria: { type: String, required: true, enum: categorias },
  data: { type: String, required: true, validate: dataValida },
  valor: {
    type: Number, required: true, min: 0.01,
    validate: valor => Number.isSafeInteger(Math.round(valor * 100)) && valor === Number(valor.toFixed(2))
  }
}, { versionKey: false });

const Movimentacao = mongoose.model('Movimentacao', esquema, 'movimentacoes');

function dadosDoFormulario(body = {}) {
  const { descricao, tipo, categoria, data, valor } = body;
  return { descricao, tipo, categoria, data, valor };
}

app.get('/', (req, res) => {
  res.json({ mensagem: 'API do gestor financeiro funcionando.' });
});

app.get('/movimentacoes', async (req, res) => {
  const lista = await Movimentacao.find().sort({ data: -1, _id: -1 });
  res.json(lista);
});

app.get('/movimentacoes/:id', async (req, res) => {
  const item = await Movimentacao.findById(req.params.id);
  if (!item) return res.status(404).json({ erro: 'Movimentação não encontrada.' });
  res.json(item);
});

app.post('/movimentacoes', async (req, res) => {
  const novo = await Movimentacao.create(dadosDoFormulario(req.body));
  res.status(201).location('/movimentacoes/' + novo._id).json(novo);
});

app.put('/movimentacoes/:id', async (req, res) => {
  const item = await Movimentacao.findOneAndReplace(
    { _id: req.params.id }, dadosDoFormulario(req.body),
    { returnDocument: 'after', runValidators: true }
  );
  if (!item) return res.status(404).json({ erro: 'Movimentação não encontrada.' });
  res.json(item);
});

app.delete('/movimentacoes/:id', async (req, res) => {
  const item = await Movimentacao.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ erro: 'Movimentação não encontrada.' });
  res.json({ mensagem: 'Movimentação excluída.' });
});

app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));

app.use((erro, req, res, next) => {
  if (erro.name === 'CastError') return res.status(400).json({ erro: 'ID inválido.' });
  if (erro.name === 'ValidationError') {
    return res.status(400).json({ erro: 'Confira os campos, a data e o valor com até duas casas decimais.' });
  }
  if (erro.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido.' });
  res.status(500).json({ erro: 'Não foi possível acessar as movimentações.' });
});

const porta = process.env.PORT || 3000;
mongoose.connect(process.env.MONGODB_URI, { dbName: 'gestor_financeiro', serverSelectionTimeoutMS: 8000 })
  .then(() => {
    console.log('Conectado ao MongoDB. Banco: gestor_financeiro');
    app.listen(porta, '127.0.0.1', () => console.log('API em http://localhost:' + porta));
  })
  .catch(() => {
    console.error('Falha na conexão com o MongoDB. Confira o .env, o usuário, a senha e o IP autorizado.');
    process.exitCode = 1;
  });
