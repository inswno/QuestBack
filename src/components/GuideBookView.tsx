import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  EyeOff,
  Flame,
  Printer,
  ShieldCheck,
  Smile,
  Timer,
  Users,
} from 'lucide-react';
import {
  AVATARS,
  BADGES,
  CATEGORY_META,
  DIRECTION_META,
  HERO_TAVERN_IMAGE,
  MEME_TEMPLATES,
  MOOD_OPTIONS,
  PHASES,
  ROOM_MODES,
  RPG_CLASSES,
  XP_REWARDS,
} from '../lib/gameData';
import { AvatarImg } from './AvatarImg';

interface GuideBookViewProps {
  onStartPlaying: () => void;
  onOpenMemeStudio: () => void;
}

const TOC_ITEMS = [
  { id: 'tentang', num: '01', label: 'Tentang QuestBack' },
  { id: 'mode', num: '02', label: 'Mode Main & Kapasitas' },
  { id: 'alur', num: '03', label: 'Alur 5 Tahap' },
  { id: 'rpg', num: '04', label: 'Avatar, XP & Badge' },
  { id: 'meme', num: '05', label: 'Meme Studio' },
  { id: 'moderator', num: '06', label: 'Panduan Moderator' },
];

const XP_TABLE = [
  { action: 'Buat ruang retrospective baru', xp: XP_REWARDS.CREATE_ROOM, note: 'Otomatis menjadi Moderator' },
  { action: 'Gabung ke ruang tim', xp: XP_REWARDS.JOIN_ROOM, note: 'Lewat kode atau link undangan' },
  { action: 'Kirim kartu feedback (anonim / terbuka)', xp: XP_REWARDS.POST_CARD, note: 'Keluh kesah, win, ide, atau lintas tim' },
  { action: 'Beri vote pada kartu atau reaksi meme', xp: XP_REWARDS.UPVOTE_CARD, note: '1 vote unik per item' },
  { action: 'Selesaikan action plan & PIC', xp: XP_REWARDS.RESOLVE_CARD, note: 'Reward terbesar untuk solusi nyata' },
  { action: 'Bagikan meme ke galeri ruang', xp: XP_REWARDS.SHARE_MEME, note: 'Cairkan suasana ice breaking' },
];

const STAGE_DURATIONS: Record<string, string> = {
  ICE_BREAKING: '3–5 mnt',
  VENT_ANON: '5–10 mnt',
  VOTE_DISCUSS: '10 mnt',
  ACTION_PLAN: '5–10 mnt',
  SUMMARY: '3–5 mnt',
};

const SAFE_RULES = [
  {
    title: 'Fokus pada proses, bukan menyalahkan orang',
    desc: 'Bahas alur cut-off nota, rekonsiliasi, atau template laporan — bukan menyerang individu tertentu.',
  },
  {
    title: 'Hormati ruang aman & mode anonim',
    desc: 'Jangan menebak siapa penulis kartu anonim. Tanggapi isi masukannya secara objektif dan tenang.',
  },
  {
    title: 'Tutup setiap isu prioritas dengan Action Plan',
    desc: 'Pilih kartu dengan vote terbanyak lalu isi langkah nyata dan satu PIC penanggung jawab.',
  },
  {
    title: 'Simpan hasil rapat lewat Notulen (.md)',
    desc: 'Setelah masuk tahap Rangkuman, salin atau unduh notulen untuk dibagikan ke grup kerja tim.',
  },
];

