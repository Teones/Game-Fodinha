# Fodinha

Placar de celular para o **Fodinha**, jogo de cartas da minha turma. As cartas continuam na mesa; o app marca vidas, dívidas, troféus e ranking.

**No ar:** https://fodinha-cartas.web.app (dá para instalar como app, e o placar funciona sem internet).

| Início | Quem vai jogar | Placar | Fim de jogo | Ranking |
|---|---|---|---|---|
| ![Início](docs/prints/inicio.png) | ![Quem vai jogar](docs/prints/mesa.png) | ![Placar](docs/prints/jogo.png) | ![Fim de jogo](docs/prints/fim.png) | ![Ranking](docs/prints/ranking.png) |

Os nomes dos prints são fictícios. O humor é o da mesa: tem palavrão.

## O que faz

- **Jogo avulso, sem conta:** digita os nomes, sorteia quem começa e marca o placar. Tudo fica no aparelho.
- **Placar:** corações, turnos de 1 a 5 cartas, dívida de vidas, etapas, troféus, desfazer rodada, empate no fim.
- **Grupos** (login com Google): convite por link com validade de 7 dias, pedidos aprovados pelo dono e três papéis (dono, condutor, só ver).
- **Apelidos:** reconhece nome ou apelido sem acento e sem maiúscula, sugere quando é parecido e junta duplicados.
- **Sem internet:** o resultado fica numa fila no celular e sobe sozinho quando a conexão volta.
- **Ranking e histórico:** pódio, filtros por período e por quem estava na mesa.
- **Dados:** cópia do grupo em JSON (só o dono), restauração e exclusão da conta.

## Stack

React, TypeScript e Vite, com CSS puro. PWA com `vite-plugin-pwa`. Firebase no plano gratuito: Authentication (Google), Firestore com cache offline e Hosting. Testes com Vitest, e as regras de segurança do Firestore são testadas no emulador. Não há servidor nem Cloud Functions: o ranking é calculado no aparelho.

## Como rodar

Precisa de Node 24 ou mais novo. Para os emuladores, também do [Firebase CLI](https://firebase.google.com/docs/cli) e de Java.

```bash
npm install
npm run dev            # sem configuração nenhuma, funciona o modo avulso
npm run dev:emulador   # contas e grupos nos emuladores locais, sem projeto no Firebase
```

### Com um projeto Firebase próprio

1. Crie o projeto, o banco Firestore e um app web, e ative o login com Google.
2. Crie um arquivo `.env.local` (não vai para o git):

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_CONTATO_EMAIL=
```

3. Em `firebase.json`, troque `hosting.site` pelo nome do seu site.
4. Escolha o projeto com `firebase use --add` e publique com `npm run deploy`.
5. Em Authentication > Configurações > Domínios autorizados, adicione o domínio do site.

## Testes

```bash
npm test               # regras do jogo, apelidos, dívidas e ranking
npm run test:regras    # regras do Firestore e gravações, no emulador
npm run lint
```

## Organização

| Pasta | O que tem |
|---|---|
| `src/jogo` | Regras do jogo em funções puras, com os testes ao lado |
| `src/dados` | Armazenamento no celular, Firebase, grupos, fila de envio |
| `src/telas` e `src/componentes` | A interface |
| `firestore.rules` e `regras` | Segurança do banco e os testes dela |

## Segurança

Grupo é privado: não há nada público nem busca, e só membros leem. O convite só é lido por quem tem o código. O resultado enviado não pode ser alterado por quem conduziu; só o dono corrige ou apaga. O último dono não consegue sair nem se rebaixar.
