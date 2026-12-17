# Podglądy na kubiakmaks.pl

GitHub Pages publikuje pliki z katalogu głównego gałęzi `main`. Strona główna wyświetla Serduszka. Każdy podgląd ma własny adres, np. `https://kubiakmaks.pl/moj-projekt/`.

1. Utwórz w katalogu głównym folder o krótkiej nazwie, np. `moj-projekt`. Umieść w nim `index.html` i wszystkie potrzebne pliki. Używaj ścieżek względnych, np. `./style.css` zamiast `/style.css`.
2. Jeśli projekt wymaga budowania, skopiuj do folderu zawartość katalogu wynikowego (np. `dist`), tak aby `index.html` znalazł się bezpośrednio w folderze projektu. Jeśli narzędzie wymaga ustawienia ścieżki bazowej, użyj `/moj-projekt/`.
3. Na GitHubie wybierz **Add file → Upload files** i prześlij folder projektu do `main`. Możesz też zapisać zmiany lokalnie i wykonać `git push`. Po wdrożeniu w zakładce **Actions** otwórz adres projektu.
4. Aby usunąć podgląd, usuń folder projektu z `main` i poczekaj na kolejne wdrożenie.

Podglądy są publiczne i działają pod wspólną domeną. Kod wszystkich projektów ma ten sam origin (`https://kubiakmaks.pl`) i może m.in. korzystać ze wspólnego `localStorage`. Publikuj tylko zaufane pliki, które mogą być publiczne.