export function GuideBookView({ onStartPlaying, onOpenMemeStudio }: GuideBookViewProps) {
  const [coverFailed, setCoverFailed] = useState(false);

  return (
    <div className="guide-print-root max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-14">
      {/* Cover / Hero */}
      <section className="guide-card rounded-2xl bg-[#182230] border border-[#2a3a50] overflow-hidden grid lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-amber-400 flex items-center gap-2">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Buku Panduan Resmi · Edisi Akuntansi & Keuangan</span>
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold leading-[1.08] tracking-tight text-white">
              Panduan Bermain QuestBack
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Pegangan ringkas untuk pemain dan Moderator agar sesi retrospective — sendiri, berdua, maupun gabungan 1 Moderator + 9 Anggota — berjalan seru, jujur, dan menghasilkan perbaikan nyata.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Cetak / Simpan PDF
            </button>
            <button
              type="button"
              onClick={onStartPlaying}
              className="px-5 py-2.5 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-slate-100 font-medium text-sm hover:border-amber-400 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              Mulai Bermain
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-[#0f1722]">
          {coverFailed ? (
            <div className="w-full h-full bg-gradient-to-br from-emerald-950 via-slate-900 to-amber-950 flex items-center justify-center p-8 text-center">
              <BookOpen className="w-12 h-12 text-amber-400" />
            </div>
          ) : (
            <img
              src={HERO_TAVERN_IMAGE}
              alt="Ilustrasi meja guild QuestBack"
              referrerPolicy="no-referrer"
              onError={() => setCoverFailed(true)}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#182230] via-[#182230]/20 to-transparent lg:bg-gradient-to-r lg:from-[#182230] lg:via-transparent lg:to-transparent" />
        </div>
      </section>

      {/* Table of Contents */}
      <nav aria-label="Daftar isi panduan" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 print:hidden">
        {TOC_ITEMS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="p-3 rounded-xl bg-[#182230] border border-[#2a3a50] hover:border-amber-400/60 transition-colors"
          >
            <p className="text-[11px] font-mono text-amber-400">{item.num}</p>
            <p className="text-xs font-semibold text-white mt-0.5 leading-snug">{item.label}</p>
          </a>
        ))}
      </nav>

      {/* 01. Tentang QuestBack */}
      <section id="tentang" className="space-y-5 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">01. Mengenal QuestBack</h2>
          <p className="text-sm text-slate-400">
            Arti nama, tujuan utama, dan bagaimana game ini membantu tim akuntansi & keuangan.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="guide-card p-5 rounded-xl bg-[#182230] border border-[#2a3a50] space-y-2">
            <p className="text-xs font-mono text-amber-400">QUEST</p>
            <h3 className="text-lg font-bold text-white">Misi Bersama RPG</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Setiap sesi evaluasi diibaratkan misi guild: mengumpulkan masukan, menuntaskan kendala, meraih XP, naik level, dan membuka badge.
            </p>
          </div>
          <div className="guide-card p-5 rounded-xl bg-[#182230] border border-[#2a3a50] space-y-2">
            <p className="text-xs font-mono text-emerald-400">BACK</p>
            <h3 className="text-lg font-bold text-white">Look Back & Feedback</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Meninjau kembali proses tutup buku, rekonsiliasi, pajak, dan koordinasi lintas divisi agar kesalahan yang sama tidak terulang.
            </p>
          </div>
          <div className="guide-card p-5 rounded-xl bg-[#182230] border border-[#2a3a50] space-y-2">
            <p className="text-xs font-mono text-sky-400">SAFE SPACE</p>
            <h3 className="text-lg font-bold text-white">Anonim & Konstruktif</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Saat mode anonim aktif, nama asli diganti alias RPG lucu (mis. <em>Kopi Closing Sage</em>) sehingga semua berani jujur tanpa drama.
            </p>
          </div>
        </div>
      </section>

      {/* 02. Mode Bermain & Kapasitas */}
      <section id="mode" className="space-y-5 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">02. Mode Bermain & Kapasitas Ruang</h2>
          <p className="text-sm text-slate-400">
            Pilih skala sesi sesuai kebutuhan — mulai dari refleksi sendiri sampai evaluasi satu tim penuh.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ROOM_MODES.map((m) => (
            <div key={m.value} className="guide-card p-5 rounded-xl bg-[#182230] border border-[#2a3a50] space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-base font-bold text-white">{m.label}</h3>
                <span className="text-xs font-mono text-amber-400 whitespace-nowrap">{m.capacityLabel}</span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>

        <div className="guide-card p-5 rounded-xl bg-[#0f1722] border border-[#2a3a50] flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-sm font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Cara Mengundang Partner atau Anggota</span>
            </p>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Setelah membuat ruang, bagikan <strong>Kode Ruang 6 karakter</strong> atau klik tombol <strong>Salin Link</strong> (<code className="font-mono text-amber-300">?room=KODE</code>). Anggota yang membuka link akan langsung diarahkan ke ruang setelah login Google.
            </p>
          </div>
          <p className="text-xs font-mono text-slate-400">
            Batas tim: 1 Moderator + 9 Anggota (10 total)
          </p>
        </div>
      </section>

      {/* 03. Alur Permainan 5 Tahap */}
      <section id="alur" className="space-y-5 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">03. Alur Permainan 5 Tahap</h2>
          <p className="text-sm text-slate-400">
            Moderator mengarahkan sesi berurutan memakai tombol <strong>Kembali / Lanjut</strong> serta Timer Diskusi (<span className="font-mono">3m / 5m / 10m</span>).
          </p>
        </div>

        <div className="divide-y divide-[#2a3a50] rounded-2xl bg-[#182230] border border-[#2a3a50] overflow-hidden">
          {PHASES.map((phase) => (
            <div key={phase.key} className="guide-row p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-4">
                <span className="w-9 h-9 rounded-lg bg-[#0f1722] border border-amber-400/50 text-amber-300 font-mono text-sm font-bold flex items-center justify-center shrink-0 tabular-nums">
                  {phase.step}
                </span>
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-white">{phase.label}</h3>
                  <p className="text-sm text-slate-300">{phase.hint}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400 sm:shrink-0 pl-13 sm:pl-0">
                <Timer className="w-3.5 h-3.5 text-sky-400" />
                <span>Saran: {STAGE_DURATIONS[phase.key]}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Kategori & Arah Feedback + Mood */}
        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 guide-card p-5 rounded-xl bg-[#182230] border border-[#2a3a50] space-y-3">
            <h3 className="text-base font-bold text-white">4 Kategori & Arah Kartu Feedback</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {(Object.keys(CATEGORY_META) as Array<keyof typeof CATEGORY_META>).map((key) => {
                const cat = CATEGORY_META[key];
                return (
                  <div key={key} className="space-y-1">
                    <p className={`text-sm font-semibold ${cat.colorClass}`}>{cat.label}</p>
                    <p className="text-xs text-slate-300 leading-snug">{cat.desc}</p>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-slate-400 pt-2 border-t border-[#2a3a50]/70">
              Arah komunikasi:{' '}
              {Object.values(DIRECTION_META)
                .map((d) => d.label)
                .join(' · ')}
            </p>
          </div>

          <div className="lg:col-span-5 guide-card p-5 rounded-xl bg-[#182230] border border-[#2a3a50] space-y-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Mood Check-In & Anonim</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Setiap anggota bisa menandai kondisi energi terkini (skala 1–5) di bar atas ruang:
            </p>
            <div className="grid grid-cols-1 gap-1.5 text-xs font-mono text-slate-300">
              {MOOD_OPTIONS.map((m) => (
                <div key={m.value} className="flex items-center justify-between py-1 border-b border-[#2a3a50]/50 last:border-0">
                  <span className="text-amber-300">Level {m.value}</span>
                  <span className="font-sans text-slate-200">{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 04. Avatar, Class, XP & Badges */}
      <section id="rpg" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">04. Avatar, Sistem XP & Badge</h2>
          <p className="text-sm text-slate-400">
            Kustomisasi karakter di <strong>Profil Guild</strong> — setiap 100 XP menaikkan karaktermu 1 Level.
          </p>
        </div>

        {/* Avatars + Classes */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {AVATARS.map((av) => (
            <div key={av.key} className="guide-card p-4 rounded-xl bg-[#182230] border border-[#2a3a50] flex items-center gap-3">
              <AvatarImg avatarKey={av.key} size="md" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{av.label}</p>
                <p className="text-xs text-slate-400 leading-snug mt-0.5">{av.tagline}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          {/* XP Table */}
          <div className="lg:col-span-6 guide-card p-5 rounded-xl bg-[#182230] border border-[#2a3a50] space-y-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Daftar Poin XP</span>
            </h3>
            <div className="divide-y divide-[#2a3a50]/70">
              {XP_TABLE.map((row) => (
                <div key={row.action} className="py-2.5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-white">{row.action}</p>
                    <p className="text-xs text-slate-400">{row.note}</p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-amber-300 tabular-nums whitespace-nowrap">
                    +{row.xp} XP
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* RPG Classes */}
          <div className="lg:col-span-6 guide-card p-5 rounded-xl bg-[#182230] border border-[#2a3a50] space-y-3">
            <h3 className="text-base font-bold text-white">4 Class Karakter Keuangan</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {RPG_CLASSES.map((c) => (
                <div key={c.value} className="p-3.5 rounded-lg bg-[#0f1722] border border-[#2a3a50] space-y-1">
                  <p className="text-sm font-semibold text-white">{c.value}</p>
                  <p className="text-xs text-emerald-400">{c.perk}</p>
                  <p className="text-xs text-slate-400 leading-snug">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="guide-card p-5 rounded-xl bg-[#182230] border border-[#2a3a50] space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400 shrink-0" />
              <span>8 Badge Pencapaian</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">Otomatis terbuka saat syarat tercapai</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {BADGES.map((badge) => (
              <div key={badge.id} className="p-3.5 rounded-lg bg-[#0f1722] border border-[#2a3a50] space-y-1">
                <p className="text-sm font-semibold" style={{ color: badge.accent }}>
                  {badge.name}
                </p>
                <p className="text-xs text-slate-300 leading-snug">{badge.desc}</p>
                <p className="text-[11px] text-slate-500 pt-1">{badge.requirement}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05. Meme Studio */}
      <section id="meme" className="space-y-5 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">05. Meme Studio Keuangan</h2>
            <p className="text-sm text-slate-400">
              Pencair suasana sebelum bahas selisih atau revisi — pilih template, atur teks, tambahkan stempel, lalu unduh PNG atau kirim ke ruang.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenMemeStudio}
            className="text-sm font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1.5 whitespace-nowrap cursor-pointer print:hidden"
          >
            <Smile className="w-4 h-4" />
            Buka Meme Studio
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MEME_TEMPLATES.map((tpl) => (
            <div key={tpl.id} className="guide-card p-4 rounded-xl bg-[#182230] border border-[#2a3a50] space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-white">{tpl.label}</h3>
                <span className="text-[11px] font-mono text-amber-300">{tpl.defaultSticker}</span>
              </div>
              <p className="text-xs text-slate-400">{tpl.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 06. Panduan Moderator & Etika Aman */}
      <section id="moderator" className="space-y-5 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">06. Peran Moderator & Aturan Main Aman</h2>
          <p className="text-sm text-slate-400">
            Pembuat ruang otomatis menjadi Moderator, namun perannya bisa diserahkan ke anggota lain kapan saja lewat tombol <strong>Jadikan Mod</strong> di daftar anggota.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="guide-card p-5 rounded-xl bg-[#182230] border border-amber-400/40 space-y-3">
            <h3 className="text-base font-bold text-amber-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Tugas Utama Moderator</span>
            </h3>
            <ul className="space-y-2 text-sm text-slate-200">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Mengatur perpindahan tahap dari Ice Breaking sampai Rangkuman.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Menjaga durasi diskusi memakai Timer (3m / 5m / 10m).</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Merapikan kartu duplikat, mengedit action plan final, atau menghapus ruang lama.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Menyerahkan peran Moderator ke rekan lain jika ingin bergantian memandu.</span>
              </li>
            </ul>
          </div>

          <div className="guide-card p-5 rounded-xl bg-[#182230] border border-[#2a3a50] space-y-3">
            <h3 className="text-base font-bold text-white">4 Kesepakatan Ruang Aman</h3>
            <div className="space-y-2.5">
              {SAFE_RULES.map((rule) => (
                <div key={rule.title} className="space-y-0.5">
                  <p className="text-sm font-semibold text-white">{rule.title}</p>
                  <p className="text-xs text-slate-300 leading-snug">{rule.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="p-6 sm:p-8 rounded-2xl bg-[#182230] border border-[#2a3a50] flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-white">Siap Memulai Sesi Pertamamu?</h2>
          <p className="text-sm text-slate-300">
            Coba mode Solo untuk latihan refleksi, atau undang timmu dalam ruang 1 Moderator + 9 Anggota.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartPlaying}
          className="px-6 py-3 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          Kembali ke Beranda
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
}
