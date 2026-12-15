
# 🛒 Sistema de Recomendação para E-commerce com TensorFlow.js

![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Node%20Runtime-339933?logo=nodedotjs&logoColor=white)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-4.22.0-FF6F00?logo=tensorflow&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=white)
![BrowserSync](https://img.shields.io/badge/BrowserSync-3.0.4-F43059?logo=browsersync&logoColor=white)
![Licença](https://img.shields.io/badge/License-ISC-blue)

Projeto didático do **Módulo 02** da pós-graduação em Engenharia de Inteligência Artificial, dedicado à construção de um sistema de recomendação de produtos para e-commerce utilizando **JavaScript**, **TensorFlow.js** e **Web Workers**.

A aplicação treina uma rede neural diretamente no navegador, utilizando características dos produtos e históricos de compras dos usuários para gerar recomendações personalizadas por meio de técnicas de Machine Learning.

## 📚 Funcionalidades

- Seleção de usuários e visualização de seus perfis.
- Visualização do histórico de compras.
- Listagem de produtos e simulação de novas compras.
- Armazenamento temporário dos dados com `sessionStorage`.
- Treinamento automático da rede neural na inicialização.
- Retreinamento do modelo com dados atualizados.
- Recomendação personalizada de produtos.
- Ordenação de produtos por pontuação de compatibilidade.
- Visualização das métricas de treinamento com TensorFlow.js Vis.
- Processamento do modelo em uma thread separada utilizando Web Workers.

## 🖼️ Demonstração

![Demonstração do sistema de recomendação](./demo.png)

## 🛠️ Tecnologias

| Tecnologia | Finalidade |
| --- | --- |
| JavaScript (ES Modules) | Implementação modular da aplicação |
| TensorFlow.js 4.22.0 | Construção, treinamento e inferência da rede neural |
| TensorFlow.js Vis 1.5.1 | Visualização das métricas de treinamento |
| Web Workers | Processamento do modelo em uma thread separada |
| HTML5 e CSS3 | Estrutura e estilização da interface |
| Bootstrap 5 | Componentes visuais e responsividade |
| Session Storage | Armazenamento temporário dos dados |
| Node.js | Ambiente de desenvolvimento |
| npm | Gerenciamento de dependências |
| BrowserSync | Servidor local e recarregamento automático |

## 📁 Estrutura do repositório

```text
Mod02-03-Exemplo01/
├── .vscode/
│   └── tasks.json
├── data/
│   ├── products.json
│   └── users.json
├── src/
│   ├── controller/
│   │   ├── ModelTrainingController.js
│   │   ├── ProductController.js
│   │   ├── TFVisorController.js
│   │   ├── UserController.js
│   │   └── WorkerController.js
│   ├── events/
│   │   ├── constants.js
│   │   └── events.js
│   ├── service/
│   │   ├── ProductService.js
│   │   └── UserService.js
│   ├── view/
│   │   ├── templates/
│   │   │   ├── past-purchase.html
│   │   │   └── product-card.html
│   │   ├── ModelTrainingView.js
│   │   ├── ProductView.js
│   │   ├── TFVisorView.js
│   │   ├── UserView.js
│   │   └── View.js
│   ├── workers/
│   │   └── modelTrainingWorker.js
│   └── index.js
├── .gitignore
├── demo.png
├── index.html
├── style.css
├── package.json
├── package-lock.json
├── refs.txt
└── README.md
```

### Responsabilidades dos módulos

| Diretório / Arquivo | Responsabilidade |
| --- | --- |
| `data/` | Dados de usuários, produtos e históricos de compras |
| `controller/` | Comunicação entre views, services e eventos |
| `events/` | Definição e gerenciamento dos eventos da aplicação |
| `service/` | Manipulação e armazenamento dos dados |
| `view/` | Renderização e gerenciamento da interface |
| `view/templates/` | Templates HTML reutilizáveis |
| `workers/` | Preparação dos dados, treinamento e inferência do modelo |
| `src/index.js` | Inicialização e integração dos componentes |
| `index.html` | Página principal da aplicação |
| `style.css` | Estilização personalizada da interface |

A arquitetura utiliza separação de responsabilidades, programação orientada a objetos e comunicação orientada a eventos.

## 🚀 Como executar

### Pré-requisitos

Tenha o **Node.js** e o **npm** instalados. Uma versão LTS recente do Node.js é recomendada.

Também é necessário um navegador moderno e conexão com a internet para carregar as bibliotecas disponibilizadas via CDN.

Verifique sua instalação:

```bash
node --version
npm --version
```

### 1. Clone o repositório

```bash
git clone https://github.com/Pos-Eng-AI-UNIPDS/Mod02-03-Exemplo01.git
cd Mod02-03-Exemplo01
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Execute a aplicação

```bash
npm start
```

O BrowserSync iniciará o servidor local e abrirá automaticamente a aplicação no navegador.

Caso necessário, acesse manualmente:

[http://localhost:3000](http://localhost:3000)

O script `start` está configurado no arquivo `package.json`:

```json
"scripts": {
    "start": "browser-sync start --server . --files \"index.html,style.css,data/**/*.json,src/**/*.js\" --port 3000"
}
```

Essa configuração permite o recarregamento automático da aplicação sempre que houver alterações nos arquivos HTML, CSS, JSON ou JavaScript monitorados.

> **Nota:** O servidor deve utilizar a raiz do projeto, pois o arquivo `index.html` não está localizado dentro da pasta `src`.

### 4. Utilize o sistema

1. Aguarde o treinamento inicial da rede neural.
2. Selecione um usuário na seção **User Profile**.
3. Visualize sua idade e histórico de compras.
4. Clique em **Run Recommendation** para gerar recomendações.
5. Simule novas compras utilizando a opção de compra dos produtos.
6. Clique em **Train Model** para retreinar a rede neural com os dados atualizados.
7. Acompanhe as métricas de treinamento.

## 🧩 Como a rede neural funciona

O modelo utiliza aprendizado supervisionado para identificar relações entre as características dos usuários, dos produtos e seus históricos de compras.

A rede neural recebe um vetor contendo informações do usuário e do produto, retornando uma pontuação entre `0` e `1` que representa a compatibilidade estimada entre eles.

### Preparação dos dados

Os dados são carregados a partir dos arquivos:

- [`users.json`](./data/users.json)
- [`products.json`](./data/products.json)

Antes do treinamento, as informações são transformadas em representações numéricas por meio de:

- Normalização Min-Max.
- One-hot encoding.
- Aplicação de pesos aos atributos.
- Construção de vetores de características.
- Concatenação dos vetores de usuários e produtos.

### Pesos dos atributos

Cada característica possui um peso diferente na construção dos vetores utilizados pela rede neural.

| Característica | Peso | Representação |
| --- | --- | --- |
| Categoria | 40% | One-hot encoding |
| Cor | 30% | One-hot encoding |
| Preço | 20% | Normalização Min-Max |
| Idade | 10% | Normalização Min-Max |

Os pesos são definidos no arquivo [`modelTrainingWorker.js`](./src/workers/modelTrainingWorker.js):

```javascript
const WEIGHTS = {
    category: 0.4,
    color: 0.3,
    price: 0.2,
    age: 0.1,
};
```

Esses valores representam a ponderação inicial das características na codificação dos dados, e não necessariamente a importância final aprendida pela rede neural.

### Normalização dos dados

A normalização transforma valores numéricos em uma escala comum, evitando que atributos com valores maiores dominem os demais durante o treinamento.

```javascript
const normalize = (value, min, max) =>
    (value - min) / ((max - min) || 1);
```

Essa técnica é aplicada ao preço dos produtos e à idade dos usuários.

### Codificação dos produtos

Cada produto é representado por um vetor numérico composto por:

```text
[
    preço normalizado,
    idade média normalizada dos compradores,
    categorias (one-hot encoding),
    cores (one-hot encoding)
]
```

Cada grupo de características recebe seu respectivo peso antes de ser utilizado pela rede neural.

### Codificação dos usuários

Para usuários com histórico de compras, o vetor é calculado a partir da média dos vetores dos produtos comprados.

Para usuários sem histórico, utiliza-se a idade normalizada, enquanto os demais atributos são preenchidos com zeros.

Essa abordagem introduz uma estratégia inicial para o problema conhecido como **Cold Start**, comum em sistemas de recomendação.

### Construção dos dados de treinamento

Os vetores de usuários e produtos são concatenados para formar as entradas da rede neural.

```text
[ Vetor do usuário + Vetor do produto ]
```

Os rótulos são definidos de acordo com o histórico de compras:

| Rótulo | Significado |
| --- | --- |
| `1` | O usuário comprou o produto |
| `0` | O produto não consta no histórico de compras do usuário |

Usuários sem histórico de compras não participam da construção dos pares de treinamento.

### Arquitetura da rede neural

O modelo é construído utilizando `tf.sequential()` com quatro camadas densas.

| Configuração | Valor |
| --- | --- |
| Tipo de modelo | Sequential |
| Dimensão de entrada | 2 × (2 + número de categorias + número de cores) |
| Primeira camada oculta | 128 neurônios |
| Segunda camada oculta | 64 neurônios |
| Terceira camada oculta | 32 neurônios |
| Camada de saída | 1 neurônio |
| Ativação das camadas ocultas | ReLU |
| Ativação da camada de saída | Sigmoid |
| Otimizador | Adam |
| Taxa de aprendizado | 0.01 |
| Função de perda | `binaryCrossentropy` |
| Métrica | `accuracy` |
| Épocas | 100 |
| Batch size | 32 |
| Shuffle | `true` |

Representação simplificada da arquitetura:

```text
Entrada: Vetor do usuário + Vetor do produto
                    │
                    ▼
           Dense (128, ReLU)
                    │
                    ▼
            Dense (64, ReLU)
                    │
                    ▼
            Dense (32, ReLU)
                    │
                    ▼
           Dense (1, Sigmoid)
                    │
                    ▼
        Score de recomendação (0–1)
```

### Fluxo de processamento

```text
Dados de usuários e produtos (JSON)
                ↓
Normalização + One-hot encoding
                ↓
Aplicação dos pesos dos atributos
                ↓
Construção dos vetores
                ↓
Concatenação usuário + produto
                ↓
Construção dos dados de treinamento
                ↓
Treinamento da rede neural
                ↓
Predição dos scores de recomendação
                ↓
Ordenação dos produtos por score
                ↓
Exibição das recomendações na interface
```

### Sistema de recomendação

Após o treinamento, o modelo realiza uma predição para cada par formado pelo usuário selecionado e um produto disponível no catálogo.

Cada produto recebe uma pontuação entre `0` e `1`.

Exemplo ilustrativo:

| Produto | Score | Compatibilidade estimada |
| --- | --- | --- |
| Produto A | 0.95 | Alta |
| Produto B | 0.78 | Alta |
| Produto C | 0.45 | Intermediária |
| Produto D | 0.12 | Baixa |

Os produtos são ordenados de forma decrescente, priorizando aqueles com maior compatibilidade estimada com o perfil do usuário.

As pontuações representam estimativas do modelo e não probabilidades de compra validadas.

## ⚙️ Web Workers

O treinamento e a execução das predições são realizados por meio de um **Web Worker**, permitindo que operações computacionalmente intensivas sejam executadas fora da thread principal do navegador.

Essa abordagem reduz o impacto do treinamento sobre a responsividade da interface.

```text
Thread principal (Interface)
            │
            │ postMessage()
            ▼
       Web Worker
            │
            ├── Preparação dos dados
            ├── Treinamento da rede neural
            ├── Execução das predições
            └── Ordenação das recomendações
            │
            │ postMessage()
            ▼
Thread principal (Resultados)
```

A comunicação é intermediada pelo [`WorkerController.js`](./src/controller/WorkerController.js), que integra os eventos da aplicação com o [`modelTrainingWorker.js`](./src/workers/modelTrainingWorker.js).

## 📊 Monitoramento do treinamento

O projeto utiliza o **TensorFlow.js Vis** para acompanhar visualmente a evolução do treinamento da rede neural.

As métricas monitoradas incluem:

- **Loss:** função de perda utilizada para mensurar o erro do modelo.
- **Accuracy:** proporção de classificações corretas nos dados de treinamento.
- **Epoch:** ciclo de treinamento sobre o conjunto de dados.

As informações são enviadas pelo Web Worker ao final de cada época e processadas pelos componentes responsáveis pela visualização.

## 🎯 Conceitos praticados

### Inteligência Artificial e Machine Learning

- **Aprendizado supervisionado:** treinamento com entradas e rótulos conhecidos.
- **Sistemas de recomendação:** ordenação de produtos por afinidade estimada.
- **Feature Engineering:** preparação das características utilizadas pelo modelo.
- **Feature Weighting:** aplicação de pesos aos atributos.
- **Normalização Min-Max:** transformação dos valores numéricos.
- **One-hot encoding:** representação numérica de dados categóricos.
- **Redes neurais artificiais:** aprendizado de relações entre os dados.
- **Camadas densas:** conexões entre neurônios de camadas sucessivas.
- **ReLU:** função de ativação das camadas ocultas.
- **Sigmoid:** função de ativação utilizada na saída.
- **Adam:** algoritmo de otimização dos pesos.
- **Binary Cross-Entropy:** função de perda para classificação binária.
- **Cold Start:** recomendação inicial para usuários sem histórico.
- **Inferência:** utilização do modelo treinado para gerar predições.

### Desenvolvimento de Software

- Programação orientada a objetos (POO).
- JavaScript ES Modules.
- Separação de responsabilidades.
- Arquitetura baseada em Controllers, Services e Views.
- Arquitetura orientada a eventos.
- Comunicação assíncrona.
- Web Workers.
- Manipulação do DOM.
- Session Storage.
- Consumo de arquivos JSON.
- Visualização de dados.

## ⚠️ Limitações e próximos passos

Este projeto possui finalidade educacional e utiliza uma base de dados limitada para demonstrar o funcionamento de um sistema de recomendação com redes neurais.

O modelo não possui uma divisão explícita entre dados de treinamento, validação e teste. Além disso, o histórico de compras é utilizado tanto na construção dos vetores dos usuários quanto na definição dos rótulos, o que pode favorecer a memorização dos dados.

A ausência de uma compra também não representa necessariamente falta de interesse em determinado produto.

Como possíveis evoluções do projeto, destacam-se:

- Ampliação da base de usuários e produtos.
- Separação dos dados de treinamento, validação e teste.
- Avaliação do modelo com métricas de recomendação, como Precision@K e Recall@K.
- Persistência dos dados em um banco de dados.
- Persistência e carregamento do modelo treinado.
- Implementação de uma API REST.
- Integração com bancos de dados vetoriais.
- Busca por similaridade entre vetores.
- Filtragem de produtos já comprados.
- Otimização do desempenho da rede neural.
- Gerenciamento e descarte de tensores.
- Avaliação da relevância e do impacto dos atributos utilizados pelo modelo.

## 🔗 Referências

- [Documentação do TensorFlow.js](https://www.tensorflow.org/js)
- [API TensorFlow.js](https://js.tensorflow.org/api/latest/)
- [TensorFlow.js Vis](https://github.com/tensorflow/tfjs/tree/master/tfjs-vis)
- [Documentação do Node.js](https://nodejs.org/docs/latest/api/)
- [Web Workers - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
- [BrowserSync](https://browsersync.io/)
- [Bootstrap](https://getbootstrap.com/)
- [Machine Learning University - Neural Networks](https://mlu-explain.github.io/neural-networks/)
- [Referências complementares do projeto](./refs.txt)

### Projetos relacionados

- [Mod02-02-Exemplo00 — Primeira Rede Neural com TensorFlow.js](https://github.com/Pos-Eng-AI-UNIPDS/Mod02-02-Exemplo00)

## 📄 Licença

O projeto declara a licença **ISC** no arquivo `package.json`. Consulte as condições aplicáveis antes de redistribuir o código.

---

**Repositório:** [Pos-Eng-AI-UNIPDS/Mod02-03-Exemplo01](https://github.com/Pos-Eng-AI-UNIPDS/Mod02-03-Exemplo01)
