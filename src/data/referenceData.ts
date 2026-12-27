export interface KanaCell {
  char: string;
  romaji: string;
  audioText: string;
  tip?: string;
}

export interface KanaRow {
  label: string;
  cells: Array<KanaCell | null>;
}

const cell = (char: string, romaji: string, tip?: string): KanaCell => ({
  char,
  romaji,
  audioText: char,
  tip,
});

export const HIRAGANA_GOJUON: KanaRow[] = [
  { label: 'Vokal', cells: [cell('あ', 'a'), cell('い', 'i'), cell('う', 'u'), cell('え', 'e'), cell('お', 'o')] },
  { label: 'K', cells: [cell('か', 'ka'), cell('き', 'ki'), cell('く', 'ku'), cell('け', 'ke'), cell('こ', 'ko')] },
  { label: 'S', cells: [cell('さ', 'sa'), cell('し', 'shi', 'Dibaca lembut "shi"'), cell('す', 'su'), cell('せ', 'se'), cell('そ', 'so')] },
  { label: 'T', cells: [cell('た', 'ta'), cell('ち', 'chi'), cell('つ', 'tsu'), cell('て', 'te'), cell('と', 'to')] },
  { label: 'N', cells: [cell('な', 'na'), cell('に', 'ni'), cell('ぬ', 'nu'), cell('ね', 'ne'), cell('の', 'no')] },
  { label: 'H', cells: [cell('は', 'ha / wa', 'Partikel dibaca "wa"'), cell('ひ', 'hi'), cell('ふ', 'fu'), cell('へ', 'he / e', 'Partikel dibaca "e"'), cell('ほ', 'ho')] },
  { label: 'M', cells: [cell('ま', 'ma'), cell('み', 'mi'), cell('む', 'mu'), cell('め', 'me'), cell('も', 'mo')] },
  { label: 'Y', cells: [cell('や', 'ya'), null, cell('ゆ', 'yu'), null, cell('よ', 'yo')] },
  { label: 'R', cells: [cell('ら', 'ra'), cell('り', 'ri'), cell('る', 'ru'), cell('れ', 're'), cell('ろ', 'ro')] },
  { label: 'W', cells: [cell('わ', 'wa'), null, null, null, cell('を', 'o (wo)', 'Partikel objek dibaca "o"')] },
  { label: 'N', cells: [cell('ん', 'n', 'Konsonan sengau 1 ketukan'), null, null, null, null] },
];

export const HIRAGANA_DAKUTEN: KanaRow[] = [
  { label: 'G', cells: [cell('が', 'ga'), cell('ぎ', 'gi'), cell('ぐ', 'gu'), cell('げ', 'ge'), cell('ご', 'go')] },
  { label: 'Z', cells: [cell('ざ', 'za'), cell('じ', 'ji'), cell('ず', 'zu'), cell('ぜ', 'ze'), cell('ぞ', 'zo')] },
  { label: 'D', cells: [cell('だ', 'da'), cell('ぢ', 'ji (di)'), cell('づ', 'zu (du)'), cell('で', 'de'), cell('ど', 'do')] },
  { label: 'B', cells: [cell('ば', 'ba'), cell('び', 'bi'), cell('ぶ', 'bu'), cell('べ', 'be'), cell('ぼ', 'bo')] },
];

export const HIRAGANA_HANDAKUTEN: KanaRow[] = [
  { label: 'P', cells: [cell('ぱ', 'pa'), cell('ぴ', 'pi'), cell('ぷ', 'pu'), cell('ぺ', 'pe'), cell('ぽ', 'po')] },
];

export const HIRAGANA_YOON: KanaRow[] = [
  { label: 'KY', cells: [cell('きゃ', 'kya'), cell('きゅ', 'kyu'), cell('きょ', 'kyo')] },
  { label: 'SH', cells: [cell('しゃ', 'sha'), cell('しゅ', 'shu'), cell('しょ', 'sho')] },
  { label: 'CH', cells: [cell('ちゃ', 'cha'), cell('ちゅ', 'chu'), cell('ちょ', 'cho')] },
  { label: 'NY', cells: [cell('にゃ', 'nya'), cell('にゅ', 'nyu'), cell('にょ', 'nyo')] },
  { label: 'HY', cells: [cell('ひゃ', 'hya'), cell('ひゅ', 'hyu'), cell('ひょ', 'hyo')] },
  { label: 'MY', cells: [cell('みゃ', 'mya'), cell('みゅ', 'myu'), cell('みょ', 'myo')] },
  { label: 'RY', cells: [cell('りゃ', 'rya'), cell('りゅ', 'ryu'), cell('りょ', 'ryo')] },
  { label: 'GY', cells: [cell('ぎゃ', 'gya'), cell('ぎゅ', 'gyu'), cell('ぎょ', 'gyo')] },
  { label: 'J', cells: [cell('じゃ', 'ja'), cell('じゅ', 'ju'), cell('じょ', 'jo')] },
  { label: 'BY', cells: [cell('びゃ', 'bya'), cell('びゅ', 'byu'), cell('びょ', 'byo')] },
  { label: 'PY', cells: [cell('ぴゃ', 'pya'), cell('ぴゅ', 'pyu'), cell('ぴょ', 'pyo')] },
];

