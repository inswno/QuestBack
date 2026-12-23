import type { AppView } from '../types/game';

interface TopBarProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
  isSignedIn: boolean;
  isDemo?: boolean;
  onAuthAction: () => void;
  hasActiveRoom: boolean;
}

export function TopBar({ view, onNavigate, isSignedIn, isDemo, onAuthAction, hasActiveRoom }: TopBarProps) {
  const navItems: { key: AppView; label: string }[] = [
    { key: 'home', label: 'Beranda' },
    { key: 'room', label: hasActiveRoom ? 'Papan Retro' : 'Ruang Retro' },
    { key: 'meme', label: 'Meme Studio' },
    { key: 'profile', label: 'Profil Guild' },
    { key: 'guide', label: 'Panduan' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0f1722]/90 backdrop-blur-md border-b border-[#2a3a50]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-xl font-bold tracking-tight text-[#f4f7fa] hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
        >
          QuestBack
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const active = view === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-sm ${
                  active
                    ? 'text-amber-400 border-amber-400'
                    : 'text-slate-300 border-transparent hover:text-white hover:border-slate-500'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onAuthAction}
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            {isDemo ? 'Keluar Demo' : isSignedIn ? 'Keluar' : 'Masuk'}
          </button>
        </div>
      </div>

      {/* Compact mobile tab strip */}
      <nav className="md:hidden flex items-center justify-start sm:justify-around gap-1 overflow-x-auto no-scrollbar border-t border-[#2a3a50]/60 px-2" aria-label="Navigasi seluler">
        {navItems.map((item) => {
          const active = view === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              className={`py-2.5 px-3 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                active ? 'text-amber-400 border-amber-400' : 'text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
