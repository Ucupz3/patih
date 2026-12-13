import type {
  DailyQuiz,
  LeaderboardPlayer,
  MapMarker,
  QuestQuestion,
  WeeklyTask,
} from "@/types/game";

export interface DemoQuestDataset {
  marker: MapMarker;
  questions: QuestQuestion[];
}

export const DEMO_QUESTS: DemoQuestDataset[] = [
  // ── JAWA (Starter unlocked quests) ──────────────────────────
  {
    marker: {
      id: "jawa-borobudur",
      name: "Candi Borobudur",
      slug: "candi-borobudur",
      islandSlug: "jawa",
      posTop: "56%",
      posLeft: "47%",
      xpReward: 160,
      totalSoal: 4,
      wilayah: "Jawa Tengah",
      xpRequired: 0,
      thumbnail: "/images/bgfix.png",
      era: "Abad ke-8 – 9 M",
      deskripsi:
        "Monumen Buddha terbesar di dunia peninggalan Wangsa Syailendra di Magelang dengan lebih dari 2.600 panel relief dan 504 arca Buddha.",
    },
    questions: [
      {
        id: "q-boro-1",
        question:
          "Dinasti manakah yang memprakarsai pembangunan Candi Borobudur pada abad ke-8 hingga ke-9 Masehi?",
        options: [
          { id: "boro-1-a", optionText: "Wangsa Syailendra" },
          { id: "boro-1-b", optionText: "Wangsa Rajasa" },
          { id: "boro-1-c", optionText: "Wangsa Warmadewa" },
          { id: "boro-1-d", optionText: "Wangsa Isyana" },
        ],
        correctOptionId: "boro-1-a",
        explanation:
          "Candi Borobudur dibangun pada masa pemerintahan Raja Samaratungga dari Wangsa Syailendra.",
      },
      {
        id: "q-boro-2",
        question:
          "Tingkatan tertinggi pada struktur kosmologi Candi Borobudur yang melambangkan alam tanpa bentuk disebut apa?",
        options: [
          { id: "boro-2-a", optionText: "Kamadhatu" },
          { id: "boro-2-b", optionText: "Rupadhatu" },
          { id: "boro-2-c", optionText: "Arupadhatu" },
          { id: "boro-2-d", optionText: "Swargaloka" },
        ],
        correctOptionId: "boro-2-c",
        explanation:
          "Arupadhatu adalah tiga teras melingkar teratas tanpa relief dengan stupa berlubang dan stupa induk.",
      },
      {
        id: "q-boro-3",
        question:
          "Siapakah tokoh arsitek legendaris yang diyakini merancang kompleks megah Candi Borobudur?",
        options: [
          { id: "boro-3-a", optionText: "Mpu Prapanca" },
          { id: "boro-3-b", optionText: "Gunadharma" },
          { id: "boro-3-c", optionText: "Mpu Tantular" },
          { id: "boro-3-d", optionText: "Mpu Gandring" },
        ],
        correctOptionId: "boro-3-b",
        explanation:
          "Gunadharma dikenal dalam tradisi Jawa sebagai arsitek jenius perancang Candi Borobudur.",
      },
      {
        id: "q-boro-4",
        question:
          "Pada tahun berapakah UNESCO menetapkan Candi Borobudur sebagai Situs Warisan Dunia?",
        options: [
          { id: "boro-4-a", optionText: "1982" },
          { id: "boro-4-b", optionText: "1991" },
          { id: "boro-4-c", optionText: "1999" },
          { id: "boro-4-d", optionText: "2004" },
        ],
        correctOptionId: "boro-4-b",
        explanation:
          "Borobudur resmi masuk daftar Situs Warisan Dunia UNESCO pada tahun 1991.",
      },
    ],
  },
  {
    marker: {
      id: "jawa-majapahit",
      name: "Trowulan Majapahit",
      slug: "trowulan-majapahit",
      islandSlug: "jawa",
      posTop: "63%",
      posLeft: "74%",
      xpReward: 180,
      totalSoal: 4,
      wilayah: "Jawa Timur",
      xpRequired: 150,
      thumbnail: "/images/generated/quest-thumb-majapahit.jpg",
      era: "1293 – 1527 M",
      deskripsi:
        "Bekas ibu kota Kemaharajaan Majapahit di Mojokerto yang masyhur dengan Gapura Wringin Lawang, Sumpah Palapa, dan semboyan Bhinneka Tunggal Ika.",
    },
    questions: [
      {
        id: "q-maja-1",
        question:
          "Siapakah raja pertama sekaligus pendiri Kerajaan Majapahit pada tahun 1293 Masehi?",
        options: [
          { id: "maja-1-a", optionText: "Hayam Wuruk" },
          { id: "maja-1-b", optionText: "Raden Wijaya" },
          { id: "maja-1-c", optionText: "Kertanegara" },
          { id: "maja-1-d", optionText: "Ken Arok" },
        ],
        correctOptionId: "maja-1-b",
        explanation:
          "Raden Wijaya bergelar Kertarajasa Jayawardhana mendirikan Majapahit setelah mengusir pasukan Mongol.",
      },
      {
        id: "q-maja-2",
        question:
          "Kitab kakawin yang memuat semboyan 'Bhinneka Tunggal Ika' karya Mpu Tantular berjudul apa?",
        options: [
          { id: "maja-2-a", optionText: "Negarakertagama" },
          { id: "maja-2-b", optionText: "Pararaton" },
          { id: "maja-2-c", optionText: "Sutasoma" },
          { id: "maja-2-d", optionText: "Arjunawiwaha" },
        ],
        correctOptionId: "maja-2-c",
        explanation:
          "Semboyan Bhinneka Tunggal Ika Tan Hana Dharma Mangrwa berasal dari Kakawin Sutasoma.",
      },
      {
        id: "q-maja-3",
        question:
          "Apa nama sumpah terkenal yang diikrarkan Mahapatih Gajah Mada untuk mempersatukan Nusantara?",
        options: [
          { id: "maja-3-a", optionText: "Sumpah Amukti Palapa" },
          { id: "maja-3-b", optionText: "Sumpah Bhayangkara" },
          { id: "maja-3-c", optionText: "Sumpah Wilwatikta" },
          { id: "maja-3-d", optionText: "Sumpah Kalinyamat" },
        ],
        correctOptionId: "maja-3-a",
        explanation:
          "Sumpah Palapa diikrarkan Gajah Mada saat diangkat sebagai Mahapatih pada 1336 M.",
      },
      {
        id: "q-maja-4",
        question:
          "Gapura bata merah bergaya Candi Bentar yang masih berdiri megah di situs Trowulan bernama apa?",
        options: [
          { id: "maja-4-a", optionText: "Candi Mendut" },
          { id: "maja-4-b", optionText: "Gapura Wringin Lawang" },
          { id: "maja-4-c", optionText: "Candi Muaro Jambi" },
          { id: "maja-4-d", optionText: "Pura Tirta Empul" },
        ],
        correctOptionId: "maja-4-b",
        explanation:
          "Wringin Lawang adalah gapura bentar setinggi 15,5 meter dari abad ke-14 di Trowulan.",
      },
    ],
  },

  // ── SUMATRA ─────────────────────────────────────────────────
  {
    marker: {
      id: "sumatra-sriwijaya",
      name: "Kemaharajaan Sriwijaya",
      slug: "kerajaan-sriwijaya",
      islandSlug: "sumatra",
      posTop: "68%",
      posLeft: "66%",
      xpReward: 160,
      totalSoal: 4,
      wilayah: "Sumatra Selatan",
      xpRequired: 0,
      thumbnail: "/images/generated/quest-thumb-sriwijaya.jpg",
      era: "Abad ke-7 – 13 M",
      deskripsi:
        "Kerajaan maritim raksasa berpusat di tepian Sungai Musi, Palembang, yang menguasai jalur perdagangan Selat Malaka dan pusat studi Buddha dunia.",
    },
    questions: [
      {
        id: "q-sri-1",
        question:
          "Prasasti tertua yang mencatat pendirian Kedatuan Sriwijaya pada tahun 682 Masehi adalah?",
        options: [
          { id: "sri-1-a", optionText: "Prasasti Kedukan Bukit" },
          { id: "sri-1-b", optionText: "Prasasti Yupa" },
          { id: "sri-1-c", optionText: "Prasasti Tugu" },
          { id: "sri-1-d", optionText: "Prasasti Canggal" },
        ],
        correctOptionId: "sri-1-a",
        explanation:
          "Prasasti Kedukan Bukit ditemukan di tepi Sungai Tatang, Palembang, mengisahkan perjalanan Dapunta Hyang.",
      },
      {
        id: "q-sri-2",
        question:
          "Siapakah biksu pengelana asal Tiongkok yang tinggal bertahun-tahun di Sriwijaya untuk mempelajari bahasa Sanskerta?",
        options: [
          { id: "sri-2-a", optionText: "Laksamana Cheng Ho" },
          { id: "sri-2-b", optionText: "I-Tsing (Yijing)" },
          { id: "sri-2-c", optionText: "Marco Polo" },
          { id: "sri-2-d", optionText: "Fa-Hien" },
        ],
        correctOptionId: "sri-2-b",
        explanation:
          "I-Tsing mencatat bahwa Sriwijaya memiliki lebih dari seribu biksu dan menjadi pusat studi Buddha terbesar.",
      },
      {
        id: "q-sri-3",
        question:
          "Pada masa pemerintahan raja manakah Sriwijaya mencapai puncak kejayaan maritim dan diplomatiknya?",
        options: [
          { id: "sri-3-a", optionText: "Balaputradewa" },
          { id: "sri-3-b", optionText: "Mulawarman" },
          { id: "sri-3-c", optionText: "Purnawarman" },
          { id: "sri-3-d", optionText: "Airlangga" },
        ],
        correctOptionId: "sri-3-a",
        explanation:
          "Di bawah Balaputradewa (abad ke-9), Sriwijaya membangun asrama pelajar di Universitas Nalanda, India.",
      },
      {
        id: "q-sri-4",
        question:
          "Sungai besar di Palembang yang menjadi urat nadi perdagangan armada Sriwijaya adalah?",
        options: [
          { id: "sri-4-a", optionText: "Sungai Kapuas" },
          { id: "sri-4-b", optionText: "Sungai Mahakam" },
          { id: "sri-4-c", optionText: "Sungai Musi" },
          { id: "sri-4-d", optionText: "Sungai Brantas" },
        ],
        correctOptionId: "sri-4-c",
        explanation:
          "Sungai Musi menghubungkan pedalaman Sumatra yang kaya rempah dan emas dengan jalur laut Selat Bangka.",
      },
    ],
  },
  {
    marker: {
      id: "sumatra-minangkabau",
      name: "Istano Basa Pagaruyung",
      slug: "istano-pagaruyung",
      islandSlug: "sumatra",
      posTop: "47%",
      posLeft: "44%",
      xpReward: 170,
      totalSoal: 4,
      wilayah: "Sumatra Barat",
      xpRequired: 250,
      thumbnail: "/images/generated/quest-backdrop-temple.jpg",
      era: "Abad ke-14 M",
      deskripsi:
        "Pusat warisan budaya Minangkabau dengan arsitektur atap gonjong bagonjong dan filosofi adat matrilineal yang lestari.",
    },
    questions: [
      {
        id: "q-min-1",
        question:
          "Bentuk atap melengkung runcing menyerupai tanduk kerbau pada Rumah Gadang disebut?",
        options: [
          { id: "min-1-a", optionText: "Joglo" },
          { id: "min-1-b", optionText: "Gonjong" },
          { id: "min-1-c", optionText: "Tongkonan" },
          { id: "min-1-d", optionText: "Honai" },
        ],
        correctOptionId: "min-1-b",
        explanation:
          "Atap gonjong terinspirasi dari kemenangan kisah adu kerbau Minangkabau dan bentuk perahu.",
      },
      {
        id: "q-min-2",
        question:
          "Sistem kekerabatan masyarakat Minangkabau menarik garis keturunan berdasarkan pihak siapa?",
        options: [
          { id: "min-2-a", optionText: "Patrilineal (garis ayah)" },
          { id: "min-2-b", optionText: "Matrilineal (garis ibu)" },
          { id: "min-2-c", optionText: "Bilateral setara" },
          { id: "min-2-d", optionText: "Klan maritim" },
        ],
        correctOptionId: "min-2-b",
        explanation:
          "Minangkabau merupakan komunitas matrilineal terbesar di dunia, dengan garis suku dan pusaka tinggi melalui ibu.",
      },
      {
        id: "q-min-3",
        question:
          "Falsafah hidup utama masyarakat Minangkabau berbunyi 'Adat basandi syarak, syarak basandi ...'",
        options: [
          { id: "min-3-a", optionText: "Alam Takambang" },
          { id: "min-3-b", optionText: "Kitabullah" },
          { id: "min-3-c", optionText: "Nagari" },
          { id: "min-3-d", optionText: "Bundo Kanduang" },
        ],
        correctOptionId: "min-3-b",
        explanation:
          "'Adat basandi syarak, syarak basandi Kitabullah' memadukan nilai adat lokal dengan ajaran agama.",
      },
      {
        id: "q-min-4",
        question:
          "Raja pendiri Kerajaan Pagaruyung yang membawa pengaruh besar di Sumatra Barat pada abad ke-14 adalah?",
        options: [
          { id: "min-4-a", optionText: "Adityawarman" },
          { id: "min-4-b", optionText: "Sultan Iskandar Muda" },
          { id: "min-4-c", optionText: "Raja Sisingamangaraja" },
          { id: "min-4-d", optionText: "Sultan Agung" },
        ],
        correctOptionId: "min-4-a",
        explanation:
          "Adityawarman memindahkan pusat kerajaan Melayu ke pedalaman Minangkabau dan mendirikan Pagaruyung.",
      },
    ],
  },

  // ── KALIMANTAN ──────────────────────────────────────────────
  {
    marker: {
      id: "kalimantan-kutai",
      name: "Kerajaan Kutai Martadipura",
      slug: "kerajaan-kutai",
      islandSlug: "kalimantan",
      posTop: "52%",
      posLeft: "68%",
      xpReward: 190,
      totalSoal: 4,
      wilayah: "Kalimantan Timur",
      xpRequired: 300,
      thumbnail: "/images/generated/quest-backdrop-temple.jpg",
      era: "Abad ke-4 M",
      deskripsi:
        "Kerajaan Hindu tertua di Nusantara yang berdiri di tepian Sungai Mahakam, diabadikan melalui tujuh prasasti Yupa beraksara Pallawa.",
    },
    questions: [
      {
        id: "q-kut-1",
        question:
          "Sumber sejarah utama Kerajaan Kutai berupa tugu batu peringatan kurban bernama apa?",
        options: [
          { id: "kut-1-a", optionText: "Prasasti Yupa" },
          { id: "kut-1-b", optionText: "Prasasti Ciaruteun" },
          { id: "kut-1-c", optionText: "Prasasti Talang Tuo" },
          { id: "kut-1-d", optionText: "Prasasti Mantyasih" },
        ],
        correctOptionId: "kut-1-a",
        explanation:
          "Tujuh buah Yupa ditulis dalam bahasa Sanskerta dan aksara Pallawa sekitar tahun 400 Masehi.",
      },
      {
        id: "q-kut-2",
        question:
          "Raja Kutai yang dikenal sangat dermawan karena mempersembahkan 20.000 ekor sapi kepada para brahmana adalah?",
        options: [
          { id: "kut-2-a", optionText: "Kudungga" },
          { id: "kut-2-b", optionText: "Aswawarman" },
          { id: "kut-2-c", optionText: "Mulawarman" },
          { id: "kut-2-d", optionText: "Purnawarman" },
        ],
        correctOptionId: "kut-2-c",
        explanation:
          "Prasasti Yupa mencatat kemakmuran Kutai di bawah Raja Mulawarman di tanah suci Waprakeswara.",
      },
      {
        id: "q-kut-3",
        question:
          "Di tepian sungai besar manakah pusat Kerajaan Kutai Martadipura berada?",
        options: [
          { id: "kut-3-a", optionText: "Sungai Barito" },
          { id: "kut-3-b", optionText: "Sungai Mahakam" },
          { id: "kut-3-c", optionText: "Sungai Batanghari" },
          { id: "kut-3-d", optionText: "Sungai Bengawan Solo" },
        ],
        correctOptionId: "kut-3-b",
        explanation:
          "Muara Kaman di tepian Sungai Mahakam, Kalimantan Timur, merupakan pusat Kerajaan Kutai Martadipura.",
      },
      {
        id: "q-kut-4",
        question:
          "Aksara kuno dari India Selatan yang digunakan pada Prasasti Yupa adalah aksara apa?",
        options: [
          { id: "kut-4-a", optionText: "Aksara Kawi" },
          { id: "kut-4-b", optionText: "Aksara Pallawa" },
          { id: "kut-4-c", optionText: "Aksara Lontara" },
          { id: "kut-4-d", optionText: "Aksara Rejang" },
        ],
        correctOptionId: "kut-4-b",
        explanation:
          "Aksara Pallawa pada Yupa menandai berakhirnya masa praaksara dan dimulainya zaman sejarah Indonesia.",
      },
    ],
  },
  {
    marker: {
      id: "kalimantan-betang",
      name: "Rumah Betang & Budaya Dayak",
      slug: "rumah-betang-dayak",
      islandSlug: "kalimantan",
      posTop: "64%",
      posLeft: "36%",
      xpReward: 190,
      totalSoal: 4,
      wilayah: "Kalimantan Tengah",
      xpRequired: 550,
      thumbnail: "/images/generated/quest-thumb-sriwijaya.jpg",
      era: "Tradisi Lintas Generasi",
      deskripsi:
        "Rumah panjang panggung suku Dayak yang menjunjung kebersamaan, senjata tradisional Mandau, dan harmoni bersama rimba Borneo.",
    },
    questions: [
      {
        id: "q-day-1",
        question:
          "Apa nama senjata tradisional khas masyarakat Dayak yang dihiasi ukiran halus pada bilah dan sarungnya?",
        options: [
          { id: "day-1-a", optionText: "Rencong" },
          { id: "day-1-b", optionText: "Mandau" },
          { id: "day-1-c", optionText: "Badik" },
          { id: "day-1-d", optionText: "Celurit" },
        ],
        correctOptionId: "day-1-b",
        explanation:
          "Mandau bukan sekadar senjata, melainkan simbol kehormatan, keberanian, dan seni tempa masyarakat Dayak.",
      },
      {
        id: "q-day-2",
        question:
          "Alat musik petik tradisional bersenar dari kayu yang dimainkan suku Dayak di Kalimantan adalah?",
        options: [
          { id: "day-2-a", optionText: "Sasando" },
          { id: "day-2-b", optionText: "Sape (Sampe)" },
          { id: "day-2-c", optionText: "Kolintang" },
          { id: "day-2-d", optionText: "Tifa" },
        ],
        correctOptionId: "day-2-b",
        explanation:
          "Sape menghasilkan alunan lembut meditatif yang mengiringi tarian dan upacara adat Dayak.",
      },
      {
        id: "q-day-3",
        question:
          "Mengapa Rumah Betang dibangun tinggi berbentuk rumah panggung dari kayu ulin?",
        options: [
          { id: "day-3-a", optionText: "Menghindari banjir sungai dan satwa liar" },
          { id: "day-3-b", optionText: "Agar mudah dibongkar tiap bulan" },
          { id: "day-3-c", optionText: "Untuk menara pengawas laut" },
          { id: "day-3-d", optionText: "Karena tidak ada batu di hutan" },
        ],
        correctOptionId: "day-3-a",
        explanation:
          "Rumah Betang berdiri di dekat sungai besar; konstruksi panggung melindungi puluhan keluarga dari luapan sungai.",
      },
      {
        id: "q-day-4",
        question:
          "Burung keramat yang menjadi simbol kehormatan dan kepemimpinan dalam budaya Dayak adalah?",
        options: [
          { id: "day-4-a", optionText: "Burung Jalak Bali" },
          { id: "day-4-b", optionText: "Burung Enggang (Rangkong)" },
          { id: "day-4-c", optionText: "Burung Maleo" },
          { id: "day-4-d", optionText: "Burung Kasuari" },
        ],
        correctOptionId: "day-4-b",
        explanation:
          "Burung Enggang melambangkan kesetiaan, persatuan, dan hubungan manusia dengan alam atas.",
      },
    ],
  },

  // ── SULAWESI & MALUKU ───────────────────────────────────────
  {
    marker: {
      id: "sulawesi-rotterdam",
      name: "Benteng Fort Rotterdam & Gowa",
      slug: "benteng-rotterdam",
      islandSlug: "sulawesimlk",
      posTop: "68%",
      posLeft: "36%",
      xpReward: 200,
      totalSoal: 4,
      wilayah: "Sulawesi Selatan",
      xpRequired: 450,
      thumbnail: "/images/generated/quest-thumb-sriwijaya.jpg",
      era: "Abad ke-16 – 17 M",
      deskripsi:
        "Jejak Kesultanan Gowa-Tallo, kapal layar Pinisi yang mendunia, dan keberanian Sultan Hasanuddin sang Ayam Jantan dari Timur.",
    },
    questions: [
      {
        id: "q-sul-1",
        question:
          "Nama asli Benteng Fort Rotterdam saat pertama kali dibangun oleh Kesultanan Gowa pada 1545 adalah?",
        options: [
          { id: "sul-1-a", optionText: "Benteng Ujung Pandang (Jumpandang)" },
          { id: "sul-1-b", optionText: "Benteng Marlborough" },
          { id: "sul-1-c", optionText: "Benteng Vredeburg" },
          { id: "sul-1-d", optionText: "Benteng Belgica" },
        ],
        correctOptionId: "sul-1-a",
        explanation:
          "Benteng Jumpandang berbentuk menyerupai penyu laut yang melambangkan kejayaan Gowa di darat dan lautan.",
      },
      {
        id: "q-sul-2",
        question:
          "Siapakah Sultan Gowa yang dijuluki 'De Haantjes van het Oosten' (Ayam Jantan dari Timur)?",
        options: [
          { id: "sul-2-a", optionText: "Sultan Baabullah" },
          { id: "sul-2-b", optionText: "Sultan Hasanuddin" },
          { id: "sul-2-c", optionText: "Sultan Nuku" },
          { id: "sul-2-d", optionText: "Arung Palakka" },
        ],
        correctOptionId: "sul-2-b",
        explanation:
          "Sultan Hasanuddin gigih mempertahankan kebebasan jalur perdagangan rempah Makassar melawan monopoli VOC.",
      },
      {
        id: "q-sul-3",
        question:
          "Kapal layar kayu tradisional pelaut Bugis-Makassar yang diakui UNESCO sebagai Warisan Budaya Takbenda adalah?",
        options: [
          { id: "sul-3-a", optionText: "Jukung" },
          { id: "sul-3-b", optionText: "Pinisi" },
          { id: "sul-3-c", optionText: "Kora-Kora" },
          { id: "sul-3-d", optionText: "Lancaran" },
        ],
        correctOptionId: "sul-3-b",
        explanation:
          "Seni pembuatan kapal Pinisi asal Bulukumba diakui UNESCO pada 2017 sebagai warisan maritim dunia.",
      },
      {
        id: "q-sul-4",
        question:
          "Aksara tradisional yang dipakai untuk menuliskan epos sastra I La Galigo di Sulawesi Selatan adalah?",
        options: [
          { id: "sul-4-a", optionText: "Aksara Lontara" },
          { id: "sul-4-b", optionText: "Aksara Sunda" },
          { id: "sul-4-c", optionText: "Aksara Batak" },
          { id: "sul-4-d", optionText: "Aksara Bali" },
        ],
        correctOptionId: "sul-4-a",
        explanation:
          "Epos Sureq Galigo ditulis dengan aksara Lontara dan merupakan salah satu karya sastra terpanjang di dunia.",
      },
    ],
  },
  {
    marker: {
      id: "maluku-ternate",
      name: "Kesultanan Ternate & Rempah",
      slug: "kesultanan-ternate",
      islandSlug: "sulawesimlk",
      posTop: "32%",
      posLeft: "72%",
      xpReward: 220,
      totalSoal: 4,
      wilayah: "Maluku Utara",
      xpRequired: 750,
      thumbnail: "/images/generated/quest-thumb-majapahit.jpg",
      era: "Abad ke-13 – 17 M",
      deskripsi:
        "Kepulauan Rempah legendaris penghasil cengkih dan pala yang menarik pelayar dari seluruh penjuru dunia menuju Nusantara Timur.",
    },
    questions: [
      {
        id: "q-mal-1",
        question:
          "Komoditas rempah endemik Maluku Utara yang dahulu nilainya setara emas di pasar dunia adalah?",
        options: [
          { id: "mal-1-a", optionText: "Cengkih dan Pala" },
          { id: "mal-1-b", optionText: "Teh dan Kopi" },
          { id: "mal-1-c", optionText: "Kapas dan Sutra" },
          { id: "mal-1-d", optionText: "Tebu dan Gandum" },
        ],
        correctOptionId: "mal-1-a",
        explanation:
          "Ternate, Tidore, dan Banda adalah satu-satunya sumber cengkih dan pala dunia selama berabad-abad.",
      },
      {
        id: "q-mal-2",
        question:
          "Sultan Ternate yang berhasil mengusir Portugis dari Maluku pada tahun 1575 dan memperluas wilayah hingga 72 pulau adalah?",
        options: [
          { id: "mal-2-a", optionText: "Sultan Hairun" },
          { id: "mal-2-b", optionText: "Sultan Baabullah" },
          { id: "mal-2-c", optionText: "Kapitan Pattimura" },
          { id: "mal-2-d", optionText: "Sultan Mansur" },
        ],
        correctOptionId: "mal-2-b",
        explanation:
          "Sultan Baabullah bergelar Penguasa 72 Pulau membawa Kesultanan Ternate ke puncak kejayaan.",
      },
      {
        id: "q-mal-3",
        question:
          "Perahu perang tradisional Maluku yang digerakkan puluhan pendayung dalam armada laut bernama?",
        options: [
          { id: "mal-3-a", optionText: "Kora-Kora" },
          { id: "mal-3-b", optionText: "Jong Jawa" },
          { id: "mal-3-c", optionText: "Cadik Bali" },
          { id: "mal-3-d", optionText: "Padewakang" },
        ],
        correctOptionId: "mal-3-a",
        explanation:
          "Kora-Kora adalah perahu perang cepat kebanggaan maritim Kesultanan Ternate, Tidore, dan Maluku.",
      },
      {
        id: "q-mal-4",
        question:
          "Persekutuan kerajaan di Maluku yang dipimpin Kesultanan Ternate dikenal dengan sebutan apa?",
        options: [
          { id: "mal-4-a", optionText: "Uli Lima" },
          { id: "mal-4-b", optionText: "Uli Siwa" },
          { id: "mal-4-c", optionText: "Wali Songo" },
          { id: "mal-4-d", optionText: "Sapu Jagat" },
        ],
        correctOptionId: "mal-4-a",
        explanation:
          "Uli Lima (Persekutuan Lima) dipimpin Ternate, sedangkan Uli Siwa (Persekutuan Sembilan) dipimpin Tidore.",
      },
    ],
  },

  // ── BALI & NUSA TENGGARA ────────────────────────────────────
  {
    marker: {
      id: "bali-besakih",
      name: "Pura Besakih & Subak Bali",
      slug: "pura-besakih",
      islandSlug: "bali-nusa-tenggara",
      posTop: "42%",
      posLeft: "18%",
      xpReward: 190,
      totalSoal: 4,
      wilayah: "Bali",
      xpRequired: 350,
      thumbnail: "/images/generated/quest-thumb-majapahit.jpg",
      era: "Abad ke-9 M – Kini",
      deskripsi:
        "Kompleks pura agung di lereng Gunung Agung serta sistem irigasi tradisional Subak berlandaskan filosofi Tri Hita Karana.",
    },
    questions: [
      {
        id: "q-bal-1",
        question:
          "Sistem irigasi persawahan tradisional Bali yang diakui UNESCO karena harmoni manusia, alam, dan spiritualitas adalah?",
        options: [
          { id: "bal-1-a", optionText: "Subak" },
          { id: "bal-1-b", optionText: "Terasering Dieng" },
          { id: "bal-1-c", optionText: "Sasi" },
          { id: "bal-1-d", optionText: "Awig-Awig" },
        ],
        correctOptionId: "bal-1-a",
        explanation:
          "Lanskap Budaya Subak Bali ditetapkan UNESCO sebagai Situs Warisan Dunia pada tahun 2012.",
      },
      {
        id: "q-bal-2",
        question:
          "Filosofi keseimbangan tiga hubungan harmonis di Bali (Tuhan, sesama manusia, dan alam) disebut?",
        options: [
          { id: "bal-2-a", optionText: "Tri Hita Karana" },
          { id: "bal-2-b", optionText: "Catur Warna" },
          { id: "bal-2-c", optionText: "Panca Sila" },
          { id: "bal-2-d", optionText: "Tat Twam Asi" },
        ],
        correctOptionId: "bal-2-a",
        explanation:
          "Tri Hita Karana menjadi fondasi tata ruang, pertanian Subak, hingga kehidupan bermasyarakat di Bali.",
      },
      {
        id: "q-bal-3",
        question:
          "Pura Agung Besakih yang merupakan pura terbesar di Bali terletak di lereng gunung apa?",
        options: [
          { id: "bal-3-a", optionText: "Gunung Batur" },
          { id: "bal-3-b", optionText: "Gunung Agung" },
          { id: "bal-3-c", optionText: "Gunung Rinjani" },
          { id: "bal-3-d", optionText: "Gunung Semeru" },
        ],
        correctOptionId: "bal-3-b",
        explanation:
          "Pura Besakih berdiri megah di lereng barat daya Gunung Agung, Kabupaten Karangasem.",
      },
      {
        id: "q-bal-4",
        question:
          "Tarian tradisional Bali yang memadukan paduan suara puluhan penari pria meneriakkan 'cak-cak-cak' mengisahkan Ramayana adalah?",
        options: [
          { id: "bal-4-a", optionText: "Tari Pendet" },
          { id: "bal-4-b", optionText: "Tari Kecak" },
          { id: "bal-4-c", optionText: "Tari Legong" },
          { id: "bal-4-d", optionText: "Tari Baris" },
        ],
        correctOptionId: "bal-4-b",
        explanation:
          "Tari Kecak tidak menggunakan gamelan, melainkan ritme vokal yang memukau dari lingkaran penari.",
      },
    ],
  },
  {
    marker: {
      id: "ntt-komodo",
      name: "Nusa Komodo & Tenun Ikat",
      slug: "nusa-komodo",
      islandSlug: "bali-nusa-tenggara",
      posTop: "56%",
      posLeft: "68%",
      xpReward: 210,
      totalSoal: 4,
      wilayah: "Nusa Tenggara Timur",
      xpRequired: 650,
      thumbnail: "/images/generated/quest-backdrop-temple.jpg",
      era: "Warisan Alam & Budaya",
      deskripsi:
        "Habitat satwa purba Komodo, rumah adat Mbaru Niang di Wae Rebo, dan tradisi tenun ikat serta alat musik Sasando dari Pulau Rote.",
    },
    questions: [
      {
        id: "q-ntt-1",
        question:
          "Alat musik petik khas Pulau Rote, Nusa Tenggara Timur, yang menggunakan daun lontar sebagai resonator adalah?",
        options: [
          { id: "ntt-1-a", optionText: "Sasando" },
          { id: "ntt-1-b", optionText: "Angklung" },
          { id: "ntt-1-c", optionText: "Saluang" },
          { id: "ntt-1-d", optionText: "Gendang Beleq" },
        ],
        correctOptionId: "ntt-1-a",
        explanation:
          "Sasando berasal dari kata 'sasandu' yang berarti alat yang bergetar atau berbunyi.",
      },
      {
        id: "q-ntt-2",
        question:
          "Desa adat di pegunungan Manggarai, Flores, yang terkenal dengan tujuh rumah kerucut Mbaru Niang adalah?",
        options: [
          { id: "ntt-2-a", optionText: "Penglipuran" },
          { id: "ntt-2-b", optionText: "Wae Rebo" },
          { id: "ntt-2-c", optionText: "Baduy Dalam" },
          { id: "ntt-2-d", optionText: "Kete Kesu" },
        ],
        correctOptionId: "ntt-2-b",
        explanation:
          "Wae Rebo meraih penghargaan UNESCO Asia-Pacific Award of Excellence atas pelestarian arsitektur Mbaru Niang.",
      },
      {
        id: "q-ntt-3",
        question:
          "Dalam cerita rakyat setempat di Pulau Komodo, satwa Komodo dihormati sebagai saudara kembar manusia yang disebut?",
        options: [
          { id: "ntt-3-a", optionText: "Ora" },
          { id: "ntt-3-b", optionText: "Garuda" },
          { id: "ntt-3-c", optionText: "Naga Besukih" },
          { id: "ntt-3-d", optionText: "Pesut" },
        ],
        correctOptionId: "ntt-3-a",
        explanation:
          "Penduduk lokal menyebut Komodo sebagai 'Ora' dan hidup berdampingan menjaga kelestariannya.",
      },
      {
        id: "q-ntt-4",
        question:
          "Danau vulkanik tiga warna yang terkenal di Kabupaten Ende, Pulau Flores, bernama?",
        options: [
          { id: "ntt-4-a", optionText: "Danau Toba" },
          { id: "ntt-4-b", optionText: "Danau Kelimutu" },
          { id: "ntt-4-c", optionText: "Danau Sentani" },
          { id: "ntt-4-d", optionText: "Danau Poso" },
        ],
        correctOptionId: "ntt-4-b",
        explanation:
          "Tiga kawah Danau Kelimutu dipercaya masyarakat Lio sebagai tempat bersemayamnya arwah leluhur.",
      },
    ],
  },

  // ── PAPUA ───────────────────────────────────────────────────
  {
    marker: {
      id: "papua-baliem",
      name: "Lembah Baliem & Honai",
      slug: "lembah-baliem",
      islandSlug: "papua",
      posTop: "56%",
      posLeft: "56%",
      xpReward: 240,
      totalSoal: 4,
      wilayah: "Papua Pegunungan",
      xpRequired: 900,
      thumbnail: "/images/generated/quest-backdrop-temple.jpg",
      era: "Tradisi Pegunungan Tengah",
      deskripsi:
        "Kearifan suku Dani, Lani, dan Yali di Lembah Baliem dengan arsitektur hangat rumah Honai, tradisi Bakar Batu, dan Noken.",
    },
    questions: [
      {
        id: "q-pap-1",
        question:
          "Tas anyaman tradisional dari serat kulit kayu khas Papua yang diakui UNESCO sebagai Warisan Budaya Takbenda adalah?",
        options: [
          { id: "pap-1-a", optionText: "Noken" },
          { id: "pap-1-b", optionText: "Ulos" },
          { id: "pap-1-c", optionText: "Songket" },
          { id: "pap-1-d", optionText: "Tapis" },
        ],
        correctOptionId: "pap-1-a",
        explanation:
          "Noken dibawa menggunakan kepala dan melambangkan kehidupan yang baik, kedamaian, dan kesuburan.",
      },
      {
        id: "q-pap-2",
        question:
          "Tradisi memasak bersama masyarakat pegunungan Papua sebagai lambang syukur dan perdamaian disebut?",
        options: [
          { id: "pap-2-a", optionText: "Bakar Batu (Barapen)" },
          { id: "pap-2-b", optionText: "Sekaten" },
          { id: "pap-2-c", optionText: "Ngaben" },
          { id: "pap-2-d", optionText: "Tabuik" },
        ],
        correctOptionId: "pap-2-a",
        explanation:
          "Upacara Bakar Batu mempererat persaudaraan antar-kampung dengan memasak umbi dan sayur memakai batu panas.",
      },
      {
        id: "q-pap-3",
        question:
          "Mengapa rumah adat Honai dibangun berbentuk bundar kecil beratap jerami tanpa jendela?",
        options: [
          { id: "pap-3-a", optionText: "Menjaga suhu dalam rumah tetap hangat di pegunungan dingin" },
          { id: "pap-3-b", optionText: "Agar mudah dipindahkan ke laut" },
          { id: "pap-3-c", optionText: "Untuk menyimpan kapal layar" },
          { id: "pap-3-d", optionText: "Karena lahan datar sangat luas" },
        ],
        correctOptionId: "pap-3-a",
        explanation:
          "Lembah Baliem berada di ketinggian ~1.600 mdpl; bentuk Honai sangat efektif memerangkap kehangatan perapian.",
      },
      {
        id: "q-pap-4",
        question:
          "Alat musik pukul tradisional Papua dan Maluku berbentuk tabung kayu berukir dengan membran kulit adalah?",
        options: [
          { id: "pap-4-a", optionText: "Tifa" },
          { id: "pap-4-b", optionText: "Rebab" },
          { id: "pap-4-c", optionText: "Saron" },
          { id: "pap-4-d", optionText: "Bonang" },
        ],
        correctOptionId: "pap-4-a",
        explanation:
          "Tifa mengiringi tarian perang, penyambutan tamu, hingga perayaan adat di Papua dan Maluku.",
      },
    ],
  },
  {
    marker: {
      id: "papua-rajaampat",
      name: "Kepulauan Raja Ampat",
      slug: "raja-ampat",
      islandSlug: "papua",
      posTop: "36%",
      posLeft: "23%",
      xpReward: 250,
      totalSoal: 4,
      wilayah: "Papua Barat Daya",
      xpRequired: 1200,
      thumbnail: "/images/generated/quest-thumb-sriwijaya.jpg",
      era: "Legenda Empat Raja",
      deskripsi:
        "Gugusan pulau karst zamrud di jantung segitiga terumbu karang dunia, rumah legenda Empat Raja (Waigeo, Misool, Salawati, Batanta).",
    },
    questions: [
      {
        id: "q-raj-1",
        question:
          "Empat pulau utama yang menjadi asal mula nama 'Raja Ampat' adalah Waigeo, Misool, Batanta, dan?",
        options: [
          { id: "raj-1-a", optionText: "Salawati" },
          { id: "raj-1-b", optionText: "Biak" },
          { id: "raj-1-c", optionText: "Halmahera" },
          { id: "raj-1-d", optionText: "Seram" },
        ],
        correctOptionId: "raj-1-a",
        explanation:
          "Menurut legenda setempat, empat telur menetas menjadi raja yang memimpin Waigeo, Misool, Salawati, dan Batanta.",
      },
      {
        id: "q-raj-2",
        question:
          "Kearifan lokal masyarakat pesisir Papua dan Maluku dalam menutup sementara area laut untuk konservasi disebut?",
        options: [
          { id: "raj-2-a", optionText: "Sasi Laut" },
          { id: "raj-2-b", optionText: "Subak" },
          { id: "raj-2-c", optionText: "Sedekah Bumi" },
          { id: "raj-2-d", optionText: "Lompat Batu" },
        ],
        correctOptionId: "raj-2-a",
        explanation:
          "Tradisi Sasi menjaga kelestarian teripang, lobster, dan terumbu karang secara berkelanjutan.",
      },
      {
        id: "q-raj-3",
        question:
          "Burung endemik berbulu indah yang menjadi kebanggaan Tanah Papua dijuluki 'Bird of Paradise' adalah?",
        options: [
          { id: "raj-3-a", optionText: "Cenderawasih" },
          { id: "raj-3-b", optionText: "Elang Jawa" },
          { id: "raj-3-c", optionText: "Merak Hijau" },
          { id: "raj-3-d", optionText: "Kakatua Jambul Kuning" },
        ],
        correctOptionId: "raj-3-a",
        explanation:
          "Burung Cenderawasih (Paradisaeidae) memiliki keindahan bulu yang dijuluki burung surga.",
      },
      {
        id: "q-raj-4",
        question:
          "Situs lukisan dinding gua prasejarah berwarna merah oker di kawasan Raja Ampat banyak ditemukan di pulau?",
        options: [
          { id: "raj-4-a", optionText: "Misool" },
          { id: "raj-4-b", optionText: "Bali" },
          { id: "raj-4-c", optionText: "Nias" },
          { id: "raj-4-d", optionText: "Bangka" },
        ],
        correctOptionId: "raj-4-a",
        explanation:
          "Tebing karst Misool menyimpan lukisan cadas purba berupa telapak tangan, ikan, dan perahu berusia ribuan tahun.",
      },
    ],
  },
];