export const KATAKANA_GOJUON: KanaRow[] = [
  { label: 'Vokal', cells: [cell('ア', 'a'), cell('イ', 'i'), cell('ウ', 'u'), cell('エ', 'e'), cell('オ', 'o')] },
  { label: 'K', cells: [cell('カ', 'ka'), cell('キ', 'ki'), cell('ク', 'ku'), cell('ケ', 'ke'), cell('コ', 'ko')] },
  { label: 'S', cells: [cell('サ', 'sa'), cell('シ', 'shi', 'Garis miring ke atas'), cell('ス', 'su'), cell('セ', 'se'), cell('ソ', 'so', 'Garis tegak ke bawah')] },
  { label: 'T', cells: [cell('タ', 'ta'), cell('チ', 'chi'), cell('ツ', 'tsu', '2 garis di atas'), cell('テ', 'te'), cell('ト', 'to')] },
  { label: 'N', cells: [cell('ナ', 'na'), cell('ニ', 'ni'), cell('ヌ', 'nu'), cell('ネ', 'ne'), cell('ノ', 'no')] },
  { label: 'H', cells: [cell('ハ', 'ha'), cell('ヒ', 'hi'), cell('フ', 'fu'), cell('ヘ', 'he'), cell('ホ', 'ho')] },
  { label: 'M', cells: [cell('マ', 'ma'), cell('ミ', 'mi'), cell('ム', 'mu'), cell('メ', 'me'), cell('モ', 'mo')] },
  { label: 'Y', cells: [cell('ヤ', 'ya'), null, cell('ユ', 'yu'), null, cell('ヨ', 'yo')] },
  { label: 'R', cells: [cell('ラ', 'ra'), cell('リ', 'ri'), cell('ル', 'ru'), cell('レ', 're'), cell('ロ', 'ro')] },
  { label: 'W', cells: [cell('ワ', 'wa'), null, null, null, cell('ヲ', 'o (wo)')] },
  { label: 'N', cells: [cell('ン', 'n', 'Garis bawah mendatar'), null, null, null, null] },
];

export const KATAKANA_DAKUTEN: KanaRow[] = [
  { label: 'G', cells: [cell('ガ', 'ga'), cell('ギ', 'gi'), cell('グ', 'gu'), cell('ゲ', 'ge'), cell('ゴ', 'go')] },
  { label: 'Z', cells: [cell('ザ', 'za'), cell('ジ', 'ji'), cell('ズ', 'zu'), cell('ゼ', 'ze'), cell('ゾ', 'zo')] },
  { label: 'D', cells: [cell('ダ', 'da'), cell('ヂ', 'ji (di)'), cell('ヅ', 'zu (du)'), cell('デ', 'de'), cell('ド', 'do')] },
  { label: 'B', cells: [cell('バ', 'ba'), cell('ビ', 'bi'), cell('ブ', 'bu'), cell('ベ', 'be'), cell('ボ', 'bo')] },
];

export const KATAKANA_HANDAKUTEN: KanaRow[] = [
  { label: 'P', cells: [cell('パ', 'pa'), cell('ピ', 'pi'), cell('プ', 'pu'), cell('ペ', 'pe'), cell('ポ', 'po')] },
];

