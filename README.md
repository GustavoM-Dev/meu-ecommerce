# JKJ Componentes Eletrônicos: loja virtual

Loja virtual da **JKJ Componentes Eletrônicos**, com venda de componentes eletrônicos e serviços técnicos sob orçamento (automação residencial, Arduino e eletricista).

## Tecnologias

- **Node.js 26** (LTS)
- **Express 5**
- **EJS**: views renderizadas no servidor
- **Sequelize 6**: ORM
- **MySQL 8**: acessado pelo driver `mysql2`
- **Frontend:** HTML, CSS e JavaScript puros (sem frameworks nem bibliotecas externas)

## Requisitos

- Node.js 26
- MySQL 8 com o banco `jkj_loja` já criado. O banco é gerenciado pelo **MySQL Workbench** (veja [Decisões técnicas](#decisões-técnicas-importantes)).

## Como instalar e rodar

1. Clone o repositório e entre na pasta:

   ```bash
   git clone <url-do-repositorio>
   cd <pasta-do-projeto>
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Copie o arquivo de exemplo de variáveis de ambiente e preencha os valores:

   ```bash
   cp .env.example .env
   ```

   No Prompt de Comando do Windows use `copy .env.example .env`.

4. Inicie o servidor:

   ```bash
   npm run dev   # desenvolvimento: reinicia sozinho ao salvar arquivos (node --watch)
   npm start     # execução normal
   ```

   Os dois comandos carregam o `.env` com `node --env-file=.env`. O site fica em `http://localhost:<PORT>` (padrão: 3000).

## Variáveis de ambiente

| Variável | Significado |
|---|---|
| `NODE_ENV` | Ambiente de execução (`development` ou `production`). Em `development` as consultas SQL aparecem no console. Padrão: `development`. |
| `PORT` | Porta em que o servidor HTTP escuta. Padrão: `3000`. |
| `DB_HOST` | Endereço do servidor MySQL. **Obrigatória.** |
| `DB_PORT` | Porta do MySQL (normalmente `3306`). **Obrigatória.** |
| `DB_USER` | Usuário do MySQL usado pela aplicação. **Obrigatória.** |
| `DB_PASSWORD` | Senha desse usuário. **Obrigatória.** |
| `DB_NAME` | Nome do banco de dados (`jkj_loja`). **Obrigatória.** |
| `PAYMENT_API_KEY` | Chave da API do gateway de pagamento. Reservada para uso futuro; o código ainda não a utiliza. |
| `JWT_SECRET` | Segredo para assinar tokens JWT. Reservada para uso futuro; o código ainda não a utiliza. |

Se alguma variável obrigatória estiver ausente, a aplicação não inicia e informa quais faltam.

> ⚠️ **O arquivo `.env` nunca deve ser versionado.** Ele contém senhas e chaves e já está no `.gitignore`. Versione apenas o `.env.example`, sem valores reais.

## Estrutura de pastas

```
src/
├── config/        # Leitura e validação das variáveis de ambiente e conexão do Sequelize com o MySQL
├── models/        # Models do Sequelize (Product, Category) e suas associações
├── services/      # Regras de negócio e consultas ao banco (ex.: CatalogService)
├── controllers/   # Recebem a requisição, validam parâmetros, chamam o service e renderizam a view
├── routes/        # Definição das rotas e ligação com os controllers
├── views/         # Templates EJS
│   ├── pages/     #   uma view por página
│   └── partials/  #   trechos reutilizáveis (head, header, footer, card de produto, paginação)
├── public/        # Arquivos estáticos servidos na raiz do site (css/, js/, img/)
├── utils/         # Funções auxiliares (conversão de valores monetários, validação de parâmetros)
├── app.js         # Configuração do Express (EJS, estáticos, middlewares, 404 e erros)
└── server.js      # Conecta ao banco e inicia o servidor
```

## Arquitetura

O projeto segue o padrão **MVC com camada de services**:

```
Rota → Controller → Service → Model → View
```

1. A **rota** (`routes/`) recebe a URL e chama o controller.
2. O **controller** valida os parâmetros da requisição (slug, página), chama o service e decide a resposta (view, 400 ou 404).
3. O **service** contém a regra de negócio: monta as consultas, faz a paginação e prepara os dados para exibição (ex.: preço formatado).
4. O **model** (Sequelize) representa as tabelas do MySQL.
5. A **view** (EJS) apenas exibe os dados recebidos.

## Rotas disponíveis

| Método | Rota | Descrição |
|---|---|---|
| GET | `/` | Página inicial |
| GET | `/produtos` | Lista de produtos, paginada (`?pagina=N`) |
| GET | `/categorias/:slug` | Produtos de uma categoria e das suas subcategorias, paginada (`?pagina=N`) |
| GET | `/produtos/:slug` | Página de um produto |

### Páginas do frontend

| View | Rota | Situação |
|---|---|---|
| `pages/home.ejs` | `GET /` | Funcionando |
| `pages/products.ejs` | `GET /produtos` e `GET /categorias/:slug` | Funcionando |
| `pages/product.ejs` | `GET /produtos/:slug` | Funcionando (o formulário "Adicionar ao carrinho" depende de `POST /carrinho/itens`, ainda não criada) |
| `pages/services.ejs` | `GET /servicos` | View pronta, rota ainda não criada |
| `pages/about.ejs` | `GET /sobre` | View pronta, rota ainda não criada |
| `pages/contact.ejs` | `GET /contato` | View pronta, rota ainda não criada (formulário envia para `POST /contato`) |
| `pages/account.ejs` | `GET /conta` | View pronta, rota ainda não criada (formulários enviam para `POST /conta/entrar`, `POST /conta/cadastrar` e `POST /conta/sair`) |
| `pages/cart.ejs` | `GET /carrinho` | View pronta, rota ainda não criada (formulários enviam para `POST /carrinho/itens/:productId/atualizar` e `/remover`) |

## Decisões técnicas importantes

- **As tabelas são criadas e alteradas apenas pelo MySQL Workbench.** **NUNCA** use `sequelize.sync()`: com `force: true` ele apaga as tabelas e todos os dados. Os models apenas refletem a estrutura que já existe no banco.
- **Valores monetários e quantidades `DECIMAL` são convertidos para inteiros (centésimos)** antes de qualquer cálculo (ex.: `"10.90"` → `1090`), para evitar erros de ponto flutuante. A conversão e a formatação em reais ficam em `src/utils/money.js`.
- **Serviços não entram no carrinho.** Todos são sob orçamento, e a validação é feita no servidor. A tela apenas deixa de oferecer a opção.
- **O preço de serviço é apenas referência interna** e nunca é enviado ao navegador: para `type: "service"`, o backend envia `priceCents`, `priceFormatted` e `isAvailable` como `null`.
- **Vulnerabilidade conhecida no `npm audit`:** o `npm audit` aponta uma vulnerabilidade moderada no pacote `uuid`, dependência interna do Sequelize ([GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq)). Ela afeta apenas as funções v3/v5/v6 quando o chamador informa um buffer, caminho que este projeto não usa. O risco foi avaliado e aceito; reavalie periodicamente com `npm audit`.
  **NÃO execute `npm audit fix --force`**: ele faria downgrade do Sequelize para a versão 3.

## Autor

**Gustavo Marques Moreira** ([GustavoM-Dev](https://github.com/GustavoM-Dev))
