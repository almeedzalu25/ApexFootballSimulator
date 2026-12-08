// js/data-generator.js
// Pembangkit Liga Fiksi Prosedural & Deterministik (1.800 Klub, 22-27 Pemain/Klub)
// Dilengkapi 26 Rumpun Toponomik Budaya & Variasi Potongan Nama Deterministik saat Over-Limit

import { PYRAMID_BLUEPRINT, CLUBS_PER_ZONE, REGULAR_WEEKS } from "./pyramid-config.js";
import { slugify } from "./state.js";

export const CULTURAL_GROUPS = [
  {
    id: "anglo-saxon",
    label: "1. Anglo-Saxon",
    first: ["Arthur", "Edward", "Henry", "George", "William", "Thomas", "Alfred", "Edmund", "Harold", "Oliver", "James", "Jack", "Harry", "Liam", "Noah", "Lucas"],
    last: ["Smith", "Taylor", "Wright", "Walker", "Turner", "Cooper", "Ward", "Baker", "Carter", "Parker", "Foster", "Bennett", "Gray", "Brooks", "Hayes", "Reed"],
    sylStart: ["Da", "Ed", "Har", "Wil", "Al", "Bran", "Cor", "Dun", "Fen", "Gar", "Ken", "Nor", "Rad", "Stan", "Thor", "Win"],
    sylMid: ["vid", "ward", "ton", "ford", "ham", "ley", "wood", "well", "by", "don", "wick", "field"],
    sylEnd: ["son", "er", "man", "ly", "ing", "shaw", "ridge", "more", "dale", "croft"],
    placeRoots: ["Oak", "Ash", "King", "Bridge", "North", "West", "Port", "Red", "White", "Iron", "Stone", "Green", "Crown", "River", "Hill", "Mill"],
    placeSuffix: ["United", "Town", "City", "Rovers", "Wanderers", "Athletic", "Albion", "County", "Forest", "Vale"]
  },
  {
    id: "germanik",
    label: "2. Germanik",
    first: ["Lukas", "Leon", "Jonas", "Felix", "Paul", "Maximilian", "Julian", "Moritz", "Florian", "Tobias", "Stefan", "Matthias", "Bastian", "Kai", "Timo", "Niklas"],
    last: ["Muller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker", "Hoffmann", "Schulz", "Koch", "Richter", "Klein", "Wolf", "Neumann", "Braun"],
    sylStart: ["Ad", "Ber", "Diet", "Eber", "Fried", "Ger", "Hart", "Kon", "Lud", "Man", "Rein", "Sieg", "Wal", "Wer", "Wol", "Zim"],
    sylMid: ["hard", "helm", "rich", "wald", "bert", "fried", "mar", "mund", "win", "brecht"],
    sylEnd: ["mann", "er", "stein", "berg", "dorf", "bach", "feld", "haus", "burg", "thal"],
    placeRoots: ["Rhein", "Schwarz", "Adler", "Eisen", "Nord", "Sud", "Berg", "Wald", "Kron", "Stern", "Falken", "Wolf", "Donau", "Elbe", "Main", "Hafen"],
    placeSuffix: ["SV", "Eintracht", "Borussia", "VfB", "FC", "Union", "Fortuna", "Viktoria", "Kickers", "SC"]
  },
  {
    id: "france",
    label: "3. France",
    first: ["Antoine", "Hugo", "Louis", "Gabriel", "Raphael", "Arthur", "Jules", "Lucas", "Mathis", "Nathan", "Theo", "Clement", "Julien", "Maxime", "Romain", "Adrien"],
    last: ["Martin", "Bernard", "Dubois", "Thomas", "Robert", "Richard", "Petit", "Durand", "Leroy", "Moreau", "Simon", "Laurent", "Lefebvre", "Michel", "Garcia", "David"],
    sylStart: ["Bel", "Chau", "Del", "Font", "Gran", "Lau", "Mon", "Perr", "Roch", "Val", "Beau", "Clair", "Mont", "Saint", "Ver", "Cour"],
    sylMid: ["mont", "clair", "ville", "fort", "bois", "val", "lac", "pont", "champ", "tier"],
    sylEnd: ["eau", "ier", "ard", "ais", "et", "on", "ac", "oux", "ay", "el"],
    placeRoots: ["Lumiere", "Soleil", "Azure", "Chateau", "Vallee", "Riviere", "Etoile", "Couronne", "Colline", "Port", "Mer", "Nord", "Sud", "Bourg", "Cote", "Mont"],
    placeSuffix: ["Olympique", "AS", "FC", "Racing", "Stade", "Sporting", "Union", "AC", "ES", "US"]
  },
  {
    id: "iberik",
    label: "4. Iberik",
    first: ["Alejandro", "Mateo", "Carlos", "Javier", "Miguel", "Diego", "Pablo", "Alvaro", "Adrian", "Sergio", "Raul", "Fernando", "Jorge", "Ruben", "Iker", "Marcos"],
    last: ["Garcia", "Rodriguez", "Gonzalez", "Fernandez", "Lopez", "Martinez", "Sanchez", "Perez", "Gomez", "Martin", "Jimenez", "Ruiz", "Hernandez", "Diaz", "Moreno", "Alvarez"],
    sylStart: ["Al", "Bar", "Cas", "Del", "Es", "Fer", "Gran", "Mon", "Nav", "Pal", "Sal", "Tor", "Val", "Zar", "Cor", "San"],
    sylMid: ["monte", "vega", "rio", "sol", "mar", "campo", "sierra", "costa", "villa", "puente"],
    sylEnd: ["ez", "os", "ar", "on", "ado", "ero", "ano", "illa", "al", "or"],
    placeRoots: ["Sol", "Sierra", "Costa", "Valle", "Puerto", "Castillo", "Rio", "Estrella", "Corona", "Norte", "Sur", "Oro", "Plata", "Campo", "Montaña", "Bahia"],
    placeSuffix: ["Real", "Atletico", "Deportivo", "Sporting", "CF", "UD", "CD", "Racing", "Union", "Estrella"]
  },
  {
    id: "nordic",
    label: "5. Nordic",
    first: ["Soren", "Mikkel", "Kasper", "Mads", "Rasmus", "Frederik", "Christian", "Anders", "Henrik", "Jens", "Niels", "Lars", "Sigurd", "Eirik", "Hakon", "Sindre"],
    last: ["Jensen", "Nielsen", "Hansen", "Pedersen", "Andersen", "Christensen", "Larsen", "Sorensen", "Rasmussen", "Jorgensen", "Petersen", "Madsen", "Kristensen", "Olsen", "Thomsen", "Eriksen"],
    sylStart: ["As", "Bjorn", "Dag", "Ein", "Frey", "Gud", "Hal", "Ing", "Jor", "Knut", "Leif", "Od", "Rag", "Sig", "Tor", "Ulf"],
    sylMid: ["bjorn", "stein", "ulf", "gard", "heim", "fjord", "vik", "dal", "lund", "borg"],
    sylEnd: ["sen", "son", "gard", "vik", "by", "rup", "lev", "sted", "holm", "mark"],
    placeRoots: ["Fjord", "Is", "Nord", "Frost", "Ravn", "Ulv", "Storm", "Hav", "Fjell", "Skog", "Lys", "Vinter", "Stein", "Kyst", "Brevik", "Sol"],
    placeSuffix: ["BK", "IF", "FK", "IK", "Boldklub", "FF", "United", "SK", "IL", "GF"]
  },
  {
    id: "skandinavia",
    label: "6. Skandinavia",
    first: ["Viktor", "Emil", "Oscar", "Filip", "Anton", "Axel", "Gustav", "Johan", "Erik", "Karl", "Linus", "Albin", "Isak", "Ludvig", "Sebastian", "Pontus"],
    last: ["Andersson", "Johansson", "Karlsson", "Nilsson", "Eriksson", "Larsson", "Olsson", "Persson", "Svensson", "Gustafsson", "Pettersson", "Jonsson", "Jansson", "Hansson", "Bengtsson", "Lindberg"],
    sylStart: ["Alv", "Berg", "Dal", "Ek", "Falk", "Gran", "Holm", "Lind", "Malm", "Nor", "Sand", "Sjoe", "Sten", "Strom", "Sund", "Vester"],
    sylMid: ["berg", "strom", "holm", "lund", "kvist", "gren", "blad", "fors", "vall", "vik"],
    sylEnd: ["sson", "berg", "qvist", "gren", "holm", "lund", "mark", "dahl", "näs", "bo"],
    placeRoots: ["Svea", "Norr", "Soder", "Malm", "Krona", "Vatten", "Skog", "Fjall", "Skär", "Jarn", "Silver", "Guld", "Aker", "Bäck", "Dal", "Sund"],
    placeSuffix: ["IF", "FF", "AIK", "BK", "SK", "IK", "GIF", "HIF", "BoIS", "United"]
  },
  {
    id: "turki",
    label: "7. Turki",
    first: ["Emre", "Burak", "Hakan", "Arda", "Cenk", "Kerem", "Orkun", "Merih", "Caglar", "Yusuf", "Ferdi", "Baris", "Ismail", "Salih", "Umut", "Ozan"],
    last: ["Yilmaz", "Kaya", "Demir", "Celik", "Sahin", "Yildiz", "Yildirim", "Ozturk", "Aydin", "Ozdemir", "Arslan", "Dogan", "Kilic", "Aslan", "Cetin", "Kara"],
    sylStart: ["Ak", "Al", "Ay", "Bay", "Boz", "Can", "Dem", "Er", "Gok", "Kar", "Kiz", "Oz", "Sar", "Tas", "Ul", "Yil"],
    sylMid: ["demir", "kaya", "han", "kan", "oglu", "tas", "gok", "deniz", "dag", "su"],
    sylEnd: ["oglu", "er", "az", "ik", "an", "li", "ci", "ak", "ur", "ay"],
    placeRoots: ["Anadolu", "Bozkir", "Deniz", "Yildiz", "Hilal", "Kartal", "Aslan", "Demir", "Altin", "Gumus", "Kuzey", "Guney", "Dogu", "Bati", "Kale", "Hisar"],
    placeSuffix: ["SK", "Spor", "FK", "Genclik", "Birligi", "Idman", "Belediye", "Gucu", "Yurdu", "Demirspor"]
  },
  {
    id: "japan",
    label: "8. Japan",
    first: ["Haruto", "Riku", "Ren", "Yuto", "Sota", "Kaito", "Minato", "Hinata", "Kenji", "Takumi", "Daiki", "Shinji", "Keisuke", "Kaoru", "Takefusa", "Wataru"],
    last: ["Sato", "Suzuki", "Takahashi", "Tanaka", "Watanabe", "Ito", "Yamamoto", "Nakamura", "Kobayashi", "Kato", "Yoshida", "Yamada", "Sasaki", "Yamaguchi", "Matsumoto", "Inoue"],
    sylStart: ["Aka", "Ao", "Fuji", "Haru", "Hoshi", "Kaze", "Kuro", "Mori", "Nami", "Sora", "Taka", "Tsuki", "Umi", "Yama", "Kawa", "Kita"],
    sylMid: ["yama", "kawa", "mori", "hara", "saki", "shima", "oka", "zawa", "tani", "mura"],
    sylEnd: ["to", "ta", "ki", "shi", "ro", "ya", "ma", "da", "no", "wa"],
    placeRoots: ["Asahi", "Sakura", "Fuji", "Kaminari", "Ginga", "Ryusei", "Taiyo", "Kuroshio", "Hokuto", "Minami", "Azuma", "Nishi", "Yamato", "Kaze", "Tsurugi", "Hikari"],
    placeSuffix: ["FC", "United", "Frontale", "Antlers", "Marinos", "Bellmare", "Vissel", "Sanga", "Reysol", "SC"]
  },
  {
    id: "arab",
    label: "9. Arab",
    first: ["Tariq", "Zayd", "Omar", "Khalid", "Rami", "Faisal", "Nasser", "Sami", "Karim", "Youssef", "Hamza", "Bilal", "Hassan", "Malik", "Amir", "Salim"],
    last: ["Al-Mansoor", "Al-Harbi", "Al-Qahtani", "Al-Zahrani", "Al-Dosari", "Al-Otaibi", "Al-Ghamdi", "Al-Shammari", "Al-Mutairi", "Al-Subaie", "Al-Anazi", "Al-Malki", "Al-Juhani", "Al-Yami", "Al-Tamimi", "Al-Hashimi"],
    sylStart: ["Al-", "Abu-", "Ibn-", "Dar-", "Nur-", "Saif-", "Badr-", "Qamar-", "Shams-", "Nahr-", "Jabal-", "Rimal-", "Wadi-", "Fajr-", "Majd-", "Izz-"],
    sylMid: ["rahman", "aziz", "karim", "hakim", "salam", "nasr", "falah", "noor", "majd", "qadir"],
    sylEnd: ["i", "ani", "awi", "oon", "ar", "an", "id", "eem", "ak", "ah"],
    placeRoots: ["Hilal", "Ittihad", "Ahli", "Nasr", "Shabab", "Wahda", "Faisaly", "Jazira", "Ain", "Riyadh", "Qadisiyah", "Ettifaq", "Taawoun", "Raed", "Fateh", "Khaleej"],
    placeSuffix: ["SC", "FC", "Club", "Al-Riyadi", "United", "Al-Watani", "Al-Arabi", "Athletic", "Union", "Stars"]
  }
];