export const KATAKANA_YOON: KanaRow[] = [
  { label: 'KY', cells: [cell('キャ', 'kya'), cell('キュ', 'kyu'), cell('キョ', 'kyo')] },
  { label: 'SH', cells: [cell('シャ', 'sha'), cell('シュ', 'shu'), cell('ショ', 'sho')] },
  { label: 'CH', cells: [cell('チャ', 'cha'), cell('チュ', 'chu'), cell('チョ', 'cho')] },
  { label: 'NY', cells: [cell('ニャ', 'nya'), cell('ニュ', 'nyu'), cell('ニョ', 'nyo')] },
  { label: 'HY', cells: [cell('ヒャ', 'hya'), cell('ヒュ', 'hyu'), cell('ヒョ', 'hyo')] },
  { label: 'MY', cells: [cell('ミャ', 'mya'), cell('ミュ', 'myu'), cell('ミョ', 'myo')] },
  { label: 'RY', cells: [cell('リャ', 'rya'), cell('リュ', 'ryu'), cell('リョ', 'ryo')] },
  { label: 'GY', cells: [cell('ギャ', 'gya'), cell('ギュ', 'gyu'), cell('ギョ', 'gyo')] },
  { label: 'J', cells: [cell('ジャ', 'ja'), cell('ジュ', 'ju'), cell('ジョ', 'jo')] },
  { label: 'BY', cells: [cell('ビャ', 'bya'), cell('ビュ', 'byu'), cell('ビョ', 'byo')] },
  { label: 'PY', cells: [cell('ピャ', 'pya'), cell('ピュ', 'pyu'), cell('ピョ', 'pyo')] },
];

export const KATAKANA_CHOON_EXAMPLES = [
  { word: 'コーヒー', romaji: 'kōhī', meaning: 'kopi', note: 'Dua vokal panjang (ō dan ī)' },
  { word: 'ラーメン', romaji: 'rāmen', meaning: 'ramen', note: 'Memanjangkan bunyi "a"' },
  { word: 'ケーキ', romaji: 'kēki', meaning: 'kue', note: 'Memanjangkan bunyi "e"' },
  { word: 'タクシー', romaji: 'takushī', meaning: 'taksi', note: 'Memanjangkan bunyi "i"' },
  { word: 'スーパー', romaji: 'sūpā', meaning: 'supermarket', note: 'Dua vokal panjang (ū dan ā)' },
  { word: 'ビール', romaji: 'bīru', meaning: 'bir', note: 'Berbeda dengan ビル (gedung)' },
];

export interface RefItem {
  key: string;
  ja: string;
  reading: string;
  romaji: string;
  irregular?: boolean;
  note?: string;
}

export const BASIC_NUMBERS: RefItem[] = [
  { key: '0', ja: '〇 / ゼロ', reading: 'ぜろ / れい', romaji: 'zero / rei' },
  { key: '1', ja: '一', reading: 'いち', romaji: 'ichi' },
  { key: '2', ja: '二', reading: 'に', romaji: 'ni' },
  { key: '3', ja: '三', reading: 'さん', romaji: 'san' },
  { key: '4', ja: '四', reading: 'よん / し', romaji: 'yon / shi', irregular: true },
  { key: '5', ja: '五', reading: 'ご', romaji: 'go' },
  { key: '6', ja: '六', reading: 'ろく', romaji: 'roku' },
  { key: '7', ja: '七', reading: 'なな / しち', romaji: 'nana / shichi', irregular: true },
  { key: '8', ja: '八', reading: 'はち', romaji: 'hachi' },
  { key: '9', ja: '九', reading: 'きゅう / く', romaji: 'kyū / ku', irregular: true },
  { key: '10', ja: '十', reading: 'じゅう', romaji: 'jū' },
  { key: '20', ja: '二十', reading: 'にじゅう', romaji: 'nijū' },
  { key: '100', ja: '百', reading: 'ひゃく', romaji: 'hyaku' },
  { key: '300', ja: '三百', reading: 'さんびゃく', romaji: 'sanbyaku', irregular: true, note: 'h → b' },
  { key: '600', ja: '六百', reading: 'ろっぴゃく', romaji: 'roppyaku', irregular: true, note: 'っ + p' },
  { key: '800', ja: '八百', reading: 'はっぴゃく', romaji: 'happyaku', irregular: true, note: 'っ + p' },
  { key: '1.000', ja: '千', reading: 'せん', romaji: 'sen' },
  { key: '3.000', ja: '三千', reading: 'さんぜん', romaji: 'sanzen', irregular: true, note: 's → z' },
  { key: '8.000', ja: '八千', reading: 'はっせん', romaji: 'hassen', irregular: true, note: 'っ + s' },
  { key: '10.000', ja: '一万', reading: 'いちまん', romaji: 'ichiman', note: 'Satuan baru man (4 nol)' },
  { key: '50.000', ja: '五万', reading: 'ごまん', romaji: 'goman' },
  { key: '100.000', ja: '十万', reading: 'じゅうまん', romaji: 'jūman' },
];

