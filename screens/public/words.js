// The app in other languages: English | French | Spanish | Polish. {0} and {1} stand for names and numbers.
const WORDS_IN_APP = `
Home|Accueil|Inicio|Start
Calendar|Calendrier|Calendario|Kalendarz
Weather|Météo|Clima|Pogoda
Stocks|Bourse|Bolsa|Giełda
Sports|Sports|Deportes|Sport
Family|Famille|Familia|Rodzina
Games|Jeux|Juegos|Gry
Music|Musique|Música|Muzyka
Music (Spotify)|Musique (Spotify)|Música (Spotify)|Muzyka (Spotify)
Settings|Réglages|Ajustes|Ustawienia
Photos|Photos|Fotos|Zdjęcia
Phone typing|Saisie au téléphone|Escribir con el teléfono|Pisanie z telefonu
News|Actualités|Noticias|Wiadomości
Markets|Marchés|Mercados|Rynki
Today|Aujourd’hui|Hoy|Dzisiaj
Today 🎉|Aujourd’hui 🎉|Hoy 🎉|Dzisiaj 🎉
Tomorrow|Demain|Mañana|Jutro
Yesterday|Hier|Ayer|Wczoraj
Last hour|Depuis 1 heure|En la última hora|Ostatnia godzina
Nothing found|Aucun résultat|Sin resultados|Nic nie znaleziono
Search isn’t working right now|La recherche ne fonctionne pas pour l’instant|La búsqueda no funciona ahora|Wyszukiwanie teraz nie działa
{0} min|{0} min|{0} min|{0} min
{0} hr|{0} h|{0} h|{0} godz.
{0} d|{0} j|{0} d|{0} d
{0} sec|{0} s|{0} s|{0} s
1 hour|1 heure|1 hora|1 godz.
24 hours|24 heures|24 horas|24 godz.
in {0} days|dans {0} jours|en {0} días|za {0} dni
All day|Toute la journée|Todo el día|Cały dzień
Up next|À venir|A continuación|Następne
Nothing else today or tomorrow|Rien d’autre aujourd’hui ni demain|Nada más hoy ni mañana|Nic więcej dziś ani jutro
What’s next, on Home and by month|La suite, sur l’accueil et par mois|Lo que sigue, en Inicio y por mes|Co dalej: na ekranie Start i w widoku miesiąca
Your forecast and other cities|Vos prévisions et d’autres villes|Tu pronóstico y otras ciudades|Twoja prognoza i inne miasta
Prices and news beside the clock|Cours et actualités à côté de l’horloge|Precios y noticias junto al reloj|Ceny i wiadomości obok zegara
Scores and your teams|Résultats et vos équipes|Resultados y tus equipos|Wyniki i Twoje drużyny
Shopping, chores and birthdays|Courses, tâches et anniversaires|Compras, tareas y cumpleaños|Zakupy, obowiązki i urodziny
Games, math and coloring|Jeux, maths et coloriage|Juegos, matemáticas y colorear|Gry, matematyka i kolorowanie
A remote for Spotify|Une télécommande pour Spotify|Un control remoto para Spotify|Pilot do Spotify
TV, if you’ve installed it|La télé, si elle est installée|TV, si la instalaste|Telewizja, jeśli jest zainstalowana
Open-source TV, if you’ve installed it|Télé open source, si elle est installée|TV de código abierto, si la instalaste|Telewizja open source, jeśli jest zainstalowana
Talk or type to Claude|Parler ou écrire à Claude|Habla o escribe a Claude|Mów lub pisz do Claude’a
When nobody touches the screen|Quand personne ne touche l’écran|Cuando nadie toca la pantalla|Gdy nikt nie dotyka ekranu
Scan a code to type here|Scannez un code pour écrire ici|Escanea un código para escribir aquí|Zeskanuj kod, by tu pisać
Day|Jour|Día|Dzień
Week|Semaine|Semana|Tydzień
Month|Mois|Mes|Miesiąc
List|Liste|Lista|Lista
Nothing planned|Rien de prévu|Nada planeado|Brak planów
+{0} more|+{0} de plus|+{0} más|+{0} więcej
Loading your calendar…|Chargement du calendrier…|Cargando tu calendario…|Wczytywanie kalendarza…
Nothing in the next 7 days|Rien dans les 7 prochains jours|Nada en los próximos 7 días|Nic w ciągu najbliższych 7 dni
Coming up|À venir|Próximos eventos|Nadchodzące
Loading…|Chargement…|Cargando…|Wczytywanie…
Busy|Occupé|Ocupado|Zajęte
Connect your calendar to see events|Connectez votre calendrier pour voir les événements|Conecta tu calendario para ver los eventos|Połącz kalendarz, aby widzieć wydarzenia
What’s on this week?|Qu’y a-t-il cette semaine ?|¿Qué hay esta semana?|Co jest w tym tygodniu?
Do I need an umbrella tomorrow?|Faut-il un parapluie demain ?|¿Necesito paraguas mañana?|Czy jutro będzie potrzebny parasol?
When do my teams play next?|Quand jouent mes équipes ?|¿Cuándo juegan mis equipos?|Kiedy grają moje drużyny?
Tell me a short bedtime story|Raconte-moi une petite histoire du soir|Cuéntame un cuento corto para dormir|Opowiedz mi krótką bajkę na dobranoc
Tap to talk|Touchez pour parler|Toca para hablar|Dotknij, aby mówić
One moment…|Un instant…|Un momento…|Chwileczkę…
Listening… tap when you’re done|J’écoute… touchez quand vous avez fini|Escuchando… toca al terminar|Słucham… dotknij, gdy skończysz
Working out what you said…|Je déchiffre vos paroles…|Entendiendo lo que dijiste…|Rozpoznaję słowa…
Thinking…|Je réfléchis…|Pensando…|Myślę…
Tap to stop|Touchez pour arrêter|Toca para parar|Dotknij, aby zatrzymać
The microphone wasn’t allowed. Tap again and choose Allow|Le micro n’est pas autorisé. Touchez encore et choisissez Autoriser|No se permitió el micrófono. Toca de nuevo y elige Permitir|Brak zgody na mikrofon. Dotknij ponownie i wybierz Zezwól
The microphone isn’t working right now|Le micro ne fonctionne pas pour l’instant|El micrófono no funciona ahora|Mikrofon teraz nie działa
I didn’t hear anything. Tap and try again|Je n’ai rien entendu. Touchez et réessayez|No oí nada. Toca e inténtalo de nuevo|Nic nie słyszę. Dotknij i spróbuj ponownie
I didn’t catch that. Try again a little closer|Je n’ai pas compris. Réessayez d’un peu plus près|No te entendí. Inténtalo más cerca|Nie rozumiem. Spróbuj trochę bliżej
Ask me anything|Posez-moi une question|Pregúntame lo que quieras|Zapytaj mnie o cokolwiek
I can check your calendar, weather, teams, stocks and lists.|Je peux consulter votre calendrier, la météo, vos équipes, la bourse et vos listes.|Puedo ver tu calendario, el clima, tus equipos, la bolsa y tus listas.|Mogę sprawdzić kalendarz, pogodę, drużyny, giełdę i listy.
Use the Claude website|Utiliser le site de Claude|Usar el sitio web de Claude|Użyj strony Claude
Talk to Claude right here|Parlez à Claude ici même|Habla con Claude aquí mismo|Rozmawiaj z Claude’em tutaj
Connect it once with a key from your Claude account. Or open the Claude website, which has its own sign-in.|Connectez-le une fois avec une clé de votre compte Claude. Ou ouvrez le site de Claude, qui a sa propre connexion.|Conéctalo una vez con una clave de tu cuenta de Claude. O abre el sitio web de Claude, que tiene su propio inicio de sesión.|Połącz raz kluczem ze swojego konta Claude. Albo otwórz stronę Claude, która ma własne logowanie.
Connect Claude|Connecter Claude|Conectar Claude|Połącz Claude’a
New chat|Nouvelle discussion|Nuevo chat|Nowa rozmowa
Turn on the microphone|Activer le micro|Activar el micrófono|Włącz mikrofon
Ask|Demander|Preguntar|Zapytaj
Ask Claude|Demander à Claude|Pregunta a Claude|Zapytaj Claude’a
Can’t reach Claude. Check the Wi-Fi|Claude est injoignable. Vérifiez le Wi-Fi|No se puede conectar con Claude. Revisa el wifi|Brak połączenia z Claude’em. Sprawdź Wi-Fi
Claude is busy. Try again in a minute|Claude est occupé. Réessayez dans une minute|Claude está ocupado. Inténtalo en un minuto|Claude jest zajęty. Spróbuj za minutę
Claude can’t help with that one|Claude ne peut pas aider pour cela|Claude no puede ayudar con eso|Claude nie może w tym pomóc
Claude didn’t finish that answer. Try asking again|Claude n’a pas terminé sa réponse. Reposez la question|Claude no terminó esa respuesta. Pregunta de nuevo|Claude nie dokończył odpowiedzi. Zapytaj ponownie
Claude didn’t accept that key. Copy it again, or make a new one|Claude a refusé cette clé. Copiez-la de nouveau ou créez-en une autre|Claude no aceptó esa clave. Cópiala de nuevo o crea otra|Claude nie przyjął tego klucza. Skopiuj go ponownie lub utwórz nowy
Your Claude account is out of API credit|Votre compte Claude n’a plus de crédit API|Tu cuenta de Claude no tiene crédito de API|Na koncie Claude skończyły się środki API
Your monthly spending limit has been reached|Votre limite de dépenses mensuelle est atteinte|Alcanzaste tu límite de gasto mensual|Osiągnięto miesięczny limit wydatków
That key isn’t allowed to use Claude Opus|Cette clé n’a pas accès à Claude Opus|Esa clave no puede usar Claude Opus|Ten klucz nie ma dostępu do Claude Opus
Claude couldn’t answer (error {0})|Claude n’a pas pu répondre (erreur {0})|Claude no pudo responder (error {0})|Claude nie mógł odpowiedzieć (błąd {0})
Listening stopped. Try again|L’écoute s’est arrêtée. Réessayez|Dejé de escuchar. Inténtalo de nuevo|Słuchanie przerwane. Spróbuj ponownie
Shopping|Courses|Compras|Zakupy
Chores|Tâches|Tareas|Obowiązki
Birthdays|Anniversaires|Cumpleaños|Urodziny
Clear ticked|Effacer les cochés|Borrar marcados|Usuń zaznaczone
Nothing to buy|Rien à acheter|Nada que comprar|Nic do kupienia
No chores yet|Aucune tâche|Aún no hay tareas|Brak obowiązków
No birthdays yet|Aucun anniversaire|Aún no hay cumpleaños|Brak urodzin
Add an item|Ajouter un article|Añadir un artículo|Dodaj rzecz
Add a daily chore|Ajouter une tâche quotidienne|Añadir una tarea diaria|Dodaj codzienny obowiązek
Name|Nom|Nombre|Imię
Shopping item|Article|Artículo|Produkt
Chore|Tâche|Tarea|Obowiązek
Add item|Ajouter l’article|Añadir artículo|Dodaj rzecz
Add chore|Ajouter la tâche|Añadir tarea|Dodaj obowiązek
Add birthday|Ajouter l’anniversaire|Añadir cumpleaños|Dodaj urodziny
Tap to start|Touche pour commencer|Toca para empezar|Dotknij, aby zacząć
Level {0} – tap to start|Niveau {0} – touche pour commencer|Nivel {0} – toca para empezar|Poziom {0} – dotknij, aby zacząć
Tap to continue|Touche pour continuer|Toca para continuar|Dotknij, aby kontynuować
Game over|Partie terminée|Fin del juego|Koniec gry
Paused – tap to carry on|En pause – touche pour continuer|En pausa – toca para seguir|Pauza – dotknij, aby grać dalej
{0} – tap to play again|{0} – touche pour rejouer|{0} – toca para jugar otra vez|{0} – dotknij, aby zagrać ponownie
{0} – tap for the next round|{0} – touche pour la manche suivante|{0} – toca para la siguiente ronda|{0} – dotknij, aby zacząć następną rundę
Tap to start. Swipe, or tap the side you want to go to|Touche pour commencer. Glisse, ou touche le côté où tu veux aller|Toca para empezar. Desliza, o toca el lado al que quieres ir|Dotknij, aby zacząć. Przesuń palcem albo dotknij strony, w którą chcesz iść
No moves left|Plus aucun coup possible|No quedan movimientos|Brak ruchów
Done in {0} moves|Réussi en {0} coups|Hecho en {0} movimientos|Gotowe. Ruchy: {0}
{0} wins|{0} gagne|Gana {0}|Wygrywa {0}
It’s a draw|Match nul|Empate|Remis
Computer|Ordinateur|Computadora|Komputer
Length|Longueur|Longitud|Długość
Best|Record|Récord|Rekord
Score|Score|Puntos|Wynik
Moves|Coups|Movimientos|Ruchy
Turn|Tour|Turno|Kolej
Question|Question|Pregunta|Pytanie
Points|Points|Puntos|Punkty
Level|Niveau|Nivel|Poziom
Lives|Vies|Vidas|Życia
Tries|Essais|Intentos|Próby
Runs|Points|Carreras|Punkty
Inning|Manche|Entrada|Zmiana
Outs|Retraits|Outs|Auty
Time|Temps|Tiempo|Czas
Stars|Étoiles|Estrellas|Gwiazdki
In a row|D’affilée|Seguidas|Z rzędu
long|de long|de largo|długości
moves|coups|movimientos|ruch.
move|coup|movimiento|ruch
wins|victoires|victorias|wygr.
win|victoire|victoria|wygrana
words|mots|palabras|sł.
word|mot|palabra|słowo
points|points|puntos|pkt
point|point|punto|pkt
runs|points|carreras|pkt
run|point|carrera|pkt
Easy|Facile|Fácil|Łatwy
Medium|Moyen|Medio|Średni
Hard|Difficile|Difícil|Trudny
Ages {0}|{0} ans|{0} años|{0} lat
Snake|Serpent|Serpiente|Wąż
Arcade|Arcade|Arcade|Zręcznościowe
Puzzles and art|Énigmes et art|Rompecabezas y arte|Łamigłówki i sztuka
Our world|Notre monde|Nuestro mundo|Nasz świat
Math and words|Maths et mots|Números y palabras|Liczby i słowa
Languages|Langues|Idiomas|Języki
Play|Jouer|Jugar|Graj
Learn|Apprendre|Aprender|Nauka
Slow, and walls are safe|Lent, et les murs sont sans danger|Lento, y las paredes son seguras|Wolno, a ściany są bezpieczne
A bit faster. Mind the walls|Un peu plus vite. Attention aux murs|Un poco más rápido. Cuidado con las paredes|Trochę szybciej. Uważaj na ściany
Fast and tricky|Rapide et difficile|Rápido y difícil|Szybko i trudno
Brick Breaker|Casse-briques|Rompeladrillos|Rozbijanie cegieł
Slow ball, big paddle, 6 lives|Balle lente, grande raquette, 6 vies|Bola lenta, paleta grande, 6 vidas|Wolna piłka, duża paletka, 6 żyć
Medium ball, 4 lives|Vitesse moyenne, 4 vies|Velocidad media, 4 vidas|Średnia prędkość, 4 życia
Fast ball, 3 lives|Balle rapide, 3 vies|Bola rápida, 3 vidas|Szybka piłka, 3 życia
Sling Birds|Oiseaux au lance-pierre|Pájaros con resortera|Ptaki z procy
5 birds, a long aiming line|5 oiseaux, longue ligne de visée|5 pájaros, línea de puntería larga|5 ptaków, długa linia celowania
4 birds, a short aiming line|4 oiseaux, courte ligne de visée|4 pájaros, línea de puntería corta|4 ptaki, krótka linia celowania
3 birds, hardly any line|3 oiseaux, presque aucune ligne|3 pájaros, casi sin línea|3 ptaki, prawie bez linii
Basketball|Basketball|Baloncesto|Koszykówka
A big, still hoop. Just aim|Un grand panier immobile. Vise bien|Un aro grande y quieto. Solo apunta|Duży, nieruchomy kosz. Po prostu celuj
The hoop moves. Mind your power|Le panier bouge. Dose ta force|El aro se mueve. Mide tu fuerza|Kosz się rusza. Uważaj na siłę
A fast hoop and a small target|Un panier rapide et une petite cible|Un aro rápido y un blanco pequeño|Szybki kosz i mały cel
Baseball|Baseball|Béisbol|Baseball
Slow pitches|Lancers lents|Lanzamientos lentos|Wolne rzuty
Curveballs, and some you should leave|Balles courbes, et certaines à laisser passer|Curvas, y algunas que debes dejar pasar|Podkręcone piłki, a niektóre lepiej odpuścić
Fast pitches. Watch closely|Lancers rapides. Regarde bien|Lanzamientos rápidos. Mira bien|Szybkie rzuty. Patrz uważnie
Memory|Mémoire|Memoria|Pamięć
{0} pairs|{0} paires|{0} pares|Pary: {0}
Tic-tac-toe|Tic-tac-toe|Tres en raya|Kółko i krzyżyk
Who’s X?|Qui est X ?|¿Quién es X?|Kto gra X?
Who’s O?|Qui est O ?|¿Quién es O?|Kto gra O?
The computer guesses|L’ordinateur joue au hasard|La computadora juega al azar|Komputer zgaduje
The computer blocks you|L’ordinateur te bloque|La computadora te bloquea|Komputer Cię blokuje
The computer plays well|L’ordinateur joue bien|La computadora juega bien|Komputer gra dobrze
A bigger board|Une plus grande grille|Un tablero más grande|Większa plansza
The normal board, only 2s|La grille normale, seulement des 2|El tablero normal, solo doses|Zwykła plansza, same dwójki
The normal board, 2s and 4s|La grille normale, des 2 et des 4|El tablero normal, doses y cuatros|Zwykła plansza, dwójki i czwórki
Color by Number|Coloriage magique|Colorear por números|Kolorowanie po numerach
Big shapes, a few colors|Grandes formes, peu de couleurs|Formas grandes, pocos colores|Duże kształty, mało kolorów
More shapes, more colors|Plus de formes, plus de couleurs|Más formas, más colores|Więcej kształtów i kolorów
Small shapes, lots of colors|Petites formes, beaucoup de couleurs|Formas pequeñas, muchos colores|Małe kształty, dużo kolorów
Geography|Géographie|Geografía|Geografia
Science|Sciences|Ciencias|Przyroda
History|Histoire|Historia|Historia
French|Français|Francés|Francuski
Spanish|Espagnol|Español|Hiszpański
Polish|Polonais|Polaco|Polski
English|Anglais|Inglés|Angielski
Land, water and where animals live|La terre, l’eau et où vivent les animaux|Tierra, agua y dónde viven los animales|Ląd, woda i domy zwierząt
Continents, oceans and Canada|Continents, océans et Canada|Continentes, océanos y Canadá|Kontynenty, oceany i Kanada
Capitals, countries and records|Capitales, pays et records|Capitales, países y récords|Stolice, kraje i rekordy
The moving Earth, climate and people|La Terre en mouvement, le climat et les gens|La Tierra en movimiento, clima y gente|Ruch Ziemi, klimat i ludzie
Animals, plants, my body and the sky|Animaux, plantes, mon corps et le ciel|Animales, plantas, mi cuerpo y el cielo|Zwierzęta, rośliny, moje ciało i niebo
Solids, life cycles, forces and space|Solides, cycles de vie, forces et espace|Sólidos, ciclos de vida, fuerzas y espacio|Ciała stałe, cykle życia, siły i kosmos
Planets, food chains, water and energy|Planètes, chaînes alimentaires, eau et énergie|Planetas, cadenas alimentarias, agua y energía|Planety, łańcuchy pokarmowe, woda i energia
Cells, atoms, motion and fossils|Cellules, atomes, mouvement et fossiles|Células, átomos, movimiento y fósiles|Komórki, atomy, ruch i skamieniałości
Long ago, first peoples and special days|Autrefois, premiers peuples et jours spéciaux|Hace mucho, pueblos originarios y días especiales|Dawno temu, rdzenni mieszkańcy i ważne dni
Egypt, castles, Canada and inventions|Égypte, châteaux, Canada et inventions|Egipto, castillos, Canadá e inventos|Egipt, zamki, Kanada i wynalazki
Greece and Rome, explorers, building Canada|Grèce et Rome, explorateurs, naissance du Canada|Grecia y Roma, exploradores, la formación de Canadá|Grecja i Rzym, odkrywcy, powstanie Kanady
First civilizations, big changes, war and rights|Premières civilisations, grands changements, guerre et droits|Primeras civilizaciones, grandes cambios, guerra y derechos|Pierwsze cywilizacje, wielkie zmiany, wojna i prawa
First words|Premiers mots|Primeras palabras|Pierwsze słowa
More words and short phrases|Plus de mots et de petites phrases|Más palabras y frases cortas|Więcej słów i krótkie zwroty
Everyday sentences|Phrases de tous les jours|Frases de todos los días|Codzienne zdania
Real conversations|De vraies conversations|Conversaciones de verdad|Prawdziwe rozmowy
Hangman|Le pendu|Ahorcado|Wisielec
Short words with a picture|Mots courts avec une image|Palabras cortas con un dibujo|Krótkie słowa z obrazkiem
Longer words with a clue|Mots plus longs avec un indice|Palabras más largas con una pista|Dłuższe słowa z podpowiedzią
Big words, fewer misses|Mots longs, moins d’erreurs|Palabras largas, menos fallos|Długie słowa, mniej pomyłek
Math Quiz|Quiz de maths|Quiz de matemáticas|Quiz matematyczny
Counting and adding to 10|Compter et additionner jusqu’à 10|Contar y sumar hasta 10|Liczenie i dodawanie do 10
Adding and taking away to 20|Additions et soustractions jusqu’à 20|Sumar y restar hasta 20|Dodawanie i odejmowanie do 20
Times tables, dividing, bigger sums|Tables, divisions, plus grandes sommes|Tablas, divisiones, sumas mayores|Tabliczka mnożenia, dzielenie, większe sumy
Fractions, percent, negatives|Fractions, pourcentages, négatifs|Fracciones, porcentajes, negativos|Ułamki, procenty, liczby ujemne
Make the Number|Forme le nombre|Forma el número|Ułóż liczbę
Two numbers, up to 10|Deux nombres, jusqu’à 10|Dos números, hasta 10|Dwie liczby, do 10
Add up to 20|Additionner jusqu’à 20|Sumar hasta 20|Dodawanie do 20
Three numbers, up to 100|Trois nombres, jusqu’à 100|Tres números, hasta 100|Trzy liczby, do 100
Find what multiplies|Trouve les facteurs|Encuentra los factores|Znajdź czynniki
Number Line|Droite numérique|Recta numérica|Oś liczbowa
Hop up to {0}|Saute jusqu’à {0}|Salta hasta {0}|Skacz do {0}
Skip counting|Compter par bonds|Contar a saltos|Liczenie skokami
Below zero|Sous zéro|Bajo cero|Poniżej zera
Pizza Fractions|Fractions de pizza|Fracciones de pizza|Ułamki na pizzy
Count the slices|Compte les parts|Cuenta las porciones|Policz kawałki
Halves, thirds, quarters|Moitiés, tiers, quarts|Mitades, tercios, cuartos|Połówki, trzecie części, ćwiartki
Fifths, sixths, eighths|Cinquièmes, sixièmes, huitièmes|Quintos, sextos, octavos|Piąte, szóste, ósme części
Equal fractions|Fractions égales|Fracciones iguales|Równe ułamki
Math Match|Paires de maths|Parejas matemáticas|Pary matematyczne
Numbers and apples|Nombres et pommes|Números y manzanas|Liczby i jabłka
Adding pairs|Paires d’additions|Parejas de sumas|Pary z dodawaniem
Times table pairs|Paires de multiplications|Parejas de tablas|Pary z mnożeniem
Fractions and percents|Fractions et pourcentages|Fracciones y porcentajes|Ułamki i procenty
Who’s playing?|Qui joue ?|¿Quién juega?|Kto gra?
{0}’s stars|Étoiles de {0}|Estrellas de {0}|Gwiazdki: {0}
Stars so far|Étoiles gagnées|Estrellas hasta ahora|Zdobyte gwiazdki
Take your time. Pictures you start are saved, so you can finish them later.|Prends ton temps. Tes dessins sont gardés, tu peux les finir plus tard.|Tómate tu tiempo. Tus dibujos se guardan para terminarlos después.|Nie spiesz się. Zaczęte obrazki są zapisywane, więc możesz je dokończyć później.
No scores yet. Be the first!|Aucun score. À toi de commencer !|Aún no hay puntos. ¡Empieza tú!|Brak wyników. Zagraj jako pierwsza osoba!
Top 5|Top 5|Top 5|Top 5
Parent PIN|Code parental|PIN de padres|PIN rodzica
Just for practice: no points|Pour s’entraîner : pas de points|Solo práctica: sin puntos|Tylko ćwiczenie: bez punktów
{0}, pick your level|{0}, choisis ton niveau|{0}, elige tu nivel|{0}, wybierz poziom
Guest|Invité|Invitado|Gość
All lessons|Toutes les leçons|Todas las lecciones|Wszystkie lekcje
Restart|Recommencer|Reiniciar|Od nowa
🔊 Reading aloud|🔊 Lecture à voix haute|🔊 Leyendo en voz alta|🔊 Czytanie na głos
🔇 Not reading|🔇 Sans lecture|🔇 Sin leer|🔇 Bez czytania
‹ All games|‹ Tous les jeux|‹ Todos los juegos|‹ Wszystkie gry
All done! {0} points|Terminé ! {0} points|¡Terminado! {0} puntos|Koniec! Punkty: {0}
Not quite. Here’s how:|Pas tout à fait. Voici comment :|Casi. Se hace así:|Nie całkiem. Oto jak:
How many {0} are there?|Combien y a-t-il de {0} ?|¿Qué cantidad de {0} hay?|Ile jest {0}?
{0} There are {1}.|{0} Il y en a {1}.|{0} Hay {1}.|{0} Jest ich {1}.
{0} That’s {1}.|{0} Ça fait {1}.|{0} Son {1}.|{0} To jest {1}.
Count them all: |Compte-les tous : |Cuéntalos todos: |Policz wszystkie: 
{0} + {1} makes 10. Then {2} more makes {3}.|{0} + {1} font 10. Puis encore {2} font {3}.|{0} + {1} son 10. Luego {2} más son {3}.|{0} + {1} daje 10. Potem jeszcze {2} daje {3}.
Start at {0} and count up {1}: {2}.|Commence à {0} et avance de {1} : {2}.|Empieza en {0} y cuenta {1} hacia adelante: {2}.|Zacznij od {0} i policz {1} w górę: {2}.
Start at {0} and count back {1}: {2}.|Commence à {0} et recule de {1} : {2}.|Empieza en {0} y cuenta {1} hacia atrás: {2}.|Zacznij od {0} i policz {1} w dół: {2}.
{0} groups of {1}. Count by {2}s: {3}.|{0} groupes de {1}. Compte de {2} en {2} : {3}.|{0} grupos de {1}. Cuenta de {2} en {2}: {3}.|Grupy: {0}, w każdej {1}. Licz co {2}: {3}.
How many {0}s make {1}? Count by {2}s: {3}. That’s {4} of them.|Combien de fois {0} dans {1} ? Compte de {2} en {2} : {3}. Ça fait {4} fois.|¿Cuántas veces cabe {0} en {1}? Cuenta de {2} en {2}: {3}. Son {4} veces.|Ile razy {0} mieści się w {1}? Licz co {2}: {3}. To {4} razy.
Tens first: {0}. Then ones: {1}. Put them together: {2}.|D’abord les dizaines : {0}. Puis les unités : {1}. Ensemble : {2}.|Primero las decenas: {0}. Luego las unidades: {1}. Todo junto: {2}.|Najpierw dziesiątki: {0}. Potem jedności: {1}. Razem: {2}.
Split {0} up: {1}, and {2}. Add them: {3}.|Décompose {0} : {1}, et {2}. Additionne : {3}.|Separa {0}: {1}, y {2}. Súmalos: {3}.|Rozbij {0}: {1} oraz {2}. Dodaj: {3}.
{0}% of {1} = ?|{0} % de {1} = ?|{0} % de {1} = ?|{0}% z {1} = ?
{0}% is the same as {1}. {2}.|{0} %, c’est {1}. {2}.|{0} % es lo mismo que {1}. {2}.|{0}% to {1}. {2}.
half|la moitié|la mitad|połowa
a quarter|un quart|un cuarto|jedna czwarta
a tenth|un dixième|un décimo|jedna dziesiąta
a fifth|un cinquième|un quinto|jedna piąta
{0}/{1} of {2} = ?|{0}/{1} de {2} = ?|{0}/{1} de {2} = ?|{0}/{1} z {2} = ?
Split {0} into {1} equal parts: {2} in each. Then take {3} of them: {4}.|Partage {0} en {1} parts égales : {2} dans chacune. Puis prends-en {3} : {4}.|Divide {0} en {1} partes iguales: {2} en cada una. Luego toma {3}: {4}.|Podziel {0} na równe części (ile: {1}), po {2} w każdej. Potem weź {3}: {4}.
Multiply before you add: {0}. Then {1}.|Multiplie avant d’additionner : {0}. Puis {1}.|Multiplica antes de sumar: {0}. Luego {1}.|Najpierw mnożenie, potem dodawanie: {0}. Potem {1}.
Go back {0} to reach 0. There are still {1} to go, so you land on {2}.|Recule de {0} pour arriver à 0. Il reste {1}, donc tu arrives à {2}.|Retrocede {0} hasta el 0. Aún faltan {1}, así que llegas a {2}.|Cofnij się o {0} do 0. Zostało jeszcze {1}, więc lądujesz na {2}.
Tap two numbers that multiply to {0}|Touche deux nombres dont le produit est {0}|Toca dos números que multiplicados den {0}|Dotknij dwóch liczb, których iloczyn to {0}
Tap numbers that add up to {0}|Touche des nombres dont la somme est {0}|Toca números que sumen {0}|Dotknij liczb, które razem dają {0}
{0} is {1}. We need {2}. Try counting by one of the numbers to see if you land on {3}.|{0} font {1}. Il faut {2}. Compte par bonds avec l’un des nombres pour voir si tu tombes sur {3}.|{0} son {1}. Necesitamos {2}. Cuenta saltando con uno de los números para ver si llegas a {3}.|{0} to {1}. Potrzebujemy {2}. Licz skokami co jedną z liczb i sprawdź, czy trafisz na {3}.
{0} is {1} too many. Tap a number again to take it off.|{0}, c’est {1} de trop. Touche encore un nombre pour l’enlever.|{0} son {1} de más. Toca un número otra vez para quitarlo.|{0} to o {1} za dużo. Dotknij liczby ponownie, aby ją usunąć.
Put pepperoni on {0} slice|Mets du pepperoni sur {0} part|Pon pepperoni en {0} porción|Połóż pepperoni na {0} kawałku
Put pepperoni on {0} slices|Mets du pepperoni sur {0} parts|Pon pepperoni en {0} porciones|Połóż pepperoni na tylu kawałkach: {0}
Put pepperoni on {0} of the pizza|Mets du pepperoni sur {0} de la pizza|Pon pepperoni en {0} de la pizza|Połóż pepperoni na {0} pizzy
Count as you tap: {0}. Then stop.|Compte en touchant : {0}. Puis arrête.|Cuenta mientras tocas: {0}. Luego para.|Licz, dotykając: {0}. Potem przestań.
The bottom number says the pizza has {0} equal slices. The top number says to cover {1} of them.|Le nombre du bas dit que la pizza a {0} parts égales. Celui du haut dit d’en couvrir {1}.|El número de abajo dice que la pizza tiene {0} porciones iguales. El de arriba dice que cubras {1}.|Dolna liczba mówi, na ile równych kawałków podzielono pizzę: {0}. Górna mówi, ile z nich przykryć: {1}.
There are {0} slices. {1}, so {2} is {3} slices, and {4}.|Il y a {0} parts. {1}, donc {2} fait {3} parts, et {4}.|Hay {0} porciones. {1}, así que {2} son {3} porciones, y {4}.|Kawałków jest {0}. {1}, więc {2} to tyle kawałków: {3}, a {4}.
{0} is {1} of {2} slices.|{0}, c’est {1} parts sur {2}.|{0} son {1} de {2} porciones.|{0} to {1} z {2} kawałków.
Done|Terminé|Listo|Gotowe
The frog starts at 0 and makes {0} hops of {1}. Where does it land?|La grenouille part de 0 et fait {0} bonds de {1}. Où arrive-t-elle ?|La rana empieza en 0 y da {0} saltos de {1}. ¿Dónde cae?|Żaba zaczyna od 0. Liczba skoków: {0}, każdy o {1}. Gdzie wyląduje?
The frog starts at {0} and hops forward {1}. Where does it land?|La grenouille part de {0} et avance de {1}. Où arrive-t-elle ?|La rana empieza en {0} y avanza {1}. ¿Dónde cae?|Żaba zaczyna od {0} i skacze o {1} do przodu. Gdzie wyląduje?
The frog starts at {0} and hops back {1}. Where does it land?|La grenouille part de {0} et recule de {1}. Où arrive-t-elle ?|La rana empieza en {0} y retrocede {1}. ¿Dónde cae?|Żaba zaczyna od {0} i skacze o {1} do tyłu. Gdzie wyląduje?
Count each hop: {0}. So {1}.|Compte chaque bond : {0}. Donc {1}.|Cuenta cada salto: {0}. Así que {1}.|Policz każdy skok: {0}. Czyli {1}.
Words in a row|Mots d’affilée|Palabras seguidas|Słowa z rzędu
Misses left|Erreurs restantes|Fallos restantes|Pozostałe pomyłki
You got it!|Bravo !|¡Lo lograste!|Udało się!
The word was {0}|Le mot était {0}|La palabra era {0}|Słowo to {0}
Clue: {0}|Indice : {0}|Pista: {0}|Podpowiedź: {0}
animal|animal|animal|zwierzę
food|nourriture|comida|jedzenie
sport|sport|deporte|sport
place|lieu|lugar|miejsce
space|espace|espacio|kosmos
music|musique|música|muzyka
season|saison|estación|pora roku
colour|couleur|color|kolor
at school|à l’école|en la escuela|w szkole
machine|machine|máquina|maszyna
insect|insecte|insecto|owad
bird|oiseau|ave|ptak
sea animal|animal marin|animal marino|zwierzę morskie
city|ville|ciudad|miasto
country|pays|país|kraj
job|métier|trabajo|zawód
nature|nature|naturaleza|przyroda
winter|hiver|invierno|zima
thing|objet|cosa|rzecz
fun|jeu|diversión|zabawa
math|maths|matemáticas|matematyka
Yes!|Oui !|¡Sí!|Tak!
Great!|Super !|¡Genial!|Świetnie!
Super!|Super !|¡Súper!|Super!
Well done!|Bien joué !|¡Bien hecho!|Dobra robota!
Yes! {0}|Oui ! {0}|¡Sí! {0}|Tak! {0}
Great! {0}|Super ! {0}|¡Genial! {0}|Świetnie! {0}
You got it! {0}|Bravo ! {0}|¡Lo lograste! {0}|Udało się! {0}
Super! {0}|Super ! {0}|¡Súper! {0}|Super! {0}
Well done! {0}|Bien joué ! {0}|¡Bien hecho! {0}|Dobra robota! {0}
Mixed review|Révision générale|Repaso general|Powtórka
Questions from every lesson|Des questions de chaque leçon|Preguntas de todas las lecciones|Pytania z każdej lekcji
🔊 Read it to me|🔊 Lis-le-moi|🔊 Léemelo|🔊 Przeczytaj mi
🔊 Listen|🔊 Écouter|🔊 Escuchar|🔊 Posłuchaj
Next ›|Suivant ›|Siguiente ›|Dalej ›
More lessons|Autres leçons|Más lecciones|Więcej lekcji
Do it again|Recommencer|Hacerlo otra vez|Jeszcze raz
Not quite. {0}|Pas tout à fait. {0}|Casi. {0}|Nie całkiem. {0}
Good work! You got {0} of {1} on the first try.|Bon travail ! {0} sur {1} du premier coup.|¡Buen trabajo! {0} de {1} al primer intento.|Dobra robota! {0} z {1} za pierwszym razem.
Great job! You got {0} of {1} on the first try.|Beau travail ! {0} sur {1} du premier coup.|¡Gran trabajo! {0} de {1} al primer intento.|Świetna robota! {0} z {1} za pierwszym razem.
Perfect! You got {0} of {1} on the first try.|Parfait ! {0} sur {1} du premier coup.|¡Perfecto! {0} de {1} al primer intento.|Doskonale! {0} z {1} za pierwszym razem.
How do you say “{0}”?|Comment dit-on « {0} » ?|¿Cómo se dice «{0}»?|Jak powiedzieć „{0}”?
What does “{0}” mean?|Que veut dire « {0} » ?|¿Qué significa «{0}»?|Co znaczy „{0}”?
Sea & bugs|Mer et insectes|Mar y bichos|Morze i owady
Dinos & magic|Dinos et magie|Dinos y magia|Dinozaury i magia
Things that go|Véhicules|Vehículos|Pojazdy
Animals|Animaux|Animales|Zwierzęta
Food|Nourriture|Comida|Jedzenie
Nature|Nature|Naturaleza|Przyroda
Fun|Amusement|Diversión|Zabawa
Beautiful!|Magnifique !|¡Precioso!|Pięknie!
You colored every shape.|Tu as colorié toutes les formes.|Coloreaste todas las formas.|Wszystkie kształty pokolorowane.
Pick another picture|Choisir une autre image|Elegir otro dibujo|Wybierz inny obrazek
‹ Pictures|‹ Images|‹ Dibujos|‹ Obrazki
Time! {0} points|Terminé ! {0} points|¡Tiempo! {0} puntos|Koniec czasu! Punkty: {0}
Time! Try a gentler flick|Terminé ! Essaie un geste plus doux|¡Tiempo! Prueba un toque más suave|Koniec czasu! Spróbuj delikatniej
Out of tries|Plus d’essais|Sin más intentos|Koniec prób
Game over. {0} runs|Partie terminée. {0} points|Fin del juego. {0} carreras|Koniec gry. Punkty: {0}
Game over. {0} run|Partie terminée. {0} point|Fin del juego. {0} carrera|Koniec gry. Punkty: {0}
Drag back anywhere, then let go. Tap while flying to speed up|Tire en arrière n’importe où, puis lâche. Touche en vol pour accélérer|Arrastra hacia atrás desde cualquier lugar y suelta. Toca durante el vuelo para acelerar|Przeciągnij w tył i puść. Dotknij w locie, aby przyspieszyć
Flick the ball up at the hoop. You have 45 seconds|Lance le ballon vers le panier. Tu as 45 secondes|Lanza el balón hacia el aro. Tienes 45 segundos|Rzuć piłkę w górę do kosza. Masz 45 sekund
Tap to swing when the ball reaches the plate|Touche pour frapper quand la balle arrive au marbre|Toca para batear cuando la bola llegue al plato|Dotknij, aby uderzyć, gdy piłka doleci do bazy
Cancel|Annuler|Cancelar|Anuluj
{0}, you earned it!|{0}, tu l’as mérité !|¡{0}, te lo ganaste!|{0}, należy Ci się!
{0}, let’s learn first|{0}, apprenons d’abord|{0}, primero a aprender|{0}, najpierw nauka
You have {0} points. {1} points is {2} minutes of games.|Tu as {0} points. {1} points donnent {2} minutes de jeu.|Tienes {0} puntos. {1} puntos son {2} minutos de juego.|Twoje punkty: {0}. Za {1} pkt masz {2} minut gry.
You have {0} of {1} points. Every right answer on the first try is a point.|Tu as {0} points sur {1}. Chaque bonne réponse du premier coup vaut un point.|Tienes {0} de {1} puntos. Cada respuesta correcta al primer intento es un punto.|Masz {0} z {1} punktów. Każda dobra odpowiedź za pierwszym razem to punkt.
Play for {0} minutes|Jouer {0} minutes|Jugar {0} minutos|Graj {0} minut
Go and learn|Aller apprendre|Ir a aprender|Idź się uczyć
Choose a PIN|Choisir un code|Elegir un PIN|Wybierz PIN
Type it once more|Tapez-le encore une fois|Escríbelo otra vez|Wpisz go jeszcze raz
Those don’t match|Les codes sont différents|No coinciden|Kody się różnią
That’s not the PIN|Ce n’est pas le bon code|Ese no es el PIN|To nie jest PIN
Too many tries. Wait a minute|Trop d’essais. Attendez une minute|Demasiados intentos. Espera un minuto|Za dużo prób. Poczekaj minutę
Not enough points yet|Pas encore assez de points|Aún no hay suficientes puntos|Jeszcze za mało punktów
Children earn a point for every right answer. When they have enough points, they can swap them for time on the Play side of Games.|Les enfants gagnent un point par bonne réponse. Quand ils en ont assez, ils les échangent contre du temps de jeu.|Los niños ganan un punto por cada respuesta correcta. Cuando tienen suficientes, los cambian por tiempo de juego.|Dzieci dostają punkt za każdą dobrą odpowiedź. Gdy zbiorą ich dość, wymieniają je na czas gry.
Only someone with the PIN can change this.|Seule une personne ayant le code peut changer ceci.|Solo alguien con el PIN puede cambiar esto.|Zmienić to może tylko osoba znająca PIN.
First, choose a four-number PIN that only grown-ups know.|D’abord, choisissez un code à quatre chiffres connu des adultes seulement.|Primero elige un PIN de cuatro números que solo sepan los adultos.|Najpierw wybierz czterocyfrowy PIN, który znają tylko dorośli.
Enter the PIN|Entrer le code|Escribir el PIN|Wpisz PIN
Learn first, then play|Apprendre d’abord, jouer ensuite|Primero aprender, luego jugar|Najpierw nauka, potem gra
Optional. A parental control for the Games screen.|Facultatif. Un contrôle parental pour l’écran Jeux.|Opcional. Un control parental para la pantalla de Juegos.|Opcjonalnie. Kontrola rodzicielska ekranu Gry.
Grown-ups and guests need the PIN to play|Les adultes et les invités ont besoin du code pour jouer|Los adultos e invitados necesitan el PIN para jugar|Dorośli i goście potrzebują PIN-u, aby grać
Everyone can play any time|Tout le monde peut jouer à tout moment|Todos pueden jugar cuando quieran|Każdy może grać w dowolnej chwili
On|Oui|Sí|Wł.
Off|Non|No|Wył.
{0} points|{0} points|{0} puntos|Punkty: {0}
{0} min to play|{0} min de jeu|{0} min de juego|{0} min gry
Grown-up: plays with the PIN|Adulte : joue avec le code|Adulto: juega con el PIN|Dorosły: gra z PIN-em
Grown-up|Adulte|Adulto|Dorosły
+{0} min|+{0} min|+{0} min|+{0} min
Points needed|Points nécessaires|Puntos necesarios|Potrzebne punkty
One for each right answer|Un par bonne réponse|Uno por cada respuesta correcta|Jeden za każdą dobrą odpowiedź
Playing time|Temps de jeu|Tiempo de juego|Czas gry
What those points buy|Ce que ces points permettent|Lo que compran esos puntos|Co dają te punkty
Four numbers|Quatre chiffres|Cuatro números|Cztery cyfry
Change|Modifier|Cambiar|Zmień
{0}: {1} points for {2} minutes|{0} : {1} points pour {2} minutes|{0}: {1} puntos por {2} minutos|{0}: {1} pkt za {2} minut
Nobody yet|Personne pour l’instant|Nadie todavía|Jeszcze nikt
Open a screen with a text box first|Ouvrez d’abord un écran avec une zone de texte|Abre primero una pantalla con un cuadro de texto|Najpierw otwórz ekran z polem tekstowym
Phone typing is on · tap to stop|Saisie au téléphone activée · touchez pour arrêter|Escritura por teléfono activada · toca para parar|Pisanie z telefonu włączone · dotknij, aby wyłączyć
Your phone must be on the same Wi-Fi as this display. Use a Wi-Fi you trust: what you send isn’t encrypted.|Votre téléphone doit être sur le même Wi-Fi que cet écran. Utilisez un Wi-Fi de confiance : ce que vous envoyez n’est pas chiffré.|Tu teléfono debe estar en el mismo wifi que esta pantalla. Usa un wifi de confianza: lo que envías no va cifrado.|Telefon musi być w tej samej sieci Wi-Fi co ten ekran. Używaj zaufanej sieci: to, co wysyłasz, nie jest szyfrowane.
The computer player already has that name|L’ordinateur porte déjà ce nom|El jugador de la computadora ya usa ese nombre|Tak nazywa się już gracz komputerowy
Type on your phone|Écrire avec le téléphone|Escribe en tu teléfono|Pisz na telefonie
Point your phone’s camera at the code and open the link. Whatever you type or paste there appears here.|Visez le code avec l’appareil photo du téléphone et ouvrez le lien. Ce que vous y écrivez ou collez apparaît ici.|Apunta la cámara del teléfono al código y abre el enlace. Lo que escribas o pegues ahí aparecerá aquí.|Skieruj aparat telefonu na kod i otwórz link. To, co tam wpiszesz lub wkleisz, pojawi się tutaj.
Background|Arrière-plan|Fondo|Tło
Provinces & territories|Provinces et territoires|Provincias y territorios|Prowincje i terytoria
States|États|Estados|Stany
Europe|Europe|Europa|Europa
Pop|Pop|Pop|Pop
Colors for {0}|Couleurs pour {0}|Colores para {0}|Kolory: {0}
Complementary|Complémentaire|Complementarios|Dopełniające
Analogous|Analogue|Análogos|Pokrewne
Triadic|Triadique|Tríada|Triada
Split|Divisé|Divididos|Rozszczepione
Square|Carré|Cuadrado|Kwadrat
One color|Une couleur|Un color|Jeden kolor
Edit|Modifier|Editar|Edytuj
Remove|Retirer|Quitar|Usuń
Close|Fermer|Cerrar|Zamknij
Back|Retour|Atrás|Wstecz
Forward|Avancer|Adelante|Dalej
Your teams|Vos équipes|Tus equipos|Twoje drużyny
Add a city|Ajouter une ville|Añadir una ciudad|Dodaj miasto
Add a stock|Ajouter une action|Añadir una acción|Dodaj spółkę
Search Spotify|Chercher sur Spotify|Buscar en Spotify|Szukaj w Spotify
Home city|Ville de résidence|Ciudad de residencia|Miasto domowe
Home city: {0}|Ville : {0}|Ciudad: {0}|Miasto: {0}
Saved|Enregistré|Guardado|Zapisano
Language|Langue|Idioma|Język
For every screen. Lessons are taught in English|Pour tous les écrans. Les leçons sont en anglais|Para todas las pantallas. Las lecciones son en inglés|Na wszystkich ekranach. Lekcje są po angielsku
These start with the first public release|Elles commenceront à la première version publique|Empezarán con la primera versión pública|Zaczną się od pierwszego publicznego wydania
Checks every night around 3 AM|Vérification chaque nuit vers 3 h|Busca cada noche hacia las 3|Sprawdza co noc około 3:00
Last checked {0}|Dernière vérification : {0}|Última búsqueda: {0}|Ostatnio sprawdzono: {0}
up to date|à jour|al día|aktualne
Checking for updates…|Recherche de mises à jour…|Buscando actualizaciones…|Szukanie aktualizacji…
Installing version {0}…|Installation de la version {0}…|Instalando la versión {0}…|Instalowanie wersji {0}…
You have the newest version|Vous avez la dernière version|Tienes la versión más reciente|Masz najnowszą wersję
Apps|Applications|Aplicaciones|Aplikacje
{0} of {1} turned on|{0} sur {1} activées|{0} de {1} activadas|Włączone: {0} z {1}
Temperature|Température|Temperatura|Temperatura
Used on every weather screen|Pour tous les écrans météo|En todas las pantallas del clima|Na wszystkich ekranach pogody
Photos start after|Photos après|Las fotos empiezan tras|Zdjęcia po
Change photo every|Changer de photo toutes les|Cambiar de foto cada|Zmieniaj zdjęcie co
While photos are showing|Pendant l’affichage des photos|Mientras se ven las fotos|Podczas pokazu zdjęć
Change scene every|Changer de scène toutes les|Cambiar de escena cada|Zmieniaj scenę co
Each background has three|Chaque arrière-plan en a trois|Cada fondo tiene tres|Każde tło ma trzy
Night clock|Horloge de nuit|Reloj nocturno|Zegar nocny
A dim clock while you sleep|Une horloge tamisée pendant la nuit|Un reloj tenue mientras duermes|Przyciemniony zegar, gdy śpisz
Night hours|Heures de nuit|Horas de noche|Godziny nocne
Start and end|Début et fin|Inicio y fin|Początek i koniec
to|à|a|do
Players|Joueurs|Jugadores|Gracze
Connected|Connecté|Conectado|Połączono
Not connected|Non connecté|No conectado|Nie połączono
Leagues|Ligues|Ligas|Ligi
{0} followed|{0} suivies|{0} seguidas|Obserwowane: {0}
Teams|Équipes|Equipos|Drużyny
None yet|Aucune|Ninguno aún|Jeszcze brak
Microphone on: only after you tap|Micro activé : seulement après un appui|Micrófono activado: solo cuando tocas|Mikrofon włączony: tylko po dotknięciu
Microphone off|Micro désactivé|Micrófono desactivado|Mikrofon wyłączony
{0} beside the clock|{0} à côté de l’horloge|{0} junto al reloj|Obok zegara: {0}
Nightly updates|Mises à jour nocturnes|Actualizaciones nocturnas|Nocne aktualizacje
Firewall|Pare-feu|Cortafuegos|Zapora sieciowa
Choose what each app may connect to|Choisissez à quoi chaque application peut se connecter|Elige a qué puede conectarse cada aplicación|Wybierz, z czym może się łączyć każda aplikacja
Version {0}|Version {0}|Versión {0}|Wersja {0}
Update now|Mettre à jour|Actualizar ahora|Aktualizuj teraz
Restart Goosedeck|Redémarrer Goosedeck|Reiniciar Goosedeck|Uruchom ponownie Goosedeck
Restarting Goosedeck…|Redémarrage de Goosedeck…|Reiniciando Goosedeck…|Ponowne uruchamianie Goosedeck…
Setup guide|Guide de configuration|Guía de configuración|Przewodnik
Open|Ouvrir|Abrir|Otwórz
Welcome to Goosedeck|Bienvenue dans Goosedeck|Te damos la bienvenida a Goosedeck|Witaj w Goosedeck
Let’s set up your display. It takes about five minutes, and you can change everything later in Settings.|Configurons votre écran. Cela prend environ cinq minutes, et tout peut être modifié plus tard dans Réglages.|Vamos a configurar tu pantalla. Tarda unos cinco minutos y puedes cambiarlo todo después en Ajustes.|Skonfigurujmy ekran. Zajmie to około pięciu minut, a wszystko zmienisz później w Ustawieniach.
Connect to Wi-Fi|Connexion au Wi-Fi|Conéctate al wifi|Połącz z Wi-Fi
When you’re connected, tap the round Home button to come back here.|Une fois connecté, touchez le bouton rond Accueil pour revenir ici.|Cuando estés conectado, toca el botón redondo de Inicio para volver.|Po połączeniu dotknij okrągłego przycisku ekranu głównego, aby tu wrócić.
Open Wi-Fi settings|Ouvrir les réglages Wi-Fi|Abrir ajustes de wifi|Otwórz ustawienia Wi-Fi
Checking…|Vérification…|Comprobando…|Sprawdzanie…
✓ You’re online|✓ Vous êtes en ligne|✓ Tienes conexión|✓ Masz połączenie
Not online yet|Pas encore en ligne|Aún sin conexión|Jeszcze bez połączenia
Choose your apps|Choisissez vos applications|Elige tus aplicaciones|Wybierz aplikacje
Tap to turn each one on or off. You can change this any time in Settings.|Touchez pour activer ou désactiver. Modifiable à tout moment dans Réglages.|Toca para activar o desactivar. Puedes cambiarlo cuando quieras en Ajustes.|Dotknij, aby włączyć lub wyłączyć. Możesz to zmienić w każdej chwili w Ustawieniach.
Where do you live?|Où habitez-vous ?|¿Dónde vives?|Gdzie mieszkasz?
For the weather, and the sunrise and sunset behind the clock.|Pour la météo, et le lever et le coucher du soleil derrière l’horloge.|Para el clima, y el amanecer y atardecer detrás del reloj.|Do pogody oraz wschodu i zachodu słońca za zegarem.
Pick your city first|Choisissez d’abord votre ville|Elige primero tu ciudad|Najpierw wybierz miasto
Type your city|Tapez votre ville|Escribe tu ciudad|Wpisz miasto
No city yet|Aucune ville|Aún sin ciudad|Jeszcze bez miasta
Pick a background|Choisissez un arrière-plan|Elige un fondo|Wybierz tło
Each one moves through three scenes. Then choose its colors from the color wheel.|Chacun passe par trois scènes. Choisissez ensuite ses couleurs.|Cada uno pasa por tres escenas. Luego elige sus colores.|Każde ma trzy sceny. Potem wybierz jego kolory.
Who lives here?|Qui habite ici ?|¿Quién vive aquí?|Kto tu mieszka?
Names for games and high scores. “Guest” is always there.|Des noms pour les jeux et les records. « Invité » est toujours là.|Nombres para los juegos y récords. «Invitado» siempre está.|Imiona do gier i rekordów. „Gość” jest zawsze.
Add|Ajouter|Añadir|Dodaj
Add a name|Ajouter un nom|Añadir un nombre|Dodaj imię
Add your calendar|Ajoutez votre calendrier|Añade tu calendario|Dodaj kalendarz
Optional. Paste or type the address below.|Facultatif. Collez ou tapez l’adresse ci-dessous.|Opcional. Pega o escribe la dirección abajo.|Opcjonalnie. Wklej lub wpisz adres poniżej.
Optional. The easy way: tap the box, then “Type on your phone”, and paste the address there.|Facultatif. Le plus simple : touchez la zone, puis « Écrire avec le téléphone », et collez-y l’adresse.|Opcional. Lo más fácil: toca el cuadro, luego «Escribe en tu teléfono», y pega ahí la dirección.|Opcjonalnie. Najłatwiej: dotknij pola, potem „Pisz na telefonie” i wklej tam adres.
Checking your calendar…|Vérification du calendrier…|Comprobando tu calendario…|Sprawdzanie kalendarza…
✓ Your calendar is connected|✓ Votre calendrier est connecté|✓ Tu calendario está conectado|✓ Kalendarz jest połączony
No calendar yet|Aucun calendrier|Aún sin calendario|Jeszcze bez kalendarza
In Google Calendar on a computer: Settings, pick your calendar, then copy “Secret address in iCal format”. Keep it private: anyone who has it can read your calendar.|Dans Google Agenda sur ordinateur : Paramètres, choisissez votre agenda, puis copiez « Adresse secrète au format iCal ». Gardez-la privée : toute personne qui l’a peut lire votre calendrier.|En Google Calendar en una computadora: Configuración, elige tu calendario y copia «Dirección secreta en formato iCal». Mantenla en privado: quien la tenga puede leer tu calendario.|W Kalendarzu Google na komputerze: Ustawienia, wybierz kalendarz i skopiuj „Tajny adres w formacie iCal”. Zachowaj go dla siebie: kto go ma, może czytać Twój kalendarz.
Remove calendar|Retirer le calendrier|Quitar calendario|Usuń kalendarz
Pick your leagues|Choisissez vos ligues|Elige tus ligas|Wybierz ligi
Scores and results for these show on the Sports screen.|Leurs résultats s’affichent sur l’écran Sports.|Sus resultados salen en la pantalla de Deportes.|Ich wyniki pojawiają się na ekranie Sport.
Pick your teams|Choisissez vos équipes|Elige tus equipos|Wybierz drużyny
Optional. Their games show on your home screen. Up to five in each league.|Facultatif. Leurs matchs s’affichent à l’accueil. Jusqu’à cinq par ligue.|Opcional. Sus partidos salen en la pantalla de inicio. Hasta cinco por liga.|Opcjonalnie. Ich mecze widać na ekranie Start. Do pięciu w każdej lidze.
None of the leagues you follow have teams. Add some under Leagues.|Aucune des ligues suivies n’a d’équipes. Ajoutez-en dans Ligues.|Ninguna de las ligas que sigues tiene equipos. Añade otras en Ligas.|Żadna z obserwowanych lig nie ma drużyn. Dodaj inne w sekcji Ligi.
Search teams|Chercher une équipe|Buscar equipos|Szukaj drużyn
That’s five teams. Turn one off first.|Déjà cinq équipes. Retirez-en une d’abord.|Ya son cinco equipos. Quita uno primero.|To już pięć drużyn. Najpierw wyłącz jedną.
Pick your stocks|Choisissez vos actions|Elige tus acciones|Wybierz spółki
Optional. Prices and news show beside the clock. The first nine fit on one page.|Facultatif. Cours et actualités à côté de l’horloge. Les neuf premières tiennent sur une page.|Opcional. Precios y noticias junto al reloj. Las primeras nueve caben en una página.|Opcjonalnie. Ceny i wiadomości obok zegara. Pierwszych dziewięć mieści się na jednej stronie.
Search a company or coin|Chercher une entreprise ou une crypto|Busca una empresa o cripto|Szukaj firmy lub kryptowaluty
Talk to Claude|Parler à Claude|Habla con Claude|Rozmawiaj z Claude’em
Optional. Ask about your day, your teams or anything else, by voice or by typing.|Facultatif. Posez vos questions sur votre journée, vos équipes ou autre, à la voix ou par écrit.|Opcional. Pregunta sobre tu día, tus equipos o lo que quieras, por voz o escribiendo.|Opcjonalnie. Pytaj o swój dzień, drużyny lub cokolwiek innego, głosem albo pisząc.
Checking your key…|Vérification de la clé…|Comprobando tu clave…|Sprawdzanie klucza…
Connect|Connecter|Conectar|Połącz
Disconnect|Déconnecter|Desconectar|Rozłącz
Your Claude key|Votre clé Claude|Tu clave de Claude|Twój klucz Claude
✓ Claude is connected|✓ Claude est connecté|✓ Claude está conectado|✓ Claude jest połączony
On a computer, sign in at platform.claude.com, create an API key and set a monthly spending limit. Claude Max, Ultra and Team plans include API credit you can claim on claude.ai, under Settings > Billing.|Sur un ordinateur, connectez-vous à platform.claude.com, créez une clé API et fixez une limite mensuelle. Les forfaits Claude Max, Ultra et Team incluent un crédit API à réclamer sur claude.ai, dans Settings > Billing.|En una computadora, entra en platform.claude.com, crea una clave de API y fija un límite mensual. Los planes Claude Max, Ultra y Team incluyen crédito de API que puedes reclamar en claude.ai, en Settings > Billing.|Na komputerze zaloguj się na platform.claude.com, utwórz klucz API i ustaw miesięczny limit. Plany Claude Max, Ultra i Team zawierają środki API do odebrania na claude.ai, w Settings > Billing.
The easy way: tap the box, then “Type on your phone”, and paste the key there. It’s kept on this display. Anyone who has it can spend your credit, so keep it private.|Le plus simple : touchez la zone, puis « Écrire avec le téléphone », et collez-y la clé. Elle reste sur cet écran. Toute personne qui l’a peut dépenser votre crédit : gardez-la privée.|Lo más fácil: toca el cuadro, luego «Escribe en tu teléfono», y pega ahí la clave. Se queda en esta pantalla. Quien la tenga puede gastar tu crédito, así que mantenla en privado.|Najłatwiej: dotknij pola, potem „Pisz na telefonie” i wklej tam klucz. Zostaje na tym ekranie. Kto go ma, może wydać Twoje środki, więc zachowaj go dla siebie.
It’s kept on this display. Anyone who has it can spend your credit, so keep it private.|Elle reste sur cet écran. Toute personne qui l’a peut dépenser votre crédit : gardez-la privée.|Se queda en esta pantalla. Quien la tenga puede gastar tu crédito, así que mantenla en privado.|Zostaje na tym ekranie. Kto go ma, może wydać Twoje środki, więc zachowaj go dla siebie.
Microphone|Micro|Micrófono|Mikrofon
Listens only after you tap, and your voice never leaves this display|N’écoute qu’après un appui, et votre voix ne quitte jamais cet écran|Solo escucha cuando tocas, y tu voz nunca sale de esta pantalla|Słucha tylko po dotknięciu, a Twój głos nigdy nie opuszcza tego ekranu
Understands English only|Comprend l’anglais seulement|Solo entiende inglés|Rozumie tylko angielski
Run the installer again to add speech|Relancez l’installateur pour ajouter la reconnaissance vocale|Ejecuta de nuevo el instalador para añadir el reconocimiento de voz|Uruchom instalator ponownie, aby dodać rozpoznawanie mowy
Read answers aloud|Lire les réponses à voix haute|Leer las respuestas en voz alta|Czytaj odpowiedzi na głos
The voice speaks English only|La voix ne parle qu’anglais|La voz solo habla inglés|Głos mówi tylko po angielsku
Run the installer again to add the voice|Relancez l’installateur pour ajouter la voix|Ejecuta de nuevo el instalador para añadir la voz|Uruchom instalator ponownie, aby dodać głos
Questions go to Claude as text, with any calendar, list or score details needed to answer them. Apps you turn off are never looked up.|Les questions vont à Claude sous forme de texte, avec les détails de calendrier, de listes ou de résultats nécessaires. Les applications désactivées ne sont jamais consultées.|Las preguntas van a Claude como texto, con los datos de calendario, listas o resultados necesarios. Las aplicaciones desactivadas nunca se consultan.|Pytania trafiają do Claude’a jako tekst, z potrzebnymi szczegółami kalendarza, list lub wyników. Wyłączone aplikacje nigdy nie są sprawdzane.
You’re all set|Tout est prêt|Todo listo|Wszystko gotowe
Swipe left or right, or tap the buttons, to move between screens.|Glissez à gauche ou à droite, ou touchez les boutons, pour changer d’écran.|Desliza a izquierda o derecha, o toca los botones, para cambiar de pantalla.|Przesuń w lewo lub w prawo albo dotknij przycisków, aby zmieniać ekrany.
You can turn apps on or off any time in Settings.|Activez ou désactivez les applications à tout moment dans Réglages.|Puedes activar o desactivar aplicaciones cuando quieras en Ajustes.|Aplikacje możesz włączać i wyłączać w każdej chwili w Ustawieniach.
Start|Commencer|Empezar|Zaczynamy
Finish|Terminer|Terminar|Zakończ
Next|Suivant|Siguiente|Dalej
Playoffs|Séries éliminatoires|Playoffs|Faza play-off
Time TBD|Heure à confirmer|Hora por confirmar|Godzina do ustalenia
To be decided|À déterminer|Por definir|Do ustalenia
Live|En direct|En vivo|Na żywo
Won|Gagné|Ganó|Wyg.
Lost|Perdu|Perdió|Por.
Tied|Nul|Empató|Remis
No game scheduled|Aucun match prévu|Ningún partido programado|Brak zaplanowanych meczów
On now|En cours|Ahora|Teraz
Final|Final|Final|Koniec
Final/OT|Final/Prol.|Final/TE|Koniec/dogr.
All|Tous|Todos|Wszystkie
Pick your teams in Settings and they’ll show here.|Choisissez vos équipes dans Réglages et elles s’afficheront ici.|Elige tus equipos en Ajustes y aparecerán aquí.|Wybierz drużyny w Ustawieniach, a pojawią się tutaj.
Nothing on right now|Rien en ce moment|Nada en este momento|Teraz nic się nie dzieje
No games|Aucun match|Sin partidos|Brak meczów
Tournaments and races|Tournois et courses|Torneos y carreras|Turnieje i wyścigi
Next: {0}|Suivant : {0}|Siguiente: {0}|Następne: {0}
Scores aren’t available right now|Résultats indisponibles pour l’instant|Resultados no disponibles ahora|Wyniki są teraz niedostępne
Your teams aren’t available right now|Vos équipes sont indisponibles pour l’instant|Tus equipos no están disponibles ahora|Twoje drużyny są teraz niedostępne
{0} last season|{0} la saison dernière|{0} la temporada pasada|{0} w zeszłym sezonie
First round|Premier tour|Primera ronda|Pierwsza runda
Second round|Deuxième tour|Segunda ronda|Druga runda
Conference finals|Finales de conférence|Finales de conferencia|Finały konferencji
Hockey|Hockey|Hockey|Hokej
Football|Football américain|Fútbol americano|Futbol amerykański
Soccer|Soccer|Fútbol|Piłka nożna
Canadian football|Football canadien|Fútbol canadiense|Futbol kanadyjski
Women’s basketball|Basketball féminin|Baloncesto femenino|Koszykówka kobiet
Women’s hockey|Hockey féminin|Hockey femenino|Hokej kobiet
Women’s soccer|Soccer féminin|Fútbol femenino|Piłka nożna kobiet
Mexican soccer|Soccer mexicain|Fútbol mexicano|Meksykańska piłka nożna
Lacrosse|Crosse|Lacrosse|Lacrosse
Men’s college|Universitaire masculin|Universitario masculino|Uczelniana męska
Women’s college|Universitaire féminin|Universitario femenino|Uczelniana kobiet
Men’s golf|Golf masculin|Golf masculino|Golf mężczyzn
Women’s golf|Golf féminin|Golf femenino|Golf kobiet
Men’s tennis|Tennis masculin|Tenis masculino|Tenis mężczyzn
Women’s tennis|Tennis féminin|Tenis femenino|Tenis kobiet
Racing|Course automobile|Automovilismo|Wyścigi samochodowe
Stock cars|Stock-cars|Stock cars|Wyścigi stock car
Mixed martial arts|Arts martiaux mixtes|Artes marciales mixtas|Mieszane sztuki walki
Past 5 days|5 derniers jours|Últimos 5 días|Ostatnie 5 dni
Past month|Dernier mois|Último mes|Ostatni miesiąc
Past year|Dernière année|Último año|Ostatni rok
Past 24 hours|24 dernières heures|Últimas 24 horas|Ostatnie 24 godziny
No chart for this period yet|Pas encore de graphique pour cette période|Aún no hay gráfico para este período|Brak wykresu dla tego okresu
Loading chart…|Chargement du graphique…|Cargando gráfico…|Wczytywanie wykresu…
Day range|Écart du jour|Rango del día|Zakres dnia
Year range|Écart de l’année|Rango del año|Zakres roku
Volume|Volume|Volumen|Wolumen
The chart didn’t load. Tap a period to try again.|Le graphique n’a pas chargé. Touchez une période pour réessayer.|El gráfico no cargó. Toca un período para reintentar.|Wykres się nie wczytał. Dotknij okresu, aby spróbować ponownie.
Loading news…|Chargement des actualités…|Cargando noticias…|Wczytywanie wiadomości…
No recent news|Aucune actualité récente|Sin noticias recientes|Brak nowych wiadomości
Your watchlist is empty. Search to add a stock.|Votre liste est vide. Cherchez une action à ajouter.|Tu lista está vacía. Busca una acción para añadir.|Lista jest pusta. Wyszukaj spółkę, aby ją dodać.
Your watchlist is full. Remove one first.|Votre liste est pleine. Retirez-en une d’abord.|Tu lista está llena. Quita una primero.|Lista jest pełna. Najpierw coś usuń.
Add your stock symbols|Ajoutez vos symboles boursiers|Añade tus símbolos de bolsa|Dodaj symbole spółek
No price|Pas de cours|Sin precio|Brak ceny
Feels like {0}|Ressenti {0}|Sensación de {0}|Odczuwalna {0}
Wind|Vent|Viento|Wiatr
Humidity|Humidité|Humedad|Wilgotność
Sunrise|Lever|Amanecer|Wschód
Sunset|Coucher|Atardecer|Zachód
Now|Maint.|Ahora|Teraz
Clear|Dégagé|Despejado|Bezchmurnie
Partly cloudy|Partiellement nuageux|Parcialmente nublado|Częściowe zachmurzenie
Cloudy|Nuageux|Nublado|Pochmurno
Fog|Brouillard|Niebla|Mgła
Drizzle|Bruine|Llovizna|Mżawka
Rain|Pluie|Lluvia|Deszcz
Snow|Neige|Nieve|Śnieg
Showers|Averses|Chubascos|Przelotne opady
Snow showers|Averses de neige|Chubascos de nieve|Przelotny śnieg
Thunderstorm|Orage|Tormenta|Burza
Add your city to see the weather|Ajoutez votre ville pour voir la météo|Añade tu ciudad para ver el clima|Dodaj miasto, aby zobaczyć pogodę
Pick your home city in Settings|Choisissez votre ville dans Réglages|Elige tu ciudad en Ajustes|Wybierz miasto w Ustawieniach
That’s the most cities that fit. Remove one first.|Il n’y a plus de place. Retirez d’abord une ville.|No caben más ciudades. Quita una primero.|Więcej miast się nie zmieści. Najpierw usuń jedno.
Mon|lun.|lun|pon.
Tue|mar.|mar|wt.
Wed|mer.|mié|śr.
Thu|jeu.|jue|czw.
Fri|ven.|vie|pt.
Sat|sam.|sáb|sob.
Sun|dim.|dom|niedz.
Where should it play?|Où faut-il jouer ?|¿Dónde debe sonar?|Gdzie odtwarzać?
Playing here|Lecture ici|Sonando aquí|Gra tutaj
No speakers found. Open Spotify on a phone, computer or speaker first, then try again.|Aucune enceinte trouvée. Ouvrez d’abord Spotify sur un téléphone, un ordinateur ou une enceinte, puis réessayez.|No hay altavoces. Abre Spotify en un teléfono, computadora o altavoz e inténtalo de nuevo.|Nie znaleziono głośników. Otwórz Spotify na telefonie, komputerze lub głośniku i spróbuj ponownie.
Save|Enregistrer|Guardar|Zapisz
One-time setup|Configuration unique|Configuración única|Jednorazowa konfiguracja
On your computer, sign in at developer.spotify.com/dashboard|Sur votre ordinateur, connectez-vous à developer.spotify.com/dashboard|En tu computadora, entra en developer.spotify.com/dashboard|Na komputerze zaloguj się na developer.spotify.com/dashboard
Create an app. Any name works. Tick “Web API”|Créez une application. N’importe quel nom convient. Cochez « Web API »|Crea una aplicación. Sirve cualquier nombre. Marca «Web API»|Utwórz aplikację. Nazwa dowolna. Zaznacz „Web API”
Copy the app’s Client ID and enter it here. It isn’t a password, and it isn’t the Client Secret|Copiez le Client ID de l’application et entrez-le ici. Ce n’est ni un mot de passe, ni le Client Secret|Copia el Client ID de la aplicación y escríbelo aquí. No es una contraseña ni el Client Secret|Skopiuj Client ID aplikacji i wpisz go tutaj. To nie hasło ani Client Secret
Spotify asks for Premium on the account that creates the app.|Spotify exige Premium pour le compte qui crée l’application.|Spotify pide Premium en la cuenta que crea la aplicación.|Spotify wymaga Premium na koncie, które tworzy aplikację.
Connect Spotify|Connecter Spotify|Conectar Spotify|Połącz Spotify
You’ll sign in on Spotify’s own page. When it says you’re connected, press the round Home button to come back.|Vous vous connecterez sur la page de Spotify. Une fois connecté, touchez le bouton rond Accueil pour revenir.|Iniciarás sesión en la página de Spotify. Cuando diga que estás conectado, pulsa el botón redondo de Inicio para volver.|Zalogujesz się na stronie Spotify. Po połączeniu naciśnij okrągły przycisk ekranu głównego, aby wrócić.
Sign in to Spotify|Se connecter à Spotify|Iniciar sesión en Spotify|Zaloguj się do Spotify
Change the Client ID|Modifier le Client ID|Cambiar el Client ID|Zmień Client ID
Nothing playing|Rien en lecture|Nada en reproducción|Nic nie gra
Pick a playlist or search for a song|Choisissez une playlist ou cherchez une chanson|Elige una lista o busca una canción|Wybierz playlistę lub wyszukaj piosenkę
Pick a speaker|Choisir une enceinte|Elegir un altavoz|Wybierz głośnik
Pick a speaker first|Choisissez d’abord une enceinte|Elige primero un altavoz|Najpierw wybierz głośnik
Your playlists|Vos playlists|Tus listas|Twoje playlisty
No playlists yet|Aucune playlist|Aún no hay listas|Brak playlist
Volume {0}%|Volume {0} %|Volumen {0} %|Głośność {0}%
This speaker’s volume can’t be changed from here|Le volume de cette enceinte ne se règle pas ici|El volumen de este altavoz no se cambia desde aquí|Głośności tego głośnika nie można tu zmienić
Disconnect Spotify|Déconnecter Spotify|Desconectar Spotify|Rozłącz Spotify
My teams|Mes équipes|Mis equipos|Moje drużyny
For the Redirect URI, enter {0}|Pour Redirect URI, entrez {0}|En Redirect URI, escribe {0}|W polu Redirect URI wpisz {0}
Set up on my phone|Configurer avec mon téléphone|Configurar con mi teléfono|Skonfiguruj na telefonie
Scan this with your phone’s camera. Your phone must be on the same Wi-Fi as this display.|Scannez ceci avec l’appareil photo de votre téléphone. Votre téléphone doit être sur le même Wi-Fi que cet écran.|Escanea esto con la cámara de tu teléfono. Tu teléfono debe estar en el mismo wifi que esta pantalla.|Zeskanuj to aparatem telefonu. Telefon musi być w tej samej sieci Wi-Fi co ten ekran.
The easy way: your phone copies the Redirect URI and sends the Client ID here, so there’s nothing to type.|Le plus simple : votre téléphone copie la Redirect URI et envoie le Client ID ici, sans rien taper.|Lo más fácil: tu teléfono copia la Redirect URI y envía el Client ID aquí, sin escribir nada.|Najłatwiej: telefon skopiuje Redirect URI i wyśle tu Client ID, bez wpisywania.
Or on a computer:|Ou sur un ordinateur :|O en una computadora:|Albo na komputerze:
It starts with http://, not https://|Elle commence par http://, pas https://|Empieza por http://, no https://|Zaczyna się od http://, nie https://
1st in {0}|1er, {0}|1.º en {0}|1. miejsce, {0}
2nd in {0}|2e, {0}|2.º en {0}|2. miejsce, {0}
3rd in {0}|3e, {0}|3.º en {0}|3. miejsce, {0}
{0}th in {1}|{0}e, {1}|{0}.º en {1}|{0}. miejsce, {1}
at {0}|chez {0}|en casa de {0}|na wyjeździe: {0}
vs {0}|contre {0}|contra {0}|kontra {0}
{0} at {1}|{0} chez {1}|{0} en casa de {1}|{0} na wyjeździe: {1}
{0} vs {1}|{0} contre {1}|{0} contra {1}|{0} kontra {1}
College football|Football universitaire|Fútbol americano universitario|Futbol uczelniany
Basketball top 25|Top 25 du basketball|Top 25 de baloncesto|Top 25 koszykówki
British Columbia|Colombie-Britannique|Columbia Británica|Kolumbia Brytyjska
New Brunswick|Nouveau-Brunswick|Nuevo Brunswick|Nowy Brunszwik
Newfoundland and Labrador|Terre-Neuve-et-Labrador|Terranova y Labrador|Nowa Fundlandia i Labrador
Northwest Territories|Territoires du Nord-Ouest|Territorios del Noroeste|Terytoria Północno-Zachodnie
Nova Scotia|Nouvelle-Écosse|Nueva Escocia|Nowa Szkocja
Prince Edward Island|Île-du-Prince-Édouard|Isla del Príncipe Eduardo|Wyspa Księcia Edwarda
Quebec|Québec|Quebec|Quebec
Computer ({0})|Ordinateur ({0})|Computadora ({0})|Komputer ({0})
Computer ◯|Ordinateur ◯|Computadora ◯|Komputer ◯
Finished|Terminés|Terminados|Ukończone
Outdoors|En plein air|Al aire libre|Na dworze
Colored|Coloriés|Coloreados|Pokolorowane
{0} & Computer|{0} et l’ordinateur|{0} y la computadora|{0} i komputer
52-week range|Écart sur 52 semaines|Rango de 52 semanas|Zakres 52 tygodni
This game’s page isn’t available right now|La page de ce match est indisponible pour l’instant|La página de este partido no está disponible ahora|Strona tego meczu jest teraz niedostępna
At home {0}|À domicile {0}|En casa {0}|U siebie {0}
On the road {0}|À l’extérieur {0}|De visita {0}|Na wyjeździe {0}
Where to watch|Où regarder|Dónde verlo|Gdzie oglądać
Where it was on|Où c’était diffusé|Dónde se transmitió|Gdzie było transmitowane
No channels listed yet|Aucune chaîne annoncée pour l’instant|Aún no hay canales anunciados|Nie podano jeszcze kanałów
In Canada|Au Canada|En Canadá|W Kanadzie
In the U.S.|Aux États-Unis|En EE. UU.|W USA
Canadian channels aren’t listed for this game|Les chaînes canadiennes ne sont pas indiquées pour ce match|No hay canales canadienses anunciados para este partido|Dla tego meczu nie podano kanadyjskich kanałów
Betting lines|Cotes des paris|Cuotas de apuestas|Kursy bukmacherskie
Betting lines before the game|Cotes des paris avant le match|Cuotas de apuestas antes del partido|Kursy bukmacherskie przed meczem
To win|Victoire|Ganador|Zwycięstwo
Spread|Écart|Hándicap|Handicap
Over/under|Plus/moins|Más/menos|Powyżej/poniżej
Draw|Match nul|Empate|Remis
This season|Cette saison|Esta temporada|Ten sezon
Game stats|Statistiques du match|Estadísticas del partido|Statystyki meczu
Top players|Meilleurs joueurs|Mejores jugadores|Najlepsi gracze
Points per game|Points par match|Puntos por partido|Punkty na mecz
Points allowed per game|Points accordés par match|Puntos recibidos por partido|Punkty stracone na mecz
Goals|Buts|Goles|Gole
Goals per game|Buts par match|Goles por partido|Gole na mecz
Goals allowed|Buts accordés|Goles recibidos|Gole stracone
Goals allowed per game|Buts accordés par match|Goles recibidos por partido|Gole stracone na mecz
Assists|Passes décisives|Asistencias|Asysty
Assists per game|Passes décisives par match|Asistencias por partido|Asysty na mecz
Shots|Tirs|Tiros|Strzały
Shots per game|Tirs par match|Tiros por partido|Strzały na mecz
Shots allowed per game|Tirs accordés par match|Tiros recibidos por partido|Strzały rywali na mecz
Shots on goal|Tirs cadrés|Tiros a puerta|Strzały celne
Possession|Possession|Posesión|Posiadanie piłki
Time with the ball|Temps de possession|Tiempo de posesión|Czas posiadania piłki
Total yards|Verges totales|Yardas totales|Jardy łącznie
Yards per game|Verges par match|Yardas por partido|Jardy na mecz
Yards allowed per game|Verges accordées par match|Yardas permitidas por partido|Jardy stracone na mecz
Passing yards|Verges par la passe|Yardas por pase|Jardy podaniem
Passing yards per game|Verges par la passe par match|Yardas por pase por partido|Jardy podaniem na mecz
Rushing yards|Verges au sol|Yardas por carrera|Jardy biegiem
Rushing yards per game|Verges au sol par match|Yardas por carrera por partido|Jardy biegiem na mecz
Passing|Passes|Pases|Podania
Rushing|Course|Carrera|Biegi
Receiving|Réceptions|Recepción|Przyjęcia
First downs|Premiers essais|Primeros downs|Pierwsze próby
Third downs|Troisièmes essais|Terceros downs|Trzecie próby
Turnovers|Revirements|Pérdidas de balón|Straty
Shooting|Réussite aux tirs|Tiros de campo|Skuteczność rzutów
Three-pointers|Tirs à trois points|Triples|Rzuty za trzy
Free throws|Lancers francs|Tiros libres|Rzuty wolne
Rebounds|Rebonds|Rebotes|Zbiórki
Rebounds per game|Rebonds par match|Rebotes por partido|Zbiórki na mecz
Steals|Interceptions|Robos|Przechwyty
Blocks|Contres|Tapones|Bloki
Power play|Avantage numérique|Superioridad numérica|Gra w przewadze
Penalty kill|Infériorité numérique|Inferioridad numérica|Gra w osłabieniu
Faceoffs won|Mises au jeu gagnées|Saques neutrales ganados|Wygrane wznowienia
Hits|Coups sûrs|Hits|Uderzenia
Body checks|Mises en échec|Cargas|Wejścia ciałem
Blocked shots|Tirs bloqués|Tiros bloqueados|Zablokowane strzały
Penalty minutes|Minutes de pénalité|Minutos de penalización|Minuty karne
Corner kicks|Corners|Saques de esquina|Rzuty rożne
Fouls|Fautes|Faltas|Faule
Yellow cards|Cartons jaunes|Tarjetas amarillas|Żółte kartki
Saves|Arrêts|Atajadas|Obrony
Home runs|Circuits|Jonrones|Home runy
Walks|Buts sur balles|Bases por bolas|Bazy za darmo
Left on base|Laissés sur les buts|Dejados en base|Pozostawieni na bazach
Batting average|Moyenne au bâton|Promedio de bateo|Średnia uderzeń
Strikeouts|Retraits sur des prises|Ponches|Strikeouty
Earned run average|Moyenne de points mérités|Efectividad|Średnia straconych punktów (ERA)
Errors|Erreurs|Errores|Błędy
Scheduled|Prévu|Programado|Zaplanowany
Postponed|Reporté|Aplazado|Przełożony
Halftime|Mi-temps|Medio tiempo|Przerwa
Add your photos|Ajoutez vos photos|Añade tus fotos|Dodaj swoje zdjęcia
Optional. They show when nobody touches the screen. Tap photos to pick ones to remove.|Facultatif. Elles s’affichent quand personne ne touche l’écran. Touchez les photos à retirer.|Opcional. Se muestran cuando nadie toca la pantalla. Toca las fotos que quieras quitar.|Opcjonalnie. Pokazują się, gdy nikt nie dotyka ekranu. Dotknij zdjęć, które chcesz usunąć.
Add photos|Ajouter des photos|Añadir fotos|Dodaj zdjęcia
No photos yet|Pas encore de photos|Aún no hay fotos|Nie ma jeszcze zdjęć
1 photo|1 photo|1 foto|1 zdjęcie
{0} photos|{0} photos|{0} fotos|Zdjęcia: {0}
Photo {0}|Photo {0}|Foto {0}|Zdjęcie {0}
Remove 1 photo|Retirer 1 photo|Quitar 1 foto|Usuń 1 zdjęcie
Remove {0} photos|Retirer {0} photos|Quitar {0} fotos|Usuń zdjęcia: {0}
1 photo added|1 photo ajoutée|1 foto añadida|Dodano 1 zdjęcie
{0} photos added|Photos ajoutées : {0}|Fotos añadidas: {0}|Dodane zdjęcia: {0}
Point your phone’s camera at the code, open the link and choose your photos. iPhone photos work too.|Visez le code avec l’appareil photo du téléphone, ouvrez le lien et choisissez vos photos. Celles d’iPhone marchent aussi.|Apunta la cámara del teléfono al código, abre el enlace y elige tus fotos. Las de iPhone también sirven.|Skieruj aparat telefonu na kod, otwórz link i wybierz zdjęcia. Te z iPhone’a też działają.
On a computer, open this address in a web browser:|Sur un ordinateur, ouvrez cette adresse dans un navigateur :|En una computadora, abre esta dirección en un navegador:|Na komputerze otwórz ten adres w przeglądarce:
Then type|Puis tapez|Luego escribe|Potem wpisz
Your phone or computer must be on the same Wi-Fi as this display.|Votre téléphone ou ordinateur doit être sur le même Wi-Fi que cet écran.|Tu teléfono o computadora debe estar en el mismo wifi que esta pantalla.|Telefon lub komputer musi być w tej samej sieci Wi-Fi co ten ekran.
QR code for adding photos|Code QR pour ajouter des photos|Código QR para añadir fotos|Kod QR do dodawania zdjęć
Add photos to your display|Ajoutez des photos à votre écran|Añade fotos a tu pantalla|Dodaj zdjęcia do ekranu
Choose photos|Choisir des photos|Elegir fotos|Wybierz zdjęcia
Or drop them here|Ou déposez-les ici|O suéltalas aquí|Lub upuść je tutaj
Photos are made smaller and lose their location before they’re sent. They stay on this device too.|Les photos sont réduites et leur lieu est effacé avant l’envoi. Elles restent aussi sur cet appareil.|Las fotos se reducen y pierden su ubicación antes de enviarse. También se quedan en este dispositivo.|Zdjęcia są zmniejszane i tracą lokalizację przed wysłaniem. Zostają też na tym urządzeniu.
Adding {0} of {1}…|Ajout de {0} sur {1}…|Añadiendo {0} de {1}…|Dodawanie {0} z {1}…
These didn’t work: {0}|Celles-ci n’ont pas marché : {0}|Estas no funcionaron: {0}|Te się nie udały: {0}
This link has closed. Open a new one on the display.|Ce lien est fermé. Ouvrez-en un nouveau sur l’écran.|Este enlace se cerró. Abre uno nuevo en la pantalla.|Ten link wygasł. Otwórz nowy na ekranie.
The display is full. Remove some photos in Settings first.|L’écran est plein. Retirez d’abord des photos dans Réglages.|La pantalla está llena. Quita primero algunas fotos en Ajustes.|Ekran jest pełny. Najpierw usuń kilka zdjęć w Ustawieniach.
Type the six numbers on the display|Tapez les six chiffres affichés à l’écran|Escribe los seis números de la pantalla|Wpisz sześć cyfr z ekranu
Continue|Continuer|Continuar|Dalej
Those numbers aren’t right. Look at the display and try again.|Ces chiffres ne sont pas bons. Regardez l’écran et réessayez.|Esos números no son correctos. Mira la pantalla e inténtalo de nuevo.|Te cyfry się nie zgadzają. Spójrz na ekran i spróbuj ponownie.
`;
