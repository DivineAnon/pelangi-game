import type { Analogy, Lang, OlderAge, QuizContent, Text, WordQuestion } from '@pelangi/game-core';
import type { Habitat } from './looks.ts';

/** Written content for ages 7 to 15. Lists run from easy to hard. A teacher should read these before a wide release. */
const t = (id: string, en: string): Text => ({ id, en });
const like = (a: Text, b: Text, c: Text, answer: Text, ...wrong: Text[]): Analogy => ({ a, b, c, answer, wrong });
const same = (show: string, right: string, ...wrong: string[]): WordQuestion => ({ kind: 'same', show, right, wrong });
const opposite = (show: string, right: string, ...wrong: string[]): WordQuestion => ({ kind: 'opposite', show, right, wrong });
const gap = (show: string, right: string, ...wrong: string[]): WordQuestion => ({ kind: 'gap', show, right, wrong });
const spelling = (right: string, ...wrong: string[]): WordQuestion => ({ kind: 'spelling', show: '', right, wrong });

const analogies: Record<OlderAge, Analogy[]> = {
  '7-9': [
    like(t('siang', 'day'), t('matahari', 'sun'), t('malam', 'night'), t('bulan', 'moon'), t('awan', 'cloud'), t('hujan', 'rain'), t('pagi', 'morning')),
    like(t('burung', 'bird'), t('terbang', 'fly'), t('ikan', 'fish'), t('berenang', 'swim'), t('berlari', 'run'), t('memanjat', 'climb'), t('melompat', 'jump')),
    like(t('panas', 'hot'), t('dingin', 'cold'), t('besar', 'big'), t('kecil', 'small'), t('tinggi', 'tall'), t('berat', 'heavy'), t('hangat', 'warm')),
    like(t('mata', 'eye'), t('melihat', 'see'), t('telinga', 'ear'), t('mendengar', 'hear'), t('mencium', 'smell'), t('berbicara', 'speak'), t('makan', 'eat')),
    like(t('guru', 'teacher'), t('sekolah', 'school'), t('dokter', 'doctor'), t('rumah sakit', 'hospital'), t('pasar', 'market'), t('kantor pos', 'post office'), t('taman', 'park')),
    like(t('sapi', 'cow'), t('susu', 'milk'), t('lebah', 'bee'), t('madu', 'honey'), t('telur', 'egg'), t('wol', 'wool'), t('bunga', 'flower')),
    like(t('sepatu', 'shoe'), t('kaki', 'foot'), t('topi', 'hat'), t('kepala', 'head'), t('tangan', 'hand'), t('leher', 'neck'), t('lutut', 'knee')),
    like(t('minggu', 'week'), t('hari', 'day'), t('tahun', 'year'), t('bulan', 'month'), t('jam', 'hour'), t('menit', 'minute'), t('abad', 'century')),
    like(t('kucing', 'cat'), t('anak kucing', 'kitten'), t('katak', 'frog'), t('berudu', 'tadpole'), t('ulat', 'caterpillar'), t('telur', 'egg'), t('ikan', 'fish')),
    like(t('gunting', 'scissors'), t('memotong', 'cut'), t('penggaris', 'ruler'), t('mengukur', 'measure'), t('menulis', 'write'), t('menghapus', 'erase'), t('mewarnai', 'color')),
  ],
  '10-12': [
    like(t('penulis', 'writer'), t('buku', 'book'), t('pelukis', 'painter'), t('lukisan', 'painting'), t('kuas', 'brush'), t('museum', 'museum'), t('warna', 'color')),
    like(t('lapar', 'hungry'), t('makan', 'eat'), t('lelah', 'tired'), t('istirahat', 'rest'), t('bekerja', 'work'), t('minum', 'drink'), t('berlari', 'run')),
    like(t('termometer', 'thermometer'), t('suhu', 'temperature'), t('timbangan', 'scale'), t('berat', 'weight'), t('panjang', 'length'), t('waktu', 'time'), t('kecepatan', 'speed')),
    like(t('akar', 'root'), t('pohon', 'tree'), t('fondasi', 'foundation'), t('bangunan', 'building'), t('tanah', 'soil'), t('sungai', 'river'), t('atap', 'roof')),
    like(t('Indonesia', 'Indonesia'), t('Jakarta', 'Jakarta'), t('Jepang', 'Japan'), t('Tokyo', 'Tokyo'), t('Osaka', 'Osaka'), t('Seoul', 'Seoul'), t('Beijing', 'Beijing')),
    like(t('es', 'ice'), t('padat', 'solid'), t('uap', 'steam'), t('gas', 'gas'), t('cair', 'liquid'), t('panas', 'hot'), t('air', 'water')),
    like(t('paru-paru', 'lungs'), t('manusia', 'human'), t('insang', 'gills'), t('ikan', 'fish'), t('burung', 'bird'), t('paus', 'whale'), t('kucing', 'cat')),
    like(t('persegi', 'square'), t('empat', 'four'), t('segi enam', 'hexagon'), t('enam', 'six'), t('lima', 'five'), t('delapan', 'eight'), t('tiga', 'three')),
    like(t('hati-hati', 'careful'), t('ceroboh', 'careless'), t('dermawan', 'generous'), t('pelit', 'stingy'), t('kaya', 'rich'), t('ramah', 'friendly'), t('berani', 'brave')),
    like(t('hakim', 'judge'), t('pengadilan', 'court'), t('koki', 'chef'), t('dapur', 'kitchen'), t('makanan', 'food'), t('pisau', 'knife'), t('panci', 'pot')),
  ],
  '13-15': [
    like(t('ahli botani', 'botanist'), t('tumbuhan', 'plants'), t('ahli astronomi', 'astronomer'), t('bintang', 'stars'), t('batuan', 'rocks'), t('cuaca', 'weather'), t('serangga', 'insects')),
    like(t('sel', 'cell'), t('jaringan', 'tissue'), t('huruf', 'letter'), t('kata', 'word'), t('tinta', 'ink'), t('suara', 'sound'), t('kertas', 'paper')),
    like(t('penyebab', 'cause'), t('akibat', 'effect'), t('pertanyaan', 'question'), t('jawaban', 'answer'), t('masalah', 'problem'), t('alasan', 'reason'), t('kalimat', 'sentence')),
    like(t('fotosintesis', 'photosynthesis'), t('oksigen', 'oxygen'), t('pembakaran', 'burning'), t('karbon dioksida', 'carbon dioxide'), t('nitrogen', 'nitrogen'), t('hidrogen', 'hydrogen'), t('helium', 'helium')),
    like(t('volt', 'volt'), t('tegangan', 'voltage'), t('newton', 'newton'), t('gaya', 'force'), t('massa', 'mass'), t('energi', 'energy'), t('suhu', 'temperature')),
    like(t('prolog', 'prologue'), t('awal', 'beginning'), t('epilog', 'epilogue'), t('akhir', 'end'), t('tengah', 'middle'), t('tokoh', 'character'), t('judul', 'title')),
    like(t('sementara', 'temporary'), t('abadi', 'eternal'), t('langka', 'rare'), t('umum', 'common'), t('mahal', 'expensive'), t('unik', 'unique'), t('kuno', 'ancient')),
    like(t('herbivor', 'herbivore'), t('tumbuhan', 'plants'), t('karnivor', 'carnivore'), t('daging', 'meat'), t('buah', 'fruit'), t('biji', 'seeds'), t('madu', 'honey')),
    like(t('demokrasi', 'democracy'), t('rakyat', 'people'), t('monarki', 'monarchy'), t('raja', 'king'), t('tentara', 'army'), t('hakim', 'judge'), t('pedagang', 'merchant')),
    like(t('luas', 'area'), t('persegi', 'square'), t('volume', 'volume'), t('kubus', 'cube'), t('lingkaran', 'circle'), t('garis', 'line'), t('sudut', 'angle')),
  ],
};

