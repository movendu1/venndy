import type { DailyPuzzle } from '../types/game'

export const MOCK_DAILY_PUZZLE: DailyPuzzle = {
  id: 'daily-001',
  dateLabel: 'Daily Puzzle #01',
  rounds: [
    {
      id: 'r1',
      roundNumber: 1,
      title: 'Round 1',
      layout: 'two-circle',
      circles: [
        { id: 'r1-c1', label: 'Has wheels' },
        { id: 'r1-c2', label: 'Found indoors' },
      ],
      validAnswers: [
        {
          canonical: 'Office chair',
          aliases: ['desk chair', 'rolling chair', 'swivel chair', 'computer chair', 'task chair'],
          rarity: 74,
          isHivemind: true,
        },
        {
          canonical: 'Shopping cart',
          aliases: ['grocery cart', 'shopping trolley', 'trolley'],
          rarity: 41,
        },
        {
          canonical: 'Wheelchair',
          aliases: ['power chair', 'electric wheelchair', 'manual wheelchair'],
          rarity: 36,
        },
        {
          canonical: 'Vacuum cleaner',
          aliases: ['vacuum', 'upright vacuum', 'hoover', 'canister vacuum'],
          rarity: 29,
        },
        {
          canonical: 'Suitcase',
          aliases: ['rolling suitcase', 'luggage', 'carry on', 'carry-on', 'carry on luggage', 'roller bag'],
          rarity: 24,
        },
        {
          canonical: 'Toy car',
          aliases: ['hot wheels', 'hot wheels car', 'matchbox car', 'diecast car', 'rc car'],
          rarity: 22,
        },
        {
          canonical: 'Baby stroller',
          aliases: ['stroller', 'pram', 'pushchair'],
          rarity: 19,
        },
        {
          canonical: 'Roomba',
          aliases: ['robot vacuum', 'robotic vacuum'],
          rarity: 17,
        },
        {
          canonical: 'Roller skates',
          aliases: ['roller skate', 'rollerblades', 'rollerblade', 'inline skates', 'skates'],
          rarity: 15,
        },
        {
          canonical: 'Hospital bed',
          aliases: ['gurney', 'stretcher', 'hospital gurney'],
          rarity: 13,
        },
        {
          canonical: 'Bar cart',
          aliases: ['serving cart', 'drinks cart', 'tea trolley', 'tea cart'],
          rarity: 11,
        },
        {
          canonical: 'Utility cart',
          aliases: ['rolling cart', 'rolling utility cart', 'craft cart', 'kitchen cart'],
          rarity: 9,
        },
        {
          canonical: 'Laundry cart',
          aliases: ['rolling hamper', 'rolling laundry basket', 'wheeled hamper'],
          rarity: 8,
        },
        {
          canonical: 'Tool chest',
          aliases: ['rolling toolbox', 'rolling tool chest', 'mechanic cart'],
          rarity: 6,
        },
        {
          canonical: 'Library cart',
          aliases: ['book cart', 'book truck'],
          rarity: 5,
        },
        {
          canonical: 'AV cart',
          aliases: ['media cart', 'projector cart', 'tv cart'],
          rarity: 3,
        },
      ],
      nearMisses: [
        {
          canonical: 'Car',
          aliases: ['automobile', 'sedan', 'truck', 'suv', 'bus', 'motorcycle'],
          passedCircleIds: ['r1-c1'],
          reason: 'Has wheels, but cars belong outdoors rather than indoors.',
        },
        {
          canonical: 'Bicycle',
          aliases: ['bike', 'skateboard', 'scooter', 'wheelbarrow', 'lawnmower'],
          passedCircleIds: ['r1-c1'],
          reason: 'Has wheels, but is primarily an outdoor item.',
        },
        {
          canonical: 'Sofa',
          aliases: ['couch', 'table', 'lamp', 'chair', 'refrigerator', 'fridge', 'tv', 'bed', 'desk'],
          passedCircleIds: ['r1-c2'],
          reason: 'Found indoors, but it does not have wheels.',
        },
      ],
      fallbackReason: 'Does not match both "Has wheels" and "Found indoors" in our daily index.',
    },
    {
      id: 'r2',
      roundNumber: 2,
      title: 'Round 2',
      layout: 'two-circle',
      circles: [
        { id: 'r2-c1', label: '2000s Movie' },
        { id: 'r2-c2', label: 'Color in the title' },
      ],
      validAnswers: [
        {
          canonical: 'White Chicks',
          aliases: ['white chicks 2004'],
          rarity: 71,
          isHivemind: true,
        },
        {
          canonical: 'Men in Black II',
          aliases: ['men in black 2', 'mib 2', 'mib ii'],
          rarity: 54,
        },
        {
          canonical: 'Black Hawk Down',
          aliases: [],
          rarity: 43,
        },
        {
          canonical: 'The Pink Panther',
          aliases: ['pink panther', 'pink panther 2006'],
          rarity: 34,
        },
        {
          canonical: 'The Golden Compass',
          aliases: ['golden compass'],
          rarity: 31,
        },
        {
          canonical: 'Austin Powers in Goldmember',
          aliases: ['goldmember', 'austin powers 3'],
          rarity: 27,
        },
        {
          canonical: 'Red Dragon',
          aliases: [],
          rarity: 24,
        },
        {
          canonical: 'Red Eye',
          aliases: [],
          rarity: 21,
        },
        {
          canonical: 'Pitch Black',
          aliases: [],
          rarity: 18,
        },
        {
          canonical: 'Blue Crush',
          aliases: [],
          rarity: 16,
        },
        {
          canonical: 'Into the Blue',
          aliases: [],
          rarity: 14,
        },
        {
          canonical: 'White Noise',
          aliases: [],
          rarity: 11,
        },
        {
          canonical: 'Brown Sugar',
          aliases: [],
          rarity: 9,
        },
        {
          canonical: 'Black Snake Moan',
          aliases: [],
          rarity: 7,
        },
        {
          canonical: 'White Oleander',
          aliases: [],
          rarity: 5,
        },
        {
          canonical: 'Green Street Hooligans',
          aliases: ['green street'],
          rarity: 4,
        },
      ],
      nearMisses: [
        {
          canonical: 'The Green Mile',
          aliases: ['green mile', 'deep blue sea', 'jackie brown', 'clockwork orange', 'color purple', 'pretty in pink', 'thin red line', 'red violin'],
          passedCircleIds: ['r2-c2'],
          reason: 'Has a color in the title, but was released before the 2000s.',
        },
        {
          canonical: 'Black Swan',
          aliases: ['blue valentine', 'green hornet', 'black panther', 'silver linings playbook', 'green book'],
          passedCircleIds: ['r2-c2'],
          reason: 'Has a color in the title, but was released in the 2010s or later.',
        },
        {
          canonical: 'The Dark Knight',
          aliases: ['dark knight', 'mean girls', 'superbad', 'shrek', 'gladiator', 'finding nemo', 'avatar', 'iron man', 'napoleon dynamite', 'step brothers', 'spider-man', 'spider man'],
          passedCircleIds: ['r2-c1'],
          reason: 'Released in the 2000s, but does not include a color word in its title.',
        },
      ],
      fallbackReason: 'Not recognized as a 2000–2009 film with a color in the title.',
    },
    {
      id: 'r3',
      roundNumber: 3,
      title: 'Round 3',
      layout: 'three-circle',
      circles: [
        { id: 'r3-c1', label: 'Has wheels' },
        { id: 'r3-c2', label: 'Found indoors' },
        { id: 'r3-c3', label: 'Costs under $50' },
      ],
      validAnswers: [
        {
          canonical: 'Hot Wheels car',
          aliases: ['hot wheels', 'toy car', 'matchbox car', 'diecast car'],
          rarity: 76,
          isHivemind: true,
        },
        {
          canonical: 'Pizza cutter',
          aliases: ['pizza wheel', 'pizza slicer'],
          rarity: 34,
        },
        {
          canonical: 'Toy train',
          aliases: ['wooden train', 'toy locomotive', 'thomas train'],
          rarity: 28,
        },
        {
          canonical: 'Toy truck',
          aliases: ['toy dump truck', 'tonka truck'],
          rarity: 23,
        },
        {
          canonical: 'Ab roller',
          aliases: ['ab wheel', 'exercise wheel', 'ab roller wheel'],
          rarity: 20,
        },
        {
          canonical: 'Rolling hamper',
          aliases: ['rolling laundry basket', 'wheeled laundry hamper', 'laundry hamper on wheels'],
          rarity: 17,
        },
        {
          canonical: 'Doll stroller',
          aliases: ['toy stroller', 'toy shopping cart'],
          rarity: 15,
        },
        {
          canonical: 'Utility cart',
          aliases: ['rolling utility cart', '3-tier rolling cart', 'three-tier rolling cart', 'craft cart'],
          rarity: 13,
        },
        {
          canonical: 'Rolling storage cart',
          aliases: ['rolling plastic drawers', 'wheeled storage drawers', 'drawer cart', 'rolling drawer cart'],
          rarity: 12,
        },
        {
          canonical: 'Furniture dolly',
          aliases: ['moving dolly', 'mini dolly'],
          rarity: 10,
        },
        {
          canonical: 'Laptop cart',
          aliases: ['rolling laptop stand', 'wheeled side table'],
          rarity: 9,
        },
        {
          canonical: 'Rotary cutter',
          aliases: ['fabric rotary cutter', 'craft wheel cutter'],
          rarity: 8,
        },
        {
          canonical: 'Fingerboard',
          aliases: ['tech deck', 'mini finger skateboard', 'finger skateboard'],
          rarity: 6,
        },
        {
          canonical: 'Plant caddy',
          aliases: ['rolling plant stand', 'plant dolly', 'plant stand on wheels'],
          rarity: 5,
        },
        {
          canonical: 'Carpet sweeper',
          aliases: ['manual carpet sweeper', 'push sweeper'],
          rarity: 4,
        },
        {
          canonical: 'Kick stool',
          aliases: ['rolling step stool', 'library step stool'],
          rarity: 3,
        },
      ],
      nearMisses: [
        {
          canonical: 'Office chair',
          aliases: ['wheelchair', 'suitcase', 'vacuum cleaner', 'vacuum', 'roomba', 'shopping cart', 'hospital bed', 'bar cart'],
          passedCircleIds: ['r3-c1', 'r3-c2'],
          reason: 'Has wheels and is found indoors, but normally costs $50 or more.',
        },
        {
          canonical: 'Bicycle',
          aliases: ['bike', 'car', 'skateboard', 'scooter', 'wheelbarrow'],
          passedCircleIds: ['r3-c1'],
          reason: 'Has wheels, but is mainly outdoors and typically costs over $50.',
        },
        {
          canonical: 'Coffee mug',
          aliases: ['mug', 'lamp', 'book', 'toaster', 'pillow', 'plate', 'notebook'],
          passedCircleIds: ['r3-c2', 'r3-c3'],
          reason: 'Found indoors and under $50, but it has no wheels.',
        },
      ],
      fallbackReason: 'Does not satisfy all three constraints: wheels, indoors, and under $50.',
    },
    {
      id: 'r4',
      roundNumber: 4,
      title: 'Round 4',
      layout: 'three-circle',
      circles: [
        { id: 'r4-c1', label: 'Found in a kitchen' },
        { id: 'r4-c2', label: 'Weapon in Clue' },
        { id: 'r4-c3', label: 'Not edible' },
      ],
      validAnswers: [
        {
          canonical: 'Knife',
          aliases: ['kitchen knife'],
          rarity: 84,
          isHivemind: true,
        },
        {
          canonical: 'Butter knife',
          aliases: [],
          rarity: 42,
        },
        {
          canonical: 'Steak knife',
          aliases: [],
          rarity: 35,
        },
        {
          canonical: "Chef's knife",
          aliases: ['chef knife', 'chefs knife'],
          rarity: 29,
        },
        {
          canonical: 'Bread knife',
          aliases: ['serrated bread knife'],
          rarity: 24,
        },
        {
          canonical: 'Candlestick',
          aliases: ['candle stick', 'candlestick holder', 'brass candlestick'],
          rarity: 21,
        },
        {
          canonical: 'Butcher knife',
          aliases: [],
          rarity: 18,
        },
        {
          canonical: 'Paring knife',
          aliases: [],
          rarity: 15,
        },
        {
          canonical: 'Carving knife',
          aliases: [],
          rarity: 13,
        },
        {
          canonical: 'Cleaver',
          aliases: ['meat cleaver'],
          rarity: 11,
        },
        {
          canonical: 'Cheese knife',
          aliases: [],
          rarity: 9,
        },
        {
          canonical: 'Cake knife',
          aliases: ['cake server knife'],
          rarity: 7,
        },
        {
          canonical: 'Fillet knife',
          aliases: ['filet knife'],
          rarity: 6,
        },
        {
          canonical: 'Boning knife',
          aliases: [],
          rarity: 5,
        },
        {
          canonical: 'Tomato knife',
          aliases: [],
          rarity: 3,
        },
        {
          canonical: 'Oyster knife',
          aliases: ['shucking knife'],
          rarity: 2,
        },
      ],
      nearMisses: [
        {
          canonical: 'Revolver',
          aliases: ['pistol', 'gun', 'rope', 'wrench', 'spanner', 'dagger'],
          passedCircleIds: ['r4-c2', 'r4-c3'],
          reason: 'A classic Clue weapon and inedible, but not normally found in a kitchen.',
        },
        {
          canonical: 'Rolling pin',
          aliases: ['frying pan', 'skillet', 'spatula', 'fork', 'spoon', 'blender', 'toaster', 'scissors', 'kettle'],
          passedCircleIds: ['r4-c1', 'r4-c3'],
          reason: 'Found in a kitchen and inedible, but not an official weapon in Clue.',
        },
        {
          canonical: 'Apple',
          aliases: ['bread', 'butter', 'cheese', 'tomato', 'egg', 'banana'],
          passedCircleIds: ['r4-c1'],
          reason: 'Found in a kitchen, but it is edible and not a Clue weapon.',
        },
      ],
      fallbackReason: 'Must be found in a kitchen, serve as a Clue weapon, and be inedible.',
    },
    {
      id: 'r5',
      roundNumber: 5,
      title: 'The Vault',
      layout: 'vault',
      circles: [
        { id: 'r5-c1', label: 'Red' },
        { id: 'r5-c2', label: 'Edible' },
        { id: 'r5-c3', label: 'Fits in your pocket' },
      ],
      antiCircle: {
        id: 'r5-anti',
        label: 'A fruit',
        isAntiCircle: true,
      },
      validAnswers: [
        {
          canonical: 'Swedish Fish',
          aliases: ['swedish fish candy'],
          rarity: 72,
          isHivemind: true,
        },
        {
          canonical: 'Red M&M',
          aliases: ['red m&ms', "red m&m's", 'red m and m', 'red m and ms'],
          rarity: 48,
        },
        {
          canonical: 'Red Skittle',
          aliases: ['red skittles', 'strawberry skittle', 'cherry skittle'],
          rarity: 43,
        },
        {
          canonical: 'Twizzler',
          aliases: ['twizzlers', 'red licorice', 'red vines', 'licorice'],
          rarity: 38,
        },
        {
          canonical: 'Candy cane',
          aliases: ['mini candy cane'],
          rarity: 35,
        },
        {
          canonical: 'Red gummy bear',
          aliases: ['cherry gummy bear', 'strawberry gummy bear', 'red gummy'],
          rarity: 29,
        },
        {
          canonical: 'Hot Tamales',
          aliases: ['hot tamale', 'red hots', 'red hot', 'cinnamon candy'],
          rarity: 26,
        },
        {
          canonical: 'Red Starburst',
          aliases: ['cherry starburst'],
          rarity: 24,
        },
        {
          canonical: 'Red Jolly Rancher',
          aliases: ['cherry jolly rancher', 'watermelon jolly rancher'],
          rarity: 21,
        },
        {
          canonical: 'Radish',
          aliases: ['red radish', 'cherry belle radish'],
          rarity: 19,
        },
        {
          canonical: 'Red lollipop',
          aliases: ['cherry lollipop', 'cherry sucker', 'cherry dum dum'],
          rarity: 17,
        },
        {
          canonical: 'Red Sour Patch Kid',
          aliases: ['red sour patch', 'red sour patch kids'],
          rarity: 15,
        },
        {
          canonical: "Flamin' Hot Cheeto",
          aliases: ['flamin hot cheeto', 'flamin hot cheetos', 'hot cheeto', 'hot cheetos', 'takis', 'taki'],
          rarity: 14,
        },
        {
          canonical: 'Red Jelly Bean',
          aliases: ['cherry jelly bean', 'cinnamon jelly bean', 'red jelly belly'],
          rarity: 12,
        },
        {
          canonical: 'Pepperoni slice',
          aliases: ['pepperoni', 'pepperoni stick'],
          rarity: 9,
        },
        {
          canonical: 'Baby beet',
          aliases: ['beet', 'red beet', 'beetroot'],
          rarity: 6,
        },
      ],
      nearMisses: [
        {
          canonical: 'Strawberry',
          aliases: ['cherry', 'raspberry', 'cranberry', 'red grape', 'cherry tomato', 'grape tomato', 'pomegranate seed', 'red currant', 'goji berry'],
          passedCircleIds: ['r5-c1', 'r5-c2', 'r5-c3'],
          reason: 'Red, edible, and pocket-sized — but it is a fruit, failing the Vault exclusion!',
        },
        {
          canonical: 'Apple',
          aliases: ['red apple', 'watermelon', 'red bell pepper', 'tomato'],
          passedCircleIds: ['r5-c1', 'r5-c2'],
          reason: 'Red and edible, but too big for most pockets AND it is a fruit.',
        },
        {
          canonical: 'Red LEGO brick',
          aliases: ['lego brick', 'poker chip', 'red crayon', 'red dice', 'lipstick', 'red paperclip'],
          passedCircleIds: ['r5-c1', 'r5-c3', 'r5-anti'],
          reason: 'Red, pocket-sized, and not a fruit — but not edible.',
        },
      ],
      fallbackReason: 'Must be red, edible, pocket-sized, and NOT a fruit.',
    },
  ],
}
