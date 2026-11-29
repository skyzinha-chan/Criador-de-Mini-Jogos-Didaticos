# 🎮 CRIADOR DE MINI-JOGOS DIDÁTICOS
### Plataforma educacional interativa para co-criação, aplicação e análise de mini-jogos baseada nos 4 Pilares do Game Design

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=rect&color=gradient&customColorList=312e81,4338ca,6d28d9,7c3aed&height=120&text=CRIADOR%20DE%20MINI-JOGOS%20DIDÁTICOS&fontAlign=50&fontSize=28&desc=Produção%20de%20Jogos%20Educativos%20•%204%20Pilares%20do%20Game%20Design&descAlign=50&descAlignY=75" alt="Banner Criador de Mini-Jogos Didáticos" />
</p>

<p align="center">
  <a href="https://git.io/typing-svg">
    <img src="https://readme-typing-svg.herokuapp.com?font=Inter&weight=700&size=20&duration=4000&pause=1000&color=7C3AED&center=true&vCenter=true&width=750&lines=Co-criação+de+Mini-Jogos+Educacionais+em+Tempo+Real;Login+Google+%E2%80%A2+Turmas+%E2%80%A2+Importação+XLSX%2FDOCX%2FPDF%2FTXT;QR+Code+%E2%80%A2+Código+Curto+%E2%80%A2+Métricas+ao+Vivo+e+Devolutiva;PWA+Offline+%E2%80%A2+Acessibilidade+e+Leitura+em+Voz+Alta" alt="Typing SVG"/>
  </a>
</p>

<p align="center">
  <img alt="React 18" src="https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB">
  <img alt="Vite 5" src="https://img.shields.io/badge/Vite_5-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E">
  <img alt="Firebase" src="https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black">
  <img alt="PWA Offline" src="https://img.shields.io/badge/PWA-Offline_Ready-7c3aed?style=for-the-badge&logo=pwa&logoColor=white">
  <img alt="Vercel" src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white">
</p>

<p align="center">
  <a href="https://criador-de-mini-jogos-didaticos.vercel.app"><img alt="Demo Online" src="https://img.shields.io/badge/Demo-Online_na_Vercel-7c3aed?style=flat"></a>
  <img alt="Último Commit" src="https://img.shields.io/github/last-commit/skyzinha-chan/Criador-de-Mini-Jogos-Didaticos">
  <img alt="Licença" src="https://img.shields.io/github/license/skyzinha-chan/Criador-de-Mini-Jogos-Didaticos">
</p>

---

## 📖 Sobre a Plataforma

O **Criador de Mini-Jogos Didáticos** é uma plataforma web interativa desenvolvida inicialmente para a disciplina de **Produção de Jogos Educativos** (IFMS – Câmpus Jardim) e evoluída para uso real em sala de aula.

Ela une a criação colaborativa de mini-jogos baseada nos **4 Pilares do Game Design** (**Tema**, **Mecânicas**, **Regras** e **Feedback**) com uma **Área do Professor** completa integrada ao **Firebase**, permitindo gerenciar turmas, aplicar atividades gamificadas e acompanhar o desempenho dos alunos em tempo real.

