# 🎮 CRIADOR DE MINI-JOGOS DIDÁTICOS
### Ferramenta web interativa para co-criação de jogos educacionais baseada nos 4 Pilares do Game Design

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=rect&color=gradient&customColorList=312e81,4338ca,6d28d9,7c3aed&height=120&text=CRIADOR%20DE%20MINI-JOGOS%20DIDÁTICOS&fontAlign=50&fontSize=28&desc=Produção%20de%20Jogos%20Educativos%20•%204%20Pilares%20do%20Game%20Design&descAlign=50&descAlignY=75" alt="Banner Criador de Mini-Jogos Didáticos" />
</p>

<p align="center">
  <a href="https://git.io/typing-svg">
    <img src="https://readme-typing-svg.herokuapp.com?font=Inter&weight=700&size=20&duration=4000&pause=1000&color=7C3AED&center=true&vCenter=true&width=750&lines=Co-criação+de+Mini-Jogos+Educacionais+em+Tempo+Real;Regras+%E2%80%A2+Mec%C3%A2nicas+%E2%80%A2+Feedback+%E2%80%A2+Engajamento;Modo+Professor+com+Temas+e+Perguntas+Personalizadas;Acessibilidade+com+Alto+Contraste+e+Leitura+em+Voz+Alta" alt="Typing SVG"/>
  </a>
</p>

<p align="center">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white">
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white">
  <img alt="JavaScript ES6+" src="https://img.shields.io/badge/JavaScript_ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black">
  <img alt="Vercel" src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white">
</p>

<p align="center">
  <a href="https://criador-de-mini-jogos-didaticos.vercel.app"><img alt="Demo Online" src="https://img.shields.io/badge/Demo-Online_na_Vercel-7c3aed?style=flat"></a>
  <img alt="Último Commit" src="https://img.shields.io/github/last-commit/skyzinha-chan/Criador-de-Mini-Jogos-Didaticos">
  <img alt="Licença" src="https://img.shields.io/github/license/skyzinha-chan/Criador-de-Mini-Jogos-Didaticos">
</p>

---

## 📖 Sobre a Plataforma

O **Criador de Mini-Jogos Didáticos** é uma ferramenta web interativa desenvolvida como atividade prática para a disciplina de **Produção de Jogos Educativos**. A aplicação permite que professores e estudantes projetem coletivamente um protótipo de jogo educacional, tomando decisões baseadas nos quatro pilares essenciais do Game Design:

- **Tema (Engajamento)** — `tema.html`
- **Interação (Mecânica)** — `mecanicas.html`
- **Desafio (Regra)** — `regras.html`
- **Comunicação (Feedback)** — `feedback.html`

O objetivo é demonstrar, de forma prática e colaborativa, como esses quatro pilares se unem para criar uma experiência de aprendizagem funcional, acessível e divertida.