export const HOURS_REF: RefItem[] = [
  { key: '1:00', ja: '一時', reading: 'いちじ', romaji: 'ichiji' },
  { key: '2:00', ja: '二時', reading: 'にじ', romaji: 'niji' },
  { key: '3:00', ja: '三時', reading: 'さんじ', romaji: 'sanji' },
  { key: '4:00', ja: '四時', reading: 'よじ', romaji: 'yoji', irregular: true, note: 'Bukan yonji/shiji' },
  { key: '5:00', ja: '五時', reading: 'ごじ', romaji: 'goji' },
  { key: '6:00', ja: '六時', reading: 'ろくじ', romaji: 'rokuji' },
  { key: '7:00', ja: '七時', reading: 'しちじ', romaji: 'shichiji', irregular: true, note: 'Bukan nanaji' },
  { key: '8:00', ja: '八時', reading: 'はちじ', romaji: 'hachiji' },
  { key: '9:00', ja: '九時', reading: 'くじ', romaji: 'kuji', irregular: true, note: 'Bukan kyūji' },
  { key: '10:00', ja: '十時', reading: 'じゅうじ', romaji: 'jūji' },
  { key: '11:00', ja: '十一時', reading: 'じゅういちじ', romaji: 'jūichiji' },
  { key: '12:00', ja: '十二時', reading: 'じゅうにじ', romaji: 'jūniji' },
];

export const MINUTES_REF: RefItem[] = [
  { key: '1 mnt', ja: '一分', reading: 'いっぷん', romaji: 'ippun', irregular: true },
  { key: '2 mnt', ja: '二分', reading: 'にふん', romaji: 'nifun' },
  { key: '3 mnt', ja: '三分', reading: 'さんぷん', romaji: 'sanpun', irregular: true },
  { key: '4 mnt', ja: '四分', reading: 'よんぷん', romaji: 'yonpun', irregular: true },
  { key: '5 mnt', ja: '五分', reading: 'ごふん', romaji: 'gofun' },
  { key: '6 mnt', ja: '六分', reading: 'ろっぷん', romaji: 'roppun', irregular: true },
  { key: '7 mnt', ja: '七分', reading: 'ななふん', romaji: 'nanafun' },
  { key: '8 mnt', ja: '八分', reading: 'はっぷん', romaji: 'happun', irregular: true },
  { key: '9 mnt', ja: '九分', reading: 'きゅうふん', romaji: 'kyūfun' },
  { key: '10 mnt', ja: '十分', reading: 'じゅっぷん', romaji: 'juppun', irregular: true },
  { key: '15 mnt', ja: '十五分', reading: 'じゅうごふん', romaji: 'jūgofun' },
  { key: '30 mnt', ja: '三十分 / 半', reading: 'さんじゅっぷん / はん', romaji: 'sanjuppun / han', note: 'han = setengah' },
];

export const DAYS_OF_WEEK_REF: RefItem[] = [
  { key: 'Senin', ja: '月曜日', reading: 'げつようび', romaji: 'getsuyōbi' },
  { key: 'Selasa', ja: '火曜日', reading: 'かようび', romaji: 'kayōbi' },
  { key: 'Rabu', ja: '水曜日', reading: 'すいようび', romaji: 'suiyōbi' },
  { key: 'Kamis', ja: '木曜日', reading: 'もくようび', romaji: 'mokuyōbi' },
  { key: 'Jumat', ja: '金曜日', reading: 'きんようび', romaji: 'kin’yōbi' },
  { key: 'Sabtu', ja: '土曜日', reading: 'どようび', romaji: 'doyōbi' },
  { key: 'Minggu', ja: '日曜日', reading: 'にちようび', romaji: 'nichiyōbi' },
];

export const MONTHS_REF: RefItem[] = [
  { key: 'Jan', ja: '一月', reading: 'いちがつ', romaji: 'ichigatsu' },
  { key: 'Feb', ja: '二月', reading: 'にがつ', romaji: 'nigatsu' },
  { key: 'Mar', ja: '三月', reading: 'さんがつ', romaji: 'sangatsu' },
  { key: 'Apr', ja: '四月', reading: 'しがつ', romaji: 'shigatsu', irregular: true },
  { key: 'Mei', ja: '五月', reading: 'ごがつ', romaji: 'gogatsu' },
  { key: 'Jun', ja: '六月', reading: 'ろくがつ', romaji: 'rokugatsu' },
  { key: 'Jul', ja: '七月', reading: 'しちがつ', romaji: 'shichigatsu', irregular: true },
  { key: 'Agu', ja: '八月', reading: 'はちがつ', romaji: 'hachigatsu' },
  { key: 'Sep', ja: '九月', reading: 'くがつ', romaji: 'kugatsu', irregular: true },
  { key: 'Okt', ja: '十月', reading: 'じゅうがつ', romaji: 'jūgatsu' },
  { key: 'Nov', ja: '十一月', reading: 'じゅういちがつ', romaji: 'jūichigatsu' },
  { key: 'Des', ja: '十二月', reading: 'じゅうにがつ', romaji: 'jūnigatsu' },
];

