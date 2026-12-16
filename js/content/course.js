// The course path. Three kinds of lessons:
//  • talk  — short phrase lessons ("Start talking"): learn → say it → use it in a conversation
//  • scene — the 14 real-life situations (content in scenes.js), same lesson flow
//  • pics  — picture vocabulary from photos of Japan: picture choice → say it → swipe review
// Photos are English-Wikipedia article titles; js/photos.js fetches each article's free-licence lead photo.
// Phrase fields: j = Japanese, r = romaji, e = English, u = Urdu, s = part the learner already knows
// (shown dark on the "Say it" screen; the rest is what they say), p = photo.
import { SCENES } from './scenes.js';

const TALK = [
  { id: 'hello', title: 'Say hello and thank you', jp: 'あいさつ', photo: 'Ueno Park',
    intro: 'The words you will use every single day.',
    phrases: [
      { j: 'こんにちは。', r: 'konnichiwa', e: 'Hello. / Good afternoon.', u: 'ہیلو، آداب۔' },
      { j: 'おはようございます。', r: 'ohayō gozaimasu', e: 'Good morning.', u: 'صبح بخیر۔', s: 'おはよう' },
      { j: 'こんばんは。', r: 'konbanwa', e: 'Good evening.', u: 'شام بخیر۔' },
      { j: 'ありがとうございます。', r: 'arigatō gozaimasu', e: 'Thank you very much.', u: 'بہت شکریہ۔', s: 'ありがとう' },
      { j: 'どうも。', r: 'dōmo', e: 'Thanks. (casual)', u: 'شکریہ۔' },
      { j: 'どういたしまして。', r: 'dō itashimashite', e: 'You\'re welcome.', u: 'کوئی بات نہیں۔' },
    ],
    tasks: [['Say hello', 'こんにちは'], ['Thank someone politely', 'ありがとうございます']],
    dialogue: [
      ['A', 'こんにちは！', 'Hello!'],
      ['B', 'こんにちは。', 'Hello.', 'Say hello back'],
      ['A', 'これ、どうぞ。', 'Here, this is for you.'],
      ['B', 'ありがとうございます。', 'Thank you very much.', 'Thank them politely'],
      ['A', 'どういたしまして。', 'You\'re welcome.'],
    ], partner: 'Neighbour' },
  { id: 'introduce', title: 'Introduce yourself', jp: '自己紹介', photo: 'Kissaten',
    intro: 'Your name, where you are from, and the polite words around them.',
    phrases: [
      { j: 'はじめまして。', r: 'hajimemashite', e: 'Nice to meet you. (first meeting)', u: 'آپ سے مل کر خوشی ہوئی۔' },
      { j: 'わたしはリンです。', r: 'watashi wa Rin desu', e: 'I\'m Rin.', u: 'میں رِن ہوں۔', s: 'わたしは' },
      { j: 'パキスタンからきました。', r: 'Pakisutan kara kimashita', e: 'I\'m from Pakistan.', u: 'میں پاکستان سے آیا ہوں۔', s: 'パキスタン' },
      { j: 'がくせいです。', r: 'gakusei desu', e: 'I\'m a student.', u: 'میں طالب علم ہوں۔' },
      { j: 'よろしくおねがいします。', r: 'yoroshiku onegai shimasu', e: 'Nice to meet you. (lit. please treat me well)', u: 'آپ سے مل کر خوشی ہوئی۔', s: 'よろしく' },
      { j: 'こちらこそ。', r: 'kochira koso', e: 'Likewise. / The pleasure is mine.', u: 'میری بھی خوشی ہے۔' },
    ],
    tasks: [['Say it\'s your first meeting', 'はじめまして'], ['Say where you are from', '〜からきました'], ['Ask them to treat you well', 'よろしくおねがいします']],
    dialogue: [
      ['A', 'はじめまして。たなかです。', 'Nice to meet you. I\'m Tanaka.'],
      ['B', 'はじめまして。リンです。', 'Nice to meet you. I\'m Rin.', 'Say "nice to meet you" and your name'],
      ['A', 'どちらからきましたか。', 'Where are you from?'],
      ['B', 'パキスタンからきました。', 'I\'m from Pakistan.', 'Say you are from Pakistan'],
      ['A', 'そうですか。よろしくおねがいします。', 'I see. Nice to meet you.'],
      ['B', 'こちらこそ、よろしくおねがいします。', 'Likewise, nice to meet you.', 'Say "likewise" and ask them to treat you well'],
    ], partner: 'New classmate', mine: { pattern: 'からきました', en: 'Use 〜からきました to say where you are really from.' } },
  { id: 'sorry', title: 'Say sorry and excuse me', jp: 'すみません', photo: 'Shibuya Crossing',
    intro: 'Bump into someone, squeeze past, or ask for a moment.',
    phrases: [
      { j: 'すみません。', r: 'sumimasen', e: 'Excuse me. / Sorry.', u: 'معاف کیجیے۔' },
      { j: 'ごめんなさい。', r: 'gomen nasai', e: 'I\'m sorry.', u: 'معذرت۔' },
      { j: 'だいじょうぶです。', r: 'daijōbu desu', e: 'It\'s okay. / I\'m fine.', u: 'کوئی بات نہیں، ٹھیک ہے۔' },
      { j: 'しつれいします。', r: 'shitsurei shimasu', e: 'Excuse me. (entering or leaving a room)', u: 'اجازت ہو تو۔' },
      { j: 'ちょっとまってください。', r: 'chotto matte kudasai', e: 'Please wait a moment.', u: 'ذرا رکیے۔', s: 'ちょっと' },
      { j: 'いいえ、だいじょうぶですよ。', r: 'iie, daijōbu desu yo', e: 'No, it\'s really fine.', u: 'نہیں، بالکل ٹھیک ہے۔', s: 'いいえ、' },
    ],
    tasks: [['Tell someone it\'s okay', 'だいじょうぶです'], ['Reassure them again', 'いいえ、〜よ']],
    dialogue: [
      ['A', 'あっ、ごめんなさい！', 'Oh, I\'m sorry!'],
      ['B', 'だいじょうぶです。', 'It\'s okay.', 'Tell them it\'s okay'],
      ['A', 'ほんとうにすみません。', 'I\'m really sorry.'],
      ['B', 'いいえ、だいじょうぶですよ。', 'No, it\'s really fine.', 'Say "no, it\'s really fine"'],
    ], partner: 'Stranger on the street' },
  { id: 'names', title: 'Ask names and say what to call you', jp: 'なまえ', photo: 'Tokyo Station',
    intro: 'Meet someone you have only spoken to by message.',
    phrases: [
      { j: 'たなかさんですか。', r: 'Tanaka-san desu ka', e: 'Are you Mr./Ms. Tanaka?', u: 'کیا آپ تاناکا صاحب ہیں؟', s: 'たなか' },
      { j: 'はい、そうです。', r: 'hai, sō desu', e: 'Yes, that\'s right.', u: 'جی ہاں، ایسا ہی ہے۔' },
      { j: 'いいえ、ちがいます。', r: 'iie, chigaimasu', e: 'No, that\'s not right.', u: 'نہیں، ایسا نہیں ہے۔' },
      { j: 'おなまえはなんですか。', r: 'o-namae wa nan desu ka', e: 'What is your name?', u: 'آپ کا نام کیا ہے؟' },
      { j: 'リンとよんでください。', r: 'Rin to yonde kudasai', e: 'Please call me Rin.', u: 'مجھے رِن کہیے۔', s: 'リンと' },
      { j: 'これはなんですか。', r: 'kore wa nan desu ka', e: 'What is this?', u: 'یہ کیا ہے؟' },
    ],
    tasks: [['Check you found the right person', '〜さんですか'], ['Tell them what to call you', '〜とよんでください'], ['Ask what something is', '〜はなんですか']],
    dialogue: [
      ['B', 'たなかさんですか。', 'Are you Tanaka?', 'Ask, "Are you Tanaka?"'],
      ['A', 'はい、そうです。リンさんですね。', 'Yes, that\'s right. You must be Rin.'],
      ['B', 'はい。リンとよんでください。', 'Yes. Please call me Rin.', 'Say yes, and tell them to call you Rin'],
      ['A', 'これ、おみやげです。', 'This is a little gift for you.'],
      ['B', 'これはなんですか。', 'What is this?', 'Ask what it is'],
      ['A', 'おせんべいです。どうぞ。', 'Rice crackers. Here you go.'],
    ], partner: 'Language partner', mine: { pattern: 'とよんでください', en: 'Use 〜とよんでください with the name you like to be called.' } },
  { id: 'understand', title: 'When you don\'t understand', jp: 'わかりません', photo: 'Dōtonbori',
    intro: 'Ask people to slow down, repeat, or explain a word.',
    phrases: [
      { j: 'わかりました。', r: 'wakarimashita', e: 'I understand. / Got it.', u: 'میں سمجھ گیا۔' },
      { j: 'わかりません。', r: 'wakarimasen', e: 'I don\'t understand.', u: 'میں نہیں سمجھا۔' },
      { j: 'もういちどおねがいします。', r: 'mō ichido onegai shimasu', e: 'One more time, please.', u: 'ایک بار پھر، براہ کرم۔', s: 'もういちど' },
      { j: 'ゆっくりおねがいします。', r: 'yukkuri onegai shimasu', e: 'Slowly, please.', u: 'آہستہ، براہ کرم۔', s: 'ゆっくり' },
      { j: 'これはにほんごでなんですか。', r: 'kore wa nihongo de nan desu ka', e: 'What is this in Japanese?', u: 'اسے جاپانی میں کیا کہتے ہیں؟', s: 'これは' },
      { j: 'えいごでいいですか。', r: 'eigo de ii desu ka', e: 'Is English okay?', u: 'کیا انگریزی چلے گی؟' },
    ],
    tip: { text: 'To say what you do not understand, use 〜がわかりません.', ex: 'このかんじがわかりません。', en: 'I don\'t understand this kanji.' },
    tasks: [['Ask them to say it again', 'もういちど'], ['Say that you understood', 'わかりました']],
    dialogue: [
      ['A', 'このかみになまえをかいてください。', 'Please write your name on this sheet.'],
      ['B', 'すみません、もういちどおねがいします。', 'Sorry, one more time, please.', 'Ask them to say it again'],
      ['A', 'なまえを、かいてください。', 'Please write your name.'],
      ['B', 'わかりました。', 'Got it.', 'Say you understand'],
    ], partner: 'Receptionist', mine: { pattern: 'がわかりません', en: 'Use 〜がわかりません to say what you don\'t understand.' } },
  { id: 'home', title: 'Leaving and coming home', jp: 'いってきます', photo: 'Genkan',
    intro: 'The little set phrases every Japanese household says at the door.',
    phrases: [
      { j: 'いってきます。', r: 'ittekimasu', e: 'I\'m off! (see you later)', u: 'میں جا رہا ہوں۔' },
      { j: 'いってらっしゃい。', r: 'itterasshai', e: 'Have a good day! / Take care.', u: 'خیر سے جاؤ۔' },
      { j: 'ただいま。', r: 'tadaima', e: 'I\'m home!', u: 'میں گھر آ گیا۔' },
      { j: 'おかえりなさい。', r: 'okaeri nasai', e: 'Welcome home.', u: 'گھر میں خوش آمدید۔', s: 'おかえり' },
      { j: 'おでかけですか。', r: 'o-dekake desu ka', e: 'Are you going out?', u: 'کیا آپ باہر جا رہے ہیں؟' },
      { j: 'そろそろいってきます。', r: 'sorosoro ittekimasu', e: 'I\'ll head out now.', u: 'اب میں نکلتا ہوں۔', s: 'そろそろ' },
    ],
    tasks: [['Say you\'re heading out', 'いってきます'], ['Say you\'re home', 'ただいま']],
    dialogue: [
      ['A', 'おはよう。おでかけですか。', 'Morning. Are you going out?'],
      ['B', 'はい、そろそろいってきます。', 'Yes, I\'ll head out now.', 'Say yes, you\'ll head out now'],
      ['A', 'いってらっしゃい！', 'Have a good day!'],
      ['B', 'ただいま。', 'I\'m home!', '(evening) Say you\'re home'],
      ['A', 'おかえりなさい。', 'Welcome home.'],
    ], partner: 'Host family' },
  { id: 'table', title: 'At the table', jp: 'いただきます', photo: 'Bento',
    intro: 'Before, during and after a meal with friends.',
    phrases: [
      { j: 'いただきます。', r: 'itadakimasu', e: '(said before eating) Let\'s eat — thank you for the food.', u: 'کھانا شروع کرنے سے پہلے کہا جاتا ہے۔' },
      { j: 'おいしいです！', r: 'oishii desu', e: 'It\'s delicious!', u: 'بہت مزیدار ہے!' },
      { j: 'おなかがすきました。', r: 'onaka ga sukimashita', e: 'I\'m hungry.', u: 'مجھے بھوک لگی ہے۔', s: 'おなかが' },
      { j: 'もういっぱいです。', r: 'mō ippai desu', e: 'I\'m full.', u: 'میرا پیٹ بھر گیا۔' },
      { j: 'ごちそうさまでした。', r: 'gochisōsama deshita', e: 'Thank you for the meal. (after eating)', u: 'کھانے کا شکریہ۔', s: 'ごちそうさま' },
      { j: 'これ、ください。', r: 'kore, kudasai', e: 'This one, please.', u: 'یہ والا دیجیے۔' },
    ],
    tasks: [['Say the phrase before eating', 'いただきます'], ['Say it\'s delicious', 'おいしい'], ['Thank them after the meal', 'ごちそうさまでした']],
    dialogue: [
      ['A', 'どうぞ、たべてください。', 'Go ahead, please eat.'],
      ['B', 'いただきます。', 'Let\'s eat — thank you.', 'Say the phrase before eating'],
      ['A', 'どうですか。', 'How is it?'],
      ['B', 'おいしいです！', 'It\'s delicious!', 'Say it\'s delicious'],
      ['A', 'もっとどうですか。', 'Would you like some more?'],
      ['B', 'もういっぱいです。ごちそうさまでした。', 'I\'m full. Thank you for the meal.', 'Say you\'re full and thank them for the meal'],
    ], partner: 'Friend\'s mother' },
];

