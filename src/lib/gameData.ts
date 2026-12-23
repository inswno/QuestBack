import type {
  AvatarKey,
  FeedbackCategory,
  FeedbackDirection,
  MemeTemplateId,
  PlayerDoc,
  RoomMode,
  RoomPhase,
  RpgClass,
} from '../types/game';

export const HERO_TAVERN_IMAGE = '/src/assets/images/hero_guild_tavern_1797842463762.jpg';
export const MEME_BURNING_DUCK_IMAGE = '/src/assets/images/meme_burning_desk_1797842464160.jpg';

export interface AvatarOption {
  key: AvatarKey;
  label: string;
  tagline: string;
  src: string;
  gradient: string;
  accent: string;
}

export const AVATARS: AvatarOption[] = [
  {
    key: 'cat_mage',
    label: 'Oyen Strategi',
    tagline: 'Jeli membaca angka, cashflow, dan peluang keuangan.',
    src: '/src/assets/images/avatar_cat_mage_1797842463591.jpg',
    gradient: 'from-amber-700/60 to-slate-900',
    accent: '#f59e0b',
  },
  {
    key: 'frog_knight',
    label: 'Kodok Penjaga',
    tagline: 'Garda terdepan menjaga kestabilan anggaran dan risiko.',
    src: '/src/assets/images/avatar_frog_knight_1797842463855.jpg',
    gradient: 'from-emerald-700/60 to-slate-900',
    accent: '#10b981',
  },
  {
    key: 'shiba_bard',
    label: 'Shiba Harmoni',
    tagline: 'Pencair suasana tim saat deadline laporan keuangan.',
    src: '/src/assets/images/avatar_shiba_bard_1797842462792.jpg',
    gradient: 'from-orange-700/60 to-slate-900',
    accent: '#fb923c',
  },
  {
    key: 'bunny_rogue',
    label: 'Kelinci Cepat',
    tagline: 'Lincah merapikan data, analisis, dan keputusan finansial.',
    src: '/src/assets/images/avatar_bunny_rogue_1797842462500.jpg',
    gradient: 'from-teal-700/60 to-slate-900',
    accent: '#38bdf8',
  },
];

export const AVATAR_MAP: Record<AvatarKey, AvatarOption> = AVATARS.reduce(
  (acc, item) => ({ ...acc, [item.key]: item }),
  {} as Record<AvatarKey, AvatarOption>
);

export const RPG_CLASSES: { value: RpgClass; desc: string; perk: string }[] = [
  { value: 'Strategist', desc: 'Perancang cashflow, budgeting, dan proyeksi keuangan.', perk: 'Perencana' },
  { value: 'Bug Hunter', desc: 'Teliti melacak anomali transaksi, selisih, dan risiko.', perk: 'Analis Teliti' },
  { value: 'Vibe Keeper', desc: 'Menjaga fokus dan energi tim tetap stabil saat sibuk.', perk: 'Penjaga Vibe' },
  { value: 'Bridge Builder', desc: 'Penghubung solid divisi keuangan, operasional, dan partner.', perk: 'Kolaborator' },
];

export interface RoomModeDef {
  value: RoomMode;
  label: string;
  short: string;
  desc: string;
  capacityLabel: string;
}

export const ROOM_MODES: RoomModeDef[] = [
  {
    value: 'solo',
    label: 'Main Sendiri (Solo)',
    short: 'Solo',
    desc: 'Refleksi pribadi tutup buku, evaluasi kerja, & action plan diri sendiri',
    capacityLabel: '1 Orang',
  },
  {
    value: 'duo',
    label: 'Tim Duo (2 Orang)',
    short: 'Duo',
    desc: 'Sesi berdua bareng partner akuntansi, senior-junior, atau PIC pajak',
    capacityLabel: '2 Orang',
  },
  {
    value: 'mixed',
    label: 'Gabungan Satu Tim',
    short: 'Gabungan',
    desc: '1 Moderator + maks. 9 anggota internal & eksternal (auditor/klien/vendor)',
    capacityLabel: '1 Mod + 9 Anggota',
  },
  {
    value: 'internal',
    label: 'Internal Keuangan',
    short: 'Internal',
    desc: '1 Moderator + maks. 9 anggota akuntansi, AP/AR, pajak, dan treasury',
    capacityLabel: '1 Mod + 9 Anggota',
  },
  {
    value: 'external',
    label: 'Auditor & Partner',
    short: 'Eksternal',
    desc: '1 Moderator + maks. 9 anggota untuk sinkronisasi data dengan pihak luar',
    capacityLabel: '1 Mod + 9 Anggota',
  },
];

