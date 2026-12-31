# CASTO • Forklift Simulator

Polski symulator elektrycznego wózka przegubowego. Gra działa w przeglądarce z WebGL 2, bez logowania. Najwygodniej grać w poziomie.

## Pierwsze zadanie

Wybierz poranną zmianę. Startujesz równolegle do regału 58 przy miejscu 04. W trybie ASSIST wykonaj następujące czynności.

Zatrzymaj wózek z widłami poniżej 42 cm. Wysiądź klawiszem F. Idź W do wejścia od strony głównego ciągu i zamknij je klawiszem G. Idź S do przeciwnego końca i ponownie użyj G. Poczekaj, aż klienci opuszczą alejkę. Wróć do kabiny i naciśnij F. Na telefonie użyj przycisków Wysiądź i Barierka. Po pracy otwórz oba przejścia.

1. Przytrzymaj D do 90° i puść. Podnieś widły do 5,04 m. Przy końcu przytrzymaj lewy Shift, aby zwolnić hydraulikę.
2. Przytrzymaj Shift i wjedź powoli klawiszem W. Hamuj spacją. Po komunikacie o wsunięciu wideł zatrzymaj wózek i unieś do około 5,20 m.
3. Wycofaj się Shift + S, aż ładunek minie belkę i przegub wróci do około 90°. Zatrzymaj wózek. Przy zbyt dalekim wycofaniu skoryguj tor.
4. Opuść widły do 1,90 m, wjedź ponownie z Shift + W w wolne miejsce 58-04-1 i opuść paletę na belkę. Za odłożenie nieuszkodzonej palety otrzymasz 100 pkt.
5. Wycofaj widły przed wyprostowaniem przegubu klawiszem X.

Po puszczeniu gazu wózek toczy się. Bez Shift pełny skręt pozwala obracać się wokół punktu przesuniętego w bok o 22 cm od środka tylnej osi. W ASSIST przytrzymaj Shift podczas pracy bokiem, aby układ korygował przegub. Wysoko uniesiony ładunek rozkołysze maszt podczas przyspieszania, hamowania i zmiany kierunku. W trybie REALISTIC utrzymujesz kierunek wideł ręczną korektą kąta przegubu. Akumulator uzupełnisz w strefie Ładowanie na południu hali. Terminal pozwala upuścić ładunek. Upadek powyżej 30 cm uszkadza towar.

## Sterowanie

| Klawisze | Funkcja |
| --- | --- |
| W, S, spacja | Jazda, cofanie, hamulec |
| 1–9, 0 | Położenie pedału 10–90% i 100% |
| Lewy Shift | Wolny podjazd, precyzyjny skręt i podnoszenie |
| A, D, X | Przegub i prostowanie |
| Strzałki, Q/E | Podnoszenie, przesuw boczny, pochylenie |
| Przeciąganie, kółko | TPP, obrót i zoom |
| H, L, B | Klakson, reflektor, kogut |
| M, Tab, Esc | Mapa, terminal, pauza |
| R przez 1,3 s | Powrót do pozycji początkowej |
| F3 | FPS, liczba wywołań rysowania i rozdzielczość |

Aby spalić gumę, przytrzymaj W i spację albo jednocześnie gaz i hamulec na ekranie. Po puszczeniu hamulca wózek rusza. Żółte obrysy na posadzce oznaczają zajęte miejsce po ukrytym regale. Duża liczba to alejka, mała to numer przęsła.

Ekran dotykowy obsługuje kilka przycisków naraz. Obracaj palec po obwodzie kierownicy. Pół obrotu daje skręt o 90°. Przeciągnij palec w dół od punktu naciśnięcia gazu, aby zmniejszyć moc. ▲ i ▼ sterują jazdą, ■ hamuje, ± spowalnia podnoszenie i jazdę. Rozsuń dwa palce na scenie, aby przybliżyć widok.

## Uruchomienie

Użyj Node.js 24 i npm. Polecenia wykonuj w katalogu repozytorium.

~~~sh
npm ci
npm run dev
~~~

Ścieżka aplikacji to /casto/. Polecenie npm run standalone sprawdza typy, buduje wersję produkcyjną w dist i zapisuje dodatkowo samodzielny plik dist/CASTO.html z osadzonym kodem i fontami. PWA używa HTTPS lub localhost. Zapis preferencji i wyników wymaga localStorage.