export const DEMO_DAILY_QUIZ_POOL: Array<{
  id: string;
  pertanyaan: string;
  options: { id: string; optionText: string }[];
  correctOptionId: string;
  xpReward: number;
  explanation: string;
}> = [
  {
    id: "daily-nusantara-1",
    pertanyaan:
      "Siapakah pengarang Kitab Negarakertagama yang menggambarkan kejayaan Nusantara pada masa Hayam Wuruk?",
    options: [
      { id: "dq-1-a", optionText: "Mpu Prapanca" },
      { id: "dq-1-b", optionText: "Mpu Sedah" },
      { id: "dq-1-c", optionText: "Mpu Panuluh" },
      { id: "dq-1-d", optionText: "Mpu Kanwa" },
    ],
    correctOptionId: "dq-1-a",
    xpReward: 75,
    explanation:
      "Mpu Prapanca menulis Kakawin Desawarnana (Negarakertagama) pada 1365 M tentang wilayah dan budaya Majapahit.",
  },
  {
    id: "daily-nusantara-2",
    pertanyaan:
      "Kerajaan maritim abad ke-7 di Sumatra yang menguasai perdagangan Selat Malaka adalah?",
    options: [
      { id: "dq-2-a", optionText: "Kerajaan Tarumanegara" },
      { id: "dq-2-b", optionText: "Kemaharajaan Sriwijaya" },
      { id: "dq-2-c", optionText: "Kerajaan Singhasari" },
      { id: "dq-2-d", optionText: "Kerajaan Kalingga" },
    ],
    correctOptionId: "dq-2-b",
    xpReward: 75,
    explanation:
      "Sriwijaya menjadi poros maritim Asia Tenggara sekaligus pusat pembelajaran agama Buddha.",
  },
];