export function getRoomModeMeta(mode: RoomMode): RoomModeDef {
  return ROOM_MODES.find((m) => m.value === mode) ?? ROOM_MODES[2];
}

export const PHASES: { key: RoomPhase; step: number; label: string; hint: string }[] = [
  { key: 'ICE_BREAKING', step: 1, label: 'Ice Breaking', hint: 'Cek mood pasca closing & lempar meme keuangan biar cair' },
  { key: 'VENT_ANON', step: 2, label: 'Curhat Anonim', hint: 'Ungkap kendala jurnal, nota, pajak, atau kolaborasi secara aman' },
  { key: 'VOTE_DISCUSS', step: 3, label: 'Voting & Diskusi', hint: 'Prioritaskan bottleneck laporan & isu paling berdampak' },
  { key: 'ACTION_PLAN', step: 4, label: 'Action Plan', hint: 'Ubah temuan menjadi perbaikan SOP & PIC yang jelas' },
  { key: 'SUMMARY', step: 5, label: 'Rangkuman', hint: 'Lihat komitmen perbaikan, mood akhir & skor balance tim' },
];

export const CATEGORY_META: Record<
  FeedbackCategory,
  { label: string; short: string; colorClass: string; borderClass: string; dotColor: string; desc: string }
> = {
  keluh_kesah: {
    label: 'Keluh Kesah',
    short: 'Keluh Kesah',
    colorClass: 'text-rose-300',
    borderClass: 'border-rose-500/35 bg-rose-500/10',
    dotColor: '#f43f5e',
    desc: 'Selisih neraca, nota telat masuk, revisi dadakan, atau bottleneck closing',
  },
  luar_biasa: {
    label: 'Luar Biasa',
    short: 'Apresiasi',
    colorClass: 'text-emerald-300',
    borderClass: 'border-emerald-500/35 bg-emerald-500/10',
    dotColor: '#10b981',
    desc: 'Closing tepat waktu, laporan langsung balance, atau bantuan rekonsiliasi',
  },
  ide_baru: {
    label: 'Ide Baru',
    short: 'Ide Baru',
    colorClass: 'text-sky-300',
    borderClass: 'border-sky-500/35 bg-sky-500/10',
    dotColor: '#38bdf8',
    desc: 'Otomasi template Excel/ERP, cut-off bukti transaksi, atau SOP lebih rapi',
  },
  lintas_tim: {
    label: 'Lintas Tim',
    short: 'Lintas Tim',
    colorClass: 'text-amber-300',
    borderClass: 'border-amber-500/35 bg-amber-500/10',
    dotColor: '#f59e0b',
    desc: 'Catatan terbuka antara tim akuntansi, operasional, klien, atau auditor',
  },
  pemanasan: {
    label: 'Pemanasan',
    short: 'Pemanasan',
    colorClass: 'text-violet-300',
    borderClass: 'border-violet-500/40 bg-violet-500/12',
    dotColor: '#a78bfa',
    desc: 'Jawaban santai pertanyaan pemanasan / ice breaking sebelum sesi inti',
  },
};

export const DIRECTION_META: Record<FeedbackDirection, { label: string; short: string }> = {
  internal_to_internal: { label: 'Internal Keuangan → Internal', short: 'Internal' },
  internal_to_external: { label: 'Keuangan → Divisi/Eksternal', short: 'Ke Eksternal' },
  external_to_internal: { label: 'Eksternal/Divisi → Keuangan', short: 'Ke Keuangan' },
};