const words: Record<OlderAge, Record<Lang, WordQuestion[]>> = {
  '7-9': {
    id: [
      opposite('rajin', 'malas', 'pintar', 'baik', 'cepat'), opposite('terang', 'gelap', 'putih', 'panas', 'luas'), same('indah', 'cantik', 'besar', 'jauh', 'berat'),
      gap('Adik minum ___ sebelum tidur.', 'susu', 'nasi', 'meja', 'buku'), opposite('mahal', 'murah', 'bagus', 'baru', 'banyak'), same('gembira', 'senang', 'marah', 'lelah', 'takut'),
      gap('Kami naik ___ ke sekolah.', 'sepeda', 'pensil', 'jendela', 'sepatu'), spelling('sekolah', 'sekola', 'sekholah', 'skolah'), same('pandai', 'pintar', 'malas', 'lapar', 'tinggi'),
      gap('Hujan turun, jadi Ibu membawa ___.', 'payung', 'kipas', 'bantal', 'piring'), opposite('kuat', 'lemah', 'keras', 'berani', 'berat'), spelling('hijau', 'hijao', 'ijau', 'hijaw'),
    ],
    en: [
      opposite('early', 'late', 'soon', 'fast', 'first'), opposite('light', 'dark', 'white', 'warm', 'thin'), same('pretty', 'beautiful', 'large', 'far', 'heavy'),
      gap('She drinks ___ before bed.', 'milk', 'bread', 'a table', 'a book'), opposite('cheap', 'expensive', 'good', 'new', 'many'), same('glad', 'happy', 'angry', 'tired', 'afraid'),
      gap('We ride our ___ to school.', 'bikes', 'pencils', 'windows', 'shoes'), spelling('friend', 'freind', 'frend', 'friand'), same('smart', 'clever', 'lazy', 'hungry', 'tall'),
      gap('It is raining, so take an ___.', 'umbrella', 'apple', 'oven', 'eraser'), opposite('strong', 'weak', 'hard', 'brave', 'heavy'), spelling('because', 'becouse', 'becaus', 'beacause'),
    ],
  },
  '10-12': {
    id: [
      same('cermat', 'teliti', 'lambat', 'ragu', 'kasar'), opposite('sombong', 'rendah hati', 'kaya', 'pemalu', 'pandai'), spelling('apotek', 'apotik', 'apothek', 'aputek'),
      gap('Dia tetap berlatih ___ sedang lelah.', 'meskipun', 'karena', 'sehingga', 'supaya'), same('memohon', 'meminta', 'menolak', 'memberi', 'menunggu'), opposite('maju', 'mundur', 'naik', 'cepat', 'berhenti'),
      spelling('izin', 'ijin', 'idzin', 'isin'), gap('Tanah longsor terjadi ___ hutan ditebang.', 'karena', 'tetapi', 'agar', 'meskipun'), same('punah', 'habis', 'langka', 'liar', 'hidup'),
      spelling('praktik', 'praktek', 'pratik', 'peraktik'), opposite('sepakat', 'berselisih', 'bersama', 'berjanji', 'berunding'), gap('Kita menghemat air ___ sungai tetap mengalir.', 'agar', 'tetapi', 'walaupun', 'sedangkan'),
    ],
    en: [
      same('careful', 'cautious', 'slow', 'doubtful', 'rough'), opposite('proud', 'humble', 'rich', 'noisy', 'clever'), spelling('necessary', 'neccessary', 'necesary', 'nesessary'),
      gap('He kept training ___ he was tired.', 'although', 'because', 'so', 'unless'), same('request', 'ask for', 'refuse', 'give', 'wait'), opposite('advance', 'retreat', 'climb', 'hurry', 'stop'),
      spelling('separate', 'seperate', 'separete', 'saparate'), gap('Yesterday we ___ to the museum.', 'went', 'go', 'gone', 'going'), same('vanish', 'disappear', 'arrive', 'grow', 'shine'),
      spelling('beautiful', 'beautifull', 'beutiful', 'beatiful'), opposite('agree', 'disagree', 'promise', 'discuss', 'join'), gap('She has lived here ___ 2020.', 'since', 'for', 'during', 'while'),
    ],
  },
  '13-15': {
    id: [
      same('signifikan', 'berarti', 'kecil', 'cepat', 'rumit'), opposite('konkret', 'abstrak', 'nyata', 'padat', 'kuat'), spelling('analisis', 'analisa', 'analisys', 'analesis'),
      gap('Data itu ___ sehingga kesimpulannya diragukan.', 'tidak lengkap', 'akurat', 'terbukti', 'jelas'), same('konsisten', 'ajek', 'berubah', 'ragu', 'keras'), opposite('optimis', 'pesimis', 'realistis', 'ambisius', 'antusias'),
      spelling('risiko', 'resiko', 'risikho', 'riseko'), same('implisit', 'tersirat', 'tersurat', 'terbuka', 'terlarang'), gap('Penduduk bertambah, ___ lahan pertanian menyusut.', 'sedangkan', 'supaya', 'jika', 'agar'),
      opposite('heterogen', 'homogen', 'beragam', 'berbeda', 'majemuk'), spelling('objektif', 'obyektif', 'objektiv', 'obektif'), same('mitigasi', 'pengurangan dampak', 'penambahan', 'penundaan', 'penelitian'),
    ],
    en: [
      same('significant', 'important', 'tiny', 'quick', 'complex'), opposite('concrete', 'abstract', 'real', 'solid', 'strong'), spelling('accommodate', 'accomodate', 'acommodate', 'accommadate'),
      gap('If I ___ more time, I would learn to sail.', 'had', 'have', 'has', 'will have'), same('consistent', 'steady', 'changing', 'doubtful', 'loud'), opposite('optimistic', 'pessimistic', 'realistic', 'ambitious', 'excited'),
      spelling('conscience', 'consience', 'conscence', 'concience'), same('implied', 'suggested', 'stated', 'open', 'forbidden'), gap('The report ___ by the students last week.', 'was written', 'wrote', 'is writing', 'has write'),
      opposite('scarce', 'plentiful', 'rare', 'costly', 'hidden'), spelling('definitely', 'definately', 'definitly', 'defanitely'), same('mitigate', 'lessen', 'increase', 'delay', 'examine'),
    ],
  },
};
export const olderQuiz: QuizContent['older'] = { analogies, words };

