import type { Timestamp } from 'firebase/firestore';

export type AvatarKey = 'cat_mage' | 'frog_knight' | 'shiba_bard' | 'bunny_rogue';
export type RpgClass = 'Strategist' | 'Bug Hunter' | 'Vibe Keeper' | 'Bridge Builder';
export type TeamType = 'internal' | 'external';
export type RoomMode = 'solo' | 'duo' | 'internal' | 'external' | 'mixed';
export type RoomPhase = 'ICE_BREAKING' | 'VENT_ANON' | 'VOTE_DISCUSS' | 'ACTION_PLAN' | 'SUMMARY';
export type FeedbackCategory = 'keluh_kesah' | 'luar_biasa' | 'ide_baru' | 'lintas_tim' | 'pemanasan';
export type FeedbackDirection = 'internal_to_internal' | 'internal_to_external' | 'external_to_internal';
export type CardStatus = 'open' | 'discussing' | 'resolved';
export type MemeTemplateId =
  | 'burning_duck'
  | 'meeting_scroll'
  | 'friday_deploy'
  | 'client_approve'
  | 'demo_bug'
  | 'scope_dragon'
  | 'ai_audit'
  | 'doom_spending'
  | 'cashflow_roller'
  | 'soft_close';
export type MemeReactionType = 'haha' | 'relate' | 'valid';

export interface PlayerDoc {
  uid: string;
  displayName: string;
  avatarKey: AvatarKey;
  rpgClass: RpgClass;
  teamType: TeamType;
  teamName: string;
  xp: number;
  level: number;
  cardsPosted: number;
  votesGiven: number;
  resolvedCount: number;
  memesShared: number;
  roomsCreated: number;
  unlockedBadges: string[];
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface JoinedRoomDoc {
  roomId: string;
  title: string;
  mode: RoomMode;
  role: 'host' | 'member';
  joinedAt?: Timestamp | Date;
}

export interface RoomDoc {
  id: string;
  title: string;
  mode: RoomMode;
  phase: RoomPhase;
  hostUid: string;
  hostName: string;
  cardCount: number;
  memeCount: number;
  memberCount: number;
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface RoomMemberDoc {
  uid: string;
  displayName: string;
  avatarKey: AvatarKey;
  rpgClass: RpgClass;
  teamType: TeamType;
  teamName: string;
  level: number;
  mood: number;
  joinedAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface FeedbackCardDoc {
  id: string;
  roomId: string;
  authorUid: string;
  isAnonymous: boolean;
  displayAlias: string;
  aliasAvatarKey: AvatarKey;
  category: FeedbackCategory;
  direction: FeedbackDirection;
  message: string;
  status: CardStatus;
  actionPlan: string;
  actionOwner: string;
  upvoteCount: number;
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface CardVoteDoc {
  uid: string;
  cardId: string;
  createdAt?: Timestamp | Date;
}

export interface MemePostDoc {
  id: string;
  roomId: string;
  authorUid: string;
  authorAlias: string;
  templateId: MemeTemplateId;
  topText: string;
  bottomText: string;
  sticker: string;
  textColor: string;
  reactCount: number;
  createdAt?: Timestamp | Date;
}

export interface MemeReactDoc {
  uid: string;
  reaction: MemeReactionType;
  createdAt?: Timestamp | Date;
}

export type AppView = 'home' | 'room' | 'meme' | 'profile' | 'guide';

export interface ToastNotice {
  id: string;
  title: string;
  subtitle?: string;
  tone: 'xp' | 'badge' | 'success' | 'info' | 'error';
}
