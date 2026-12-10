export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  accentColor: string;
  badgeText: string;
}

export interface LoveStoryChapter {
  chapter: string;
  japaneseTitle: string;
  title: string;
  date: string;
  description: string;
  motif: 'water' | 'butterfly' | 'moon' | 'wisteria';
}

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  actTag: string;
}

export interface DressCodeSwatch {
  name: string;
  hex: string;
  borderHex: string;
  textHex: string;
}

export const weddingData = {
  projectTitle: 'MUGEN CHŌ & MINAMO',
  coupleTitle: 'Risa & Rusdi',
  coupleCodeTitle: 'RISA & RUSDI',
  hashtag: '#RisaRusdiSelamanya2027',

  bride: {
    nickname: 'Risa',
    fullName: 'Risa Hanipah, A.Md.Ak',
    parents: 'Putri pertama dari Bapak Iwan Setiawan & Ibu Nenden Halimah',
    instagram: '@risaha15✨',
    instagramUrl: 'https://instagram.com/risaha15',
    hashiraTitle: 'Insect Hashira • Mushi no Kokyū',
  },

  groom: {
    nickname: 'Rusdi',
    fullName: 'Rusdi Fadli Nuryuda, S.Pd',
    parents: 'Putra kedua dari Bapak Wahyu Turnawan & Ibu Neneng Nurlaela',
    instagram: '@rusdivfx✨',
    instagramUrl: 'https://instagram.com/rusdivfx',
    hashiraTitle: 'Water Hashira • Mizu no Kokyū',
  },

  greetings: {
    sectionHeading: 'Kami yang Berbahagia',
    openingArabic: 'Assalamu’alaikum Warahmatullahi Wabarakatuh',
    openingBody:
      'Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan resepsi pernikahan putra-putri kami. Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.',
    quranQuote:
      '“Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.”',
    quranSource: '— QS. Ar-Rum: 21',
    coupleConnector: '&✨',
    coupleForeverTag: 'Selamanya',
    saveTheDateTitle: 'Save The Date',
    saveTheDateSubtitle: 'Akad & Resepsi',
    saveTheDateBody:
      'Dengan hormat, kami mengundang Anda untuk hadir dan memberikan doa restu pada rangkaian acara berikut.',
    countdownTitle: 'Menuju Hari Bahagia',
    closingBody:
      'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu bagi langkah awal perjalanan abadi kami berdua.',
    closingArabic: 'Wassalamu’alaikum Warahmatullahi Wabarakatuh',
    outroCaption: 'Selamanya dalam doa & cinta,',
    quote:
      '“Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.” — QS. Ar-Rum: 21',
  },

  akad: {
    title: 'Akad Nikah',
    dayName: 'Senin',
    monthShort: 'JAN',
    dayNumber: '18',
    yearNumber: '2027',
    dateDisplay: 'Senin, 18 Januari 2027',
    timeDisplay: '07.00 – 09.00 WIB',
    isoStart: '2027-01-18T07:00:00+07:00',
    isoEnd: '2027-01-18T09:00:00+07:00',
    venueName: 'Masjid Raya Al-Jabbar',
    address: 'Jl. Cimincrang No.14, Cimenerang, Kec. Gedebage, Kota Bandung, Jawa Barat 40292',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Masjid%20Raya%20Al-Jabbar%20Bandung',
  },

  resepsi: {
    title: 'After Akad',
    dayName: 'Senin',
    monthShort: 'JAN',
    dayNumber: '18',
    yearNumber: '2027',
    dateDisplay: 'Senin, 18 Januari 2027',
    timeDisplay: '09.30 – 11.30 WIB',
    isoStart: '2027-01-18T09:30:00+07:00',
    isoEnd: '2027-01-18T11:30:00+07:00',
    venueName: 'KOAT Coffee Bandung',
    address: 'Jl. Cilameta No.18, Cimenerang, Kec. Gedebage, Kota Bandung, Jawa Barat 40626',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=KOAT%20Coffee%20Bandung',
  },

  dressCode: {
    title: 'Dress Code',
    description:
      'Kami mengundang Anda untuk mengenakan busana dengan nuansa Ice Blue, Casual Black, atau Broken White sebagai wujud kebersamaan di hari bahagia kami.',
    items: [
      {
        name: 'Ice Blue',
        hex: '#BFE4FA',
        borderHex: '#7CE8FF',
        textHex: '#0F294A',
      },
      {
        name: 'Casual Black',
        hex: '#171821',
        borderHex: '#5A5E75',
        textHex: '#F8F5FF',
      },
      {
        name: 'Broken White',
        hex: '#F6F3EB',
        borderHex: '#DDD5C5',
        textHex: '#1B1A26',
      },
    ] as DressCodeSwatch[],
  },

  music: {
    title: 'Kamado Tanjirou no Uta',
    artist: 'Go Shiina ft. Nami Nakagawa',
    primaryMp3: '/assets/audio/kamado_tanjiro_no_uta.mp3',
    fallbackMp3: '/assets/audio/bgm_tanjiro_no_uta_orchestral.mp3',
  },

  bankAccounts: [
    {
      id: 'bca-rusdi',
      bankName: 'Bank BCA',
      accountNumber: '7750 8821 9411',
      accountHolder: 'Rusdi Fadli Nuryuda',
      accentColor: '#1D7AFC',
      badgeText: 'Mempelai Pria • Water',
    },
    {
      id: 'mandiri-risa',
      bankName: 'Bank Mandiri',
      accountNumber: '1320 0249 8810 5',
      accountHolder: 'Risa Hanipah',
      accentColor: '#9B72CF',
      badgeText: 'Mempelai Wanita • Butterfly',
    },
  ] as BankAccount[],

  qris: {
    merchantName: 'Risa & Rusdi Wedding Gift',
    nmid: 'ID102027011807001',
    whatsappConfirmUrl:
      'https://wa.me/6281234567890?text=Halo%20Risa%20%26%20Rusdi%2C%20saya%20telah%20mengirimkan%20tanda%20kasih%20untuk%20pernikahan%20kalian.',
  },

  loveStory: [
    {
      chapter: 'Bab I',
      japaneseTitle: '水と蝶の出会い',
      title: 'Pertemuan Penuh Takdir di Bandung',
      date: 'Awal Perjumpaan',
      description:
        'Pertemuan pertama yang penuh kehangatan di Kota Bandung. Di tengah langkah masing-masing, ketenangan Rusdi berjumpa dengan ketulusan senyum Risa yang menenangkan hati.',
      motif: 'wisteria',
    },
    {
      chapter: 'Bab II',
      japaneseTitle: '十一ノ型・凪',
      title: 'Tumbuh dalam Doa & Ketenangan',
      date: 'Perjalanan Bersama',
      description:
        'Seiring waktu berjalan, saling memahami dan menguatkan menjadi pondasi. Kesabaran berpadu dengan kasih sayang sesuai tuntunan QS. Ar-Rum: 21.',
      motif: 'water',
    },
    {
      chapter: 'Bab III',
      japaneseTitle: '月下の約束',
      title: 'Khidmat Memantapkan Niat',
      date: 'Menuju Halal',
      description:
        'Dengan restu kedua orang tua tercinta — Bapak Iwan Setiawan & Ibu Nenden Halimah serta Bapak Wahyu Turnawan & Ibu Neneng Nurlaela — dua keluarga merangkai janji suci.',
      motif: 'moon',
    },
    {
      chapter: 'Bab IV',
      japaneseTitle: '永遠の誓い',
      title: 'Selamanya di Masjid Raya Al-Jabbar',
      date: '18 Januari 2027',
      description:
        'Kami menantikan kehadiran serta doa restu Bapak/Ibu/Saudara/i pada hari Senin, 18 Januari 2027 di Masjid Raya Al-Jabbar & KOAT Coffee Bandung.',
      motif: 'butterfly',
    },
  ] as LoveStoryChapter[],

  gallery: [
    {
      id: 'gal-1',
      src: '/assets/textures/gallery/gallery_1.png',
      title: 'Lorong Wisteria Senja',
      subtitle: 'Di bawah untaian bunga Fuji yang berpendar lembut',
      actTag: 'Risa & Rusdi',
    },
    {
      id: 'gal-2',
      src: '/assets/textures/gallery/gallery_2.png',
      title: 'Cermin Danau Dead Calm',
      subtitle: 'Ketenangan cinta di tepi danau Gunung Fuji',
      actTag: 'Mount Fuji Lake',
    },
    {
      id: 'gal-3',
      src: '/assets/textures/gallery/gallery_3.png',
      title: 'Veranda Lentera Shoji',
      subtitle: 'Cahaya hangat lentera dan kupu-kupu pengantar doa',
      actTag: 'Mugenjo Sanctum',
    },
    {
      id: 'gal-4',
      src: '/assets/textures/gallery/gallery_4.png',
      title: 'Senyum di Bawah Wisteria',
      subtitle: 'Langkah tenang menuju hari suci bersama restu orang tua',
      actTag: 'Wisteria Garden',
    },
    {
      id: 'gal-5',
      src: '/assets/textures/gallery/gallery_5.png',
      title: 'Ikatan Air & Kupu-Kupu',
      subtitle: 'Harmoni keteguhan dan kelembutan dalam satu doa',
      actTag: 'Hashira Vow',
    },
    {
      id: 'gal-6',
      src: '/assets/textures/gallery/gallery_6.png',
      title: 'Fajar Gunung Fuji & Pagi Abadi',
      subtitle: 'Menyongsong lembaran baru Senin, 18 Januari 2027',
      actTag: 'Forevermore',
    },
  ] as GalleryPhoto[],

  assets: {
    hashiraVortexCouple: '/assets/textures/characters/hashira_vortex_couple.webp',
    hashiraVortexDepth: '/assets/textures/characters/hashira_vortex_depth.png',
    meadowWeddingCouple: '/assets/textures/characters/meadow_wedding_couple.webp',
    meadowWeddingDepth: '/assets/textures/characters/meadow_wedding_depth.png',
    mtFujiBackdrop: '/assets/textures/environment/mt_fuji_backdrop.png',
    bgmUrl: '/assets/audio/kamado_tanjiro_no_uta.mp3',
    fallbackBgmUrl: '/assets/audio/bgm_tanjiro_no_uta_orchestral.mp3',
  },
} as const;