// Picture vocabulary: [Japanese, kana, romaji, English, Urdu, photo]
const PICS = [
  { id: 'food', title: 'Food you\'ll want to order', jp: '食べ物', photo: 'Ramen', words: [
    ['ラーメン', 'らーめん', 'rāmen', 'ramen', 'رامن نوڈلز', 'Ramen'],
    ['すし', 'すし', 'sushi', 'sushi', 'سوشی', 'Sushi'],
    ['おにぎり', 'おにぎり', 'onigiri', 'rice ball', 'چاول کا گولا', 'Onigiri'],
    ['弁当', 'べんとう', 'bentō', 'boxed lunch', 'لنچ باکس', 'Bento'],
    ['天ぷら', 'てんぷら', 'tenpura', 'tempura', 'ٹیمپورا (تلی ہوئی چیزیں)', 'Tempura'],
    ['うどん', 'うどん', 'udon', 'thick noodles', 'موٹے نوڈلز', 'Udon'],
    ['団子', 'だんご', 'dango', 'rice dumplings', 'چاول کے میٹھے گولے', 'Dango'],
    ['たこ焼き', 'たこやき', 'takoyaki', 'octopus balls', 'تاکویاکی', 'Takoyaki'],
    ['味噌汁', 'みそしる', 'misoshiru', 'miso soup', 'مِسو سوپ', 'Miso soup'],
    ['抹茶', 'まっちゃ', 'matcha', 'powdered green tea', 'ماچا سبز چائے', 'Matcha'] ] },
  { id: 'town', title: 'Around town', jp: '町', photo: 'Shōtengai', words: [
    ['駅', 'えき', 'eki', 'station', 'اسٹیشن', 'Tokyo Station'],
    ['神社', 'じんじゃ', 'jinja', 'shrine', 'شنتو عبادت گاہ', 'Fushimi Inari-taisha'],
    ['お寺', 'おてら', 'otera', 'temple', 'مندر', 'Sensō-ji'],
    ['公園', 'こうえん', 'kōen', 'park', 'پارک', 'Ueno Park'],
    ['コンビニ', 'こんびに', 'konbini', 'convenience store', 'جنرل اسٹور', '7-Eleven'],
    ['デパート', 'でぱーと', 'depāto', 'department store', 'ڈیپارٹمنٹ اسٹور', 'Mitsukoshi'],
    ['居酒屋', 'いざかや', 'izakaya', 'Japanese pub', 'جاپانی ریستوران و بار', 'Izakaya'],
    ['旅館', 'りょかん', 'ryokan', 'Japanese inn', 'روایتی جاپانی سرائے', 'Ryokan (inn)'],
    ['交番', 'こうばん', 'kōban', 'police box', 'پولیس چوکی', 'Kōban'],
    ['交差点', 'こうさてん', 'kōsaten', 'crossing / intersection', 'چوراہا', 'Shibuya Crossing'] ] },
  { id: 'transport', title: 'Getting around', jp: '乗り物', photo: 'Yamanote Line', words: [
    ['電車', 'でんしゃ', 'densha', 'train', 'ٹرین', 'Yamanote Line'],
    ['新幹線', 'しんかんせん', 'shinkansen', 'bullet train', 'بلٹ ٹرین', 'N700 Series Shinkansen'],
    ['バス', 'ばす', 'basu', 'bus', 'بس', 'Toei Bus'],
    ['タクシー', 'たくしー', 'takushī', 'taxi', 'ٹیکسی', 'Toyota JPN Taxi'],
    ['自転車', 'じてんしゃ', 'jitensha', 'bicycle', 'سائیکل', 'Mamachari'],
    ['空港', 'くうこう', 'kūkō', 'airport', 'ہوائی اڈہ', 'Haneda Airport'],
    ['道', 'みち', 'michi', 'road / street', 'راستہ', 'Omotesandō'],
    ['橋', 'はし', 'hashi', 'bridge', 'پل', 'Rainbow Bridge (Tokyo)'] ] },
  { id: 'house', title: 'In a Japanese home', jp: '家', photo: 'Tatami', words: [
    ['こたつ', 'こたつ', 'kotatsu', 'heated table', 'گرم میز', 'Kotatsu'],
    ['畳', 'たたみ', 'tatami', 'straw mat floor', 'چٹائی کا فرش', 'Tatami'],
    ['布団', 'ふとん', 'futon', 'futon bedding', 'بستر', 'Futon'],
    ['箸', 'はし', 'hashi', 'chopsticks', 'کھانے کی تیلیاں', 'Chopsticks'],
    ['玄関', 'げんかん', 'genkan', 'entrance hall', 'داخلی دروازہ', 'Genkan'],
    ['障子', 'しょうじ', 'shōji', 'paper sliding door', 'کاغذی سرکنے والا دروازہ', 'Shōji'],
    ['風呂', 'ふろ', 'furo', 'bath', 'غسل', 'Sentō'],
    ['のれん', 'のれん', 'noren', 'shop curtain', 'دکان کا پردہ', 'Noren'] ] },
  { id: 'nature', title: 'Nature and animals', jp: '自然', photo: 'Mount Fuji', words: [
    ['桜', 'さくら', 'sakura', 'cherry blossom', 'چیری کے پھول', 'Cherry blossom'],
    ['富士山', 'ふじさん', 'Fujisan', 'Mount Fuji', 'کوہِ فوجی', 'Mount Fuji'],
    ['紅葉', 'もみじ', 'momiji', 'autumn maple leaves', 'خزاں کے سرخ پتے', 'Acer palmatum'],
    ['竹', 'たけ', 'take', 'bamboo', 'بانس', 'Bamboo'],
    ['鯉', 'こい', 'koi', 'koi carp', 'کوئی مچھلی', 'Koi'],
    ['鹿', 'しか', 'shika', 'deer', 'ہرن', 'Sika deer'],
    ['猿', 'さる', 'saru', 'monkey', 'بندر', 'Japanese macaque'],
    ['犬', 'いぬ', 'inu', 'dog', 'کتا', 'Shiba Inu'],
    ['猫', 'ねこ', 'neko', 'cat', 'بلی', 'Japanese Bobtail'],
    ['鶴', 'つる', 'tsuru', 'crane (bird)', 'سارس', 'Japanese crane'] ] },
  { id: 'culture', title: 'Festivals and culture', jp: '文化', photo: 'Gion Matsuri', words: [
    ['着物', 'きもの', 'kimono', 'kimono', 'کیمونو (روایتی لباس)', 'Kimono'],
    ['浴衣', 'ゆかた', 'yukata', 'summer kimono', 'گرمیوں کا کیمونو', 'Yukata'],
    ['祭り', 'まつり', 'matsuri', 'festival', 'میلہ', 'Gion Matsuri'],
    ['温泉', 'おんせん', 'onsen', 'hot spring', 'گرم چشمہ', 'Onsen'],
    ['城', 'しろ', 'shiro', 'castle', 'قلعہ', 'Himeji Castle'],
    ['鳥居', 'とりい', 'torii', 'shrine gate', 'عبادت گاہ کا دروازہ', 'Torii'],
    ['花火', 'はなび', 'hanabi', 'fireworks', 'آتش بازی', 'Sumidagawa Fireworks Festival'],
    ['提灯', 'ちょうちん', 'chōchin', 'paper lantern', 'کاغذی لالٹین', 'Chōchin'],
    ['だるま', 'だるま', 'daruma', 'daruma doll', 'دَروما گڑیا', 'Daruma doll'],
    ['折り紙', 'おりがみ', 'origami', 'paper folding', 'کاغذ موڑنے کا فن', 'Origami'] ] },
];

