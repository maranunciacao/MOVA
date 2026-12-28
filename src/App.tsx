import { useEffect, useState } from 'react';
import { ENABLE_PREMIUM_PAYWALL } from './config/appConfig';
import { AppShell } from './components/AppShell';
import { PaywallModal } from './components/PaywallModal';
import { ShareModal } from './components/ShareModal';
import { buildGoalStarterFromItem } from './data/curatedLibrary';
import { AuthPage } from './pages/AuthPage';
import { DiaryPage } from './pages/DiaryPage';
import { GoalsPage } from './pages/GoalsPage';
import { HomePage } from './pages/HomePage';
import { LegalPage, type LegalPageKind } from './pages/LegalPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProgressPage } from './pages/ProgressPage';
import { VisionBoardPage } from './pages/VisionBoardPage';
import type { ShareMode } from './utils/shareCardGenerator';
import {
  FREE_PLAN_LIMITS,
  addBoardItem,
  addBoardItemsBatch,
  addGoal,
  addGoalStep,
  addGoalWithBoardItem,
  addJournalEntry,
  applyBoardTemplate,
  bringBoardItemToFront,
  createVisionBoard,
  deleteAllUserData,
  deleteBoardItem,
  deleteGoal,
  deleteGoalStep,
  deleteJournalEntry,
  deleteVisionBoard,
  deleteWeeklyReview,
  getActiveUser,
  getPrimaryVisionBoard,
  isPremiumUser,
  loadDatabase,
  loadSuggestedStepsForGoal,
  logMicroAction,
  loginDemoUser,
  logoutDemoUser,
  reorderGoalStep,
  resetDatabase,
  restoreBoardItemsSnapshot,
  saveWeeklyReview,
  sendBoardItemToBack,
  setActiveVisionBoard,
  setGoalStatus,
  setUserPlan,
  signUpDemoUser,
  snoozeGoalDeadline,
  toggleBoardItemLock,
  toggleBoardItemPrivacy,
  toggleFavoriteLibraryItem,
  toggleGoalStep,
  updateBoardItemDetails,
  updateBoardItemLayout,
  updateGoal,
  updateGoalNumericProgress,
  updateGoalStepTitle,
  updateUser,
  updateVisionBoard,
} from './services/storage';
import type {
  BillingCycle,
  BoardItem,
  GoalCategory,
  MovaDatabase,
  PaywallReason,
  RouteKey,
} from './types/mova';

const VALID_ROUTES: RouteKey[] = ['inicio', 'quadro', 'metas', 'diario', 'evolucao', 'perfil'];

function readRouteFromHash(): RouteKey {
  if (typeof window === 'undefined') return 'inicio';
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  return (VALID_ROUTES.includes(raw as RouteKey) ? raw : 'inicio') as RouteKey;
}

function readLegalRouteFromHash(): LegalPageKind | null {
  if (typeof window === 'undefined') return null;
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (raw === 'privacidade' || raw === 'termos') return raw;
  return null;
}