export const DATES_REF: RefItem[] = [
  { key: '1', ja: '一日', reading: 'ついたち', romaji: 'tsuitachi', irregular: true },
  { key: '2', ja: '二日', reading: 'ふつか', romaji: 'futsuka', irregular: true },
  { key: '3', ja: '三日', reading: 'みっか', romaji: 'mikka', irregular: true },
  { key: '4', ja: '四日', reading: 'よっか', romaji: 'yokka', irregular: true },
  { key: '5', ja: '五日', reading: 'いつか', romaji: 'itsuka', irregular: true },
  { key: '6', ja: '六日', reading: 'むいか', romaji: 'muika', irregular: true },
  { key: '7', ja: '七日', reading: 'なのか', romaji: 'nanoka', irregular: true },
  { key: '8', ja: '八日', reading: 'ようか', romaji: 'yōka', irregular: true },
  { key: '9', ja: '九日', reading: 'ここのか', romaji: 'kokonoka', irregular: true },
  { key: '10', ja: '十日', reading: 'とおか', romaji: 'tōka', irregular: true },
  { key: '11', ja: '十一日', reading: 'じゅういちにち', romaji: 'jūichinichi' },
  { key: '12', ja: '十二日', reading: 'じゅうににち', romaji: 'jūninichi' },
  { key: '13', ja: '十三日', reading: 'じゅうさんにち', romaji: 'jūsannichi' },
  { key: '14', ja: '十四日', reading: 'じゅうよっか', romaji: 'jūyokka', irregular: true },
  { key: '15', ja: '十五日', reading: 'じゅうごにち', romaji: 'jūgonichi' },
  { key: '16', ja: '十六日', reading: 'じゅうろくにち', romaji: 'jūrokunichi' },
  { key: '17', ja: '十七日', reading: 'じゅうしちにち', romaji: 'jūshichinichi' },
  { key: '18', ja: '十八日', reading: 'じゅうはちにち', romaji: 'jūhachinichi' },
  { key: '19', ja: '十九日', reading: 'じゅうくにち', romaji: 'jūkunichi' },
  { key: '20', ja: '二十日', reading: 'はつか', romaji: 'hatsuka', irregular: true },
  { key: '21', ja: '二十一日', reading: 'にじゅういちにち', romaji: 'nijūichinichi' },
  { key: '22', ja: '二十二日', reading: 'にじゅうににち', romaji: 'nijūninichi' },
  { key: '23', ja: '二十三日', reading: 'にじゅうさんにち', romaji: 'nijūsannichi' },
  { key: '24', ja: '二十四日', reading: 'にじゅうよっか', romaji: 'nijūyokka', irregular: true },
  { key: '25', ja: '二十五日', reading: 'にじゅうごにち', romaji: 'nijūgonichi' },
  { key: '26', ja: '二十六日', reading: 'にじゅうろくにち', romaji: 'nijūrokunichi' },
  { key: '27', ja: '二十七日', reading: 'にじゅうしちにち', romaji: 'nijūshichinichi' },
  { key: '28', ja: '二十八日', reading: 'にじゅうはちにち', romaji: 'nijūhachinichi' },
  { key: '29', ja: '二十九日', reading: 'にじゅうくにち', romaji: 'nijūkunichi' },
  { key: '30', ja: '三十日', reading: 'さんじゅうにち', romaji: 'sanjūnichi' },
  { key: '31', ja: '三十一日', reading: 'さんじゅういちにち', romaji: 'sanjūichinichi' },
];

export interface VerbConjRow {
  group: string;
  meaning: string;
  masu: string;
  dict: string;
  te: string;
  nai: string;
  ta: string;
}

