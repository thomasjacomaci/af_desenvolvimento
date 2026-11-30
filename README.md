# Gestor financeiro pessoal

Aplicação de uma página para cadastrar receitas e despesas, consultar as movimentações, editar, excluir e filtrar por categoria. O saldo geral soma as receitas e desconta as despesas. O filtro muda apenas a lista.

## 1. Preparar o notebook

1. Extraia o ZIP. No VS Code, use **Arquivo → Abrir Pasta** e selecione a pasta `Gestor_Financeiro`. Você verá `backend`, `frontend` e este `README.md` lado a lado.
2. Abra **Terminal → Novo Terminal**. No Windows, os comandos abaixo usam o **Prompt de Comando**. Para escolhê-lo, clique na seta ao lado do **+** do terminal.
3. Digite `node -v` e `npm -v`. Se já tiver Node 24.x, pode continuar. Se precisar instalar, escolha **Node.js 24 LTS** e o instalador do Windows (.msi). Reabra o VS Code após instalar. O npm vem junto com o Node, e o projeto instala o Angular CLI na própria pasta. [Download do Node.js](https://nodejs.org/en/download) · [Compatibilidade do Angular](https://angular.dev/reference/versions)

## 2. Criar o banco no MongoDB Atlas

O Atlas hospeda o MongoDB. O Angular e a API vão rodar no notebook, e a API vai usar a internet para gravar os dados no Atlas. Para essa opção, você só precisa do navegador e do Node.js.

1. Entre no Atlas, crie sua conta e abra um projeto. Em **Overview** ou **Database → Clusters**, clique em **Create**. Escolha **Free (M0)**, uma região disponível e um nome, por exemplo `Cluster0`. Confirme em **Create**. O *cluster* é o ambiente onde o seu banco vai ficar. [Abrir MongoDB Atlas](https://cloud.mongodb.com/) · [Guia do cluster gratuito](https://www.mongodb.com/pt-br/docs/atlas/tutorial/deploy-free-tier-cluster/)
2. No assistente de conexão, escolha autenticação por senha e crie um **usuário de banco de dados**, por exemplo `aluno`. Guarde a senha desse usuário. A conta que você usou para abrir o site e o usuário que a aplicação usa para gravar dados são cadastros distintos. Se o assistente já fechou, procure **Database Access / Database Users**. O usuário precisa de leitura e escrita no banco `gestor_financeiro`.
3. Em **Network Access / IP Access List**, clique em **Add IP Address → Add My Current IP Address** e confirme. Isso autoriza a conexão da sua rede. Se for apresentar no Wi-Fi da faculdade, repita esse passo conectado lá.
4. Volte ao cluster e clique em **Connect → Drivers**. Escolha **Node.js** e copie a **string de conexão**, a linha que começa com `mongodb+srv://`. Esse é o endereço que o Mongoose vai usar. [Conexão pelo driver Node.js](https://www.mongodb.com/pt-br/docs/drivers/node/current/get-started/)

## 3. Configurar e ligar a API

No terminal aberto na pasta `Gestor_Financeiro`, rode estes comandos na primeira vez.

```bat
cd backend
copy .env.example .env
npm install
```

No explorador de arquivos do VS Code, abra **backend/.env**. Depois de `MONGODB_URI=`, cole a linha **inteira** que você copiou do seu cluster. Troque `<db_password>` pela senha do **usuário do banco**, retirando também os sinais `<` e `>`. Se aparecer `<db_username>`, troque pelo nome desse usuário. Mantenha o endereço e as opções fornecidos pelo seu Atlas. O arquivo terá este formato, com seus dados no lugar do exemplo.

```dotenv
MONGODB_URI=mongodb+srv://USUARIO:SENHA@SEU-CLUSTER.mongodb.net/?retryWrites=true&w=majority
PORT=3000
```

Se a senha contiver um caractere reservado, escreva-o na forma codificada **apenas na URL**. Por exemplo, um `@` dentro da senha vira `%40` e um `#` vira `%23`. O `@` que separa a senha do endereço do cluster continua como veio. Salve o arquivo com **Ctrl+S**. O nome do banco já está definido no `server.js`. [Caracteres reservados na conexão](https://www.mongodb.com/pt-br/docs/manual/reference/connection-string-options/)

Inicie a API no mesmo terminal de `backend`.

```bat
npm start
```

Quando a conexão funcionar, aparecerá `Conectado ao MongoDB. Banco: gestor_financeiro`, seguido do endereço da API. Abra a rota de listagem no navegador. Em um banco novo, você verá `[]`, uma lista vazia em JSON. Deixe esse terminal aberto. [Abrir a lista da API](http://localhost:3000/movimentacoes)

## 4. Ligar o Angular

Abra **um segundo terminal** no VS Code, começando na pasta `Gestor_Financeiro`, e inicie o frontend.

```bat
cd frontend
npm install
npm start
```

Quando o Angular informar que iniciou, abra a aplicação. Os dois terminais precisam continuar abertos durante o uso. [Abrir gestor financeiro](http://localhost:4200)

Da segunda vez em diante, basta abrir um terminal em `backend` e outro em `frontend` e rodar `npm start` em cada um. Para parar, pressione **Ctrl+C** em cada terminal.

## 5. Testar e explicar na apresentação

Com o banco inicialmente vazio, escolha uma data válida para cada registro e siga o roteiro.

| Ação na tela | O que deve aparecer |
| --- | --- |
| Cadastre “Bolsa de estágio”, tipo Receita, categoria Salário, valor 1200 | Uma linha e saldo de R$ 1.200,00 |
| Cadastre “Almoço”, tipo Despesa, categoria Alimentação, valor 25,50 | Duas linhas com cores de categoria diferentes e saldo de R$ 1.174,50 |
| Filtre por Alimentação | Apenas “Almoço” aparece. O saldo geral continua em R$ 1.174,50 |
| Clique em Editar no almoço, mude o valor para 30 e salve | Saldo de R$ 1.170,00 |
| Aperte F5 | As duas movimentações continuam na lista |
| No Atlas, abra **Data Explorer** ou **Browse Collections**, selecione o banco `gestor_financeiro`, a coleção `movimentacoes` e a aba **Documents** | Atualize a consulta para ver cada lançamento como um documento, com descrição, tipo, categoria, data, valor e `_id` |
| Volte ao Angular, clique em Excluir no almoço e confirme | Resta a bolsa de estágio e o saldo volta a R$ 1.200,00 |

**O que acontece quando você clica em Cadastrar?** O componente lê o formulário. O serviço Angular envia os campos em JSON para a API usando `POST /movimentacoes`. A API usa o modelo do Mongoose para validar e gravar o documento no MongoDB. Ela devolve o documento com seu `_id`. O Angular consulta a lista novamente e recalcula o saldo. O MongoDB armazena os registros mesmo depois que você fecha o navegador ou a API.

**Como apresentar.** Comece explicando o problema de acompanhar entradas e saídas. Faça o teste da tabela e mostre o mesmo lançamento na tela e no Atlas. Para encerrar, conte uma dificuldade que você realmente encontrou ao configurar ou testar o projeto e como verificou que ela foi resolvida. [Consultar documentos no Atlas](https://www.mongodb.com/docs/atlas/atlas-ui/documents/)

## Onde olhar no código

| Arquivo | O que faz |
| --- | --- |
| `backend/server.js` | Conecta com `mongoose.connect`, define os campos e implementa as rotas |
| `frontend/src/app/app.config.ts` | Disponibiliza o `HttpClient` ao Angular e configura a formatação brasileira |
| `frontend/src/app/services/movimentacoes.service.ts` | Faz GET para listar, POST para cadastrar, PUT para editar e DELETE para excluir |
| `frontend/src/app/movimentacoes/movimentacoes.ts` | Lê o formulário, chama o serviço, filtra a lista e calcula o saldo |
| `frontend/src/app/movimentacoes/movimentacoes.html` | Mostra os campos com `ngModel` e a lista com `@for` e `@if` |
| `frontend/src/app/movimentacoes/movimentacoes.css` | Define o visual e as cores das categorias |

## Se algo der errado

| O que apareceu | O que conferir |
| --- | --- |
| O terminal diz que não reconhece `node` ou `npm` | Instale o Node.js 24 e reabra o VS Code |
| O npm pede um `package.json` | Confira a pasta do terminal. Cada `npm install` ou `npm start` deve rodar dentro de `backend` ou de `frontend` |
| `Falha na conexão com o MongoDB` | Confira o nome do arquivo `backend/.env`, o endereço copiado, a senha do usuário do banco, o IP autorizado e se o cluster está ativo. Depois de alterar o arquivo, rode `npm start` de novo no backend |
| O Angular abre, mas a lista mostra um erro | Abra `http://localhost:3000/movimentacoes`. Quando a API responder, volte para `http://localhost:4200` e clique em **Atualizar** |
| O Atlas mostra outro banco ou uma lista vazia | Salve uma movimentação pela tela e atualize **Data Explorer → gestor_financeiro → movimentacoes** no mesmo cluster que está no `.env` |

Se você **já usa MongoDB Community local** com a configuração padrão, pode apontar `MONGODB_URI` para `mongodb://127.0.0.1:27017` em vez de configurar o Atlas. Nesse caso o serviço MongoDB precisa estar iniciado no notebook. Os demais passos da aplicação são os mesmos.

## Entregar no GitHub

Além da apresentação em aula, o enunciado pede um repositório no GitHub. Para usar os comandos abaixo, você precisa do Git e de uma conta no GitHub. Crie um repositório vazio chamado `gestor-financeiro`. No VS Code, abra um terminal na pasta `Gestor_Financeiro`, que contém os dois projetos. [Git para Windows](https://git-scm.com/downloads/win) · [Criar repositório](https://github.com/new)

```bat
git init -b main
git add .
git status --short
```

Na lista de arquivos para o primeiro commit, confira que aparecem `backend/.env.example` e os códigos de `backend` e `frontend`. O `.gitignore` mantém o `backend/.env` com a senha e as pastas `node_modules` fora do repositório. Substitua `SEU_USUARIO` na URL abaixo pelo seu usuário do GitHub antes de executar os comandos.

```bat
git commit -m "Gestor financeiro pessoal"
git remote add origin https://github.com/SEU_USUARIO/gestor-financeiro.git
git push -u origin main
```

Abra o repositório pelo navegador, confira se as duas pastas estão lá e entregue o link ao professor. Se optar por um repositório privado, conceda acesso ao professor.
