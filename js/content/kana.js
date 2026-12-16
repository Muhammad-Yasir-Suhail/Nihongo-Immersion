// Kana tables. Each row: [romaji for a,i,u,e,o columns]
const H = {
  basic: [
    ['', 'あいうえお', 'a i u e o'], ['k', 'かきくけこ', 'ka ki ku ke ko'], ['s', 'さしすせそ', 'sa shi su se so'], ['t', 'たちつてと', 'ta chi tsu te to'],
    ['n', 'なにぬねの', 'na ni nu ne no'], ['h', 'はひふへほ', 'ha hi fu he ho'], ['m', 'まみむめも', 'ma mi mu me mo'], ['y', 'や_ゆ_よ', 'ya _ yu _ yo'],
    ['r', 'らりるれろ', 'ra ri ru re ro'], ['w', 'わ___を', 'wa _ _ _ wo'], ['n', 'ん____', 'n _ _ _ _'],
  ],
  dakuten: [
    ['g', 'がぎぐげご', 'ga gi gu ge go'], ['z', 'ざじずぜぞ', 'za ji zu ze zo'], ['d', 'だぢづでど', 'da ji zu de do'],
    ['b', 'ばびぶべぼ', 'ba bi bu be bo'], ['p', 'ぱぴぷぺぽ', 'pa pi pu pe po'],
  ],
  combo: [
    ['ky', 'きゃ きゅ きょ', 'kya kyu kyo'], ['sh', 'しゃ しゅ しょ', 'sha shu sho'], ['ch', 'ちゃ ちゅ ちょ', 'cha chu cho'], ['ny', 'にゃ にゅ にょ', 'nya nyu nyo'],
    ['hy', 'ひゃ ひゅ ひょ', 'hya hyu hyo'], ['my', 'みゃ みゅ みょ', 'mya myu myo'], ['ry', 'りゃ りゅ りょ', 'rya ryu ryo'], ['gy', 'ぎゃ ぎゅ ぎょ', 'gya gyu gyo'],
    ['j', 'じゃ じゅ じょ', 'ja ju jo'], ['by', 'びゃ びゅ びょ', 'bya byu byo'], ['py', 'ぴゃ ぴゅ ぴょ', 'pya pyu pyo'],
  ],
};
const toKata = s => [...s].map(c => { const x = c.codePointAt(0); return x >= 0x3041 && x <= 0x3096 ? String.fromCodePoint(x + 0x60) : c; }).join('');

function expand(set, kata) {
  return set.map(([key, chars, rom]) => {
    const cs = chars.includes(' ') ? chars.split(' ') : [...chars];
    const rs = rom.split(' ');
    return cs.map((c, i) => c === '_' ? null : { k: kata ? toKata(c) : c, r: rs[i] });
  });
}
export function kanaTable(script, group) { return expand(H[group], script === 'katakana'); }
export function allKana(script) {
  const out = [];
  for (const g of ['basic', 'dakuten', 'combo']) for (const row of kanaTable(script, g)) for (const x of row) if (x) out.push({ ...x, g });
  return out;
}
export const KATAKANA_EXTRA = [
  ['ファ', 'fa'], ['フィ', 'fi'], ['フェ', 'fe'], ['フォ', 'fo'], ['ティ', 'ti'], ['ディ', 'di'], ['トゥ', 'tu'], ['ドゥ', 'du'],
  ['ウィ', 'wi'], ['ウェ', 'we'], ['ウォ', 'wo'], ['ヴァ', 'va'], ['ヴィ', 'vi'], ['ヴ', 'vu'], ['ヴェ', 've'], ['ヴォ', 'vo'],
  ['シェ', 'she'], ['ジェ', 'je'], ['チェ', 'che'], ['ツァ', 'tsa'],
].map(([k, r]) => ({ k, r, g: 'extended' }));

// Memory hooks for the basic hiragana (original mnemonics)
export const HIRA_HINTS = {
  'あ': 'An "a"pple with a stem and a curly body.', 'い': 'Two "ee"ls standing side by side.', 'う': 'A person bending over saying "oo, my back".',
  'え': 'An "e"xotic bird with a long tail.', 'お': 'A golfer with a ball — "oh!" it went in.', 'か': 'A "ka"rate chop with a little extra stroke.',
  'き': 'A "key" with two teeth.', 'く': 'A "cu"ckoo\'s open beak.', 'け': 'A "keg" next to its tap.', 'こ': 'Two "co"ins lying flat.',
  'さ': 'A "sa"murai sign post.', 'し': 'A fish hook — "she" caught a fish.', 'す': 'A "swing" with a loop.', 'せ': '"Se"ll — a stall with a counter.', 'そ': 'A zig-zag "so"wing stitch.',
  'た': '"Ta" — t and a side by side.', 'ち': 'A "chee"rleader with a big belly.', 'つ': 'A "tsu"nami wave.', 'て': 'A "te"nnis racket swing.', 'と': 'A "to"e with a thorn in it.',
  'な': 'A "na"pping person with a knot.', 'に': '"Knee" — a leg next to two lines.', 'ぬ': '"Noo"dles with chopsticks.', 'ね': 'A "ne"ko (cat) with a curly tail.', 'の': 'A "no" sign — a circle with a slash.',
  'は': '"Ha" — a laughing person next to a pole.', 'ひ': 'A big smile — "hee hee".', 'ふ': 'Mount "Fu"ji with clouds.', 'へ': 'A "hey!" pointing roof.', 'ほ': 'A "ho"ly pole with a ladder.',
  'ま': '"Ma"ma with long hair.', 'み': 'The number 21 — "me" at twenty-one.', 'む': 'A "moo"-ing cow face.', 'め': 'An "eye" (me) with a loop.', 'も': 'A fishhook with "mo"re lines.',
  'や': 'A "ya"k with horns.', 'ゆ': 'A "U"-turn fish.', 'よ': 'A "yo"-yo on a string.', 'ら': 'A "ra"bbit sitting.', 'り': '"Ree"ds swaying.',
  'る': 'A "loop" at the end of a road.', 'れ': 'A "re"aching arm with a tail.', 'ろ': 'A "ro"ad without the loop.', 'わ': 'A "wa"sp\'s body.', 'を': 'A man doing "wo"rk with a bent back.', 'ん': 'A lower-case "n".',
};