/** What an animal says about itself, so older children guess it from facts. */
export const animalClues: Record<string, Record<OlderAge, Text>> = {
  cow: { '7-9': t('Aku makan rumput dan menghasilkan susu.', 'I eat grass and give milk.'), '10-12': t('Kebanyakan keju dan yogurt di dunia dibuat dari susuku.', 'Most cheese and yogurt in the world is made from my milk.'), '13-15': t('Nama ilmiahku Bos taurus. Kulitku sering dijadikan sepatu.', 'My scientific name is Bos taurus. My hide often becomes shoes.') },
  sheep: { '7-9': t('Buluku dicukur untuk dibuat wol.', 'My coat is cut to make wool.'), '10-12': t('Serat tubuhku hangat karena menahan banyak udara.', 'The fiber I grow keeps you warm because it traps air.'), '13-15': t('Serat dari tubuhku dipintal menjadi benang. Lemaknya disebut lanolin.', 'My fiber is spun into yarn. Its grease is called lanolin.') },
  chicken: { '7-9': t('Aku berkokok keras di pagi hari.', 'I crow loudly in the morning.'), '10-12': t('Aku burung yang jarang terbang. Jengger merahku membantu melepas panas.', 'I am a bird that rarely flies. My red comb helps me lose heat.'), '13-15': t('Nenek moyangku burung hutan merah dari Asia Tenggara.', 'My ancestors were red junglefowl from Southeast Asia.') },
  cat: { '7-9': t('Aku suka mengejar tikus dan mendengkur.', 'I like chasing mice, and I purr.'), '10-12': t('Aku hampir selalu mendarat dengan kaki, dan cakarku bisa disembunyikan.', 'I nearly always land on my feet, and I can hide my claws.'), '13-15': t('Dulu aku menjaga lumbung di Mesir kuno dari tikus.', 'I guarded the grain stores of ancient Egypt from mice.') },
  dog: { '7-9': t('Aku menjaga rumah dan mengibaskan ekor saat senang.', 'I guard the house and wag my tail when I am happy.'), '10-12': t('Penciumanku sangat tajam, jadi aku sering membantu polisi.', 'My nose is so good that I often help the police.'), '13-15': t('Aku keturunan serigala, hewan pertama yang dijinakkan manusia.', 'I come from wolves, the first animals people tamed.') },
  duck: { '7-9': t('Kakiku berselaput dan aku berenang di kolam.', 'I have webbed feet and swim on the pond.'), '10-12': t('Aku sering digiring ke sawah. Minyak di buluku menolak air.', 'I am often led to the rice fields. Oil on my feathers keeps water off.'), '13-15': t('Paruhku pipih dan menyaring makanan dari lumpur.', 'My flat bill sieves food out of the mud.') },
  lion: { '7-9': t('Aku kucing besar dengan surai lebat.', 'I am a big cat with a thick mane.'), '10-12': t('Aku kucing besar yang hidup berkelompok. Biasanya betina yang berburu.', 'I am a big cat that lives in a group. The females do most of the hunting.'), '13-15': t('Aku pemangsa puncak di padang rumput Afrika.', 'I am a top predator of the African grasslands.') },
  elephant: { '7-9': t('Hidungku panjang dan bisa menyemprotkan air.', 'My long nose can spray water.'), '10-12': t('Aku hewan darat terbesar. Telingaku yang lebar melepas panas.', 'I am the largest land animal. My wide ears let heat out.'), '13-15': t('Aku mengandung sekitar 22 bulan, terlama di antara mamalia darat.', 'I carry my baby for about 22 months, the longest of all land mammals.') },
  monkey: { '7-9': t('Aku pandai memanjat dan suka pisang.', 'I climb well and like bananas.'), '10-12': t('Aku primata yang banyak menghabiskan waktu di pohon.', 'I am a primate that spends much of its time in trees.'), '13-15': t('Aku primata seperti manusia, tetapi kebanyakan jenisku berekor.', 'I am a primate like you, but most of my kind have tails.') },
  frog: { '7-9': t('Waktu kecil aku berudu. Sekarang aku melompat.', 'I was a tadpole once. Now I jump.'), '10-12': t('Aku amfibi. Aku bernapas dengan paru-paru dan kulit.', 'I am an amphibian. I breathe through my lungs and my skin.'), '13-15': t('Aku mengalami metamorfosis, dan kulit tipisku peka terhadap pencemaran.', 'I go through metamorphosis, and my thin skin is sensitive to pollution.') },
  turtle: { '7-9': t('Aku punya cangkang dan berenang di laut.', 'I have a shell and swim in the sea.'), '10-12': t('Aku reptil laut yang bertelur di pantai berpasir.', 'I am a sea reptile that lays eggs on sandy beaches.'), '13-15': t('Suhu pasir menentukan apakah anakku jantan atau betina.', 'The warmth of the sand decides if my babies are male or female.') },
  dolphin: { '7-9': t('Aku melompat tinggi dari air dan sangat pintar.', 'I leap high out of the water and I am very smart.'), '10-12': t('Aku mamalia laut. Aku bernapas lewat lubang di atas kepala.', 'I am a sea mammal. I breathe through a hole on top of my head.'), '13-15': t('Aku menemukan mangsa dengan gema suara, yang disebut ekolokasi.', 'I find prey by the echo of my clicks, called echolocation.') },
  octopus: { '7-9': t('Aku punya delapan lengan.', 'I have eight arms.'), '10-12': t('Aku menyemburkan tinta saat ada bahaya.', 'I squirt ink when there is danger.'), '13-15': t('Aku punya tiga jantung dan darah biru.', 'I have three hearts and blue blood.') },
  penguin: { '7-9': t('Aku burung yang tidak bisa terbang, tetapi pandai berenang.', 'I am a bird that cannot fly, but I swim very well.'), '10-12': t('Pada beberapa jenisku, ayah menjaga telur di atas kakinya.', 'In some of my kinds the father keeps the egg on his feet.'), '13-15': t('Hampir semua jenisku hidup di belahan bumi selatan. Sayapku menjadi sirip.', 'Nearly all of my kinds live in the southern half of the world. My wings became flippers.') },
  'polar-bear': { '7-9': t('Tubuhku besar dan putih, dan aku berjalan di atas es.', 'I am big and white, and I walk on the ice.'), '10-12': t('Buluku tampak putih, tetapi kulitku hitam.', 'My fur looks white, but my skin is black.'), '13-15': t('Aku berburu dari atas es laut Arktik, yang sekarang makin sedikit.', 'I hunt from the Arctic sea ice, and there is less of it every decade.') },
  seal: { '7-9': t('Aku berbaring di es, makan ikan, dan kakiku seperti sirip.', 'I lie on the ice, eat fish, and my feet are like fins.'), '10-12': t('Kumisku bisa merasakan gerakan ikan di air gelap.', 'My whiskers can feel fish moving in dark water.'), '13-15': t('Aku mamalia berkaki sirip yang melahirkan di darat atau di es.', 'I am a fin-footed mammal that gives birth on land or ice.') },
};