const EXTRA_CULTURE_NAMES = [
  "10. Slavia Timur",
  "11. Slavia Selatan & Barat",
  "12. Keltik",
  "13. Italik / Mediterania Tengah",
  "14. Helenik (Yunani)",
  "15. Baltik",
  "16. Magyar / Carpathia",
  "17. Persia / Iranik",
  "18. Anatolia & Kaukasus",
  "19. Indo-Arya / Anak Benua Selatan",
  "20. Dravida",
  "21. Sinik (Tiongkok)",
  "22. Austronesia / Nusantara",
  "23. Mesoamerika & Andes",
  "24. Afrika Barat",
  "25. Afrika Timur & Selatan",
  "26. Levant & Mesopotamia Kuno"
];

const EXTRA_SEEDS = [
  { s: ["Vla", "Dmi", "Igo", "Ser", "Ale", "Mir", "Bog", "Ros", "Sta", "Yar"], m: ["slav", "mir", "gor", "grad", "pol", "kov", "nov", "bor"], e: ["ov", "ev", "in", "sky", "enko", "uk", "ich"], r: ["Sever", "Zarya", "Volga", "Ural", "Sokol", "Dinamo", "Torpedo", "Zenit"], x: ["FK", "PFK", "SK", "Lokomotiv", "Spartak", "CSKA"] },
  { s: ["Dra", "Zla", "Mil", "Nik", "Luka", "Mar", "Pet", "Tom", "Jos", "Ante"], m: ["mir", "slav", "bor", "grad", "vac", "nic", "rad", "pol"], e: ["ic", "vic", "ski", "ek", "ak", "ov", "an"], r: ["Jadran", "Vardar", "Dunav", "Sava", "Triglav", "Hajduk", "Partizan", "Zvezda"], x: ["NK", "FK", "HNK", "GNK", "OFK", "RNK"] },
  { s: ["Bran", "Corm", "Decl", "Eoin", "Fion", "Gaw", "Kier", "Loch", "Ois", "Tadhg"], m: ["mac", "glen", "loch", "dun", "cairn", "kil", "rath", "bally"], e: ["an", "ach", "igh", "ain", "lyn", "agh", "or"], r: ["Celtic", "Hibernian", "Caledonia", "Thistle", "Shamrock", "Rovers", "Munster", "Alba"], x: ["FC", "Athletic", "United", "Rovers", "Wanderers", "Harp"] },
  { s: ["Lor", "Mat", "Ale", "Fed", "Dav", "Sim", "Ric", "Gab", "Tom", "Edo"], m: ["mont", "bell", "fort", "val", "cast", "pont", "ross", "verd"], e: ["i", "ini", "etti", "elli", "oni", "ano", "ese"], r: ["Azzurra", "Viola", "Granata", "Rosso", "Bianco", "Virtus", "Pro", "Folgore"], x: ["Calcio", "AC", "AS", "US", "SS", "FC"] },
  { s: ["Alex", "Nik", "Kon", "Dim", "Geo", "Vas", "Pan", "Chr", "Sta", "Theo"], m: ["polis", "dor", "nik", "krat", "mach", "phil", "str", "thal"], e: ["is", "os", "as", "idis", "opoulos", "akis", "ou"], r: ["Olympia", "Hellas", "Aetos", "Apollon", "Aris", "Atromitos", "Asteras", "Panionios"], x: ["PAE", "AEK", "PAOK", "GS", "AO", "FC"] },
  { s: ["Alg", "Gint", "Kest", "Lin", "Man", "Raim", "Saul", "Tad", "Val", "Zyg"], m: ["vil", "kaln", "jur", "med", "up", "zem", "gail", "taut"], e: ["as", "is", "us", "aitis", "auskas", "ins", "nieks"], r: ["Baltija", "Gintaras", "Zalgiris", "Vetra", "Daugava", "Liepaja", "Ventspils", "Kalev"], x: ["FK", "SK", "JK", "FC", "United", "SC"] },
  { s: ["Arp", "Bal", "Csa", "Dez", "End", "Fer", "Gyo", "Ist", "Las", "Zol"], m: ["var", "haz", "fold", "hegy", "patak", "szent", "nagy", "kis"], e: ["i", "fi", "sy", "szky", "os", "as", "ek"], r: ["Honved", "Ujpest", "Vasas", "Ferenc", "Debrecen", "Puskas", "Diosgyor", "Gyori"], x: ["FC", "TC", "SE", "MTE", "VSC", "AC"] },
  { s: ["Arash", "Bah", "Cyr", "Dar", "Far", "Kaveh", "Nav", "Omid", "Rost", "Soh"], m: ["abad", "shahr", "mehr", "zar", "khorshid", "pahlav", "iran", "pars"], e: ["i", "ian", "pour", "zadeh", "nejad", "far", "mand"], r: ["Persepolis", "Esteghlal", "Sepahan", "Tractor", "ZobAhan", "Foolad", "Paykan", "Pas"], x: ["FC", "SC", "Athletic", "Club", "United", "Stars"] },
  { s: ["Aram", "Bag", "Davit", "Gag", "Hayk", "Levon", "Narek", "Tig", "Vah", "Zor"], m: ["berd", "van", "kert", "dzor", "sar", "shen", "tsov", "qar"], e: ["yan", "iani", "shvili", "dze", "ov", "ik", "un"], r: ["Ararat", "Urartu", "Pyunik", "Shirak", "Alashkert", "Dinamo", "Torpedo", "Iberia"], x: ["FC", "SC", "FK", "Athletic", "Union", "Academy"] },
  { s: ["Aar", "Arj", "Dev", "Ish", "Kab", "Pra", "Rah", "Roh", "Sid", "Vik"], m: ["pur", "nagar", "garh", "bad", "kot", "desh", "stan", "vihar"], e: ["a", "an", "esh", "endra", "jit", "pal", "raj"], r: ["Bharat", "Deccan", "Bengal", "Punjab", "Maratha", "Rajput", "Kalinga", "Ganga"], x: ["FC", "United", "Sporting", "Mohun", "East", "Rovers"] },
  { s: ["Arav", "Bala", "Chan", "Dhan", "Elan", "Gaut", "Hari", "Karth", "Mur", "Senth"], m: ["malai", "nadu", "puram", "kudi", "oor", "veli", "kadu", "thal"], e: ["an", "ar", "appan", "nathan", "swamy", "vel", "raj"], r: ["Chola", "Pandya", "Chera", "Pallava", "Dravida", "Kaveri", "Vaigai", "Marina"], x: ["FC", "United", "City", "Athletic", "Stars", "XI"] },
  { s: ["Bo", "Chen", "Feng", "Hao", "Jun", "Kai", "Lei", "Ming", "Wei", "Zhi"], m: ["shan", "hai", "jiang", "he", "lin", "tian", "long", "hu"], e: ["ing", "ong", "ang", "en", "un", "ao", "ui"], r: ["Shenhua", "Guoan", "Taishan", "Haigang", "Rongcheng", "Longteng", "Fenghuang", "Changjiang"], x: ["FC", "United", "Athletic", "City", "SC", "Club"] },
  { s: ["Adi", "Bagas", "Cakra", "Dimas", "Erlangga", "Galih", "Hendra", "Indra", "Jaya", "Raka"], m: ["pura", "kerta", "jaya", "sari", "mulya", "agung", "nusa", "tirta"], e: ["wan", "man", "putra", "kusuma", "wijaya", "pratama", "santoso"], r: ["Nusantara", "Garuda", "Sriwijaya", "Majapahit", "Mataram", "Siliwangi", "Singhasari", "Samudra"], x: ["FC", "United", "Putra", "Persik", "PS", "Perse"] },
  { s: ["Atah", "Cuauh", "Inti", "Kusi", "Manco", "Nahu", "Quetz", "Tupac", "Xoch", "Yupan"], m: ["tepec", "tlan", "cocha", "marca", "pampa", "huasi", "llacta", "chaca"], e: ["tl", "qui", "hua", "can", "pa", "ri", "ta"], r: ["Inti", "Condor", "Jaguar", "Quetzal", "Andes", "Sol", "Azteca", "Inca"], x: ["CF", "Club", "Deportivo", "Sporting", "Atletico", "Union"] },
  { s: ["Abub", "Chuk", "Kwame", "Kofi", "Mamad", "Ousm", "Sekou", "Tunde", "Yaw", "Zola"], m: ["kro", "dugu", "koro", "ba", "la", "di", "ta", "ke"], e: ["ah", "ou", "ey", "or", "di", "ka", "ba"], r: ["Ashanti", "Eagles", "Lions", "BlackStars", "Volta", "Niger", "Savanna", "Atlantic"], x: ["FC", "United", "Stars", "Sporting", "Hearts", "Rangers"] },
  { s: ["Amani", "Baraka", "Chaka", "Faraji", "Juma", "Kagiso", "Mandla", "Simba", "Tafari", "Zuberi"], m: ["mji", "pwani", "mlima", "ziwa", "nyika", "pori", "kaskaz", "kusini"], e: ["za", "ni", "ri", "ko", "la", "si", "we"], r: ["Simba", "Yanga", "Kilimanjaro", "Zambezi", "Serengeti", "Victoria", "Safari", "Highlands"], x: ["FC", "United", "Stars", "Athletic", "Rovers", "City"] },
  { s: ["Ashur", "Babil", "Dagan", "Enki", "Gilg", "Hammu", "Mard", "Nabu", "Sarg", "Sham"], m: ["ur", "akkad", "nin", "bab", "sum", "aram", "pal", "tad"], e: ["i", "u", "al", "an", "im", "ar", "esh"], r: ["Babylon", "Assyria", "Mesopotamia", "Tigris", "Euphrates", "Palmyra", "Levant", "Cedar"], x: ["SC", "FC", "Club", "United", "Athletic", "Union"] }
];

