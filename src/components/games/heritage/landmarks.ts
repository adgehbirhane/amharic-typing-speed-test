import type { HeritageSiteId } from '@/lib/games/heritage';

/** The three landmarks on each route, by name and where along it they are. No 3D code here, so the game page stays light. */
export interface LandmarkName {
  at: number;
  am: string;
  en: string;
}

export const LANDMARKS: Record<HeritageSiteId, LandmarkName[]> = {
  aksum: [
    { at: 0.24, am: 'የአክሱም ሐውልቶች', en: 'The stelae of Aksum' },
    { at: 0.56, am: 'ከቆሙት ትልቁ ሐውልት', en: 'The largest standing stela' },
    { at: 0.92, am: 'የንጉሥ ኢዛና ጽሑፍ', en: "King Ezana's inscription" },
  ],
  simien: [
    { at: 0.16, am: 'የሰሜን ገደሎች', en: 'The Simien escarpment' },
    { at: 0.8, am: 'ራስ ዳሽን', en: 'Ras Dashen' },
    { at: 0.96, am: 'ዋልያ', en: 'Walia ibex' },
  ],
  gondar: [
    { at: 0.26, am: 'የፋሲል ግቢ በር', en: 'Gate of Fasil Ghebbi' },
    { at: 0.56, am: 'የግቢው ቅጥር', en: 'The enclosure wall' },
    { at: 0.92, am: 'የዐፄ ፋሲለደስ ቤተ መንግሥት', en: "Fasilides' castle" },
  ],
  tana: [
    { at: 0.2, am: 'ጣና ሐይቅ', en: 'Lake Tana' },
    { at: 0.56, am: 'የደሴት ገዳም', en: 'An island monastery' },
    { at: 0.9, am: 'ደንገል', en: 'Papyrus reeds' },
  ],
  lalibela: [
    { at: 0.2, am: 'የጣሪያው መስቀሎች', en: 'The crosses on the roof' },
    { at: 0.66, am: 'ቤተ ጊዮርጊስ', en: 'Bete Giyorgis' },
    { at: 0.95, am: 'በቤተ ክርስቲያኑ ውስጥ', en: 'Inside the church' },
  ],
  harar: [
    { at: 0.24, am: 'የሐረር በር', en: 'A gate of Harar' },
    { at: 0.6, am: 'የጀጎል መንገዶች', en: 'The alleys of Jugol' },
    { at: 0.93, am: 'የከተማው መስጊድ', en: 'The town mosque' },
  ],
  tiya: [
    { at: 0.2, am: 'የጥያ ሐውልቶች', en: 'The stelae of Tiya' },
    { at: 0.5, am: 'የተቀረጹ ሰይፎች', en: 'Carved swords' },
    { at: 0.9, am: 'እንሰት', en: 'Enset plants' },
  ],
  konso: [
    { at: 0.12, am: 'ዋካ ሐውልቶች', en: 'Waka statues' },
    { at: 0.5, am: 'የድንጋይ እርከኖች', en: 'Stone terraces' },
    { at: 0.93, am: 'በቅጥር የተከበበ መንደር', en: 'The walled town' },
  ],
};
