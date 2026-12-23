import { useState } from 'react';
import { ArrowRight, KeyRound, Plus, ShieldCheck, Smile, Trophy, Users } from 'lucide-react';
import { AVATARS, getRoomModeMeta, HERO_TAVERN_IMAGE, ROOM_MODES } from '../lib/gameData';
import type { JoinedRoomDoc, PlayerDoc, RoomMode } from '../types/game';
import { AvatarImg } from './AvatarImg';

interface LandingViewProps {
  isSignedIn: boolean;
  player: PlayerDoc | null;
  joinedRooms: JoinedRoomDoc[];
  onSignIn: () => void;
  onStartDemo: () => void;
  onCreateRoom: (title: string, mode: RoomMode) => Promise<void>;
  onJoinRoom: (code: string) => Promise<void>;
  onOpenMemeStudio: () => void;
  onOpenProfile: () => void;
  busy: boolean;
}

export function LandingView({
  isSignedIn,
  player,
  joinedRooms,
  onSignIn,
  onStartDemo,
  onCreateRoom,
  onJoinRoom,
  onOpenMemeStudio,
  onOpenProfile,
  busy,
}: LandingViewProps) {
  const [heroError, setHeroError] = useState(false);
  const [roomTitle, setRoomTitle] = useState('');
  const [roomMode, setRoomMode] = useState<RoomMode>('mixed');
  const [joinCode, setJoinCode] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomTitle.trim()) return;
    await onCreateRoom(roomTitle.trim(), roomMode);
    setRoomTitle('');
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = joinCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (clean.length < 4) return;
    await onJoinRoom(clean);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-14">
      {/* Asymmetric Hero Split */}
      <section className="grid lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between gap-7 py-2">
          <div className="space-y-5">
            <h1 className="text-4xl sm:text-5xl font-bold leading-[1.08] tracking-tight text-[#f4f7fa]">
              Spill realita tutup buku, <span className="text-amber-400">zero drama</span>, bareng satu guild.
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-xl text-justify">
              No more retro yang kaku dan bikin overthinking. Di sini evaluasi keuangan berasa kayak main RPG santai — bebas gaskan Solo, Duo, atau satu squad bareng tim. Curhat anonim aman, naik level & koleksi badge, plus spill meme keuangan biar vibe tetap slay.
            </p>
          </div>

          {!isSignedIn ? (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onSignIn}
                disabled={busy}
                className="px-6 py-3 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 active:scale-[0.98] transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                Masuk & Mulai Main
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onStartDemo}
                disabled={busy}
                className="px-5 py-3 rounded-lg bg-emerald-500/15 border border-emerald-400/50 text-emerald-200 font-semibold text-sm hover:bg-emerald-500/25 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                Coba Akun Demo
              </button>
              <button
                type="button"
                onClick={onOpenMemeStudio}
                className="px-5 py-3 rounded-lg bg-[#182230] border border-[#2a3a50] text-slate-100 font-medium text-sm hover:bg-[#1f2d3f] transition-colors whitespace-nowrap cursor-pointer"
              >
                Coba Meme Studio
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {player && (
                <div className="flex items-center gap-4 p-4 rounded-xl bg-[#182230] border border-[#2a3a50]">
                  <AvatarImg avatarKey={player.avatarKey} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-semibold text-white truncate">{player.displayName}</span>
                      <span className="text-slate-500" aria-hidden="true">·</span>
                      <span className="font-mono text-xs text-amber-400 tabular-nums">Lv.{player.level}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">
                      {player.rpgClass} · {player.teamType === 'internal' ? 'Internal' : 'Eksternal'} · {player.teamName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenProfile}
                    className="text-xs font-medium text-amber-400 hover:text-amber-300 whitespace-nowrap cursor-pointer"
                  >
                    Ubah Profil
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreate((prev) => !prev)}
                  className="px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Buat Ruang Retro
                </button>
                <form onSubmit={handleJoin} className="flex items-center gap-2 flex-1 min-w-[230px]">
                  <div className="relative flex-1">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="Kode ruang (mis. AB12CD)"
                      maxLength={20}
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#182230] border border-[#2a3a50] text-sm font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy || joinCode.trim().length < 4}
                    className="px-4 py-2.5 rounded-lg bg-[#1f2d3f] border border-[#2a3a50] text-sm font-semibold text-white hover:bg-[#27384f] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    Gabung
                  </button>
                </form>
              </div>

              {showCreate && (
                <form
                  onSubmit={handleCreate}
                  className="p-5 rounded-xl bg-[#182230] border border-[#2a3a50] space-y-4"
                >
                  <div className="space-y-1.5">
                    <label htmlFor="room-title" className="block text-xs font-medium text-slate-300">
                      Judul sesi retrospective
                    </label>
                    <input
                      id="room-title"
                      type="text"
                      required
                      minLength={3}
                      maxLength={64}
                      value={roomTitle}
                      onChange={(e) => setRoomTitle(e.target.value)}
                      placeholder="Contoh: Retro Closing Maret & Audit Pajak"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-slate-300">Mode Bermain</span>
                    <div className="grid sm:grid-cols-3 gap-2">
                      {ROOM_MODES.slice(0, 3).map((m) => (
                        <button
                          key={m.value}
                          type="button"
                          onClick={() => setRoomMode(m.value)}
                          className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                            roomMode === m.value
                              ? 'bg-amber-500/12 border-amber-400/70 text-white'
                              : 'bg-[#0f1722] border-[#2a3a50] text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <p className="text-xs font-semibold">{m.label}</p>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 leading-snug">{m.desc}</p>
                        </button>
                      ))}
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {ROOM_MODES.slice(3).map((m) => (
                        <button
                          key={m.value}
                          type="button"
                          onClick={() => setRoomMode(m.value)}
                          className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                            roomMode === m.value
                              ? 'bg-amber-500/12 border-amber-400/70 text-white'
                              : 'bg-[#0f1722] border-[#2a3a50] text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          <p className="text-xs font-semibold">{m.label}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{m.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCreate(false)}
                      className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={busy || roomTitle.trim().length < 3}
                      className="px-5 py-2 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Buka Ruang (+30 XP)
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-[#2a3a50] bg-[#182230] min-h-[280px] lg:min-h-[380px]">
          {heroError ? (
            <div className="w-full h-full bg-gradient-to-br from-emerald-950 via-slate-900 to-amber-950 flex flex-col items-center justify-center p-8 text-center">
              <Users className="w-14 h-14 text-amber-400 mb-3" />
              <p className="font-display text-2xl font-bold text-white">Meja Guild QuestBack</p>
              <p className="text-sm text-slate-300 mt-1">Ruang aman untuk saling terbuka dan bertumbuh.</p>
            </div>
          ) : (
            <img
              src={HERO_TAVERN_IMAGE}
              alt="Ilustrasi meja guild retrospective dengan gulungan kertas dan lentera hangat"
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f1722]/90 via-[#0f1722]/20 to-transparent flex items-end p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 w-full">
              <div>
                <p className="text-xs font-medium text-amber-300">5 Tahap Kolaborasi</p>
                <p className="text-sm text-slate-100 mt-0.5">
                  Ice Breaking · Curhat Anonim · Voting · Action Plan · Rangkuman
                </p>
              </div>
              <div className="flex -space-x-2">
                {AVATARS.map((av) => (
                  <AvatarImg key={av.key} avatarKey={av.key} size="sm" className="ring-2 ring-[#0f1722]" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Joined Rooms History (when signed in) */}
      {isSignedIn && joinedRooms.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-bold text-white">Ruang Terakhir Kamu</h2>
            <span className="text-xs text-slate-400 tabular-nums">{joinedRooms.length} ruang tersimpan</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {joinedRooms.map((r) => (
              <button
                key={r.roomId}
                type="button"
                onClick={() => onJoinRoom(r.roomId)}
                className="text-left p-5 rounded-xl bg-[#182230] border border-[#2a3a50] hover:border-amber-400/60 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="font-mono text-amber-400">{r.roomId}</span>
                  <span>{r.role === 'host' ? 'Host' : 'Anggota'} · {getRoomModeMeta(r.mode).short}</span>
                </div>
                <p className="text-base font-semibold text-white mt-2 group-hover:text-amber-300 transition-colors truncate">
                  {r.title}
                </p>
                <p className="text-xs text-emerald-400 mt-3 flex items-center gap-1">
                  Masuk ruang <ArrowRight className="w-3.5 h-3.5" />
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 4-Column Game Pillars Strip */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 border-t border-[#2a3a50]/70 pt-10">
        {[
          {
            icon: ShieldCheck,
            title: 'Feedback Anonim',
            desc: 'Suarakan kendala selisih, nota terlambat, atau tekanan closing tanpa khawatir identitas terbuka.',
          },
          {
            icon: Users,
            title: 'Solo, Duo & Gabungan',
            desc: 'Main fleksibel sendiri untuk refleksi, berdua bareng partner pajak/audit, atau gabungan satu tim.',
          },
          {
            icon: Trophy,
            title: 'Level & Badge RPG',
            desc: 'Setiap refleksi, vote prioritas, dan action plan SOP memberi XP untuk menaikkan level & badge.',
          },
          {
            icon: Smile,
            title: 'Meme Studio Keuangan',
            desc: 'Cairkan stres rekonsiliasi & SPT lewat meme akuntansi instan berbasis kanvas.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="space-y-2.5 p-5 rounded-xl bg-[#182230]/70 border border-[#2a3a50]/80">
              <Icon className="w-5 h-5 text-amber-400" />
              <h3 className="text-lg font-bold text-white">{item.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Avatar Showcase Strip */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-white">Pilih Karakter Guild Favoritmu</h2>
          <p className="text-sm text-slate-400">Bebas ganti avatar dan class kapan saja di Profil Guild.</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {AVATARS.map((av) => (
            <div
              key={av.key}
              className="p-4 rounded-xl bg-[#182230] border border-[#2a3a50] flex items-center gap-3.5"
            >
              <AvatarImg avatarKey={av.key} size="md" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{av.label}</p>
                <p className="text-xs text-slate-400 leading-snug mt-0.5">{av.tagline}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
