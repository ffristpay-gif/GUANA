# GuanaBlack — Painel de Gestão

Painel administrativo construído com React, Vite, Tailwind CSS e Supabase.

## Requisitos
- Node.js LTS
- npm

## Executar localmente
```bash
npm install
npm run dev
```

## Validar a compilação
```bash
npm run build
npm run preview
```

A compilação gera a pasta `dist`.

## Publicar na Vercel
- Importa o repositório GitHub na Vercel.
- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

## Configuração Supabase
Define `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nas variáveis de ambiente da Vercel.

## Integrações que exigem backend
Credenciais secretas de gateways, VMOS Cloud e UTMify devem ser guardadas em variáveis secretas do servidor e utilizadas por funções backend. Não as coloques no código frontend nem em localStorage. A página CloudPhones não simula dispositivos: a gestão real depende da configuração da API oficial do fornecedor.

## VMOS Cloud (CloudPhones reais)

A lista de dispositivos utiliza a VMOS Cloud OpenAPI através de uma Supabase Edge Function. As chaves nunca são enviadas ao frontend.

1. Instala e autentica a Supabase CLI no projecto ligado a este repositório.
2. Define as chaves obtidas em VMOS Cloud Console → Developer → API:
   ```bash
   supabase secrets set VMOS_ACCESS_KEY_ID="A_TUA_AK" VMOS_SECRET_ACCESS_KEY="A_TUA_SK"
   ```
3. Publica a função:
   ```bash
   supabase functions deploy vmos-cloud
   ```
4. Se a VMOS tiver uma whitelist de IP activa, autoriza o IP de saída utilizado pela função Supabase.

A função implementa a assinatura SHA-256 V2 e consulta `/vcpcloud/api/padApi/userPadList`. A visualização/controlo interactivo do ecrã do telefone requer também o SDK Web/H5 da VMOS e será uma etapa separada.

## Deploy e configuração das integrações

O workflow `Deploy Supabase Edge Functions` publica as funções `vmos-cloud` e `integration-settings` quando há alterações em `supabase/functions` ou pode ser executado manualmente.

Adiciona estes GitHub Actions repository secrets:
- `SUPABASE_ACCESS_TOKEN`: token pessoal de acesso à Supabase.
- `SUPABASE_PROJECT_REF`: referência do projecto Supabase que corresponde a `VITE_SUPABASE_URL`.

Para CloudPhones, adiciona também aos Supabase Edge Function Secrets:
- `VMOS_ACCESS_KEY_ID`
- `VMOS_SECRET_ACCESS_KEY`

Para UTMify, cria uma chave forte e aleatória e adiciona-a como Supabase Edge Function Secret:
- `INTEGRATION_ENCRYPTION_KEY`

A tabela privada `integration_secrets` é criada pela migration `supabase/migrations/20270101000100_integration_secrets.sql`. Aplica a migration no projecto Supabase antes de guardar o token UTMify. O token é cifrado com AES-GCM no servidor e não é devolvido ao frontend.

Depois de adicionares os GitHub secrets, executa o workflow **Deploy Supabase Edge Functions** em Actions. A função CloudPhones deixa de devolver erro de função inexistente depois de publicada no mesmo projecto Supabase da aplicação.