EXTRA_CULTURE_NAMES.forEach((label, idx) => {
  const seed = EXTRA_SEEDS[idx];
  const first = [];
  const last = [];
  for (let i = 0; i < seed.s.length; i++) {
    first.push(seed.s[i] + seed.e[i % seed.e.length]);
    last.push(seed.s[(i + 3) % seed.s.length] + seed.m[i % seed.m.length] + seed.e[(i + 1) % seed.e.length]);
  }
  CULTURAL_GROUPS.push({
    id: slugify(label),
    label,
    first,
    last,
    sylStart: seed.s,
    sylMid: seed.m,
    sylEnd: seed.e,
    placeRoots: seed.r,
    placeSuffix: seed.x
  });
});

function createRng(seedInput) {
  let h = 2166136261 >>> 0;
  const str = String(seedInput || "GEMINI-2026");
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return function () {
    h += 0x6D2B79F5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function buildUniquePersonName(cultureObj, index, usedNamesSet) {
  const fLen = cultureObj.first.length;
  const lLen = cultureObj.last.length;
  const baseLimit = fLen * lLen;

  if (index < baseLimit) {
    const f = cultureObj.first[index % fLen];
    const l = cultureObj.last[Math.floor(index / fLen) % lLen];
    const full = `${f} ${l}`;
    if (!usedNamesSet.has(full)) {
      usedNamesSet.add(full);
      return full;
    }
  }

  const sArr = cultureObj.sylStart;
  const mArr = cultureObj.sylMid;
  const eArr = cultureObj.sylEnd;

  let cursor = index;
  for (let attempt = 0; attempt < 200; attempt++) {
    const p1 = sArr[cursor % sArr.length];
    const p2 = mArr[Math.floor(cursor / sArr.length) % mArr.length];
    const p3 = eArr[Math.floor(cursor / (sArr.length * mArr.length)) % eArr.length];

    const firstSynth = p1 + p3.toLowerCase();
    const lastSynth = sArr[(cursor + 5) % sArr.length] + p2.toLowerCase() + eArr[(cursor + 2) % eArr.length].toLowerCase();
    const candidate = `${firstSynth} ${lastSynth}`;

    if (!usedNamesSet.has(candidate)) {
      usedNamesSet.add(candidate);
      return candidate;
    }
    cursor += 7;
  }

  const fallback = `${sArr[index % sArr.length]}${eArr[index % eArr.length]} ${cultureObj.last[index % lLen]}-${index}`;
  usedNamesSet.add(fallback);
  return fallback;
}

function buildUniqueClubName(cultureObj, index, usedClubSet) {
  const rArr = cultureObj.placeRoots;
  const xArr = cultureObj.placeSuffix;
  const sArr = cultureObj.sylStart;
  const mArr = cultureObj.sylMid;
  const eArr = cultureObj.sylEnd;

  let cursor = index;
  for (let attempt = 0; attempt < 300; attempt++) {
    let placeName;
    if (cursor < rArr.length * xArr.length) {
      const root = rArr[cursor % rArr.length];
      const suf = xArr[Math.floor(cursor / rArr.length) % xArr.length];
      placeName = `${root} ${suf}`;
    } else {
      const p1 = sArr[cursor % sArr.length];
      const p2 = mArr[Math.floor(cursor / sArr.length) % mArr.length];
      const p3 = eArr[(cursor + 3) % eArr.length];
      const suf = xArr[(cursor + 1) % xArr.length];
      placeName = `${p1}${p2.toLowerCase()}${p3.toLowerCase()} ${suf}`;
    }

    if (!usedClubSet.has(placeName)) {
      usedClubSet.add(placeName);
      return placeName;
    }
    cursor += 11;
  }

  const fallback = `${rArr[index % rArr.length]} ${xArr[index % xArr.length]} ${index + 1}`;
  usedClubSet.add(fallback);
  return fallback;
}

const POSITION_TEMPLATE_22 = [
  "GK", "GK", "GK",
  "CB", "CB", "CB", "CB",
  "LB", "LB", "RB", "RB",
  "CDM", "CDM", "CM", "CM", "CM", "CAM",
  "LW", "RW", "LM", "RM",
  "ST"
];
const EXTRA_POSITIONS = ["ST", "CB", "CM", "LWB", "RWB"];

function generatePlayer(rng, id, clubId, tier, cultureObj, playerIdx, usedNamesSet) {
  const squadIndex = playerIdx % 27;
  const pos = squadIndex < POSITION_TEMPLATE_22.length
    ? POSITION_TEMPLATE_22[squadIndex]
    : EXTRA_POSITIONS[(squadIndex - POSITION_TEMPLATE_22.length) % EXTRA_POSITIONS.length];

  const altMap = {
    GK: [],
    CB: ["CDM"],
    LB: ["LWB", "LM"],
    RB: ["RWB", "RM"],
    LWB: ["LB", "LM"],
    RWB: ["RB", "RM"],
    CDM: ["CM", "CB"],
    CM: ["CDM", "CAM"],
    CAM: ["CM", "LW", "RW"],
    LM: ["LW", "LB"],
    RM: ["RW", "RB"],
    LW: ["LM", "ST", "CAM"],
    RW: ["RM", "ST", "CAM"],
    ST: ["LW", "RW", "CAM"]
  };

  const baseMin = Math.max(42, 84 - (tier - 1) * 4);
  const baseMax = Math.min(94, baseMin + 12);

  const age = randInt(rng, 17, 35);
  const isGK = pos === "GK";

  const attrs = {
    pace: randInt(rng, isGK ? 35 : baseMin - 4, isGK ? 58 : baseMax),
    stamina: randInt(rng, baseMin - 3, baseMax),
    strength: randInt(rng, baseMin - 4, baseMax),
    agility: randInt(rng, baseMin - 3, baseMax),
    passing: randInt(rng, isGK ? 40 : baseMin - 4, isGK ? 68 : baseMax),
    shooting: randInt(rng, isGK ? 20 : baseMin - 8, isGK ? 40 : baseMax),
    dribbling: randInt(rng, isGK ? 25 : baseMin - 6, isGK ? 45 : baseMax),
    defending: randInt(rng, isGK ? 25 : baseMin - 8, isGK ? 45 : baseMax),
    vision: randInt(rng, baseMin - 4, baseMax),
    gk: isGK ? randInt(rng, baseMin, baseMax) : randInt(rng, 12, 28)
  };

  let ovr;
  if (isGK) {
    ovr = Math.round(attrs.gk * 0.65 + attrs.agility * 0.15 + attrs.vision * 0.1 + attrs.strength * 0.1);
  } else if (["CB", "LB", "RB", "LWB", "RWB"].includes(pos)) {
    ovr = Math.round(attrs.defending * 0.4 + attrs.pace * 0.18 + attrs.strength * 0.17 + attrs.stamina * 0.13 + attrs.passing * 0.12);
  } else if (["CDM", "CM", "CAM", "LM", "RM"].includes(pos)) {
    ovr = Math.round(attrs.passing * 0.3 + attrs.vision * 0.22 + attrs.dribbling * 0.18 + attrs.stamina * 0.15 + attrs.defending * 0.15);
  } else {
    ovr = Math.round(attrs.shooting * 0.36 + attrs.pace * 0.22 + attrs.dribbling * 0.2 + attrs.strength * 0.12 + attrs.vision * 0.1);
  }

  const ageFactor = age <= 23 ? 1.35 : age <= 28 ? 1.15 : age <= 31 ? 0.8 : 0.45;
  const tierFactor = Math.max(0.12, 1.3 - (tier - 1) * 0.11);
  const rawValue = Math.pow(Math.max(40, ovr) / 45, 4.2) * 140000 * ageFactor * tierFactor;
  const marketValue = Math.round(rawValue / 5000) * 5000;
  const wage = Math.max(450, Math.round((marketValue * 0.0045) / 50) * 50);

  return {
    id,
    clubId,
    name: buildUniquePersonName(cultureObj, playerIdx, usedNamesSet),
    culture: cultureObj.label,
    age,
    pos,
    altPos: altMap[pos] || [],
    ovr,
    marketValue,
    wage,
    contractYears: randInt(rng, 1, 5),
    fitness: randInt(rng, 88, 100),
    moral: randInt(rng, 72, 95),
    injuryWeeks: 0,
    attrs,
    stats: { apps: 0, goals: 0, assists: 0, yellow: 0, red: 0 }
  };
}

export function generateFictionalLeague({
  leagueName = "Liga Nusantara Fiksi",
  cultureId = "austronesia-nusantara",
  seed = "GEMINI-2026"
} = {}) {
  const cultureObj = CULTURAL_GROUPS.find(c => c.id === cultureId) || CULTURAL_GROUPS[0];
  const rng = createRng(`${leagueName}::${cultureObj.id}::${seed}`);

  const usedClubNames = new Set();
  const usedPlayerNames = new Set();

  const zones = [];
  const clubs = [];
  const players = [];

  let clubCounter = 0;
  let playerCounter = 0;

  for (const tierSpec of PYRAMID_BLUEPRINT) {
    for (let zIdx = 0; zIdx < tierSpec.zones; zIdx++) {
      const zoneCode = tierSpec.zones === 1
        ? "Zona Nasional"
        : `Zona ${String.fromCharCode(65 + zIdx)}`;
      const zoneId = `T${tierSpec.tier}-Z${zIdx + 1}`;

      zones.push({
        id: zoneId,
        tier: tierSpec.tier,
        index: zIdx + 1,
        name: `Tier ${tierSpec.tier} • ${zoneCode}`
      });

      for (let cIdx = 0; cIdx < CLUBS_PER_ZONE; cIdx++) {
        const clubId = `CLB-${String(clubCounter + 1).padStart(4, "0")}`;
        const clubName = buildUniqueClubName(cultureObj, clubCounter, usedClubNames);
        const squadSize = randInt(rng, 22, 27);

        const tierCashBase = Math.max(250000, Math.round(45000000 / Math.pow(tierSpec.tier, 1.45)));
        const stadiumCap = Math.max(3500, Math.round(62000 / Math.pow(tierSpec.tier, 0.85)));

        const clubObj = {
          id: clubId,
          name: clubName,
          tier: tierSpec.tier,
          zoneId,
          culture: cultureObj.label,
          budget: tierCashBase,
          wageBudget: Math.round(tierCashBase * 0.25),
          stadiumName: `Stadion ${clubName}`,
          stadiumCapacity: stadiumCap,
          facilityLevel: Math.max(1, 11 - tierSpec.tier),
          reputation: Math.max(15, 95 - (tierSpec.tier - 1) * 8),
          tactic: {
            formation: ["4-3-3", "4-2-3-1", "3-5-2", "4-4-2"][clubCounter % 4],
            mentality: "Seimbang",
            pressing: "Menengah"
          },
          table: {
            played: 0,
            won: 0,
            drawn: 0,
            lost: 0,
            gf: 0,
            ga: 0,
            pts: 0,
            form: []
          }
        };

        clubs.push(clubObj);

        for (let p = 0; p < squadSize; p++) {
          const playerId = `PLR-${String(playerCounter + 1).padStart(6, "0")}`;
          players.push(generatePlayer(rng, playerId, clubId, tierSpec.tier, cultureObj, playerCounter, usedPlayerNames));
          playerCounter++;
        }

        clubCounter++;
      }
    }
  }

  return {
    meta: {
      leagueId: slugify(leagueName),
      leagueName,
      culture: cultureObj.label,
      seed,
      season: 1,
      week: 1,
      regularWeeks: REGULAR_WEEKS,
      phase: "REGULAR",
      promoQuota: 6,
      relegQuota: 6,
      managedClubId: clubs[0]?.id || null
    },
    pyramid: PYRAMID_BLUEPRINT,
    zones,
    clubs,
    players,
    competitions: {
      shieldBrackets: {},
      history: [],
      topScorers: []
    },
    inbox: [
      {
        id: "MSG-1",
        week: 1,
        from: "Dewan Direksi Klub",
        subject: `Selamat Datang di ${leagueName}`,
        body: `Musim perdana ${leagueName} resmi dimulai. Piramida 10 Tier dengan ${clubs.length.toLocaleString("id-ID")} klub dan mekanisme Turnamen Shield (kuota 6 klub promosi/degradasi) siap dijalankan. Nama klub maupun pemain dapat Anda sunting kapan saja dan otomatis tersimpan di IndexedDB.`
      }
    ],
    news: [
      {
        week: 1,
        headline: `${leagueName} Resmi Bergulir dengan 1.800 Klub Lintas 10 Tier`,
        detail: `Seluruh 36 zona masing-masing beranggotakan 50 klub bersiap menempuh 49 pekan musim reguler sebelum fase Turnamen Shield.`
      }
    ],
    shortlist: [],
    scouts: [
      { id: "SCT-1", name: "Kepala Pemandu Bakat Utama", region: "Seluruh Tier", focus: "Semua Posisi", efficiency: 82 }
    ],
    transfers: [],
    lore: [
      {
        title: `Struktur Piramida ${leagueName}`,
        category: "Regulasi Kompetisi",
        content: `Tier 1–3 masing-masing terdiri dari 1 zona nasional (50 klub). Tier 4–6 terbagi dalam 3 zona (masing-masing 50 klub). Tier 7–10 terbagi dalam 6 zona (masing-masing 50 klub). Pada level multi-zona, promosi ditentukan lewat Turnamen Shield ala MLS memperebutkan 6 tiket promosi, diikuti rebalancing otomatis agar tiap zona kembali tepat 50 klub.`
      }
    ]
  };
}