## Testy

Po npm run standalone uruchom npm run preview na porcie 4173, a następnie npm test w drugim terminalu. Domyślna ścieżka Chromium to /usr/bin/chromium. Zmienna CHROME pozwala ją zastąpić.

- maneuver.mjs wykonuje symulację ze stałym krokiem czasu przez klawiaturę Playwright. Pomija rysowanie WebGL w tym teście. Sprawdza pobranie z boku, odłożenie, punkty, zmianę kamery i jazdę z ładunkiem.
- smoke.mjs renderuje właściwy WebGL w Chromium, zapisuje zrzuty w shots dla pięciu rozdzielczości i sprawdza dotyk na stronie CASTO.html przez HTTP. QUICK=1 pomija serię zrzutów.

## Publikacja

GitHub Pages publikuje katalog główny gałęzi main. Przed wysłaniem zmian uruchom npm run pages i dołącz wygenerowany index.html oraz pliki PWA do commita. Szablon źródłowy jest w client/index.html. Po zmianie źródła na GitHub Actions workflow publikuje dist. Adres gry to https://nobodymichael.github.io/casto/.

## Model i ograniczenia

Jednostka świata odpowiada metrowi. src/map.ts określa alejki, strefy i adresy. src/products.ts zawiera asortyment, masy, kolory oraz szerokości. src/art.ts odpowiada za proceduralne regały i ładunki, src/truck.ts za pojazd, src/sim.ts za ruch i kontakty, src/view.ts za kamery, a src/main.ts za przebieg gry i HUD.

