Bricolage Grotesque — как положить файлы
========================================

1. Распакуйте скачанный архив с Google Fonts.

2. Скопируйте файлы в эту папку (public/fonts/):

   ВАРИАНТ A — variable font (один файл на все веса):
   BricolageGrotesque-VariableFont_opsz,wdth,wght.ttf

   ВАРИАНТ B — отдельные начертания:
   BricolageGrotesque-Regular.ttf   (или .woff2)
   BricolageGrotesque-Medium.ttf
   BricolageGrotesque-SemiBold.ttf
   BricolageGrotesque-Bold.ttf
   BricolageGrotesque-ExtraBold.ttf

3. Имена файлов должны совпадать с путями в src/index.css.
   Если Google отдал другие имена — либо переименуйте файлы,
   либо поправьте url() в @font-face в index.css.

4. Перезапустите dev-сервер:
   npm run dev -- --host
