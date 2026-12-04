# AutoVistoria 360 - Aluno #10

Laudo Fotografico de Locacao e Sinistros.
Stack: React, Vite, Tailwind, Capacitor e Supabase.

O app registra o estado do veiculo na retirada e na devolucao com foto (camera nativa), GPS e alerta local de lacre digital.

- Tabela: `vistorias_veiculos`
- Bucket: `laudos-veiculos`
- Plugins: `@capacitor/camera`, `@capacitor/geolocation`, `@capacitor/local-notifications`

## Demonstracao do app

Prints do app rodando no Android (APK gerado pelo GitHub Actions).

### Telas do aplicativo

| Login | Permissao da camera | Permissao do GPS |
| :---: | :---: | :---: |
| <img src="docs/prints/01-login.webp" width="220" alt="Tela de login"> | <img src="docs/prints/02-permissao-camera.webp" width="220" alt="Permissao da camera"> | <img src="docs/prints/03-permissao-gps.webp" width="220" alt="Permissao do GPS"> |

| Notificacao local | Vistorias registradas |
| :---: | :---: |
| <img src="docs/prints/04-permissao-notificacao.webp" width="220" alt="Permissao de notificacao"> | <img src="docs/prints/05-vistorias-registradas.webp" width="220" alt="Lista de vistorias"> |

### Supabase

Registros gravados na tabela `vistorias_veiculos`:

<img src="docs/prints/06-supabase-tabela.png" width="900" alt="Tabela vistorias_veiculos no Supabase">

Arquivos de imagem salvos no bucket `laudos-veiculos`:

<img src="docs/prints/07-supabase-storage.png" width="900" alt="Bucket laudos-veiculos no Supabase Storage">

## Passo 1 - Supabase

Crie um projeto em https://supabase.com.

Abra o SQL Editor, crie uma nova query, cole o conteudo de `supabase/schema.sql` e clique em Run. Isso cria a tabela, o RLS, o bucket e as politicas do Storage.

Em Authentication > Providers > Email, desative "Confirm email" para facilitar os testes (opcional).

Em Project Settings > API, copie a Project URL e a chave anon public.

## Passo 2 - Rodar no computador

Requisito: Node 20 ou superior.

```bash
cp .env.example .env
npm install
npm run dev
```

Edite o arquivo `.env` com a URL e a anon key do Supabase antes de rodar. O app abre em http://localhost:5173.

Teste o fluxo: criar conta, entrar, tirar foto, capturar GPS e salvar.

## Passo 3 - Testar no Android (opcional)

Requisitos: Android Studio e JDK 17. A pasta `android/` ja vem configurada com as permissoes.

```bash
npm run cap:sync
npm run cap:open
```

## Passo 4 - Subir no GitHub e gerar o APK

Cadastre os secrets em Settings > Secrets and variables > Actions do repositorio:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Depois envie o codigo:

```bash
git init
git add .
git commit -m "feat: AutoVistoria 360"
git branch -M main
git remote add origin https://github.com/guiconst/Vistoria-Aula-18.git
git push -u origin main
```

Abra a aba Actions. O workflow `.github/workflows/android.yml` roda sozinho e gera o APK em cerca de 5 minutos. Baixe em Artifacts, no item `autovistoria360-debug-apk`.

O arquivo `.env` nao vai para o GitHub porque esta no `.gitignore`. As chaves entram no build pelos Secrets.

## Passo 5 - Prints da entrega

- Tela do app com login e formulario com foto e coordenadas GPS
- Supabase > Table Editor > `vistorias_veiculos` com o registro
- Supabase > Storage > `laudos-veiculos` com a imagem
- Link do repositorio publico

## Problemas comuns

**Tela "Supabase nao configurado":** falta o `.env`. Crie e reinicie o `npm run dev`.

**Erro de row-level security no upload:** rode o `schema.sql` completo, ele cria as politicas do Storage.

**"Email not confirmed" no login:** desative Confirm email no Supabase ou confirme pelo e-mail recebido.

**APK sem conexao com o banco:** os Secrets `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nao foram cadastrados.

**Notificacao nao aparece:** no Android 13 ou superior, aceite a permissao de notificacoes ao salvar.

## Estrutura

```text
src/lib/native.js               camera, GPS e notificacao local
src/lib/supabase.js             cliente Supabase
src/context/AuthContext.jsx     sessao global
src/components/ProtectedRoute.jsx   protecao de rota
src/pages/Login.jsx             login e cadastro
src/pages/Vistorias.jsx         formulario, upload e listagem
supabase/schema.sql             SQL do Aluno 10
.github/workflows/android.yml   esteira do APK
```
