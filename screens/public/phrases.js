// The language lessons: picture | English | French | Spanish | Polish. A lesson starts with "#", with its name in each language.
const PHRASES = { a4: `
# 👋|Hello!|Bonjour !|¡Hola!|Cześć!
👋|hello|bonjour|hola|cześć
🚪|goodbye|au revoir|adiós|do widzenia
🙏|please|s’il te plaît|por favor|proszę
🎁|thank you|merci|gracias|dziękuję
👍|yes|oui|sí|tak
👎|no|non|no|nie
# 🐶|Animals|Animaux|Animales|Zwierzęta
🐶|dog|le chien|el perro|pies
🐱|cat|le chat|el gato|kot
🐟|fish|le poisson|el pez|ryba
🐦|bird|l’oiseau|el pájaro|ptak
🐴|horse|le cheval|el caballo|koń
🐮|cow|la vache|la vaca|krowa
# 🎨|Colours|Couleurs|Colores|Kolory
🔴|red|rouge|rojo|czerwony
🔵|blue|bleu|azul|niebieski
🟡|yellow|jaune|amarillo|żółty
🟢|green|vert|verde|zielony
⚫|black|noir|negro|czarny
⚪|white|blanc|blanco|biały
# 🔢|Numbers|Nombres|Números|Liczby
1️⃣|one|un|uno|jeden
2️⃣|two|deux|dos|dwa
3️⃣|three|trois|tres|trzy
4️⃣|four|quatre|cuatro|cztery
5️⃣|five|cinq|cinco|pięć
6️⃣|six|six|seis|sześć
`, a6: `
# 👨‍👩‍👧|My family|Ma famille|Mi familia|Moja rodzina
👩|mother|la mère|la madre|matka
👨|father|le père|el padre|ojciec
👧|sister|la sœur|la hermana|siostra
👦|brother|le frère|el hermano|brat
👵|grandmother|la grand-mère|la abuela|babcia
👴|grandfather|le grand-père|el abuelo|dziadek
# 🍎|Food|La nourriture|La comida|Jedzenie
🍎|apple|la pomme|la manzana|jabłko
🍞|bread|le pain|el pan|chleb
🥛|milk|le lait|la leche|mleko
🧀|cheese|le fromage|el queso|ser
🥚|egg|l’œuf|el huevo|jajko
💧|water|l’eau|el agua|woda
# 🏠|At home and school|À la maison et à l’école|En casa y en la escuela|W domu i w szkole
🏠|house|la maison|la casa|dom
🚪|door|la porte|la puerta|drzwi
🛏️|bed|le lit|la cama|łóżko
📖|book|le livre|el libro|książka
🏫|school|l’école|la escuela|szkoła
✏️|pencil|le crayon|el lápiz|ołówek
# 💬|About me|À propos de moi|Sobre mí|O mnie
🥶|I am cold|J’ai froid|Tengo frío|Jest mi zimno
😢|I am sad|Je suis triste|Estoy triste|Jest mi smutno
🍽️|I am hungry|J’ai faim|Tengo hambre|Chce mi się jeść
🥤|I am thirsty|J’ai soif|Tengo sed|Chce mi się pić
❤️|I love you|Je t’aime|Te quiero|Kocham cię
🌙|good night|bonne nuit|buenas noches|dobranoc
`, a8: `
# 👋|Meeting people|Rencontrer des gens|Conocer gente|Poznawanie ludzi
📛|What is your name?|Comment t’appelles-tu ?|¿Cómo te llamas?|Jak masz na imię?
🙂|How are you?|Comment ça va ?|¿Cómo estás?|Jak się masz?
👌|I’m fine, thank you|Ça va bien, merci|Estoy bien, gracias|Dobrze, dziękuję
🎂|How old are you?|Quel âge as-tu ?|¿Cuántos años tienes?|Ile masz lat?
🏠|Where do you live?|Où habites-tu ?|¿Dónde vives?|Gdzie mieszkasz?
👋|See you tomorrow|À demain|Hasta mañana|Do jutra
# 📅|Days of the week|Les jours de la semaine|Los días de la semana|Dni tygodnia
1️⃣|Monday|lundi|lunes|poniedziałek
2️⃣|Tuesday|mardi|martes|wtorek
3️⃣|Wednesday|mercredi|miércoles|środa
4️⃣|Thursday|jeudi|jueves|czwartek
5️⃣|Friday|vendredi|viernes|piątek
🎉|Saturday|samedi|sábado|sobota
# 🌦️|Weather and seasons|La météo et les saisons|El clima y las estaciones|Pogoda i pory roku
☀️|It’s sunny|Il y a du soleil|Hace sol|Jest słonecznie
🌧️|It’s raining|Il pleut|Está lloviendo|Pada deszcz
❄️|It’s cold|Il fait froid|Hace frío|Jest zimno
🥵|It’s hot|Il fait chaud|Hace calor|Jest gorąco
⛄|winter|l’hiver|el invierno|zima
🏖️|summer|l’été|el verano|lato
# ⚽|Things I like|Ce que j’aime|Cosas que me gustan|Co lubię
⚽|I like to play soccer|J’aime jouer au soccer|Me gusta jugar al fútbol|Lubię grać w piłkę nożną
📚|I like to read|J’aime lire|Me gusta leer|Lubię czytać
🎵|I like music|J’aime la musique|Me gusta la música|Lubię muzykę
🏊|I like to swim|J’aime nager|Me gusta nadar|Lubię pływać
🥦|I don’t like broccoli|Je n’aime pas le brocoli|No me gusta el brócoli|Nie lubię brokułów
🍦|I want an ice cream|Je veux une crème glacée|Quiero un helado|Chcę loda
`, a10: `
# 🗺️|Finding your way|Trouver son chemin|Encontrar el camino|Pytanie o drogę
🚻|Where is the bathroom?|Où sont les toilettes ?|¿Dónde está el baño?|Gdzie jest toaleta?
⬅️|Turn left|Tournez à gauche|Gire a la izquierda|Skręć w lewo
➡️|Turn right|Tournez à droite|Gire a la derecha|Skręć w prawo
⬆️|Go straight|Allez tout droit|Siga todo recto|Idź prosto
🚉|Where is the train station?|Où est la gare ?|¿Dónde está la estación de tren?|Gdzie jest dworzec kolejowy?
🆘|Can you help me?|Pouvez-vous m’aider ?|¿Puede ayudarme?|Czy mogę prosić o pomoc?
# 🍽️|At a restaurant|Au restaurant|En el restaurante|W restauracji
💧|I would like some water, please|Je voudrais de l’eau, s’il vous plaît|Quisiera agua, por favor|Poproszę wodę
💵|How much does it cost?|Combien ça coûte ?|¿Cuánto cuesta?|Ile to kosztuje?
🧾|The bill, please|L’addition, s’il vous plaît|La cuenta, por favor|Poproszę rachunek
😋|It’s delicious|C’est délicieux|Está delicioso|To jest pyszne
🥜|I am allergic to nuts|Je suis allergique aux noix|Tengo alergia a las nueces|Mam alergię na orzechy
🥗|I don’t eat meat|Je ne mange pas de viande|No como carne|Nie jem mięsa
# ⏰|Yesterday, today, tomorrow|Hier, aujourd’hui, demain|Ayer, hoy, mañana|Wczoraj, dziś, jutro
❄️|Yesterday it snowed|Hier, il a neigé|Ayer nevó|Wczoraj padał śnieg
✍️|Today I am writing a letter|Aujourd’hui, j’écris une lettre|Hoy escribo una carta|Dzisiaj piszę list
🏊|Tomorrow we are going to swim|Demain, nous allons nager|Mañana vamos a nadar|Jutro będziemy pływać
🕒|What time is it?|Quelle heure est-il ?|¿Qué hora es?|Która jest godzina?
🌅|I get up at seven o’clock|Je me lève à sept heures|Me levanto a las siete|Wstaję o siódmej
🎂|My birthday is in May|Mon anniversaire est en mai|Mi cumpleaños es en mayo|Mam urodziny w maju
# 💭|Saying what you think|Dire ce qu’on pense|Decir lo que piensas|Mówienie, co myślisz
🤔|I don’t understand|Je ne comprends pas|No entiendo|Nie rozumiem
🐢|Please speak more slowly|Parlez plus lentement, s’il vous plaît|Hable más despacio, por favor|Proszę mówić wolniej
👍|I agree with you|Je suis d’accord avec toi|Estoy de acuerdo contigo|Zgadzam się z tobą
🧠|I think it’s a good idea|Je pense que c’est une bonne idée|Creo que es una buena idea|Myślę, że to dobry pomysł
🎯|What do you want to do?|Qu’est-ce que tu veux faire ?|¿Qué quieres hacer?|Co chcesz robić?
🗣️|I am learning a new language|J’apprends une nouvelle langue|Estoy aprendiendo un idioma nuevo|Uczę się nowego języka
` };
