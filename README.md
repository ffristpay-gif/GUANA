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
