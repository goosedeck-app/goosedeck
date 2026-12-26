// What the teacher teaches: subject, then age, then lessons of five cards.
// A lesson starts with "# picture name". A card is: picture | what to learn | question | right answer | wrong answers.
const LESSONS = {
  geography: { a4: `
# 🏠 Where we live
🌍 | We live on a planet called Earth. Earth is round, like a ball. | What shape is Earth? | ⚽ Round like a ball | 📦 Square like a box | 📄 Flat like paper
🇨🇦 | Canada is a very big country. Its flag has a red maple leaf. | What is on Canada’s flag? | 🍁 A maple leaf | ⭐ A star | 🐻 A bear
🏙️ | A city has lots of people and tall buildings. Toronto is a city. | Where do you see lots of tall buildings? | 🏙️ In a city | 🌊 In the sea | 🌲 In a forest
🚜 | A farm is where food grows and farm animals live. | Where do cows live? | 🚜 On a farm | 🚀 In a rocket | 🏫 At school
🏘️ | Your address tells people where your home is. It has a number and a street. | What tells people where your home is? | 🏠 Your address | 👟 Your shoes | 🎂 Your birthday
# ⛰️ Land and water
⛰️ | A mountain is very, very tall land. | Which one is tall land? | ⛰️ A mountain | 🌊 A lake | 🏖️ A beach
🌊 | The ocean is huge, and its water is salty. | What does ocean water taste like? | 🧂 Salty | 🍬 Sweet | 🍋 Sour
🏝️ | An island is land with water all around it. | What is all around an island? | 🌊 Water | 🧱 A wall | 🌵 Sand hills
🏞️ | A river is water that flows along, all the way to a lake or the sea. | What does a river do? | 🏞️ It flows | 😴 It sleeps | 🔥 It burns
🏜️ | A desert is a place with very little rain. Many deserts are sandy. | Which place gets very little rain? | 🏜️ A desert | 🌧️ A rainforest | 🌊 The ocean
# 🐧 Animal homes
🐻‍❄️ | Polar bears live near the North Pole, where it is icy. | Where do polar bears live? | ❄️ In icy places | 🏜️ In the desert | 🌴 In the jungle
🐫 | Camels live in dry deserts. They can go a long time without a drink. | Which animal lives in the desert? | 🐫 A camel | 🐧 A penguin | 🐋 A whale
🐒 | Many monkeys live in warm forests full of trees. | Where do many monkeys live? | 🌳 In warm forests | 🧊 On the ice | 🌊 Under the sea
🦘 | Kangaroos live in Australia. | Which animal comes from Australia? | 🦘 A kangaroo | 🦫 A beaver | 🦁 A lion
🦁 | Wild lions live on the grasslands of Africa. | Where do most wild lions live? | 🌾 Africa’s grasslands | ❄️ The North Pole | 🌊 The ocean
# 🗺️ Maps
🗺️ | A map is a drawing of a place, as if you were looking down from the sky. | What is a map? | 🗺️ A drawing of a place | 🍕 Something to eat | 🎵 A song
🔵 | On many maps, blue shows water. | What does blue show on many maps? | 🌊 Water | 🔥 Fire | 🌲 Trees
🌐 | A globe is a round map of the whole Earth. | What do we call a round map of Earth? | 🌐 A globe | 🎈 A balloon | 🍊 An orange
🧭 | A compass helps you find your way. It points north. | What helps you find your way? | 🧭 A compass | 🥄 A spoon | 🧦 A sock
❌ | On a treasure map, X marks the spot. | On a treasure map, what does X show? | 💰 Where the treasure is | 😴 Where to sleep | 🚫 Where to stop
`, a6: `
# 🌎 The continents
🌎 | Earth’s land is split into 7 big pieces called continents. | How many continents are there? | 7 | 3 | 12 | 50
🍁 | Canada, the United States and Mexico are all in North America. | Which continent is Canada in? | North America | Africa | Asia | Europe
🌏 | Asia is the biggest continent. More people live there than on any other. | Which continent is the biggest? | Asia | Australia | Europe | Antarctica
🐧 | Antarctica is the coldest continent. Penguins live there, but no towns. | Which continent is the coldest? | Antarctica | Africa | South America | Europe
🦒 | Africa has lions, giraffes and the Sahara, a giant hot desert. | Where is the Sahara Desert? | Africa | North America | Europe | Antarctica
# 🍁 Canada
🏛️ | Every country has a capital city, where its leaders work. Canada’s is Ottawa. | What is the capital of Canada? | Ottawa | Toronto | Vancouver | Montreal
🗺️ | Canada has 10 provinces and 3 territories. | How many provinces does Canada have? | 10 | 5 | 50 | 3
🗼 | The CN Tower is in Toronto. You can ride up it and stand on a glass floor. | Which city has the CN Tower? | Toronto | Halifax | Calgary | Ottawa
💦 | Niagara Falls is a giant waterfall between Canada and the United States. | What is Niagara Falls? | A waterfall | A mountain | A desert | An island
🦫 | The beaver is a symbol of Canada. It is on the five-cent coin. | Which animal is on Canada’s five-cent coin? | The beaver | The bear | The wolf | The owl
# 🧭 Finding your way
🧭 | There are four main directions: north, south, east and west. | Which of these is a direction? | North | Tuesday | Purple | Seven
🌅 | The sun comes up in the east. | Where does the sun come up? | In the east | In the west | In the north | Under the sea
🌇 | The sun goes down in the west. | Where does the sun go down? | In the west | In the east | In the north | In the south
🔑 | A map key tells you what the little pictures on a map mean. | What does a map key do? | Tells you what the pictures mean | Opens the door | Shows the time | Makes the map bigger
⬆️ | On most maps, north is at the top. | On most maps, where is north? | At the top | At the bottom | In the middle | On the back
# 🌊 Oceans and lakes
🌊 | Most of Earth is covered by water. That’s why it looks blue from space. | Why does Earth look blue from space? | It is mostly water | It is painted | It is cold | It is made of ice
🐋 | The Pacific is the biggest ocean. | Which ocean is the biggest? | The Pacific | The Atlantic | The Arctic | The Indian
🧊 | The Arctic Ocean is at the top of the world. Much of it is covered in ice. | Which ocean is at the top of the world? | The Arctic | The Pacific | The Indian | The Atlantic
🏖️ | There are five Great Lakes. Toronto is on Lake Ontario. | Which lake is Toronto beside? | Lake Ontario | Lake Superior | Lake Erie | Lake Huron
🥤 | Lakes and rivers mostly have fresh water. Oceans have salt water. | Which one has salt water? | The ocean | A river | A puddle | Lake Ontario
`, a8: `
# 🍁 Provinces and capitals
🌊 | Victoria is the capital of British Columbia. It’s on Vancouver Island. | What is the capital of British Columbia? | Victoria | Vancouver | Kelowna | Calgary
🛢️ | Edmonton is the capital of Alberta. | What is the capital of Alberta? | Edmonton | Calgary | Regina | Banff
🏙️ | Toronto is the capital of Ontario, and Canada’s biggest city. | What is the capital of Ontario? | Toronto | Ottawa | Hamilton | London
🦞 | Halifax is the capital of Nova Scotia. It has one of the world’s largest natural harbours. | What is the capital of Nova Scotia? | Halifax | Moncton | St. John’s | Sydney
❄️ | Nunavut is Canada’s newest territory. It began in 1999, and its capital is Iqaluit. | What is the capital of Nunavut? | Iqaluit | Whitehorse | Yellowknife | Churchill
# 🌍 Countries of the world
🗼 | Paris is the capital of France. The Eiffel Tower is there. | What is the capital of France? | Paris | Rome | Madrid | London
🗾 | Japan is a country made of thousands of islands. Its capital is Tokyo. | What is Japan made of? | Islands | Deserts | One giant mountain | Ice
🌮 | Mexico is south of the United States. Most people there speak Spanish. | What language do most people in Mexico speak? | Spanish | French | English | Portuguese
🏺 | Egypt is in Africa. The Nile River runs through it. | Which river runs through Egypt? | The Nile | The Amazon | The Thames | The Mississippi
🇧🇷 | Brazil is the biggest country in South America. Most of the Amazon rainforest is there. | Which is the biggest country in South America? | Brazil | Peru | Chile | Argentina
# ⛰️ Record breakers
🏔️ | Mount Everest is the highest mountain above sea level. It’s in Asia. | What is the highest mountain above sea level? | Mount Everest | Mount Logan | Mount Fuji | Kilimanjaro
🏜️ | The Sahara is the largest hot desert in the world. | What is the largest hot desert? | The Sahara | The Gobi | The Mojave | The Kalahari
🗺️ | Russia is the largest country in the world. Canada is second. | Which country is the largest? | Russia | Canada | China | The United States
⛪ | Vatican City is the smallest country in the world. It is inside the city of Rome. | What is the smallest country? | Vatican City | Monaco | Malta | Iceland
🍁 | Canada has the longest coastline of any country. | Which country has the longest coastline? | Canada | Australia | Russia | Brazil
# 🧭 Reading the globe
🌐 | The equator is an imaginary line around the middle of Earth. | What is the equator? | A line around Earth’s middle | A tall mountain | The top of the world | A kind of boat
☀️ | Places near the equator are usually hot, because sunlight hits them most directly. | What is it usually like near the equator? | Hot | Snowy | Always dark | Freezing
➗ | The equator splits Earth into two halves, called hemispheres. | What is half of the Earth called? | A hemisphere | A continent | A compass | A country
📏 | A map scale tells you how far a distance on the map is in real life. | What does a map scale show? | Real distances | How heavy the map is | The weather | The price
🌐 | Lines of latitude run east to west around the globe. The equator is one of them. | Which of these is a line of latitude? | The equator | The Nile | The North Star | The Rocky Mountains
`, a10: `
# 🌋 The moving Earth
🧩 | Earth’s outer shell is broken into giant pieces called tectonic plates. They move a few centimetres a year. | What are tectonic plates? | Giant moving pieces of Earth’s shell | Layers of cloud | Ocean currents | Old maps
🏔️ | When two plates push together, the land can crumple up into mountains. The Himalayas formed this way. | How did the Himalayas form? | Two plates pushed together | A river carved them | Wind piled up sand | A meteor hit
🌋 | Many volcanoes and earthquakes happen around the edge of the Pacific Ocean. The area is called the Ring of Fire. | Where is the Ring of Fire? | Around the Pacific Ocean | Across the Sahara | In the Arctic | Around the Great Lakes
🏞️ | Erosion is when water, wind or ice wears land away. It carved the Grand Canyon. | What carved the Grand Canyon? | Erosion by a river | An earthquake | People digging | A volcano
🧊 | Glaciers are huge, slow rivers of ice. Melting glaciers filled the Great Lakes thousands of years ago. | What helped form the Great Lakes? | Glaciers | Volcanoes | Tides | Tornadoes
# 🌦️ Climate
☁️ | Weather is what’s happening today. Climate is the usual weather over many years. | What is climate? | The usual weather over many years | Today’s temperature | A storm | A weather app
🌴 | Tropical rainforests are warm and wet all year. Scientists think about half of the world’s plant and animal species may live in them. | What are tropical rainforests like? | Warm and wet | Cold and dry | Hot and dry | Icy
🌲 | The boreal forest is a band of evergreen trees across Canada, Russia and northern Europe. | Which trees fill the boreal forest? | Evergreens | Palms | Cacti | Mangroves
🧊 | Tundra is cold, treeless land. Below the surface the ground stays frozen, which is called permafrost. | What is permafrost? | Ground that stays frozen | A type of cloud | A thick forest | Frozen sea water
🌡️ | Burning coal, oil and gas adds carbon dioxide to the air. That traps heat and warms the planet. | Which gas from burning fuel traps heat? | Carbon dioxide | Oxygen | Helium | Neon
# 🏙️ People and places
👥 | India and China each have more than a billion people. | Which country has over a billion people? | India | Canada | Australia | Germany
🏘️ | Population density tells you how crowded a place is: how many people live in each square kilometre. | What does population density measure? | How crowded a place is | How old people are | How tall buildings are | How rich a place is
🍁 | Most Canadians live close to the border with the United States, where it’s warmer. | Where do most Canadians live? | Near the southern border | In the Arctic | On islands | In the far north
🚢 | Goods sold to other countries are exports. Goods bought from them are imports. | What are exports? | Goods sold to other countries | Goods bought from other countries | Taxes | Kinds of ships
🛶 | The St. Lawrence River links the Great Lakes to the Atlantic Ocean. | What does the St. Lawrence River link to the Atlantic? | The Great Lakes | Hudson Bay | The Pacific Ocean | The Rocky Mountains
# 🧭 Latitude, longitude and time
📐 | Latitude tells you how far north or south you are of the equator. | What does latitude measure? | How far north or south you are | How high you are | How deep the sea is | How fast Earth turns
📏 | Longitude tells you how far east or west you are. Zero is a line through Greenwich, in London. | Where is zero longitude? | Greenwich, in London | New York | The North Pole | Tokyo
🔄 | Earth turns once in about 24 hours. That gives us day and night. | What causes day and night? | Earth turning | The Moon moving | Clouds | Earth going around the Sun
🕐 | The world has time zones, because the sun is up at different times in different places. | Why do we have time zones? | The sun rises at different times around the world | Clocks run at different speeds | Some places have no clocks | The Moon pulls on clocks
🍂 | Earth is tilted. When the north leans toward the Sun, it has summer and the south has winter. | When it’s summer in Canada, what season is it in Australia? | Winter | Summer | Spring | Fall
` },
  science: { a4: `
# 🐾 Animals
🐶 | A baby dog is called a puppy. | What is a baby dog called? | 🐶 A puppy | 🐱 A kitten | 🐤 A chick
🐟 | Fish live in water. They breathe with gills. | Where do fish live? | 💧 In water | 🌳 In a tree | ☁️ In a cloud
🐦 | Birds have feathers, and most of them can fly. | What covers a bird? | 🪶 Feathers | 🐟 Scales | 🧶 Wool
🥚 | Chicks hatch out of eggs. | What does a chick come out of? | 🥚 An egg | 🎁 A box | 🌰 A nut
🐛 | A caterpillar grows up to be a butterfly or a moth. | What can a caterpillar turn into? | 🦋 A butterfly | 🐸 A frog | 🐭 A mouse
# 🌱 Plants
🌱 | Many plants grow from seeds. | What do many plants grow from? | 🌱 A seed | 🪨 A rock | 🧸 A toy
💧 | Plants need water and light to grow. | What do plants need to grow? | 💧 Water and light | 🍕 Pizza | 📺 TV
🌳 | A tree’s roots are under the ground. They drink up water. | Where are a tree’s roots? | ⬇️ Under the ground | ⬆️ In the sky | 🍃 On the leaves
🍎 | Apples grow on trees. | Where do apples grow? | 🌳 On trees | 🌊 In the sea | 🛒 In a cart
🐝 | Bees visit flowers to get sweet nectar. | Why do bees visit flowers? | 🍯 To get nectar | 😴 To sleep all day | 🎨 To paint them
# 👃 My body
👀 | We see with our eyes. | What do you see with? | 👀 Eyes | 👂 Ears | 👃 Nose
👂 | We hear with our ears. | What do you hear with? | 👂 Ears | 👀 Eyes | 👅 Tongue
❤️ | Your heart pumps blood around your body. | What does your heart do? | ❤️ Pumps blood | 🦶 Helps you walk | 👃 Smells flowers
🦷 | We brush our teeth to keep them clean and strong. | Why do we brush our teeth? | ✨ To keep them clean | 🌈 To change their colour | 🎵 To make music
🧼 | Washing your hands with soap gets rid of germs. | What washes germs away? | 🧼 Soap and water | 🍫 Chocolate | 🖍️ Crayons
# ☀️ The sky
☀️ | The Sun gives us light and keeps us warm. | What gives us light in the day? | ☀️ The Sun | 🌙 The Moon | 🕯️ A candle
🌙 | The Moon can look round, or like a banana. | What can look like a banana in the sky? | 🌙 The Moon | ☀️ The Sun | ⭐ A star
🌧️ | Rain falls from clouds. | Where does rain come from? | ☁️ Clouds | 🌳 Trees | 🚗 Cars
🌈 | You can see a rainbow when the sun shines through rain. | What can you see when there is sun and rain? | 🌈 A rainbow | ⛄ A snowman | 🎆 Fireworks
⛄ | Snow is frozen water. It melts when it gets warm. | What happens to snow when it’s warm? | 💧 It melts | 🎈 It flies | 🪨 It turns to stone
`, a6: `
# 🧊 Solid, liquid, gas
🧊 | A solid keeps its shape. Ice is a solid. | Which one is a solid? | Ice | Milk | Air | Juice
🥛 | A liquid flows and takes the shape of its cup. | Which one is a liquid? | Milk | A rock | A book | Air
🎈 | A gas spreads out to fill its space. Air is made of gases. | What is inside a balloon you blow up? | Air | Sand | Milk | Ice
🫖 | When water boils, it turns into a gas called water vapour. | What does boiling water turn into? | Water vapour | Ice | Sand | Juice
❄️ | Water freezes into ice at 0 degrees Celsius. | What does water turn into when it freezes? | Ice | Gas | Sand | Salt
# 🐸 Life cycles
🥚 | A frog starts as an egg, then becomes a tadpole that swims. | What is a baby frog called? | A tadpole | A calf | A cub | A chick
🐛 | A caterpillar rests in a chrysalis, and comes out as a butterfly. | What comes out of a chrysalis? | A butterfly | A frog | A bird | A spider
🌻 | A seed sprouts, grows into a plant, and makes new seeds. | What does a grown plant make? | New seeds | Eggs | Rocks | Snow
🐘 | Baby mammals drink milk from their mothers. Elephants, whales and people are all mammals. | What do baby mammals drink? | Milk | Seawater | Honey | Juice
🍎 | Flowers can turn into fruit, and fruit has seeds inside. | What is often inside fruit? | Seeds | Bees | Feathers | Ice
# 🧲 Push and pull
💪 | A force is a push or a pull. | What is a force? | A push or a pull | A colour | A smell | A kind of food
🍎 | Gravity pulls things down to the ground. | Why does a ball come back down? | Gravity pulls it | It gets tired | The wind stops | It is scared
🧲 | Magnets pull on things made of iron or steel. | What will a magnet pull? | A steel paper clip | A leaf | A wooden block | A sock
🛷 | Rough things rub and slow you down. That rubbing is called friction. | What slows a sled on grass? | Friction | Magnets | Light | Sound
🛝 | Pushing a box up a ramp is easier than lifting it straight up. A ramp is a simple machine. | Which of these is a simple machine? | A ramp | A cloud | An apple | A puddle
# 🌙 Sun, Moon and stars
⭐ | The Sun is a star. It looks big because it’s the closest star to us. | What is the Sun? | A star | A planet | A moon | A cloud
🌍 | Earth travels around the Sun. One trip takes a year. | How long does Earth take to go around the Sun? | A year | A day | A week | An hour
🌙 | The Moon doesn’t make its own light. It shines because sunlight bounces off it. | Why does the Moon shine? | Sunlight bounces off it | It is on fire | It has lamps | It is made of glass
🪐 | Eight planets go around our Sun. Saturn has big, bright rings. | Which planet has big, bright rings? | Saturn | Mars | Earth | Venus
👩‍🚀 | People first walked on the Moon in 1969. | Where did people first walk in 1969? | The Moon | Mars | The Sun | Saturn
`, a8: `
# 🪐 The solar system
☀️ | Mercury is the closest planet to the Sun. | Which planet is closest to the Sun? | Mercury | Venus | Earth | Mars
🔴 | Mars is called the Red Planet. Its soil has rust in it. | Why does Mars look red? | Its soil has rust | It is very hot | It is covered in lava | It has red plants
🟠 | Jupiter is the biggest planet. All the other planets could fit inside it. | Which is the biggest planet? | Jupiter | Saturn | Earth | Neptune
🌑 | Gravity from the Moon and the Sun pulls on the oceans and makes the tides. | What makes ocean tides? | Gravity from the Moon and Sun | Fish swimming | Boats | The wind
☄️ | A comet is a ball of ice and dust. Near the Sun, it can grow a glowing tail. | What is a comet made of? | Ice and dust | Pure gold | Fire | Clouds
# 🍃 Food chains
🌿 | Plants make their own food using sunlight, water and air. This is photosynthesis. | What is photosynthesis? | How plants make food | How animals sleep | How rocks form | How birds fly
🐇 | Animals that eat only plants are herbivores. Rabbits eat grass and other plants. | What is a rabbit? | A herbivore | A carnivore | A plant | A fungus
🦊 | Animals that eat both plants and animals are omnivores. Foxes and most people are omnivores. | What does an omnivore eat? | Plants and animals | Only plants | Only animals | Only sunlight
🐺 | A predator hunts. The animal it hunts is the prey. | A wolf hunts a deer. Which one is the prey? | The deer | The wolf | Both | Neither
🍄 | Mushrooms and bacteria break down dead things. They’re called decomposers. | What do decomposers do? | Break down dead things | Hunt at night | Make sunlight | Build nests
# 💧 The water cycle
☀️ | The Sun heats water, and it rises into the air as a gas. This is evaporation. | What is evaporation? | Water turning into gas | Water turning into ice | Rain falling | Snow melting
☁️ | High up, water vapour cools into tiny drops that make clouds. This is condensation. | What are clouds made of? | Tiny drops of water or ice | Smoke | Cotton | Steam from kettles
🌧️ | Water falls back down as rain, snow, sleet or hail. This is precipitation. | Which one is precipitation? | Snow | Wind | Sunshine | Thunder
🏞️ | Rain runs into rivers, lakes and the sea, and the cycle starts again. | What happens after rain runs into the sea? | The cycle starts again | It disappears | It turns to sand | It leaves Earth
🚰 | Earth’s water is used again and again. You may be drinking water that dinosaurs drank! | What happens to Earth’s water? | It is used again and again | It is used once | It is made new each day | It comes from the Moon
# ⚡ Energy, light and sound
🔊 | Sound is made when something vibrates, which means it shakes very fast. | What makes a sound? | Something vibrating | Something glowing | Something freezing | Something falling asleep
⚡ | Light travels much faster than sound. That’s why you see lightning before you hear thunder. | Why do you see lightning before thunder? | Light is faster than sound | Thunder is far away | Your eyes are bigger | Clouds hide the sound
🔌 | Electricity flows easily through metal. Metal is a conductor. | Which one lets electricity through easily? | Copper wire | Rubber | Plastic | Dry wood
🌈 | White light is made of all the colours of the rainbow mixed together. | What is white light made of? | All the rainbow’s colours | Only blue | Only yellow | No colours
💨 | Wind and sunlight never run out, so they are called renewable energy. | Which one is renewable energy? | Wind | Coal | Oil | Natural gas
`, a10: `
# 🔬 Cells and the body
🔬 | All living things are made of cells. Some have just one. You have trillions. | What are all living things made of? | Cells | Bones | Metal | Seeds
🧬 | DNA is a set of instructions inside your cells. You got half from each biological parent. | What does DNA do? | Holds instructions for your body | Digests food | Pumps blood | Makes sound
🫁 | Your lungs take in oxygen and let out carbon dioxide. | Which gas does your body take from the air? | Oxygen | Carbon dioxide | Helium | Hydrogen
🩸 | Red blood cells carry oxygen around your body. | What do red blood cells carry? | Oxygen | Food scraps | Sound | Messages
🧠 | Your brain sends signals through nerves, using tiny bursts of electricity. | How does your brain send messages? | Signals through nerves | Through your bones | In your hair | By sound
# ⚛️ Atoms and matter
⚛️ | Everything is made of tiny atoms. An atom has a nucleus in the middle and electrons around it. | What is at the middle of an atom? | The nucleus | An electron | A cell | A magnet
💧 | Atoms join up to make molecules. A water molecule is two hydrogen atoms and one oxygen atom: H₂O. | What is water made of? | Hydrogen and oxygen | Carbon and gold | Salt and air | Helium and iron
🧂 | In a mixture, you can often separate the parts again. Let salt water dry up, and the salt is left. | How can you get salt back out of salt water? | Let the water evaporate | Freeze your hands | Shake it | Add sugar
🔥 | In a chemical change, something new is made. Burning wood makes ash and gases. | Which one is a chemical change? | Burning wood | Melting ice | Cutting paper | Breaking glass
📋 | The periodic table lists every known element. Gold’s symbol is Au, from its Latin name. | What is the symbol for gold? | Au | Go | Gd | Ag
# 🏎️ Forces and motion
🛒 | Things keep doing what they’re doing until a force changes it. This is Newton’s first law. | A puck slides on perfectly smooth ice with no friction. What happens? | It keeps going | It stops at once | It speeds up | It turns around
🚀 | Every push has an equal push back. A rocket pushes gas down, and the gas pushes the rocket up. | What pushes a rocket up? | The gas it pushes down | The ground | The wind | Magnets
🌙 | The Moon’s gravity is about one-sixth of Earth’s. You’d weigh much less there. | Why would you weigh less on the Moon? | Its gravity is weaker | There is no food | It is colder | You would shrink
⏱️ | Speed is distance divided by time. | A car goes 100 km in 2 hours. What is its average speed? | 50 km/h | 200 km/h | 100 km/h | 25 km/h
⚖️ | Mass is how much stuff is in you. It stays the same on Earth and on the Moon. | What stays the same on the Moon? | Your mass | Your weight | How high you jump | The gravity
# 🦕 Life through time
🦴 | Fossils are the remains or traces of living things from long ago, kept in rock. | What are fossils? | Remains of ancient life | New rocks | Kinds of dinosaur food | Old coins
🦖 | Dinosaurs lived for over 150 million years. Most died out about 66 million years ago. | About how long ago did most dinosaurs die out? | 66 million years | 2,000 years | 10,000 years | 1 billion years
☄️ | A giant asteroid hit Earth 66 million years ago. Scientists think it wiped out most dinosaurs. | What do scientists think wiped out most dinosaurs? | An asteroid hitting Earth | Hunters | A flood | The first birds
🐦 | Birds are descended from dinosaurs. | Which animals today are descended from dinosaurs? | Birds | Bats | Frogs | Whales
🧬 | Living things with helpful traits are more likely to survive and pass them on. This is natural selection. | What is natural selection? | Helpful traits get passed on more | Animals choosing friends | People breeding dogs | Plants picking soil
` },
  history: { a4: `
# 👵 Long ago and now
👵 | Long ago means before you were born. Your grandparents were kids long ago. | Who were kids long ago? | 👵 Grandparents | 👶 Babies | 🐣 Chicks
🐴 | Long ago there were no cars. People rode horses. | What did people ride before cars? | 🐴 Horses | 🚀 Rockets | 🚁 Helicopters
🕯️ | Before light bulbs, people used candles at night. | What did people use for light long ago? | 🕯️ Candles | 📱 Phones | 📺 TVs
✉️ | People used to write letters on paper to say hello. | How did people send a hello long ago? | ✉️ A letter | 💻 An email | 📱 A text
🧺 | Before washing machines, people washed clothes by hand. | How were clothes washed long ago? | 🙌 By hand | 🤖 By robots | 🐘 By elephants
# 🦕 Way, way back
🦕 | Dinosaurs lived a very, very long time ago, before there were any people. | Did people live with the big dinosaurs? | 🙅 No, dinosaurs came first | 🏠 Yes, in houses | 🏫 Yes, at school
🦣 | Woolly mammoths looked like elephants with long, shaggy hair. | Which animal looked like a hairy elephant? | 🦣 A mammoth | 🐇 A rabbit | 🐍 A snake
🔥 | Early people used fire to stay warm and cook food. | What kept early people warm? | 🔥 Fire | 📺 TV | 🛁 A bath
🎨 | Early people painted animals on cave walls. | Where did early people paint? | 🪨 On cave walls | 🧊 On fridges | 📄 In colouring books
🏰 | Long ago, some kings and queens lived in castles. Knights wore metal armour. | Who wore armour? | 🛡️ A knight | 👨‍🍳 A cook | 🧑‍🚀 An astronaut
# 🍁 The first people here
🪶 | First Nations, Inuit and Métis people have different homes, languages and stories. First Nations and Inuit were here long before anyone else. | Who was here long before anyone else? | 🪶 First Nations and Inuit | 🛡️ Knights | 🏴‍☠️ Pirates
🛶 | First Nations people made canoes to travel on rivers and lakes. People still paddle canoes today. | What did First Nations people make to travel on rivers? | 🛶 A canoe | 🚂 A train | 🛴 A scooter
❄️ | Inuit live in the far north. They built igloos from snow on hunting trips. | What is an igloo made of? | ❄️ Snow | 🧱 Bricks | 🍪 Cookies
🥍 | The game of lacrosse was first played by First Nations people. | Who first played lacrosse? | 🥍 First Nations people | 🛡️ Knights | 🧑‍🚀 Astronauts
🍁 | First Nations people learned to turn maple sap into sweet syrup. | What comes from maple trees? | 🥞 Maple syrup | 🥛 Milk | 🍌 Bananas
# 🎉 Days we remember
🎂 | Canada’s birthday is Canada Day, on July 1st. | What is Canada’s birthday called? | 🎆 Canada Day | 🎃 Halloween | 💝 Valentine’s Day
🌺 | On Remembrance Day we wear a red poppy to remember soldiers. | Which flower do we wear on Remembrance Day? | 🌺 A red poppy | 🌻 A sunflower | 🌹 A blue rose
🧡 | On September 30th many people wear orange shirts to show that every child matters. | What colour do we wear on September 30th? | 🧡 Orange | 💜 Purple | 🖤 Black
🦃 | At Thanksgiving, families share a meal and say what they’re thankful for. | What do we say at Thanksgiving? | 🙏 Thank you | 👻 Boo | 😴 Good night
🎆 | On New Year’s Day, a new year begins. | What begins on New Year’s Day? | 📅 A new year | 🏫 School | 🌧️ The rain
`, a6: `
# 🏺 Ancient Egypt
🔺 | In ancient Egypt, giant pyramids were built as tombs for kings called pharaohs. | What were the pyramids? | Tombs for kings | Schools | Shops | Farms
👑 | The king of ancient Egypt was called a pharaoh. | What was Egypt’s king called? | A pharaoh | A knight | A mayor | A captain
✍️ | Egyptians wrote with little pictures called hieroglyphs. | What are hieroglyphs? | Picture writing | Big boats | Kinds of bread | Sand hills
🏞️ | Farmers grew food beside the Nile River, because the land there was good for plants. | Where did Egyptian farmers grow food? | Beside the Nile | On top of pyramids | In the snow | In caves
🐈 | People in ancient Egypt loved cats and thought they were special. | Which pet was special in ancient Egypt? | Cats | Goldfish | Penguins | Hamsters
# 🏰 Castles and knights
🏰 | Castles had thick stone walls to keep people safe. | Why did castles have thick walls? | To keep people safe | To look small | To keep out rain | To stop noise
💧 | Many castles had a moat, which is a deep ditch around them, often full of water. | What is a moat? | A ditch around a castle | A tall hat | A horse | A sword
🛡️ | Knights wore metal armour to protect their bodies. | Why did knights wear armour? | To protect themselves | To stay cool | To swim | To hide in trees
🌉 | A drawbridge could be pulled up to keep enemies out. | What could a drawbridge do? | Be pulled up | Fly | Sing | Grow
🐎 | A child who wanted to be a knight started as a page, then became a squire. | What did a squire hope to become? | A knight | A baker | A pirate | A king
# 🍁 Canada’s story
🪶 | First Nations and Inuit people have lived on this land for thousands of years. | How long have First Nations and Inuit people lived here? | Thousands of years | Ten years | One year | Since last summer
⛵ | About 1,000 years ago, Vikings sailed to Newfoundland and built houses there. | Who sailed to Newfoundland about 1,000 years ago? | Vikings | Pirates | Astronauts | Romans
🎂 | Canada became a country on July 1, 1867. | When did Canada become a country? | 1867 | 1967 | 2000 | 1492
🚂 | A long railway was built to join Canada from east to west. Thousands of workers from China did some of the most dangerous work, for unfair pay. | What joined Canada from east to west? | A railway | A tunnel | A rope | A river
🍁 | Canada got its maple leaf flag in 1965. | What is in the middle of Canada’s flag? | A maple leaf | A beaver | A crown | A moose
# 💡 Clever inventions
☎️ | Alexander Graham Bell invented a telephone in the 1870s. | What did Alexander Graham Bell invent? | A telephone | The airplane | The bicycle | Pizza
✈️ | The Wright brothers flew the first powered airplane in 1903. | Who flew the first powered airplane? | The Wright brothers | Vikings | The pharaohs | Santa
🏀 | Basketball was invented by a Canadian, James Naismith, using peach baskets. | What were the first basketball hoops? | Peach baskets | Buckets of water | Car tires | Hats
📖 | Printing presses made it quick to make lots of books. Before that, most were copied by hand. | How were most books made before printing? | Copied by hand | By computer | By phone | By robots
💡 | Light bulbs let people have safe, bright light at night. | What did light bulbs replace? | Candles and oil lamps | Windows | The Sun | Beds
`, a8: `
# 🏛️ Greece and Rome
🏅 | The first Olympic Games we know of were held in ancient Greece in 776 BC. | Where did the Olympics begin? | Greece | Rome | Egypt | China
🗳️ | In Athens, citizens could vote on laws. This was an early democracy, but women and enslaved people couldn’t vote. | What is democracy? | People voting on decisions | Rule by one king | A kind of temple | A sports event
🏟️ | The Colosseum in Rome held about 50,000 people, who came to watch gladiators. | What did people watch in the Colosseum? | Gladiators | Hockey | Movies | Car races
🛣️ | Romans built long, straight roads and aqueducts, which carried water to cities. | What did aqueducts carry? | Water | Soldiers | Books | Grapes
🔢 | Roman numerals use letters. V is 5 and X is 10. | In Roman numerals, what is X? | 10 | 5 | 50 | 1
# ⛵ Explorers and meetings
⛵ | Leif Erikson was a Viking who reached North America about 500 years before Columbus. | Who reached North America about 500 years before Columbus? | Leif Erikson | Jacques Cartier | Marco Polo | Captain Cook
🗺️ | Jacques Cartier sailed up the St. Lawrence in 1535. The name Canada comes from “kanata”, an Iroquoian word for village. | What does “kanata” mean? | Village | Maple | Snow | River
🏘️ | Samuel de Champlain founded Quebec City in 1608. | Which city did Champlain found in 1608? | Quebec City | Toronto | Vancouver | Winnipeg
🦫 | Indigenous people trapped beavers and traded the furs to Europeans for goods like metal pots. This was the fur trade. | Which animal’s fur was wanted most in the fur trade? | Beaver | Cow | Cat | Sheep
🕯️ | Europeans brought diseases that were new here, like smallpox. Very many Indigenous people died from them. | What did Europeans bring that harmed many Indigenous people? | New diseases | New songs | New foods | New maps
# 🍁 Building Canada
📜 | Canada began in 1867 with four provinces: Ontario, Quebec, Nova Scotia and New Brunswick. | How many provinces did Canada start with? | 4 | 10 | 2 | 13
🎩 | John A. Macdonald was Canada’s first prime minister. | Who was Canada’s first prime minister? | John A. Macdonald | Terry Fox | Wilfrid Laurier | Samuel de Champlain
🌾 | Newfoundland joined Canada in 1949, the last province to join. | Which province joined Canada last? | Newfoundland and Labrador | Ontario | Alberta | Manitoba
🚂 | Harriet Tubman led enslaved people to freedom on the Underground Railroad. Many reached Canada. | What was the Underground Railroad? | Secret routes to freedom | A subway | A gold mine | A train company
🏃 | Terry Fox lost a leg to cancer. In 1980 he began running across Canada with an artificial leg, to raise money for cancer research. | Why did Terry Fox run? | To raise money for cancer research | To win a race | To see the ocean | To sell shoes
# 🌏 Other great places
🧱 | The Great Wall of China was built over many centuries to help protect against invaders. | Why was the Great Wall built? | For protection | To hold back the sea | As a road for cars | To grow food
🧵 | The Silk Road was a set of trade routes that joined China to the Middle East and Europe. | What was the Silk Road for? | Trade | Racing | Skiing | Mining
🌽 | The Maya of Mexico and Central America built stone cities and studied the stars. Millions of Maya people live there today. | What did the Maya study closely? | The stars | Penguins | Trains | Computers
⛰️ | The Inca built Machu Picchu high in the mountains of Peru. | Who built Machu Picchu? | The Inca | The Romans | The Vikings | The Greeks
💰 | Mansa Musa ruled Mali in West Africa in the 1300s. He was famous for his gold. | What was Mansa Musa famous for? | His gold | His ships | His paintings | His snow palace
`, a10: `
# 🏺 The first civilizations
🌾 | About 10,000 years ago, people began to farm. They could stay in one place, and villages grew. | What let people settle in villages? | Farming | Phones | Railways | Printing
✍️ | One of the first writing systems, cuneiform, began in Mesopotamia over 5,000 years ago. Mesopotamia is mostly in today’s Iraq. | Where did cuneiform writing begin? | Mesopotamia | Canada | Greece | England
⚖️ | King Hammurabi of Babylon had 282 laws carved in stone, so people could know the rules. | What is Hammurabi known for? | Written laws | Inventing paper | Sailing to America | Building pyramids
🐎 | In 1206 Genghis Khan united the Mongols. Their empire became the largest connected land empire ever. | Who united the Mongols? | Genghis Khan | Julius Caesar | Cleopatra | Napoleon
📜 | Paper, gunpowder, printing and the compass were all invented in China. | Where was gunpowder invented? | China | France | Egypt | Canada
# 🎨 Big changes
🖼️ | The Renaissance was a time of new art and ideas that began in Italy. Leonardo da Vinci painted the Mona Lisa then. | Who painted the Mona Lisa? | Leonardo da Vinci | Picasso | Van Gogh | Michelangelo
📚 | Johannes Gutenberg built a printing press in Europe around 1450. Ideas could spread much faster. | Why did Gutenberg’s press matter? | Ideas could spread faster | Books got heavier | People stopped reading | It made paper money
🔭 | Galileo used a telescope to show that not everything goes around Earth. | What did Galileo use to study the sky? | A telescope | A microscope | A rocket | A compass
🏭 | In the Industrial Revolution, machines and factories changed how people worked. It began in Britain in the 1700s. | Where did the Industrial Revolution begin? | Britain | Brazil | Japan | Canada
🗳️ | In 1789 the French people rose up against their king. This was the French Revolution. | What began in France in 1789? | A revolution | The Olympics | The space race | The fur trade
# 🌍 The world at war
🪖 | World War One lasted from 1914 to 1918. | When did World War One begin? | 1914 | 1939 | 1867 | 1812
⛰️ | In April 1917 all four Canadian divisions fought together for the first time and took Vimy Ridge, in France. | Where did the four Canadian divisions first fight together? | Vimy Ridge | Waterloo | Gettysburg | Pearl Harbor
✡️ | In World War Two, the Nazis and their helpers murdered six million Jewish people. This was the Holocaust. The Nazis murdered millions of other people too. | What was the Holocaust? | The murder of six million Jewish people | A battle at sea | A peace treaty | An election
🏖️ | On D-Day, June 6, 1944, Canadian soldiers landed at Juno Beach in France. | Which beach did Canadians land on during D-Day? | Juno | Omaha | Utah | Bondi
🕊️ | The United Nations was set up in 1945 to help countries keep the peace. | Why was the United Nations set up? | To help keep the peace | To run the Olympics | To explore space | To print money
# ✊ Rights and fairness
🧡 | For over 100 years, Canada took Indigenous children from their families and sent them to residential schools. Many were abused, and thousands never came home. We remember them on September 30th. | What do we remember on September 30th? | Residential school survivors and lost children | The end of a war | Canada’s birthday | The first flight
🗳️ | Most women in Canada could vote in federal elections by 1918, but many Asian and First Nations people had to wait until later. | What did women in Canada fight for in the early 1900s? | The right to vote | The right to ski | Longer winters | More kings
💵 | In 1946 Viola Desmond refused to leave the whites-only part of a cinema in Nova Scotia. She’s now on the ten-dollar bill. | Who refused to leave her cinema seat in 1946? | Viola Desmond | Rosa Parks | Amelia Earhart | Marie Curie
✊ | Martin Luther King Jr. led peaceful protests against unfair laws in the United States. | How did Martin Luther King Jr. protest? | Peacefully | With an army | In secret | By sailing away
🌍 | Nelson Mandela spent 27 years in prison for fighting apartheid, then became president of South Africa. | Which country did Nelson Mandela lead? | South Africa | Kenya | Egypt | India
` },
};
