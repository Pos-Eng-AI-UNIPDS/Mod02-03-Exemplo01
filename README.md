# 🎬 Sistema de Recomendação de Filmes com TensorFlow.js

![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=black)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-4.22.0-FF6F00?logo=tensorflow&logoColor=white)
![Web Workers](https://img.shields.io/badge/Web%20Workers-Browser-blue)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)

**Variação didática** do [Mod02-03-Exemplo01 original](https://github.com/Pos-Eng-AI-UNIPDS/Mod02-03-Exemplo01). A versão da `main` recomenda **produtos de e-commerce**; esta versão recomenda **filmes**. A intenção é comparar os códigos e aprender o que depende dos dados e o que pertence à arquitetura de um sistema de recomendação.

> **Importante:** esta é uma demonstração educacional com **30 filmes, 30 perfis fictícios e curtidas simuladas**. Não é um serviço comercial, nem um recomendador validado em dados reais.

## 📚 Funcionalidades

- Catálogo de 30 filmes, com **nome, gêneros, ano e duração**.
- 30 espectadores de exemplo, com **gênero favorito, década favorita, duração preferida e filmes curtidos**.
- Perfil de **usuário novo sem histórico**. Altere suas preferências e solicite recomendações.
- Treinamento supervisionado automático ao carregar a aplicação, além do botão **Treinar novamente**.
- Rede neural TensorFlow.js com camadas **128 → 64 → 32 → 1**, processada em **Web Worker**.
- Recomendações com pontuações ordenadas e exclusão dos filmes já curtidos.
- Curtir/descurtir filmes e observar a mudança nas recomendações. Para ensinar novas interações ao modelo, **retreine**.
- Armazenamento temporário em `sessionStorage` e métricas de treinamento com TensorFlow.js Vis.
- Testes locais das transformações de dados com `node --test`.

## 🚀 Como executar

Requer Node.js e npm. As bibliotecas TensorFlow.js e TensorFlow.js Vis são baixadas de CDNs durante a execução no navegador, então é necessário ter acesso à internet.

```bash
npm install
npm start
```

Acesse **http://localhost:3000**. O script `start` usa BrowserSync com a raiz do projeto, compatível com PowerShell no Windows.

### Experimento 1 — Usuário sem histórico

1. Selecione **Usuário novo (sem histórico)** (já é o padrão).
2. Aguarde a mensagem **Modelo treinado**. O treinamento ocorre automaticamente.
3. Clique em **Recomendar filmes** ou observe o ranking carregado automaticamente.
4. Altere **Gênero favorito** de `Ficção científica` para `Animação` e **Década favorita** de `2010` para `2020`.
5. Compare as posições dos filmes e suas pontuações. O usuário novo **não precisa ter curtidas** para ser representado numericamente.

### Experimento 2 — Aprender com interações

1. Escolha um usuário de exemplo.
2. Curta um filme ou remova um de seus filmes curtidos.
3. Clique em **Treinar novamente** para usar o histórico atualizado como rótulo supervisionado.
4. Compare os resultados e os gráficos (loss/acurácia) de treinamento.

**Observação:** apenas mudar as preferências de um usuário novo permite novas previsões com o mesmo modelo. Se alterar os dados de usuários usados no treinamento e quiser que o modelo aprenda essas alterações, é necessário treinar novamente.

### Testes sem navegador

```bash
npm test
```

Os testes verificam referências entre usuários e filmes, normalização, dimensões dos vetores, compatibilidade de gênero/década/duração e rótulos supervisionados. **Não** executam o treinamento TensorFlow.js no navegador.

## 🧠 Como o modelo aprende

O treinamento usa **perfis com curtidas**. Para cada espectador, são criados exemplos de pares `(usuário, filme)`:

- **1 (positivo):** o usuário curtiu o filme.
- **0 (negativo sintético):** filme não curtido, amostrado do catálogo. Isso é uma simplificação didática — não significa que o usuário não gosta desse filme.

As entradas são transformadas em números:

| Informação | Usuário | Filme | Codificação |
|---|---|---|---|
| Gênero | `favoriteGenre` | `genres[]` | one-hot / multi-hot |
| Época | `preferredDecade` | `year` | normalização entre 0 e 1 |
| Duração | `preferredDuration` | `duration` | minutos preferidos e minutos reais normalizados |
| Compatibilidade | — | — | três sinais extras (gênero, década e duração coincidem?) |
| Histórico | `likedMovieIds[]` | — | **somente rótulo** de treino, não atributo de entrada |

Exemplo de um novo usuário:

```json
{
  "id": 99,
  "name": "Usuário novo (sem histórico)",
  "favoriteGenre": "Ficção científica",
  "preferredDecade": 2010,
  "preferredDuration": "longo",
  "likedMovieIds": []
}
```

O vetor do usuário é concatenado ao vetor do filme e aos três sinais de compatibilidade. Essa entrada alimenta uma rede `Dense(128, relu) → Dense(64, relu) → Dense(32, relu) → Dense(1, sigmoid)` treinada com `adam` e `binaryCrossentropy` por **70 épocas**. O resultado é uma **pontuação aprendida de ordenação**, não uma probabilidade calibrada de satisfação.

O treinamento usa 30 × 4 = **120 interações positivas** e, por padrão, duas amostras negativas para cada uma: **360 pares**. Esse total pode mudar se os usuários curtirem/descurtirem filmes.

### Por que o novo usuário recebe sugestões?

O usuário novo não tem rótulos de treino, mas informa **preferências explícitas**. `encodeUser()` transforma essas preferências no mesmo espaço numérico usado para os 30 perfis de treinamento. O modelo estima uma pontuação para cada par `(usuário novo, filme)` e ordena os resultados. Esse é um exemplo simples de **cold start** baseado em atributos.

## 🏗️ Estrutura

```text
Mod02-03-Exemplo01/
├── .vscode/tasks.json
├── data/
│   ├── movies.json                 # antes: products.json
│   └── users.json                  # preferências + likedMovieIds
├── src/
│   ├── controller/
│   │   ├── ModelTrainingController.js
│   │   ├── MovieController.js       # antes: ProductController
│   │   ├── TFVisorController.js
│   │   ├── UserController.js
│   │   └── WorkerController.js
│   ├── events/
│   │   ├── constants.js
│   │   └── events.js
│   ├── model/
│   │   └── features.js             # codificação numérica, testável isoladamente
│   ├── service/
│   │   ├── MovieService.js          # antes: ProductService
│   │   └── UserService.js
│   ├── view/
│   │   ├── templates/
│   │   │   ├── liked-movie.html     # antes: past-purchase.html
│   │   │   └── movie-card.html      # antes: product-card.html
│   │   ├── ModelTrainingView.js
│   │   ├── MovieView.js             # antes: ProductView
│   │   ├── TFVisorView.js
│   │   ├── UserView.js
│   │   └── View.js
│   ├── workers/
│   │   └── modelTrainingWorker.js
│   └── index.js
├── tests/
│   └── features.test.mjs
├── index.html
├── style.css
├── package.json
└── GUIA_COMPARACAO.md
```

## 🔍 Comparação com a versão original

Veja o documento **[GUIA_COMPARACAO.md](./GUIA_COMPARACAO.md)**. Ele traz uma tabela de mapeamento de arquivos, as alterações na representação de dados, as partes da rede neural que permaneceram iguais, limitações e uma sequência sugerida de leitura.

## ⚠️ Limitações do experimento

- Os 30 perfis e curtidas foram criados como exemplos; o modelo pode simplesmente aprender tendências artificiais dos dados.
- Filmes **não curtidos** não são necessariamente **rejeitados**. Para aplicações reais, colete likes/dislikes e avaliações explícitas.
- A acurácia mostrada é medida nos próprios dados de treinamento; não demonstra capacidade de generalização.
- As pontuações variam entre execuções, pois não há semente fixa. O modelo fica apenas na memória da aba e é treinado novamente na inicialização.
- Um produto real exigiria dataset mais amplo, avaliação em usuários separados, regras de diversidade e monitoramento de vieses.

## 🌿 Publicar em branch separada

O nome sugerido é **`feat/recomendacao-filmes`**. Se estiver usando o pacote de arquivos disponibilizado, siga a seção *Publicação* de `GUIA_COMPARACAO.md`. Não é necessário alterar a branch `main`.
