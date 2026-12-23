import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { Volume2, VolumeX } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GuideBookView } from './components/GuideBookView';
import { LandingView } from './components/LandingView';
import { MemeStudioView } from './components/MemeStudioView';
import { ProfileView } from './components/ProfileView';
import { RetroRoomView } from './components/RetroRoomView';
import { TopBar } from './components/TopBar';
import { XpToast } from './components/XpToast';
import {
  auth,
  db,
  getFriendlyFirebaseError,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './lib/firebase';
import {
  createDemoSnapshot,
  DEMO_ROOM_ID,
  DEMO_UID,
  type DemoRoomBundle,
} from './lib/demoData';
import {
  calcLevel,
  evaluateUnlockedBadges,
  generateId,
  generateRoomCode,
  XP_REWARDS,
} from './lib/gameData';
import { playSound } from './lib/sound';
import type {
  AppView,
  AvatarKey,
  CardStatus,
  FeedbackCardDoc,
  FeedbackCategory,
  FeedbackDirection,
  JoinedRoomDoc,
  MemePostDoc,
  MemeReactionType,
  MemeTemplateId,
  PlayerDoc,
  RoomDoc,
  RoomMemberDoc,
  RoomMode,
  RoomPhase,
  RpgClass,
  TeamType,
  ToastNotice,
} from './types/game';

function fireConfetti() {
  confetti({
    particleCount: 70,
    spread: 65,
    origin: { y: 0.65 },
    colors: ['#f59e0b', '#10b981', '#38bdf8', '#fbbf24'],
  });
}

function QuestBackApp() {
  const [view, setView] = useState<AppView>('home');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [player, setPlayer] = useState<PlayerDoc | null>(null);
  const [joinedRooms, setJoinedRooms] = useState<JoinedRoomDoc[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<RoomDoc | null>(null);
  const [members, setMembers] = useState<RoomMemberDoc[]>([]);
  const [cards, setCards] = useState<FeedbackCardDoc[]>([]);
  const [memes, setMemes] = useState<MemePostDoc[]>([]);
  const [myVotes, setMyVotes] = useState<Set<string>>(new Set());
  const [myMemeReacts, setMyMemeReacts] = useState<Record<string, MemeReactionType>>({});
  const [busy, setBusy] = useState(false);
  const [muted, setMuted] = useState(false);
  const [notices, setNotices] = useState<ToastNotice[]>([]);
  const playerRef = useRef<PlayerDoc | null>(null);
  const isDemoRef = useRef(false);
  const demoRoomsRef = useRef<Record<string, DemoRoomBundle>>({});
  const pendingRoomCodeRef = useRef<string | null>(null);

  useEffect(() => {
    playerRef.current = player;
  }, [player]);

  useEffect(() => {
    isDemoRef.current = isDemo;
  }, [isDemo]);

  // Read ?room=CODE from invite URL once on boot
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('room');
    if (code) {
      pendingRoomCodeRef.current = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    }
  }, []);

  const pushNotice = useCallback(
    (title: string, tone: ToastNotice['tone'], subtitle?: string) => {
      const id = generateId('toast');
      setNotices((prev) => [...prev.slice(-3), { id, title, subtitle, tone }]);
      window.setTimeout(() => {
        setNotices((prev) => prev.filter((n) => n.id !== id));
      }, 4200);
    },
    []
  );

  const dismissNotice = useCallback((id: string) => {
    setNotices((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Startup Firestore connection check
  useEffect(() => {
    testConnection();
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setIsDemo(false);
        isDemoRef.current = false;
        demoRoomsRef.current = {};
      } else if (!isDemoRef.current) {
        setPlayer(null);
        setJoinedRooms([]);
        setActiveRoomId(null);
        setActiveRoom(null);
        setMembers([]);
        setCards([]);
        setMemes([]);
        setMyVotes(new Set());
        setMyMemeReacts({});
      }
    });
    return unsub;
  }, []);

  // Load/bootstrap player profile & joined rooms when authenticated
  const uid = user?.uid ?? null;
  const effectiveUid = isDemo ? DEMO_UID : uid;
  const isAuthenticated = Boolean(user) || isDemo;
  useEffect(() => {
    if (!authReady || !uid || !user || isDemo) return;
    let cancelled = false;

    const loadProfile = async () => {
      const playerRef = doc(db, 'players', uid);
      try {
        const snap = await getDoc(playerRef);
        if (snap.exists()) {
          if (!cancelled) setPlayer(snap.data() as PlayerDoc);
        } else {
          const defaultName = (user.displayName || 'Petualang').trim().slice(0, 32);
          const initial: PlayerDoc = {
            uid,
            displayName: defaultName.length >= 2 ? defaultName : 'Petualang',
            avatarKey: 'cat_mage',
            rpgClass: 'Bridge Builder',
            teamType: 'internal',
            teamName: 'Tim Keuangan',
            xp: 0,
            level: 1,
            cardsPosted: 0,
            votesGiven: 0,
            resolvedCount: 0,
            memesShared: 0,
            roomsCreated: 0,
            unlockedBadges: [],
          };
          await setDoc(playerRef, {
            ...initial,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (!cancelled) {
            setPlayer(initial);
            pushNotice('Karakter RPG Siap!', 'success', 'Buka Profil Guild untuk memilih avatar favoritmu.');
          }
        }
      } catch (err) {
        pushNotice('Gagal memuat profil', 'error', getFriendlyFirebaseError(err));
        handleFirestoreError(err, OperationType.GET, `players/${uid}`);
      }
    };

    loadProfile().catch(() => {});

    const joinedRef = query(collection(db, 'players', uid, 'joinedRooms'), orderBy('joinedAt', 'desc'), limit(20));
    const unsubJoined = onSnapshot(
      joinedRef,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as JoinedRoomDoc);
        setJoinedRooms(list);
      },
      (err) => {
        console.error('Joined rooms listener error:', err);
      }
    );

    return () => {
      cancelled = true;
      unsubJoined();
    };
  }, [authReady, uid, user, isDemo, pushNotice]);

  // Live room listeners (room doc, members, cards, memes)
  useEffect(() => {
    if (isDemo) return;
    if (!authReady || !uid || !activeRoomId) {
      setActiveRoom(null);
      setMembers([]);
      setCards([]);
      setMemes([]);
      return;
    }

    const roomPath = `rooms/${activeRoomId}`;
    const unsubRoom = onSnapshot(
      doc(db, 'rooms', activeRoomId),
      (snap) => {
        if (snap.exists()) {
          setActiveRoom(snap.data() as RoomDoc);
        } else {
          setActiveRoom(null);
          pushNotice('Ruang tidak ditemukan', 'error');
        }
      },
      (err) => {
        pushNotice('Gagal menyinkronkan ruang', 'error', getFriendlyFirebaseError(err));
        console.error(err);
      }
    );

    const unsubMembers = onSnapshot(
      query(collection(db, 'rooms', activeRoomId, 'members'), limit(100)),
      (snap) => {
        setMembers(snap.docs.map((d) => d.data() as RoomMemberDoc));
      },
      (err) => {
        console.error('Members listener:', err);
      }
    );

    const unsubCards = onSnapshot(
      query(collection(db, 'rooms', activeRoomId, 'cards'), orderBy('createdAt', 'desc'), limit(150)),
      async (snap) => {
        const nextCards = snap.docs.map((d) => d.data() as FeedbackCardDoc);
        setCards(nextCards);
      },
      (err) => {
        console.error('Cards listener:', err, roomPath);
      }
    );

    const unsubMemes = onSnapshot(
      query(collection(db, 'rooms', activeRoomId, 'memes'), orderBy('createdAt', 'desc'), limit(60)),
      (snap) => {
        setMemes(snap.docs.map((d) => d.data() as MemePostDoc));
      },
      (err) => {
        console.error('Memes listener:', err);
      }
    );

    return () => {
      unsubRoom();
      unsubMembers();
      unsubCards();
      unsubMemes();
    };
  }, [authReady, uid, activeRoomId, isDemo, pushNotice]);

  const applyDemoBundle = useCallback((bundle: DemoRoomBundle | null) => {
    if (!bundle) {
      setActiveRoom(null);
      setMembers([]);
      setCards([]);
      setMemes([]);
      return;
    }
    setActiveRoom(bundle.room);
    setMembers(bundle.members);
    setCards(bundle.cards);
    setMemes(bundle.memes);
  }, []);

  // Helper: award XP + evaluate badges + update player doc
  const awardProgress = useCallback(
    async (
      xpGain: number,
      statDeltas: Partial<Pick<PlayerDoc, 'cardsPosted' | 'votesGiven' | 'resolvedCount' | 'memesShared' | 'roomsCreated'>>,
      ctx?: { direction?: FeedbackDirection }
    ) => {
      const currentPlayer = playerRef.current;
      if (!currentPlayer || !effectiveUid) return;
      const nextXp = Math.min(100000, currentPlayer.xp + xpGain);
      const nextLevel = calcLevel(nextXp);
      const leveledUp = nextLevel > currentPlayer.level;

      const candidate: PlayerDoc = {
        ...currentPlayer,
        xp: nextXp,
        level: nextLevel,
        cardsPosted: currentPlayer.cardsPosted + (statDeltas.cardsPosted ?? 0),
        votesGiven: currentPlayer.votesGiven + (statDeltas.votesGiven ?? 0),
        resolvedCount: currentPlayer.resolvedCount + (statDeltas.resolvedCount ?? 0),
        memesShared: currentPlayer.memesShared + (statDeltas.memesShared ?? 0),
        roomsCreated: currentPlayer.roomsCreated + (statDeltas.roomsCreated ?? 0),
      };
      const { nextBadges, newlyUnlocked } = evaluateUnlockedBadges(candidate, ctx);
      candidate.unlockedBadges = nextBadges;
      playerRef.current = candidate;

      const emitFeedback = () => {
        if (leveledUp) {
          playSound('levelup', muted);
          fireConfetti();
          pushNotice(`Level Up ke Lv.${nextLevel}!`, 'badge', `Kamu mendapatkan +${xpGain} XP.`);
        } else if (newlyUnlocked.length > 0) {
          playSound('badge', muted);
          fireConfetti();
          pushNotice(`Badge Terbuka: ${newlyUnlocked[0].name}`, 'badge', newlyUnlocked[0].desc);
        } else if (xpGain > 0) {
          pushNotice(`+${xpGain} XP didapat`, 'xp');
        }
      };

      if (isDemoRef.current) {
        setPlayer(candidate);
        emitFeedback();
        return;
      }

      if (!uid) return;
      try {
        await updateDoc(doc(db, 'players', uid), {
          xp: candidate.xp,
          level: candidate.level,
          cardsPosted: candidate.cardsPosted,
          votesGiven: candidate.votesGiven,
          resolvedCount: candidate.resolvedCount,
          memesShared: candidate.memesShared,
          roomsCreated: candidate.roomsCreated,
          unlockedBadges: candidate.unlockedBadges,
          updatedAt: serverTimestamp(),
        });
        setPlayer(candidate);
        emitFeedback();
      } catch (err) {
        console.error('XP update error:', err);
      }
    },
    [uid, effectiveUid, muted, pushNotice]
  );

  // Start ephemeral demo session (no email, no Firestore reads/writes)
  const handleStartDemo = () => {
    const snap = createDemoSnapshot();
    demoRoomsRef.current = snap.rooms;
    isDemoRef.current = true;
    setIsDemo(true);
    setPlayer(snap.player);
    playerRef.current = snap.player;
    setJoinedRooms(snap.joinedRooms);
    setActiveRoomId(DEMO_ROOM_ID);
    applyDemoBundle(snap.rooms[DEMO_ROOM_ID]);
    setMyVotes(new Set());
    setMyMemeReacts({});
    setView('room');
    playSound('submit', muted);
    pushNotice(
      'Akun Demo aktif',
      'info',
      'Bebas coba semua fitur tanpa email. Data bersifat sementara & tidak tersimpan.'
    );
  };

  // Auth actions
  const handleSignIn = async () => {
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      playSound('submit', muted);
    } catch (err) {
      pushNotice('Gagal masuk', 'error', getFriendlyFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (isDemo) {
      isDemoRef.current = false;
      setIsDemo(false);
      demoRoomsRef.current = {};
      setPlayer(null);
      setJoinedRooms([]);
      setActiveRoomId(null);
      applyDemoBundle(null);
      setMyVotes(new Set());
      setMyMemeReacts({});
      setView('home');
      pushNotice('Keluar dari mode Demo', 'info');
      return;
    }
    try {
      await signOut(auth);
      setView('home');
      pushNotice('Berhasil keluar', 'info');
    } catch (err) {
      pushNotice('Gagal keluar', 'error', getFriendlyFirebaseError(err));
    }
  };

  // Profile save
  const handleSaveProfile = async (patch: {
    displayName: string;
    avatarKey: AvatarKey;
    rpgClass: RpgClass;
    teamType: TeamType;
    teamName: string;
  }) => {
    if (!player || !effectiveUid) return;
    if (isDemo) {
      const nextPlayer: PlayerDoc = { ...player, ...patch };
      setPlayer(nextPlayer);
      playerRef.current = nextPlayer;
      if (activeRoomId && demoRoomsRef.current[activeRoomId]) {
        const bundle = demoRoomsRef.current[activeRoomId];
        const nextBundle: DemoRoomBundle = {
          ...bundle,
          room: bundle.room.hostUid === DEMO_UID
            ? { ...bundle.room, hostName: patch.displayName }
            : bundle.room,
          members: bundle.members.map((m) =>
            m.uid === DEMO_UID ? { ...m, ...patch, updatedAt: Timestamp.now() } : m
          ),
        };
        demoRoomsRef.current[activeRoomId] = nextBundle;
        applyDemoBundle(nextBundle);
      }
      playSound('submit', muted);
      pushNotice('Profil Demo diperbarui', 'success', 'Perubahan hanya sementara di sesi ini.');
      return;
    }
    if (!uid) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'players', uid), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
      setPlayer({ ...player, ...patch });

      // Sync active room member card if inside a room
      if (activeRoomId) {
        const memRef = doc(db, 'rooms', activeRoomId, 'members', uid);
        const memSnap = await getDoc(memRef);
        if (memSnap.exists()) {
          await updateDoc(memRef, {
            ...patch,
            level: player.level,
            mood: (memSnap.data() as RoomMemberDoc).mood,
            updatedAt: serverTimestamp(),
          });
        }
      }
      playSound('submit', muted);
      pushNotice('Profil RPG diperbarui', 'success');
    } catch (err) {
      pushNotice('Gagal menyimpan profil', 'error', getFriendlyFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  // Create room (two-step so rules see parent room exists before creating member!)
  const handleCreateRoom = async (title: string, mode: RoomMode) => {
    if (!player || !effectiveUid) return;
    if (isDemo) {
      const roomId = generateRoomCode();
      const nowTs = Timestamp.now();
      const newRoom: RoomDoc = {
        id: roomId,
        title: title.slice(0, 64),
        mode,
        phase: 'ICE_BREAKING',
        hostUid: DEMO_UID,
        hostName: player.displayName,
        cardCount: 0,
        memeCount: 0,
        memberCount: 1,
        createdAt: nowTs,
        updatedAt: nowTs,
      };
      const newMember: RoomMemberDoc = {
        uid: DEMO_UID,
        displayName: player.displayName,
        avatarKey: player.avatarKey,
        rpgClass: player.rpgClass,
        teamType: player.teamType,
        teamName: player.teamName,
        level: player.level,
        mood: 4,
        joinedAt: nowTs,
        updatedAt: nowTs,
      };
      const bundle: DemoRoomBundle = { room: newRoom, members: [newMember], cards: [], memes: [] };
      demoRoomsRef.current[roomId] = bundle;
      setJoinedRooms((prev) => [{ roomId, title: newRoom.title, mode, role: 'host', joinedAt: nowTs }, ...prev]);
      setActiveRoomId(roomId);
      applyDemoBundle(bundle);
      setView('room');
      playSound('submit', muted);
      await awardProgress(XP_REWARDS.CREATE_ROOM, { roomsCreated: 1 });
      pushNotice(`Ruang Demo ${roomId} siap dicoba`, 'success', 'Data tidak tersimpan permanen.');
      return;
    }
    if (!uid) return;
    setBusy(true);
    const roomId = generateRoomCode();
    try {
      await setDoc(doc(db, 'rooms', roomId), {
        id: roomId,
        title: title.slice(0, 64),
        mode,
        phase: 'ICE_BREAKING' as RoomPhase,
        hostUid: uid,
        hostName: player.displayName,
        cardCount: 0,
        memeCount: 0,
        memberCount: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const batch = writeBatch(db);
      batch.set(doc(db, 'rooms', roomId, 'members', uid), {
        uid,
        displayName: player.displayName,
        avatarKey: player.avatarKey,
        rpgClass: player.rpgClass,
        teamType: player.teamType,
        teamName: player.teamName,
        level: player.level,
        mood: 4,
        joinedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'players', uid, 'joinedRooms', roomId), {
        roomId,
        title: title.slice(0, 64),
        mode,
        role: 'host',
        joinedAt: serverTimestamp(),
      });
      await batch.commit();

      await awardProgress(XP_REWARDS.CREATE_ROOM, { roomsCreated: 1 });
      setActiveRoomId(roomId);
      setView('room');
      playSound('submit', muted);
      pushNotice(`Ruang ${roomId} berhasil dibuat`, 'success', 'Bagikan kode ruang ke anggota timmu.');
    } catch (err) {
      pushNotice('Gagal membuat ruang', 'error', getFriendlyFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  // Join room by code
  const handleJoinRoom = async (code: string) => {
    if (!player || !effectiveUid) {
      pushNotice('Masuk dulu untuk bergabung', 'info');
      return;
    }
    const clean = code.trim().toUpperCase();
    if (isDemo) {
      const bundle = demoRoomsRef.current[clean];
      if (!bundle) {
        pushNotice(`Ruang Demo ${clean} tidak ditemukan`, 'error', `Coba kode ${DEMO_ROOM_ID} atau buat ruang baru.`);
        return;
      }
      setActiveRoomId(clean);
      applyDemoBundle(bundle);
      setView('room');
      playSound('pop', muted);
      return;
    }
    if (!uid) return;
    setBusy(true);
    try {
      const roomRef = doc(db, 'rooms', clean);
      const roomSnap = await getDoc(roomRef);
      if (!roomSnap.exists()) {
        pushNotice(`Ruang ${clean} tidak ditemukan`, 'error', 'Periksa kembali kode ruang dari Host.');
        return;
      }
      const roomData = roomSnap.data() as RoomDoc;
      const memberRef = doc(db, 'rooms', clean, 'members', uid);
      const memSnap = await getDoc(memberRef);

      if (!memSnap.exists()) {
        if (roomData.mode === 'solo' && roomData.hostUid !== uid) {
          pushNotice('Ruang ini mode Solo', 'error', 'Ruang refleksi pribadi hanya untuk pembuatnya.');
          return;
        }
        if (roomData.mode === 'duo' && roomData.memberCount >= 2) {
          pushNotice('Ruang Duo sudah penuh', 'error', 'Maksimal 2 orang dalam sesi Duo.');
          return;
        }
        if (roomData.memberCount >= 10) {
          pushNotice('Ruang sudah penuh', 'error', 'Maksimal 1 Moderator dan 9 Anggota (10 orang) per ruang.');
          return;
        }
        const batch = writeBatch(db);
        batch.set(memberRef, {
          uid,
          displayName: player.displayName,
          avatarKey: player.avatarKey,
          rpgClass: player.rpgClass,
          teamType: player.teamType,
          teamName: player.teamName,
          level: player.level,
          mood: 4,
          joinedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.update(roomRef, {
          memberCount: increment(1),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'players', uid, 'joinedRooms', clean), {
          roomId: clean,
          title: roomData.title,
          mode: roomData.mode,
          role: roomData.hostUid === uid ? 'host' : 'member',
          joinedAt: serverTimestamp(),
        });
        await batch.commit();
        await awardProgress(XP_REWARDS.JOIN_ROOM, {});
      }

      // Load existing vote states for current user
      const votesFound = new Set<string>();
      const cardsSnap = await getDocs(query(collection(db, 'rooms', clean, 'cards'), limit(80)));
      await Promise.all(
        cardsSnap.docs.map(async (cDoc) => {
          const vSnap = await getDoc(doc(db, 'rooms', clean, 'cards', cDoc.id, 'votes', uid));
          if (vSnap.exists()) votesFound.add(cDoc.id);
        })
      );
      setMyVotes(votesFound);

      const reactsFound: Record<string, MemeReactionType> = {};
      const memesSnap = await getDocs(query(collection(db, 'rooms', clean, 'memes'), limit(40)));
      await Promise.all(
        memesSnap.docs.map(async (mDoc) => {
          const rSnap = await getDoc(doc(db, 'rooms', clean, 'memes', mDoc.id, 'reacts', uid));
          if (rSnap.exists()) reactsFound[mDoc.id] = (rSnap.data() as { reaction: MemeReactionType }).reaction;
        })
      );
      setMyMemeReacts(reactsFound);

      setActiveRoomId(clean);
      setView('room');
      playSound('pop', muted);
    } catch (err) {
      pushNotice('Gagal bergabung ke ruang', 'error', getFriendlyFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  // Phase change (Host only)
  const handleAdvancePhase = async (nextPhase: RoomPhase) => {
    if (!activeRoomId || !activeRoom || !effectiveUid || activeRoom.hostUid !== effectiveUid) return;
    if (isDemo) {
      const bundle = demoRoomsRef.current[activeRoomId];
      if (!bundle) return;
      const nextBundle: DemoRoomBundle = {
        ...bundle,
        room: { ...bundle.room, phase: nextPhase, updatedAt: Timestamp.now() },
      };
      demoRoomsRef.current[activeRoomId] = nextBundle;
      applyDemoBundle(nextBundle);
      if (nextPhase === 'SUMMARY') {
        fireConfetti();
        playSound('levelup', muted);
      } else {
        playSound('pop', muted);
      }
      return;
    }
    if (!uid) return;
    try {
      await updateDoc(doc(db, 'rooms', activeRoomId), {
        phase: nextPhase,
        updatedAt: serverTimestamp(),
      });
      if (nextPhase === 'SUMMARY') {
        fireConfetti();
        playSound('levelup', muted);
      } else {
        playSound('pop', muted);
      }
    } catch (err) {
      pushNotice('Gagal mengubah tahap', 'error', getFriendlyFirebaseError(err));
    }
  };

  // Mood check-in
  const handleUpdateMood = async (mood: number) => {
    if (!activeRoomId || !effectiveUid) return;
    if (isDemo) {
      const bundle = demoRoomsRef.current[activeRoomId];
      if (!bundle) return;
      const nextBundle: DemoRoomBundle = {
        ...bundle,
        members: bundle.members.map((m) =>
          m.uid === DEMO_UID ? { ...m, mood, updatedAt: Timestamp.now() } : m
        ),
      };
      demoRoomsRef.current[activeRoomId] = nextBundle;
      applyDemoBundle(nextBundle);
      playSound('pop', muted);
      return;
    }
    if (!uid) return;
    try {
      await updateDoc(doc(db, 'rooms', activeRoomId, 'members', uid), {
        mood,
        updatedAt: serverTimestamp(),
      });
      playSound('pop', muted);
    } catch (err) {
      pushNotice('Gagal menyimpan mood', 'error', getFriendlyFirebaseError(err));
    }
  };

  // Create feedback card
  const handleCreateCard = async (payload: {
    category: FeedbackCategory;
    direction: FeedbackDirection;
    message: string;
    isAnonymous: boolean;
    displayAlias: string;
    aliasAvatarKey: AvatarKey;
  }) => {
    if (!activeRoomId || !effectiveUid) return;
    const cardId = generateId('card');
    if (isDemo) {
      const bundle = demoRoomsRef.current[activeRoomId];
      if (!bundle) return;
      const nowTs = Timestamp.now();
      const newCard: FeedbackCardDoc = {
        id: cardId,
        roomId: activeRoomId,
        authorUid: DEMO_UID,
        isAnonymous: payload.isAnonymous,
        displayAlias: payload.displayAlias.slice(0, 40),
        aliasAvatarKey: payload.aliasAvatarKey,
        category: payload.category,
        direction: payload.direction,
        message: payload.message.slice(0, 500),
        status: 'open',
        actionPlan: '',
        actionOwner: '',
        upvoteCount: 0,
        createdAt: nowTs,
        updatedAt: nowTs,
      };
      const nextBundle: DemoRoomBundle = {
        ...bundle,
        room: { ...bundle.room, cardCount: bundle.room.cardCount + 1, updatedAt: nowTs },
        cards: [newCard, ...bundle.cards],
      };
      demoRoomsRef.current[activeRoomId] = nextBundle;
      applyDemoBundle(nextBundle);
      playSound('submit', muted);
      await awardProgress(XP_REWARDS.POST_CARD, { cardsPosted: 1 }, { direction: payload.direction });
      return;
    }
    if (!uid) return;
    setBusy(true);
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'rooms', activeRoomId, 'cards', cardId), {
        id: cardId,
        roomId: activeRoomId,
        authorUid: uid,
        isAnonymous: payload.isAnonymous,
        displayAlias: payload.displayAlias.slice(0, 40),
        aliasAvatarKey: payload.aliasAvatarKey,
        category: payload.category,
        direction: payload.direction,
        message: payload.message.slice(0, 500),
        status: 'open' as CardStatus,
        actionPlan: '',
        actionOwner: '',
        upvoteCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'rooms', activeRoomId), {
        cardCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      playSound('submit', muted);
      await awardProgress(XP_REWARDS.POST_CARD, { cardsPosted: 1 }, { direction: payload.direction });
    } catch (err) {
      pushNotice('Gagal mengirim feedback', 'error', getFriendlyFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  // Atomic upvote toggle
  const handleToggleVote = async (card: FeedbackCardDoc) => {
    if (!activeRoomId || !effectiveUid) return;
    const alreadyVoted = myVotes.has(card.id);
    if (isDemo) {
      const bundle = demoRoomsRef.current[activeRoomId];
      if (!bundle) return;
      const nextBundle: DemoRoomBundle = {
        ...bundle,
        cards: bundle.cards.map((c) =>
          c.id === card.id
            ? { ...c, upvoteCount: Math.max(0, c.upvoteCount + (alreadyVoted ? -1 : 1)), updatedAt: Timestamp.now() }
            : c
        ),
      };
      demoRoomsRef.current[activeRoomId] = nextBundle;
      applyDemoBundle(nextBundle);
      setMyVotes((prev) => {
        const next = new Set(prev);
        if (alreadyVoted) next.delete(card.id);
        else next.add(card.id);
        return next;
      });
      if (!alreadyVoted) {
        playSound('upvote', muted);
        await awardProgress(XP_REWARDS.UPVOTE_CARD, { votesGiven: 1 });
      }
      return;
    }
    if (!uid) return;
    const cardRef = doc(db, 'rooms', activeRoomId, 'cards', card.id);
    const voteRef = doc(db, 'rooms', activeRoomId, 'cards', card.id, 'votes', uid);
    try {
      const batch = writeBatch(db);
      if (alreadyVoted) {
        batch.delete(voteRef);
        batch.update(cardRef, { upvoteCount: increment(-1), updatedAt: serverTimestamp() });
      } else {
        batch.set(voteRef, { uid, cardId: card.id, createdAt: serverTimestamp() });
        batch.update(cardRef, { upvoteCount: increment(1), updatedAt: serverTimestamp() });
      }
      await batch.commit();
      setMyVotes((prev) => {
        const next = new Set(prev);
        if (alreadyVoted) next.delete(card.id);
        else next.add(card.id);
        return next;
      });
      if (!alreadyVoted) {
        playSound('upvote', muted);
        await awardProgress(XP_REWARDS.UPVOTE_CARD, { votesGiven: 1 });
      }
    } catch (err) {
      pushNotice('Gagal memberi vote', 'error', getFriendlyFirebaseError(err));
    }
  };

  // Resolve card with action plan
  const handleUpdateCardStatus = async (
    card: FeedbackCardDoc,
    status: CardStatus,
    actionPlan: string,
    actionOwner: string
  ) => {
    if (!activeRoomId) return;
    if (isDemo) {
      const bundle = demoRoomsRef.current[activeRoomId];
      if (!bundle) return;
      const nextBundle: DemoRoomBundle = {
        ...bundle,
        cards: bundle.cards.map((c) =>
          c.id === card.id ? { ...c, status, actionPlan, actionOwner, updatedAt: Timestamp.now() } : c
        ),
      };
      demoRoomsRef.current[activeRoomId] = nextBundle;
      applyDemoBundle(nextBundle);
      playSound('submit', muted);
      if (card.status !== 'resolved' && status === 'resolved') {
        await awardProgress(XP_REWARDS.RESOLVE_CARD, { resolvedCount: 1 });
      } else {
        pushNotice('Action plan diperbarui', 'success');
      }
      return;
    }
    setBusy(true);
    try {
      await updateDoc(doc(db, 'rooms', activeRoomId, 'cards', card.id), {
        status,
        actionPlan,
        actionOwner,
        updatedAt: serverTimestamp(),
      });
      playSound('submit', muted);
      if (card.status !== 'resolved' && status === 'resolved') {
        await awardProgress(XP_REWARDS.RESOLVE_CARD, { resolvedCount: 1 });
      } else {
        pushNotice('Action plan diperbarui', 'success');
      }
    } catch (err) {
      pushNotice('Gagal memperbarui action plan', 'error', getFriendlyFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  // Author edit unlocked card (Action 1 in firestore.rules)
  const handleEditCard = async (
    card: FeedbackCardDoc,
    patch: { message: string; category: FeedbackCategory; direction: FeedbackDirection }
  ) => {
    if (!activeRoomId) return;
    if (isDemo) {
      const bundle = demoRoomsRef.current[activeRoomId];
      if (!bundle) return;
      const nextBundle: DemoRoomBundle = {
        ...bundle,
        cards: bundle.cards.map((c) =>
          c.id === card.id ? { ...c, ...patch, updatedAt: Timestamp.now() } : c
        ),
      };
      demoRoomsRef.current[activeRoomId] = nextBundle;
      applyDemoBundle(nextBundle);
      playSound('pop', muted);
      pushNotice('Kartu berhasil diperbarui', 'success');
      return;
    }
    setBusy(true);
    try {
      await updateDoc(doc(db, 'rooms', activeRoomId, 'cards', card.id), {
        message: patch.message,
        category: patch.category,
        direction: patch.direction,
        updatedAt: serverTimestamp(),
      });
      playSound('pop', muted);
      pushNotice('Kartu berhasil diperbarui', 'success');
    } catch (err) {
      pushNotice('Gagal mengedit kartu', 'error', getFriendlyFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  // Hand off Moderator role (hostUid/hostName) to another member in the room
  const handleAssignModerator = async (target: RoomMemberDoc) => {
    if (!activeRoomId || !effectiveUid || !activeRoom || activeRoom.hostUid !== effectiveUid) return;
    if (target.uid === effectiveUid) return;
    if (isDemo) {
      const bundle = demoRoomsRef.current[activeRoomId];
      if (!bundle) return;
      const nextBundle: DemoRoomBundle = {
        ...bundle,
        room: {
          ...bundle.room,
          hostUid: target.uid,
          hostName: target.displayName.slice(0, 32),
          updatedAt: Timestamp.now(),
        },
      };
      demoRoomsRef.current[activeRoomId] = nextBundle;
      applyDemoBundle(nextBundle);
      playSound('submit', muted);
      pushNotice(`${target.displayName} kini Moderator`, 'success', 'Simulasi alih peran Moderator berhasil.');
      return;
    }
    setBusy(true);
    try {
      await updateDoc(doc(db, 'rooms', activeRoomId), {
        hostUid: target.uid,
        hostName: target.displayName.slice(0, 32),
        updatedAt: serverTimestamp(),
      });
      playSound('submit', muted);
      pushNotice(`${target.displayName} kini Moderator`, 'success', 'Ia dapat mengatur alur tahap dan diskusi sesi ini.');
    } catch (err) {
      pushNotice('Gagal memindahkan peran Moderator', 'error', getFriendlyFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  // Host delete room
  const handleDeleteRoom = async () => {
    if (!activeRoomId || !effectiveUid || !activeRoom || activeRoom.hostUid !== effectiveUid) return;
    if (isDemo) {
      const targetId = activeRoomId;
      delete demoRoomsRef.current[targetId];
      setJoinedRooms((prev) => prev.filter((r) => r.roomId !== targetId));
      setActiveRoomId(null);
      applyDemoBundle(null);
      setView('home');
      pushNotice(`Ruang Demo ${targetId} dihapus`, 'info');
      return;
    }
    if (!uid) return;
    setBusy(true);
    try {
      const targetId = activeRoomId;
      await deleteDoc(doc(db, 'rooms', targetId));
      await deleteDoc(doc(db, 'players', uid, 'joinedRooms', targetId)).catch(() => {});
      setActiveRoomId(null);
      setActiveRoom(null);
      setView('home');
      pushNotice(`Ruang ${targetId} dihapus`, 'info');
    } catch (err) {
      pushNotice('Gagal menghapus ruang', 'error', getFriendlyFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  // Auto-join room from ?room=CODE invite URL once player profile is ready
  useEffect(() => {
    if (player && pendingRoomCodeRef.current && !activeRoomId) {
      const code = pendingRoomCodeRef.current;
      pendingRoomCodeRef.current = null;
      if (code.length >= 4) {
        window.history.replaceState({}, '', window.location.pathname);
        handleJoinRoom(code).catch(() => {});
      }
    }
  });

  // Delete card
  const handleDeleteCard = async (card: FeedbackCardDoc) => {
    if (!activeRoomId) return;
    if (isDemo) {
      const bundle = demoRoomsRef.current[activeRoomId];
      if (!bundle) return;
      const nextBundle: DemoRoomBundle = {
        ...bundle,
        room: { ...bundle.room, cardCount: Math.max(0, bundle.room.cardCount - 1), updatedAt: Timestamp.now() },
        cards: bundle.cards.filter((c) => c.id !== card.id),
      };
      demoRoomsRef.current[activeRoomId] = nextBundle;
      applyDemoBundle(nextBundle);
      pushNotice('Kartu dihapus', 'info');
      return;
    }
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'rooms', activeRoomId, 'cards', card.id));
      batch.update(doc(db, 'rooms', activeRoomId), {
        cardCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      pushNotice('Kartu dihapus', 'info');
    } catch (err) {
      pushNotice('Gagal menghapus kartu', 'error', getFriendlyFirebaseError(err));
    }
  };

  // Share meme
  const handleShareMeme = async (payload: {
    templateId: MemeTemplateId;
    topText: string;
    bottomText: string;
    sticker: string;
    textColor: string;
  }) => {
    if (!activeRoomId || !effectiveUid || !player) return;
    const memeId = generateId('meme');
    if (isDemo) {
      const bundle = demoRoomsRef.current[activeRoomId];
      if (!bundle) return;
      const nowTs = Timestamp.now();
      const newMeme: MemePostDoc = {
        id: memeId,
        roomId: activeRoomId,
        authorUid: DEMO_UID,
        authorAlias: player.displayName,
        templateId: payload.templateId,
        topText: payload.topText,
        bottomText: payload.bottomText,
        sticker: payload.sticker,
        textColor: payload.textColor,
        reactCount: 0,
        createdAt: nowTs,
      };
      const nextBundle: DemoRoomBundle = {
        ...bundle,
        room: { ...bundle.room, memeCount: bundle.room.memeCount + 1, updatedAt: nowTs },
        memes: [newMeme, ...bundle.memes],
      };
      demoRoomsRef.current[activeRoomId] = nextBundle;
      applyDemoBundle(nextBundle);
      playSound('submit', muted);
      await awardProgress(XP_REWARDS.SHARE_MEME, { memesShared: 1 });
      pushNotice('Meme tayang di galeri ruang demo!', 'success');
      return;
    }
    if (!uid) return;
    setBusy(true);
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'rooms', activeRoomId, 'memes', memeId), {
        id: memeId,
        roomId: activeRoomId,
        authorUid: uid,
        authorAlias: player.displayName,
        templateId: payload.templateId,
        topText: payload.topText,
        bottomText: payload.bottomText,
        sticker: payload.sticker,
        textColor: payload.textColor,
        reactCount: 0,
        createdAt: serverTimestamp(),
      });
      batch.update(doc(db, 'rooms', activeRoomId), {
        memeCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      playSound('submit', muted);
      await awardProgress(XP_REWARDS.SHARE_MEME, { memesShared: 1 });
      pushNotice('Meme tayang di galeri ruang!', 'success');
    } catch (err) {
      pushNotice('Gagal membagikan meme', 'error', getFriendlyFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  // Meme react toggle
  const handleReactMeme = async (meme: MemePostDoc, reaction: MemeReactionType) => {
    if (!activeRoomId || !effectiveUid) return;
    const prev = myMemeReacts[meme.id];
    if (isDemo) {
      const bundle = demoRoomsRef.current[activeRoomId];
      if (!bundle) return;
      let delta = 0;
      if (prev === reaction) delta = -1;
      else if (!prev) delta = 1;
      const nextBundle: DemoRoomBundle = {
        ...bundle,
        memes: bundle.memes.map((m) =>
          m.id === meme.id ? { ...m, reactCount: Math.max(0, m.reactCount + delta) } : m
        ),
      };
      demoRoomsRef.current[activeRoomId] = nextBundle;
      applyDemoBundle(nextBundle);
      if (prev === reaction) {
        setMyMemeReacts((p) => {
          const next = { ...p };
          delete next[meme.id];
          return next;
        });
      } else {
        setMyMemeReacts((p) => ({ ...p, [meme.id]: reaction }));
        if (!prev) {
          playSound('upvote', muted);
          await awardProgress(XP_REWARDS.REACT_MEME, { votesGiven: 1 });
        }
      }
      return;
    }
    if (!uid) return;
    const memeRef = doc(db, 'rooms', activeRoomId, 'memes', meme.id);
    const reactRef = doc(db, 'rooms', activeRoomId, 'memes', meme.id, 'reacts', uid);
    try {
      if (prev === reaction) {
        const batch = writeBatch(db);
        batch.delete(reactRef);
        batch.update(memeRef, { reactCount: increment(-1) });
        await batch.commit();
        setMyMemeReacts((p) => {
          const next = { ...p };
          delete next[meme.id];
          return next;
        });
      } else if (prev) {
        // Switching reaction: delete old + wait -> create new in two tiny steps
        await deleteDoc(reactRef);
        await setDoc(reactRef, { uid, reaction, createdAt: serverTimestamp() });
        setMyMemeReacts((p) => ({ ...p, [meme.id]: reaction }));
      } else {
        const batch = writeBatch(db);
        batch.set(reactRef, { uid, reaction, createdAt: serverTimestamp() });
        batch.update(memeRef, { reactCount: increment(1) });
        await batch.commit();
        setMyMemeReacts((p) => ({ ...p, [meme.id]: reaction }));
        playSound('upvote', muted);
        await awardProgress(XP_REWARDS.REACT_MEME, { votesGiven: 1 });
      }
    } catch (err) {
      pushNotice('Gagal memberi reaksi', 'error', getFriendlyFirebaseError(err));
    }
  };

  const handleDeleteMeme = async (meme: MemePostDoc) => {
    if (!activeRoomId) return;
    if (isDemo) {
      const bundle = demoRoomsRef.current[activeRoomId];
      if (!bundle) return;
      const nextBundle: DemoRoomBundle = {
        ...bundle,
        room: { ...bundle.room, memeCount: Math.max(0, bundle.room.memeCount - 1), updatedAt: Timestamp.now() },
        memes: bundle.memes.filter((m) => m.id !== meme.id),
      };
      demoRoomsRef.current[activeRoomId] = nextBundle;
      applyDemoBundle(nextBundle);
      pushNotice('Meme dihapus', 'info');
      return;
    }
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'rooms', activeRoomId, 'memes', meme.id));
      batch.update(doc(db, 'rooms', activeRoomId), {
        memeCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      pushNotice('Meme dihapus', 'info');
    } catch (err) {
      pushNotice('Gagal menghapus meme', 'error', getFriendlyFirebaseError(err));
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        view={view}
        onNavigate={setView}
        isSignedIn={isAuthenticated}
        isDemo={isDemo}
        onAuthAction={isAuthenticated ? handleSignOut : handleSignIn}
        hasActiveRoom={Boolean(activeRoom)}
      />

      <main className="flex-1">
        {view === 'home' && (
          <LandingView
            isSignedIn={isAuthenticated}
            player={player}
            joinedRooms={joinedRooms}
            onSignIn={handleSignIn}
            onStartDemo={handleStartDemo}
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
            onOpenMemeStudio={() => setView('meme')}
            onOpenProfile={() => setView('profile')}
            busy={busy}
          />
        )}

        {view === 'room' && (
          <RetroRoomView
            isSignedIn={isAuthenticated}
            isDemo={isDemo}
            player={player}
            room={activeRoom}
            members={members}
            cards={cards}
            myVotes={myVotes}
            muted={muted}
            onNotify={(title, tone, subtitle) => pushNotice(title, tone, subtitle)}
            onSignIn={handleSignIn}
            onStartDemo={handleStartDemo}
            onJoinByCode={handleJoinRoom}
            onGoHome={() => setView('home')}
            onGoMemeStudio={() => setView('meme')}
            onAdvancePhase={handleAdvancePhase}
            onUpdateMood={handleUpdateMood}
            onCreateCard={handleCreateCard}
            onEditCard={handleEditCard}
            onToggleVote={handleToggleVote}
            onUpdateCardStatus={handleUpdateCardStatus}
            onDeleteCard={handleDeleteCard}
            onDeleteRoom={handleDeleteRoom}
            onAssignModerator={handleAssignModerator}
            busy={busy}
          />
        )}

        {view === 'meme' && (
          <MemeStudioView
            isSignedIn={isAuthenticated}
            activeRoom={activeRoom}
            memes={memes}
            myReacts={myMemeReacts}
            currentUid={effectiveUid}
            onSignIn={handleSignIn}
            onShareMeme={handleShareMeme}
            onReactMeme={handleReactMeme}
            onDeleteMeme={handleDeleteMeme}
            onGoToHome={() => setView('home')}
            busy={busy}
          />
        )}

        {view === 'profile' && (
          <ProfileView
            isSignedIn={isAuthenticated}
            player={player}
            joinedRooms={joinedRooms}
            onSignIn={handleSignIn}
            onStartDemo={handleStartDemo}
            onSaveProfile={handleSaveProfile}
            onOpenRoom={handleJoinRoom}
            busy={busy}
          />
        )}

        {view === 'guide' && (
          <GuideBookView
            onStartPlaying={() => setView('home')}
            onOpenMemeStudio={() => setView('meme')}
          />
        )}
      </main>

      <footer className="border-t border-[#2a3a50]/60 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <p className="text-left">QuestBack · Retrospective Keuangan</p>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="flex items-center gap-1.5 text-slate-300 hover:text-amber-300 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{muted ? 'Suara nonaktif' : 'Suara aktif'}</span>
          </button>
        </div>
      </footer>

      <XpToast notices={notices} onDismiss={dismissNotice} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QuestBackApp />
    </ErrorBoundary>
  );
}