// scene photos (shown on the situation tiles and lesson headers)
export const SCENE_PHOTO = { greetings: 'Asakusa', intro: 'Kissaten', cafe: 'Kissaten', restaurant: 'Izakaya', konbini: '7-Eleven', shopping: 'Mitsukoshi',
  directions: 'Shibuya Crossing', train: 'Yamanote Line', hotel: 'Ryokan (inn)', doctor: 'Japanese Red Cross Medical Center', plans: 'Hachikō', work: 'Salaryman',
  phone: 'Shinjuku', smalltalk: 'Ueno Park' };
export const SCENE_TAGS = { greetings: 'daily', intro: 'daily', cafe: 'food', restaurant: 'food', konbini: 'shopping', shopping: 'shopping', directions: 'travel',
  train: 'travel', hotel: 'travel', doctor: 'daily', plans: 'daily', work: 'work', phone: 'work', smalltalk: 'daily' };

const sceneLesson = s => ({ id: s.id, kind: 'scene', title: s.title, jp: s.jp, photo: SCENE_PHOTO[s.id], intro: s.intro, level: s.level, emoji: s.emoji,
  phrases: s.phrases.map(([j, e, u]) => ({ j, e, u })),
  dialogue: s.dialogue.map(([w, j, e]) => [w, j, e, w === 'B' ? e : '']),
  tasks: [], partner: s.partner, role: s.role });
const picLesson = p => ({ id: 'pic-' + p.id, kind: 'pics', title: p.title, jp: p.jp, photo: p.photo, intro: `${p.words.length} words with photos from Japan.`,
  phrases: p.words.map(([j, k, r, e, u, ph]) => ({ j, k, r, e, u, p: ph })) });

export const SECTIONS = [
  { id: 's1', title: 'Start talking', sub: 'Your first conversations', lessons: TALK.map(l => ({ ...l, kind: 'talk' })) },
  { id: 's2', title: 'Words around you', sub: 'Picture vocabulary from Japan', lessons: PICS.map(picLesson) },
  { id: 's3', title: 'Out and about', sub: 'Real-life situations', lessons: SCENES.map(sceneLesson) },
];
export const ALL_LESSONS = SECTIONS.flatMap(s => s.lessons.map(l => ({ ...l, section: s.id })));
export const lessonById = id => ALL_LESSONS.find(l => l.id === id);
export const PICTURE_WORDS = PICS.flatMap(p => p.words.map(([j, k, r, e, u, ph]) => ({ j, k, r, e, u, p: ph, set: p.id })));
