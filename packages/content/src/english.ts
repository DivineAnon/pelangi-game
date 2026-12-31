import type { EnglishContent, EnglishTopic, EnglishWord, OlderAge, Text } from '@pelangi/game-core';

/**
 * English for children who speak Indonesian. An English teacher should read this before a wide release.
 * Ids are stored with a child's progress so missed items come back: keep them when a text changes.
 */
const t = (id: string, en: string): Text => ({ id, en });
const word = (en: string, id: string, face: string, ...misspelled: string[]): EnglishWord => ({ id: en.replace(' ', '-'), en, name: id, face, misspelled });
const topic = (id: string, rule: Text, example: string, questions: [string, string, ...string[]][], ask?: Text): EnglishTopic =>
  ({ id, rule, example, ask, questions: questions.map(([show, right, ...wrong]) => ({ show, right, wrong })) });

/** Every group runs from easy to hard. */
const words: EnglishContent['words'] = {
  animals: [
    word('cat', 'kucing', 'animal:cat'), word('dog', 'anjing', 'animal:dog'), word('cow', 'sapi', 'animal:cow'), word('duck', 'bebek', 'animal:duck'), word('fish', 'ikan', 'fish'),
    word('frog', 'katak', 'animal:frog'), word('lion', 'singa', 'animal:lion', 'lyon', 'liun', 'lian'),
    word('chicken', 'ayam', 'animal:chicken', 'chiken', 'chickan', 'cicken'), word('monkey', 'monyet', 'animal:monkey', 'munkey', 'monky', 'mongkey'),
    word('turtle', 'penyu', 'animal:turtle', 'turtel', 'tartle', 'turtal'), word('elephant', 'gajah', 'animal:elephant', 'elefant', 'eliphant', 'elephent'),
    word('penguin', 'penguin', 'animal:penguin', 'pinguin', 'penguen', 'pengwin'), word('butterfly', 'kupu-kupu', 'butterfly', 'buterfly', 'butterflay', 'batterfly'),
    word('dolphin', 'lumba-lumba', 'animal:dolphin', 'dolfin', 'dolphen', 'dollphin'), word('octopus', 'gurita', 'animal:octopus', 'octapus', 'oktopus', 'octopas'),
  ],
  // Light and dark shades take turns, for children who cannot tell some colors apart.
  colors: [
    word('red', 'merah', 'shape:circle:#C62828'), word('yellow', 'kuning', 'shape:circle:#FFD93D', 'yelow', 'yellaw', 'yello'), word('blue', 'biru', 'shape:circle:#1D4ED8'),
    word('green', 'hijau', 'shape:circle:#7BD34A', 'gren', 'grean', 'grien'), word('black', 'hitam', 'shape:circle:#222222', 'blak', 'blek', 'blach'),
    word('pink', 'merah muda', 'shape:circle:#FF9CCB'), word('brown', 'cokelat', 'shape:circle:#7A4A21', 'braun', 'browm', 'broun'), word('orange', 'oranye', 'shape:circle:#FF9A2E', 'oranje', 'orenge', 'oreng'),
  ],
  numbers: ([['one', 'satu'], ['two', 'dua'], ['three', 'tiga'], ['four', 'empat'], ['five', 'lima'], ['six', 'enam'], ['seven', 'tujuh'], ['eight', 'delapan'], ['nine', 'sembilan'], ['ten', 'sepuluh']] as const)
    .map(([en, id], i) => word(en, id, `${i + 1}*star`)),
  things: [
    word('ball', 'bola', 'ball'), word('sun', 'matahari', 'sun'), word('car', 'mobil', 'car'), word('hat', 'topi', 'hat'), word('book', 'buku', 'book'), word('star', 'bintang', 'star'),
    word('apple', 'apel', 'apple', 'aple', 'appel', 'eppel'), word('egg', 'telur', 'egg'), word('tree', 'pohon', 'tree', 'trea', 'tre', 'trie'), word('cake', 'kue', 'cake', 'cak', 'kake', 'ceke'),
    word('moon', 'bulan', 'moon', 'mun', 'mune', 'moom'), word('key', 'kunci', 'key'), word('house', 'rumah', 'house', 'hause', 'hous', 'howse'), word('boat', 'perahu', 'boat', 'bot', 'boet', 'baot'),
    word('banana', 'pisang', 'banana', 'bananna', 'benana', 'banena'), word('flower', 'bunga', 'flower', 'flawer', 'flover', 'flowar'), word('clock', 'jam', 'clock'), word('pencil', 'pensil', 'pencil', 'pensil', 'pencel', 'pancil'),
    word('carrot', 'wortel', 'carrot', 'carot', 'karrot', 'carrat'), word('bottle', 'botol', 'bottle', 'botle', 'bottel', 'botell'), word('balloon', 'balon', 'balloon', 'baloon', 'ballon', 'balloun'),
    word('umbrella', 'payung', 'umbrella', 'umbrela', 'ambrella', 'umbrellah'), word('rocket', 'roket', 'rocket', 'roket', 'rockit', 'rokket'), word('mushroom', 'jamur', 'mushroom', 'mashroom', 'mushrom', 'musroom'),
  ],
};