export const INITIAL_DEMO_WEEKLY_TASKS: WeeklyTask[] = [
  {
    id: "task-complete-levels",
    type: "complete_levels",
    judul: "Penjelajah Situs",
    deskripsi: "Selesaikan 2 quest sejarah di Peta Nusantara",
    xpReward: 150,
    progress: 0,
    target: 2,
    sudahClaim: false,
    isCompleted: false,
    progressPercent: 0,
  },
  {
    id: "task-perfect-score",
    type: "perfect_score",
    judul: "Cendekiawan Tanpa Cela",
    deskripsi: "Raih skor 100% pada 1 quest Nusantara",
    xpReward: 120,
    progress: 0,
    target: 1,
    sudahClaim: false,
    isCompleted: false,
    progressPercent: 0,
  },
  {
    id: "task-login-streak",
    type: "login_streak",
    judul: "Penjaga Lontar Harian",
    deskripsi: "Jawab 1 Quiz Harian di Beranda",
    xpReward: 80,
    progress: 0,
    target: 1,
    sudahClaim: false,
    isCompleted: false,
    progressPercent: 0,
  },
  {
    id: "task-collect-xp",
    type: "collect_xp",
    judul: "Pemburu Pengalaman",
    deskripsi: "Kumpulkan total 300 XP dari aktivitas bermain",
    xpReward: 100,
    progress: 120,
    target: 300,
    sudahClaim: false,
    isCompleted: false,
    progressPercent: 40,
  },
];