export const VERB_CONJUGATION_ROWS: VerbConjRow[] = [
  { group: 'Kel. 1 (u/tsu/ru)', meaning: 'membeli', masu: 'かいます', dict: 'かう', te: 'かって', nai: 'かわない', ta: 'かった' },
  { group: 'Kel. 1 (mu/bu/nu)', meaning: 'minum', masu: 'のみます', dict: 'のむ', te: 'のんで', nai: 'のまない', ta: 'のんだ' },
  { group: 'Kel. 1 (ku)', meaning: 'menulis', masu: 'かきます', dict: 'かく', te: 'かいて', nai: 'かかない', ta: 'かいた' },
  { group: 'Kel. 1 (ku pengecualian)', meaning: 'pergi', masu: 'いきます', dict: 'いく', te: 'いって', nai: 'いかない', ta: 'いった' },
  { group: 'Kel. 1 (gu)', meaning: 'berenang', masu: 'およぎます', dict: 'およぐ', te: 'およいで', nai: 'およがない', ta: 'およいだ' },
  { group: 'Kel. 1 (su)', meaning: 'berbicara', masu: 'はなします', dict: 'はなす', te: 'はなして', nai: 'はなさない', ta: 'はなした' },
  { group: 'Kel. 2 (ichidan -eru)', meaning: 'makan', masu: 'たべます', dict: 'たべる', te: 'たべて', nai: 'たべない', ta: 'たべた' },
  { group: 'Kel. 2 (ichidan -iru)', meaning: 'melihat', masu: 'みます', dict: 'みる', te: 'みて', nai: 'みない', ta: 'みた' },
  { group: 'Kel. 3 (tidak beraturan)', meaning: 'melakukan', masu: 'します', dict: 'する', te: 'して', nai: 'しない', ta: 'した' },
  { group: 'Kel. 3 (tidak beraturan)', meaning: 'datang', masu: 'きます', dict: 'くる', te: 'きて', nai: 'こない', ta: 'きた' },
];

export const VERB_RULE_NOTES = [
  {
    title: 'Bentuk -te & -ta (Kelompok 1)',
    body: 'う・つ・る → って/った · む・ぶ・ぬ → んで/んだ · く → いて/いた · ぐ → いで/いだ · す → して/した. Khusus いく menjadi いって/いった.',
  },
  {
    title: 'Bentuk -nai (Negatif Biasa)',
    body: 'Kelompok 1 ubah bunyi vokal i sebelum ます menjadi a lalu + ない (khusus い → わ, mis. かいます → かわない). Kelompok 2 cukup ganti ます → ない.',
  },
  {
    title: 'Bentuk Kamus (Jishokei)',
    body: 'Kelompok 1 ubah vokal i sebelum ます menjadi vokal u (かきます → かく). Kelompok 2 cukup ganti ます → る (たべます → たべる).',
  },
];

export interface AdjConjRow {
  type: string;
  base: string;
  meaning: string;
  positive: string;
  negative: string;
  past: string;
  pastNegative: string;
}

export const ADJ_CONJUGATION_ROWS: AdjConjRow[] = [
  {
    type: 'Kata Sifat -i',
    base: 'たかい',
    meaning: 'mahal / tinggi',
    positive: 'たかいです',
    negative: 'たかくないです',
    past: 'たかかったです',
    pastNegative: 'たかくなかったです',
  },
  {
    type: 'Kata Sifat -i (pengecualian)',
    base: 'いい',
    meaning: 'bagus / baik',
    positive: 'いいです',
    negative: 'よくないです',
    past: 'よかったです',
    pastNegative: 'よくなかったです',
  },
  {
    type: 'Kata Sifat -na',
    base: 'しずか(な)',
    meaning: 'tenang',
    positive: 'しずかです',
    negative: 'しずかじゃありません',
    past: 'しずかでした',
    pastNegative: 'しずかじゃありませんでした',
  },
  {
    type: 'Kata Sifat -na',
    base: 'げんき(な)',
    meaning: 'sehat / ceria',
    positive: 'げんきです',
    negative: 'げんきじゃありません',
    past: 'げんきでした',
    pastNegative: 'げんきじゃありませんでした',
  },
];

export interface SokuonExample {
  word: string;
  romaji: string;
  meaning: string;
  note: string;
}

export const HIRAGANA_SOKUON_EXAMPLES: SokuonExample[] = [
  { word: 'きって', romaji: 'kitte', meaning: 'prangko', note: 'Jeda 1 ketukan sebelum konsonan t' },
  { word: 'がっこう', romaji: 'gakkō', meaning: 'sekolah', note: 'Menggandakan konsonan k' },
  { word: 'ざっし', romaji: 'zasshi', meaning: 'majalah', note: 'Menggandakan konsonan s' },
  { word: 'いっぱい', romaji: 'ippai', meaning: 'penuh / 1 gelas', note: 'Menggandakan konsonan p' },
  { word: 'きっぷ', romaji: 'kippu', meaning: 'tiket', note: 'Jeda sebelum konsonan p' },
  { word: 'もっと', romaji: 'motto', meaning: 'lebih', note: 'Berbeda dengan もと (asal)' },
];

