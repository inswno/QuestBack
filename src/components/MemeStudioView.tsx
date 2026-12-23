import { useRef, useState } from 'react';
import { Download, Send, Shuffle, Smile, Trash2 } from 'lucide-react';
import { MEME_STICKERS, MEME_TEMPLATES, MEME_TEXT_COLORS } from '../lib/gameData';
import type { MemePostDoc, MemeReactionType, MemeTemplateId, RoomDoc } from '../types/game';
import { MemeCanvas } from './MemeCanvas';

interface MemeStudioViewProps {
  isSignedIn: boolean;
  activeRoom: RoomDoc | null;
  memes: MemePostDoc[];
  myReacts: Record<string, MemeReactionType>;
  currentUid: string | null;
  onSignIn: () => void;
  onShareMeme: (payload: {
    templateId: MemeTemplateId;
    topText: string;
    bottomText: string;
    sticker: string;
    textColor: string;
  }) => Promise<void>;
  onReactMeme: (meme: MemePostDoc, reaction: MemeReactionType) => Promise<void>;
  onDeleteMeme: (meme: MemePostDoc) => Promise<void>;
  onGoToHome: () => void;
  busy: boolean;
}

const FUN_PRESETS = [
  {
    templateId: 'burning_duck' as MemeTemplateId,
    topText: 'EXCEL CRASH SEBELUM SAVE PAS TUTUP BUKU',
    bottomText: 'GUE: "TENANG, MASIH ADA AUTO-RECOVER... SEMOGA"',
    sticker: 'CLOSING!',
  },
  {
    templateId: 'meeting_scroll' as MemeTemplateId,
    topText: 'SELISIH KAS KECIL RP 500',
    bottomText: 'DICARI 3 JAM KAYAK CARI HARTA KARUN',
    sticker: 'SELISIH Rp1',
  },
  {
    templateId: 'friday_deploy' as MemeTemplateId,
    topText: 'TERBITIN E-FAKTUR HARI TERAKHIR',
    bottomText: 'PAJAKNYA SIAP, JANTUNGNYA IKUT DEG-DEGAN',
    sticker: 'DEADLINE SPT',
  },
  {
    templateId: 'client_approve' as MemeTemplateId,
    topText: 'REMINDER: "KAK, NOTA REIMBURSE DARI BULAN LALU"',
    bottomText: 'BALASAN: "OH IYA, UDAH KEBUANG TAPI ADA BUKTI CHAT"',
    sticker: 'NO CAP',
  },
  {
    templateId: 'demo_bug' as MemeTemplateId,
    topText: 'LAPORAN INTERNAL: SUDAH SEIMBANG',
    bottomText: 'PERTANYAAN AUDITOR: "DASAR PENCATATANNYA MANA?"',
    sticker: 'AUDIT MODE',
  },
  {
    templateId: 'scope_dragon' as MemeTemplateId,
    topText: 'TRIAL BALANCE SUDAH FINAL & RAPI',
    bottomText: 'TIM OPERASIONAL: "EH, INVOICE VENDOR BELUM KEINPUT"',
    sticker: 'BALANCE!',
  },
  {
    templateId: 'ai_audit' as MemeTemplateId,
    topText: 'PAKE AI BUAT RAPIIN REKAP 2027',
    bottomText: 'YANG DIKASIH: 120 SLIDE PROYEKSI MASA DEPAN',
    sticker: 'AI VERIFIED?',
  },
  {
    templateId: 'doom_spending' as MemeTemplateId,
    topText: 'RESOLUSI KEUANGAN 2027: POTONG BIAYA',
    bottomText: 'TAGIHAN SAAS BULAN PERTAMA: NAIK 2 KALI LIPAT',
    sticker: 'OVER BUDGET',
  },
  {
    templateId: 'cashflow_roller' as MemeTemplateId,
    topText: 'ARUS KAS PAGI: AMAN SENTOSA',
    bottomText: 'ARUS KAS SORE: AUTO BUKA FORECAST ULANG',
    sticker: 'LIQUIDITY',
  },
  {
    templateId: 'soft_close' as MemeTemplateId,
    topText: 'JANJI CLOSING CEPAT H+2',
    bottomText: 'STATUS: "KAK, TINGGAL TANDA TANGAN 1 LAGI YA"',
    sticker: 'CLOSING!',
  },
];

