# Gastano Menos Web

Interface React/Vite do ambiente financeiro compartilhado. Contas liberadas
acessam as mesmas transações e categorias. Administradores encontram **Usuários**
no menu e em `/admin/users`, com cadastro, edição de perfil e liberação/bloqueio.
As permissões são verificadas pelo backend; o login consulta `/auth/me`.

## Executar localmente

```sh
npm ci
npm run dev
```

A API precisa incluir a migration `000006_add_user_access` e ter um administrador
criado pelo comando `cmd/create-admin` do backend. Consulte
`gastano_menos/docs/administracao.md` no workspace para o procedimento completo.
Esta interface não cria automaticamente o primeiro administrador.

A URL padrão é `/api`. Em produção, o Nginx encaminha `/api/*` para
`http://app:8080/*`, removendo o prefixo. O frontend não incorpora o IP público.
Use o Compose integrado em `../gastano_menos/docker-compose.yml`: o serviço
`app` precisa estar na mesma rede do Nginx. O perfil `web-prod` deste repositório,
isoladamente, não fornece o backend nem sua rede.

Com `npm run dev`, o Vite encaminha `/api` para `http://localhost:8080`.
Para outro backend de desenvolvimento, use `API_PROXY_TARGET=http://host:8080
npm run dev` (variável do processo Node, sem exposição ao navegador).
O Compose de desenvolvimento usa `VITE_API_URL=http://localhost:8080` para
acesso direto pelo navegador ao backend publicado no host; esse modo requer CORS.

`VITE_API_URL` continua disponível como sobrescrita antes do build/dev para
clientes externos. No Docker, use `--build-arg VITE_API_URL=...` somente quando
quiser sobrescrever `/api`. Essa variável é pública; não inclua credenciais.

Consulte [operação, validação e rollback](../gastano_menos/docs/proxy-reverso.md).

## Verificações

```sh
npm run build
npm run lint
```

O frontend trata 401 centralmente, limpa a sessão e verifica perfil antes de
abrir a administração. O backend bloqueia as requisições imediatamente quando
o acesso é revogado. A interface também consulta a sessão ao ganhar foco e a
cada minuto. Erros 403 não são tratados como senha inválida.

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

### Despesas e estornos

No cadastro e edição, informe o valor sem sinal e selecione `Gasto (saída)` ou
`Estorno / crédito (entrada)`. O frontend envia gastos negativos e créditos
positivos com tipo `EXPENSE`; receitas continuam positivas. Estornos reduzem
a despesa líquida da categoria e não aumentam as receitas. Totais negativos de
despesas indicam créditos superiores aos gastos. O backend deve estar atualizado
com a migration `000007_signed_expenses`; as versões precisam ser implantadas
em conjunto, com gravações suspensas durante a migração.

Execute `npm test` para validar os sinais enviados e os totais líquidos de
compras, estornos parciais/totais e créditos superiores aos gastos.

### Imagem para Compose

O Compose integrado do backend seleciona a imagem do frontend por
`${WEB_IMAGE:-gastano-web}:${IMAGE_TAG:-prod}`. Construa-a neste repositório com:

```bash
docker build --build-arg VITE_API_URL=/api -t gastano-web:qa .
```

Depois, no repositório do backend, execute
`IMAGE_TAG=qa docker compose up -d --no-build`. O Nginx encaminha `/api` ao
serviço `app` da mesma rede. Veja o README do backend para publicação em registry
e cuidados com migrations. O serviço `web-prod` deste repositório também usa
imagem pronta com a mesma seleção de tag, mas exige que `app` esteja acessível
na rede do container. Prefira o Compose integrado para subir a aplicação completa.
O serviço `web` de desenvolvimento continua utilizando `Dockerfile.dev`.