export interface VerbGroupCard {
  group: string;
  label: string;
  identification: string;
  formula: string;
  examples: string;
}

export const VERB_GROUP_CARDS: VerbGroupCard[] = [
  {
    group: 'Golongan I (Godan)',
    label: 'Bunyi vokal -i sebelum ます',
    identification:
      'Semua kata kerja yang bunyi sebelum ます bukan -e dan bukan pengecualian -i (mis. かいます, のみます, かきます, はなします).',
    formula: 'Kamus: vokal i → u · -nai: i → a + ない · -te/-ta: ikuti pola akhiran konsonan.',
    examples: 'かう・のむ・かく・およぐ・はなす・いく',
  },
  {
    group: 'Golongan II (Ichidan)',
    label: 'Berakhiran -e atau -iru/-eru',
    identification:
      'Mayoritas kata kerja berbunyi vokal -e sebelum ます (たべます, ねます) serta sebagian berakhiran -iru (みます, おきます).',
    formula: 'Buang ます lalu langsung tempel: +る (kamus), +て (-te), +ない (-nai), +た (-ta).',
    examples: 'たべる・ねる・みる・おきる・あける',
  },
  {
    group: 'Golongan III (Irregular)',
    label: 'Hanya 2 kata dasar',
    identification:
      'Hanya terdiri dari する (melakukan, termasuk kata benda + します) dan くる (datang). Perlu dihafal karena memiliki pola perubahan tersendiri.',
    formula: 'します → する / して / しない / した · きます → くる / きて / こない / きた.',
    examples: 'する・べんきょうする・くる・もってくる',
  },
];

export interface ParticleRefRow {
  particle: string;
  readAs: string;
  functionText: string;
  exampleJa: string;
  exampleRomaji: string;
  exampleMeaning: string;
  audioText: string;
}

