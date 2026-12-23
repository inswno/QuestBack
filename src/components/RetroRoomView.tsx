import { useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  EyeOff,
  Flame,
  KeyRound,
  Link2,
  Pencil,
  Plus,
  Send,
  Shuffle,
  Smile,
  ThumbsUp,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  CATEGORY_META,
  DIRECTION_META,
  generateAnonAlias,
  getRoomModeMeta,
  ICE_BREAKING_PROMPTS,
  MOOD_OPTIONS,
  PHASES,
  QUICK_FEEDBACK_STARTERS,
} from '../lib/gameData';
import type {
  CardStatus,
  FeedbackCardDoc,
  FeedbackCategory,
  FeedbackDirection,
  PlayerDoc,
  RoomDoc,
  RoomMemberDoc,
  RoomPhase,
} from '../types/game';
import { AvatarImg } from './AvatarImg';
import { RetroTimer } from './RetroTimer';

interface RetroRoomViewProps {
  isSignedIn: boolean;
  isDemo?: boolean;
  player: PlayerDoc | null;
  room: RoomDoc | null;
  members: RoomMemberDoc[];
  cards: FeedbackCardDoc[];
  myVotes: Set<string>;
  muted: boolean;
  onNotify: (title: string, tone: 'success' | 'info' | 'error', subtitle?: string) => void;
  onSignIn: () => void;
  onStartDemo: () => void;
  onJoinByCode: (code: string) => Promise<void>;
  onGoHome: () => void;
  onGoMemeStudio: () => void;
  onAdvancePhase: (nextPhase: RoomPhase) => Promise<void>;
  onUpdateMood: (mood: number) => Promise<void>;
  onCreateCard: (payload: {
    category: FeedbackCategory;
    direction: FeedbackDirection;
    message: string;
    isAnonymous: boolean;
    displayAlias: string;
    aliasAvatarKey: PlayerDoc['avatarKey'];
  }) => Promise<void>;
  onEditCard: (
    card: FeedbackCardDoc,
    patch: { message: string; category: FeedbackCategory; direction: FeedbackDirection }
  ) => Promise<void>;
  onToggleVote: (card: FeedbackCardDoc) => Promise<void>;
  onUpdateCardStatus: (
    card: FeedbackCardDoc,
    status: CardStatus,
    actionPlan: string,
    actionOwner: string
  ) => Promise<void>;
  onDeleteCard: (card: FeedbackCardDoc) => Promise<void>;
  onDeleteRoom: () => Promise<void>;
  onAssignModerator: (member: RoomMemberDoc) => Promise<void>;
  busy: boolean;
}

