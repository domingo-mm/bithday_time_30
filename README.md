# 📸 Fotobudka: zaproszenie na 30. urodziny

## Co zmieniasz i gdzie

Wszystko siedzi w folderze `content/`. Kodu nie trzeba dotykać.

| Plik | Co w nim jest |
|---|---|
| `content/impreza.json` | data, godzina, miejsce, adres, pinezka z mapy, termin potwierdzenia, adres arkusza |
| `content/teksty.json` | napisy na stronie, podpisy i tła zdjęć |
| `public/img/` | zdjęcia (nazwy plików wpisujesz w `teksty.json`) |

Zasady:
- Zmieniaj tylko tekst po dwukropku, w cudzysłowie. Przecinki na końcach linii zostaw.
- W tekstach działa `{imie}`, `{data}`, `{godzina}`, `{termin}`. W części `poWyslaniu` także `{gosc}` i `{osoby}`.
- Słowo w `*gwiazdkach*` w nagłówku dostaje kolor i podkreślenie.
- Datę wpisujesz raz (`start`). Dzień tygodnia, data na pasku zdjęć i link do Kalendarza Google liczą się same.
- Puste `miejsce` i `adres` = na stronie widać „Miejsce podam wkrótce”.
- `mapa`: link do pinezki z Google Maps (Udostępnij → Kopiuj link). Przycisk „Otwórz w Mapach Google” i „Jak dojechać” prowadzą wtedy dokładnie w to miejsce. Puste = mapa szuka po nazwie i adresie.
- Gdy w JSON jest błąd, `pnpm build` zatrzyma się i napisze po polsku, co poprawić.

## Arkusz Google z listą gości

1. Utwórz pusty arkusz na sheets.google.com.
2. **Rozszerzenia → Apps Script**, wklej całą zawartość `google/google-apps-script.gs` i zapisz.
3. Wybierz funkcję **przygotuj** → **Uruchom** → wybierz konto → **Zaawansowane → Przejdź do projektu → Zezwól**. Google ostrzega, bo to Twój własny, niezweryfikowany skrypt.
4. **Wdróż → Nowe wdrożenie → Aplikacja internetowa**. Wykonaj jako: **Ja**. Kto ma dostęp: **Każdy**.
5. Skopiowany adres (kończy się na `/exec`) wklej w `content/impreza.json` jako `sheetUrl`. Pole `email` możesz wtedy wyczyścić (`""`).

Po późniejszej zmianie skryptu: **Wdróż → Zarządzaj wdrożeniami → ✏️ → Nowa wersja → Wdróż**.

Bez arkusza (`sheetUrl: ""`) odpowiedzi przychodzą mailem przez FormSubmit. Po pierwszym zgłoszeniu kliknij link aktywacyjny w mailu (sprawdź spam).

**Test przed wysłaniem linku:** wyślij sobie zgłoszenie, sprawdź mail, wiersz w arkuszu i licznik na stronie, a potem usuń testowy wiersz.

## Publikacja na GitHub Pages

1. Utwórz na github.com puste, publiczne repozytorium, np. `urodziny`.
2. W folderze projektu:
   ```bash
   git remote add origin https://github.com/TWOJ-LOGIN/urodziny.git
   git push -u origin main
   ```
3. **Settings → Pages → Source: GitHub Actions**.
4. **Actions → Publikuj stronę → Run workflow** (tylko za pierwszym razem). Adres: `https://TWOJ-LOGIN.github.io/urodziny/`.

Potem wystarczy edytować JSON na github.com: otwórz plik → ✏️ → popraw → **Commit changes**. Po 1–2 minutach strona jest zaktualizowana. Gdy w JSON jest błąd, stara wersja działa dalej, a powód znajdziesz w zakładce **Actions**.

Publiczne repozytorium widzą wszyscy, razem z adresem imprezy, mailem i zdjęciami.

## Praca na komputerze

Potrzebny Node 22.12 lub nowszy i pnpm 12 lub nowszy (aktualizacja: `pnpm self-update`).

```bash
pnpm install
pnpm dev       # podgląd na żywo, http://localhost:5173
pnpm test      # testy liczenia gości, dat i treści
pnpm build     # gotowa strona w dist/
```

## Architektura (Feature-Sliced Design)

Warstwa importuje tylko z warstw pod nią.

```
src/
  app/        start aplikacji, kolory i czcionki (styles/global.css)
  pages/      invitation: składa stronę z widgetów
  widgets/    hero, facts, rsvp-section, sticky-cta, page-footer
  features/   rsvp (formularz i wysyłka), add-to-calendar
  entities/   event (impreza), guest (kadr z gośćmi, licznik)
  shared/     przyciski, pola, daty, odmiana, odczyt content/
scripts/
  tresci.mjs    sprawdza JSON i uzupełnia podgląd linku
  rysunki.mjs   generator ilustracji (pnpm rysunki)
```
