<div align="center">
  <img src="./docs/AuDote!_Logo.png" alt="AuDote! Logo" width="120" height="120" style="border-radius: 24px;" />
  <h1>AuDote!</h1>
  <p><strong>Transforme uma espera em um lar.</strong></p>
  <p><em>Aplicativo móvel para conexão e facilitação de adoção responsável de animais no Distrito Federal.</em></p>

  <p>
    <img src="https://img.shields.io/badge/React_Native-0.79-61DAFB?logo=react&logoColor=black" alt="React Native" />
    <img src="https://img.shields.io/badge/Expo-53.0-000020?logo=expo&logoColor=white" alt="Expo" />
    <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Node.js-Backend_REST-339933?logo=node.js&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/SQLite-Mobile_Database-003B57?logo=sqlite&logoColor=white" alt="SQLite" />
    <img src="https://img.shields.io/badge/UNICEPLAC-ADS_5º_Semestre-1B5E20" alt="UNICEPLAC" />
    <img src="https://img.shields.io/badge/ODS-15_%26_11-4C9F38" alt="ODS 15 e 11" />
  </p>
</div>

---

## 📖 1. Visão Geral e Justificativa

O processo de adoção responsável no Distrito Federal frequentemente sofre com a dispersão de informações em diferentes redes sociais, grupos de mensagens instantâneas e páginas não integradas. Essa fragmentação dificulta o acesso a dados atualizados sobre o estado de saúde, porte, temperamento e localização dos animais, desestimulando potenciais adotantes e sobrecarregando protetores independentes e abrigos.

O **AuDote!** é uma solução móvel multiplataforma concebida no Centro Universitário do Planalto Central Apparecido dos Santos (**UNICEPLAC**) no âmbito do **Projeto Integrador em Programação de Aplicativos Móveis** (ADS - 5º Semestre). 

A aplicação centraliza os anúncios de cães disponíveis para adoção, oferecendo busca segmentada por localização, porte, faixa etária e compatibilidade, com contato direto via WhatsApp com os responsáveis.

### Alinhamento com a Agenda 2030 (ODS - ONU)
- **ODS 15 (Vida Terrestre):** Promoção do bem-estar animal, redução do abandono e apoio ao manejo ético populacional.
- **ODS 11 (Cidades e Comunidades Sustentáveis):** Apoio à saúde pública e convivência urbana ética e harmoniosa.

---

## 👥 2. Equipe de Desenvolvimento

Projeto desenvolvido pela equipe acadêmica da turma **ANAD5AM2** sob orientação do **Prof. Romes Heriberto Pires Araujo**:

| Integrante | Matrícula | Responsabilidade Principal |
| :--- | :--- | :--- |
| **Gabriel Nonato da Silva** | 0020241 | Back-End, Arquitetura de Dados & UI/UX |
| **Luann Thayller Aguiar de Sousa** | 0023194 | Gestão de Projeto, Front-End & UI/UX |
| **Luisa Damaceno Aragão** | 0016112 | Análise de Requisitos & Documentação |
| **Weney Anjos da Silva** | 0023218 | Back-End & Engenharia de Dados |
| **Érica Beatriz de Araújo Lopes** | 0022515 | Análise de Requisitos & UI/UX |
| **Gabryel Henrique Pereira de Souza** | 0022470 | Front-End & Testes |
| **Ana Luiza Jesus da Silva** | 0022735 | Análise de Requisitos & Validação |

---

## 🎥 3. Vídeo Pitch & Demonstração

Assista à apresentação do projeto e do conceito da solução:
- 🔗 **Vídeo Pitch Oficial no YouTube:** [https://youtu.be/GmXs8nrd750](https://youtu.be/GmXs8nrd750)

---

## 📱 4. Como Executar o Sistema Completo (Front + Back + Banco)

O projeto é composto por:
1. **Front-End Mobile:** Desenvolvido em **React Native** com **Expo** e **TypeScript**.
2. **Back-End API:** Servidor REST em **Node.js** com **Express**.
3. **Banco de Dados Mobile:** **SQLite Relacional** (`backend/audote.sqlite`), conforme recomendado nos slides da disciplina.

### Modo Rápido (1 Duplo Clique no Windows):
Na raiz do projeto, execute:
👉 **`iniciar-projeto-completo.bat`**  
*(Inicia o servidor Node.js + Express na porta 3000 conectando ao banco SQLite e abre o aplicativo no navegador).*

### Modo Manual via Terminal:

**Terminal 1 — Iniciar o Back-End & Banco SQLite:**
```bash
cd backend
node server.js
```

**Terminal 2 — Iniciar o Front-End Mobile (Expo Web):**
```bash
cd "AuDote-main (1)\AuDote-main"
npm run web
```

---

## 🏛️ 5. Arquitetura do Software

```text
projeto AUAU/
├── backend/                  # Servidor REST Mobile & Banco de Dados
│   ├── server.js             # Rotas da API REST (Express)
│   └── audote.sqlite         # Banco de Dados Relacional SQLite
├── AuDote-main (1)/
│   └── AuDote-main/          # Aplicativo Mobile (React Native + Expo)
│       ├── app/              # Roteamento baseado em arquivos (Expo Router)
│       ├── src/
│       │   ├── components/   # Componentes de interface (PetCard, FilterPanel, BottomNav)
│       │   ├── screens/      # Telas (Feed, Detalhes, Perfil, Publicar)
│       │   ├── services/     # adoptionService (Consumo HTTP da API REST e SQLite)
│       │   ├── contexts/     # AdoptionContext (Estado global do app)
│       │   ├── theme/        # Design System (Verde-folha, mel e coral)
│       │   └── types/        # Tipagens estritas TypeScript
│       └── docs/             # Documento de Visão e Identidade Visual
└── iniciar-projeto-completo.bat # Inicializador automático 1-click
```

---

## 📄 6. Documentação Adicional

- [Documento de Visão de Produto (PDF)](./docs/AuDote!_visao.pdf)
- [Logo Oficial](./docs/AuDote!_Logo.png)
- [Documentação Técnica e Embasamento com o Professor](../../ARQUITETURA_E_EMBASAMENTO_PROFESSOR.md)
