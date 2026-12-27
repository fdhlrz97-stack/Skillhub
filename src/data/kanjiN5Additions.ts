import type { CoreItem, Lesson } from '../types/curriculum';

type KanjiExampleInput = {
  ja: string;
  reading: string;
  romaji: string;
  meaning: string;
};

function makeKanji(
  id: string,
  character: string,
  meaning: string,
  onyomi: string,
  kunyomi: string,
  ex1: KanjiExampleInput,
  ex2: KanjiExampleInput
): CoreItem {
  return {
    id,
    type: 'kanji',
    character,
    reading: kunyomi !== '—' ? kunyomi : onyomi,
    meaning,
    onyomi,
    kunyomi,
    audioText: `${ex1.reading}。${ex2.reading}`,
    exampleJa: ex1.ja,
    exampleReading: ex1.reading,
    exampleRomaji: ex1.romaji,
    exampleMeaning: ex1.meaning,
    examples: [
      { ...ex1, audioText: ex1.reading },
      { ...ex2, audioText: ex2.reading },
    ],
  };
}

/**
 * 37 strictly official JLPT N5 Kanji characters missing from the initial 66,
 * bringing total curriculum & Quick Reference Kanji N5 to EXACTLY 103 characters.
 */
export const KANJI_ADDITIONS_BY_LESSON: Record<string, CoreItem[]> = {
  // Angka & Waktu (t3-1 / Bab 2.2) — +2
  't3-1': [
    makeKanji(
      'kj-man',
      '万',
      'sepuluh ribu (10.000)',
      'マン / バン',
      '—',
      { ja: '一万', reading: 'いちまん', romaji: 'ichiman', meaning: 'sepuluh ribu' },
      { ja: '万円', reading: 'まんえん', romaji: 'man’en', meaning: 'puluhan ribu yen' }
    ),
    makeKanji(
      'kj-han',
      '半',
      'setengah',
      'ハン',
      'なか(ば)',
      { ja: '半分', reading: 'はんぶん', romaji: 'hanbun', meaning: 'setengah bagian' },
      { ja: '七時半', reading: 'しちじはん', romaji: 'shichijihan', meaning: 'jam 7 lewat 30' }
    ),
  ],

  // Hari, Bulan, Kalender & Waktu Relatif (t3-3 / Bab 2.3) — +7
  't3-3': [
    makeKanji(
      'kj-ima',
      '今',
      'sekarang',
      'コン / キン',
      'いま',
      { ja: '今日', reading: 'きょう', romaji: 'kyō', meaning: 'hari ini' },
      { ja: '今月', reading: 'こんげつ', romaji: 'kongetsu', meaning: 'bulan ini' }
    ),
    makeKanji(
      'kj-saki',
      '先',
      'sebelumnya / depan',
      'セン',
      'さき',
      { ja: '先生', reading: 'せんせい', romaji: 'sensei', meaning: 'guru' },
      { ja: '先週', reading: 'せんしゅう', romaji: 'senshū', meaning: 'minggu lalu' }
    ),
    makeKanji(
      'kj-rai',
      '来',
      'datang / berikutnya',
      'ライ',
      'く(る)',
      { ja: '来週', reading: 'らいしゅう', romaji: 'raishū', meaning: 'minggu depan' },
      { ja: '来年', reading: 'らいねん', romaji: 'rainen', meaning: 'tahun depan' }
    ),
    makeKanji(
      'kj-mai',
      '毎',
      'setiap',
      'マイ',
      '—',
      { ja: '毎日', reading: 'まいにち', romaji: 'mainichi', meaning: 'setiap hari' },
      { ja: '毎週', reading: 'まいしゅう', romaji: 'maishū', meaning: 'setiap minggu' }
    ),
    makeKanji(
      'kj-go',
      '午',
      'tengah hari',
      'ゴ',
      '—',
      { ja: '午前', reading: 'ごぜん', romaji: 'gozen', meaning: 'pagi (AM)' },
      { ja: '午後', reading: 'ごご', romaji: 'gogo', meaning: 'siang/sore (PM)' }
    ),
    makeKanji(
      'kj-mae',
      '前',
      'sebelum / depan',
      'ゼン',
      'まえ',
      { ja: '名前', reading: 'なまえ', romaji: 'namae', meaning: 'nama' },
      { ja: '午前', reading: 'ごぜん', romaji: 'gozen', meaning: 'sebelum tengah hari (AM)' }
    ),
    makeKanji(
      'kj-ato',
      '後',
      'sesudah / belakang',
      'ゴ / コウ',
      'あと / うし(ろ)',
      { ja: '午後', reading: 'ごご', romaji: 'gogo', meaning: 'sesudah tengah hari (PM)' },
      { ja: '後ろ', reading: 'うしろ', romaji: 'ushiro', meaning: 'belakang' }
    ),
  ],

  // Keluarga, Orang & Bagian Tubuh (t3-2 / Bab 4.1) — +7
  't3-2': [
    makeKanji(
      'kj-tomo',
      '友',
      'teman',
      'ユウ',
      'とも',
      { ja: '友達', reading: 'ともだち', romaji: 'tomodachi', meaning: 'teman' },
      { ja: '友人', reading: 'ゆうじん', romaji: 'yūjin', meaning: 'sahabat / kenalan' }
    ),
    makeKanji(
      'kj-na',
      '名',
      'nama',
      'メイ / ミョウ',
      'な',
      { ja: '名前', reading: 'なまえ', romaji: 'namae', meaning: 'nama' },
      { ja: '有名', reading: 'ゆうめい', romaji: 'yūmei', meaning: 'terkenal' }
    ),
    makeKanji(
      'kj-me',
      '目',
      'mata',
      'モク',
      'め',
      { ja: '目', reading: 'め', romaji: 'me', meaning: 'mata' },
      { ja: '一日目', reading: 'いちにちめ', romaji: 'ichinichime', meaning: 'hari pertama' }
    ),
    makeKanji(
      'kj-mimi',
      '耳',
      'telinga',
      'ジ',
      'みみ',
      { ja: '耳', reading: 'みみ', romaji: 'mimi', meaning: 'telinga' },
      { ja: '両耳', reading: 'りょうみみ', romaji: 'ryōmimi', meaning: 'kedua telinga' }
    ),
    makeKanji(
      'kj-kuchi',
      '口',
      'mulut / pintu',
      'コウ / ク',
      'くち',
      { ja: '入口', reading: 'いりぐち', romaji: 'iriguchi', meaning: 'pintu masuk' },
      { ja: '出口', reading: 'でぐち', romaji: 'deguchi', meaning: 'pintu keluar' }
    ),
    makeKanji(
      'kj-te',
      '手',
      'tangan',
      'シュ',
      'て',
      { ja: '手紙', reading: 'てがみ', romaji: 'tegami', meaning: 'surat' },
      { ja: '上手', reading: 'じょうず', romaji: 'jōzu', meaning: 'pandai / mahir' }
    ),
    makeKanji(
      'kj-ashi',
      '足',
      'kaki / cukup',
      'ソク',
      'あし / た(りる)',
      { ja: '足', reading: 'あし', romaji: 'ashi', meaning: 'kaki' },
      { ja: '一足', reading: 'いっそく', romaji: 'issoku', meaning: 'sepasang sepatu' }
    ),
  ],

  // Arah, Tempat, Negara & Sekolah (t3-4 / Bab 4.2) — +4
  't3-4': [
    makeKanji(
      'kj-michi',
      '道',
      'jalan',
      'ドウ',
      'みち',
      { ja: '道', reading: 'みち', romaji: 'michi', meaning: 'jalan' },
      { ja: '北海道', reading: 'ほっかいどう', romaji: 'Hokkaidō', meaning: 'Hokkaido' }
    ),
    makeKanji(
      'kj-kuni',
      '国',
      'negara',
      'コク',
      'くに',
      { ja: '外国', reading: 'がいこく', romaji: 'gaikoku', meaning: 'luar negeri' },
      { ja: '中国', reading: 'ちゅうごく', romaji: 'Chūgoku', meaning: 'Tiongkok' }
    ),
    makeKanji(
      'kj-gaku',
      '学',
      'belajar / sekolah',
      'ガク',
      'まな(ぶ)',
      { ja: '学生', reading: 'がくせい', romaji: 'gakusei', meaning: 'pelajar / mahasiswa' },
      { ja: '学校', reading: 'がっこう', romaji: 'gakkō', meaning: 'sekolah' }
    ),
    makeKanji(
      'kj-sei',
      '生',
      'hidup / lahir',
      'セイ / ショウ',
      'い(きる) / う(まれる)',
      { ja: '先生', reading: 'せんせい', romaji: 'sensei', meaning: 'guru' },
      { ja: '誕生日', reading: 'たんじょうび', romaji: 'tanjōbi', meaning: 'hari ulang tahun' }
    ),
  ],

  // Benda Sehari-hari & Alam (t3-5 / Bab 4.3) — +2
  't3-5': [
    makeKanji(
      'kj-ten',
      '天',
      'langit / surga',
      'テン',
      'あめ / あま',
      { ja: '天気', reading: 'てんき', romaji: 'tenki', meaning: 'cuaca' },
      { ja: '天ぷら', reading: 'てんぷら', romaji: 'tenpura', meaning: 'tempura' }
    ),
    makeKanji(
      'kj-ki',
      '気',
      'semangat / udara',
      'キ / ケ',
      '—',
      { ja: '元気', reading: 'げんき', romaji: 'genki', meaning: 'sehat / bersemangat' },
      { ja: '電気', reading: 'でんき', romaji: 'denki', meaning: 'listrik / lampu' }
    ),
  ],

  // Kata Sifat & Warna Dasar N5 (t3-6 / Bab 4.4) — +3
  't3-6': [
    makeKanji(
      'kj-kuro',
      '黒',
      'hitam',
      'コク',
      'くろ / くろ(い)',
      { ja: '黒い', reading: 'くろい', romaji: 'kuroi', meaning: 'berwarna hitam' },
      { ja: '黒板', reading: 'こくばん', romaji: 'kokuban', meaning: 'papan tulis' }
    ),
    makeKanji(
      'kj-aka',
      '赤',
      'merah',
      'セキ',
      'あか / あか(い)',
      { ja: '赤い', reading: 'あかい', romaji: 'akai', meaning: 'berwarna merah' },
      { ja: '赤ちゃん', reading: 'あかちゃん', romaji: 'akachan', meaning: 'bayi' }
    ),
    makeKanji(
      'kj-ao',
      '青',
      'biru',
      'セイ',
      'あお / あお(い)',
      { ja: '青い', reading: 'あおい', romaji: 'aoi', meaning: 'berwarna biru' },
      { ja: '青空', reading: 'あおぞら', romaji: 'aozora', meaning: 'langit biru' }
    ),
  ],
};

