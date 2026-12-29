import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpToLine,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Heart,
  ImagePlus,
  LayoutGrid,
  Lock,
  Minus,
  MoreVertical,
  MoveDiagonal2,
  Plus,
  Quote,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  Search,
  Share2,
  Shuffle,
  Target,
  Trash2,
  Undo2,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import { FilterChipsRail } from '../components/FilterChipsRail';
import { SafeImage, getThumbUrl } from '../components/SafeImage';
import {
  CURATED_FILTER_OPTIONS,
  CURATED_LIBRARY,
  pickSurpriseFromCurated,
  type CuratedFilterKey,
  type CuratedLibraryItem,
} from '../data/curatedLibrary';
import { ENABLE_PREMIUM_PAYWALL } from '../config/appConfig';
import { CURATED_INSPIRATION_IMAGES } from '../data/inspirationLibrary';
import {
  SCRAPBOOK_DROP_SHADOW,
  SCRAPBOOK_DROP_SHADOW_SELECTED,
  SCRAPBOOK_PAPER_BG,
  getScrapbookVariant,
  toCssClipPath,
} from '../utils/scrapbookFrames';
import {
  BOARD_BACKGROUND_SWATCHES,
  CARD_TONE_SWATCHES,
  FREE_PLAN_LIMITS,
  getActiveUser,
  getItemsForBoard,
  getPrimaryVisionBoard,
  isPremiumUser,
  type CreateBoardItemInput,
} from '../services/storage';
import { GOAL_CATEGORIES } from '../types/mova';
import type {
  BoardExportPreset,
  BoardItem,
  BoardItemType,
  BoardMode,
  BoardTemplate,
  GoalCategory,
  MovaDatabase,
  PaywallReason,
  VisionBoard,
} from '../types/mova';
import {
  compressImageFileToDataUrl,
  exportVisionBoardToPng,
} from '../utils/exportBoardPng';

interface VisionBoardPageProps {
  db: MovaDatabase;
  initialSelectedItemId?: string | null;
  onAddItem: (input: CreateBoardItemInput) => void;
  onAddItemsBatch: (
    inputs: CreateBoardItemInput[],
    template: BoardTemplate,
    replaceExisting?: boolean,
  ) => void;
  onUpdateItemLayout: (
    itemId: string,
    layout: Partial<
      Pick<
        BoardItem,
        'x' | 'y' | 'w' | 'h' | 'rotation' | 'z_index' | 'is_featured' | 'featured_restore'
      >
    >,
    switchToFreeform?: boolean,
  ) => void;
  onUpdateItemDetails: (
    itemId: string,
    updates: Partial<Pick<BoardItem, 'title' | 'content' | 'category' | 'card_bg'>>,
  ) => void;
  onBringToFront: (itemId: string) => void;
  onSendToBack: (itemId: string) => void;
  onToggleItemLock: (itemId: string) => void;
  onToggleItemPrivacy: (itemId: string) => void;
  onRestoreBoardItems: (boardId: string, snapshotItems: BoardItem[]) => void;
  onToggleFavoriteLibraryItem: (libItemId: string) => void;
  onDeleteItem: (itemId: string) => void;
  onApplyTemplate: (template: BoardTemplate) => void;
  onUpdateBoard: (
    updates: Partial<
      Pick<VisionBoard, 'title' | 'subtitle' | 'mode' | 'background_color' | 'template'>
    >,
  ) => void;
  onCreateBoard: (input: {
    title: string;
    subtitle?: string;
    year?: number;
    mode?: BoardMode;
  }) => void;
  onSelectBoard: (boardId: string) => void;
  onDeleteBoard: (boardId: string) => void;
  onConvertItemToGoal: (item: BoardItem) => boolean;
  onOpenGoals: () => void;
  onOpenShare: () => void;
  onRequirePaywall: (reason: PaywallReason) => void;
}

const TEMPLATES: { key: BoardTemplate; label: string }[] = [
  { key: 'scrapbook', label: 'Colagem' },
  { key: 'editorial', label: 'Editorial' },
  { key: 'grid', label: 'Grade' },
  { key: 'focus', label: 'Foco' },
  { key: 'freeform', label: 'Livre' },
];

const QUICK_PHRASE_SUGGESTIONS: { title: string; content: string; category: GoalCategory }[] = [
  {
    title: 'Um passo de cada vez. Uma vida com intenção.',
    content: 'Constância leve constrói o meu futuro.',
    category: 'Saúde e autocuidado',
  },
  {
    title: 'Eu mereço prosperar com paz e propósito.',
    content: 'Organizo minhas finanças com clareza e calma.',
    category: 'Finanças',
  },
  {
    title: 'Minha carreira cresce alinhada aos meus valores.',
    content: 'Reconheço minhas entregas e abro espaço para o novo.',
    category: 'Carreira',
  },
  {
    title: 'Estou pronta para viver novas experiências.',
    content: 'Planejo meus sonhos com coragem e leveza.',
    category: 'Viagens',
  },
  {
    title: 'Meu tempo de descanso também é produtivo.',
    content: 'Cuido da minha energia para realizar com presença.',
    category: 'Saúde e autocuidado',
  },
];

function createClientItemId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `item_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `item_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

interface ActiveDrag {
  mode: 'move' | 'resize';
  itemId: string;
  pointerId: number;
  startClientX: number;
  startClientY: number;
  origX: number;
  origY: number;
  origW: number;
  origH: number;
  curX: number;
  curY: number;
  curW: number;
  curH: number;
}

const SIZE_CYCLE_STEPS = [
  { key: 'medium', label: 'Médio', w: 30 },
  { key: 'large', label: 'Grande', w: 40 },
  { key: 'xlarge', label: 'Extra Grande', w: 50 },
  { key: 'small', label: 'Pequeno', w: 20 },
] as const;

function formatTimeNow(): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());
}