export const XP_REWARDS = {
  CREATE_ROOM: 30,
  JOIN_ROOM: 15,
  POST_CARD: 25,
  UPVOTE_CARD: 5,
  RESOLVE_CARD: 35,
  SHARE_MEME: 20,
  REACT_MEME: 5,
};

export function calcLevel(xp: number): number {
  return Math.max(1, Math.min(100, Math.floor(xp / 100) + 1));
}

export function xpIntoLevel(xp: number): number {
  return xp % 100;
}

export interface BadgeDef {
  id: string;
  name: string;
  desc: string;
  requirement: string;
  accent: string;
  check: (p: PlayerDoc, ctx?: { direction?: FeedbackDirection }) => boolean;
}

export const BADGES: BadgeDef[] = [
  {
    id: 'first_voice',
    name: 'First Voice',
    desc: 'Berani membuka catatan pertama di papan retro keuangan.',
    requirement: 'Kirim 1 kartu feedback',
    accent: '#f43f5e',
    check: (p) => p.cardsPosted >= 1,
  },
  {
    id: 'open_book',
    name: 'Open Ledger',
    desc: 'Konsisten menjaga keterbukaan layaknya buku besar rapi.',
    requirement: 'Kirim 5 kartu feedback',
    accent: '#fb7185',
    check: (p) => p.cardsPosted >= 5,
  },
  {
    id: 'bridge_maker',
    name: 'Bridge Maker',
    desc: 'Menghubungkan komunikasi keuangan dengan divisi lain & auditor.',
    requirement: 'Kirim feedback lintas tim',
    accent: '#f59e0b',
    check: (p, ctx) =>
      p.unlockedBadges.includes('bridge_maker') ||
      ctx?.direction === 'internal_to_external' ||
      ctx?.direction === 'external_to_internal',
  },
  {
    id: 'meme_lord',
    name: 'Meme Lord',
    desc: 'Sukses mencairkan stres tutup buku dengan humor relate.',
    requirement: 'Bagikan 1 meme ke ruang',
    accent: '#38bdf8',
    check: (p) => p.memesShared >= 1,
  },
  {
    id: 'peacemaker',
    name: 'Balancer',
    desc: 'Mengubah temuan & selisih menjadi action plan konkret.',
    requirement: 'Selesaikan 1 action plan',
    accent: '#10b981',
    check: (p) => p.resolvedCount >= 1,
  },
  {
    id: 'hype_squad',
    name: 'Hype Squad',
    desc: 'Aktif mendukung suara & lelucon rekan satu guild.',
    requirement: 'Beri 5 vote atau reaksi',
    accent: '#34d399',
    check: (p) => p.votesGiven >= 5,
  },
  {
    id: 'guild_host',
    name: 'Guild Host',
    desc: 'Memfasilitasi ruang aman untuk evaluasi Solo, Duo, atau Tim.',
    requirement: 'Buat 1 ruang retrospective',
    accent: '#fbbf24',
    check: (p) => p.roomsCreated >= 1,
  },
  {
    id: 'lv3_hero',
    name: 'Senior Lv.3',
    desc: 'Naik kasta karena konsisten memperbaiki kolaborasi tim.',
    requirement: 'Capai Level 3',
    accent: '#a7f3d0',
    check: (p) => p.level >= 3,
  },
];

export function evaluateUnlockedBadges(
  player: PlayerDoc,
  ctx?: { direction?: FeedbackDirection }
): { nextBadges: string[]; newlyUnlocked: BadgeDef[] } {
  const existing = new Set(player.unlockedBadges);
  const newlyUnlocked: BadgeDef[] = [];
  for (const badge of BADGES) {
    if (!existing.has(badge.id) && badge.check(player, ctx)) {
      existing.add(badge.id);
      newlyUnlocked.push(badge);
    }
  }
  return {
    nextBadges: Array.from(existing).slice(0, 10),
    newlyUnlocked,
  };
}

const ANON_ADJECTIVES = [
  'Kopi Closing',
  'Neraca Balance',
  'Jurnal Malam',
  'Pajak Santuy',
  'Faktur Kilat',
  'Petty Cash',
  'Audit Aman',
  'Kalkulator Sakti',
  'Buku Besar',
  'Excel Sakti',
];