/** What a place is like, without naming it. */
export const habitatClues: Record<Habitat, Record<OlderAge, Text[]>> = {
  farm: {
    '7-9': [t('Petani merawatku di sini.', 'A farmer looks after me here.'), t('Di rumahku ada kandang dan jerami.', 'My home has a barn and straw.')],
    '10-12': [t('Di sini hewan dipelihara untuk susu, telur, dan wol.', 'Animals are kept here for milk, eggs and wool.'), t('Kotoran hewan di sini bisa menjadi pupuk kandang.', 'The dung here can be used as manure.')],
    '13-15': [t('Manusia mengatur pakan dan perkembangbiakan hewan di sini.', 'People manage the feed and breeding of animals here.'), t('Hewan di sini sudah dijinakkan selama ribuan tahun.', 'The animals here were tamed over thousands of years.')],
  },
  forest: {
    '7-9': [t('Di rumahku banyak pohon yang rindang.', 'My home has many shady trees.'), t('Aku bisa bersembunyi di balik daun.', 'I can hide behind the leaves.')],
    '10-12': [t('Daun yang gugur di sini membusuk dan menyuburkan tanah.', 'Fallen leaves rot here and feed the soil.'), t('Akar di sini menahan tanah supaya tidak longsor.', 'Roots here hold the soil so it does not slide.')],
    '13-15': [t('Tempat ini berlapis, dari lantai yang teduh sampai tajuk di atas.', 'This place has layers, from a shady floor to the canopy.'), t('Penebangan di sini melepas karbon yang tersimpan di kayu.', 'Cutting it down releases the carbon stored in the wood.')],
  },
  sea: {
    '7-9': [t('Airnya asin dan sangat luas.', 'The water is salty and very wide.'), t('Di rumahku ada ombak dan terumbu karang.', 'My home has waves and coral reefs.')],
    '10-12': [t('Tempat ini menutupi lebih dari dua pertiga bumi.', 'This place covers more than two thirds of the Earth.'), t('Plankton di sini menjadi makanan banyak hewan.', 'Plankton here feeds many animals.')],
    '13-15': [t('Fitoplankton di sini menghasilkan sekitar separuh oksigen bumi.', "Phytoplankton here makes about half of the Earth's oxygen."), t('Makin dalam, makin gelap dan makin besar tekanannya.', 'The deeper you go, the darker it is and the higher the pressure.')],
  },
  ice: {
    '7-9': [t('Rumahku sangat dingin dan putih.', 'My home is very cold and white.'), t('Aku butuh lemak atau bulu tebal di sini.', 'I need thick fat or fur here.')],
    '10-12': [t('Di musim panas, matahari di sini bisa tidak terbenam.', 'In summer the sun may never set here.'), t('Di sini yang turun salju, hampir tidak pernah hujan.', 'Snow falls here, and hardly ever rain.')],
    '13-15': [t('Permukaan putih di sini memantulkan sebagian besar cahaya matahari.', 'The white surface here reflects most of the sunlight.'), t('Tempat ini menyimpan sebagian besar air tawar bumi dalam bentuk beku.', "This place holds most of the Earth's fresh water, frozen.")],
  },
};
