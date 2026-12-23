import { useEffect, useState } from 'react';
import { Award, Check, Lock, Save } from 'lucide-react';
import { AVATARS, BADGES, getRoomModeMeta, RPG_CLASSES, xpIntoLevel } from '../lib/gameData';
import type { AvatarKey, JoinedRoomDoc, PlayerDoc, RpgClass, TeamType } from '../types/game';
import { AvatarImg } from './AvatarImg';

interface ProfileViewProps {
  isSignedIn: boolean;
  player: PlayerDoc | null;
  joinedRooms: JoinedRoomDoc[];
  onSignIn: () => void;
  onStartDemo: () => void;
  onSaveProfile: (patch: {
    displayName: string;
    avatarKey: AvatarKey;
    rpgClass: RpgClass;
    teamType: TeamType;
    teamName: string;
  }) => Promise<void>;
  onOpenRoom: (roomId: string) => Promise<void>;
  busy: boolean;
}

export function ProfileView({
  isSignedIn,
  player,
  joinedRooms,
  onSignIn,
  onStartDemo,
  onSaveProfile,
  onOpenRoom,
  busy,
}: ProfileViewProps) {
  const [displayName, setDisplayName] = useState(player?.displayName ?? '');
  const [avatarKey, setAvatarKey] = useState<AvatarKey>(player?.avatarKey ?? 'cat_mage');
  const [rpgClass, setRpgClass] = useState<RpgClass>(player?.rpgClass ?? 'Bridge Builder');
  const [teamType, setTeamType] = useState<TeamType>(player?.teamType ?? 'internal');
  const [teamName, setTeamName] = useState(player?.teamName ?? 'Tim Produk');

  useEffect(() => {
    if (player) {
      setDisplayName(player.displayName);
      setAvatarKey(player.avatarKey);
      setRpgClass(player.rpgClass);
      setTeamType(player.teamType);
      setTeamName(player.teamName);
    }
  }, [player]);

  if (!isSignedIn || !player) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-5">
        <div className="flex justify-center gap-3">
          {AVATARS.map((av) => (
            <AvatarImg key={av.key} avatarKey={av.key} size="md" />
          ))}
        </div>
        <h1 className="text-3xl font-bold text-white">Siapkan Karakter RPG Kamu</h1>
        <p className="text-slate-300 max-w-md mx-auto text-center">
          Masuk untuk menyimpan progres secara permanen, atau coba Akun Demo tanpa email (data sementara).
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onSignIn}
            className="px-6 py-3 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors cursor-pointer"
          >
            Masuk & Buat Karakter
          </button>
          <button
            type="button"
            onClick={onStartDemo}
            className="px-6 py-3 rounded-lg bg-emerald-500/15 border border-emerald-400/50 text-emerald-200 font-semibold text-sm hover:bg-emerald-500/25 transition-colors cursor-pointer"
          >
            Coba Akun Demo
          </button>
        </div>
      </div>
    );
  }

  const levelProgress = xpIntoLevel(player.xp);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (displayName.trim().length < 2 || teamName.trim().length < 2) return;
    await onSaveProfile({
      displayName: displayName.trim().slice(0, 32),
      avatarKey,
      rpgClass,
      teamType,
      teamName: teamName.trim().slice(0, 32),
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Header / Level Overview */}
      <section className="p-6 sm:p-8 rounded-2xl bg-[#182230] border border-[#2a3a50] grid md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-7 flex items-center gap-5">
          <AvatarImg avatarKey={player.avatarKey} size="xl" />
          <div className="space-y-2 min-w-0 flex-1">
            <p className="text-xs font-medium text-amber-400">
              {player.rpgClass} · {player.teamType === 'internal' ? 'Internal' : 'Eksternal'} · {player.teamName}
            </p>
            <h1 className="text-3xl font-bold text-white truncate">{player.displayName}</h1>
            <div className="space-y-1.5 max-w-md">
              <div className="flex items-center justify-between text-xs text-slate-300 tabular-nums">
                <span className="font-mono font-semibold text-amber-300">Level {player.level}</span>
                <span className="font-mono">{player.xp} total XP ({levelProgress}/100 ke level berikutnya)</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#0f1722] overflow-hidden border border-[#2a3a50]">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${Math.min(100, levelProgress)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-5 grid grid-cols-3 gap-3 border-t md:border-t-0 md:border-l border-[#2a3a50] pt-5 md:pt-0 md:pl-6">
          <div>
            <p className="text-2xl font-bold font-mono text-white tabular-nums">{player.cardsPosted}</p>
            <p className="text-xs text-slate-400 mt-0.5">Feedback</p>
          </div>
          <div>
            <p className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">{player.resolvedCount}</p>
            <p className="text-xs text-slate-400 mt-0.5">Action Plan</p>
          </div>
          <div>
            <p className="text-2xl font-bold font-mono text-sky-400 tabular-nums">{player.memesShared}</p>
            <p className="text-xs text-slate-400 mt-0.5">Meme</p>
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Character Customization Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-6 p-6 rounded-2xl bg-[#182230] border border-[#2a3a50] space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white">Kustomisasi Karakter</h2>
            <p className="text-xs text-slate-400">
              Nama ini hanya tampil jika kamu mematikan mode anonim di papan feedback.
            </p>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-slate-300">Pilih Avatar</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {AVATARS.map((av) => {
                const selected = avatarKey === av.key;
                return (
                  <button
                    key={av.key}
                    type="button"
                    onClick={() => setAvatarKey(av.key)}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-amber-500/12 border-amber-400 text-white'
                        : 'bg-[#0f1722] border-[#2a3a50] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <AvatarImg avatarKey={av.key} size="md" />
                    <span className="text-xs font-medium whitespace-nowrap">{av.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="block text-xs font-medium text-slate-300">
                Nama Panggilan
              </label>
              <input
                id="profile-name"
                type="text"
                required
                minLength={2}
                maxLength={32}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="team-name" className="block text-xs font-medium text-slate-300">
                Nama Tim / Divisi
              </label>
              <input
                id="team-name"
                type="text"
                required
                minLength={2}
                maxLength={32}
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Misal: Akuntansi, Pajak, AP/AR, Audit"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-300">Posisi Tim</span>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#0f1722] border border-[#2a3a50]">
              {(['internal', 'external'] as TeamType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTeamType(t)}
                  className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    teamType === t ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t === 'internal' ? 'Tim Internal' : 'Tim Eksternal / Partner'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-300">Class RPG</span>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {RPG_CLASSES.map((c) => {
                const active = rpgClass === c.value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setRpgClass(c.value)}
                    className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-500/12 border-emerald-400/70 text-white'
                        : 'bg-[#0f1722] border-[#2a3a50] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <p className="text-sm font-semibold">{c.value}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{c.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 px-4 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            Simpan Perubahan
          </button>
        </form>

        {/* Badges Gallery */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 rounded-2xl bg-[#182230] border border-[#2a3a50] space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xl font-bold text-white">Badge Pencapaian</h2>
              <span className="text-xs font-mono text-amber-400 tabular-nums">
                {player.unlockedBadges.length}/{BADGES.length} terbuka
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {BADGES.map((badge) => {
                const unlocked = player.unlockedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-4 rounded-xl border transition-colors ${
                      unlocked
                        ? 'bg-[#0f1722] border-amber-400/50'
                        : 'bg-[#0f1722]/50 border-[#2a3a50]/60 opacity-70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {unlocked ? (
                          <Award className="w-4 h-4 shrink-0" style={{ color: badge.accent }} />
                        ) : (
                          <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                        )}
                        <p className={`text-sm font-semibold ${unlocked ? 'text-white' : 'text-slate-400'}`}>
                          {badge.name}
                        </p>
                      </div>
                      {unlocked && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-300 mt-1.5 leading-snug">{badge.desc}</p>
                    <p className="text-[11px] text-slate-500 mt-2">{badge.requirement}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {joinedRooms.length > 0 && (
            <div className="p-6 rounded-2xl bg-[#182230] border border-[#2a3a50] space-y-3">
              <h2 className="text-lg font-bold text-white">Riwayat Ruang Retro</h2>
              <div className="divide-y divide-[#2a3a50]">
                {joinedRooms.map((r) => (
                  <div key={r.roomId} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{r.title}</p>
                      <p className="text-xs text-slate-400 font-mono">
                        {r.roomId} · {getRoomModeMeta(r.mode).short} · {r.role === 'host' ? 'Host' : 'Anggota'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenRoom(r.roomId)}
                      className="px-3 py-1.5 rounded-lg bg-[#1f2d3f] text-xs font-medium text-amber-300 hover:bg-[#2a3d55] whitespace-nowrap cursor-pointer"
                    >
                      Buka
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
