export interface Screen {
  id: string;
  /** The line you read from across the street. */
  big: string;
  small: string;
  place: string;
  /** Lit panel colour, and the type on it. */
  color: string;
  ink: string;
  image?: string;
  alt?: string;
  /** object-position for the crop. */
  focus?: string;
}

const img = (name: string) => `/images/times-square/${name}.webp`;

export const SCREENS: Screen[] = [
  {
    id: 'ary',
    big: 'On the news',
    small: 'Interviewed by ARY News on Google Build with AI',
    place: 'Pakistan, 2025',
    color: '#E4002B',
    ink: '#fff',
    image: img('ary'),
    alt: 'Adeen speaking to camera in an ARY News interview',
    focus: '50% 22%'
  },
  {
    id: 'mcit',
    big: '40+ startups',
    small: 'Advised on applied AI at the MCIT CODE Incubator',
    place: 'Riyadh and Jeddah, 2025',
    color: '#00D26A',
    ink: '#000',
    image: img('mcit'),
    alt: 'Adeen leading a workshop at MCIT CODE in Jeddah'
  },
  {
    id: 'summit',
    big: 'On the mic',
    small: 'Emcee, Email Marketing Summit',
    place: 'Riyadh, 2025',
    color: '#FFD400',
    ink: '#000',
    image: img('summit'),
    alt: 'Adeen hosting the Email Marketing Summit in Riyadh',
    focus: '40% 20%'
  },
  {
    id: 'ticketwala',
    big: 'Head of Product & AI',
    small: 'Ticketwala',
    place: 'Since September 2025',
    color: '#1B3BFF',
    ink: '#fff'
  },
  {
    id: 'tedx',
    big: 'TEDx Clifton',
    small: 'Led the speaker team, from curation to stage',
    place: 'Karachi',
    color: '#E4002B',
    ink: '#fff',
    image: img('tedx'),
    alt: 'Adeen on the red dot at TEDx Clifton',
    focus: '70% 30%'
  },
  {
    id: 'bybit',
    big: 'ByBit host',
    small: "Hosted ByBit's first crypto conference in Pakistan",
    place: 'Pakistan, 2025',
    color: '#FF7A00',
    ink: '#000',
    image: img('bybit'),
    alt: 'Adeen on stage at the ByBit conference',
    focus: '30% 50%'
  },
  {
    id: 'consulate',
    big: 'US Consulate',
    small: 'Invited to speak on building a startup worthy final year project',
    place: 'Lincoln Corners, Pakistan',
    color: '#FFFFFF',
    ink: '#000',
    image: img('consulate'),
    alt: 'Adeen speaking at Lincoln Corners',
    focus: '50% 40%'
  },
  {
    id: 'students',
    big: '1,000+ students',
    small: 'Taught across five countries',
    place: 'Saudi Arabia, Pakistan, UK, US, Germany',
    color: '#FF2E93',
    ink: '#000'
  },
  {
    id: 'hackfest',
    big: 'Google DSC Lead',
    small: 'Ran Hackfest 2024: 200+ participants, 60+ sponsors',
    place: 'IBA Karachi',
    color: '#FFD400',
    ink: '#000',
    image: img('hackfest'),
    alt: 'The Hackfest 2024 team on stage',
    focus: '50% 40%'
  },
  {
    id: 'nasa',
    big: 'NASA Space Apps',
    small: 'Judge and mentor, astronomy and AI',
    place: 'Pakistan',
    color: '#0B3D91',
    ink: '#fff'
  },
  {
    id: 'wro',
    big: 'Judge',
    small: 'World Robot Olympiad',
    place: 'Pakistan, 2023',
    color: '#8A2BFF',
    ink: '#fff',
    image: img('wro'),
    alt: 'Adeen from behind in a World Robot Olympiad judge shirt',
    focus: '50% 88%'
  },
  {
    id: 'badminton',
    big: 'Captain',
    small: 'IBA badminton team',
    place: '2022 to 2024',
    color: '#00C2FF',
    ink: '#000',
    image: img('badminton'),
    alt: 'Adeen mid swing on a badminton court',
    focus: '50% 45%'
  }
];

/** The actual Times Square appearance, shown on the centre tower. */
export const REAL_SCREEN: Screen & { closeUp: string } = {
  id: 'real',
  big: 'The real one',
  small:
    'Featured by Topmate Next-Up: "Welcoming bold new voices ready to share what they know with the world."',
  place: 'Times Square, New York',
  color: '#FFD400',
  ink: '#000',
  image: img('real'),
  closeUp: img('real-close'),
  alt: 'A Times Square billboard showing Adeen Atif, her portrait and the words Topmate Next-Up, above a crowd'
};

export const TICKER = [
  '19 AI projects shipped',
  '50+ organisations',
  '25+ events led',
  '1,000+ students taught',
  'Five countries'
];
