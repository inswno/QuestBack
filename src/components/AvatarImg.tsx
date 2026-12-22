import { useState } from 'react';
import { Shield } from 'lucide-react';
import { AVATAR_MAP } from '../lib/gameData';
import type { AvatarKey } from '../types/game';

interface AvatarImgProps {
  avatarKey: AvatarKey;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarImgProps['size']>, string> = {
  xs: 'w-7 h-7 rounded-lg',
  sm: 'w-9 h-9 rounded-lg',
  md: 'w-12 h-12 rounded-xl',
  lg: 'w-20 h-20 rounded-xl',
  xl: 'w-28 h-28 rounded-2xl',
};

export function AvatarImg({ avatarKey, size = 'md', className = '' }: AvatarImgProps) {
  const [failed, setFailed] = useState(false);
  const avatar = AVATAR_MAP[avatarKey] ?? AVATAR_MAP.cat_mage;

  if (failed) {
    return (
      <div
        className={`${SIZE_CLASSES[size]} bg-gradient-to-br ${avatar.gradient} border border-[#2a3a50] flex items-center justify-center shrink-0 ${className}`}
        aria-label={avatar.label}
      >
        <Shield className="w-1/2 h-1/2 text-amber-300" />
      </div>
    );
  }

  return (
    <img
      src={avatar.src}
      alt={avatar.label}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${SIZE_CLASSES[size]} object-cover bg-[#182230] border border-[#2a3a50] shrink-0 ${className}`}
    />
  );
}
