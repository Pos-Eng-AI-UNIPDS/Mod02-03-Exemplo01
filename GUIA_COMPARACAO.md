# Guia de estudo — produtos × filmes

## 1. Objetivo

Comparar o código da `main` (e-commerce) com a variação de recomendação de filmes, isolando duas categorias:

1. **Mudanças de domínio**: quais dados entram no sistema e como representam preferências reais.
2. **Componentes reutilizáveis**: arquitetura da aplicação, eventos, treinamento, inferência e renderização.

## 2. O que mudou, arquivo por arquivo

| Código original (main) | Código desta adaptação | Motivo |
| --- | --- | --- |
| `data/products.json` | `data/movies.json` | Item recomendado passa a ter `genres[]`, `year`, `duration`, no lugar de `category`, `price`, `color`. |
| `data/users.json` | `data/users.json` | `age` e `purchases[]` dão lugar a `favoriteGenre`, `preferredDecade`, `preferredDuration` e `likedMovieIds[]`. |
| `ProductService.js` | `MovieService.js` | O serviço lê a nova coleção, com métodos análogos. |
| `ProductController.js` | `MovieController.js` | Troca comprar por curtir e renderizar recomendações de filmes. |
| `ProductView.js` | `MovieView.js` | Troca os cards de produtos por cards de filmes, mantendo View/Controller separados. |
| `product-card.html` | `movie-card.html` | Apresenta gênero, ano, duração e score no lugar de preço/cor. |
| `past-purchase.html` | `liked-movie.html` | Lista de curtições substitui o histórico de compras. |
| `UserController.js` e `UserView.js` | mesmos arquivos | Passam a ler e editar as preferências de cinema. |
| `ModelTrainingView.js` | mesmo arquivo | Textos em PT-BR e exibição de progresso/estado do treino. |
| `src/model/features.js` | arquivo novo | Extrai normalização e codificação da rede neural para permitir testes isolados. |
| `modelTrainingWorker.js` | mesmo arquivo | Mantém treino/infêrencia, mas usa atributos de cinema para construir os pares. |
| `events/constants.js`, `events.js` | mesmos arquivos | Eventos de compras passam a ser de curtidas; o padrão Pub/Sub continua. |
| `src/index.js` | mesmo arquivo | Instancia MovieService/View/Controller e o novo usuário. |
| `TFVisorController/View` | mesmos arquivos | Mesmo papel: visualizar perda e acurácia. |
| `tests/features.test.mjs` | arquivo novo | Confere os dados e a codificação sem depender do navegador. |

| `.vscode/tasks.json` | mesmo arquivo | Renomeia a tarefa do VS Code para recomendação de filmes e troca a inicialização para `npm start`. |
| `refs.txt` | mesmo arquivo | Mantém referências gerais, removendo referência exclusiva de intenção de compras. |

## 3. O que permanece igual

- **Arquitetura orientada a eventos e separação de responsabilidades:** Services carregam dados; Controllers coordenam; Views montam HTML; Events desacoplam componentes.
- **Web Worker:** o processamento pesado não ocupa a thread principal de renderização.
- **TensorFlow.js:** o modelo é treinado no cliente e não depende de servidor de ML.
- **Aprendizado supervisionado:** o treinamento compara pares usuário–item com rótulos `0` e `1`.
- **Representação numérica:** strings precisam ser codificadas e valores numéricos precisam ser normalizados.
- **Rede neural:** camadas `128 → 64 → 32 → 1`, `relu`, `sigmoid`, `binaryCrossentropy`, `adam` e `model.fit()`.
- **Inferência:** `model.predict()` pontua cada candidato; o frontend recebe uma lista ordenada.
- **Armazenamento local e métricas:** `sessionStorage` e TensorFlow.js Vis permanecem.

**Parâmetros ajustados:** 70 épocas, `batchSize: 16` e taxa de aprendizado `0.002` para o pequeno conjunto de filmes. Hiperparâmetros são escolhas de treinamento, não conceitos específicos de e-commerce ou de cinema.

## 4. A principal diferença conceitual

### Projeto original

O histórico de compras (`purchases[]`) participa de duas etapas:

- Resume o perfil em `encodeUser()` por uma média dos vetores dos itens comprados.
- Determina os rótulos de treino (se o usuário comprou, `label = 1`).

Isso dificulta obter informação para alguém novo com `purchases: []`, que no original depende principalmente da idade. Além disso, compartilhar os mesmos eventos como atributo e rótulo pode facilitar memorização, em vez de aprender generalização.

### Adaptação