const reply = t('Pilih jawaban yang tepat!', 'Pick the right reply!');
const reading = t('Baca teksnya, lalu jawab!', 'Read the text, then answer!');
const meaning = t('Apa arti kata di dalam tanda kutip?', 'What does the word in quotes mean?');

/** In questions `___` is the empty place. */
const topics: Record<OlderAge, EnglishTopic[]> = {
  '7-9': [
    topic('be', t('I pakai am. He, she, it pakai is. You, we, they pakai are.', 'I am. He, she, it is. You, we, they are.'), 'I am happy.', [
      ['I ___ a student.', 'am', 'is', 'are', 'be'], ['She ___ my friend.', 'is', 'am', 'are', 'be'], ['They ___ at school.', 'are', 'is', 'am', 'be'],
      ['The cat ___ small.', 'is', 'are', 'am', 'be'], ['We ___ happy.', 'are', 'am', 'is', 'be'],
    ]),
    topic('plural', t('Kalau lebih dari satu, tambahkan s di akhir kata.', 'For more than one, add s to the end.'), 'one book, two books', [
      ['one cat, two ___', 'cats', 'cat', 'cates', 'catz'], ['one star, five ___', 'stars', 'star', 'staries', 'stares'], ['I have three ___.', 'balls', 'ball', 'balles', 'ballies'],
      ['one apple, six ___', 'apples', 'apple', 'applies', 'appleses'], ['Two ___ are red.', 'cars', 'car', 'cares', 'carz'],
    ]),
    topic('a-an', t('Pakai an sebelum bunyi a, e, i, o, u. Selain itu pakai a.', 'Use an before the sounds a, e, i, o, u. Otherwise use a.'), 'a cat, an apple', [
      ['I eat ___ apple.', 'an', 'a', 'two'], ['She has ___ dog.', 'a', 'an', 'two'], ['It is ___ egg.', 'an', 'a', 'many'],
      ['He has ___ umbrella.', 'an', 'a', 'three'], ['This is ___ book.', 'a', 'an', 'many'],
    ]),
    topic('can', t('Can berarti bisa. Kata sesudahnya tidak berubah.', 'Can means able to. The next word does not change.'), 'A bird can fly.', [
      ['A fish can ___.', 'swim', 'fly', 'read', 'sing'], ['A bird ___ fly.', 'can', 'are', 'is', 'am'], ['A frog can ___.', 'jump', 'write', 'read', 'drive'],
      ['I can ___ a book.', 'read', 'reads', 'eat', 'drink'], ['A cat ___ drive a car.', "can't", 'can', "isn't", 'is'],
    ]),
    topic('where-things', t('In artinya di dalam, on di atas, under di bawah.', 'In is inside, on is on top, under is below.'), 'The ball is under the table.', [
      ['I put milk ___ my glass.', 'in', 'on', 'under', 'at'], ['I sleep ___ my bed.', 'in', 'to', 'of', 'for'], ['I sit ___ a chair.', 'on', 'under', 'to', 'of'],
      ['The hat is ___ my head.', 'on', 'under', 'to', 'of'], ['Roots grow ___ the ground.', 'under', 'to', 'of', 'with'],
    ]),
    topic('have-has', t('I, you, we, they pakai have. He, she, it pakai has.', 'I, you, we, they have. He, she, it has.'), 'She has a red ball.', [
      ['I ___ two eyes.', 'have', 'has', 'am', 'is'], ['He ___ a new bag.', 'has', 'have', 'is', 'are'], ['They ___ a big house.', 'have', 'has', 'are', 'is'],
      ['The dog ___ a long tail.', 'has', 'have', 'is', 'are'], ['We ___ a cat.', 'have', 'has', 'are', 'is'],
    ]),
    topic('greetings', t('Sapaan membuka percakapan. How are you artinya apa kabar.', 'Greetings open a talk. How are you asks how someone feels.'), "How are you? I'm fine.", [
      ['How are you?', "I'm fine", "I'm seven", "It's red", 'Good night'], ["What's your name?", "I'm Budi", "I'm fine", 'Yes, please', "It's a cat"],
      ['Thank you!', "You're welcome", 'Good morning', "I'm seven", 'Yes, I am'], ['How old are you?', "I'm eight", "I'm fine", "I'm Ani", 'Thank you'],
      ['Good night!', 'Good night', "I'm eight", 'Yes, please', "It's blue"],
    ], reply),
  ],
  '10-12': [
    topic('present-simple', t('Untuk kebiasaan. He, she, it: kata kerja ditambah s atau es.', 'For habits. With he, she, it the verb takes s or es.'), 'She goes to school every day.', [
      ['He ___ football every Sunday.', 'plays', 'play', 'playing', 'to play'], ['They ___ breakfast at six.', 'eat', 'eats', 'eating', 'to eat'], ['My mother ___ to work by bus.', 'goes', 'go', 'going', 'to go'],
      ['The sun ___ in the east.', 'rises', 'rise', 'rising', 'to rise'], ['I ___ like spicy food.', "don't", "doesn't", "isn't", "aren't"],
    ]),
    topic('present-continuous', t('Untuk yang sedang terjadi: am, is, are, lalu kata kerja ditambah ing.', 'For things happening now: am, is, are and a verb with ing.'), 'I am reading now.', [
      ['Look! It is ___.', 'raining', 'rain', 'rains', 'rained'], ['She is ___ a letter now.', 'writing', 'write', 'writes', 'wrote'], ['We ___ watching a film now.', 'are', 'is', 'am', 'do'],
      ['Be quiet! The baby is ___.', 'sleeping', 'sleep', 'sleeps', 'slept'], ['What ___ you doing now?', 'are', 'is', 'do', 'does'],
    ]),
    topic('past-simple', t('Untuk yang sudah lewat. Banyak kata kerja ditambah ed, sebagian berubah bentuk.', 'For things that are over. Many verbs take ed, some change form.'), 'We visited Grandma yesterday.', [
      ['I ___ my room yesterday.', 'cleaned', 'clean', 'cleans', 'cleaning'], ['She ___ to Bali last year.', 'went', 'go', 'goes', 'gone'], ['They ___ happy last night.', 'were', 'are', 'was', 'is'],
      ['He ___ a fish last week.', 'caught', 'catch', 'catches', 'catched'], ['Did you ___ the film?', 'see', 'saw', 'seen', 'sees'],
    ]),
    topic('there-is', t('There is untuk satu benda, there are untuk banyak benda.', 'There is for one thing, there are for more.'), 'There are two cats.', [
      ['There ___ a book on the desk.', 'is', 'are', 'am', 'have'], ['There ___ five eggs in the box.', 'are', 'is', 'am', 'has'], ['___ there a park near here?', 'Is', 'Are', 'Do', 'Has'],
      ['There ___ many people here.', 'are', 'is', 'has', 'be'], ['There ___ any milk left.', "isn't", "aren't", "don't", "haven't"],
    ]),
    topic('comparing', t('Membandingkan dua: tambah er atau pakai more. Yang paling: est atau most.', 'Comparing two: er or more. The top one: est or most.'), 'An elephant is bigger than a cow.', [
      ['A car is ___ than a bike.', 'faster', 'fast', 'fastest', 'more fast'], ['Budi is the ___ in class.', 'tallest', 'tall', 'taller', 'most tall'], ['Gold is ___ than paper.', 'heavier', 'heavy', 'heaviest', 'most heavy'],
      ['This book is ___ than that one.', 'better', 'good', 'best', 'gooder'], ['It is the ___ beautiful beach in Bali.', 'most', 'more', 'much', 'many'],
    ]),
    topic('question-words', t('Who siapa, where di mana, when kapan, why mengapa, how bagaimana.', 'Who asks for a person, where a place, when a time, why a reason.'), 'Where do you live?', [
      ['___ is your birthday? In May.', 'When', 'Where', 'Who', 'Why'], ['___ is that man? My uncle.', 'Who', 'When', 'Where', 'Why'], ['___ is my bag? On the chair.', 'Where', 'Who', 'When', 'Why'],
      ["___ are you late? I'm sorry, I overslept.", 'Why', 'Who', 'Where', 'What'], ['___ do you go to school? By bus.', 'How', 'Who', 'What', 'Why'],
    ]),
    topic('time-words', t('At untuk jam, on untuk hari, in untuk bulan dan tahun.', 'At for clock times, on for days, in for months and years.'), 'The class starts at seven.', [
      ['I wake up ___ five o\'clock.', 'at', 'on', 'in', 'to'], ['We play football ___ Monday.', 'on', 'at', 'in', 'to'], ['My birthday is ___ July.', 'in', 'on', 'at', 'to'],
      ['School starts ___ 7.30.', 'at', 'on', 'in', 'of'], ['She was born ___ 2015.', 'in', 'on', 'at', 'to'],
    ]),
    topic('asking-for-help', t('Kalimat sopan memakai please, could you, dan thank you.', 'Polite sentences use please, could you and thank you.'), 'Could you help me, please?', [
      ['Could you help me, please?', 'Of course', "You're welcome", "I'm ten", 'Good night'], ['How much is this bag?', "It's ten dollars", "It's ten o'clock", "It's Monday", "It's very big"],
      ["I'm sorry I'm late.", "That's all right", "You're welcome", 'Yes, please', "I'm fine"], ['Would you like some tea?', 'Yes, please', 'Yes, I can', "I'm twelve", 'Good morning'],
      ['Excuse me, where is the library?', 'Turn left there', 'At nine', 'With my sister', 'Yes, I do'],
    ], reply),
  ],
  '13-15': [
    topic('past-continuous', t('Untuk yang sedang terjadi di masa lalu: was atau were, lalu ing.', 'For something in progress in the past: was or were with ing.'), 'I was sleeping when you called.', [
      ['I was ___ when the phone rang.', 'cooking', 'cook', 'cooked', 'cooks'], ['They ___ playing when it rained.', 'were', 'was', 'are', 'did'], ['She ___ reading at 8 last night.', 'was', 'were', 'is', 'has'],
      ['While we ___, the lights went out.', 'were eating', 'are eating', 'eats', 'have eaten'], ['What ___ you doing at noon yesterday?', 'were', 'was', 'did', 'are'],
    ]),
    topic('present-perfect', t('Have atau has dan bentuk ketiga: pengalaman, atau hal yang masih terasa sekarang.', 'Have or has with the third form: experience, or a result that matters now.'), 'I have finished my homework.', [
      ['She has ___ to Japan twice.', 'been', 'be', 'was', 'being'], ['I have ___ my keys. Help me!', 'lost', 'lose', 'losing', 'loses'], ['We have lived here ___ 2015.', 'since', 'for', 'in', 'at'],
      ['He ___ already eaten.', 'has', 'have', 'is', 'did'], ['I have known her ___ ten years.', 'for', 'since', 'from', 'at'],
    ]),
    topic('conditional', t('If untuk syarat yang mungkin: if dan bentuk sekarang, lalu will.', 'A likely condition: if with the present, then will.'), 'If it rains, we will stay home.', [
      ['If you study, you ___ pass.', 'will', 'did', 'have', 'were'], ['If it ___, we will stay home.', 'rains', 'will rain', 'rained', 'raining'], ['She will come if she ___ time.', 'has', 'will have', 'having', 'have'],
      ["If we don't hurry, we ___ late.", 'will be', 'were', 'was', 'been'], ['What will you do if you ___?', 'win', 'will win', 'winning', 'wins'],
    ]),
    topic('passive', t('Pasif menekankan yang dikenai: be dan bentuk ketiga.', 'The passive points at what is acted on: be with the third form.'), 'The cake was made by Ani.', [
      ['The window was ___ by the ball.', 'broken', 'break', 'broke', 'breaking'], ['English is ___ in many countries.', 'spoken', 'speak', 'spoke', 'speaking'], ['The letters ___ sent yesterday.', 'were', 'was', 'are', 'did'],
      ['Rice is ___ in Indonesia.', 'grown', 'grow', 'grew', 'growing'], ['This song ___ written in 1990.', 'was', 'were', 'has', 'did'],
    ]),
    topic('advice-and-rules', t('Should untuk saran, must untuk kewajiban, might untuk kemungkinan.', 'Should for advice, must for duty, might for possibility.'), 'You should drink more water.', [
      ['You look tired. You ___ rest.', 'should', "shouldn't", "can't", 'would'], ['You ___ wear a helmet. It is the law.', 'must', 'might', "mustn't", 'would'], ["I'm not sure. It ___ rain later.", 'might', 'must', "can't", 'should'],
      ['You ___ touch that. It is dangerous!', "mustn't", 'must', 'should', 'might'], ['You ___ eat so much sugar.', "shouldn't", 'should', 'must', 'might'],
    ]),
    topic('linking', t('Because memberi alasan, although pertentangan, so akibat, unless artinya kecuali.', 'Because gives a reason, although a contrast, so a result, unless means except if.'), 'I stayed home because I was ill.', [
      ['He was ill, ___ he stayed home.', 'so', 'because', 'although', 'unless'], ['___ it was raining, we played outside.', 'Although', 'Because', 'So', 'Unless'], ['I like her ___ she is kind.', 'because', 'so', 'unless', 'although'],
      ["We'll be late ___ we leave now.", 'unless', 'because', 'so', 'although'], ['She studied hard, ___ she passed.', 'so', 'because', 'unless', 'although'],
    ]),
    topic('verb-pairs', t('Sesudah enjoy dan finish pakai ing. Sesudah want dan decide pakai to.', 'After enjoy and finish use ing. After want and decide use to.'), 'I enjoy reading. I want to read.', [
      ['I enjoy ___ music.', 'playing', 'play', 'to play', 'played'], ['She wants ___ a doctor.', 'to be', 'being', 'be', 'been'], ['Have you finished ___?', 'eating', 'eat', 'to eat', 'ate'],
      ['We decided ___ early.', 'to leave', 'leaving', 'leave', 'left'], ['He is good at ___.', 'drawing', 'draw', 'to draw', 'draws'],
    ]),
    topic('context', t('Tebak arti kata dari kata-kata di sekitarnya.', 'Guess the meaning from the words around it.'), 'It was so chilly that I wore a jacket.', [
      ['It was so "chilly" that she put on a thick coat.', 'cold', 'hot', 'noisy', 'dark'], ['The box was so "heavy" that nobody could lift it.', 'not light', 'empty', 'cheap', 'small'], ['He was "furious" and shouted at everyone.', 'very angry', 'very happy', 'sleepy', 'hungry'],
      ['The room was "tiny". Only one person could fit inside.', 'very small', 'very large', 'very old', 'very clean'], ['The path was "slippery", so many people fell down.', 'easy to slide on', 'full of people', 'very short', 'well lit'],
    ], meaning),
    topic('reading', t('Baca pertanyaannya dulu, lalu cari jawabannya di teks.', 'Read the question first, then look for the answer in the text.'), 'Read the question first.', [
      ['Dina gets up at five and helps her father at the market. She goes to school at seven.\n\nWhat does Dina do before school?', 'Helps her father', 'Plays football', 'Reads a book', 'Sleeps late'],
      ['The library is closed on Friday. On other days it opens at nine and closes at four.\n\nWhen can you visit?', 'Monday at ten', 'Friday at ten', 'Sunday at six', 'Monday at eight'],
      ['Raka saved money for a year to buy a bike. Then he gave the money to his neighbor, whose house had flooded.\n\nWhat kind of person is Raka?', 'Generous', 'Lazy', 'Selfish', 'Rude'],
      ['Bats sleep in the day and hunt at night. They use sound, not light, to find insects.\n\nHow do bats find food?', 'By sound', 'By color', 'By light', 'By taste'],
      ['We planned a picnic, but dark clouds came. Mother looked at the sky and took the food back inside.\n\nWhy did she go inside?', 'Rain was coming', 'It was too hot', 'She was full', 'The food was bad'],
    ], reading),
    topic('opinions', t('Untuk berpendapat: I think, I agree, I disagree, in my opinion.', 'To give an opinion: I think, I agree, I disagree, in my opinion.'), 'In my opinion, reading is fun.', [
      ['I think homework is useful.', 'I agree with you', 'Yes, I am', 'At seven', 'By bus'], ['What do you think of this film?', "It's exciting", "It's nine o'clock", "I'm fifteen", 'Yes, I do'], ['Shall we go to the beach?', 'Good idea', "You're welcome", 'Last week', 'With a pen'],
      ['Do you mind if I sit here?', 'Not at all', 'Good night', 'Never mind you', "I'm sitting"], ['I failed my test.', "I'm sorry to hear that", 'Congratulations', 'Yes, please', "You're welcome"],
    ], reply),
  ],
};

export const englishContent: EnglishContent = { words, topics };
