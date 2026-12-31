import type { Text } from '@pelangi/game-core';

/** Everything that can be found, counted, matched or collected. The drawing lives in apps/web/game/art.ts under the same id. */
const t = (id: string, en: string): Text => ({ id, en });
export const things: Record<string, Text> = {
  carrot: t('Wortel', 'Carrot'), apple: t('Apel', 'Apple'), banana: t('Pisang', 'Banana'), grapes: t('Anggur', 'Grapes'),
  mushroom: t('Jamur', 'Mushroom'), honey: t('Madu', 'Honey'), acorn: t('Biji ek', 'Acorn'), egg: t('Telur', 'Egg'), cake: t('Kue', 'Cake'),
  flower: t('Bunga', 'Flower'), sunflower: t('Bunga matahari', 'Sunflower'), tulip: t('Tulip', 'Tulip'), leaf: t('Daun', 'Leaf'), tree: t('Pohon', 'Tree'),
  ball: t('Bola', 'Ball'), kite: t('Layang-layang', 'Kite'), balloon: t('Balon', 'Balloon'), umbrella: t('Payung', 'Umbrella'), hat: t('Topi', 'Hat'), cup: t('Gelas', 'Cup'),
  book: t('Buku', 'Book'), pencil: t('Pensil', 'Pencil'), block: t('Kubus', 'Block'), clock: t('Jam', 'Clock'), key: t('Kunci', 'Key'), crown: t('Mahkota', 'Crown'),
  house: t('Rumah', 'House'), car: t('Mobil', 'Car'), rocket: t('Roket', 'Rocket'),
  shell: t('Kerang', 'Shell'), pearl: t('Mutiara', 'Pearl'), seastar: t('Bintang laut', 'Starfish'), fish: t('Ikan', 'Fish'), bottle: t('Botol', 'Bottle'), boat: t('Perahu', 'Boat'),
  star: t('Bintang', 'Star'), moon: t('Bulan', 'Moon'), sun: t('Matahari', 'Sun'), planet: t('Planet', 'Planet'), crystal: t('Kristal', 'Crystal'),
  paint: t('Cat', 'Paint'), note: t('Nada', 'Note'), drum: t('Drum', 'Drum'), guitar: t('Gitar', 'Guitar'), trumpet: t('Terompet', 'Trumpet'), butterfly: t('Kupu-kupu', 'Butterfly'),
  bone: t('Tulang', 'Bone'), fern: t('Pakis', 'Fern'), footprint: t('Jejak kaki', 'Footprint'), volcano: t('Gunung api', 'Volcano'),
  ticket: t('Tiket', 'Ticket'), bandage: t('Plester', 'Bandage'), 'traffic-light': t('Lampu lalu lintas', 'Traffic light'), bus: t('Bus', 'Bus'), firetruck: t('Mobil pemadam', 'Fire truck'),
};