O perfil (`favoriteGenre`, `preferredDecade`, `preferredDuration`) alimenta **apenas as entradas**; `likedMovieIds[]` alimenta **os rótulos**. Assim, novos espectadores podem ser representados mesmo sem curtidas.

```text
                ┌───────────────────────────┐
Usuário novo ───►│ gênero, década e duração  │───┐
                └───────────────────────────┘   │
                                                ├─► concatenação ─► Dense ─► score
                ┌───────────────────────────┐   │
Filme candidato►│ gêneros, ano e duração     │───┘
                └───────────────────────────┘
```

### Exemplo concreto

O novo usuário tem `favoriteGenre = 'Ficção científica'`, `preferredDecade = 2010`, `preferredDuration = 'longo'`, `likedMovieIds = []`. O filme **Interestelar (2014, 169 min)** corresponde aos três sinais. Ele pode receber uma pontuação sem que o usuário tenha curtido nenhum filme previamente. O score **vem da rede treinada**, não é uma regra fixa de recomendação por gênero; os três sinais explícitos são atributos adicionais que ajudam o modelo.

## 5. Percurso de uma recomendação

1. `src/index.js` inicializa services, views, controllers e Worker.
2. `UserService.initialize()` carrega os 30 usuários fictícios e acrescenta o usuário novo.
3. `Events.dispatchTrainModel(users)` envia os dados ao `WorkerController`.
4. O Worker importa `movies.json`, constrói vetores em `features.js` e separa positivos e negativos.
5. `tf.tensor2d()` prepara `xs` e `ys`; `model.fit()` aprende e emite progresso.
6. `WorkerController` transmite o fim do treinamento à interface.
7. O usuário selecionado é enviado por `Events.dispatchRecommend(user)`.
8. `makePairFeatures()` constrói um vetor para cada par usuário–filme.
9. `model.predict()` gera scores; os 12 mais altos (sem curtidos) voltam para `MovieView`.

## 6. Exercícios sugeridos

1. **Troque um atributo:** substitua a duração por uma preferência de idioma. Atualize `movies.json`, `users.json`, `features.js`, `UserView` e os testes. Observe que a arquitetura não precisa mudar.
2. **Altere um peso:** em `features.js`, mude `WEIGHTS.genre` de `0.5` para `0.7` e retreine. Compare rankings, lembrando que a rede ainda aprende a partir dos dados.
3. **Compare treinamento:** mude `EPOCHS` em `modelTrainingWorker.js` de `70` para `30` e observe os gráficos.
4. **Treine com menos usuários:** reduza o número de perfis fictícios e observe a instabilidade e a diferença nas pontuações.
5. **Melhore o feedback:** adicione `dislikedMovieIds[]` e utilize negativas explícitas, em vez de considerar itens não curtidos como amostras negativas.
6. **Faça validação real:** separe perfis de validação que não participem do `fit` e meça a qualidade dos rankings neles.

## 7. Publicação em branch no repositório original

**Opção com PowerShell (recomendada):** extraia o ZIP fora da pasta do repositório e execute `aplicar-branch.ps1 -Repositorio 'C:\caminho\do\Mod02-03-Exemplo01'`. O script verifica se o diretório está limpo, cria a branch, copia arquivos, remove arquivos antigos e publica em `origin`.

**Opção manual:**

```powershell
git clone https://github.com/Pos-Eng-AI-UNIPDS/Mod02-03-Exemplo01.git
cd Mod02-03-Exemplo01
git switch -c feat/recomendacao-filmes
# Copie os arquivos do ZIP para esta pasta, substituindo os existentes.
# Remova os 6 arquivos antigos do tema de produtos:
git rm data/products.json src/controller/ProductController.js src/service/ProductService.js src/view/ProductView.js src/view/templates/product-card.html src/view/templates/past-purchase.html
# O demo.png original mostra e-commerce; a adaptação não usa essa imagem.
git rm demo.png
git add -A
git commit -m "feat: adaptar sistema de recomendacao de produtos para filmes"
git push -u origin feat/recomendacao-filmes
```

No GitHub, compare as branches:

https://github.com/Pos-Eng-AI-UNIPDS/Mod02-03-Exemplo01/compare/main...feat/recomendacao-filmes

**Atenção:** não faça merge na `main` se seu objetivo é comparar as duas versões durante o estudo.

## 8. Limites e validação

Os filmes têm metadados simplificados; o histórico é fictício e gerado para fins de aula. Os itens não curtidos usados como negativos não representam necessariamente desgosto real. A acurácia de treinamento não garante qualidade de recomendação em pessoas reais. Não há backend, catálogo atualizado automaticamente, avaliação externa nem persistência do modelo.