export const PARTICLE_N5_REF: ParticleRefRow[] = [
  {
    particle: 'は',
    readAs: 'wa',
    functionText: 'Menandai topik utama yang sedang dibicarakan dalam kalimat. Ditulis は tetapi dibaca "wa" saat berfungsi sebagai partikel.',
    exampleJa: 'わたしは がくせいです。',
    exampleRomaji: 'Watashi wa gakusei desu.',
    exampleMeaning: 'Saya adalah pelajar.',
    audioText: 'わたしはがくせいです。',
  },
  {
    particle: 'が',
    readAs: 'ga',
    functionText: 'Menandai subjek baru, kata tanya sebagai subjek, atau objek dari kata sifat kesukaan/kemampuan (すき, じょうず, わかります). Juga dipakai untuk menyatakan keberadaan (います/あります).',
    exampleJa: 'にほんごが すきです。',
    exampleRomaji: 'Nihongo ga suki desu.',
    exampleMeaning: 'Saya suka bahasa Jepang.',
    audioText: 'にほんごがすきです。',
  },
  {
    particle: 'を',
    readAs: 'o',
    functionText: 'Menandai objek langsung yang dikenai tindakan kata kerja transitif. Ditulis を tetapi dibaca sama seperti "o".',
    exampleJa: 'みずを のみます。',
    exampleRomaji: 'Mizu o nomimasu.',
    exampleMeaning: 'Minum air.',
    audioText: 'みずをのみます。',
  },
  {
    particle: 'に',
    readAs: 'ni',
    functionText: 'Menandai titik waktu spesifik (jam/hari/tanggal), lokasi keberadaan (います/あります), serta penerima tindakan. Tidak dipakai untuk kata waktu relatif seperti きょう atau あした.',
    exampleJa: '7じに おきます。',
    exampleRomaji: 'Shichiji ni okimasu.',
    exampleMeaning: 'Bangun pada jam 7.',
    audioText: 'しちじにおきます。',
  },
  {
    particle: 'で',
    readAs: 'de',
    functionText: 'Menandai tempat berlangsungnya suatu aktivitas atau sarana/alat yang digunakan (transportasi, bahasa, sumpit). Berbeda dengan に yang menandai keberadaan statis.',
    exampleJa: 'でんしゃで いきます。',
    exampleRomaji: 'Densha de ikimasu.',
    exampleMeaning: 'Pergi naik kereta.',
    audioText: 'でんしゃでいきます。',
  },
  {
    particle: 'へ',
    readAs: 'e',
    functionText: 'Menandai arah tujuan pergerakan pada kata kerja pergi, datang, dan pulang (いきます, きます, かえります). Dibaca "e" saat menjadi partikel.',
    exampleJa: 'がっこうへ いきます。',
    exampleRomaji: 'Gakkō e ikimasu.',
    exampleMeaning: 'Pergi ke sekolah.',
    audioText: 'がっこうへいきます。',
  },
  {
    particle: 'と',
    readAs: 'to',
    functionText: 'Menghubungkan kata benda secara lengkap ("dan") atau menandai rekan dalam suatu kegiatan ("bersama"). Dipakai untuk menyebutkan seluruh daftar benda.',
    exampleJa: 'ともだちと たべます。',
    exampleRomaji: 'Tomodachi to tabemasu.',
    exampleMeaning: 'Makan bersama teman.',
    audioText: 'ともだちとたべます。',
  },
  {
    particle: 'も',
    readAs: 'mo',
    functionText: 'Berarti "juga" ketika suatu fakta sama dengan pernyataan sebelumnya. Menggantikan posisi partikel は, が, atau を secara langsung.',
    exampleJa: 'わたしも がくせいです。',
    exampleRomaji: 'Watashi mo gakusei desu.',
    exampleMeaning: 'Saya juga pelajar.',
    audioText: 'わたしもがくせいです。',
  },
  {
    particle: 'の',
    readAs: 'no',
    functionText: 'Menghubungkan dua kata benda untuk menyatakan kepemilikan, asal, bagian, atau keterangan jenis. Susunan diterjemahkan terbalik dari belakang ke depan.',
    exampleJa: 'これは わたしの ほんです。',
    exampleRomaji: 'Kore wa watashi no hon desu.',
    exampleMeaning: 'Ini adalah buku saya.',
    audioText: 'これはわたしのほんです。',
  },
  {
    particle: 'から',
    readAs: 'kara',
    functionText: 'Menandai titik awal waktu/tempat ("dari / sejak") atau alasan di tengah kalimat ("karena"). Sering dipasangkan dengan まで.',
    exampleJa: '9じから はたらきます。',
    exampleRomaji: 'Kuji kara hatarakimasu.',
    exampleMeaning: 'Bekerja mulai jam 9.',
    audioText: 'くじからはたらきます。',
  },
  {
    particle: 'まで',
    readAs: 'made',
    functionText: 'Menandai batas akhir waktu maupun tempat ("sampai / hingga"). Sering dipakai bersama から untuk menyatakan rentang.',
    exampleJa: '5じまで べんきょうします。',
    exampleRomaji: 'Goji made benkyō shimasu.',
    exampleMeaning: 'Belajar sampai jam 5.',
    audioText: 'ごじまでべんきょうします。',
  },
  {
    particle: 'や',
    readAs: 'ya',
    functionText: 'Menyebutkan beberapa contoh kata benda secara tidak lengkap ("seperti A, B, dan lain-lain"). Sering diikuti kata など di akhir daftar.',
    exampleJa: 'りんごや バナナが あります。',
    exampleRomaji: 'Ringo ya banana ga arimasu.',
    exampleMeaning: 'Ada apel, pisang, dan lainnya.',
    audioText: 'りんごやバナナがあります。',
  },
  {
    particle: 'か',
    readAs: 'ka',
    functionText: 'Mengubah kalimat berita menjadi kalimat tanya sopan jika diletakkan di akhir kalimat. Di antara dua kata benda berarti pilihan ("atau").',
    exampleJa: 'これは なんですか。',
    exampleRomaji: 'Kore wa nan desu ka.',
    exampleMeaning: 'Apakah ini?',
    audioText: 'これはなんですか。',
  },
  {
    particle: 'ね',
    readAs: 'ne',
    functionText: 'Ditaruh di akhir kalimat untuk mencari persetujuan, mengonfirmasi, atau menunjukkan rasa empati ("ya, kan?"). Membuat nada bicara terasa lebih ramah.',
    exampleJa: 'きょうは あついですね。',
    exampleRomaji: 'Kyō wa atsui desu ne.',
    exampleMeaning: 'Hari ini panas, ya.',
    audioText: 'きょうはあついですね。',
  },
  {
    particle: 'よ',
    readAs: 'yo',
    functionText: 'Ditaruh di akhir kalimat untuk memberi tahu informasi baru atau penekanan kepada lawan bicara ("lho / ya"). Dipakai saat pembicara yakin akan infonya.',
    exampleJa: 'この パンは おいしいですよ。',
    exampleRomaji: 'Kono pan wa oishii desu yo.',
    exampleMeaning: 'Roti ini enak, lho.',
    audioText: 'このパンはおいしいですよ。',
  },
];
