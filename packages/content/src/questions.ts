import type { QuizContent, Text } from '@pelangi/game-core';
import { animals } from './looks.ts';
import { olderQuiz } from './older.ts';
import { things } from './things.ts';
import { habitatNames } from './ui.ts';

const t = (id: string, en: string): Text => ({ id, en });
const groups = [
  ['apple', 'banana', 'grapes', 'carrot', 'cake'],
  ['drum', 'guitar', 'trumpet'],
  ['sun', 'moon', 'planet'],
  ['animal:cow', 'animal:cat', 'animal:dog', 'animal:duck', 'animal:lion', 'animal:elephant', 'animal:frog'],
];

/** What the three quiz games ask about. */
export const quizContent: QuizContent = {
  groups,
  groupNames: [t('makanan', 'food'), t('alat musik', 'an instrument'), t('benda langit', 'something in the sky'), t('hewan', 'an animal')],
  older: olderQuiz,
  words: [...groups.flat(), 'house', 'ball', 'book', 'hat', 'key', 'car', 'boat', 'kite', 'umbrella', 'egg', 'fish', 'pencil', 'balloon'],
  name: (face) => {
    const [kind, id] = face.split(':');
    return kind === 'animal' ? animals.find((a) => a.id === id)!.name : kind === 'habitat' ? habitatNames[id!]! : things[face]!;
  },
  pairs: [['pencil', 'book'], ['key', 'house'], ['banana', 'animal:monkey'], ['egg', 'animal:chicken'], ['butterfly', 'flower'], ['guitar', 'note'], ['rocket', 'planet']],
  relations: [
    { show: ['egg', 'animal:chicken', 'acorn'], answer: 'tree', others: ['cake', 'car'], ask: t('Telur jadi ayam. Biji jadi apa?', 'An egg becomes a chicken. What does a seed become?') },
    { show: ['apple', 'tree', 'pearl'], answer: 'shell', others: ['house', 'hat'], ask: t('Apel dari pohon. Mutiara dari mana?', 'Apples come from a tree. Where do pearls come from?') },
    { show: ['guitar', 'note', 'pencil'], answer: 'book', others: ['banana', 'boat'], ask: t('Gitar untuk musik. Pensil untuk apa?', 'A guitar is for music. What is a pencil for?') },
    { show: ['boat', 'habitat:sea', 'rocket'], answer: 'planet', others: ['tree', 'cake'], ask: t('Perahu pergi ke laut. Roket pergi ke mana?', 'A boat goes to sea. Where does a rocket go?') },
    { show: ['butterfly', 'flower', 'animal:monkey'], answer: 'banana', others: ['drum', 'key'], ask: t('Kupu-kupu suka bunga. Monyet suka apa?', 'Butterflies like flowers. What do monkeys like?') },
    { show: ['animal:cow', 'habitat:farm', 'animal:penguin'], answer: 'habitat:ice', others: ['habitat:forest', 'habitat:farm'], ask: t('Sapi di peternakan. Penguin di mana?', 'Cows live on a farm. Where do penguins live?') },
  ],
  syllables: {
    id: {
      ball: ['bo', 'la'], hat: ['to', 'pi'], book: ['bu', 'ku'], honey: ['ma', 'du'], mushroom: ['ja', 'mur'], banana: ['pi', 'sang'], egg: ['te', 'lur'], balloon: ['ba', 'lon'],
      umbrella: ['pa', 'yung'], pencil: ['pen', 'sil'], key: ['kun', 'ci'], house: ['ru', 'mah'], car: ['mo', 'bil'], rocket: ['ro', 'ket'], bottle: ['bo', 'tol'], moon: ['bu', 'lan'], guitar: ['gi', 'tar'],
    },
    en: {
      apple: ['ap', 'ple'], carrot: ['car', 'rot'], honey: ['hon', 'ey'], flower: ['flow', 'er'], tulip: ['tu', 'lip'], balloon: ['bal', 'loon'], pencil: ['pen', 'cil'], rocket: ['rock', 'et'],
      bottle: ['bot', 'tle'], guitar: ['gui', 'tar'], trumpet: ['trum', 'pet'],
    },
  },
  opposites: {
    id: [['besar', 'kecil'], ['panas', 'dingin'], ['siang', 'malam'], ['atas', 'bawah'], ['buka', 'tutup'], ['cepat', 'lambat'], ['basah', 'kering'], ['senang', 'sedih']],
    en: [['big', 'small'], ['hot', 'cold'], ['day', 'night'], ['up', 'down'], ['open', 'closed'], ['fast', 'slow'], ['wet', 'dry'], ['happy', 'sad']],
  },
};