export default function App() {
  const [db, setDb] = useState<MovaDatabase>(() => loadDatabase());
  const [activeRoute, setActiveRoute] = useState<RouteKey>(() => readRouteFromHash());
  const [activeLegalPage, setActiveLegalPage] = useState<LegalPageKind | null>(() =>
    readLegalRouteFromHash(),
  );
  const [goalFilterPreset, setGoalFilterPreset] = useState<'Todas' | GoalCategory>('Todas');
  const [focusedBoardItemId, setFocusedBoardItemId] = useState<string | null>(null);
  const [paywallReason, setPaywallReason] = useState<PaywallReason | null>(null);
  const [shareContext, setShareContext] = useState<{
    mode: ShareMode;
    goalId?: string | null;
  } | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      const legal = readLegalRouteFromHash();
      setActiveLegalPage(legal);
      if (!legal) {
        setActiveRoute(readRouteFromHash());
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleOpenLegal = (page: LegalPageKind) => {
    setActiveLegalPage(page);
    if (typeof window !== 'undefined') {
      window.location.hash = `#/${page}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCloseLegal = () => {
    setActiveLegalPage(null);
    if (typeof window !== 'undefined') {
      const targetHash = db.is_authenticated
        ? activeRoute === 'inicio'
          ? ''
          : `#/${activeRoute}`
        : '';
      window.location.hash = targetHash;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRequirePaywall = (reason: PaywallReason) => {
    if (!ENABLE_PREMIUM_PAYWALL) return;
    setPaywallReason(reason);
  };

  const handleNavigate = (route: RouteKey) => {
    setActiveLegalPage(null);
    if (route === 'metas') {
      setGoalFilterPreset('Todas');
    }
    if (route !== 'quadro') {
      setFocusedBoardItemId(null);
    }
    setActiveRoute(route);
    if (typeof window !== 'undefined') {
      window.location.hash = route === 'inicio' ? '' : `#/${route}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenBoard = (itemId?: string) => {
    if (itemId) {
      const targetItem = db.board_items.find((i) => i.id === itemId);
      if (targetItem) {
        setDb((prev) => setActiveVisionBoard(prev, targetItem.board_id));
      }
      setFocusedBoardItemId(itemId);
    } else {
      setFocusedBoardItemId(null);
    }
    setActiveRoute('quadro');
    if (typeof window !== 'undefined') {
      window.location.hash = '#/quadro';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenCategory = (category: GoalCategory) => {
    setGoalFilterPreset(category);
    setActiveRoute('metas');
    if (typeof window !== 'undefined') {
      window.location.hash = '#/metas';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleConfirmPremium = (cycle: BillingCycle) => {
    setDb((prev) => setUserPlan(prev, 'premium', cycle));
    setPaywallReason(null);
  };

  const activeUser = getActiveUser(db);
  const primaryBoard = getPrimaryVisionBoard(db);

  const handleConvertItemToGoal = (item: BoardItem): boolean => {
    const isPremium = isPremiumUser(activeUser);
    if (ENABLE_PREMIUM_PAYWALL && !isPremium && db.goals.length >= FREE_PLAN_LIMITS.maxGoals) {
      handleRequirePaywall('goals_limit');
      return false;
    }

    const starter = buildGoalStarterFromItem({
      title: item.title,
      category: item.category,
    });

    setDb((prev) =>
      addGoal(prev, {
        category: item.category,
        title: item.title,
        description: item.content || `Inspiração vinda do Vision Board "${primaryBoard.title}".`,
        completion_criteria: starter.completion_criteria,
        next_15min_step: starter.next_15min_step,
        priority: 'medium',
        target_date: `${activeUser.focus_year}-12-15`,
        board_item_id: item.id,
        is_private: Boolean(item.is_private),
        initial_steps: starter.initial_steps,
      }),
    );
    return true;
  };

  if (activeLegalPage) {
    return (
      <LegalPage
        kind={activeLegalPage}
        isAuthenticated={db.is_authenticated}
        onBack={handleCloseLegal}
        onSwitchKind={handleOpenLegal}
      />
    );
  }

  if (!db.is_authenticated) {
    return (
      <AuthPage
        defaultEmail={activeUser.email}
        onOpenLegal={handleOpenLegal}
        onSignUp={(input) => {
          setDb((prev) => signUpDemoUser(prev, input));
          setActiveRoute('inicio');
        }}
        onLogin={(email) => {
          setDb((prev) => loginDemoUser(prev, email));
          setActiveRoute('inicio');
        }}
      />
    );
  }

  return (
    <>
      <AppShell activeRoute={activeRoute} onNavigate={handleNavigate} user={activeUser}>
        {activeRoute === 'inicio' && (
          <HomePage
            db={db}
            onNavigate={handleNavigate}
            onOpenCategory={handleOpenCategory}
            onSaveFocusAreas={(areas) =>
              setDb((prev) => updateUser(prev, { quarter_focus_areas: areas }))
            }
            onSaveMonthlyNoItems={(items) =>
              setDb((prev) => updateUser(prev, { monthly_no_items: items }))
            }
            onCompleteGoal={(goalId) =>
              setDb((prev) => setGoalStatus(prev, goalId, 'completed'))
            }
            onSnoozeGoal={(goalId, nextDateIso) =>
              setDb((prev) => snoozeGoalDeadline(prev, goalId, nextDateIso))
            }
            onSaveQuickCheckIn={({ mood, label, affirmation }) =>
              setDb((prev) =>
                addJournalEntry(prev, {
                  mood,
                  title: `Check-in · ${label}`,
                  affirmation,
                  gratitude: '',
                  content: `Registro rápido feito na página inicial.`,
                }),
              )
            }
            onLogMicroAction={(category, text) =>
              setDb((prev) => logMicroAction(prev, { category, text }))
            }
          />
        )}

        {activeRoute === 'quadro' && (
          <VisionBoardPage
            db={db}
            initialSelectedItemId={focusedBoardItemId}
            onAddItem={(input) => setDb((prev) => addBoardItem(prev, input))}
            onAddItemsBatch={(inputs, template, replaceExisting) =>
              setDb((prev) => addBoardItemsBatch(prev, inputs, template, replaceExisting))
            }
            onUpdateItemLayout={(itemId, layout, switchToFreeform) =>
              setDb((prev) => updateBoardItemLayout(prev, itemId, layout, switchToFreeform))
            }
            onUpdateItemDetails={(itemId, updates) =>
              setDb((prev) => updateBoardItemDetails(prev, itemId, updates))
            }
            onBringToFront={(itemId) => setDb((prev) => bringBoardItemToFront(prev, itemId))}
            onSendToBack={(itemId) => setDb((prev) => sendBoardItemToBack(prev, itemId))}
            onToggleItemLock={(itemId) => setDb((prev) => toggleBoardItemLock(prev, itemId))}
            onToggleItemPrivacy={(itemId) => setDb((prev) => toggleBoardItemPrivacy(prev, itemId))}
            onRestoreBoardItems={(boardId, snapshotItems) =>
              setDb((prev) => restoreBoardItemsSnapshot(prev, boardId, snapshotItems))
            }
            onToggleFavoriteLibraryItem={(libItemId) =>
              setDb((prev) => toggleFavoriteLibraryItem(prev, libItemId))
            }
            onDeleteItem={(itemId) => setDb((prev) => deleteBoardItem(prev, itemId))}
            onApplyTemplate={(template) => setDb((prev) => applyBoardTemplate(prev, template))}
            onUpdateBoard={(updates) =>
              setDb((prev) => updateVisionBoard(prev, primaryBoard.id, updates))
            }
            onCreateBoard={(input) => setDb((prev) => createVisionBoard(prev, input))}
            onSelectBoard={(boardId) => setDb((prev) => setActiveVisionBoard(prev, boardId))}
            onDeleteBoard={(boardId) => setDb((prev) => deleteVisionBoard(prev, boardId))}
            onConvertItemToGoal={handleConvertItemToGoal}
            onOpenGoals={() => handleNavigate('metas')}
            onOpenShare={() => setShareContext({ mode: 'vision_board' })}
            onRequirePaywall={handleRequirePaywall}
          />
        )}

        {activeRoute === 'metas' && (
          <GoalsPage
            key={goalFilterPreset}
            db={db}
            initialCategory={goalFilterPreset}
            onAddGoal={(input) => setDb((prev) => addGoal(prev, input))}
            onAddGoalWithBoardItem={(goalInput, boardItemInput) =>
              setDb((prev) => addGoalWithBoardItem(prev, goalInput, boardItemInput))
            }
            onUpdateGoal={(goalId, updates) =>
              setDb((prev) => updateGoal(prev, goalId, updates))
            }
            onUpdateGoalNumericProgress={(goalId, currentValue) =>
              setDb((prev) => updateGoalNumericProgress(prev, goalId, currentValue))
            }
            onSetGoalStatus={(goalId, status) =>
              setDb((prev) => setGoalStatus(prev, goalId, status))
            }
            onSnoozeGoal={(goalId, nextDateIso) =>
              setDb((prev) => snoozeGoalDeadline(prev, goalId, nextDateIso))
            }
            onSaveFocusAreas={(areas) =>
              setDb((prev) => updateUser(prev, { quarter_focus_areas: areas }))
            }
            onSaveMonthlyNoItems={(items) =>
              setDb((prev) => updateUser(prev, { monthly_no_items: items }))
            }
            onDeleteGoal={(goalId) => setDb((prev) => deleteGoal(prev, goalId))}
            onAddStep={(goalId, title) => setDb((prev) => addGoalStep(prev, goalId, title))}
            onToggleStep={(stepId) => setDb((prev) => toggleGoalStep(prev, stepId))}
            onUpdateStepTitle={(stepId, title) =>
              setDb((prev) => updateGoalStepTitle(prev, stepId, title))
            }
            onReorderStep={(goalId, stepId, direction) =>
              setDb((prev) => reorderGoalStep(prev, goalId, stepId, direction))
            }
            onLoadSuggestedSteps={(goalId, steps) =>
              setDb((prev) => loadSuggestedStepsForGoal(prev, goalId, steps))
            }
            onDeleteStep={(stepId) => setDb((prev) => deleteGoalStep(prev, stepId))}
            onOpenBoard={handleOpenBoard}
            onShareAchievement={(goalId) =>
              setShareContext({ mode: 'achievement', goalId })
            }
            onRequirePaywall={handleRequirePaywall}
          />
        )}

        {activeRoute === 'diario' && (
          <DiaryPage
            db={db}
            onAddEntry={(input) => setDb((prev) => addJournalEntry(prev, input))}
            onDeleteEntry={(entryId) => setDb((prev) => deleteJournalEntry(prev, entryId))}
            onLogMicroAction={(category, text) =>
              setDb((prev) => logMicroAction(prev, { category, text }))
            }
            onOpenWeeklyReview={() => handleNavigate('evolucao')}
          />
        )}

        {activeRoute === 'evolucao' && (
          <ProgressPage
            db={db}
            onNavigate={handleNavigate}
            onSaveWeeklyReview={(input) => setDb((prev) => saveWeeklyReview(prev, input))}
            onDeleteWeeklyReview={(reviewId) =>
              setDb((prev) => deleteWeeklyReview(prev, reviewId))
            }
            onOpenShare={(mode = 'progress', goalId) =>
              setShareContext({ mode, goalId: goalId ?? null })
            }
          />
        )}

        {activeRoute === 'perfil' && (
          <ProfilePage
            db={db}
            onUpdateUser={(updates) => setDb((prev) => updateUser(prev, updates))}
            onSetPlan={(plan) => setDb((prev) => setUserPlan(prev, plan))}
            onOpenPaywall={handleRequirePaywall}
            onImportDatabase={(nextDb) => setDb(nextDb)}
            onOpenLegal={handleOpenLegal}
            onLogout={() => {
              setDb((prev) => logoutDemoUser(prev));
              setActiveLegalPage(null);
              if (typeof window !== 'undefined') window.location.hash = '';
            }}
            onResetAll={() => setDb(resetDatabase())}
            onDeleteAccountAndData={() => {
              const cleanDb = deleteAllUserData();
              setDb(cleanDb);
              setActiveRoute('inicio');
              setActiveLegalPage(null);
              setGoalFilterPreset('Todas');
              setFocusedBoardItemId(null);
              setPaywallReason(null);
              setShareContext(null);
              if (typeof window !== 'undefined') {
                window.location.hash = '';
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          />
        )}
      </AppShell>

      <ShareModal
        isOpen={shareContext !== null}
        db={db}
        initialMode={shareContext?.mode ?? 'vision_board'}
        initialGoalId={shareContext?.goalId ?? null}
        onClose={() => setShareContext(null)}
        onRequirePaywall={handleRequirePaywall}
      />

      {ENABLE_PREMIUM_PAYWALL && (
        <PaywallModal
          isOpen={paywallReason !== null}
          reason={paywallReason ?? 'upgrade'}
          initialCycle={activeUser.billing_cycle}
          onClose={() => setPaywallReason(null)}
          onConfirmPremium={handleConfirmPremium}
        />
      )}
    </>
  );
}