export function RetroRoomView({
  isSignedIn,
  isDemo,
  player,
  room,
  members,
  cards,
  myVotes,
  muted,
  onNotify,
  onSignIn,
  onStartDemo,
  onJoinByCode,
  onGoHome,
  onGoMemeStudio,
  onAdvancePhase,
  onUpdateMood,
  onCreateCard,
  onEditCard,
  onToggleVote,
  onUpdateCardStatus,
  onDeleteCard,
  onDeleteRoom,
  onAssignModerator,
  busy,
}: RetroRoomViewProps) {
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [confirmDeleteRoom, setConfirmDeleteRoom] = useState(false);

  // Ice breaking prompt state
  const [promptIdx, setPromptIdx] = useState(0);
  const [composerHighlight, setComposerHighlight] = useState(false);
  const composerRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Composer state
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [anonPreview, setAnonPreview] = useState(() => generateAnonAlias());
  const [category, setCategory] = useState<FeedbackCategory>('keluh_kesah');
  const [direction, setDirection] = useState<FeedbackDirection>(
    player?.teamType === 'external' ? 'external_to_internal' : 'internal_to_internal'
  );
  const [message, setMessage] = useState('');

  // Filter & Sort state
  const [filterCat, setFilterCat] = useState<'all' | FeedbackCategory>('all');
  const [filterDir, setFilterDir] = useState<'all' | FeedbackDirection>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'newest'>('popular');

  // Action plan inline editor
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [draftPlan, setDraftPlan] = useState('');
  const [draftOwner, setDraftOwner] = useState('');

  // Author card inline edit
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editMessage, setEditMessage] = useState('');
  const [editCategory, setEditCategory] = useState<FeedbackCategory>('keluh_kesah');
  const [editDirection, setEditDirection] = useState<FeedbackDirection>('internal_to_internal');

  const filteredCards = useMemo(() => {
    return [...cards]
      .filter((c) => (filterCat === 'all' ? true : c.category === filterCat))
      .filter((c) => (filterDir === 'all' ? true : c.direction === filterDir))
      .sort((a, b) => {
        if (sortBy === 'popular') return b.upvoteCount - a.upvoteCount;
        const ta = a.createdAt && 'toMillis' in a.createdAt ? a.createdAt.toMillis() : 0;
        const tb = b.createdAt && 'toMillis' in b.createdAt ? b.createdAt.toMillis() : 0;
        return tb - ta;
      });
  }, [cards, filterCat, filterDir, sortBy]);

  if (!isSignedIn || !player) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <h1 className="text-3xl font-bold text-white">Masuk ke Ruang Retrospective</h1>
        <p className="text-slate-300 text-sm text-center">
          Silakan masuk terlebih dahulu, atau langsung coba Akun Demo tanpa email (data tidak tersimpan).
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onSignIn}
            className="px-6 py-3 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 cursor-pointer"
          >
            Masuk & Mulai
          </button>
          <button
            type="button"
            onClick={onStartDemo}
            className="px-6 py-3 rounded-lg bg-emerald-500/15 border border-emerald-400/50 text-emerald-200 font-semibold text-sm hover:bg-emerald-500/25 cursor-pointer"
          >
            Coba Akun Demo
          </button>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-white">Belum Ada Ruang Aktif</h1>
          <p className="text-sm text-slate-300">
            Masukkan kode ruang dari Host tim kamu, atau buat ruang baru (Solo, Duo, atau Tim) di Beranda.
          </p>
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const clean = joinCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
            if (clean.length >= 4) await onJoinByCode(clean);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Contoh: AB12CD"
              className="w-full pl-9 pr-3 py-3 rounded-lg bg-[#182230] border border-[#2a3a50] font-mono text-sm text-white focus:outline-none focus:border-amber-400"
            />
          </div>
          <button
            type="submit"
            disabled={busy || joinCode.trim().length < 4}
            className="px-5 py-3 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 cursor-pointer disabled:opacity-50"
          >
            Gabung
          </button>
        </form>
        <div className="text-center">
          <button
            type="button"
            onClick={onGoHome}
            className="text-sm text-amber-400 hover:text-amber-300 cursor-pointer inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Buat ruang retrospective baru
          </button>
        </div>
      </div>
    );
  }

  const isHost = room.hostUid === player.uid;
  const modeMeta = getRoomModeMeta(room.mode);
  const currentPhaseIdx = Math.max(0, PHASES.findIndex((p) => p.key === room.phase));
  const currentPhaseObj = PHASES[currentPhaseIdx] ?? PHASES[0];
  const prevPhaseObj = currentPhaseIdx > 0 ? PHASES[currentPhaseIdx - 1] : null;
  const nextPhaseObj = currentPhaseIdx < PHASES.length - 1 ? PHASES[currentPhaseIdx + 1] : null;
  const currentMember = members.find((m) => m.uid === player.uid);
  const resolvedCards = cards.filter((c) => c.status === 'resolved');
  const moodAverage =
    members.length > 0
      ? (members.reduce((sum, m) => sum + m.mood, 0) / members.length).toFixed(1)
      : '—';
  const participantCount = members.filter((m) => m.uid !== room.hostUid).length;
  const rosterLabel =
    room.mode === 'solo'
      ? 'Mode Solo (1 orang)'
      : room.mode === 'duo'
        ? `Duo · ${members.length}/2 orang`
        : `1 Moderator · ${participantCount}/9 anggota`;

  const activePromptNumber = (promptIdx % ICE_BREAKING_PROMPTS.length) + 1;
  const activePrompt = ICE_BREAKING_PROMPTS[promptIdx % ICE_BREAKING_PROMPTS.length];

  const handleAnswerWarmup = () => {
    const prefix = `Pemanasan #${activePromptNumber}: ${activePrompt}\nJawaban: `.slice(0, 480);
    setCategory('pemanasan');
    setMessage(prefix);
    setComposerHighlight(true);
    window.setTimeout(() => setComposerHighlight(false), 1800);
    composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus({ preventScroll: true });
        const len = el.value.length;
        el.setSelectionRange(len, len);
      }
    }, 280);
    onNotify(
      `Kategori Pemanasan dipilih`,
      'info',
      `Tulis jawaban untuk pertanyaan #${activePromptNumber} lalu tekan Kirim.`
    );
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(room.id).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleCopyInviteLink = () => {
    const url = `${window.location.origin}${window.location.pathname}?room=${room.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    onNotify('Link undangan disalin', 'success', 'Bagikan ke partner Duo atau anggota tim.');
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const buildSummaryMarkdown = () => {
    const lines: string[] = [
      `# Notulen Retrospective — ${room.title}`,
      `Mode: ${modeMeta.label} | Kode: ${room.id} | Host: ${room.hostName}`,
      `Anggota: ${members.length} | Rata-rata Mood: ${moodAverage}/5 | Meme: ${room.memeCount}`,
      '',
      `## Ringkasan Feedback (${cards.length})`,
    ];
    cards.forEach((c, idx) => {
      lines.push(
        `${idx + 1}. [${CATEGORY_META[c.category].label} · ${DIRECTION_META[c.direction].short}] (${c.upvoteCount} vote) — ${c.message}`
      );
      if (c.actionPlan) {
        lines.push(`   - Action Plan (${c.actionOwner || 'Bersama'}): ${c.actionPlan}`);
      }
    });
    if (resolvedCards.length > 0) {
      lines.push('', `## Komitmen Action Plan (${resolvedCards.length})`);
      resolvedCards.forEach((c, idx) => {
        lines.push(`${idx + 1}. ${c.actionPlan || c.message} — PIC: ${c.actionOwner || 'Bersama'}`);
      });
    }
    return lines.join('\n');
  };

  const handleCopySummary = () => {
    navigator.clipboard?.writeText(buildSummaryMarkdown()).catch(() => {});
    onNotify('Notulen disalin ke clipboard', 'success', 'Siap ditempel ke WhatsApp, Slack, atau email.');
  };

  const handleDownloadSummary = () => {
    const blob = new Blob([buildSummaryMarkdown()], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `notulen-questback-${room.id}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 4) return;
    await onCreateCard({
      category,
      direction,
      message: trimmed.slice(0, 500),
      isAnonymous,
      displayAlias: isAnonymous ? anonPreview.alias : player.displayName,
      aliasAvatarKey: isAnonymous ? anonPreview.avatarKey : player.avatarKey,
    });
    setMessage('');
    setAnonPreview(generateAnonAlias());
    if (filterCat !== 'all' && filterCat !== category) {
      setFilterCat(category);
    }
  };

  const openResolver = (card: FeedbackCardDoc) => {
    setEditingCardId(null);
    setEditingPlanId(card.id);
    setDraftPlan(card.actionPlan || '');
    setDraftOwner(card.actionOwner || player.teamName);
  };

  const openAuthorEdit = (card: FeedbackCardDoc) => {
    setEditingPlanId(null);
    setEditingCardId(card.id);
    setEditMessage(card.message);
    setEditCategory(card.category);
    setEditDirection(card.direction);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Room Header */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#182230] border border-[#2a3a50] space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-slate-400">
              {modeMeta.label}
              <span aria-hidden="true"> · </span>
              <span>Moderator: {room.hostName}</span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">{rosterLabel}</span>
              {room.mode !== 'solo' && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className={isHost ? 'text-amber-300 font-medium' : 'text-slate-300'}>
                    Peranmu: {isHost ? 'Moderator' : 'Anggota'}
                  </span>
                </>
              )}
              {isDemo && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="text-emerald-300 font-medium">Mode Demo (tidak disimpan)</span>
                </>
              )}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{room.title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {room.mode !== 'solo' && (
              <>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-3 py-2 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-xs font-mono text-amber-300 hover:border-amber-400 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <span>Kode: {room.id}</span>
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleCopyInviteLink}
                  className="px-3 py-2 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-xs font-medium text-slate-200 hover:border-amber-400 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5" />}
                  <span>Salin Link</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onGoMemeStudio}
              className="px-3.5 py-2 rounded-lg bg-[#1f2d3f] border border-[#2a3a50] text-xs font-semibold text-white hover:bg-[#2a3d55] transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Smile className="w-3.5 h-3.5 text-sky-400" />
              Meme Keuangan
            </button>
            {isHost && !confirmDeleteRoom && (
              <button
                type="button"
                onClick={() => setConfirmDeleteRoom(true)}
                aria-label="Hapus ruang"
                className="p-2 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            {isHost && confirmDeleteRoom && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/40">
                <span className="text-xs text-rose-200 whitespace-nowrap">Hapus ruang?</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={onDeleteRoom}
                  className="px-2 py-1 rounded bg-rose-500 text-white text-xs font-semibold hover:bg-rose-400 cursor-pointer"
                >
                  Ya
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteRoom(false)}
                  className="px-2 py-1 rounded text-xs text-slate-300 hover:text-white cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Phase Stepper + Host Prev/Next */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 max-w-full -mx-1 px-1">
            {PHASES.map((ph, idx) => {
              const active = ph.key === room.phase;
              const past = ph.step < currentPhaseObj.step;
              return (
                <div key={ph.key} className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={!isHost}
                    onClick={() => isHost && onAdvancePhase(ph.key)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-amber-500 text-slate-950'
                        : past
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-[#0f1722] text-slate-400 border border-[#2a3a50]'
                    } ${isHost ? 'cursor-pointer hover:border-amber-400' : 'cursor-default'}`}
                  >
                    {ph.step}. {ph.label}
                  </button>
                  {idx < PHASES.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />}
                </div>
              );
            })}
          </div>

          {isHost && (
            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
              {prevPhaseObj && (
                <button
                  type="button"
                  onClick={() => onAdvancePhase(prevPhaseObj.key)}
                  className="px-3 py-2 sm:py-1.5 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-xs font-medium text-slate-300 hover:text-white flex items-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Kembali
                </button>
              )}
              {nextPhaseObj && (
                <button
                  type="button"
                  onClick={() => onAdvancePhase(nextPhaseObj.key)}
                  className="px-3.5 py-2 sm:py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold hover:bg-emerald-400 flex items-center gap-1 whitespace-nowrap cursor-pointer ml-auto sm:ml-0"
                >
                  Lanjut: {nextPhaseObj.label}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#2a3a50]/70 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs text-slate-300">
              Tahap saat ini: <strong className="text-white">{currentPhaseObj.label}</strong> — {currentPhaseObj.hint}
            </p>
            <RetroTimer
              muted={muted}
              onFinish={() => onNotify('Waktu diskusi selesai', 'info', 'Saatnya lanjut ke tahap berikutnya!')}
            />
          </div>

          {/* Mood Check-in */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-slate-400 whitespace-nowrap">Mood kamu:</span>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => onUpdateMood(m.value)}
                  className={`px-2.5 py-1.5 sm:px-2 sm:py-1 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    currentMember?.mood === m.value
                      ? 'bg-emerald-500 text-slate-950 font-semibold'
                      : 'bg-[#0f1722] text-slate-400 hover:text-white border border-[#2a3a50]'
                  }`}
                >
                  {m.value} · {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Party Roster Strip */}
      <section className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
        {members.map((member) => {
          const isMod = member.uid === room.hostUid;
          const canTransferMod = isHost && !isMod && room.mode !== 'solo';
          return (
            <div
              key={member.uid}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#182230] border shrink-0 ${
                isMod && room.mode !== 'solo' ? 'border-amber-400/50' : 'border-[#2a3a50]'
              }`}
            >
              <AvatarImg avatarKey={member.avatarKey} size="sm" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white whitespace-nowrap">
                  {member.displayName}
                  {isMod && room.mode !== 'solo' && (
                    <span className="text-amber-400 font-medium"> · Moderator</span>
                  )}
                </p>
                <div className="flex items-center gap-2">
                  <p className="text-[11px] text-slate-400 whitespace-nowrap font-mono">
                    Lv.{member.level} · {member.teamType === 'internal' ? 'Int' : 'Eks'} · Mood {member.mood}/5
                  </p>
                  {canTransferMod && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onAssignModerator(member)}
                      className="text-[11px] text-amber-300 hover:text-amber-200 underline underline-offset-2 whitespace-nowrap cursor-pointer disabled:opacity-50"
                    >
                      Jadikan Mod
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {room.mode !== 'solo' && room.mode !== 'duo' && participantCount < 9 && (
          <div className="px-3 py-2.5 rounded-xl bg-[#0f1722] border border-dashed border-[#2a3a50] shrink-0">
            <p className="text-[11px] text-slate-400 whitespace-nowrap font-mono tabular-nums">
              +{9 - participantCount} slot anggota kosong
            </p>
          </div>
        )}
      </section>

      {/* ICE BREAKING INTERACTIVE PROMPT CARD */}
      {room.phase === 'ICE_BREAKING' && (
        <section className="p-4 sm:p-6 rounded-2xl bg-[#182230] border border-sky-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-medium text-sky-300">Pertanyaan Pemanasan · #{activePromptNumber}</p>
            <p className="text-base sm:text-xl font-display font-bold text-white leading-snug text-left">{activePrompt}</p>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 shrink-0 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setPromptIdx((i) => (i + 1) % ICE_BREAKING_PROMPTS.length)}
              className="px-3.5 py-2.5 sm:py-2 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-xs font-medium text-amber-300 hover:border-amber-400 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Acak Pertanyaan
            </button>
            <button
              type="button"
              onClick={handleAnswerWarmup}
              className="px-3.5 py-2.5 sm:py-2 rounded-lg bg-sky-500 text-slate-950 text-xs font-semibold hover:bg-sky-400 flex items-center justify-center whitespace-nowrap cursor-pointer"
            >
              Jawab di Papan
            </button>
          </div>
        </section>
      )}

      {/* SUMMARY VICTORY VIEW */}
      {room.phase === 'SUMMARY' && (
        <section className="p-6 sm:p-8 rounded-2xl bg-[#182230] border border-amber-400/50 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-amber-400">Rangkuman Sesi {modeMeta.short}</p>
              <h2 className="text-3xl font-bold text-white">Closing Selesai! Laporan & Tim Makin Balance</h2>
              <p className="text-sm text-slate-300">
                Berikut hasil refleksi akuntansi & keuangan sesi ini beserta action plan perbaikan yang disepakati.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="px-3.5 py-2 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-xs font-semibold text-white hover:border-amber-400 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Salin Notulen
              </button>
              <button
                type="button"
                onClick={handleDownloadSummary}
                className="px-3.5 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Unduh (.md)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-[#0f1722] border border-[#2a3a50]">
              <p className="text-2xl font-bold font-mono text-white tabular-nums">{cards.length}</p>
              <p className="text-xs text-slate-400 mt-1">Total Feedback</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0f1722] border border-[#2a3a50]">
              <p className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">{resolvedCards.length}</p>
              <p className="text-xs text-slate-400 mt-1">Action Plan Selesai</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0f1722] border border-[#2a3a50]">
              <p className="text-2xl font-bold font-mono text-amber-400 tabular-nums">{moodAverage}/5</p>
              <p className="text-xs text-slate-400 mt-1">Rata-rata Mood Tim</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0f1722] border border-[#2a3a50]">
              <p className="text-2xl font-bold font-mono text-sky-400 tabular-nums">{room.memeCount}</p>
              <p className="text-xs text-slate-400 mt-1">Meme Ice Breaking</p>
            </div>
          </div>

          {resolvedCards.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-white">Daftar Komitmen Action Plan</h3>
              <div className="divide-y divide-[#2a3a50] rounded-xl bg-[#0f1722] border border-[#2a3a50]">
                {resolvedCards.map((c) => (
                  <div key={c.id} className="p-4 flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 max-w-2xl">
                      <p className="text-sm text-slate-200">{c.message}</p>
                      <p className="text-xs text-emerald-300">
                        Langkah nyata: {c.actionPlan || 'Akan ditindaklanjuti'}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-amber-300">PIC: {c.actionOwner || 'Bersama'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Main Split: Composer + Board */}
      <div className="grid lg:grid-cols-12 gap-7 items-start">
        {/* Feedback Composer */}
        <form
          ref={composerRef}
          onSubmit={handlePost}
          className={`lg:col-span-4 p-4 sm:p-5 rounded-2xl bg-[#182230] border space-y-4 lg:sticky lg:top-20 scroll-mt-24 transition-shadow ${
            composerHighlight
              ? 'border-violet-400 ring-2 ring-violet-400/50 shadow-lg shadow-violet-500/15'
              : 'border-[#2a3a50]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">Kirim Kartu Feedback</h2>
            <span className="text-xs font-mono text-amber-400">+25 XP</span>
          </div>

          {/* Anonymous Toggle */}
          <div className="p-3 rounded-xl bg-[#0f1722] border border-[#2a3a50] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                {isAnonymous ? (
                  <EyeOff className="w-4 h-4 text-emerald-400" />
                ) : (
                  <UserCheck className="w-4 h-4 text-amber-400" />
                )}
                <span>{isAnonymous ? 'Mode Anonim Aktif' : 'Tampilkan Nama Asli'}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsAnonymous((v) => !v)}
                className="text-xs text-amber-400 hover:text-amber-300 font-medium cursor-pointer whitespace-nowrap"
              >
                {isAnonymous ? 'Matikan' : 'Aktifkan'}
              </button>
            </div>
            {isAnonymous && (
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#2a3a50]/60">
                <div className="flex items-center gap-2 min-w-0">
                  <AvatarImg avatarKey={anonPreview.avatarKey} size="xs" />
                  <span className="text-xs text-slate-300 truncate">Tampil sebagai: {anonPreview.alias}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAnonPreview(generateAnonAlias())}
                  className="text-[11px] text-slate-400 hover:text-white cursor-pointer whitespace-nowrap"
                >
                  Acak
                </button>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-300">Kategori</span>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(CATEGORY_META) as FeedbackCategory[])
                .filter((cat) => cat !== 'pemanasan')
                .map((cat) => {
                  const meta = CATEGORY_META[cat];
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`py-2.5 sm:py-2 px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? `${meta.borderClass} ${meta.colorClass}`
                          : 'bg-[#0f1722] border-[#2a3a50] text-slate-400 hover:text-white'
                      }`}
                    >
                      {meta.short}
                    </button>
                  );
                })}
              <button
                type="button"
                onClick={() => setCategory('pemanasan')}
                className={`col-span-2 py-2.5 sm:py-2 px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  category === 'pemanasan'
                    ? `${CATEGORY_META.pemanasan.borderClass} ${CATEGORY_META.pemanasan.colorClass}`
                    : 'bg-[#0f1722] border-[#2a3a50] text-slate-400 hover:text-white'
                }`}
              >
                {CATEGORY_META.pemanasan.label} (Ice Breaking)
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="direction-select" className="block text-xs font-medium text-slate-300">
              Arah Feedback (Internal / Eksternal)
            </label>
            <select
              id="direction-select"
              value={direction}
              onChange={(e) => setDirection(e.target.value as FeedbackDirection)}
              className="w-full px-3 py-2.5 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-sm text-white focus:outline-none focus:border-amber-400"
            >
              {(Object.keys(DIRECTION_META) as FeedbackDirection[]).map((dir) => (
                <option key={dir} value={dir}>
                  {DIRECTION_META[dir].label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-300">
              <label htmlFor="feedback-message">Isi Feedback</label>
              <span className="font-mono text-slate-500 tabular-nums">{message.length}/500</span>
            </div>
            <textarea
              ref={textareaRef}
              id="feedback-message"
              required
              minLength={4}
              maxLength={500}
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={CATEGORY_META[category].desc}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 resize-none leading-relaxed"
            />
            <div className="space-y-1 pt-0.5">
              <span className="text-[11px] text-slate-500">Contoh cepat:</span>
              <div className="flex flex-col gap-1">
                {QUICK_FEEDBACK_STARTERS[category].map((starter, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setMessage(starter)}
                    className="text-left text-[11px] text-slate-400 hover:text-amber-300 truncate cursor-pointer transition-colors"
                  >
                    “{starter}”
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy || message.trim().length < 4}
            className="w-full py-3 sm:py-2.5 px-4 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {category === 'pemanasan' ? 'Kirim Jawaban Pemanasan' : 'Kirim ke Papan Retro'}
          </button>
        </form>

        {/* Feedback Board */}
        <div className="lg:col-span-8 space-y-4">
          {/* Interactive Filter Toolbar */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#182230] border border-[#2a3a50] overflow-x-auto no-scrollbar max-w-full">
              <button
                type="button"
                onClick={() => setFilterCat('all')}
                className={`px-3 py-2 sm:py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  filterCat === 'all' ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                Semua ({cards.length})
              </button>
              {(Object.keys(CATEGORY_META) as FeedbackCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`px-3 py-2 sm:py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    filterCat === cat ? 'bg-[#0f1722] text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {CATEGORY_META[cat].short}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                aria-label="Filter arah tim"
                value={filterDir}
                onChange={(e) => setFilterDir(e.target.value as 'all' | FeedbackDirection)}
                className="flex-1 sm:flex-none px-3 py-2 sm:py-1.5 rounded-lg bg-[#182230] border border-[#2a3a50] text-xs text-slate-200 focus:outline-none focus:border-amber-400"
              >
                <option value="all">Semua Arah</option>
                {(Object.keys(DIRECTION_META) as FeedbackDirection[]).map((dir) => (
                  <option key={dir} value={dir}>
                    {DIRECTION_META[dir].label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setSortBy((s) => (s === 'popular' ? 'newest' : 'popular'))}
                className="px-3 py-2 sm:py-1.5 rounded-lg bg-[#182230] border border-[#2a3a50] text-xs text-slate-200 hover:border-slate-500 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Urut: {sortBy === 'popular' ? 'Terpopuler' : 'Terbaru'}
              </button>
            </div>
          </div>

          {filteredCards.length === 0 ? (
            <div className="p-8 sm:p-12 rounded-2xl bg-[#182230] border border-[#2a3a50] text-center space-y-2">
              <Flame className="w-8 h-8 text-slate-500 mx-auto" />
              <p className="text-sm font-semibold text-white text-center">
                {filterCat === 'pemanasan' ? 'Belum ada jawaban pemanasan' : 'Papan masih tenang'}
              </p>
              <p className="text-xs text-slate-400 text-center">
                {filterCat === 'pemanasan'
                  ? 'Klik tombol "Jawab di Papan" pada kartu Pertanyaan Pemanasan atau pilih kategori Pemanasan.'
                  : room.mode === 'solo'
                    ? 'Catat evaluasi tutup buku, jurnal, atau ide perbaikan kerjamu di panel formulir.'
                    : 'Mulai tulis kendala closing, apresiasi, jawaban pemanasan, atau saran lintas divisi dari panel formulir.'}
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {filteredCards.map((card) => {
                const meta = CATEGORY_META[card.category];
                const voted = myVotes.has(card.id);
                const isAuthor = card.authorUid === player.uid;
                const canDelete = isAuthor || isHost;
                const isResolved = card.status === 'resolved';
                const canEditCard = isAuthor && !isResolved;
                const canResolve = !isResolved || isHost;
                const editingPlan = editingPlanId === card.id;
                const editingCard = editingCardId === card.id;

                return (
                  <article
                    key={card.id}
                    className={`p-5 rounded-xl bg-[#182230] border flex flex-col justify-between gap-4 transition-colors ${
                      isResolved ? 'border-emerald-500/40' : 'border-[#2a3a50]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5 min-w-0 truncate">
                          <span className={`font-semibold ${meta.colorClass}`}>{meta.label}</span>
                          <span className="text-slate-500" aria-hidden="true">·</span>
                          <span className="text-slate-400 truncate">{DIRECTION_META[card.direction].short}</span>
                          {isResolved && (
                            <>
                              <span className="text-slate-500" aria-hidden="true">·</span>
                              <span className="text-emerald-400 font-semibold">Selesai</span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {canEditCard && !editingCard && (
                            <button
                              type="button"
                              onClick={() => openAuthorEdit(card)}
                              aria-label="Edit kartu"
                              className="text-slate-500 hover:text-amber-300 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => onDeleteCard(card)}
                              aria-label="Hapus kartu"
                              className="text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {editingCard ? (
                        <div className="p-3 rounded-lg bg-[#0f1722] border border-amber-400/40 space-y-2.5">
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              aria-label="Ubah kategori"
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value as FeedbackCategory)}
                              className="px-2 py-1.5 rounded bg-[#182230] border border-[#2a3a50] text-xs text-white"
                            >
                              {(Object.keys(CATEGORY_META) as FeedbackCategory[]).map((cat) => (
                                <option key={cat} value={cat}>
                                  {CATEGORY_META[cat].label}
                                </option>
                              ))}
                            </select>
                            <select
                              aria-label="Ubah arah"
                              value={editDirection}
                              onChange={(e) => setEditDirection(e.target.value as FeedbackDirection)}
                              className="px-2 py-1.5 rounded bg-[#182230] border border-[#2a3a50] text-xs text-white"
                            >
                              {(Object.keys(DIRECTION_META) as FeedbackDirection[]).map((dir) => (
                                <option key={dir} value={dir}>
                                  {DIRECTION_META[dir].short}
                                </option>
                              ))}
                            </select>
                          </div>
                          <textarea
                            rows={3}
                            minLength={4}
                            maxLength={500}
                            value={editMessage}
                            onChange={(e) => setEditMessage(e.target.value)}
                            className="w-full px-3 py-1.5 rounded bg-[#182230] border border-[#2a3a50] text-xs text-white focus:outline-none focus:border-amber-400 resize-none"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingCardId(null)}
                              className="px-2.5 py-1 text-xs text-slate-400 hover:text-white cursor-pointer"
                            >
                              Batal
                            </button>
                            <button
                              type="button"
                              disabled={busy || editMessage.trim().length < 4}
                              onClick={async () => {
                                await onEditCard(card, {
                                  message: editMessage.trim().slice(0, 500),
                                  category: editCategory,
                                  direction: editDirection,
                                });
                                setEditingCardId(null);
                              }}
                              className="px-3 py-1 rounded bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 cursor-pointer disabled:opacity-50"
                            >
                              Simpan Edit
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-[#f4f7fa] leading-relaxed whitespace-pre-wrap">
                          {card.message}
                        </p>
                      )}

                      {card.actionPlan && !editingPlan && (
                        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 space-y-1">
                          <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Action Plan · PIC: {card.actionOwner || 'Tim Bersama'}
                          </p>
                          <p className="text-xs text-slate-200 leading-snug">{card.actionPlan}</p>
                        </div>
                      )}

                      {editingPlan && (
                        <div className="p-3 rounded-lg bg-[#0f1722] border border-[#2a3a50] space-y-2.5">
                          <input
                            type="text"
                            maxLength={48}
                            value={draftOwner}
                            onChange={(e) => setDraftOwner(e.target.value)}
                            placeholder="PIC / Tim penanggung jawab"
                            className="w-full px-3 py-1.5 rounded bg-[#182230] border border-[#2a3a50] text-xs text-white focus:outline-none focus:border-emerald-400"
                          />
                          <textarea
                            rows={2}
                            maxLength={300}
                            value={draftPlan}
                            onChange={(e) => setDraftPlan(e.target.value)}
                            placeholder="Langkah perbaikan konkret (SOP, jadwal cut-off, dll)..."
                            className="w-full px-3 py-1.5 rounded bg-[#182230] border border-[#2a3a50] text-xs text-white focus:outline-none focus:border-emerald-400 resize-none"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingPlanId(null)}
                              className="px-2.5 py-1 text-xs text-slate-400 hover:text-white cursor-pointer"
                            >
                              Batal
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={async () => {
                                await onUpdateCardStatus(
                                  card,
                                  'resolved',
                                  draftPlan.trim().slice(0, 300),
                                  draftOwner.trim().slice(0, 48)
                                );
                                setEditingPlanId(null);
                              }}
                              className="px-3 py-1 rounded bg-emerald-500 text-slate-950 text-xs font-semibold hover:bg-emerald-400 cursor-pointer"
                            >
                              Simpan & Selesaikan (+35 XP)
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#2a3a50]/60">
                      <div className="flex items-center gap-2 min-w-0">
                        <AvatarImg avatarKey={card.aliasAvatarKey} size="xs" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-200 truncate">{card.displayAlias}</p>
                          <p className="text-[11px] text-slate-500">
                            {card.isAnonymous ? 'Anonim' : 'Terbuka'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {canResolve && !editingPlan && (
                          <button
                            type="button"
                            onClick={() => openResolver(card)}
                            className="px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-xs font-medium text-emerald-300 hover:border-emerald-400 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {isResolved ? 'Edit Plan' : 'Solusi'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleVote(card)}
                          className={`px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer tabular-nums ${
                            voted
                              ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                              : 'bg-[#0f1722] border-[#2a3a50] text-slate-300 hover:border-amber-400'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          {card.upvoteCount}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