export const DEMO_LEADERBOARD_RIVALS: Omit<LeaderboardPlayer, "rank">[] = [
  {
    id: "rival-1",
    name: "GajahMada_ID",
    avatar: "/images/avatar/mas_jaka.png",
    xp: 2450,
    level: 5,
    isCurrentUser: false,
  },
  {
    id: "rival-2",
    name: "RatuKalinyamat",
    avatar: "/images/avatar/lilis.png",
    xp: 1890,
    level: 4,
    isCurrentUser: false,
  },
  {
    id: "rival-3",
    name: "NusaCartographer",
    avatar: "/images/avatar/mas_jaka.png",
    xp: 1420,
    level: 3,
    isCurrentUser: false,
  },
  {
    id: "rival-4",
    name: "SrikandiBorneo",
    avatar: "/images/avatar/lilis.png",
    xp: 980,
    level: 2,
    isCurrentUser: false,
  },
  {
    id: "rival-5",
    name: "PelautPinisi",
    avatar: "/images/avatar/mas_jaka.png",
    xp: 640,
    level: 2,
    isCurrentUser: false,
  },
  {
    id: "rival-6",
    name: "LontarBali",
    avatar: "/images/avatar/lilis.png",
    xp: 310,
    level: 1,
    isCurrentUser: false,
  },
];

export function getDemoDailyQuiz(): DailyQuiz {
  const item = DEMO_DAILY_QUIZ_POOL[0];
  return {
    id: item.id,
    pertanyaan: item.pertanyaan,
    type: "multiple_choice",
    options: item.options,
    xpReward: item.xpReward,
    sudahDikerjakan: false,
    jawabanBenarOptionId: null,
    result: null,
  };
}
