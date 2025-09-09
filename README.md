# Calculadora de Produtividade do Café — PWA (sem login)

App estático, pronto para instalar como **PWA** (Android e iOS/Safari) e exportar como PDF.

## Publicar (GitHub Pages / Netlify / Vercel)
1. Faça upload de todos os arquivos da pasta.
2. Certifique-se de que **manifest.webmanifest**, **service-worker.js** e a pasta **icons/** estão no mesmo nível do `index.html`.
3. Abra o site no celular (Chrome/Android ou Safari/iOS) e use **Adicionar à tela inicial**. Também há um botão **Instalar app** que utiliza o evento `beforeinstallprompt` nos navegadores compatíveis.

## Offline
O `service-worker.js` faz cache dos arquivos essenciais e permite uso offline.

## Empacotar como app nativo (opcional)
Para gerar APK/AAB (Android) e IPA (iOS) sem reescrever o código, use **Capacitor**.

### Passo a passo (resumo)
```bash
# 1) Crie um projeto Node
mkdir cafe-produtivo-capacitor && cd $_
npm init -y
npm install @capacitor/core @capacitor/cli
npm install @capacitor/ios @capacitor/android

# 2) Copie os arquivos do PWA (index.html, style.css, script.js, manifest, service-worker, icons) para ./dist
mkdir dist
# (coloque todos os arquivos dentro de dist/)

# 3) Inicialize o Capacitor
npx cap init "Cafe Produtivo" "br.com.suaempresa.cafeprodutivo" --web-dir=dist

# 4) Adicione plataformas
npx cap add android
npx cap add ios

# 5) Sincronize e abra projetos nativos
npx cap sync
npx cap open android
npx cap open ios
```
- No Android Studio, gere **APK/AAB** para publicar ou instalar.
- No Xcode, configure assinaturas e gere o arquivo IPA para TestFlight/App Store.

> Dica: mantenha `start_url` do manifest como `"."` para funcionar bem em subpastas.

## Observações
- Todo o texto está em **português-BR**.
- Sem tela de login; apenas a calculadora.
- Exportação de **PDF** via jsPDF já incluída.
- Responsivo e com tema verde (agro).
- Rodapé fixo: “Desenvolvido por Felipe Silva - www.hackcafe.com.br”.