export function VisionBoardPage({
  db,
  initialSelectedItemId = null,
  onAddItem,
  onAddItemsBatch,
  onUpdateItemLayout,
  onUpdateItemDetails,
  onBringToFront,
  onSendToBack,
  onToggleItemLock,
  onToggleItemPrivacy,
  onRestoreBoardItems,
  onToggleFavoriteLibraryItem,
  onDeleteItem,
  onApplyTemplate,
  onUpdateBoard,
  onCreateBoard,
  onSelectBoard,
  onDeleteBoard,
  onConvertItemToGoal,
  onOpenGoals,
  onOpenShare,
  onRequirePaywall,
}: VisionBoardPageProps) {
  const user = getActiveUser(db);
  const isPremium = isPremiumUser(user);
  const board = getPrimaryVisionBoard(db);
  const items = getItemsForBoard(db, board.id);
  const favoriteIds = db.favorite_item_ids ?? [];

  const stageRef = useRef<HTMLDivElement>(null);
  const librarySectionRef = useRef<HTMLElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const addedTimersRef = useRef<Record<string, number>>({});

  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedItemId);
  const [drag, setDrag] = useState<ActiveDrag | null>(null);
  const [editingHeader, setEditingHeader] = useState(false);
  const [draftTitle, setDraftTitle] = useState(board.title);
  const [draftSubtitle, setDraftSubtitle] = useState(board.subtitle);

  // Undo / Redo history per active board
  const [historyPast, setHistoryPast] = useState<BoardItem[][]>([]);
  const [historyFuture, setHistoryFuture] = useState<BoardItem[][]>([]);

  // Privacy & Export options
  const [revealPrivatePreview, setRevealPrivatePreview] = useState(
    () => user.privacy_mask_enabled === false,
  );
  const [exportPreset, setExportPreset] = useState<BoardExportPreset>('board');
  const [hidePrivateOnExport, setHidePrivateOnExport] = useState(true);

  useEffect(() => {
    if (user.privacy_mask_enabled) {
      setRevealPrivatePreview(false);
    }
  }, [user.privacy_mask_enabled]);

  // Curated Inspiration Library State
  const [showLibrary, setShowLibrary] = useState(true);
  const [libraryFilter, setLibraryFilter] = useState<CuratedFilterKey>('Todas');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [librarySearch, setLibrarySearch] = useState('');
  const [recentlyAddedIds, setRecentlyAddedIds] = useState<Record<string, boolean>>({});
  const [duplicatePopoverId, setDuplicatePopoverId] = useState<string | null>(null);
  const [lastAddedInfo, setLastAddedInfo] = useState<{
    title: string;
    boardItemId?: string;
    boardId: string;
  } | null>(null);
  const [isLibraryInView, setIsLibraryInView] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isTouchPointer, setIsTouchPointer] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(pointer: coarse)');
    const sync = () => setIsTouchPointer(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isMobileMenuOpen]);

  // Close duplicate popover when filters or search change
  useEffect(() => {
    setDuplicatePopoverId(null);
  }, [libraryFilter, onlyFavorites, librarySearch, board.id]);

  // Clear pending timers on unmount
  useEffect(() => {
    const timers = addedTimersRef.current;
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  // Track when user is browsing the Curated Library for the floating summary bar
  useEffect(() => {
    const el = librarySectionRef.current;
    if (!showLibrary || !el || typeof IntersectionObserver === 'undefined') {
      setIsLibraryInView(false);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsLibraryInView(entry.isIntersecting);
      },
      { threshold: 0.05, rootMargin: '0px 0px -80px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [showLibrary]);

  useEffect(() => {
    setDraftTitle(board.title);
    setDraftSubtitle(board.subtitle);
    setSelectedId(initialSelectedItemId ?? null);
    setEditingHeader(false);
    setHistoryPast([]);
    setHistoryFuture([]);
  }, [board.id, board.title, board.subtitle, initialSelectedItemId]);

  const cloneItems = (list: BoardItem[]): BoardItem[] => list.map((item) => ({ ...item }));

  const recordHistorySnapshot = () => {
    const snap = cloneItems(items);
    setHistoryPast((prev) => [...prev.slice(-24), snap]);
    setHistoryFuture([]);
  };

  const handleUndo = () => {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    setHistoryFuture((prev) => [cloneItems(items), ...prev.slice(0, 24)]);
    setHistoryPast((prev) => prev.slice(0, -1));
    onRestoreBoardItems(board.id, cloneItems(previous));
    setLastAddedInfo(null);
    flashStatus('Ação desfeita.');
  };

  const handleRedo = () => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    setHistoryPast((prev) => [...prev.slice(-24), cloneItems(items)]);
    setHistoryFuture((prev) => prev.slice(1));
    onRestoreBoardItems(board.id, cloneItems(next));
    flashStatus('Ação refeita.');
  };

  // Modals
  const [isNewBoardModalOpen, setIsNewBoardModalOpen] = useState(false);
  const [newBoardMode, setNewBoardMode] = useState<BoardMode>('free');
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [newBoardSubtitle, setNewBoardSubtitle] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<BoardItemType>('image');
  const [category, setCategory] = useState<GoalCategory>('Carreira');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [cardBg, setCardBg] = useState<string>('#FFFFFF');
  const [uploadBusy, setUploadBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const [statusMessage, setStatusMessage] = useState('');
  const [toast, setToast] = useState<{
    text: string;
    canUndo?: boolean;
    focusItemId?: string;
    showBoardAction?: boolean;
  } | null>(null);
  const [phraseSuggestionIdx, setPhraseSuggestionIdx] = useState(0);
  const [convertedGoalNotice, setConvertedGoalNotice] = useState(false);
  const [isDragOverStage, setIsDragOverStage] = useState(false);
  const [exporting, setExporting] = useState(false);

  const selectedItem = items.find((i) => i.id === selectedId) ?? null;

  // Keyboard shortcuts: Delete/Backspace, Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      if (event.key === 'Escape' && duplicatePopoverId) {
        setDuplicatePopoverId(null);
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedId) {
        const targetItem = items.find((i) => i.id === selectedId);
        if (!targetItem) return;
        if (targetItem.locked) {
          flashStatus('Este item está travado. Destrave para excluir.');
          return;
        }
        event.preventDefault();
        recordHistorySnapshot();
        onDeleteItem(targetItem.id);
        setSelectedId(null);
        flashStatus(`"${targetItem.title}" removido do Vision Board.`);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const normalizeSearch = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[-_/]+/g, ' ')
      .replace(/\s+/g, ' ')
      .toLowerCase()
      .trim();

  const normalizedQuery = normalizeSearch(librarySearch);

  const filteredLibrary = CURATED_LIBRARY.filter((item) => {
    if (onlyFavorites && !favoriteIds.includes(item.id)) return false;
    const matchesCategory = libraryFilter === 'Todas' || item.filterKey === libraryFilter;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = normalizeSearch(
      [
        item.title,
        item.content,
        item.intentionTag,
        item.filterKey,
        item.category,
        ...item.keywords,
      ].join(' '),
    );
    return haystack.includes(normalizedQuery);
  });

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? '' : curr));
    }, 3500);
  };

  const showToast = (
    text: string,
    options?: boolean | { canUndo?: boolean; focusItemId?: string; showBoardAction?: boolean },
  ) => {
    const resolved =
      typeof options === 'boolean'
        ? { canUndo: options }
        : {
            canUndo: Boolean(options?.canUndo),
            focusItemId: options?.focusItemId,
            showBoardAction: Boolean(options?.showBoardAction),
          };
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ text, ...resolved });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
      toastTimerRef.current = null;
    }, 4500);
  };

  const scrollToVisionBoard = (focusItemId?: string) => {
    if (focusItemId) {
      setSelectedId(focusItemId);
    }
    window.setTimeout(() => {
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 40);
  };

  const markRecentlyAdded = (libIds: string[]) => {
    if (libIds.length === 0) return;
    setRecentlyAddedIds((prev) => {
      const next = { ...prev };
      libIds.forEach((id) => {
        next[id] = true;
      });
      return next;
    });
    libIds.forEach((id) => {
      const existingTimer = addedTimersRef.current[id];
      if (existingTimer) window.clearTimeout(existingTimer);
      addedTimersRef.current[id] = window.setTimeout(() => {
        setRecentlyAddedIds((prev) => {
          if (!prev[id]) return prev;
          const next = { ...prev };
          delete next[id];
          return next;
        });
        delete addedTimersRef.current[id];
      }, 1800);
    });
  };

  // Match active board items back to their origin in the Curated Library
  const libraryMatchesById = new Map<string, BoardItem[]>();
  const urlToLibraryId = new Map<string, string>();
  CURATED_LIBRARY.forEach((entry) => {
    if (entry.photoUrl) urlToLibraryId.set(entry.photoUrl, entry.id);
  });
  items.forEach((boardItem) => {
    const matchedLibId =
      boardItem.source_library_id ||
      (boardItem.image_url ? urlToLibraryId.get(boardItem.image_url) : undefined);
    if (!matchedLibId) return;
    const list = libraryMatchesById.get(matchedLibId);
    if (list) {
      list.push(boardItem);
    } else {
      libraryMatchesById.set(matchedLibId, [boardItem]);
    }
  });
  const presentLibraryIds = new Set<string>(libraryMatchesById.keys());

  const openModal = (type: BoardItemType) => {
    setModalMode(type);
    setImageUrl('');
    setFormError('');
    if (type === 'affirmation' || type === 'intention') {
      const suggestion = QUICK_PHRASE_SUGGESTIONS[phraseSuggestionIdx % QUICK_PHRASE_SUGGESTIONS.length];
      setCategory(suggestion.category);
      setTitle(suggestion.title);
      setContent(suggestion.content);
      setCardBg('#FAF6F2');
      setPhraseSuggestionIdx((idx) => (idx + 1) % QUICK_PHRASE_SUGGESTIONS.length);
    } else {
      setTitle('');
      setContent('');
      setCardBg('#FFFFFF');
    }
    setIsModalOpen(true);
  };

  const handleRequestNewBoard = () => {
    if (
      ENABLE_PREMIUM_PAYWALL &&
      !isPremium &&
      db.vision_boards.length >= FREE_PLAN_LIMITS.maxBoards
    ) {
      onRequirePaywall('boards_limit');
      return;
    }
    setNewBoardMode('free');
    setNewBoardTitle('');
    setNewBoardSubtitle('');
    setIsNewBoardModalOpen(true);
  };

  const handleConfirmNewBoard = (event: FormEvent) => {
    event.preventDefault();
    onCreateBoard({
      title:
        newBoardTitle.trim() ||
        (newBoardMode === 'free' ? 'Free Vision Board' : `Vision Board ${user.focus_year}`),
      subtitle: newBoardSubtitle.trim() || undefined,
      year: user.focus_year,
      mode: newBoardMode,
    });
    setIsNewBoardModalOpen(false);
    flashStatus(
      newBoardMode === 'free'
        ? 'Free Vision Board criado.'
        : 'Novo Vision Board guiado criado.',
    );
  };

  const handleInsertFromLibrary = (
    libItem: CuratedLibraryItem,
    dropPos?: { x: number; y: number },
    isCopy = false,
  ) => {
    recordHistorySnapshot();
    const newItemId = createClientItemId();
    const isCollageBoard =
      board.template === 'scrapbook' || board.template === 'freeform';
    const gentleAngle = isCollageBoard
      ? getScrapbookVariant(libItem.id).tiltDeg
      : Math.round((Math.random() - 0.5) * 4);
    onAddItem({
      id: newItemId,
      type: libItem.type,
      frame:
        libItem.frame ??
        (libItem.type === 'sticker'
          ? 'sticker'
          : libItem.type === 'image' && isCollageBoard
            ? 'polaroid'
            : 'clean'),
      category: libItem.category,
      title: libItem.title,
      content: libItem.content,
      image_url: libItem.photoUrl ?? libItem.image_url ?? null,
      fallback_url: libItem.fallbackUrl ?? null,
      ai_prompt: libItem.aiPrompt ?? null,
      source_library_id: libItem.id,
      is_private: Boolean(libItem.isSensitive),
      aspect: libItem.type === 'image' ? 'landscape' : 'square',
      card_bg: isCollageBoard ? SCRAPBOOK_PAPER_BG : libItem.card_bg,
      rotation: gentleAngle,
      x: dropPos?.x,
      y: dropPos?.y,
    });
    markRecentlyAdded([libItem.id]);
    setDuplicatePopoverId(null);
    setLastAddedInfo({ title: libItem.title, boardItemId: newItemId, boardId: board.id });
    const noticeText = isCopy
      ? `Cópia de "${libItem.title}" adicionada.`
      : libItem.isSensitive
        ? `"${libItem.title}" adicionado como privado.`
        : `"${libItem.title}" adicionado ao Vision Board.`;
    flashStatus(noticeText);
    showToast(noticeText, {
      canUndo: true,
      focusItemId: newItemId,
      showBoardAction: true,
    });
  };

  const handleLibraryCardClick = (libItem: CuratedLibraryItem) => {
    const matches = libraryMatchesById.get(libItem.id) ?? [];
    if (matches.length > 0) {
      setDuplicatePopoverId((curr) => (curr === libItem.id ? null : libItem.id));
      return;
    }
    handleInsertFromLibrary(libItem);
  };

  const handleRemoveLibraryMatch = (libItem: CuratedLibraryItem) => {
    const matches = libraryMatchesById.get(libItem.id) ?? [];
    if (matches.length === 0) return;
    const unlockedMatches = matches.filter((m) => !m.locked);
    const target = unlockedMatches[unlockedMatches.length - 1];
    if (!target) {
      flashStatus('Este item está travado no Vision Board. Destrave para remover.');
      setDuplicatePopoverId(null);
      return;
    }
    recordHistorySnapshot();
    onDeleteItem(target.id);
    if (selectedId === target.id) setSelectedId(null);
    setDuplicatePopoverId(null);
    const msg = `"${libItem.title}" removido do Vision Board.`;
    flashStatus(msg);
    showToast(msg, { canUndo: true });
  };

  const handleQuickRemoveItem = (item: BoardItem) => {
    if (item.locked) {
      flashStatus('Este item está travado no Vision Board. Destrave para remover.');
      return;
    }
    recordHistorySnapshot();
    onDeleteItem(item.id);
    if (selectedId === item.id) setSelectedId(null);
    const label = item.title?.trim() || (item.type === 'image' ? 'Imagem' : 'Texto');
    const msg = `"${label}" removido do Vision Board.`;
    flashStatus(msg);
    showToast(msg, { canUndo: true });
  };

  const handleStageDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    if (!event.dataTransfer.types.includes('application/x-mova-lib-id')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    if (!isDragOverStage) setIsDragOverStage(true);
  };

  const handleStageDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOverStage(false);
    const libId = event.dataTransfer.getData('application/x-mova-lib-id');
    if (!libId || !stageRef.current) return;
    const libItem = CURATED_LIBRARY.find((entry) => entry.id === libId);
    if (!libItem) return;

    const rect = stageRef.current.getBoundingClientRect();
    const dropX = ((event.clientX - rect.left) / rect.width) * 100 - 13;
    const dropY = ((event.clientY - rect.top) / rect.height) * 100 - 14;
    handleInsertFromLibrary(libItem, { x: Math.round(dropX), y: Math.round(dropY) });
  };

  const handleSurpriseDraw = (useFilterPool = false) => {
    recordHistorySnapshot();
    const pool = useFilterPool && filteredLibrary.length > 0 ? filteredLibrary : CURATED_LIBRARY;
    const picked = pickSurpriseFromCurated(pool, 3, 6, presentLibraryIds);
    const inputs: CreateBoardItemInput[] = picked.map((item, idx) => ({
      type: item.type,
      frame: item.frame ?? 'polaroid',
      category: item.category,
      title: item.title,
      content: item.content,
      image_url: item.photoUrl ?? item.image_url ?? null,
      fallback_url: item.fallbackUrl ?? null,
      ai_prompt: item.aiPrompt ?? null,
      source_library_id: item.id,
      is_private: Boolean(item.isSensitive),
      aspect: 'landscape',
      card_bg: item.card_bg,
      rotation: Math.round(((idx % 5) - 2) * 2.5 + (Math.random() * 2 - 1)),
    }));
    const shouldReplace = items.length === 0;
    onAddItemsBatch(inputs, 'scrapbook', shouldReplace);
    markRecentlyAdded(picked.map((item) => item.id));
    setDuplicatePopoverId(null);
    setLastAddedInfo({
      title: `${inputs.length} inspirações`,
      boardId: board.id,
    });
    const msg = `${inputs.length} inspirações sorteadas para o Vision Board.`;
    flashStatus(msg);
    showToast(msg, { canUndo: true, showBoardAction: true });
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Escolha um arquivo de imagem válido (JPG, PNG ou WebP).');
      return;
    }

    setUploadBusy(true);
    setFormError('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 900);
      setImageUrl(dataUrl);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^.]+$/, '').slice(0, 40));
      }
    } catch {
      setFormError('Não foi possível carregar esta imagem. Tente outro arquivo.');
    } finally {
      setUploadBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCreateItem = (event: FormEvent) => {
    event.preventDefault();
    if (modalMode === 'image' && !imageUrl.trim()) {
      setFormError('Envie uma foto do seu dispositivo ou escolha uma imagem da galeria.');
      return;
    }

    const fallbackPhrase = QUICK_PHRASE_SUGGESTIONS[0];
    const resolvedTitle =
      title.trim() ||
      (modalMode === 'image'
        ? 'Inspiração visual'
        : content.trim()
          ? content.trim().slice(0, 60)
          : fallbackPhrase.title);
    const resolvedContent =
      modalMode === 'image'
        ? content.trim()
        : content.trim() || (title.trim() ? '' : fallbackPhrase.content);

    recordHistorySnapshot();
    const newItemId = createClientItemId();
    const existingQuotes = items.filter((i) => i.type === 'affirmation' || i.type === 'intention').length;
    const cascadeOffset = (existingQuotes % 4) * 3;
    const cardW = modalMode === 'image' ? 30 : 30;
    const cardH = modalMode === 'image' ? 42 : 30;
    const centerX = Math.round(50 - cardW / 2 + cascadeOffset - 3);
    const centerY = Math.round(50 - cardH / 2 + cascadeOffset - 3);
    const maxZ = items.reduce((acc, item) => Math.max(acc, item.z_index || 1), 1);
    const gentleAngle =
      board.mode === 'free' || board.template === 'scrapbook'
        ? Math.round((Math.random() - 0.5) * 6)
        : 0;

    onAddItem({
      id: newItemId,
      type: modalMode,
      category,
      title: resolvedTitle,
      content: resolvedContent,
      image_url: modalMode === 'image' ? imageUrl.trim() : null,
      aspect: modalMode === 'image' ? 'landscape' : 'square',
      card_bg: cardBg,
      rotation: gentleAngle,
      x: centerX,
      y: centerY,
      w: cardW,
      h: cardH,
      z_index: maxZ + 10,
    });

    setIsModalOpen(false);
    setSelectedId(newItemId);
    window.setTimeout(() => {
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);

    const feedbackLabel =
      modalMode === 'image'
        ? 'Foto adicionada ao centro do Vision Board.'
        : 'Frase adicionada ao centro do Vision Board.';
    flashStatus(feedbackLabel);
    showToast(feedbackLabel, true);
  };

  const handleSaveHeader = (event: FormEvent) => {
    event.preventDefault();
    onUpdateBoard({
      title: draftTitle.trim() || 'Free Vision Board',
      subtitle: draftSubtitle.trim() || 'Colagem livre de sonhos, fotos e inspirações.',
    });
    setEditingHeader(false);
    flashStatus(`Vision Board salvo às ${formatTimeNow()}.`);
  };

  const handleExplicitSave = () => {
    onUpdateBoard({
      title: board.title,
      subtitle: board.subtitle,
      mode: board.mode,
      background_color: board.background_color,
      template: board.template,
    });
    flashStatus(`Vision Board salvo às ${formatTimeNow()}.`);
  };

  const presetLabel = (preset: BoardExportPreset) =>
    preset === 'wallpaper' ? 'Wallpaper celular' : preset === 'stories' ? 'Stories' : 'Vision Board';

  const handleExportStandard = async () => {
    setExporting(true);
    setSelectedId(null);
    const useHd = !ENABLE_PREMIUM_PAYWALL || isPremium;
    const useWatermark = ENABLE_PREMIUM_PAYWALL && !isPremium;
    const ok = await exportVisionBoardToPng(board, items, {
      highDefinition: useHd,
      includeWatermark: useWatermark,
      preset: exportPreset,
      hidePrivate: hidePrivateOnExport,
    });
    setExporting(false);
    flashStatus(
      ok
        ? useHd
          ? `${presetLabel(exportPreset)} exportado em alta resolução.`
          : `${presetLabel(exportPreset)} exportado (com marca d’água do plano Gratuito).`
        : 'Não foi possível exportar o PNG.',
    );
  };

  const handleExportHd = async () => {
    if (ENABLE_PREMIUM_PAYWALL && !isPremium) {
      onRequirePaywall('hd_export');
      return;
    }
    await handleExportStandard();
  };

  const handleSelectTemplate = (template: BoardTemplate) => {
    recordHistorySnapshot();
    onApplyTemplate(template);
    flashStatus(`Template "${TEMPLATES.find((t) => t.key === template)?.label}" aplicado.`);
  };

  /* ---------- Pointer Drag, Resize & Size Cycle ---------- */

  const isStructuredTemplate =
    board.template === 'grid' ||
    board.template === 'editorial' ||
    board.template === 'focus';

  const getResizeBounds = (origW: number, origH: number, origX: number, origY: number) => {
    const stageRect = stageRef.current?.getBoundingClientRect();
    const stageW = stageRect?.width || 800;

    // Safe pixel bounds on desktop (140px - 480px) while keeping mobile cards usable
    const minPxW = 140;
    const maxPxW = 480;
    const minWPct =
      stageW >= 560 ? Math.max(16, Math.min(28, (minPxW / stageW) * 100)) : 16;
    const maxWPct =
      stageW >= 800
        ? Math.max(46, Math.min(80, (maxPxW / stageW) * 100))
        : Math.max(54, Math.min(82, (maxPxW / stageW) * 100));

    const minScale = Math.max(0.6, minWPct / Math.max(1, origW), 14 / Math.max(1, origH));
    const maxScaleByStage = Math.min(
      (100 - origX) / Math.max(1, origW),
      (100 - origY) / Math.max(1, origH),
      maxWPct / Math.max(1, origW),
      84 / Math.max(1, origH),
    );
    const maxScale = Math.max(minScale, Math.min(1.8, maxScaleByStage));
    return { minScale, maxScale, minWPct, maxWPct };
  };

  const handleToggleFeatured = (item: BoardItem) => {
    if (item.locked) {
      flashStatus('Camada travada. Destrave para expandir ou restaurar.');
      return;
    }
    recordHistorySnapshot();
    if (item.is_featured && item.featured_restore) {
      onUpdateItemLayout(
        item.id,
        {
          x: item.featured_restore.x,
          y: item.featured_restore.y,
          w: item.featured_restore.w,
          h: item.featured_restore.h,
          z_index: item.featured_restore.z_index,
          is_featured: false,
          featured_restore: undefined,
        },
        false,
      );
      flashStatus(`"${item.title}" restaurado ao tamanho do estilo.`);
      return;
    }

    const maxZ = items.reduce((acc, curr) => Math.max(acc, curr.z_index || 1), 1);
    const aspect = item.w / Math.max(1, item.h);
    const targetW = Math.min(68, Math.max(item.w * 1.45, 56));
    let targetH = targetW / Math.max(0.45, aspect);
    if (targetH > 74) {
      targetH = 74;
    }
    const targetX = Math.max(4, Math.min(100 - targetW - 4, (100 - targetW) / 2));
    const targetY = Math.max(8, Math.min(100 - targetH - 4, (100 - targetH) / 2));

    onUpdateItemLayout(
      item.id,
      {
        x: Number(targetX.toFixed(2)),
        y: Number(targetY.toFixed(2)),
        w: Number(targetW.toFixed(2)),
        h: Number(targetH.toFixed(2)),
        z_index: maxZ + 2,
        is_featured: true,
        featured_restore: {
          x: item.x,
          y: item.y,
          w: item.w,
          h: item.h,
          z_index: item.z_index || 1,
        },
      },
      false,
    );
    flashStatus(`"${item.title}" em destaque. Toque novamente para restaurar.`);
  };

  const handleCycleCardSize = (item: BoardItem) => {
    if (item.locked) {
      flashStatus('Camada travada. Destrave para redimensionar.');
      return;
    }
    const currW = item.w;
    // Cycle: Médio (30) -> Grande (40) -> Extra Grande (50) -> Pequeno (20) -> Médio (30)
    let nextStep: (typeof SIZE_CYCLE_STEPS)[number];
    if (currW < 25) {
      nextStep = SIZE_CYCLE_STEPS[0]; // Pequeno -> Médio
    } else if (currW < 35) {
      nextStep = SIZE_CYCLE_STEPS[1]; // Médio -> Grande
    } else if (currW < 45) {
      nextStep = SIZE_CYCLE_STEPS[2]; // Grande -> Extra Grande
    } else {
      nextStep = SIZE_CYCLE_STEPS[3]; // Extra Grande -> Pequeno
    }

    const aspect = item.w / Math.max(1, item.h);
    let nextW: number = nextStep.w;
    let nextH = nextW / Math.max(0.45, aspect);
    if (nextH > 82) {
      nextH = 82;
      nextW = Math.max(16, Math.min(82, nextH * aspect));
    }
    if (nextH < 14) {
      nextH = 14;
      nextW = Math.max(16, Math.min(82, nextH * aspect));
    }
    const nextX = Math.max(0, Math.min(100 - nextW, item.x));
    const nextY = Math.max(0, Math.min(100 - nextH, item.y));

    recordHistorySnapshot();
    onUpdateItemLayout(
      item.id,
      {
        x: Number(nextX.toFixed(2)),
        y: Number(nextY.toFixed(2)),
        w: Number(nextW.toFixed(2)),
        h: Number(nextH.toFixed(2)),
      },
      false,
    );
    flashStatus(`Tamanho: ${nextStep.label}.`);
  };

  const startPointerInteraction = (
    event: ReactPointerEvent,
    item: BoardItem,
    mode: 'move' | 'resize',
  ) => {
    event.stopPropagation();
    if (mode === 'resize') {
      event.preventDefault();
    }
    setSelectedId(item.id);
    if (item.locked) {
      flashStatus('Camada travada. Destrave para mover ou redimensionar.');
      return;
    }

    // Capture on stageRef so pointermove/pointerup fire reliably even outside the button
    try {
      stageRef.current?.setPointerCapture(event.pointerId);
    } catch {
      // fallback se o ambiente não suportar capture no elemento
    }

    onBringToFront(item.id);
    setDrag({
      mode,
      itemId: item.id,
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      origX: item.x,
      origY: item.y,
      origW: item.w,
      origH: item.h,
      curX: item.x,
      curY: item.y,
      curW: item.w,
      curH: item.h,
    });
  };

  const handlePointerMove = (event: ReactPointerEvent) => {
    if (!drag || !stageRef.current || event.pointerId !== drag.pointerId) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dxPct = ((event.clientX - drag.startClientX) / rect.width) * 100;
    const dyPct = ((event.clientY - drag.startClientY) / rect.height) * 100;

    if (drag.mode === 'move') {
      const nextX = Math.max(0, Math.min(100 - drag.origW, drag.origX + dxPct));
      const nextY = Math.max(0, Math.min(100 - drag.origH, drag.origY + dyPct));
      setDrag((prev) => (prev ? { ...prev, curX: nextX, curY: nextY } : null));
    } else if (!isStructuredTemplate) {
      // Proportional diagonal resize tracking dominant axis smoothly
      const relX = dxPct / Math.max(1, drag.origW);
      const relY = dyPct / Math.max(1, drag.origH);
      const relDelta = Math.abs(relX) >= Math.abs(relY) ? relX : relY;
      const rawScale = 1 + relDelta;
      const { minScale, maxScale } = getResizeBounds(
        drag.origW,
        drag.origH,
        drag.origX,
        drag.origY,
      );
      const nextScale = Math.max(minScale, Math.min(maxScale, rawScale));
      const nextW = drag.origW * nextScale;
      const nextH = drag.origH * nextScale;
      setDrag((prev) => (prev ? { ...prev, curW: nextW, curH: nextH } : null));
    }
  };

  const handlePointerUp = (event: ReactPointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    try {
      stageRef.current?.releasePointerCapture(event.pointerId);
    } catch {
      // ignora se já liberado
    }

    const totalDistPx = Math.hypot(
      event.clientX - drag.startClientX,
      event.clientY - drag.startClientY,
    );
    const targetItem = items.find((i) => i.id === drag.itemId);
    const mode = drag.mode;
    const finalX = drag.curX;
    const finalY = drag.curY;
    const finalW = drag.curW;
    const finalH = drag.curH;
    const origX = drag.origX;
    const origY = drag.origY;
    const origW = drag.origW;
    const origH = drag.origH;
    setDrag(null);

    if (!targetItem) return;

    if (mode === 'resize') {
      if (isStructuredTemplate) {
        // In structured modes (Foco, Grade, Editorial), toggle spotlight highlight cleanly
        handleToggleFeatured(targetItem);
        return;
      }

      if (totalDistPx <= 4) {
        // Quick click / single tap cycles: Médio -> Grande -> Extra Grande -> Pequeno -> Médio
        handleCycleCardSize(targetItem);
        return;
      }

      const resized =
        Math.abs(finalW - origW) > 0.25 || Math.abs(finalH - origH) > 0.25;
      if (resized) {
        recordHistorySnapshot();
        onUpdateItemLayout(
          targetItem.id,
          {
            x: Number(finalX.toFixed(2)),
            y: Number(finalY.toFixed(2)),
            w: Number(finalW.toFixed(2)),
            h: Number(finalH.toFixed(2)),
          },
          false,
        );
        flashStatus('Tamanho ajustado.');
      }
      return;
    }

    const moved =
      Math.abs(finalX - origX) > 0.3 || Math.abs(finalY - origY) > 0.3;

    if (moved) {
      recordHistorySnapshot();
      onUpdateItemLayout(
        targetItem.id,
        {
          x: Number(finalX.toFixed(2)),
          y: Number(finalY.toFixed(2)),
          w: Number(finalW.toFixed(2)),
          h: Number(finalH.toFixed(2)),
          is_featured: false,
          featured_restore: undefined,
        },
        isStructuredTemplate,
      );
    }
  };

  const handleStepResize = (item: BoardItem, delta: number) => {
    if (item.locked) return;
    if (isStructuredTemplate) {
      handleToggleFeatured(item);
      return;
    }
    recordHistorySnapshot();
    const aspect = item.w / Math.max(1, item.h);
    const { minWPct, maxWPct } = getResizeBounds(item.w, item.h, item.x, item.y);
    let nextW = Math.max(minWPct, Math.min(maxWPct, 100 - item.x, item.w + delta));
    let nextH = nextW / Math.max(0.45, aspect);
    if (nextH < 14) {
      nextH = 14;
      nextW = Math.max(16, Math.min(100 - item.x, nextH * aspect));
    }
    if (nextH > 84) {
      nextH = 84;
      nextW = Math.max(16, Math.min(100 - item.x, nextH * aspect));
    }
    const nextX = Math.max(0, Math.min(100 - nextW, item.x));
    const nextY = Math.max(0, Math.min(100 - nextH, item.y));
    onUpdateItemLayout(
      item.id,
      {
        x: Number(nextX.toFixed(2)),
        y: Number(nextY.toFixed(2)),
        w: Number(nextW.toFixed(2)),
        h: Number(nextH.toFixed(2)),
      },
      false,
    );
  };

  const handleRotate = (item: BoardItem, nextRotation: number) => {
    if (item.locked) return;
    onUpdateItemLayout(item.id, { rotation: Math.max(-20, Math.min(20, nextRotation)) });
  };

  const sortedItems = [...items].sort((a, b) => (a.z_index || 1) - (b.z_index || 1));

  const showLibrarySummaryBar = showLibrary && isLibraryInView && !selectedItem;

  return (
    <div className={`p-6 lg:p-10 animate-mova-in space-y-6 ${showLibrary ? 'pb-28 lg:pb-24' : ''}`}>
      {/* Multi-Board Switcher Bar */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {db.vision_boards.map((b) => {
          const active = b.id === board.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => onSelectBoard(b.id)}
              className={`min-h-[38px] px-4 rounded-[10px] text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#383331] text-[#FFFFFF] font-medium'
                  : 'bg-[#FFFFFF] text-[#80636A] border border-[#E5D8D3] hover:text-[#383331]'
              }`}
            >
              {b.title}
            </button>
          );
        })}

        <button
          type="button"
          onClick={handleRequestNewBoard}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[10px] bg-[#F2E8E4] hover:bg-[#E8D5D0] text-[#383331] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#B98283]" aria-hidden="true" />
          <span>Novo Vision Board</span>
          {ENABLE_PREMIUM_PAYWALL &&
            !isPremium &&
            db.vision_boards.length >= FREE_PLAN_LIMITS.maxBoards && (
              <Lock className="w-3 h-3 text-[#80636A]" aria-hidden="true" />
            )}
        </button>
      </div>

      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#80636A]">
            {board.mode === 'free' ? 'MODO LIVRE · SEM PRAZO' : `VISION BOARD GUIADO · ${board.year}`}
            {ENABLE_PREMIUM_PAYWALL
              ? ` · ${isPremium ? 'PLANO PREMIUM' : 'PLANO GRATUITO'}`
              : ''}
          </p>

          {editingHeader ? (
            <form onSubmit={handleSaveHeader} className="space-y-2.5 pt-1">
              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                aria-label="Título do Vision Board"
                className="w-full bg-[#FFFFFF] border border-[#E5D8D3] rounded-[12px] px-3.5 py-2 font-serif text-2xl text-[#383331]"
              />
              <input
                type="text"
                value={draftSubtitle}
                onChange={(e) => setDraftSubtitle(e.target.value)}
                aria-label="Subtítulo do Vision Board"
                className="w-full bg-[#FFFFFF] border border-[#E5D8D3] rounded-[12px] px-3.5 py-2 text-sm text-[#80636A]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[10px] bg-[#B98283] text-[#FFFFFF] text-xs font-medium cursor-pointer"
                >
                  Salvar título
                </button>
                <button
                  type="button"
                  onClick={() => setEditingHeader(false)}
                  className="px-3 py-2 text-xs text-[#80636A] hover:text-[#383331] cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="flex items-baseline gap-3 flex-wrap">
                <h1 className="font-serif text-[34px] sm:text-[40px] font-medium leading-[1.08] text-[#383331]">
                  {board.title}
                </h1>
                <button
                  type="button"
                  onClick={() => setEditingHeader(true)}
                  className="text-xs text-[#80636A] underline underline-offset-4 hover:text-[#B98283] transition-colors cursor-pointer"
                >
                  Editar
                </button>
                {db.vision_boards.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteBoard(board.id)}
                    className="text-xs text-[#80636A] hover:text-[#965F61] underline underline-offset-4 cursor-pointer"
                  >
                    Excluir Vision Board
                  </button>
                )}
              </div>
              <p className="text-sm sm:text-[15px] text-[#80636A]">{board.subtitle}</p>
            </>
          )}
        </div>

        {/* Save & Export Actions */}
        <div className="shrink-0">
          {/* Mobile streamlined bar: primary actions + overflow ⋮ */}
          <div className="flex sm:hidden items-center gap-2">
            <button
              type="button"
              onClick={handleExplicitSave}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-[12px] bg-[#FFFFFF] border border-[#E5D8D3] hover:bg-[#FAF6F2] text-[#383331] text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#80636A]" strokeWidth={1.7} aria-hidden="true" />
              <span>Salvar</span>
            </button>

            <button
              type="button"
              onClick={onOpenShare}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-[12px] bg-[#F2E8E4] hover:bg-[#E8D5D0] text-[#383331] text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-[#B98283]" strokeWidth={1.8} aria-hidden="true" />
              <span>Compartilhar</span>
            </button>

            <div className="relative" ref={mobileMenuRef}>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                aria-label="Mais ações do Vision Board"
                aria-expanded={isMobileMenuOpen}
                aria-haspopup="menu"
                className="w-[42px] h-[42px] rounded-[12px] bg-[#FFFFFF] border border-[#E5D8D3] hover:bg-[#FAF6F2] flex items-center justify-center text-[#383331] cursor-pointer"
              >
                <MoreVertical className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
              </button>

              {isMobileMenuOpen && (
                <div
                  role="menu"
                  className="animate-mova-in absolute right-0 top-[calc(100%+8px)] z-40 w-56 rounded-[14px] bg-[#FFFFFF] border border-[#E5D8D3] shadow-[0_18px_40px_-14px_rgba(56,51,49,0.25)] p-1.5 space-y-0.5"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleExportHd();
                    }}
                    disabled={exporting}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-left text-xs font-medium text-[#383331] hover:bg-[#FAF6F2] disabled:opacity-50 cursor-pointer"
                  >
                    {ENABLE_PREMIUM_PAYWALL && !isPremium ? (
                      <Lock className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
                    ) : (
                      <Download className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
                    )}
                    <span>{exporting ? 'Exportando…' : 'Exportar em HD'}</span>
                  </button>

                  {ENABLE_PREMIUM_PAYWALL && !isPremium && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        handleExportStandard();
                      }}
                      disabled={exporting}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-left text-xs font-medium text-[#383331] hover:bg-[#FAF6F2] disabled:opacity-50 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
                      <span>Exportar PNG</span>
                    </button>
                  )}

                  <div className="my-1 border-t border-[#ECE2DD]" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleSurpriseDraw(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-left text-xs font-medium text-[#383331] hover:bg-[#FAF6F2] cursor-pointer"
                  >
                    <Shuffle className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
                    <span>Surpreender</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openModal('affirmation');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-left text-xs font-medium text-[#383331] hover:bg-[#FAF6F2] cursor-pointer"
                  >
                    <Quote className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
                    <span>Adicionar frase</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setShowLibrary((prev) => !prev);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-left text-xs font-medium text-[#383331] hover:bg-[#FAF6F2] cursor-pointer"
                  >
                    <LayoutGrid className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
                    <span>{showLibrary ? 'Ocultar galeria' : 'Mostrar galeria'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Desktop full actions bar */}
          <div className="hidden sm:flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExplicitSave}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-[12px] bg-[#FFFFFF] border border-[#E5D8D3] hover:bg-[#FAF6F2] text-[#383331] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#80636A]" strokeWidth={1.7} aria-hidden="true" />
              <span>Salvar Vision Board</span>
            </button>

            {ENABLE_PREMIUM_PAYWALL && !isPremium && (
              <button
                type="button"
                onClick={handleExportStandard}
                disabled={exporting}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-[12px] bg-[#FFFFFF] border border-[#E5D8D3] hover:bg-[#FAF6F2] disabled:opacity-60 text-[#383331] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#80636A]" strokeWidth={1.7} aria-hidden="true" />
                <span>Exportar PNG</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenShare}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-[12px] bg-[#F2E8E4] hover:bg-[#E8D5D0] text-[#383331] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-[#B98283]" strokeWidth={1.8} aria-hidden="true" />
              <span>Compartilhar</span>
            </button>

            <button
              type="button"
              onClick={handleExportHd}
              disabled={exporting}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] disabled:opacity-60 text-[#FFFFFF] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              {ENABLE_PREMIUM_PAYWALL && !isPremium ? (
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Download className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
              )}
              <span>{exporting ? 'Exportando…' : 'Exportar em HD'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Studio Controls Toolbar */}
      <section aria-label="Controles do Vision Board" className="mova-card p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openModal('image')}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-[12px] bg-[#B98283] sm:bg-[#F2E8E4] hover:bg-[#A56E6F] sm:hover:bg-[#E8D5D0] text-[#FFFFFF] sm:text-[#383331] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <ImagePlus className="w-4 h-4 sm:text-[#B98283]" strokeWidth={1.7} aria-hidden="true" />
              <span>Enviar foto</span>
            </button>
            <button
              type="button"
              onClick={() => handleSurpriseDraw(false)}
              className="hidden sm:inline-flex items-center gap-2 min-h-[42px] px-4 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Shuffle className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
              <span>Surpreender</span>
            </button>
            <button
              type="button"
              onClick={() => openModal('affirmation')}
              className="hidden sm:inline-flex items-center gap-2 min-h-[42px] px-4 rounded-[12px] bg-[#FFFFFF] border border-[#E5D8D3] hover:bg-[#FAF6F2] text-[#383331] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Quote className="w-4 h-4 text-[#B98283]" strokeWidth={1.7} aria-hidden="true" />
              <span>Frase</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLibrary((prev) => !prev)}
              className={`hidden sm:inline-flex items-center gap-2 min-h-[42px] px-4 rounded-[12px] border text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                showLibrary
                  ? 'bg-[#FAF6F2] border-[#B98283] text-[#383331]'
                  : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A] hover:text-[#383331]'
              }`}
            >
              <LayoutGrid className="w-4 h-4 text-[#B98283]" strokeWidth={1.7} aria-hidden="true" />
              <span>{showLibrary ? 'Ocultar galeria' : 'Mostrar galeria'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs text-[#80636A] whitespace-nowrap">Fundo:</span>
            <div className="flex items-center gap-2" role="group" aria-label="Cor de fundo do Vision Board">
              {BOARD_BACKGROUND_SWATCHES.map((swatch) => {
                const active = board.background_color.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    title={swatch.label}
                    aria-label={`Fundo ${swatch.label}`}
                    aria-pressed={active}
                    onClick={() => {
                      onUpdateBoard({ background_color: swatch.hex });
                      flashStatus(`Fundo alterado para ${swatch.label}.`);
                    }}
                    className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-offset-2 ring-[#B98283] border-[#B98283] scale-105'
                        : 'border-[#CFC2BC] hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-[#ECE2DD]">
          <FilterChipsRail ariaLabel="Templates do Vision Board" fadeColor="#FFFFFF">
            <span className="text-xs text-[#80636A] whitespace-nowrap shrink-0 mr-1">Estilo:</span>
            {TEMPLATES.map((tpl) => {
              const active = board.template === tpl.key;
              return (
                <button
                  key={tpl.key}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl.key)}
                  className={`min-h-[36px] px-3.5 rounded-[10px] text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#383331] text-[#FFFFFF] font-medium'
                      : 'bg-[#FAF6F2] text-[#80636A] hover:text-[#383331] border border-[#E5D8D3]'
                  }`}
                >
                  {tpl.label}
                </button>
              );
            })}
          </FilterChipsRail>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyPast.length === 0}
              title="Desfazer (Ctrl+Z)"
              aria-label="Desfazer"
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] disabled:opacity-40 text-xs text-[#383331] transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Desfazer</span>
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={historyFuture.length === 0}
              title="Refazer (Ctrl+Shift+Z)"
              aria-label="Refazer"
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] disabled:opacity-40 text-xs text-[#383331] transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Redo2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Refazer</span>
            </button>
            {items.some((i) => i.is_private) && (
              <button
                type="button"
                onClick={() => setRevealPrivatePreview((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-[10px] border text-xs transition-colors cursor-pointer ${
                  revealPrivatePreview
                    ? 'bg-[#F2E8E4] border-[#B98283] text-[#383331] font-medium'
                    : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A] hover:text-[#383331]'
                }`}
              >
                {revealPrivatePreview ? (
                  <Eye className="w-3.5 h-3.5 text-[#B98283]" aria-hidden="true" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{revealPrivatePreview ? 'Ocultar privados' : 'Revelar privados'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Export Format Presets & Privacy Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#ECE2DD]">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5" role="group" aria-label="Formato de exportação PNG">
            <span className="text-xs text-[#80636A] whitespace-nowrap mr-1">Exportar PNG:</span>
            {(
              [
                { key: 'board', label: 'Vision Board (16:10)' },
                { key: 'wallpaper', label: 'Wallpaper celular' },
                { key: 'stories', label: 'Stories' },
              ] as { key: BoardExportPreset; label: string }[]
            ).map((opt) => {
              const active = exportPreset === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setExportPreset(opt.key)}
                  className={`min-h-[34px] px-3 rounded-[10px] text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#F2E8E4] border border-[#B98283] text-[#383331] font-medium'
                      : 'bg-[#FAF6F2] text-[#80636A] border border-[#E5D8D3] hover:text-[#383331]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[#80636A] cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={hidePrivateOnExport}
                onChange={(e) => setHidePrivateOnExport(e.target.checked)}
                className="accent-[#B98283] w-3.5 h-3.5 rounded cursor-pointer"
              />
              <span>Desfocar itens privados ao exportar</span>
            </label>
            <span className="text-xs text-[#80636A] min-h-[1rem] whitespace-nowrap">
              {statusMessage || 'Arraste, gire e empilhe os cartões.'}
            </span>
          </div>
        </div>
      </section>

      {/* Interactive Scrapbook Canvas */}
      <section aria-label="Área do Vision Board">
        <div
          ref={stageRef}
          data-board-canvas="true"
          onPointerDown={() => setSelectedId(null)}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDragOver={handleStageDragOver}
          onDragLeave={() => setIsDragOverStage(false)}
          onDrop={handleStageDrop}
          style={{ backgroundColor: board.background_color || '#F5EFE9' }}
          className={`relative w-full aspect-[16/10] min-h-[380px] sm:min-h-[500px] rounded-[16px] border shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_4px_24px_-10px_rgba(56,51,49,0.08)] overflow-hidden transition-all duration-200 select-none touch-none ${
            isDragOverStage
              ? 'border-[#B98283] border-dashed ring-2 ring-[#B98283]/40'
              : 'border-[#E5D8D3]'
          }`}
        >
          <div className="pointer-events-none absolute top-3 left-4 right-4 flex items-center justify-between text-[10px] tracking-[0.16em] text-[#80636A]/65 font-medium">
            <span>
              MOVA · {board.mode === 'free' ? 'FREE VISION BOARD' : board.year}
            </span>
            <span className="tabular-nums">
              {items.length} {items.length === 1 ? 'ELEMENTO' : 'ELEMENTOS'}
            </span>
          </div>

          {sortedItems.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center gap-4">
              <div className="space-y-2 max-w-md">
                <h2 className="font-serif text-[28px] sm:text-[34px] font-medium text-[#383331] leading-tight">
                  Crie sua colagem livre de inspirações
                </h2>
                <p className="text-sm text-[#80636A] leading-relaxed">
                  Arraste itens da galeria para cá, sorteie 3 a 6 inspirações ou suba suas próprias fotos.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSurpriseDraw(false);
                  }}
                  className="inline-flex items-center gap-2 min-h-[46px] px-5 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" aria-hidden="true" />
                  <span>Sortear inspiração</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openModal('image');
                  }}
                  className="inline-flex items-center gap-2 min-h-[46px] px-4 rounded-[12px] bg-[#FFFFFF] border border-[#E5D8D3] text-[#383331] text-sm font-medium hover:bg-[#FAF6F2] transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
                  <span>Enviar foto</span>
                </button>
              </div>
            </div>
          ) : (
            sortedItems.map((item) => {
              const isDraggingThis = drag?.itemId === item.id;
              const isSelected = selectedId === item.id;
              const posX = isDraggingThis ? drag.curX : item.x;
              const posY = isDraggingThis ? drag.curY : item.y;
              const widthPct = isDraggingThis ? drag.curW : item.w;
              const heightPct = isDraggingThis ? drag.curH : item.h;
              const rotationDeg = item.rotation || 0;
              const isCollageStyle =
                board.template === 'scrapbook' || board.template === 'freeform';
              const isPolaroid =
                item.type === 'image' && (item.frame === 'polaroid' || isCollageStyle);
              const isScrapbookCut = isCollageStyle && item.type === 'image';
              const cutVariant = getScrapbookVariant(item.id || item.title);
              const isSticker = item.type === 'sticker' || item.frame === 'sticker';
              const isLocked = Boolean(item.locked);
              const isPrivateHidden = Boolean(item.is_private && !revealPrivatePreview);

              return (
                <div
                  key={item.id}
                  onPointerDown={(e) => startPointerInteraction(e, item, 'move')}
                  style={{
                    left: `${posX}%`,
                    top: `${posY}%`,
                    width: `${widthPct}%`,
                    height: `${heightPct}%`,
                    transform: `rotate(${rotationDeg}deg)`,
                    zIndex: isSelected || item.is_featured ? 60 : item.z_index || 1,
                    backgroundColor: isScrapbookCut
                      ? 'transparent'
                      : isPolaroid
                        ? SCRAPBOOK_PAPER_BG
                        : item.card_bg || '#FFFFFF',
                    filter: isScrapbookCut
                      ? isSelected
                        ? SCRAPBOOK_DROP_SHADOW_SELECTED
                        : SCRAPBOOK_DROP_SHADOW
                      : undefined,
                  }}
                  className={`group absolute flex flex-col ${
                    isDraggingThis ? 'transition-none' : 'transition-all duration-200'
                  } ${
                    isLocked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                  } ${
                    isScrapbookCut
                      ? ''
                      : isPolaroid
                        ? 'rounded-[6px] p-2 sm:p-2.5 pb-0'
                        : isSticker
                          ? 'rounded-[16px] border-2 border-[#B98283]/45'
                          : 'rounded-[14px]'
                  } ${
                    isScrapbookCut
                      ? ''
                      : isSelected || item.is_featured
                        ? 'ring-2 ring-[#B98283] shadow-[0_18px_36px_-12px_rgba(56,51,49,0.28)]'
                        : 'shadow-[0_8px_22px_-8px_rgba(56,51,49,0.18)] border border-[#E5D8D3]/90 hover:ring-1 hover:ring-[#B98283]/60'
                  }`}
                >
                  {(isPolaroid || isSticker) && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-30 w-12 h-3.5 rounded-[2px] bg-[#E8D5D0]/85 shadow-xs"
                    />
                  )}

                  {/* Lock / Private subtle corner indicators (top-left to keep top-right X clear) */}
                  {(isLocked || item.is_private) && (
                    <div className="pointer-events-none absolute top-2 left-2 z-30 flex items-center gap-1">
                      {item.is_private && (
                        <span
                          title="Conteúdo privado"
                          className="w-6 h-6 rounded-full bg-[#383331]/70 text-[#FFFFFF] flex items-center justify-center shadow-xs"
                        >
                          <EyeOff className="w-3 h-3" aria-hidden="true" />
                        </span>
                      )}
                      {isLocked && (
                        <span
                          title="Camada travada"
                          className="w-6 h-6 rounded-full bg-[#FFFFFF]/90 border border-[#E5D8D3] text-[#80636A] flex items-center justify-center shadow-xs"
                        >
                          <Lock className="w-3 h-3" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  )}

                  {/* Quick-remove X button (always accessible on images and texts, outside clip-path) */}
                  {!isLocked && (
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                      }}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickRemoveItem(item);
                      }}
                      aria-label={`Remover ${item.title || (item.type === 'image' ? 'imagem' : 'texto')} do Vision Board`}
                      title="Remover do Vision Board"
                      className={`absolute -top-2.5 -right-2.5 z-40 w-7 h-7 sm:w-6 sm:h-6 rounded-full bg-[#FFFFFF]/95 hover:bg-[#965F61] text-[#80636A] hover:text-[#FFFFFF] border border-[#E5D8D3] hover:border-[#965F61] shadow-sm flex items-center justify-center transition-all cursor-pointer touch-manipulation active:scale-90 ${
                        isSelected
                          ? 'opacity-100 scale-100'
                          : 'opacity-90 sm:opacity-75 group-hover:opacity-100 focus-visible:opacity-100'
                      }`}
                    >
                      <X className="w-3.5 h-3.5 pointer-events-none" strokeWidth={2.2} aria-hidden="true" />
                    </button>
                  )}

                  {item.type === 'image' && item.image_url ? (
                    <div
                      style={
                        isScrapbookCut
                          ? {
                              backgroundColor: SCRAPBOOK_PAPER_BG,
                              clipPath: toCssClipPath(cutVariant.outerPoints),
                            }
                          : undefined
                      }
                      className={`w-full h-full flex flex-col ${
                        isScrapbookCut ? 'p-2 sm:p-2.5 pb-1' : ''
                      }`}
                    >
                      <div
                        style={
                          isScrapbookCut
                            ? { clipPath: toCssClipPath(cutVariant.innerPoints) }
                            : undefined
                        }
                        className={`relative flex-1 min-h-0 w-full overflow-hidden bg-[#E8D5D0] ${
                          isPolaroid && !isScrapbookCut ? 'rounded-[2px]' : ''
                        }`}
                      >
                        <SafeImage
                          src={item.image_url}
                          fallbackUrl={item.fallback_url}
                          alt={isPrivateHidden ? 'Conteúdo privado' : item.title}
                          fallbackTitle={isPrivateHidden ? 'Privado' : item.title}
                          className={`w-full h-full object-cover pointer-events-none transition-all duration-300 ${
                            isPrivateHidden ? 'blur-lg scale-110 opacity-50' : ''
                          }`}
                        />
                        {isPrivateHidden && (
                          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#F5EFE9]/55 text-[#383331] px-2 text-center">
                            <EyeOff className="w-4 h-4 text-[#80636A] mb-1" aria-hidden="true" />
                            <span className="font-serif italic text-xs sm:text-sm leading-tight">
                              Conteúdo privado
                            </span>
                          </div>
                        )}
                      </div>
                      {item.title && (
                        <div
                          className={`shrink-0 ${
                            isPolaroid
                              ? 'px-1 py-2 text-center'
                              : 'px-2.5 py-1.5 border-t border-[#ECE2DD]/70'
                          }`}
                        >
                          <p
                            className={`font-serif text-[13px] sm:text-[16px] text-[#383331] truncate leading-tight ${
                              isPolaroid ? 'italic' : ''
                            }`}
                          >
                            {isPrivateHidden ? item.category : item.title}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : isSticker ? (
                    <div
                      className={`p-3 sm:p-4 flex-1 flex flex-col items-center justify-center text-center overflow-hidden gap-1 ${
                        isPrivateHidden ? 'blur-xs opacity-60' : ''
                      }`}
                    >
                      <p className="text-[8px] sm:text-[9px] font-semibold tracking-[0.16em] uppercase text-[#965F61] truncate max-w-full">
                        {item.category}
                      </p>
                      <h3 className="font-serif italic font-semibold text-[16px] sm:text-[21px] text-[#383331] leading-[1.08] line-clamp-2">
                        {isPrivateHidden ? 'Conteúdo privado' : item.title}
                      </h3>
                      {!isPrivateHidden && item.content && (
                        <p className="text-[10px] sm:text-[11px] text-[#80636A] leading-tight line-clamp-2">
                          {item.content}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div
                      className={`p-3 sm:p-4 flex-1 flex flex-col justify-between overflow-hidden rounded-[14px] ${
                        isPrivateHidden ? 'blur-xs opacity-60' : ''
                      }`}
                    >
                      <div className="space-y-1 overflow-hidden">
                        <p className="text-[9px] sm:text-[10px] font-semibold tracking-[0.14em] uppercase text-[#B98283] truncate">
                          {item.category}
                        </p>
                        <h3 className="font-serif text-[15px] sm:text-[20px] font-medium text-[#383331] leading-[1.12] line-clamp-2">
                          {isPrivateHidden ? 'Conteúdo privado' : item.title}
                        </h3>
                        {!isPrivateHidden && item.content && (
                          <p
                            className={`text-[10px] sm:text-[12px] text-[#80636A] leading-snug line-clamp-4 ${
                              item.type === 'affirmation' ? 'italic' : ''
                            }`}
                          >
                            {item.content}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Resize / Expand handle placed OUTSIDE clip-path wrapper with high z-index */}
                  {isSelected && !isLocked && (
                    <button
                      type="button"
                      aria-label={
                        isStructuredTemplate
                          ? item.is_featured
                            ? `Restaurar tamanho de ${item.title}`
                            : `Expandir destaque de ${item.title}`
                          : `Redimensionar ${item.title} (arraste ou toque para alternar tamanho)`
                      }
                      title={
                        isStructuredTemplate
                          ? item.is_featured
                            ? 'Toque para restaurar ao estilo'
                            : 'Toque para destacar/expandir'
                          : 'Arraste para redimensionar ou toque para alternar tamanho'
                      }
                      onPointerDown={(e) => startPointerInteraction(e, item, 'resize')}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      className="absolute bottom-0.5 right-0.5 z-40 w-8 h-8 rounded-[9px] bg-[#FFFFFF] border-2 border-[#B98283]/85 text-[#B98283] hover:bg-[#FAF6F2] hover:text-[#965F61] active:scale-95 flex items-center justify-center cursor-nwse-resize shadow-md touch-none pointer-events-auto transition-transform"
                    >
                      <MoveDiagonal2 className="w-4 h-4 pointer-events-none" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Selected Card Inspector: Rotate, Stack, Resize, Color, Delete */}
      {selectedItem && (
        <section
          aria-label="Ajustes do elemento selecionado"
          className="mova-card p-4 sm:p-5 flex flex-col gap-4 animate-mova-in"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] text-[#80636A]">
                Selecionado · {selectedItem.category} · Inclinação{' '}
                <span className="tabular-nums">{Math.round(selectedItem.rotation || 0)}°</span>
              </p>
              <p className="font-serif text-xl text-[#383331] truncate">{selectedItem.title}</p>
              {(() => {
                const linkedGoal = db.goals.find((g) => g.board_item_id === selectedItem.id);
                if (!linkedGoal) return null;
                return (
                  <p className="text-[11px] text-[#965F61] mt-0.5 truncate">
                    Vinculado à meta: {linkedGoal.title}
                  </p>
                );
              })()}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {db.goals.some((g) => g.board_item_id === selectedItem.id) ? (
                <button
                  type="button"
                  onClick={onOpenGoals}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[10px] bg-[#F2E8E4] hover:bg-[#E8D5D0] text-[#383331] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Target className="w-3.5 h-3.5 text-[#B98283]" aria-hidden="true" />
                  <span>Ver meta vinculada</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const created = onConvertItemToGoal(selectedItem);
                    if (created) {
                      setConvertedGoalNotice(true);
                      flashStatus(`Meta criada em ${selectedItem.category}!`);
                      window.setTimeout(() => setConvertedGoalNotice(false), 6000);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[10px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Target className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Transformar em meta</span>
                </button>
              )}

              {convertedGoalNotice && (
                <button
                  type="button"
                  onClick={onOpenGoals}
                  className="text-xs text-[#965F61] underline underline-offset-4 cursor-pointer"
                >
                  Ver em Metas
                </button>
              )}

              <div className="flex items-center gap-1.5 px-2 border-x border-[#ECE2DD]">
                {CARD_TONE_SWATCHES.map((tone) => (
                  <button
                    key={tone.hex}
                    type="button"
                    title={`Cartão ${tone.label}`}
                    aria-label={`Cor do cartão ${tone.label}`}
                    onClick={() => onUpdateItemDetails(selectedItem.id, { card_bg: tone.hex })}
                    className={`w-6 h-6 rounded-full border cursor-pointer ${
                      selectedItem.card_bg === tone.hex
                        ? 'ring-2 ring-offset-1 ring-[#B98283] border-[#B98283]'
                        : 'border-[#D3C6C0]'
                    }`}
                    style={{ backgroundColor: tone.hex }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  onToggleItemLock(selectedItem.id);
                  flashStatus(
                    selectedItem.locked ? 'Camada destravada.' : 'Camada travada.',
                  );
                }}
                title={selectedItem.locked ? 'Destravar camada' : 'Travar camada'}
                aria-label={selectedItem.locked ? 'Destravar camada' : 'Travar camada'}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[10px] border text-xs transition-colors cursor-pointer ${
                  selectedItem.locked
                    ? 'bg-[#383331] border-[#383331] text-[#FFFFFF]'
                    : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A] hover:text-[#383331]'
                }`}
              >
                {selectedItem.locked ? (
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{selectedItem.locked ? 'Travado' : 'Travar'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onToggleItemPrivacy(selectedItem.id);
                  flashStatus(
                    selectedItem.is_private
                      ? 'Item visível normalmente.'
                      : 'Item marcado como privado.',
                  );
                }}
                title={selectedItem.is_private ? 'Desmarcar como privado' : 'Marcar como privado'}
                aria-label={selectedItem.is_private ? 'Desmarcar como privado' : 'Marcar como privado'}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[10px] border text-xs transition-colors cursor-pointer ${
                  selectedItem.is_private
                    ? 'bg-[#F2E8E4] border-[#B98283] text-[#383331] font-medium'
                    : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A] hover:text-[#383331]'
                }`}
              >
                {selectedItem.is_private ? (
                  <EyeOff className="w-3.5 h-3.5 text-[#B98283]" aria-hidden="true" />
                ) : (
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>Privado</span>
              </button>

              {selectedItem.ai_prompt && (
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.clipboard && selectedItem.ai_prompt) {
                      navigator.clipboard.writeText(selectedItem.ai_prompt).catch(() => {});
                    }
                    flashStatus('Prompt fotográfico copiado.');
                  }}
                  title="Copiar prompt fotográfico em inglês"
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] text-xs text-[#80636A] hover:text-[#383331] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">Prompt foto</span>
                </button>
              )}

              <button
                type="button"
                disabled={Boolean(selectedItem.locked)}
                onClick={() => handleStepResize(selectedItem, -4)}
                aria-label="Diminuir elemento"
                className="min-w-[38px] min-h-[38px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] flex items-center justify-center text-[#383331] hover:bg-[#FAF6F2] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={Boolean(selectedItem.locked)}
                onClick={() => handleStepResize(selectedItem, 4)}
                aria-label="Aumentar elemento"
                className="min-w-[38px] min-h-[38px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] flex items-center justify-center text-[#383331] hover:bg-[#FAF6F2] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onBringToFront(selectedItem.id)}
                title="Trazer para frente"
                aria-label="Trazer para frente"
                className="min-w-[38px] min-h-[38px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] flex items-center justify-center text-[#80636A] hover:text-[#383331] cursor-pointer"
              >
                <ArrowUpToLine className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSendToBack(selectedItem.id)}
                title="Enviar para trás"
                aria-label="Enviar para trás"
                className="min-w-[38px] min-h-[38px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] flex items-center justify-center text-[#80636A] hover:text-[#383331] cursor-pointer"
              >
                <ArrowDownToLine className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={Boolean(selectedItem.locked)}
                onClick={() => {
                  if (selectedItem.locked) return;
                  recordHistorySnapshot();
                  onDeleteItem(selectedItem.id);
                  setSelectedId(null);
                  flashStatus(`"${selectedItem.title}" removido do Vision Board.`);
                }}
                aria-label={`Remover ${selectedItem.title}`}
                title="Excluir item selecionado (Delete)"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] text-xs text-[#965F61] hover:bg-[#F5EAE7] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Excluir</span>
              </button>
            </div>
          </div>

          {/* Rotation Controls */}
          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#ECE2DD]">
            <span className="text-xs text-[#80636A] whitespace-nowrap">Girar cartão:</span>
            <button
              type="button"
              onClick={() => handleRotate(selectedItem, (selectedItem.rotation || 0) - 3)}
              aria-label="Girar para a esquerda"
              className="min-w-[36px] min-h-[36px] rounded-[10px] border border-[#E5D8D3] bg-[#FAF6F2] flex items-center justify-center text-[#383331] hover:bg-[#F2E8E4] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <input
              type="range"
              min={-20}
              max={20}
              step={1}
              value={Math.round(selectedItem.rotation || 0)}
              onChange={(e) => handleRotate(selectedItem, Number(e.target.value))}
              aria-label="Ângulo de inclinação"
              className="flex-1 min-w-[140px] max-w-xs accent-[#B98283] cursor-pointer"
            />
            <button
              type="button"
              onClick={() => handleRotate(selectedItem, (selectedItem.rotation || 0) + 3)}
              aria-label="Girar para a direita"
              className="min-w-[36px] min-h-[36px] rounded-[10px] border border-[#E5D8D3] bg-[#FAF6F2] flex items-center justify-center text-[#383331] hover:bg-[#F2E8E4] cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleRotate(selectedItem, 0)}
              className="min-h-[36px] px-3 rounded-[10px] text-xs text-[#80636A] hover:text-[#383331] border border-[#E5D8D3] bg-[#FFFFFF] cursor-pointer"
            >
              Alinhar 0°
            </button>
          </div>
        </section>
      )}

      {/* Curated Inspiration Library */}
      {showLibrary && (
        <section
          ref={librarySectionRef}
          aria-labelledby="inspiration-library-heading"
          className="mova-card p-6 sm:p-7 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]">
                BIBLIOTECA CURADA
              </p>
              <h2
                id="inspiration-library-heading"
                className="font-serif text-[26px] sm:text-[30px] font-medium text-[#383331] leading-tight"
              >
                Inspirações com 1 clique
              </h2>
              <p className="text-sm text-[#80636A]">
                <span className="sm:hidden">
                  Toque para adicionar ao Vision Board. Depois, transforme em meta quando quiser.
                </span>
                <span className="hidden sm:inline">
                  Busque por tema, clique ou arraste para colar no Vision Board. Depois, transforme em meta quando quiser.
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleSurpriseDraw(true)}
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded-[12px] bg-[#F2E8E4] hover:bg-[#E8D5D0] text-[#383331] text-xs font-medium transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#B98283]" aria-hidden="true" />
              <span>Sortear inspiração (3–6)</span>
            </button>
          </div>

          {/* Search Input & Result Count */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#80636A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <input
                type="search"
                value={librarySearch}
                onChange={(e) => setLibrarySearch(e.target.value)}
                placeholder="Buscar: terapia, rotina fitness, amigas, carro, Paris, check-up..."
                aria-label="Buscar inspirações na Biblioteca Curada"
                className="w-full min-h-[42px] rounded-[12px] border border-[#E5D8D3] bg-[#FAF6F2] focus:bg-[#FFFFFF] pl-10 pr-10 text-sm text-[#383331] placeholder:text-[#80636A]/70 transition-colors"
              />
              {librarySearch && (
                <button
                  type="button"
                  onClick={() => setLibrarySearch('')}
                  aria-label="Limpar busca"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#80636A] hover:text-[#383331] hover:bg-[#ECE2DD] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <span className="text-xs text-[#80636A] tabular-nums whitespace-nowrap">
              {filteredLibrary.length}{' '}
              {filteredLibrary.length === 1 ? 'inspiração encontrada' : 'inspirações encontradas'}
            </span>
          </div>

          {/* Category Filter Tabs + Favoritos toggle */}
          <FilterChipsRail ariaLabel="Filtrar biblioteca por categoria" fadeColor="#FFFFFF">
            <button
              type="button"
              onClick={() => setOnlyFavorites((prev) => !prev)}
              aria-pressed={onlyFavorites}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[10px] text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyFavorites
                  ? 'bg-[#B98283] text-[#FFFFFF] font-medium'
                  : 'bg-[#FFFFFF] text-[#80636A] hover:text-[#383331] border border-[#E5D8D3]'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-current' : 'text-[#B98283]'}`}
                aria-hidden="true"
              />
              <span>Favoritos ({favoriteIds.length})</span>
            </button>

            {CURATED_FILTER_OPTIONS.map((opt) => {
              const active = libraryFilter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setLibraryFilter(opt.key)}
                  className={`min-h-[38px] px-3.5 rounded-[10px] text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#383331] text-[#FFFFFF] font-medium'
                      : 'bg-[#FAF6F2] text-[#80636A] hover:text-[#383331] border border-[#E5D8D3]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </FilterChipsRail>

          {/* Library Grid: 1-click OR Drag onto canvas */}
          {filteredLibrary.length === 0 ? (
            <div className="p-8 rounded-[14px] bg-[#FAF6F2] border border-[#ECE2DD] text-center space-y-3">
              <p className="font-serif text-[22px] text-[#383331]">
                {onlyFavorites
                  ? 'Nenhum item favoritado neste filtro ainda'
                  : `Nenhuma inspiração encontrada para “${librarySearch}”`}
              </p>
              <p className="text-xs text-[#80636A]">
                {onlyFavorites
                  ? 'Toque no coração de qualquer foto da biblioteca para guardar aqui.'
                  : 'Tente buscar outra palavra-chave ou limpar os filtros para ver toda a coleção.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setLibrarySearch('');
                  setLibraryFilter('Todas');
                  setOnlyFavorites(false);
                }}
                className="min-h-[38px] px-4 rounded-[10px] bg-[#E8D5D0] hover:bg-[#DFC5C1] text-[#383331] text-xs font-medium cursor-pointer"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-7 pt-2">
              {filteredLibrary.map((libItem) => {
                const isFav = favoriteIds.includes(libItem.id);
                const cutVariant = getScrapbookVariant(libItem.id);
                const matchingItems = libraryMatchesById.get(libItem.id) ?? [];
                const boardCount = matchingItems.length;
                const isOnBoard = boardCount > 0;
                const isJustAdded = Boolean(recentlyAddedIds[libItem.id]);
                const isPopoverOpen = duplicatePopoverId === libItem.id;
                const latestMatch = matchingItems[matchingItems.length - 1];

                return (
                  <div
                    key={libItem.id}
                    draggable={!isTouchPointer}
                    onDragStart={(e) => {
                      if (isTouchPointer) {
                        e.preventDefault();
                        return;
                      }
                      e.dataTransfer.setData('application/x-mova-lib-id', libItem.id);
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    className={`group relative text-left flex flex-col rounded-[16px] p-1.5 -m-1.5 border transition-all duration-300 ${
                      isJustAdded
                        ? 'border-[#B98283] bg-[#F8EFEA] shadow-[0_10px_24px_-14px_rgba(185,130,131,0.5)]'
                        : isOnBoard
                          ? 'border-[#B98283]/45 bg-[#FAF5F2]/85'
                          : 'border-transparent hover:bg-[#FAF6F2]/55'
                    }`}
                  >
                    {/* Favorite Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavoriteLibraryItem(libItem.id);
                      }}
                      aria-label={
                        isFav
                          ? `Remover ${libItem.title} dos favoritos`
                          : `Favoritar ${libItem.title}`
                      }
                      aria-pressed={isFav}
                      className={`absolute top-5 right-5 z-20 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                        isFav
                          ? 'bg-[#B98283] text-[#FFFFFF]'
                          : 'bg-[#FFFFFF]/92 text-[#80636A] hover:text-[#B98283]'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    {/* Top-left Status Badges (Adicionado / No board / Privado) */}
                    {(isJustAdded || isOnBoard || libItem.isSensitive) && (
                      <div className="pointer-events-none absolute top-5 left-5 z-20 flex flex-col items-start gap-1 max-w-[calc(100%-64px)]">
                        {isJustAdded ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] bg-[#B98283] text-[#FFFFFF] text-[10px] font-semibold shadow-sm animate-mova-in">
                            <Check className="w-3 h-3" strokeWidth={2.4} aria-hidden="true" />
                            <span>Adicionado</span>
                          </span>
                        ) : isOnBoard ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] bg-[#FFFFFF]/95 border border-[#B98283]/60 text-[#383331] text-[10px] font-medium shadow-sm">
                            <Check className="w-3 h-3 text-[#B98283]" strokeWidth={2.4} aria-hidden="true" />
                            <span className="tabular-nums">
                              {boardCount > 1 ? `No board · ×${boardCount}` : 'No board'}
                            </span>
                          </span>
                        ) : null}

                        {libItem.isSensitive && (
                          <span
                            title="Adicionado como privado por padrão"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] bg-[#383331]/78 text-[#FFFFFF] text-[10px] font-medium shadow-xs"
                          >
                            <EyeOff className="w-3 h-3" aria-hidden="true" />
                            Privado
                          </span>
                        )}
                      </div>
                    )}

                    {/* Duplicate Prevention Inline Popover */}
                    {isPopoverOpen && (
                      <div
                        role="dialog"
                        aria-label={`Opções para ${libItem.title}`}
                        onClick={(e) => e.stopPropagation()}
                        className="absolute inset-x-2 bottom-2 z-30 rounded-[14px] bg-[#FFFFFF]/98 backdrop-blur-xs border border-[#B98283]/65 shadow-[0_16px_34px_-12px_rgba(56,51,49,0.28)] p-3.5 space-y-2.5 animate-mova-in"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-serif text-[16px] font-medium text-[#383331] leading-tight">
                              {boardCount > 1
                                ? `Já está no board (×${boardCount})`
                                : 'Já está no board'}
                            </p>
                            <p className="text-[11px] text-[#80636A] leading-snug mt-0.5">
                              Escolha o que deseja fazer com “{libItem.title}”.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setDuplicatePopoverId(null)}
                            aria-label="Fechar aviso"
                            className="w-6 h-6 rounded-full flex items-center justify-center text-[#80636A] hover:bg-[#F5EFE9] shrink-0 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setDuplicatePopoverId(null);
                              scrollToVisionBoard(latestMatch?.id);
                            }}
                            className="w-full min-h-[34px] px-3 rounded-[9px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-[11px] font-medium transition-colors cursor-pointer"
                          >
                            Ver no Vision Board
                          </button>
                          <button
                            type="button"
                            onClick={() => handleInsertFromLibrary(libItem, undefined, true)}
                            className="w-full min-h-[34px] px-3 rounded-[9px] bg-[#F5EFE9] hover:bg-[#E8D5D0] border border-[#E5D8D3] text-[#383331] text-[11px] font-medium transition-colors cursor-pointer"
                          >
                            Adicionar cópia mesmo assim
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveLibraryMatch(libItem)}
                            className="w-full min-h-[30px] px-2 text-[11px] text-[#965F61] hover:underline underline-offset-4 cursor-pointer"
                          >
                            Remover do board
                          </button>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => handleLibraryCardClick(libItem)}
                      aria-label={
                        isOnBoard
                          ? `${libItem.title} (já está no Vision Board). Clique para ver opções.`
                          : `Adicionar ${libItem.title} ao Vision Board`
                      }
                      className="text-left flex flex-col flex-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B98283] focus-visible:outline-offset-4 rounded-[12px]"
                    >
                      {/* Hand-cut magazine scrapbook paper frame */}
                      <div className="px-2 pt-2 pb-1.5 w-full">
                        <div
                          style={{
                            transform: `rotate(${cutVariant.tiltDeg}deg)`,
                            filter: isJustAdded
                              ? SCRAPBOOK_DROP_SHADOW_SELECTED
                              : SCRAPBOOK_DROP_SHADOW,
                          }}
                          className={`relative transition-transform duration-300 ease-out group-hover:rotate-0 group-hover:scale-[1.02] ${
                            isJustAdded ? 'scale-[1.02]' : ''
                          }`}
                        >
                          <div
                            style={{
                              backgroundColor: SCRAPBOOK_PAPER_BG,
                              clipPath: toCssClipPath(cutVariant.outerPoints),
                            }}
                            className="p-2 sm:p-2.5"
                          >
                            <div
                              style={{
                                clipPath: toCssClipPath(cutVariant.innerPoints),
                              }}
                              className="aspect-[4/3] w-full overflow-hidden bg-[#E8D5D0] relative"
                            >
                              <SafeImage
                                src={getThumbUrl(libItem.photoUrl)}
                                fallbackUrl={libItem.fallbackUrl ?? libItem.photoUrl}
                                alt={libItem.title}
                                fallbackTitle={libItem.title}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="px-2 pt-2.5 pb-1 flex items-start justify-between gap-2.5 w-full flex-1">
                        <div className="min-w-0 space-y-1 flex-1">
                          <p className="text-[10px] text-[#80636A] leading-snug">
                            <span className="font-medium text-[#B98283]">{libItem.filterKey}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{libItem.intentionTag}</span>
                          </p>
                          <p className="font-serif text-[19px] text-[#383331] leading-[1.18] line-clamp-2 break-words">
                            {libItem.title}
                          </p>
                          <p className="text-[12px] text-[#80636A] leading-[1.4] line-clamp-2">
                            {libItem.content}
                          </p>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`w-7 h-7 rounded-full flex items-center justify-center transition-all shrink-0 mt-0.5 border ${
                            isJustAdded
                              ? 'bg-[#B98283] border-[#B98283] text-[#FFFFFF] scale-105'
                              : isOnBoard
                                ? 'bg-[#F2E8E4] border-[#B98283]/70 text-[#965F61] group-hover:bg-[#B98283] group-hover:text-[#FFFFFF] group-hover:border-[#B98283]'
                                : 'bg-[#F5EFE9] border-[#E5D8D3]/70 text-[#80636A] group-hover:bg-[#B98283] group-hover:text-[#FFFFFF] group-hover:border-[#B98283]'
                          }`}
                        >
                          {isJustAdded || isOnBoard ? (
                            <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                        </span>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Modal: Novo Quadro */}
      {isNewBoardModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-new-board"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#383331]/40 backdrop-blur-xs p-0 sm:p-4"
        >
          <form
            onSubmit={handleConfirmNewBoard}
            className="bg-[#FFFFFF] w-full sm:max-w-md rounded-t-[24px] sm:rounded-[20px] p-6 sm:p-7 space-y-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 id="modal-new-board" className="font-serif text-[28px] font-medium text-[#383331]">
                Novo Vision Board
              </h2>
              <button
                type="button"
                onClick={() => setIsNewBoardModalOpen(false)}
                aria-label="Fechar"
                className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#80636A] hover:bg-[#F5EFE9] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-[#80636A] block">Tipo de Vision Board</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewBoardMode('free')}
                    className={`min-h-[44px] px-3 rounded-[12px] border text-xs font-medium transition-colors cursor-pointer ${
                      newBoardMode === 'free'
                        ? 'bg-[#F2E8E4] border-[#B98283] text-[#383331]'
                        : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A]'
                    }`}
                  >
                    Free Vision Board
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewBoardMode('guided')}
                    className={`min-h-[44px] px-3 rounded-[12px] border text-xs font-medium transition-colors cursor-pointer ${
                      newBoardMode === 'guided'
                        ? 'bg-[#F2E8E4] border-[#B98283] text-[#383331]'
                        : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A]'
                    }`}
                  >
                    Guiado por ano
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="new-board-title" className="text-xs font-medium text-[#80636A]">
                  Nome do Vision Board
                </label>
                <input
                  id="new-board-title"
                  type="text"
                  value={newBoardTitle}
                  onChange={(e) => setNewBoardTitle(e.target.value)}
                  placeholder={
                    newBoardMode === 'free'
                      ? 'Ex.: Inspiração de Casa & Viagens'
                      : 'Ex.: Vision Board 2028'
                  }
                  className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="new-board-sub" className="text-xs font-medium text-[#80636A]">
                  Subtítulo (opcional)
                </label>
                <input
                  id="new-board-sub"
                  type="text"
                  value={newBoardSubtitle}
                  onChange={(e) => setNewBoardSubtitle(e.target.value)}
                  placeholder="Sem necessidade de vincular a metas ou prazo"
                  className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsNewBoardModalOpen(false)}
                className="min-h-[42px] px-4 text-sm text-[#80636A] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-6 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium cursor-pointer"
              >
                Criar Vision Board
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Adicionar foto própria ou frase/afirmação */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-board-item"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#383331]/40 backdrop-blur-xs p-0 sm:p-4"
        >
          <div className="bg-[#FFFFFF] w-full sm:max-w-lg rounded-t-[24px] sm:rounded-[20px] p-6 sm:p-7 space-y-5 shadow-xl max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4">
              <h2 id="modal-board-item" className="font-serif text-[28px] font-medium text-[#383331]">
                {modalMode === 'image' ? 'Enviar foto própria' : 'Nova frase ou afirmação'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Fechar"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-[#F5EFE9] text-[#80636A] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateItem} className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: 'image', label: 'Foto' },
                    { key: 'affirmation', label: 'Afirmação' },
                    { key: 'intention', label: 'Intenção' },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => {
                      setModalMode(option.key);
                      setFormError('');
                    }}
                    className={`min-h-[40px] rounded-[12px] text-sm border transition-colors cursor-pointer ${
                      modalMode === option.key
                        ? 'bg-[#F2E8E4] border-[#B98283] text-[#383331] font-medium'
                        : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A] hover:text-[#383331]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {modalMode === 'image' && (
                <div className="space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadBusy}
                    className="w-full min-h-[96px] rounded-[14px] border border-dashed border-[#B98283] bg-[#FAF6F2] hover:bg-[#F2E8E4] transition-colors flex flex-col items-center justify-center gap-1.5 text-center px-4 cursor-pointer"
                  >
                    <Upload className="w-5 h-5 text-[#B98283]" strokeWidth={1.7} aria-hidden="true" />
                    <span className="text-sm font-medium text-[#383331]">
                      {uploadBusy ? 'Preparando imagem…' : 'Escolher foto do dispositivo'}
                    </span>
                    <span className="text-xs text-[#80636A]">
                      Salva localmente no seu navegador
                    </span>
                  </button>

                  {imageUrl && (
                    <div className="relative rounded-[12px] overflow-hidden border border-[#E5D8D3] aspect-[16/9] bg-[#E8D5D0]">
                      <SafeImage
                        src={imageUrl}
                        alt="Prévia da imagem selecionada"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <span className="text-[11px] text-[#80636A]">
                      Ou escolha uma fotografia curada:
                    </span>
                    <div className="grid grid-cols-5 gap-2">
                      {[
                        { label: 'Estudos', url: CURATED_INSPIRATION_IMAGES.estudosMesa },
                        { label: 'Casa', url: CURATED_INSPIRATION_IMAGES.casaPropria },
                        { label: 'Viagem', url: CURATED_INSPIRATION_IMAGES.viagensCosta },
                        { label: 'Família', url: CURATED_INSPIRATION_IMAGES.amorFamilia },
                        { label: 'Exterior', url: CURATED_INSPIRATION_IMAGES.morarForaVaranda },
                      ].map((asset) => (
                        <button
                          key={asset.label}
                          type="button"
                          onClick={() => {
                            setImageUrl(asset.url);
                            if (!title.trim()) setTitle(asset.label);
                            setFormError('');
                          }}
                          className={`rounded-[10px] overflow-hidden border-2 transition-all cursor-pointer ${
                            imageUrl === asset.url
                              ? 'border-[#B98283]'
                              : 'border-transparent hover:border-[#E8D5D0]'
                          }`}
                        >
                          <img src={getThumbUrl(asset.url)} alt={asset.label} className="w-full h-12 object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="vb-category" className="text-xs font-medium text-[#80636A]">
                    Categoria
                  </label>
                  <select
                    id="vb-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as GoalCategory)}
                    className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                  >
                    {GOAL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-[#80636A] block">Tom do cartão</span>
                  <div className="flex items-center gap-2 min-h-[44px]">
                    {CARD_TONE_SWATCHES.map((tone) => (
                      <button
                        key={tone.hex}
                        type="button"
                        title={tone.label}
                        onClick={() => setCardBg(tone.hex)}
                        className={`w-7 h-7 rounded-full border cursor-pointer ${
                          cardBg === tone.hex
                            ? 'ring-2 ring-offset-2 ring-[#B98283] border-[#B98283]'
                            : 'border-[#CFC2BC]'
                        }`}
                        style={{ backgroundColor: tone.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="vb-title" className="text-xs font-medium text-[#80636A]">
                    {modalMode === 'image' ? 'Legenda curta' : 'Frase ou afirmação (editável)'}
                  </label>
                  {modalMode !== 'image' && (
                    <button
                      type="button"
                      onClick={() => {
                        const next =
                          QUICK_PHRASE_SUGGESTIONS[phraseSuggestionIdx % QUICK_PHRASE_SUGGESTIONS.length];
                        setCategory(next.category);
                        setTitle(next.title);
                        setContent(next.content);
                        setPhraseSuggestionIdx((idx) => (idx + 1) % QUICK_PHRASE_SUGGESTIONS.length);
                        setFormError('');
                      }}
                      className="text-[11px] font-medium text-[#965F61] underline underline-offset-4 hover:text-[#383331] cursor-pointer"
                    >
                      Trocar sugestão
                    </button>
                  )}
                </div>
                <input
                  id="vb-title"
                  type="text"
                  autoFocus
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setFormError('');
                  }}
                  placeholder={
                    modalMode === 'image'
                      ? 'Ex.: Meu refúgio de calma'
                      : 'Ex.: Eu mereço prosperar com paz'
                  }
                  className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331] placeholder:text-[#80636A]/60"
                />
                {modalMode !== 'image' && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {QUICK_PHRASE_SUGGESTIONS.slice(0, 3).map((sug) => (
                      <button
                        key={sug.title}
                        type="button"
                        onClick={() => {
                          setTitle(sug.title);
                          setContent(sug.content);
                          setCategory(sug.category);
                          setFormError('');
                        }}
                        className="text-[11px] px-2.5 py-1 rounded-[8px] bg-[#FAF6F2] hover:bg-[#F2E8E4] border border-[#E5D8D3] text-[#80636A] hover:text-[#383331] transition-colors cursor-pointer text-left"
                      >
                        {sug.title.length > 34 ? `${sug.title.slice(0, 34)}…` : sug.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {modalMode !== 'image' && (
                <div className="space-y-1.5">
                  <label htmlFor="vb-content" className="text-xs font-medium text-[#80636A]">
                    {modalMode === 'affirmation' ? 'Afirmação' : 'Descrição da intenção'}
                  </label>
                  <textarea
                    id="vb-content"
                    rows={3}
                    value={content}
                    onChange={(e) => {
                      setContent(e.target.value);
                      setFormError('');
                    }}
                    placeholder="Escreva em tempo presente, com calma e intenção..."
                    className="w-full rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#383331] placeholder:text-[#80636A]/60 resize-none"
                  />
                </div>
              )}

              {formError && <p className="text-xs text-[#965F61] font-medium">{formError}</p>}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-[44px] px-4 rounded-[12px] text-sm text-[#80636A] hover:text-[#383331] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-6 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer"
                >
                  {modalMode === 'image' ? 'Adicionar foto' : 'Adicionar frase'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Discreet Toast Notification (bottom corner with quick jump to Vision Board) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 left-4 sm:left-auto sm:right-6 z-[55] bg-[#383331] text-[#FFFFFF] rounded-[12px] px-4 py-2.5 shadow-lg flex flex-wrap items-center justify-between sm:justify-start gap-2.5 sm:gap-3 text-xs sm:text-sm animate-mova-in sm:max-w-md ${
            showLibrarySummaryBar || selectedItem
              ? 'bottom-[138px] lg:bottom-[84px]'
              : 'bottom-[78px] lg:bottom-6'
          }`}
        >
          <span className="truncate min-w-0 flex-1">{toast.text}</span>
          <div className="flex items-center gap-3 shrink-0">
            {toast.showBoardAction && (
              <button
                type="button"
                onClick={() => {
                  scrollToVisionBoard(toast.focusItemId);
                  setToast(null);
                }}
                className="text-[#F5EFE9] hover:text-[#FFFFFF] font-medium underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                Ver no Vision Board
              </button>
            )}
            {toast.canUndo && historyPast.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  handleUndo();
                  setToast(null);
                }}
                className="text-[#E8D5D0] hover:text-[#FFFFFF] font-medium underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                Desfazer
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compact Floating Summary Bar while browsing the Curated Library */}
      {showLibrarySummaryBar && (
        <div
          role="region"
          aria-label="Resumo do Vision Board atual"
          className="fixed bottom-[76px] lg:bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-24px)] bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E5D8D3] rounded-[16px] shadow-[0_14px_38px_-12px_rgba(56,51,49,0.26)] px-3.5 py-2 flex items-center gap-2.5 sm:gap-3 animate-mova-in"
        >
          <div className="min-w-0 flex items-center gap-2 pl-0.5">
            <span className="w-2 h-2 rounded-full bg-[#B98283] shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-[13px] text-[#383331] whitespace-nowrap">
              <strong className="font-semibold tabular-nums">{items.length}</strong>{' '}
              {items.length === 1 ? 'item no board' : 'itens no board'}
            </span>
          </div>

          {lastAddedInfo?.boardId === board.id && historyPast.length > 0 && (
            <>
              <span aria-hidden="true" className="w-px h-5 bg-[#ECE2DD] shrink-0" />
              <button
                type="button"
                onClick={handleUndo}
                className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-[10px] hover:bg-[#FAF6F2] text-xs font-medium text-[#80636A] hover:text-[#383331] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5 text-[#B98283]" aria-hidden="true" />
                <span className="hidden sm:inline">Desfazer último</span>
                <span className="sm:hidden">Desfazer</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => scrollToVisionBoard(lastAddedInfo?.boardItemId)}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-[10px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Ir para o Vision Board</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
      {/* Floating Quick-Action Bottom Bar when an item is selected */}
      {selectedItem && (
        <div
          role="toolbar"
          aria-label="Ações rápidas do item selecionado"
          className="no-scrollbar fixed bottom-[76px] lg:bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-24px)] bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E5D8D3] rounded-[16px] shadow-[0_14px_38px_-12px_rgba(56,51,49,0.28)] px-2.5 py-2 flex items-center gap-1 overflow-x-auto animate-mova-in"
        >
          <span className="hidden md:inline text-xs font-serif text-[#383331] truncate max-w-[140px] pl-1.5 pr-2 border-r border-[#ECE2DD]">
            {selectedItem.is_private && !revealPrivatePreview ? 'Item privado' : selectedItem.title}
          </span>

          <button
            type="button"
            onClick={() => {
              onBringToFront(selectedItem.id);
              flashStatus('Movido para frente.');
            }}
            title="Trazer para frente"
            aria-label="Trazer para frente"
            className="inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-[10px] hover:bg-[#FAF6F2] text-xs text-[#383331] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowUpToLine className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
            <span className="hidden sm:inline">Frente</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSendToBack(selectedItem.id);
              flashStatus('Enviado para trás.');
            }}
            title="Enviar para trás"
            aria-label="Enviar para trás"
            className="inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-[10px] hover:bg-[#FAF6F2] text-xs text-[#383331] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowDownToLine className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
            <span className="hidden sm:inline">Trás</span>
          </button>

          <span aria-hidden="true" className="w-px h-5 bg-[#ECE2DD] mx-0.5 shrink-0" />

          <button
            type="button"
            disabled={Boolean(selectedItem.locked)}
            onClick={() => handleRotate(selectedItem, (selectedItem.rotation || 0) - 5)}
            title="Girar para a esquerda"
            aria-label="Girar para a esquerda"
            className="min-w-[38px] min-h-[40px] rounded-[10px] hover:bg-[#FAF6F2] text-[#383331] flex items-center justify-center disabled:opacity-35 shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={Boolean(selectedItem.locked)}
            onClick={() => handleRotate(selectedItem, (selectedItem.rotation || 0) + 5)}
            title="Girar para a direita"
            aria-label="Girar para a direita"
            className="min-w-[38px] min-h-[40px] rounded-[10px] hover:bg-[#FAF6F2] text-[#383331] flex items-center justify-center disabled:opacity-35 shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <RotateCw className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
          </button>

          <span aria-hidden="true" className="w-px h-5 bg-[#ECE2DD] mx-0.5 shrink-0" />

          <button
            type="button"
            disabled={Boolean(selectedItem.locked)}
            onClick={() => handleStepResize(selectedItem, -4)}
            title="Diminuir tamanho"
            aria-label="Diminuir tamanho"
            className="min-w-[38px] min-h-[40px] rounded-[10px] hover:bg-[#FAF6F2] text-[#383331] flex items-center justify-center disabled:opacity-35 shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <Minus className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={Boolean(selectedItem.locked)}
            onClick={() => handleStepResize(selectedItem, 4)}
            title="Aumentar tamanho"
            aria-label="Aumentar tamanho"
            className="min-w-[38px] min-h-[40px] rounded-[10px] hover:bg-[#FAF6F2] text-[#383331] flex items-center justify-center disabled:opacity-35 shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
          </button>

          <span aria-hidden="true" className="w-px h-5 bg-[#ECE2DD] mx-0.5 shrink-0" />

          <button
            type="button"
            onClick={() => {
              onToggleItemPrivacy(selectedItem.id);
              flashStatus(
                selectedItem.is_private
                  ? 'Item visível normalmente.'
                  : 'Item marcado como privado.',
              );
            }}
            title={selectedItem.is_private ? 'Desmarcar como privado' : 'Marcar como privado'}
            aria-label={selectedItem.is_private ? 'Desmarcar como privado' : 'Marcar como privado'}
            className={`inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-[10px] text-xs whitespace-nowrap shrink-0 cursor-pointer ${
              selectedItem.is_private
                ? 'bg-[#F2E8E4] text-[#383331] font-medium'
                : 'hover:bg-[#FAF6F2] text-[#80636A] hover:text-[#383331]'
            }`}
          >
            {selectedItem.is_private ? (
              <EyeOff className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Privado</span>
          </button>

          <button
            type="button"
            disabled={Boolean(selectedItem.locked)}
            onClick={() => {
              if (selectedItem.locked) return;
              recordHistorySnapshot();
              onDeleteItem(selectedItem.id);
              setSelectedId(null);
              flashStatus(`"${selectedItem.title}" removido do Vision Board.`);
            }}
            title="Remover item"
            aria-label={`Remover ${selectedItem.title}`}
            className="inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-[10px] hover:bg-[#F5EAE7] text-xs text-[#965F61] disabled:opacity-35 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Remover</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedId(null)}
            title="Fechar barra rápida"
            aria-label="Fechar barra rápida"
            className="min-w-[36px] min-h-[40px] rounded-[10px] hover:bg-[#FAF6F2] text-[#80636A] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
