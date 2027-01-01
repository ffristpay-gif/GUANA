# GUANA 7 — Vite + React

## Requisitos
- Node.js LTS instalado
- Visual Studio Code (opcional)

## Executar
Abra o terminal dentro desta pasta e execute:

```bash
npm install
npm run dev
```

Abra o endereço local indicado pelo Vite.

## Testar a compilação
```bash
npm run build
npm run preview
```

A pasta `dist` será criada depois de uma compilação bem-sucedida.

## Publicar na Vercel
- Importe este repositório GitHub na Vercel.
- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

## Nota de segurança
Este pacote é uma estrutura inicial funcional. Não inclui o fluxo original de recolha de PIN/OTP nem chamadas para transferir fundos. Não coloque chaves secretas ou credenciais privadas no frontend. Para funcionalidades reais, implemente autenticação e operações financeiras apenas através de integrações oficiais e um backend seguro.