const ANON_ROLES = [
  'Sage',
  'Bard',
  'Ranger',
  'Paladin',
  'Alchemist',
  'Scout',
  'Nomad',
  'Scholar',
];

export function generateAnonAlias(): { alias: string; avatarKey: AvatarKey } {
  const adj = ANON_ADJECTIVES[Math.floor(Math.random() * ANON_ADJECTIVES.length)];
  const role = ANON_ROLES[Math.floor(Math.random() * ANON_ROLES.length)];
  const avatarKey = AVATARS[Math.floor(Math.random() * AVATARS.length)].key;
  return { alias: `${adj} ${role}`, avatarKey };
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export interface MemeTemplateDef {
  id: MemeTemplateId;
  label: string;
  desc: string;
  defaultTop: string;
  defaultBottom: string;
  defaultSticker: string;
}

export const MEME_TEMPLATES: MemeTemplateDef[] = [
  {
    id: 'burning_duck',
    label: 'Tutup Buku',
    desc: 'Closing chaos tapi tetap ngopi',
    defaultTop: 'NERACA SELISIH RP 1.000 JAM 23:55',
    defaultBottom: 'GUE: TENANG, MASIH BALANCE DI HATI',
    defaultSticker: 'CLOSING!',
  },
  {
    id: 'meeting_scroll',
    label: 'Rekonsiliasi Bank',
    desc: 'Mutasi panjang belum klop juga',
    defaultTop: 'CEK MUTASI BANK 48 HALAMAN',
    defaultBottom: 'TERNYATA KURANG SATU BUKTI TRANSFER',
    defaultSticker: 'SELISIH Rp1',
  },
  {
    id: 'friday_deploy',
    label: 'Deadline SPT',
    desc: 'Lapor pajak detik-detik akhir',
    defaultTop: 'LAPOR SPT HARI TERAKHIR JAM 16:55',
    defaultBottom: 'SERVER LANGSUNG MUTER TANPA HENTI',
    defaultSticker: 'DEADLINE SPT',
  },
  {
    id: 'client_approve',
    label: 'Drama Nota & Klaim',
    desc: 'Reimburse foto blur & kepotong',
    defaultTop: 'MINTA NOTA ASLI BIAR CEPAT CAIR',
    defaultBottom: 'YANG DIKIRIM: FOTO STRUK BLUR SETENGAH',
    defaultSticker: 'NO CAP',
  },
  {
    id: 'demo_bug',
    label: 'Excel vs Audit',
    desc: 'Balance di laptop, beda pas audit',
    defaultTop: 'DRAFT EXCEL SENDIRI: SELISIH RP 0',
    defaultBottom: 'PAS DICEK AUDITOR: KOK BEDA AKUN?',
    defaultSticker: 'AUDIT MODE',
  },
  {
    id: 'scope_dragon',
    label: 'Jurnal Penyesuaian',
    desc: 'Revisi dadakan saat laporan dicetak',
    defaultTop: 'LAPORAN KEUANGAN SUDAH SIAP RILIS',
    defaultBottom: 'DIVISI LAIN: "OH YA, ADA NOTA BULAN LALU"',
    defaultSticker: 'BALANCE!',
  },
  {
    id: 'ai_audit',
    label: 'AI Finance 2027',
    desc: 'Trend pakai AI buat cek angka & rumus',
    defaultTop: 'MINTA AI CEK RUMUS EXCEL KEUANGAN',
    defaultBottom: 'MALAH DIKASIH SARAN RESTRUKTURISASI',
    defaultSticker: 'AI VERIFIED?',
  },
  {
    id: 'doom_spending',
    label: 'Budget vs Realita',
    desc: 'Resolusi hemat vs biaya subscription 2027',
    defaultTop: 'RENCANA BUDGET 2027: HEMAT & RAMPING',
    defaultBottom: 'REALITA: LANGGANAN TOOLS NAMBAH TERUS',
    defaultSticker: 'OVER BUDGET',
  },
  {
    id: 'cashflow_roller',
    label: 'Cashflow Harian',
    desc: 'Naik tajam pagi, turun drastis sore',
    defaultTop: 'SALDO PAGI: MODE SULTAN PENUH',
    defaultBottom: 'SORE HABIS BAYAR VENDOR: MODE HEMAT',
    defaultSticker: 'LIQUIDITY',
  },
  {
    id: 'soft_close',
    label: 'Soft Close H+2',
    desc: 'Janji closing cepat tapi nyangkut approval',
    defaultTop: 'TARGET 2027: CLOSING H+2 TANPA LEMBUR',
    defaultBottom: 'STATUS: MENUNGGU 1 APPROVAL LAGI YA',
    defaultSticker: 'PENDING 1',
  },
];

export const MEME_STICKERS = [
  '',
  'BALANCE!',
  'SELISIH Rp1',
  'AUDIT MODE',
  'DEADLINE SPT',
  'CLOSING!',
  'AI VERIFIED?',
  'OVER BUDGET',
  'LIQUIDITY',
  'NO CAP',
  'VALID',
];
export const MEME_TEXT_COLORS = ['#ffffff', '#fde047', '#6ee7b7', '#fda4af', '#7dd3fc'];

export const MOOD_OPTIONS = [
  { value: 1, label: 'Burnout' },
  { value: 2, label: 'Pusing Selisih' },
  { value: 3, label: 'Netral' },
  { value: 4, label: 'Balance' },
  { value: 5, label: 'Closing Happy' },
];

export const ICE_BREAKING_PROMPTS: string[] = [
  'Kalau proses tutup buku bulan ini jadi judul lagu, judulnya apa?',
  'Satu drama nota atau bukti transfer paling kocak minggu ini?',
  'Pilih satu: selisih Rp 100 dicari semalaman atau istirahat dulu lalu cek pagi?',
  'Minuman wajib apa yang paling menyelamatkanmu saat closing atau lapor SPT?',
  'Kalau Excel bisa bicara, kira-kira dia mau bilang apa ke kamu hari ini?',
  'Momen kecil apa dari rekan kerja atau divisi lain yang bikin tugasmu jauh lebih ringan?',
  'Satu fitur ajaib yang kamu inginkan biar rekonsiliasi bank beres dalam 5 menit?',
  'Tim mana yang paling sering bikin jantung deg-degan pas H-1 closing?',
  'Kalau laporan keuangan akhirnya balance tanpa revisi, ekspresi kamu kayak apa?',
  'Satu hal yang mau kamu apresiasi dari dirimu sendiri setelah melewati deadline pajak?',
];

export const QUICK_FEEDBACK_STARTERS: Record<FeedbackCategory, string[]> = {
  keluh_kesah: [
    'Bukti nota / invoice dari divisi lain sering masuk lewat tanggal cut-off sehingga closing molor.',
    'Masih ada selisih kecil saat rekonsiliasi bank karena keterangan transfer kurang jelas.',
  ],
  luar_biasa: [
    'Apresiasi untuk tim yang bantu verifikasi transaksi dengan cepat sebelum deadline laporan.',
    'Proses closing bulan ini lebih rapi karena file arsip sudah disusun sesuai urutan akun.',
  ],
  ide_baru: [
    'Usul buat checklist cut-off H-3 yang dibagikan ke semua divisi agar nota masuk tepat waktu.',
    'Usul standarisasi format nama file bukti transfer supaya pelacakan & audit lebih cepat.',
  ],
  lintas_tim: [
    'Untuk tim operasional/partner: mohon cantumkan nomor PO atau deskripsi singkat di setiap pengajuan.',
    'Untuk tim keuangan: update status pencairan reimburse secara berkala agar tim lain mudah memantau.',
  ],
  pemanasan: [
    'Kalau Excel bisa bicara: "Tolong jangan tutup tanpa save, apalagi pas VLOOKUP sudah rapi!"',
    'Minuman penyelamat closing: es kopi susu gula aren + air putih biar tetap fokus.',
  ],
};

