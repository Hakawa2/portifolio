# Hakawã Alves

Portfólio estático em Vite e TypeScript. Use Node 22.12+ ou 24, rode `npm ci` e inicie com `npm run dev`. Para validar os tipos e gerar dist, use `npm run build`. Confira o resultado com `npm run preview`.

Os cards e as descrições ficam no index.html. Sem JavaScript, cada card expande com details. Com JavaScript, o mesmo conteúdo abre em um diálogo. As prévias em src/assets são capturas estáticas das páginas de Ponce Soluções, Rhay Silva, Help Acabamentos e Studio Thay Silva. Os cases do Itaú são textuais.

A chuva contínua usa Three.js no desktop e Canvas 2D em telas pequenas ou sem WebGL 2. O botão permite pausar e retomar. A animação para quando a aba ou o cabeçalho ficam ocultos. A entrada do Byte usa GSAP. O conteúdo funciona sem WebGL e as animações respeitam a preferência por movimento reduzido.

## Publicação no GitHub Pages

Em **Settings → Pages → Build and deployment → Source**, selecione **GitHub Actions**. O workflow `.github/workflows/pages.yml` compila a cada push na `main` e publica apenas `dist/`. Se a configuração mudar após o merge, execute o workflow manualmente em **Actions → Publicar portfólio no GitHub Pages → Run workflow**.

O HTML da raiz é a entrada do Vite e referencia TypeScript. Publicar a raiz diretamente mantém as prévias e a chuva em CSS, mas impede o carregamento dos módulos do Vite.
