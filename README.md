# 💜 Psico-Acessível

## Sobre o projeto

O **Psico-Acessível** é uma plataforma web desenvolvida como parte do Trabalho de Conclusão de Curso (TCC), com o objetivo de ampliar o acesso à informação sobre saúde mental e promover o autocuidado entre adolescentes e jovens.

O site reúne conteúdos educativos, orientações, informações sobre profissionais e instituições de apoio, além de oficinas e materiais informativos relacionados ao bem-estar emocional.

## 🎯 Objetivo

Disponibilizar informações gratuitas e acessíveis sobre saúde mental, incentivando o conhecimento, a prevenção, o autocuidado e a busca por ajuda profissional.

## ✨ Funcionalidades

- **Página inicial:** apresentação do projeto e seus recursos.
- **Biblioteca:** conteúdos informativos sobre diferentes temas relacionados à saúde mental.
- **Profissionais:** informações sobre profissionais e instituições de apoio.
- **Profissionais da região:** referências de serviços de atendimento em Campinas, Hortolândia e Sumaré.
- **Oficinas:** divulgação de atividades e eventos relacionados à saúde mental.
- **Perguntas e respostas:** esclarecimento de dúvidas sobre diferentes assuntos.
- **Contato:** formulário para envio de dúvidas, sugestões e mensagens.
- **Painel administrativo:** gerenciamento dos conteúdos do site, permitindo cadastrar, editar e excluir informações.

## 🛠️ Tecnologias utilizadas

- React
- TypeScript
- HTML5
- CSS3
- Vite
- React Router
- Firebase Authentication
- Cloud Firestore
- EmailJS

## 💻 Desenvolvimento

O site foi desenvolvido utilizando React e TypeScript, com estilização por meio de CSS Modules e navegação entre páginas realizada pelo React Router.

O Firebase Authentication é utilizado para autenticação do administrador, enquanto o Cloud Firestore permite armazenar e gerenciar os conteúdos cadastrados no painel administrativo.

O EmailJS é utilizado para possibilitar o envio de mensagens pelo formulário de contato diretamente para o e-mail responsável pelo projeto.

## ▶️ Como executar o projeto

### Pré-requisitos

- Node.js
- npm

### Instalação

1. Clone o repositório:

```bash
git clone https://github.com/kahhsousa/diario.git
```

2. Acesse a pasta do projeto:

```bash
cd psico-acessivel
```

3. Instale as dependências:

```bash
npm install
```

4. Inicie o projeto:

```bash
npm run dev
```

5. Acesse o endereço disponibilizado pelo Vite no terminal.

## 🔐 Configuração

Para executar todas as funcionalidades, é necessário configurar as variáveis de ambiente do Firebase e do EmailJS no arquivo `.env.local`.

As credenciais não devem ser compartilhadas publicamente.

## 👩‍💻 Projeto acadêmico

Desenvolvido como Trabalho de Conclusão de Curso do curso Técnico em Desenvolvimento de Sistemas da ETEC de Hortolândia.

**Ano:** 2026