- **Acesse online (Vercel):** [https://criador-de-mini-jogos-didaticos.vercel.app](https://criador-de-mini-jogos-didaticos.vercel.app)
- **Fundamentação Teórica:** [`docs/GameDesign.pdf`](docs/GameDesign.pdf)

---

## 🚀 Principais Funcionalidades

### 🎮 Modo Livre / Co-criação (`/` e `/game-design`)
* **Configurador dos 4 Pilares:** Selecione **Tema**, **Mecânica**, **Regra** e **Feedback** com barra de progresso dinâmica para gerar um protótipo jogável na hora.
* **Pilares do Game Design (`/game-design`):** Hub explicativo com páginas dedicadas para Tema, Mecânicas, Regras e Feedback.
* **Acessibilidade:** Modo de alto contraste, leitura de perguntas em voz alta (**Web Speech API**) e feedback sonoro (**Web Audio API**).

### 👩‍🏫 Área do Professor (`/professor`)
* **Login com Google (Firebase Auth):** Acesso seguro às turmas, perguntas e métricas do professor.
* **Disciplinas & Turmas:** Seleção padronizada com disciplinas de **Computação / Tecnologia** e obrigatórias da **LDB / Novo Ensino Médio (2026)**, anos/séries (`1º Ano` a `3ª Série EM`) e turmas (`A` a `F`).
* **Importação de Lista de Alunos:** Cadastro manual ou importação automática direto no navegador a partir de arquivos **`.txt`**, **`.csv`**, **`.xlsx`**, **`.docx`** e **`.pdf`**.
* **Banco de Perguntas & Atividades:** Crie perguntas personalizadas, combine com perguntas pré-existentes, escolha a **Mecânica** (*Múltipla Escolha*, *Arrastar e Soltar*, *Digitar Resposta*), **Regra** (*Tempo* ou *Vidas*) e **Feedback** (*Visual + Sons* ou *Apenas Visual*), e edite atividades a qualquer momento.
* **Compartilhamento Flexível:** Gere simultaneamente **Link direto**, **QR Code** e **Código curto de 6 caracteres** (estilo Kahoot).

### 🎓 Experiência do Aluno (`/atividade/:id`)
* **Acesso Rápido & Retomada:** Entra pelo link, QR Code ou código curto. Se sair e voltar com o mesmo nome e código, continua exatamente de onde parou.
* **Feedback Formativo (sem nota):** O aluno **não vê a nota**; recebe os **temas que precisa revisar** e, quando o professor envia uma **devolutiva individual**, visualiza a mensagem ao reabrir a atividade.

### 📊 Painel de Métricas em Tempo Real
* **Acompanhamento ao Vivo:** Veja quem já começou (`⏳ Em andamento 2/8`) e quem concluiu (`✅ Concluído 8/8`) em tempo real.
* **Desempenho por Teste:** Gráfico de **Acertos vs. Erros por Pergunta**, **Comparativo entre Turmas** e **Mapa de Calor por Tema**.
* **Exportação:** Baixe relatórios em **CSV** ou salve o dashboard em **PDF**.

### 📱 Modo Offline (PWA)
* **Service Worker + Manifesto Web:** Cacheia recursos para manter a aplicação acessível mesmo em escolas com internet instável.

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Finalidade |
| :--- | :--- |
| **React 18 + React Router** | Interface reativa e roteamento SPA |
| **Vite 5** | Bundler e servidor de desenvolvimento ultrarrápido |
| **Firebase (Auth + Firestore)** | Login Google, banco em tempo real e regras de segurança |
| **xlsx, mammoth, pdfjs-dist** | Leitura client-side de listas de alunos em Excel, Word e PDF |
| **qrcode.react** | Geração de QR Codes para acesso rápido em sala |
| **Web Audio & Web Speech API** | Feedback sonoro e leitura em voz alta para acessibilidade |
| **PWA (Service Worker)** | Suporte offline para ambientes escolares |
| **Vercel** | Hospedagem e deploy contínuo integrado ao GitHub |

---

## 💻 Como Rodar o Projeto Localmente

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/skyzinha-chan/Criador-de-Mini-Jogos-Didaticos.git
   cd Criador-de-Mini-Jogos-Didaticos
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure o Firebase:**
   Copie `.env.local.example` para `.env.local` e preencha com as chaves do seu projeto Firebase.

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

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
        <img src="https://github.com/skyzinha-chan/Criador-de-Mini-Jogos-Didaticos/blob/main/public/assets/leonardo-vinicius.jpg?raw=true" width="150px;" alt="Foto de Leonardo Vinicius da Costa Gomes" style="border-radius:50%;"/>
        <br />
        <sub><b>Leonardo Vinicius da Costa Gomes</b></sub>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/skyzinha-chan">
        <img src="https://github.com/skyzinha-chan/Criador-de-Mini-Jogos-Didaticos/blob/main/public/assets/talita-mendonca.jpg?raw=true" width="150px;" alt="Foto de Talita Mendonça Marques" style="border-radius:50%;"/>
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