/**
 * Bab 4.5 (t4-kanji-verbs): 12 core N5 action-verb Kanji completing 103 total official N5 Kanji.
 */
export const KANJI_VERBS_LESSON: Lesson = {
  id: 't4-kanji-verbs',
  code: '4.5',
  title: 'Kanji Kata Kerja Dasar N5',
  subtitle: '12 Kanji aktivitas harian paling penting (melihat, mendengar, pergi, makan, minum, membaca, dll.) dengan 2 contoh gabungan per huruf.',
  isReady: true,
  estimatedMinutes: 20,
  scopeNote: 'Melengkapi total 103 Kanji dasar standar JLPT N5 di kurikulum dan Referensi Cepat.',
  core_items: [
    makeKanji(
      'kj-mi',
      '見',
      'melihat',
      'ケン',
      'み(る)',
      { ja: '見る', reading: 'みる', romaji: 'miru', meaning: 'melihat / menonton' },
      { ja: '見学', reading: 'けんがく', romaji: 'kengaku', meaning: 'kunjungan belajar' }
    ),
    makeKanji(
      'kj-ki2',
      '聞',
      'mendengar / bertanya',
      'ブン / モン',
      'き(く)',
      { ja: '聞く', reading: 'きく', romaji: 'kiku', meaning: 'mendengar / bertanya' },
      { ja: '新聞', reading: 'しんぶん', romaji: 'shinbun', meaning: 'koran' }
    ),
    makeKanji(
      'kj-i',
      '行',
      'pergi',
      'コウ / ギョウ',
      'い(く) / おこな(う)',
      { ja: '行く', reading: 'いく', romaji: 'iku', meaning: 'pergi' },
      { ja: '銀行', reading: 'ぎんこう', romaji: 'ginkō', meaning: 'bank' }
    ),
    makeKanji(
      'kj-kaeri',
      '帰',
      'pulang',
      'キ',
      'かえ(る)',
      { ja: '帰る', reading: 'かえる', romaji: 'kaeru', meaning: 'pulang' },
      { ja: '帰国', reading: 'きこく', romaji: 'kikoku', meaning: 'pulang ke negara asal' }
    ),
    makeKanji(
      'kj-tabe',
      '食',
      'makan',
      'ショク',
      'た(べる)',
      { ja: '食べる', reading: 'たべる', romaji: 'taberu', meaning: 'makan' },
      { ja: '食事', reading: 'しょくじ', romaji: 'shokuji', meaning: 'makan / santapan' }
    ),
    makeKanji(
      'kj-nomi',
      '飲',
      'minum',
      'イン',
      'の(む)',
      { ja: '飲む', reading: 'のむ', romaji: 'nomu', meaning: 'minum' },
      { ja: '飲み物', reading: 'のみもの', romaji: 'nomimono', meaning: 'minuman' }
    ),
    makeKanji(
      'kj-kai',
      '買',
      'membeli',
      'バイ',
      'か(う)',
      { ja: '買う', reading: 'かう', romaji: 'kau', meaning: 'membeli' },
      { ja: '買い物', reading: 'かいもの', romaji: 'kaimono', meaning: 'berbelanja' }
    ),
    makeKanji(
      'kj-yo',
      '読',
      'membaca',
      'ドク',
      'よ(む)',
      { ja: '読む', reading: 'よむ', romaji: 'yomu', meaning: 'membaca' },
      { ja: '読書', reading: 'どくしょ', romaji: 'dokusho', meaning: 'kegiatan membaca buku' }
    ),
    makeKanji(
      'kj-hana',
      '話',
      'berbicara / cerita',
      'ワ',
      'はな(す) / はなし',
      { ja: '話す', reading: 'はなす', romaji: 'hanasu', meaning: 'berbicara' },
      { ja: '電話', reading: 'でんわ', romaji: 'denwa', meaning: 'telepon' }
    ),
    makeKanji(
      'kj-yasu',
      '休',
      'beristirahat / libur',
      'キュウ',
      'やす(む)',
      { ja: '休む', reading: 'やすむ', romaji: 'yasumu', meaning: 'istirahat / libur' },
      { ja: '休み', reading: 'やすみ', romaji: 'yasumi', meaning: 'hari libur / istirahat' }
    ),
    makeKanji(
      'kj-hai',
      '入',
      'masuk / memasukkan',
      'ニュウ',
      'はい(る) / い(れる)',
      { ja: '入る', reading: 'はいる', romaji: 'hairu', meaning: 'masuk' },
      { ja: '入口', reading: 'いりぐち', romaji: 'iriguchi', meaning: 'pintu masuk' }
    ),
    makeKanji(
      'kj-de',
      '出',
      'keluar / mengeluarkan',
      'シュツ',
      'で(る) / だ(す)',
      { ja: '出る', reading: 'でる', romaji: 'deru', meaning: 'keluar' },
      { ja: '出口', reading: 'でぐち', romaji: 'deguchi', meaning: 'pintu keluar' }
    ),
  ],
  mandatory_vocab: [
    {
      id: 'v-kjv-1',
      word: '銀行',
      reading: 'ぎんこう',
      romaji: 'ginkō',
      meaning: 'bank',
      category: 'Kanji Kata Kerja',
      audioText: 'ぎんこう',
      hasKanji: true,
    },
    {
      id: 'v-kjv-2',
      word: '新聞',
      reading: 'しんぶん',
      romaji: 'shinbun',
      meaning: 'koran',
      category: 'Kanji Kata Kerja',
      audioText: 'しんぶん',
      hasKanji: true,
    },
    {
      id: 'v-kjv-3',
      word: '電話',
      reading: 'でんわ',
      romaji: 'denwa',
      meaning: 'telepon',
      category: 'Kanji Kata Kerja',
      audioText: 'でんわ',
      hasKanji: true,
    },
    {
      id: 'v-kjv-4',
      word: '入口',
      reading: 'いりぐち',
      romaji: 'iriguchi',
      meaning: 'pintu masuk',
      category: 'Kanji Kata Kerja',
      audioText: 'いりぐち',
      hasKanji: true,
    },
    {
      id: 'v-kjv-5',
      word: '出口',
      reading: 'でぐち',
      romaji: 'deguchi',
      meaning: 'pintu keluar',
      category: 'Kanji Kata Kerja',
      audioText: 'でぐち',
      hasKanji: true,
    },
    {
      id: 'v-kjv-6',
      word: '食事',
      reading: 'しょくじ',
      romaji: 'shokuji',
      meaning: 'santapan / makan bersama',
      category: 'Kanji Kata Kerja',
      audioText: 'しょくじ',
      hasKanji: true,
    },
    {
      id: 'v-kjv-7',
      word: '読書',
      reading: 'どくしょ',
      romaji: 'dokusho',
      meaning: 'membaca buku (kegiatan)',
      category: 'Kanji Kata Kerja',
      audioText: 'どくしょ',
      hasKanji: true,
    },
    {
      id: 'v-kjv-8',
      word: '帰国',
      reading: 'きこく',
      romaji: 'kikoku',
      meaning: 'pulang ke negara asal',
      category: 'Kanji Kata Kerja',
      audioText: 'きこく',
      hasKanji: true,
    },
    {
      id: 'v-kjv-9',
      word: '見学',
      reading: 'けんがく',
      romaji: 'kengaku',
      meaning: 'kunjungan studi',
      category: 'Kanji Kata Kerja',
      audioText: 'けんがく',
      hasKanji: true,
    },
    {
      id: 'v-kjv-10',
      word: '休み',
      reading: 'やすみ',
      romaji: 'yasumi',
      meaning: 'istirahat / hari libur',
      category: 'Kanji Kata Kerja',
      audioText: 'やすみ',
      hasKanji: true,
    },
  ],
  quiz_questions: [
    {
      id: 'q-kjv-1',
      prompt: 'Apa cara baca gabungan Kanji berikut?',
      japaneseStimulus: '銀行',
      audioText: 'ぎんこう',
      topic: 'Bacaan Kanji',
      options: ['ぎんこう', 'ぎんく', 'いんこう', 'かねこう'],
      correctIndex: 0,
      explanation: '銀 (gin) + 行 (kō) dibaca ぎんこう dan berarti bank.',
    },
    {
      id: 'q-kjv-2',
      prompt: 'Apa arti dari 「新聞」?',
      japaneseStimulus: '新聞',
      audioText: 'しんぶん',
      topic: 'Arti Kanji',
      options: ['Koran', 'Telepon', 'Pintu masuk', 'Perpustakaan'],
      correctIndex: 0,
      explanation: '新 (baru) + 聞 (dengar) dibaca しんぶん (koran).',
    },
    {
      id: 'q-kjv-3',
      prompt: 'Gabungan Kanji untuk "pintu keluar" adalah...',
      topic: 'Kanji Aksi',
      options: ['出口', '入口', '電話', '食事'],
      correctIndex: 0,
      explanation: '出 (keluar) + 口 (mulut/pintu) = 出口 (でぐち).',
    },
    {
      id: 'q-kjv-4',
      prompt: 'Bagaimana cara membaca 「電話」?',
      japaneseStimulus: '電話',
      audioText: 'でんわ',
      topic: 'Bacaan Kanji',
      options: ['でんわ', 'でんばなし', 'てんわ', 'でんか'],
      correctIndex: 0,
      explanation: '電 (listrik) + 話 (bicara) dibaca でんわ (telepon).',
    },
    {
      id: 'q-kjv-5',
      prompt: 'Kanji 「休む」 berarti...',
      japaneseStimulus: '休む',
      audioText: 'やすむ',
      topic: 'Kanji Kata Kerja',
      options: ['Beristirahat / libur', 'Makan', 'Membaca', 'Membeli'],
      correctIndex: 0,
      explanation: '休む (やすむ) berarti istirahat atau libur.',
    },
    {
      id: 'q-kjv-6',
      prompt: 'Apa cara baca 「帰る」?',
      japaneseStimulus: '帰る',
      audioText: 'かえる',
      topic: 'Bacaan Kanji',
      options: ['かえる', 'はいる', 'おきる', 'ねる'],
      correctIndex: 0,
      explanation: '帰る (かえる) berarti pulang.',
    },
    {
      id: 'q-kjv-7',
      prompt: 'Kanji untuk kata kerja "membeli" (かう) adalah...',
      topic: 'Kanji Kata Kerja',
      options: ['買う', '読む', '飲む', '見る'],
      correctIndex: 0,
      explanation: '買う dibaca かう dan berarti membeli.',
    },
    {
      id: 'q-kjv-8',
      prompt: 'Apa arti dari 「食事」?',
      japaneseStimulus: '食事',
      audioText: 'しょくじ',
      topic: 'Arti Kanji',
      options: ['Santapan / kegiatan makan', 'Kunjungan belajar', 'Pulang kampung', 'Minuman'],
      correctIndex: 0,
      explanation: '食事 (しょくじ) berarti makan atau santapan.',
    },
  ],
};