Układ odtworzono na podstawie fragmentu PRZED i zdjęć. W górnej części mapy znajdują się alejki 45–57, a w dolnej 52–60. Przejazdy poszerzono względem planu dla łatwiejszego manewrowania. Długości przęseł, szerokość głównego ciągu, pozycje stref pomocniczych oraz adresy paletowe są oszacowane. Regały przy prawej ścianie są podzielone na dwie sekcje. Parametry znajdują się w src/map.ts. Każda alejka ma osobną numerację obu stron. W pierwszej kolejności numerowane są przęsła po prawej stronie mapy od głównego ciągu w kierunku końca alejki. Sterowanie dotykowe opracowano na podstawie później dostarczonego zrzutu gry. Wózek jest autorską interpretacją [elektrycznej serii Aisle Master](https://aisle-master.com/products/ac-electric-aisle-master/). Model wykorzystuje napęd wzdłuż osi przedniej sekcji i obrót nadwozia wyznaczony przez rozstaw osi. Rozstaw, geometria, punkt obrotu i parametry hydrauliki są przybliżone. To gra rekreacyjna, nie materiał szkoleniowy.

Kolizje są uproszczone. Ładunki mają prostokątne obrysy, a przy upuszczeniu spadają z przyspieszeniem 9,81 m/s². Kamera wycina fragment regału zasłaniający operatora. Zdarzenia radiowęzła są tekstowe z sygnałem. Sprzętowe wyniki FPS na telefonach wymagają pomiaru na urządzeniach.

## Zdarzenia w hali

Q i E przechylają maszt wraz z podjętą paletą do 6°. Przed wsunięciem wideł wyrównaj maszt. Masa wydłuża hamowanie. Tylko w trybie REALISTIC mocne uderzenie może przewrócić sekcję regału z zapasem i kosztuje 100 punktów. Symulacja obraca i odkształca całą sekcję, bez osobnej fizyki każdego worka. W terminalu można wezwać ekipę naprawczą.

Szymon w szelkach stoi przy dostawach. Inspektor BHP patroluje główny ciąg oraz alejki 55 i 58. W promieniu 5,5 m może zatrzymać wózek i odjąć 50 punktów za szybką jazdę, przewożenie palety powyżej 1,5 m lub podnoszenie wideł ponad 2 m w niezabezpieczonej alejce. Opuść widły poniżej 1,3 m, żeby wznowić jazdę po kontroli.

Przed alejką 58 znajduje się kasa budowlana i automatyczna brama na parking. Kamil stoi przy palarni. Po drugiej stronie hali za alejką 55 znajdziesz siwego Marcina w stolarni i bramę na zaplecze. Pozostałe działy sklepu znajdują się na zachód od alejek budowlanych. Rozmieszczenie obiektów poza działem budowlanym jest orientacyjne.

Test scenariuszy fizycznych uruchom poleceniem node physics-test.mjs. Test tworzy własną scenę w Chromium i sprawdza nachylenie, upadek, kontrolę BHP oraz przewrócenie regału.

## Sandbox i Demolka

Naciśnij P lub dotknij żółtego przycisku Ładunki. Zatrzymaj wózek, wyrównaj maszt i wybierz towar. OSB XXL ma 2,50 m szerokości, pakiet drzwi 2,14 m, a 64 worki betonu ważą 1600 kg. Dostępne są też wiadra farby, kanistry gruntu i puste europalety. Zrzucaj ładunek klawiszem Z lub przyciskiem w menu P. Opcja sprzątania usuwa uszkodzone palety i przywraca regały.

Demolka wyłącza interwencje BHP i ułatwia przewracanie regałów. W tym trybie otrzymujesz 100 pkt za przewrócenie regału oraz punkty odpowiadające energii uderzenia uszkodzonej palety w kJ. Gra liczy energię z masy i prędkości pionowej. Odłamki są efektem wizualnym.

W ustawieniach grafiki można przełączać tryb PIXEL oraz zwykłe skalowanie. Efekty dźwiękowe są generowane w Web Audio. Test sterowania i punktacji uruchamia polecenie node sandbox-test.mjs po npm run pages i uruchomieniu npm run preview. Test node audio-test.mjs zapisuje próbkę efektów dźwiękowych w /tmp/casto-audio.wav.


## Ekspozycje i wózek

Alejki 45, 47 i 49 mają dwa poziomy wystawowe bez adresów paletowych. W pozostałych alejkach poziom 0 jest przeznaczony na sprzedaż. Po prawej od 55 stoi stolarnia z paletami OSB. Przy bramie jest ekspozycja płyt 2800 × 2070 mm. Płyty GK znajdują się przy kasie. Nazwy serii i znaki graficzne wymyślono na potrzeby gry.

Przegub ma osobne odległości do tylnej i przedniej osi (1,57 i 0,22 m). Przy bardzo małej prędkości model dopuszcza boczne szorowanie opon. Jedyną kamerą jazdy jest TPP. Napęd, hydraulika i puls cofania wykorzystują przetworzone próbki z efektu wygenerowanego w Sound.

## Drift

Na szerokim przejeździe rozpędź wózek do 15–20 km/h. Skręć do około 25–35° i krótko naciśnij spację lub pedał hamulca na ekranie. Puść hamulec i skręć w przeciwną stronę, potem wyprostuj przegub klawiszem X. Wskaźnik DRIFT pokazuje kąt znoszenia tylnej osi. Na śliskiej nawierzchni tył dłużej odzyskuje przyczepność. Shift wyłącza poślizg boczny podczas precyzyjnego podjazdu.

## Plac driftowy

Wybierz Plac driftowy. Na otwartym asfalcie masz do dyspozycji sportowy wózek w stylu Pandem. Kolorowe oznaczenia są punktami odniesienia do ósemek i bączków. Kierunek nadwozia i tor ruchu są niezależne. Na minimapie strzałka pokazuje ustawienie wózka, a turkusowa kreska kierunek jazdy do przodu.

- Przytrzymaj W i skręć A lub D, żeby utrzymać szeroki poślizg.
- Dołóż spację bez puszczania gazu, żeby zrobić ciasny bączek. Na ekranie dotykowym trzymaj gaz, skręt i hamulec.
- Zmień stronę skrętu przy wciśniętym gazie, żeby połączyć dwa poślizgi. Masz 1,6 s na podtrzymanie serii. Mnożnik rośnie do ×8.
- Puść gaz i wyprostuj przegub klawiszem X, żeby odzyskać przyczepność. Kontakt z bandą kończy serię. R rozpoczyna nową sesję. Rekord serii zapisuje się lokalnie.

W trybie PIXEL gra renderuje scenę w niskiej rozdzielczości z ograniczoną paletą, ditheringiem i ciemnymi konturami. Interfejs pozostaje w rozdzielczości ekranu.
