import { Timestamp } from 'firebase/firestore';
import type {
  FeedbackCardDoc,
  JoinedRoomDoc,
  MemePostDoc,
  PlayerDoc,
  RoomDoc,
  RoomMemberDoc,
} from '../types/game';

export const DEMO_UID = 'demo_player_guest';
export const DEMO_ROOM_ID = 'DEMO27';

export interface DemoRoomBundle {
  room: RoomDoc;
  members: RoomMemberDoc[];
  cards: FeedbackCardDoc[];
  memes: MemePostDoc[];
}

export interface DemoSnapshot {
  player: PlayerDoc;
  joinedRooms: JoinedRoomDoc[];
  rooms: Record<string, DemoRoomBundle>;
}

export function createDemoSnapshot(): DemoSnapshot {
  const now = Date.now();
  const ts = (offsetMinutes: number) => Timestamp.fromMillis(now - offsetMinutes * 60 * 1000);

  const player: PlayerDoc = {
    uid: DEMO_UID,
    displayName: 'Pemain Demo',
    avatarKey: 'cat_mage',
    rpgClass: 'Strategist',
    teamType: 'internal',
    teamName: 'Tim Keuangan',
    xp: 140,
    level: 2,
    cardsPosted: 2,
    votesGiven: 3,
    resolvedCount: 1,
    memesShared: 1,
    roomsCreated: 1,
    unlockedBadges: ['first_voice', 'meme_lord', 'peacemaker', 'guild_host'],
    createdAt: ts(180),
    updatedAt: ts(5),
  };

  const room: RoomDoc = {
    id: DEMO_ROOM_ID,
    title: 'Simulasi Retro Closing & Keuangan (Demo)',
    mode: 'mixed',
    phase: 'ICE_BREAKING',
    hostUid: DEMO_UID,
    hostName: player.displayName,
    cardCount: 4,
    memeCount: 2,
    memberCount: 3,
    createdAt: ts(120),
    updatedAt: ts(5),
  };

  const members: RoomMemberDoc[] = [
    {
      uid: DEMO_UID,
      displayName: player.displayName,
      avatarKey: player.avatarKey,
      rpgClass: player.rpgClass,
      teamType: 'internal',
      teamName: 'Tim Keuangan',
      level: 2,
      mood: 4,
      joinedAt: ts(120),
      updatedAt: ts(5),
    },
    {
      uid: 'demo_member_raka',
      displayName: 'Raka Pajak',
      avatarKey: 'frog_knight',
      rpgClass: 'Bug Hunter',
      teamType: 'internal',
      teamName: 'Tax & Compliance',
      level: 3,
      mood: 3,
      joinedAt: ts(100),
      updatedAt: ts(15),
    },
    {
      uid: 'demo_member_nadia',
      displayName: 'Nadia Audit',
      avatarKey: 'bunny_rogue',
      rpgClass: 'Bridge Builder',
      teamType: 'external',
      teamName: 'Auditor Partner',
      level: 2,
      mood: 4,
      joinedAt: ts(90),
      updatedAt: ts(20),
    },
  ];

  const cards: FeedbackCardDoc[] = [
    {
      id: 'demo_card_1',
      roomId: DEMO_ROOM_ID,
      authorUid: 'demo_member_raka',
      isAnonymous: true,
      displayAlias: 'Kopi Closing Ranger',
      aliasAvatarKey: 'shiba_bard',
      category: 'pemanasan',
      direction: 'internal_to_internal',
      message: 'Pemanasan #5: Kalau Excel bisa bicara, kira-kira dia mau bilang apa ke kamu hari ini?\nJawaban: "Tolong tekan Ctrl+S dulu sebelum minum kopi!"',
      status: 'open',
      actionPlan: '',
      actionOwner: '',
      upvoteCount: 3,
      createdAt: ts(45),
      updatedAt: ts(45),
    },
    {
      id: 'demo_card_2',
      roomId: DEMO_ROOM_ID,
      authorUid: 'demo_member_nadia',
      isAnonymous: true,
      displayAlias: 'Audit Aman Scout',
      aliasAvatarKey: 'bunny_rogue',
      category: 'keluh_kesah',
      direction: 'external_to_internal',
      message: 'Beberapa bukti transfer masih diberi nama file acak sehingga rekonsiliasi butuh waktu lebih lama saat review.',
      status: 'open',
      actionPlan: '',
      actionOwner: '',
      upvoteCount: 4,
      createdAt: ts(35),
      updatedAt: ts(35),
    },
    {
      id: 'demo_card_3',
      roomId: DEMO_ROOM_ID,
      authorUid: DEMO_UID,
      isAnonymous: false,
      displayAlias: player.displayName,
      aliasAvatarKey: player.avatarKey,
      category: 'luar_biasa',
      direction: 'internal_to_internal',
      message: 'Closing bulan ini lebih cepat satu hari berkat koordinasi tim AP/AR yang responsif saat cek mutasi bank.',
      status: 'open',
      actionPlan: '',
      actionOwner: '',
      upvoteCount: 2,
      createdAt: ts(25),
      updatedAt: ts(25),
    },
    {
      id: 'demo_card_4',
      roomId: DEMO_ROOM_ID,
      authorUid: DEMO_UID,
      isAnonymous: true,
      displayAlias: 'Neraca Balance Sage',
      aliasAvatarKey: 'cat_mage',
      category: 'ide_baru',
      direction: 'internal_to_external',
      message: 'Buat checklist cut-off H-3 dengan format nama file standar YYYY-MM-DD_Divisi_NoInvoice agar semua rapi sebelum closing.',
      status: 'resolved',
      actionPlan: 'Bagikan template checklist cut-off H-3 ke seluruh divisi mulai periode bulan depan.',
      actionOwner: 'Tim Keuangan',
      upvoteCount: 5,
      createdAt: ts(18),
      updatedAt: ts(10),
    },
  ];

  const memes: MemePostDoc[] = [
    {
      id: 'demo_meme_1',
      roomId: DEMO_ROOM_ID,
      authorUid: DEMO_UID,
      authorAlias: player.displayName,
      templateId: 'ai_audit',
      topText: 'MINTA AI CEK RUMUS EXCEL KEUANGAN',
      bottomText: 'MALAH DIKASIH SARAN RESTRUKTURISASI',
      sticker: 'AI VERIFIED?',
      textColor: '#fde047',
      reactCount: 4,
      createdAt: ts(40),
    },
    {
      id: 'demo_meme_2',
      roomId: DEMO_ROOM_ID,
      authorUid: 'demo_member_raka',
      authorAlias: 'Raka Pajak',
      templateId: 'soft_close',
      topText: 'TARGET 2027: CLOSING H+2 TANPA LEMBUR',
      bottomText: 'STATUS: MENUNGGU 1 APPROVAL LAGI YA',
      sticker: 'PENDING 1',
      textColor: '#ffffff',
      reactCount: 3,
      createdAt: ts(22),
    },
  ];

  const joinedRooms: JoinedRoomDoc[] = [
    {
      roomId: DEMO_ROOM_ID,
      title: room.title,
      mode: room.mode,
      role: 'host',
      joinedAt: ts(120),
    },
  ];

  return {
    player,
    joinedRooms,
    rooms: {
      [DEMO_ROOM_ID]: { room, members, cards, memes },
    },
  };
}