- **Acesse online (Vercel):** [https://criador-de-mini-jogos-didaticos.vercel.app](https://criador-de-mini-jogos-didaticos.vercel.app)
- **Fundamentação Teórica:** [`docs/GameDesign.pdf`](docs/GameDesign.pdf)

---

## 🚀 Principais Funcionalidades

### 🎮 Co-criação e Geração de Protótipo em Tempo Real
* **Configurador Interativo (`index.html`):** A turma escolhe coletivamente Tema, Mecânica, Regra e Feedback para gerar um mini-jogo jogável na hora.
* **Páginas Dedicadas aos 4 Pilares:** Atividades específicas para explorar cada pilar do Game Design (`tema.html`, `mecanicas.html`, `regras.html`, `feedback.html`).

### 👩‍🏫 Modo Professor
* **Personalização Local:** Permite adicionar novos temas e perguntas personalizadas diretamente na interface, salvos no `localStorage` do navegador e mesclados aos dados padrão.

### ♿ Acessibilidade & Feedback Sensorial
* **Alto Contraste & Síntese de Voz:** Modo de alto contraste e leitura de perguntas em voz alta via **Web Speech API** (`accessibility.js`).
* **Juicy Feedback:** Efeitos sonoros sintetizados via **Web Audio API** (`audio.js`) e animações visuais em tema escuro.

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Finalidade |
| :--- | :--- |
| **HTML5** | Estrutura semântica multipágina (`index.html` e páginas dos 4 pilares) |
| **CSS3** | Estilização com tema escuro, animações e modo de alto contraste |
| **JavaScript (ES6+ Modules)** | Arquitetura modular client-side sem dependências externas |
| **Web Audio API** | Síntese de áudio em tempo real para feedback sonoro |
| **Web Speech API** | Leitura de perguntas em voz alta para acessibilidade |
| **LocalStorage** | Persistência local de temas e perguntas no Modo Professor |
| **Vercel** | Hospedagem e deploy contínuo integrado ao GitHub |

---

## 🗂️ Estrutura do Projeto

```text
├── assets/                  # Recursos visuais e mídias
├── css/
│   └── style.css            # Folha de estilos e customizações visuais
├── docs/
│   └── GameDesign.pdf       # Artigo de fundamentação teórica
├── js/
│   ├── accessibility.js     # Alto contraste e leitura em voz alta (Web Speech API)
│   ├── audio.js             # Controle e síntese de áudio (Web Audio API)
│   ├── common.js            # Lógicas compartilhadas (rodapé)
│   ├── configurator.js      # Lógica da tela de configuração do jogo
│   ├── data-manager.js      # Carregamento e mesclagem de dados padrão e customizados
│   ├── data.js              # Banco de perguntas, respostas e títulos
│   ├── feedback.js          # Lógica da página de feedback
│   ├── game.js              # Motor principal de gameplay
│   ├── main.js              # Ponto de entrada e orquestração dos módulos
│   ├── mecanicas.js         # Lógica da página de mecânicas
│   ├── nav.js               # Menu de navegação lateral
│   ├── regras.js            # Lógica da página de regras
│   ├── teacher-mode.js      # Modo Professor (criação de temas e perguntas)
│   ├── tema.js              # Lógica da página de tema
│   └── ui.js                # Manipulação do DOM e interface
├── index.html               # Aplicação principal e configurador
├── tema.html                # Pilar: Tema (Engajamento)
├── mecanicas.html           # Pilar: Mecânicas (Interação)
├── regras.html              # Pilar: Regras (Desafio)
├── feedback.html            # Pilar: Feedback (Comunicação)
├── package.json             # Script local de desenvolvimento (npm run dev)
├── LICENSE                  # Licença do projeto
└── README.md                # Documentação do repositório
```

---

## 💻 Como Rodar o Projeto Localmente

### Pré-requisitos
* **Node.js** (versão 18 ou superior)

### Passo a passo
1. **Clone o repositório:**
   ```bash
   git clone https://github.com/skyzinha-chan/Criador-de-Mini-Jogos-Didaticos.git
   cd Criador-de-Mini-Jogos-Didaticos
   ```

2. **Inicie o servidor local:**
   ```bash
   npm run dev
   ```
   Acesse o endereço exibido no terminal (por padrão `http://localhost:3000`).

---

## ⚖️ Licenciamento

Este projeto está licenciado sob os termos do arquivo [`LICENSE`](LICENSE).

---

## 🧑‍💻 Autores

<div align="center">

### **✨ Time de Desenvolvimento ✨**

| Integrante                           |                                                              GitHub                                                              |                                                                  LinkedIn                                                                  |                                                                Instagram                                                                |
| :----------------------------------- | :------------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------------------------------------: |
| **Leonardo Vinicius da Costa Gomes** | [![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat&logo=github)](https://github.com/767616/LeonardoVinicius767616) |  [![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=flat&logo=linkedin)](https://www.linkedin.com/in/leonardo-vinicius7766/)  | [![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=flat&logo=instagram)](https://www.instagram.com/leonardo.vinicius07/) |
| **Talita Mendonça Marques**          |         [![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat&logo=github)](https://github.com/skyzinha-chan)         | [![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=flat&logo=linkedin)](https://www.linkedin.com/in/talita-mendonca-marques/) |    [![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=flat&logo=instagram)](https://www.instagram.com/skyzinha_chan/)    |

</div>

<div align="center">

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/767616/LeonardoVinicius767616">
        <img src="https://github.com/skyzinha-chan/Criador-de-Mini-Jogos-Didaticos/blob/main/assets/leonardo-vinicius.jpg?raw=true" width="150px;" alt="Foto de Leonardo Vinicius da Costa Gomes" style="border-radius:50%;"/>
        <br />
        <sub><b>Leonardo Vinicius da Costa Gomes</b></sub>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/skyzinha-chan">
        <img src="https://github.com/skyzinha-chan/Criador-de-Mini-Jogos-Didaticos/blob/main/assets/talita-mendonca.jpg?raw=true" width="150px;" alt="Foto de Talita Mendonça Marques" style="border-radius:50%;"/>
        <br />
        <sub><b>Talita Mendonça Marques</b></sub>
      </a>
    </td>
  </tr>
</table>

**Licenciatura em Ciência da Computação**
<br>
Instituto Federal de Educação, Ciência e Tecnologia de Mato Grosso do Sul - **Campus Jardim**

</div>