export function MemeStudioView({
  isSignedIn,
  activeRoom,
  memes,
  myReacts,
  currentUid,
  onSignIn,
  onShareMeme,
  onReactMeme,
  onDeleteMeme,
  onGoToHome,
  busy,
}: MemeStudioViewProps) {
  const [templateId, setTemplateId] = useState<MemeTemplateId>('burning_duck');
  const [topText, setTopText] = useState(MEME_TEMPLATES[0].defaultTop);
  const [bottomText, setBottomText] = useState(MEME_TEMPLATES[0].defaultBottom);
  const [sticker, setSticker] = useState(MEME_TEMPLATES[0].defaultSticker);
  const [textColor, setTextColor] = useState('#ffffff');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectTemplate = (id: MemeTemplateId) => {
    setTemplateId(id);
    const tpl = MEME_TEMPLATES.find((t) => t.id === id);
    if (tpl) {
      setTopText(tpl.defaultTop);
      setBottomText(tpl.defaultBottom);
      setSticker(tpl.defaultSticker);
    }
  };

  const randomize = () => {
    const preset = FUN_PRESETS[Math.floor(Math.random() * FUN_PRESETS.length)];
    setTemplateId(preset.templateId);
    setTopText(preset.topText);
    setBottomText(preset.bottomText);
    setSticker(preset.sticker);
  };

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `questback-meme-${templateId}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleShare = async () => {
    await onShareMeme({
      templateId,
      topText: topText.trim().slice(0, 80),
      bottomText: bottomText.trim().slice(0, 80),
      sticker: sticker.trim().slice(0, 24),
      textColor,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-white">Meme Studio Keuangan</h1>
          <p className="text-sm text-slate-300">
            Cairkan stres tutup buku, rekonsiliasi, & pajak. Buat meme akuntansi instan lalu bagikan ke ruang retro tim.
          </p>
        </div>
        <button
          type="button"
          onClick={randomize}
          className="px-4 py-2 rounded-lg bg-[#182230] border border-[#2a3a50] text-sm font-medium text-amber-300 hover:bg-[#1f2d3f] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Shuffle className="w-4 h-4" />
          Acak Ide Meme
        </button>
      </div>

      {/* Studio Editor */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <MemeCanvas
            templateId={templateId}
            topText={topText}
            bottomText={bottomText}
            sticker={sticker}
            textColor={textColor}
            canvasRef={canvasRef}
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={downloadPng}
              className="px-4 py-2.5 rounded-lg bg-[#182230] border border-[#2a3a50] text-sm font-semibold text-white hover:bg-[#1f2d3f] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Unduh PNG
            </button>
            {!isSignedIn ? (
              <button
                type="button"
                onClick={onSignIn}
                className="px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold hover:bg-amber-400 transition-colors whitespace-nowrap cursor-pointer"
              >
                Masuk untuk Bagikan
              </button>
            ) : activeRoom ? (
              <button
                type="button"
                onClick={handleShare}
                disabled={busy || (!topText.trim() && !bottomText.trim())}
                className="px-5 py-2.5 rounded-lg bg-emerald-500 text-slate-950 text-sm font-semibold hover:bg-emerald-400 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                Kirim ke {activeRoom.id} (+20 XP)
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoToHome}
                className="px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold hover:bg-amber-400 transition-colors whitespace-nowrap cursor-pointer"
              >
                Pilih Ruang untuk Bagikan
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#182230] border border-[#2a3a50] space-y-5">
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-300">Template</span>
            <div className="grid grid-cols-2 gap-2">
              {MEME_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => selectTemplate(tpl.id)}
                  className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                    templateId === tpl.id
                      ? 'bg-amber-500/12 border-amber-400 text-white'
                      : 'bg-[#0f1722] border-[#2a3a50] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <p className="text-xs font-semibold truncate">{tpl.label}</p>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{tpl.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-300">
                <label htmlFor="meme-top">Teks Atas</label>
                <span className="font-mono text-slate-500 tabular-nums">{topText.length}/80</span>
              </div>
              <input
                id="meme-top"
                type="text"
                maxLength={80}
                value={topText}
                onChange={(e) => setTopText(e.target.value)}
                placeholder="Situasi closing / audit..."
                className="w-full px-3 py-2 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-300">
                <label htmlFor="meme-bottom">Teks Bawah</label>
                <span className="font-mono text-slate-500 tabular-nums">{bottomText.length}/80</span>
              </div>
              <input
                id="meme-bottom"
                type="text"
                maxLength={80}
                value={bottomText}
                onChange={(e) => setBottomText(e.target.value)}
                placeholder="Plot twist neracanya..."
                className="w-full px-3 py-2 rounded-lg bg-[#0f1722] border border-[#2a3a50] text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-300">Stempel RPG</span>
            <div className="flex flex-wrap gap-1.5">
              {MEME_STICKERS.map((st) => (
                <button
                  key={st || 'none'}
                  type="button"
                  onClick={() => setSticker(st)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                    sticker === st
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'bg-[#0f1722] border border-[#2a3a50] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {st || 'Tanpa'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-300">Warna Teks</span>
            <div className="flex items-center gap-2.5">
              {MEME_TEXT_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Warna teks ${hex}`}
                  onClick={() => setTextColor(hex)}
                  className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                    textColor === hex ? 'border-amber-400 scale-110' : 'border-slate-600'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Room Meme Gallery */}
      {activeRoom && (
        <section className="space-y-5 border-t border-[#2a3a50]/70 pt-10">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Galeri Ice Breaking — {activeRoom.title}</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Kode ruang <span className="font-mono text-amber-400">{activeRoom.id}</span> · {memes.length} meme dibagikan
              </p>
            </div>
          </div>

          {memes.length === 0 ? (
            <div className="p-10 rounded-2xl bg-[#182230] border border-[#2a3a50] text-center space-y-2">
              <Smile className="w-8 h-8 text-slate-500 mx-auto" />
              <p className="text-sm font-medium text-slate-200">Belum ada meme di ruang ini.</p>
              <p className="text-xs text-slate-400">Jadilah yang pertama memecah keheningan dan raih badge Meme Lord.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {memes.map((meme) => {
                const activeReact = myReacts[meme.id];
                const canDelete = currentUid === meme.authorUid || currentUid === activeRoom.hostUid;
                return (
                  <article
                    key={meme.id}
                    className="rounded-xl bg-[#182230] border border-[#2a3a50] overflow-hidden flex flex-col"
                  >
                    <MemeCanvas
                      templateId={meme.templateId}
                      topText={meme.topText}
                      bottomText={meme.bottomText}
                      sticker={meme.sticker}
                      textColor={meme.textColor}
                      className="rounded-none border-0"
                    />
                    <div className="p-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-200 truncate">{meme.authorAlias}</p>
                        <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                          {meme.reactCount} reaksi
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {(['haha', 'relate', 'valid'] as MemeReactionType[]).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => onReactMeme(meme, r)}
                            className={`px-2.5 py-1.5 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                              activeReact === r
                                ? 'bg-amber-500 text-slate-950 font-semibold'
                                : 'bg-[#0f1722] border border-[#2a3a50] text-slate-300 hover:text-white'
                            }`}
                          >
                            {r}
                          </button>
                        ))}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => onDeleteMeme(meme)}
                            aria-label="Hapus meme"
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
