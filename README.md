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
