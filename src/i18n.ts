import type { TileType } from './tileArt';
import type { AmuletId, EndlessBlessingId, InventoryItemId } from './game';

export type Lang = 'en' | 'th';

const LANG_STORAGE_KEY = 'spirit_tiles_lang';

export function detectInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'th') return saved;
  } catch {
    // Ignore storage access errors
  }
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language.toLowerCase().startsWith('th') ? 'th' : 'en';
  }
  return 'en';
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage access errors
  }
}

export interface SpiritLoreEntry {
  title: string;
  danger: string;
  lore: string;
}

export interface TranslationDict {
  appTitle: string;
  appSubtitle: string;
  playBtn: string;
  playContinue: string;
  playStart: string;
  selectModeTitle: string;
  selectModeSub: string;
  modeCampaignTitle: string;
  modeCampaignDesc: string;
  modeEndlessTitle: string;
  modeEndlessDesc: string;
  modeChallengeTitle: string;
  modeChallengeDesc: string;
  modePvpTitle: string;
  modePvpDesc: string;
  replayStage: string;
  nextStage: string;
  backToMap: string;
  movingToStage: string;
  enterStageNow: string;
  signInGoogle: string;
  signOut: string;
  signedInAs: string;
  authGateTitle: string;
  authGateDesc: string;
  authChecking: string;
  authSyncing: string;
  loadingAssets: string;
  authSyncFailedTitle: string;
  authSyncFailedDesc: string;
  retrySync: string;
  signInFailed: string;
  signInOffline: string;
  firebaseNotReady: string;
  leaderboard: string;
  settings: string;
  howToPlay: string;
  compendium: string;
  compendiumSub: string;
  chapterMap: string;
  chapterMapSub: string;
  dailyShrine: string;
  dailyShrineSub: string;
  dailyModeShort: string;
  dailyModeDesc: string;
  dailyBestLabel: string;
  dailyBannerLabel: string;
  dailyVictoryTitle: string;
  dailyClearTimeStat: string;
  installApp: string;
  installIOS: string;
  iosInstallTitle: string;
  iosInstallStep1: string;
  iosInstallStep2: string;
  close: string;
  level: string;
  bestLevel: string;
  tilesLeft: string;
  bossLevel: string;
  menu: string;
  retry: string;
  nextLevel: string;
  music: string;
  sfx: string;
  language: string;
  on: string;
  off: string;
  // Power-ups & Spirit Pocket
  rewind: string;
  rewindDesc: string;
  spiritWind: string;
  spiritWindDesc: string;
  thirdEye: string;
  thirdEyeDesc: string;
  spiritPocket: string;
  spiritPocketDesc: string;
  pocketReleaseHint: string;
  // Mechanics & Events
  saiSinTitle: string;
  saiSinDesc: string;
  shadowTitle: string;
  shadowDesc: string;
  cursedTitle: string;
  cursedDesc: string;
  cursedEruptToast: string;
  krasueRoamToast: string;
  holySealToast: string;
  mirageShatterToast: string;
  feverToast: string;
  comboTimeToast: string;
  feverLabel: string;
  // Boss Personalities & Phases
  bossKrasueSkill: string;
  bossPhiTaKhonSkill: string;
  bossMirrorSkill: string;
  bossAttackKrasue: string;
  bossAttackPhiTaKhon: string;
  bossAttackMirror: string;
  bossPhaseEnraged: string;
  bossPhaseWeakening: string;
  // Modals
  victoryTitle: string;
  victoryBossTitle: string;
  victorySub: string;
  starsLabel: string;
  youDiedHeadline: string;
  gameOverTitle: string;
  gameOverSub: string;
  // Leaderboard
  lbTitle: string;
  lbTabAllTime: string;
  lbTabDaily: string;
  lbRank: string;
  lbPlayer: string;
  lbStars: string;
  lbTime: string;
  lbEmpty: string;
  lbDailyEmpty: string;
  lbOffline: string;
  lbLoading: string;
  lbYou: string;
  // Compendium & Chapter Map
  banishedCountLabel: string;
  compendiumLocked: string;
  chapterPrefix: string;
  chapterStarsReq: string;
  claimChest: string;
  chestClaimed: string;
  chestRewardToast: string;
  lockedLevel: string;
  chapterNames: string[];
  // Stage Info Preview Modal
  stagePreviewTiles: string;
  stagePreviewTime: string;
  stagePreviewReward: string;
  stagePreviewHazards: string;
  stagePreviewNoHazards: string;
  stagePreviewPossibleDrops: string;
  stagePreviewMilestoneBonus: string;
  stagePreviewNotCleared: string;
  stagePreviewMastered: string;
  stagePreviewPlay: string;
  hazardSaiSin: string;
  hazardCursed: string;
  hazardShadow: string;
  hazardMirage: string;
  hazardKrasue: string;
  // Profile / Settings
  ghostBadge: string;
  displayName: string;
  saveProfile: string;
  saved: string;
  syncing: string;
  progressMerged: string;
  // PWA & Connectivity
  updateBanner: string;
  offlineBanner: string;
  forceUpdateTitle: string;
  forceUpdateDesc: string;
  forceUpdateButton: string;
  updatingLabel: string;
  checkingUpdateLabel: string;
  // How to play
  rule1: string;
  rule2: string;
  rule3: string;
  rule4: string;
  rule5: string;
  rule6: string;
  rule7: string;
  // Timer & Combo
  timeUrgent: string;
  timeoutTitle: string;
  timeoutSub: string;
  timeRemainingStat: string;
  maxComboStat: string;
  comboFast: string;
  comboBlazing: string;
  comboFurious: string;
  comboMythic: string;
  // Boss mechanics
  bossDrainLabel: string;
  bossFrozenLabel: string;
  bossProtectedTag: string;
  bossIntroTip: string;
  spiritCoinsLabel: string;
  notEnoughCoinsTitle: string;
  notEnoughCoinsDesc: string;
  openChapters: string;
  // Hearts System
  heartsLabel: string;
  nextHeartIn: string;
  heartsFull: string;
  outOfHeartsTitle: string;
  outOfHeartsDesc: string;
  heartLostNotice: string;
  usePotionBtn: string;
  useHighPotionBtn: string;
  // Leave Match Confirmation
  leaveMatchTitle: string;
  leaveMatchHeartWarn: string;
  leaveMatchEndlessDesc: string;
  leaveMatchEndlessGoldDesc: string;
  leaveMatchStayBtn: string;
  leaveMatchConfirmHeartBtn: string;
  leaveMatchConfirmFreeBtn: string;
  // Endless Mode
  endlessMode: string;
  endlessModeSub: string;
  endlessModeShort: string;
  endlessModeDesc: string;
  endlessNoHeartsTag: string;
  endlessRelaxTag: string;
  endlessFinishBtn: string;
  endlessFinishConfirm: string;
  endlessWaveLabel: string;
  endlessGoldLabel: string;
  endlessSurvivedStat: string;
  endlessMatchesStat: string;
  endlessWavesClearedStat: string;
  endlessNoLootNotice: string;
  endlessSummaryTitle: string;
  endlessSummarySub: string;
  endlessWaveClearToast: string;
  endlessPlayAgain: string;
  endlessTipTitle: string;
  endlessTipDesc: string;
  playEndlessBtn: string;
  endlessRule: string;
  // Inventory & Loot Drops
  inventory: string;
  inventorySub: string;
  inventoryEmpty: string;
  droppedLoot: string;
  noLootDropped: string;
  useItem: string;
  healPotionToast: string;
  healHighPotionToast: string;
  ownedLabel: string;
  // Spirit Market
  market: string;
  marketBrowse: string;
  marketSell: string;
  marketSortLowHigh: string;
  marketSortHighLow: string;
  marketPriceLabel: string;
  marketCoinsUnit: string;
  marketSetPrice: string;
  marketSelectItem: string;
  marketListBtn: string;
  marketBuyBtn: string;
  marketCancelBtn: string;
  marketSellerLabel: string;
  marketYourListing: string;
  marketMyListings: string;
  marketEmpty: string;
  marketNoSellItems: string;
  marketOffline: string;
  marketLoading: string;
  marketBoughtToast: string;
  marketListedToast: string;
  marketCancelledToast: string;
  marketSalesClaimedToast: string;
  marketInvalidPrice: string;
  marketNotEnoughCoins: string;
  // PvP Spirit Duel Mode
  pvpTitle: string;
  pvpMenuSub: string;
  pvpModeShort: string;
  pvpModeDesc: string;
  pvpSubtitle: string;
  pvpRivalLabel: string;
  pvpFindMatchBtn: string;
  pvpConnecting: string;
  pvpWinRewardLabel: string;
  pvpTimerTag: string;
  pvpPrivateRoomTitle: string;
  pvpCreateRoomBtn: string;
  pvpRoomCodePlaceholder: string;
  pvpJoinRoomBtn: string;
  pvpRulesTitle: string;
  pvpRule1: string;
  pvpRule2: string;
  pvpRule3: string;
  pvpSearchingTitle: string;
  pvpWaitingOpponent: string;
  pvpShareCodeHint: string;
  pvpSearchingDesc: string;
  pvpCancelSearch: string;
  pvpCountdownTip: string;
  pvpSurrenderBtn: string;
  pvpSurrenderConfirm: string;
  pvpSentBanner: string;
  pvpChargeBanner: string;
  pvpIncomingBanner: string;
  pvpSentShort: string;
  pvpChargeShort: string;
  pvpReceivedShort: string;
  pvpVictoryHeadline: string;
  pvpDefeatHeadline: string;
  pvpReasonClearedWin: string;
  pvpReasonClearedLose: string;
  pvpReasonTimerWin: string;
  pvpReasonTimerLose: string;
  pvpReasonTrayWin: string;
  pvpReasonTrayLose: string;
  pvpReasonForfeitWin: string;
  pvpReasonForfeitLose: string;
  pvpTilesSentStat: string;
  pvpPlayAgainBtn: string;
  pvpOffline: string;
  pvpMatchmakeError: string;
  pvpSyncError: string;
  pvpInvalidCode: string;
  pvpRoomNotFound: string;
  pvpRoomFull: string;
  pvpCannotJoinSelf: string;
  // Signature Spirit Tile Powers
  powerIncenseToast: string;
  powerLanternToast: string;
    powerKrisMirageToast: string;
  powerKrisUnbindToast: string;
  powerKumanToast: string;
  tilePowersTitle: string;
  tilePowersSub: string;
  tilePowerLotusDesc: string;
  tilePowerIncenseDesc: string;
  tilePowerLanternDesc: string;
  tilePowerKrisDesc: string;
  tilePowerKumanDesc: string;
  // Boss Curse Gauge, Practice Mode, 50% Refund & Daily Heart Bonus
  bossCurseGaugeLabel: string;
  bossCurseImminent: string;
  bossPracticeBanner: string;
  bossPracticeBtn: string;
  bossPracticeSub: string;
  bossPracticeCompleteTitle: string;
  bossPracticeCompleteSub: string;
  bossChallengeRealBtn: string;
  bossRefundNotice: string;
  dailyHeartRestoredNotice: string;
  // Endless Shrine Blessings
  blessingModalTitle: string;
  blessingModalSub: string;
  blessingPickHint: string;
  blessingActiveTitle: string;
  blessingStackTag: string;
  blessings: Record<EndlessBlessingId, { name: string; desc: string; shortTag: string }>;
  // Thai Amulets & Compendium Mastery
  tabBestiary: string;
  tabAmulets: string;
  amuletEquippedSlots: string;
  amuletEquipBtn: string;
  amuletEquippedTag: string;
  amuletUnequipBtn: string;
  amuletBuyBtn: string;
  amuletMilestoneLabel: string;
  amuletUnlockedToast: string;
  amuletMaxEquippedToast: string;
  amuletMenuEmpty: string;
  amuletFreePocketTag: string;
  masteryTierLabel: string;
  masteryMaxTag: string;
  amulets: Record<AmuletId, { name: string; desc: string; milestoneHint: string }>;
  // PvP Deflect, Combo Curses & AI Spirit Bot
  pvpDeflectBanner: string;
  pvpIncomingTelegraphLabel: string;
  pvpIncomingTelegraphHint: string;
  pvpCurseMirageTag: string;
  pvpCurseCountdownTag: string;
  pvpBotBtn: string;
  pvpBotDesc: string;
  pvpSummonBotBtn: string;
  pvpBotName: string;
  pvpBotTag: string;
  pvpBotRewardLabel: string;
  // Interactive Onboarding Tutorial
  tutorialStartBtn: string;
  tutorialReplayBtn: string;
  tutorialSkipBtn: string;
  tutorialBackBtn: string;
  tutorialNextBtn: string;
  tutorialFinishBtn: string;
  tutorialStepLabel: string;
  tutorialStep1Title: string;
  tutorialStep1Desc: string;
  tutorialStep1Hint: string;
  tutorialStep1Done: string;
  tutorialStep1TrayLabel: string;
  tutorialStep2Title: string;
  tutorialStep2Desc: string;
  tutorialStep3Title: string;
  tutorialStep3Desc: string;
  tutorialStep3BossTip: string;
  tutorialStep4Title: string;
  tutorialStep4Desc: string;
  tutorialStep4EndlessTip: string;
  tutorialStep5Title: string;
  tutorialStep5Desc: string;
  tutorialStep5DailyTip: string;
  // Item Metadata & Descriptions
  items: Record<InventoryItemId, { name: string; desc: string; tag: string }>;
  // Danger
  dangerWarning: string;
  // Tile names & lore
  tiles: Record<TileType, string>;
  spiritLore: Record<TileType, SpiritLoreEntry>;
  // Level flavor names
  levelNames: string[];
  bossNames: string[];
}

export const i18n: Record<Lang, TranslationDict> = {
  en: {
    appTitle: 'Spirit Tiles',
    appSubtitle: 'Thai Horror · Curse of the Three Realms',
    playBtn: 'Play',
    playContinue: 'Continue Ritual',
    playStart: 'Begin Ritual',
    selectModeTitle: 'Game Modes',
    selectModeSub: 'Choose your path into the realms',
    modeCampaignTitle: 'Campaign',
    modeCampaignDesc: 'Journey across cursed Thai biomes on the chapter map, clear stages, and earn 3 stars to unlock offering chests.',
    modeEndlessTitle: 'Endless',
    modeEndlessDesc: 'Relaxed strategic mode with no timer and 0 Hearts required. Draft Shrine Blessings every 2 waves and farm Spirit Gold.',
    modeChallengeTitle: 'Challenge',
    modeChallengeDesc: 'Daily global seeded board. Race for the fastest clear time, climb the daily rankings, and restore +1 ♥ on clear.',
    modePvpTitle: 'PvP',
    modePvpDesc: '1v1 spirit duel on identical boards. Match 3 to send curse tiles to your rival or counter-deflect incoming attacks.',
    replayStage: 'Replay Stage',
    nextStage: 'Next Stage',
    backToMap: 'Back to Map',
    movingToStage: 'Advancing to Level {level}...',
    enterStageNow: 'Enter Now',
    signInGoogle: 'Sign in with Google',
    signOut: 'Sign Out',
    signedInAs: 'Signed in',
    authGateTitle: 'Google Sign-In Required',
    authGateDesc: 'Sign in with your Google account to enter the shrine. All stage progress, Spirit Coins, Hearts, and inventory are synced to your cloud account.',
    authChecking: 'Checking Spirit Seal...',
    authSyncing: 'Syncing your cloud progress...',
    loadingAssets: 'Loading game artwork...',
    authSyncFailedTitle: 'Cloud Sync Failed',
    authSyncFailedDesc: 'Could not load your cloud save right now. Check your connection and try again.',
    retrySync: 'Retry Sync',
    signInFailed: 'Google sign-in was cancelled or blocked. Please try again.',
    signInOffline: 'Connect to the internet to sign in with Google.',
    firebaseNotReady: 'Cloud authentication is currently unavailable.',
    leaderboard: 'Rankings',
    settings: 'Settings',
    howToPlay: 'How to Play',
    compendium: 'Bestiary',
    compendiumSub: 'Banished spirits & sacred relics collected across rituals',
    chapterMap: 'Chapters',
    chapterMapSub: 'Earn 3 Spirit Flames per level & unlock chapter offering chests',
    dailyShrine: 'Daily Shrine',
    dailyShrineSub: 'Global seeded board',
    dailyModeShort: 'Daily',
    dailyModeDesc: 'Seeded board',
    dailyBestLabel: 'Today Best',
    dailyBannerLabel: 'Daily Cursed Shrine',
    dailyVictoryTitle: 'Daily Shrine Cleared',
    dailyClearTimeStat: 'Clear Time',
    installApp: 'Install App',
    installIOS: 'Install on iOS',
    iosInstallTitle: 'Add to Home Screen',
    iosInstallStep1: 'Tap the Share button in Safari.',
    iosInstallStep2: 'Scroll down and tap "Add to Home Screen".',
    close: 'Close',
    level: 'Level',
    bestLevel: 'Best',
    tilesLeft: 'Tiles',
    bossLevel: 'Curse Boss',
    menu: 'Menu',
    retry: 'Retry Level',
    nextLevel: 'Next Level',
    music: 'Music',
    sfx: 'SFX',
    language: 'Language',
    on: 'On',
    off: 'Off',
    rewind: 'Rewind',
    rewindDesc: 'Return last tile from tray to board',
    spiritWind: 'Spirit Wind',
    spiritWindDesc: 'Swirl and reshuffle remaining tiles',
    thirdEye: 'Third Eye',
    thirdEyeDesc: 'Auto-match a valid set of 3 tiles',
    spiritPocket: 'Pocket',
    spiritPocketDesc: 'Hold 1 tile from tray in the Spirit Pocket, then tap to recall it',
    pocketReleaseHint: 'Recall',
    saiSinTitle: 'Sai Sin Bound',
    saiSinDesc: 'Clear an adjacent tile on the same layer to break the sacred thread.',
    shadowTitle: 'Shadow Shroud',
    shadowDesc: 'Hidden in mist until uncovered on the top layer.',
    cursedTitle: 'Haunting Tile',
    cursedDesc: 'Pick up glowing red Cursed tiles before their timer hits 0!',
    cursedEruptToast: 'Cursed eruption! Mist shrouded nearby tiles.',
    krasueRoamToast: 'Krasue drifted across the shrine...',
    holySealToast: 'Holy Seal! Sacred wave broke darkness.',
    mirageShatterToast: 'Mirage shattered! True spirit revealed.',
    feverToast: 'Overdrive Fever! +1s & Sacred Snap active',
    comboTimeToast: 'Combo x{combo}! +3s recovered',
    feverLabel: 'FEVER',
    bossKrasueSkill: 'Blood Mist: shrouds tiles every 12s (stop with x4+ combo)',
    bossPhiTaKhonSkill: 'Trickster Swirl: swaps uncovered tiles every 13s',
    bossMirrorSkill: 'Mirage Curse: hides true spirits inside cracked mirrors',
    bossAttackKrasue: 'Krasue unleashed Blood Mist!',
    bossAttackPhiTaKhon: 'Phi Ta Khon swapped the shrine!',
    bossAttackMirror: 'Cursed Mirror cast a Mirage!',
    bossPhaseEnraged: 'Enraged',
    bossPhaseWeakening: 'Weakening',
    victoryTitle: 'Curse Broken',
    victoryBossTitle: 'Boss Spirit Banished',
    victorySub: 'The shrine falls silent once more.',
    starsLabel: 'Mastery',
    youDiedHeadline: 'YOU DIED!',
    gameOverTitle: 'Tray Sealed',
    gameOverSub: 'All 7 spirit slots filled before a match could be completed.',
    lbTitle: 'Spirit Rankings',
    lbTabAllTime: 'All-Time Top 50',
    lbTabDaily: 'Daily Shrine',
    lbRank: '#',
    lbPlayer: 'Player',
    lbStars: 'Stars',
    lbTime: 'Time',
    lbEmpty: 'No spirit hunters ranked yet. Sign in to claim #1.',
    lbDailyEmpty: 'No daily speedruns recorded yet today. Claim #1!',
    lbOffline: 'Offline — Connect to view global rankings.',
    lbLoading: 'Summoning rankings...',
    lbYou: 'You',
    banishedCountLabel: 'Banished',
    compendiumLocked: 'Banish 1 triplet of this spirit to unlock its folklore entry.',
    chapterPrefix: 'Chapter',
    chapterStarsReq: '15★ Chest',
    claimChest: 'Claim Offering',
    chestClaimed: 'Claimed',
    chestRewardToast: '+40 Coins, +1 Rewind, +1 Wind, +1 Eye, +1 Pocket!',
    lockedLevel: 'Locked',
    chapterNames: [
      'Abandoned Temple',
      'Forbidden Banyan Grove',
      'Old Crematorium Mist',
      'Midnight Shrine',
      'Eclipse of Three Realms',
      'Celestial Cloud Heaven',
      'Naraka Spirit Abyss',
    ],
    stagePreviewTiles: 'Tiles',
    stagePreviewTime: 'Time Limit',
    stagePreviewReward: 'Spirit Gold',
    stagePreviewHazards: 'Active Hazards',
    stagePreviewNoHazards: 'Classic board · No active curses',
    stagePreviewPossibleDrops: 'Possible Item Drops',
    stagePreviewMilestoneBonus: 'Milestone · +6% Drop Rate',
    stagePreviewNotCleared: 'Not cleared yet',
    stagePreviewMastered: '3 / 3 Mastered',
    stagePreviewPlay: 'Start Stage',
    hazardSaiSin: 'Sai Sin',
    hazardCursed: 'Cursed',
    hazardShadow: 'Shadow',
    hazardMirage: 'Mirage',
    hazardKrasue: 'Krasue Roam',
    ghostBadge: 'Spirit Badge',
    displayName: 'Display Name',
    saveProfile: 'Save Profile',
    saved: 'Saved',
    syncing: 'Syncing...',
    progressMerged: 'Cloud progress synced!',
    updateBanner: 'New Update Ready — Tap to Refresh',
    offlineBanner: 'Offline — Cloud sync paused until reconnected',
    forceUpdateTitle: 'Update Required',
    forceUpdateDesc: 'A newer version of Spirit Tiles is live. Update now to continue playing.',
    forceUpdateButton: 'Update Now',
    updatingLabel: 'Updating...',
    checkingUpdateLabel: 'Checking...',
    rule1: 'Tap bright uncovered spirit tiles to send them to the 7-slot altar tray.',
    rule2: 'Match 3 identical tiles to banish them. Matching Pink Lotus or Sacred Yant triggers a Holy Seal wave that snaps a Sai Sin lock or reveals Shadow mist.',
    rule3: 'Pick up pulsing red Cursed tiles before their fuse expires or they erupt in mist. Tap cracked Mirage tiles once to shatter their illusion.',
    rule4: 'Use the Spirit Pocket beside the tray to temporarily hold 1 awkward tile.',
    rule5: 'Chain fast matches for Combos! Every 3 combos (x3, x6, x9...) restores +3s, and x5+ triggers Overdrive Fever.',
    rule6: 'Difficulty rises organically as you progress, with a relaxing flow-breather stage every 5th level and bonus milestone Spirit Coins.',
    rule7: 'Clear stages before the candle burns out to earn stars, Spirit Coins, and random loot drops. Failing costs 1 Heart (recovers every 30 mins), heal with Potions in your Inventory, and trade items on the Spirit Market!',
    timeUrgent: 'Hurry!',
    timeoutTitle: 'Midnight Toll',
    timeoutSub: 'The ritual candle burned out before all spirits could be banished.',
    timeRemainingStat: 'Time Left',
    maxComboStat: 'Best Combo',
    comboFast: 'SWIFT!',
    comboBlazing: 'BLAZING!',
    comboFurious: 'CURSE BREAKER!',
    comboMythic: 'OVERDRIVE!',
    bossDrainLabel: 'Drain',
    bossFrozenLabel: 'FROZEN',
    bossProtectedTag: 'Combo Freeze',
    bossIntroTip: '',
    spiritCoinsLabel: 'Spirit Coins',
    notEnoughCoinsTitle: 'Need More Spirit Coins',
    notEnoughCoinsDesc: 'Clear stages on the Chapter Map, Endless Mode, or Daily Shrine to earn more Spirit Coins!',
    openChapters: 'Open Chapters',
    heartsLabel: 'Hearts',
    nextHeartIn: 'Next ♥ in',
    heartsFull: 'Hearts Full',
    outOfHeartsTitle: 'No Hearts Left',
    outOfHeartsDesc: 'You have 0 Hearts remaining. Wait for a heart to recover (every 30 mins) or drink a healing potion from your Inventory.',
    heartLostNotice: '-1 Heart · {hearts}/3 remaining',
    usePotionBtn: 'Drink Sacred Herb Potion (+1 ♥)',
    useHighPotionBtn: 'Drink Moonlight High Potion (+3 ♥)',
    leaveMatchTitle: 'Leave Match?',
    leaveMatchHeartWarn: 'Are you sure you want to leave this match? Leaving early will cost 1 ♥ Heart ({hearts}/{max} → {next}/{max}).',
    leaveMatchEndlessDesc: 'Are you sure you want to leave Endless Mode? No ♥ Heart will be lost.',
    leaveMatchEndlessGoldDesc: 'Leave Endless Mode now and collect +{gold} Spirit Gold? No ♥ Heart will be lost.',
    leaveMatchStayBtn: 'Keep Playing',
    leaveMatchConfirmHeartBtn: 'Leave (-1 ♥)',
    leaveMatchConfirmFreeBtn: 'Leave Match',
    endlessMode: 'Endless Mode',
    endlessModeSub: '0 ♥ · No Timer · Relaxing Strategy',
    endlessModeShort: 'Endless',
    endlessModeDesc: '0 ♥ · No Timer',
    endlessNoHeartsTag: '0 ♥ Required · Relaxing · No Timer',
    endlessRelaxTag: 'Relaxed · No Timer',
    endlessFinishBtn: 'Finish & Collect',
    endlessFinishConfirm: 'Finish run & collect gold?',
    endlessWaveLabel: 'Wave',
    endlessGoldLabel: 'Spirit Gold',
    endlessSurvivedStat: 'Session Time',
    endlessMatchesStat: 'Matches',
    endlessWavesClearedStat: 'Waves Cleared',
    endlessNoLootNotice: 'All items can drop on wave clear — play at your own pace with no countdown timer.',
    endlessSummaryTitle: 'Endless Ritual Complete',
    endlessSummarySub: 'Plan every move at your own pace — every match and wave cleared adds Spirit Gold and relic drops.',
    endlessWaveClearToast: 'Wave {wave} cleared! +{gold} Spirit Gold!',
    endlessPlayAgain: 'Play Endless Again (0 ♥)',
    endlessTipTitle: 'Tip: Relax & Farm Gold in Endless Mode',
    endlessTipDesc: 'Endless Mode needs 0 Hearts and has no countdown timer! Play strategically at your own pace to farm Spirit Gold and dropped items, or buy Potions in the Spirit Market.',
    playEndlessBtn: 'Play Endless Mode (0 ♥ · No Timer)',
    endlessRule: 'Endless Mode costs 0 Hearts and has no timer! Take your time to plan smart matches, draft Shrine Blessings every 2 waves, and farm Spirit Gold and items to trade or buy Potions.',
    inventory: 'Inventory',
    inventorySub: 'Owned relics & elixirs · Drink healing potions or trade items on the Spirit Market',
    inventoryEmpty: 'Your ritual satchel is empty. Clear stages to find dropped items!',
    droppedLoot: 'Dropped Loot',
    noLootDropped: 'No items dropped from this ritual.',
    useItem: 'Use',
    healPotionToast: 'Drank Sacred Herb Potion! +1 Heart restored.',
    healHighPotionToast: 'Drank Moonlight High Potion! Full 3 Hearts restored.',
    ownedLabel: 'Owned',
    market: 'Spirit Market',
    marketBrowse: 'Browse Market',
    marketSell: 'Sell Item',
    marketSortLowHigh: 'Price: Low → High',
    marketSortHighLow: 'Price: High → Low',
    marketPriceLabel: 'Price',
    marketCoinsUnit: 'Coins',
    marketSetPrice: 'Set Price (Spirit Coins)',
    marketSelectItem: 'Choose Item to Sell',
    marketListBtn: 'List for Sale',
    marketBuyBtn: 'Buy',
    marketCancelBtn: 'Cancel',
    marketSellerLabel: 'Seller',
    marketYourListing: 'Your Listing',
    marketMyListings: 'Your Active Listings',
    marketEmpty: 'No items currently listed on the Spirit Market.',
    marketNoSellItems: 'You do not own any items to sell yet.',
    marketOffline: 'Offline — Connect to access the Spirit Market.',
    marketLoading: 'Loading Spirit Market...',
    marketBoughtToast: 'Purchased {item} for {price} Spirit Coins!',
    marketListedToast: 'Listed {item} on the market for {price} Spirit Coins!',
    marketCancelledToast: 'Listing cancelled and item returned to Inventory.',
    marketSalesClaimedToast: 'Collected +{coins} Spirit Coins from {count} market sale(s)!',
    marketInvalidPrice: 'Enter a valid price between 1 and 99,999 Spirit Coins.',
    marketNotEnoughCoins: 'Not enough Spirit Coins to buy this item.',
    pvpTitle: 'PvP Spirit Duel',
    pvpMenuSub: '0 ♥ · 1v1 Live Match',
    pvpModeShort: 'PvP 1v1',
    pvpModeDesc: '0 ♥ · Live duel',
    pvpSubtitle: 'Race a live opponent on identical cursed boards! Every Match-3 sends 3 curse tiles onto your rival’s board.',
    pvpRivalLabel: 'Rival',
    pvpFindMatchBtn: 'Find Match (Auto)',
    pvpConnecting: 'Joining Queue...',
    pvpWinRewardLabel: '+{coins} Coins for Winner',
    pvpTimerTag: '{sec}s Survival Timer',
    pvpPrivateRoomTitle: 'Private Duel Room',
    pvpCreateRoomBtn: 'Create Room',
    pvpRoomCodePlaceholder: 'Enter 6-char room code',
    pvpJoinRoomBtn: 'Join',
    pvpRulesTitle: 'How PvP Works',
    pvpRule1: 'Match 3 identical tiles to send 3 curse tiles directly onto your opponent’s board!',
    pvpRule2: 'Clear your entire board first for instant victory — both sides start on the exact same layout.',
    pvpRule3: 'Matching 3 adds +2.5s to your survival timer (+2s extra per x3 combo). Outlast your rival’s timer or tray to win!',
    pvpSearchingTitle: 'Finding Opponent',
    pvpWaitingOpponent: 'Searching...',
    pvpShareCodeHint: 'Share this code with your friend to start the duel:',
    pvpSearchingDesc: 'Waiting for another Spirit Hunter in the matchmaking queue. The duel starts automatically once paired.',
    pvpCancelSearch: 'Cancel Matchmaking',
    pvpCountdownTip: 'Match 3 tiles to send +3 curse tiles to your rival!',
    pvpSurrenderBtn: 'Surrender',
    pvpSurrenderConfirm: 'Surrender this PvP duel?',
    pvpSentBanner: 'Sent +3 {tile} to Rival! (+{sec}s)',
    pvpChargeBanner: 'Curse charged {cur}/{max} (+{sec}s)',
    pvpIncomingBanner: 'Rival sent +{count} {tile}!',
    pvpSentShort: 'Sent',
    pvpChargeShort: 'Charge',
    pvpReceivedShort: 'Incoming',
    pvpVictoryHeadline: 'DUEL VICTORY!',
    pvpDefeatHeadline: 'DUEL DEFEAT',
    pvpReasonClearedWin: 'You cleared your spirit board first!',
    pvpReasonClearedLose: 'Your rival cleared their board first.',
    pvpReasonTimerWin: 'You outlasted your rival’s ritual timer!',
    pvpReasonTimerLose: 'Your ritual survival timer ran out first.',
    pvpReasonTrayWin: 'Your rival’s 7-slot altar tray overflowed!',
    pvpReasonTrayLose: 'Your 7-slot altar tray filled up before your rival’s.',
    pvpReasonForfeitWin: 'Your rival surrendered or disconnected.',
    pvpReasonForfeitLose: 'You surrendered the spirit duel.',
    pvpTilesSentStat: 'Tiles Sent',
    pvpPlayAgainBtn: 'Find New Match',
    pvpOffline: 'Offline — Connect to the internet to play live PvP.',
    pvpMatchmakeError: 'Could not start matchmaking right now. Please try again.',
    pvpSyncError: 'Live duel connection interrupted. Check your network.',
    pvpInvalidCode: 'Enter a valid 4–8 character room code.',
    pvpRoomNotFound: 'Room code not found. Double-check the code with your friend.',
    pvpRoomFull: 'That duel room has already started or closed.',
    pvpCannotJoinSelf: 'You cannot join your own room.',
    powerIncenseToast: 'Ritual Candles! Cursed timers frozen for 4.5s.',
    powerLanternToast: 'Spirit Lantern! Combo +1.5s & Shadow peek active.',
    powerKrisMirageToast: 'Sacred Kris! Shattered a Mirage decoy.',
    powerKrisUnbindToast: 'Sacred Kris! Cut through a curse seal.',
    powerKumanToast: 'Kuman Thong Blessing! +{coins} Spirit Coins',
    tilePowersTitle: 'Signature Spirit Tile Powers',
    tilePowersSub: 'Matching 3 of these special tiles triggers instant ritual effects:',
    tilePowerLotusDesc: 'Holy Seal wave: snaps a Sai Sin thread or reveals Shadow mist.',
    tilePowerIncenseDesc: 'Freezes all Cursed tile countdowns on the board for 4.5s.',
    tilePowerLanternDesc: 'Extends Combo window +1.5s and reveals hidden Shadow tiles for 2.5s.',
    tilePowerKrisDesc: 'Shatters 1 Mirage decoy, or snaps a Sai Sin lock / reveals a Shadow tile.',
    tilePowerKumanDesc: 'Drops +2 Spirit Coins per match (+3 during Overdrive Fever).',
    bossCurseGaugeLabel: 'Curse',
    bossCurseImminent: 'INCOMING!',
    bossPracticeBanner: '',
    bossPracticeBtn: '',
    bossPracticeSub: '',
    bossPracticeCompleteTitle: '',
    bossPracticeCompleteSub: '',
    bossChallengeRealBtn: '',
    bossRefundNotice: '',
    dailyHeartRestoredNotice: 'Daily Shrine Blessing: +1 ♥ Restored!',
    blessingModalTitle: 'Shrine Blessing',
    blessingModalSub: 'Wave {wave} Cleared · Choose 1 strategic blessing for this Endless run',
    blessingPickHint: 'Take your time — no timer',
    blessingActiveTitle: 'Active Blessings',
    blessingStackTag: 'x{count}',
    blessings: {
      waveRewind: {
        name: 'Ritual Recall',
        desc: 'Gain +1 free Rewind charge now and +1 every 2 waves cleared.',
        shortTag: '+Rewind',
      },
      comboExtend: {
        name: 'Swift Chant',
        desc: 'Combo chain window lasts +1.5s longer for easier Fever streaks.',
        shortTag: '+1.5s Combo',
      },
      autoSnap: {
        name: 'Sacred Thread Cutter',
        desc: 'Every 2nd match snaps 1 Sai Sin lock or reveals 1 Shadow tile.',
        shortTag: 'Auto Snap',
      },
      doubleGold: {
        name: 'Golden Offering',
        desc: 'Doubles wave-clear Spirit Gold & Kuman Thong coin drops.',
        shortTag: '2x Gold',
      },
      mirrorSight: {
        name: 'Mirror Sight',
        desc: 'Automatically shatters all Mirage decoys at the start of each wave.',
        shortTag: 'No Mirage',
      },
      pocketSanctuary: {
        name: 'Sanctuary Pouch',
        desc: 'Gain +1 free Spirit Pocket use now and at the start of every wave.',
        shortTag: '+Pocket/Wave',
      },
    },
    tabBestiary: 'Bestiary',
    tabAmulets: 'Amulets',
    amuletEquippedSlots: 'Equipped ({count}/2)',
    amuletEquipBtn: 'Equip',
    amuletEquippedTag: 'Equipped',
    amuletUnequipBtn: 'Unequip',
    amuletBuyBtn: 'Unlock ({cost} Coins)',
    amuletMilestoneLabel: 'Free Unlock: {cur}/{target}',
    amuletUnlockedToast: 'Amulet Unlocked: {name}!',
    amuletMaxEquippedToast: 'You can equip up to 2 Amulets. Unequip one first.',
    amuletMenuEmpty: 'Equip up to 2 Amulets',
    amuletFreePocketTag: 'Free',
    masteryTierLabel: 'Tier {tier}',
    masteryMaxTag: 'Mastered',
    amulets: {
      takrutSpeed: {
        name: 'Takrut of Swiftness',
        desc: 'Extends Combo timer window by +1.2s in all solo modes.',
        milestoneHint: 'Banish 15 total triplets',
      },
      monkRosary: {
        name: 'Monk’s Prayer Rosary',
        desc: 'Pink Lotus & Sacred Yant Holy Seal snaps 2 Sai Sin or reveals 3 Shadows.',
        milestoneHint: 'Banish 10 Pink Lotus/Yant triplets',
      },
      goldenKuman: {
        name: 'Golden Kuman Pendant',
        desc: 'Grants +25% bonus Spirit Coins on Campaign, Daily & Endless clears.',
        milestoneHint: 'Banish 8 Kuman Thong triplets',
      },
      mirrorWard: {
        name: 'Mirror Ward Talisman',
        desc: 'Highlights Mirage decoys and auto-shatters the 1st Mirage each stage.',
        milestoneHint: 'Banish 8 Mirror/Krasue triplets',
      },
      candleRelic: {
        name: 'Sacred Beeswax Candle',
        desc: 'Starts Campaign & Daily stages with +5s extra ritual time.',
        milestoneHint: 'Banish 25 total triplets',
      },
      spiritPouch: {
        name: 'Monastic Relic Pouch',
        desc: 'Grants 1 free Spirit Pocket use every stage without using inventory.',
        milestoneHint: 'Banish 20 total triplets',
      },
    },
    pvpDeflectBanner: 'DEFLECTED! Sent +3 Counter back to Rival!',
    pvpIncomingTelegraphLabel: 'INCOMING +{count} {tile}!',
    pvpIncomingTelegraphHint: 'Match 3 now to DEFLECT!',
    pvpCurseMirageTag: 'MIRAGE',
    pvpCurseCountdownTag: 'CURSED',
    pvpBotBtn: 'Duel Spirit Rival Bot (Instant · 0 ♥)',
    pvpBotDesc: 'Instant 1v1 duel vs AI Spirit Rival · +{coins} Coins on win',
    pvpSummonBotBtn: 'Summon Spirit Rival Bot Now',
    pvpBotName: 'Spirit Rival',
    pvpBotTag: 'AI Bot',
    pvpBotRewardLabel: '+{coins} Coins (Bot Duel)',
    tutorialStartBtn: 'Interactive Tutorial',
    tutorialReplayBtn: 'Replay Tutorial',
    tutorialSkipBtn: 'Skip',
    tutorialBackBtn: 'Back',
    tutorialNextBtn: 'Next',
    tutorialFinishBtn: 'Enter Shrine',
    tutorialStepLabel: 'Step {cur} / {total}',
    tutorialStep1Title: 'Banish 3 Matching Spirits',
    tutorialStep1Desc: 'Tap bright, uncovered tiles to place them into your 7-slot Altar Tray. Match 3 identical spirits to banish them before the tray fills up!',
    tutorialStep1Hint: 'Try it now: tap the 3 glowing Pink Lotus tiles below.',
    tutorialStep1Done: 'Curse banished! You’re ready for the deeper secrets.',
    tutorialStep1TrayLabel: 'Mini Altar Tray',
    tutorialStep2Title: 'Signature Spirit Tile Powers',
    tutorialStep2Desc: 'Five special tiles trigger bonus magic whenever you banish a triplet—prioritize them when curses close in!',
    tutorialStep3Title: 'Shrine Hazards & Combo Flow',
    tutorialStep3Desc: 'As stages progress, watch out for Sai Sin locks, hidden Shadow mist, ticking red Cursed fuses, and cracked Mirage decoys.',
    tutorialStep3BossTip: 'Chain matches quickly to build Combos! Every 3 combos restores +3s on timed stages, x5+ ignites Overdrive Fever, and matching Sacred Kris or Pink Lotus clears active board hazards.',
    tutorialStep4Title: 'Thai Amulets & Relaxing Endless Mode',
    tutorialStep4Desc: 'Banishing spirits unlocks passive Thai Amulets—equip up to 2 in the Amulets menu for permanent perks.',
    tutorialStep4EndlessTip: 'Endless Mode (0 ♥) has NO timer—think strategically at your own pace and draft 1 of 3 Shrine Blessings every 2 waves!',
    tutorialStep5Title: 'PvP Counter-Deflect & Daily Heart',
    tutorialStep5Desc: 'In PvP 1v1, incoming enemy attacks warn you for 1.8s—complete a Match-3 in time to DEFLECT and bounce +3 tiles back! x3+ combos attach Mirage/Cursed traps, or duel the Instant Spirit Bot anytime.',
    tutorialStep5DailyTip: 'Daily Cursed Shrine restores +1 ♥ when cleared below max hearts, and Endless / PvP require 0 ♥!',
    items: {
      rewind: {
        name: 'Rewind',
        desc: 'Returns the last placed tile from your altar tray back onto the board.',
        tag: 'Relic Tool',
      },
      shuffle: {
        name: 'Spirit Wind',
        desc: 'Swirls remaining board tiles into fresh positions and clears Mirage illusions.',
        tag: 'Relic Tool',
      },
      thirdEye: {
        name: 'Third Eye',
        desc: 'Automatically finds and banishes 3 matching spirit tiles at once.',
        tag: 'Relic Tool',
      },
      pocket: {
        name: 'Spirit Pocket',
        desc: 'Holds 1 awkward tile from your altar tray aside until you recall it.',
        tag: 'Relic Tool',
      },
      potion: {
        name: 'Sacred Herb Potion',
        desc: 'Consecrated green elixir brewed from temple herbs. Restores 1 Heart when used from Inventory.',
        tag: 'Heals +1 ♥',
      },
      highPotion: {
        name: 'Moonlight High Potion',
        desc: 'Rare violet full-moon elixir. Restores up to 3 Hearts (full recovery) when used from Inventory.',
        tag: 'Heals +3 ♥',
      },
    },
    dangerWarning: 'Altar nearly full',
    tiles: {
      krasue: 'Krasue',
      phitakhon: 'Phi Ta Khon',
      kuman: 'Kuman Thong',
      sanphraphum: 'Spirit House',
      yant: 'Sacred Yant',
      lotus: 'Pink Lotus',
      incense: 'Ritual Candles',
      lantern: 'Spirit Lantern',
      mirror: 'Cursed Mirror',
      kris: 'Sacred Kris',
      betel: 'Betel Offering',
      crow: 'Blood-Moon Crow',
    },
    spiritLore: {
      krasue: {
        title: 'Krasue (กระสือ)',
        danger: 'Class S · Roaming Apparition',
        lore: 'An emerald-glowing nocturnal spirit drifting through the shrine. In deeper stages, uncovered Krasue tiles roam and swap spots every few seconds.',
      },
      phitakhon: {
        title: 'Phi Ta Khon (ผีตาโขน)',
        danger: 'Class A · Trickster Spirit',
        lore: 'Vibrant purple-and-gold festival spirit mask of Dan Sai. Known for mischievous laughter echoing through moonlit courtyards.',
      },
      kuman: {
        title: 'Kuman Thong (กุมารทอง)',
        danger: 'Power · +2 Coins / Match',
        lore: 'A radiant golden guardian child bound by ancient ritual. Banishing 3 Kuman Thong tiles grants +2 Spirit Coins (+3 during Fever) right in the stage.',
      },
      sanphraphum: {
        title: 'Spirit House (ศาลพระภูมิ)',
        danger: 'Sanctuary · Land Guardian',
        lore: 'Warm tangerine miniature spirit shrine watching over ancestral ground. A shy little spirit peeks from its glowing golden doorway.',
      },
      yant: {
        title: 'Sacred Yant (ผ้ายันต์)',
        danger: 'Power · Holy Seal Wave',
        lore: 'Sacred cream-gold parchment talisman bearing a crimson Unalome seal. Banishing 3 Sacred Yants releases a Holy Seal wave that snaps Sai Sin locks or lifts Shadow mist.',
      },
      lotus: {
        title: 'Pink Lotus (ดอกบัวชมพู)',
        danger: 'Power · Holy Water Wave',
        lore: 'Radiant sakura-pink lotus offered to calm vengeful spirits. Banishing 3 Pink Lotuses triggers a Holy Seal wave clearing Sai Sin locks or Shadow mist.',
      },
      incense: {
        title: 'Ritual Candles (เทียนอาคม)',
        danger: 'Power · Freeze Curses 4.5s',
        lore: 'Three crimson ritual candles burning with golden flames. Matching 3 pauses all ticking Cursed tile fuses on the board for 4.5 seconds.',
      },
      lantern: {
        title: 'Spirit Lantern (โคมวิญญาณ)',
        danger: 'Power · +1.5s Combo & Peek',
        lore: 'Electric aqua-cyan temple lantern that lights up cursed corridors. Matching 3 extends your Combo window +1.5s and reveals hidden Shadow tiles for 2.5s.',
      },
      mirror: {
        title: 'Cursed Mirror (กระจกต้องสาป)',
        danger: 'Class S · Mirage Relic',
        lore: 'Sapphire-framed heirloom mirror showing reflections that aren’t yours. Can disguise board tiles as Mirage decoys until shattered by a tap.',
      },
      kris: {
        title: 'Sacred Kris (มีดหมอ)',
        danger: 'Power · Shatter Mirage / Cut Seal',
        lore: 'Gleaming silver wavy exorcism blade with a ruby-set golden guard. Matching 3 shatters 1 Mirage decoy immediately, or cuts through a Sai Sin lock or Shadow shroud.',
      },
      betel: {
        title: 'Betel Offering (หมากพลู)',
        danger: 'Offering · Ancestral Tray',
        lore: 'Bright green heart-shaped betel leaf paired with crimson and orange betel nuts left at banyan shrines to appease elder spirits at midnight.',
      },
      crow: {
        title: 'Blood-Moon Crow (อีกาจันทร์เลือด)',
        danger: 'Omen · Harbinger',
        lore: 'Midnight crow with a golden beak silhouetted against a blazing scarlet moon. Its cry beneath the blood moon signals a looming ritual countdown.',
      },
    },
    levelNames: [
      'Abandoned Gate',
      'Banyan Shadows',
      'Whispering Candles',
      'Sunken Courtyard',
      'Mist of the Crematorium',
      'Silent Spirit House',
      'Lantern Procession',
      'Sacred Thread Hall',
      'Weeping Lotus Pond',
      'Hall of Cracked Mirrors',
      'Midnight Bell Tower',
      'Forgotten Reliquary',
    ],
    bossNames: [
      'Awakening of Krasue',
      'Festival of Phi Ta Khon',
      'Oath of the Cursed Mirror',
      'Eclipse of the Three Realms',
      'Sovereign of the Midnight Shrine',
    ],
  },
  th: {
    appTitle: 'ไพ่ผีไทย',
    appSubtitle: 'คำสาปสามภพ · Spirit Tiles',
    playBtn: 'เล่น',
    playContinue: 'ดำเนินพิธีต่อ',
    playStart: 'เริ่มพิธีกรรม',
    selectModeTitle: 'เลือกโหมดการเล่น',
    selectModeSub: 'เลือกเส้นทางเข้าสู่แดนอาถรรพ์',
    modeCampaignTitle: 'เนื้อเรื่อง',
    modeCampaignDesc: 'ออกเดินทางผ่านดินแดนอาถรรพ์ตามแผนที่ด่าน เคลียร์ฉากและสะสมให้ครบ 3 ดาวเพื่อเปิดหีบของขลังประจำบท',
    modeEndlessTitle: 'ไร้สิ้นสุด',
    modeEndlessDesc: 'โหมดผ่อนคลายไร้เวลาจับและใช้ 0 หัวใจ เลือกพรศาลเจ้าทุก 2 เวฟ พร้อมฟาร์มเหรียญอาคมและไอเทมได้ตามจังหวะของคุณ',
    modeChallengeTitle: 'ชาเลนจ์รายวัน',
    modeChallengeDesc: 'ด่านอาถรรพ์รายวันกระดานเดียวกันทั่วโลก ทำเวลาให้ไวที่สุดเพื่อติดอันดับ และฟื้นฟูหัวใจ +1 ♥ เมื่อผ่านด่าน',
    modePvpTitle: 'ประลอง PvP',
    modePvpDesc: 'ดวลสด 1v1 บนกระดานเดียวกัน จับคู่ 3 เพื่อส่งไพ่คำสาปให้คู่แข่ง หรือจับคู่ให้ทันเพื่อสะท้อนการโจมตีกลับ',
    replayStage: 'เล่นซ้ำด่านนี้',
    nextStage: 'ด่านถัดไป',
    backToMap: 'กลับสู่แผนที่',
    movingToStage: 'กำลังเดินทางสู่ด่าน {level}...',
    enterStageNow: 'เข้าด่านทันที',
    signInGoogle: 'เข้าสู่ระบบด้วย Google',
    signOut: 'ออกจากระบบ',
    signedInAs: 'เข้าสู่ระบบแล้ว',
    authGateTitle: 'ต้องเข้าสู่ระบบด้วย Google',
    authGateDesc: 'กรุณาเข้าสู่ระบบด้วยบัญชี Google เพื่อเล่นเกม ความคืบหน้า เหรียญอาคม หัวใจ และไอเทมทั้งหมดจะถูกซิงค์ไว้บนคลาวด์แยกตามบัญชี',
    authChecking: 'กำลังตรวจสอบผนึกวิญญาณ...',
    authSyncing: 'กำลังซิงค์ข้อมูลจากคลาวด์...',
    loadingAssets: 'กำลังโหลดภาพในเกม...',
    authSyncFailedTitle: 'ซิงค์ข้อมูลคลาวด์ไม่สำเร็จ',
    authSyncFailedDesc: 'ไม่สามารถโหลดเซฟคลาวด์ได้ในขณะนี้ โปรดตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่',
    retrySync: 'ลองซิงค์อีกครั้ง',
    signInFailed: 'การเข้าสู่ระบบด้วย Google ถูกยกเลิกหรือถูกบล็อก กรุณาลองใหม่อีกครั้ง',
    signInOffline: 'กรุณาเชื่อมต่ออินเทอร์เน็ตเพื่อเข้าสู่ระบบด้วย Google',
    firebaseNotReady: 'ระบบยืนยันตัวตนคลาวด์ยังไม่พร้อมใช้งานในขณะนี้',
    leaderboard: 'อันดับ',
    settings: 'ตั้งค่า',
    howToPlay: 'วิธีเล่น',
    compendium: 'สมุดขลัง',
    compendiumSub: 'บันทึกวิญญาณและของขลังที่ปราบได้ระหว่างพิธีกรรม',
    chapterMap: 'แผนที่ด่าน',
    chapterMapSub: 'สะสมดาวครบ 15 ดวงต่อบทเพื่อเปิดหีบของขลัง',
    dailyShrine: 'ด่านอาถรรพ์รายวัน',
    dailyShrineSub: 'กระดานท้าประลองประจำวัน',
    dailyModeShort: 'รายวัน',
    dailyModeDesc: 'กระดานพิเศษ',
    dailyBestLabel: 'สถิติวันนี้',
    dailyBannerLabel: 'ศาลอาถรรพ์รายวัน',
    dailyVictoryTitle: 'ปลดคำสาปรายวันสำเร็จ',
    dailyClearTimeStat: 'เวลาที่ใช้',
    installApp: 'ติดตั้งแอป',
    installIOS: 'ติดตั้งบน iOS',
    iosInstallTitle: 'เพิ่มไปยังหน้าจอโฮม',
    iosInstallStep1: 'แตะปุ่ม "แชร์" (Share) ที่แถบด้านล่างของ Safari',
    iosInstallStep2: 'เลื่อนลงแล้วแตะ "เพิ่มไปยังหน้าจอโฮม"',
    close: 'ปิด',
    level: 'ด่านที่',
    bestLevel: 'สูงสุด',
    tilesLeft: 'เหลือ',
    bossLevel: 'ด่านบอสคำสาป',
    menu: 'เมนู',
    retry: 'ลองอีกครั้ง',
    nextLevel: 'ด่านถัดไป',
    music: 'ดนตรี',
    sfx: 'เสียงเอฟเฟกต์',
    language: 'ภาษา',
    on: 'เปิด',
    off: 'ปิด',
    rewind: 'ย้อนเวลา',
    rewindDesc: 'คืนไพ่ใบล่าสุดจากแท่นกลับสู่กระดาน',
    spiritWind: 'ลมวิญญาณ',
    spiritWindDesc: 'สลับตำแหน่งไพ่ทั้งหมดที่เหลือบนกระดาน',
    thirdEye: 'ตาทิพย์',
    thirdEyeDesc: 'จับคู่ทำลายไพ่ที่เหมือนกัน 3 ใบอัตโนมัติ',
    spiritPocket: 'ช่องเก็บ',
    spiritPocketDesc: 'ดึงไพ่ 1 ใบจากแท่นมาพักไว้ชั่วคราว แล้วแตะเพื่อเรียกคืน',
    pocketReleaseHint: 'เรียกคืน',
    saiSinTitle: 'ไพ่พันสายสิญจน์',
    saiSinDesc: 'เคลียร์ไพ่ที่อยู่ติดกันในชั้นเดียวกันเพื่อคลายสายสิญจน์',
    shadowTitle: 'ไพ่เงามืด',
    shadowDesc: 'ถูกปกคลุมด้วยหมอกมืดจนกว่าจะเปิดสู่ชั้นบนสุด',
    cursedTitle: 'ไพ่ต้องสาป',
    cursedDesc: 'รีบหยิบไพ่ต้องสาปสีแดงก่อนเวลาจะหมด มิฉะนั้นหมอกมืดจะปะทุ!',
    cursedEruptToast: 'คำสาปปะทุ! หมอกมืดเข้าปกคลุมไพ่ข้างเคียง',
    krasueRoamToast: 'กระสือล่องลอยย้ายตำแหน่งบนกระดาน...',
    holySealToast: 'พลังมนตรา! คลื่นแสงศักดิ์สิทธิ์ทำลายคำสาป',
    mirageShatterToast: 'ทำลายภาพลวงตา! เผยโฉมวิญญาณที่แท้จริง',
    feverToast: 'อาคมเดือด! +1 วิ และสะบั้นสายสิญจน์อัตโนมัติ',
    comboTimeToast: 'คอมโบ x{combo}! ฟื้นเวลา +3 วินาที',
    feverLabel: 'อาคมเดือด',
    bossKrasueSkill: 'หมอกโลหิต: คลุมไพ่ทุก 12 วิ (กันได้ด้วยคอมโบ x4+)',
    bossPhiTaKhonSkill: 'ผีตาโขนป่วนพิธี: สลับไพ่ทุก 13 วิ',
    bossMirrorSkill: 'ภาพลวงตา: ซ่อนไพ่จริงไว้ในกระจกต้องสาป',
    bossAttackKrasue: 'กระสือปล่อยหมอกโลหิต!',
    bossAttackPhiTaKhon: 'ผีตาโขนสลับไพ่บนศาล!',
    bossAttackMirror: 'กระจกต้องสาปร่ายภาพลวงตา!',
    bossPhaseEnraged: 'บอสคลั่ง',
    bossPhaseWeakening: 'กำลังอ่อนแรง',
    victoryTitle: 'ปลดคำสาปสำเร็จ',
    victoryBossTitle: 'ปราบวิญญาณบอสสำเร็จ',
    victorySub: 'ความเงียบสงบกลับคืนสู่ศาลเจ้าอีกครั้ง',
    starsLabel: 'ระดับความสำเร็จ',
    youDiedHeadline: 'YOU DIED!',
    gameOverTitle: 'แท่นบูชาเต็ม',
    gameOverSub: 'ไพ่ครบ 7 ช่องแล้วโดยไม่สามารถจับคู่ 3 ใบได้',
    lbTitle: 'ทำเนียบผู้ปราบผี',
    lbTabAllTime: 'ทำเนียบ Top 50',
    lbTabDaily: 'รายวันวันนี้',
    lbRank: 'อันดับ',
    lbPlayer: 'ผู้เล่น',
    lbStars: 'ดาวสะสม',
    lbTime: 'เวลา',
    lbEmpty: 'ยังไม่มีรายชื่อในทำเนียบ เข้าสู่ระบบเพื่อชิงอันดับ 1',
    lbDailyEmpty: 'ยังไม่มีสถิติรายวันวันนี้ เข้าสู่ระบบเพื่อชิงอันดับ 1!',
    lbOffline: 'ออฟไลน์ — เชื่อมต่ออินเทอร์เน็ตเพื่อดูอันดับโลก',
    lbLoading: 'กำลังอัญเชิญรายชื่อ...',
    lbYou: 'คุณ',
    banishedCountLabel: 'ปราบแล้ว',
    compendiumLocked: 'จับคู่ทำลายวิญญาณนี้ 1 ครั้งเพื่อปลดล็อกตำนาน',
    chapterPrefix: 'บทที่',
    chapterStarsReq: 'หีบ 15★',
    claimChest: 'เปิดหีบของขลัง',
    chestClaimed: 'รับแล้ว',
    chestRewardToast: '+40 เหรียญอาคม และของขลังอย่างละ +1!',
    lockedLevel: 'ล็อก',
    chapterNames: [
      'วัดร้างกลางดึก',
      'ป่าไทรต้องห้าม',
      'เมรุเก่าในหมอก',
      'ศาลาราตรีอาถรรพ์',
      'จันทรุปราคาสามภพ',
      'สวรรค์ชั้นฟ้า',
      'แดนยมโลกอาถรรพ์',
    ],
    stagePreviewTiles: 'จำนวนไพ่',
    stagePreviewTime: 'เวลาด่าน',
    stagePreviewReward: 'เหรียญอาคม',
    stagePreviewHazards: 'อาถรรพ์ในด่าน',
    stagePreviewNoHazards: 'กระดานปกติ · ไม่มีคำสาป',
    stagePreviewPossibleDrops: 'ไอเทมที่มีโอกาสดรอป',
    stagePreviewMilestoneBonus: 'ด่านโบนัส · โอกาสดรอป +6%',
    stagePreviewNotCleared: 'ยังไม่เคยผ่านด่าน',
    stagePreviewMastered: 'พิชิตครบ 3 / 3 ดาว',
    stagePreviewPlay: 'เริ่มด่านนี้',
    hazardSaiSin: 'สายสิญจน์',
    hazardCursed: 'ไพ่ต้องสาป',
    hazardShadow: 'หมอกเงามืด',
    hazardMirage: 'ภาพลวงตา',
    hazardKrasue: 'กระสือสลับไพ่',
    ghostBadge: 'ตราวิญญาณ',
    displayName: 'ชื่อผู้เล่น',
    saveProfile: 'บันทึกโปรไฟล์',
    saved: 'บันทึกแล้ว',
    syncing: 'กำลังซิงค์...',
    progressMerged: 'ซิงค์ความคืบหน้าคลาวด์แล้ว!',
    updateBanner: 'มีอัปเดตใหม่พร้อมใช้งาน — แตะเพื่อรีเฟรช',
    offlineBanner: 'ออฟไลน์ — การซิงค์คลาวด์หยุดชั่วคราวจนกว่าจะเชื่อมต่อใหม่',
    forceUpdateTitle: 'จำเป็นต้องอัปเดตเกม',
    forceUpdateDesc: 'มีไพ่ผีไทยเวอร์ชันใหม่พร้อมใช้งานแล้ว กรุณาอัปเดตตอนนี้เพื่อเล่นต่อ',
    forceUpdateButton: 'อัปเดตทันที',
    updatingLabel: 'กำลังอัปเดต...',
    checkingUpdateLabel: 'กำลังตรวจสอบ...',
    rule1: 'แตะไพ่ผีที่สว่างและไม่ถูกทับเพื่อส่งลงสู่แท่นบูชา 7 ช่องด้านล่าง',
    rule2: 'เรียงไพ่เหมือนกัน 3 ใบเพื่อปราบวิญญาณ หากจับคู่ดอกบัวชมพูหรือผ้ายันต์จะปล่อยคลื่นมนตราช่วยคลายสายสิญจน์หรือเปิดหมอกมืด',
    rule3: 'รีบเก็บไพ่ต้องสาปสีแดงก่อนเวลาจะหมด และแตะไพ่กระจกลวงตา 1 ครั้งเพื่อทำลายภาพลวงตา',
    rule4: 'ใช้ช่องเก็บวิญญาณข้างแท่นบูชาเพื่อพักไพ่ที่ไม่เข้าพวกไว้ชั่วคราว 1 ใบ',
    rule5: 'จับคู่ต่อเนื่องเพื่อสะสมคอมโบ! ทุกๆ 3 คอมโบ (x3, x6, x9...) ฟื้นเวลา +3 วินาที และ x5+ เข้าสู่อาคมเดือด',
    rule6: 'ระดับความท้าทายจะค่อยๆ เพิ่มขึ้นอย่างเป็นธรรมชาติ พร้อมด่านพักจังหวะทุกๆ 5 ด่านและโบนัสเหรียญอาคมพิเศษ',
    rule7: 'เคลียร์ด่านให้ทันก่อนเทียนพิธีดับเพื่อรับดาว เหรียญอาคม และลุ้นดรอปไอเทม หากพลาดจะเสีย 1 หัวใจ (ฟื้นฟูทุก 30 นาที) ใช้ยาฟื้นหัวใจในคลังและซื้อขายกับผู้เล่นอื่นได้ที่ตลาดอาคม!',
    timeUrgent: 'เร่งมือ!',
    timeoutTitle: 'หมดเวลาพิธี',
    timeoutSub: 'เทียนพิธีดับลงก่อนจะปราบวิญญาณทั้งหมดสำเร็จ',
    timeRemainingStat: 'เวลาที่เหลือ',
    maxComboStat: 'คอมโบสูงสุด',
    comboFast: 'ว่องไว!',
    comboBlazing: 'ต่อเนื่อง!',
    comboFurious: 'สะบั้นคำสาป!',
    comboMythic: 'อาคมเดือด!',
    bossDrainLabel: 'ดูดเวลา',
    bossFrozenLabel: 'ผนึกแช่แข็ง',
    bossProtectedTag: 'แช่แข็งคอมโบ',
    bossIntroTip: '',
    spiritCoinsLabel: 'เหรียญอาคม',
    notEnoughCoinsTitle: 'เหรียญอาคมไม่เพียงพอ',
    notEnoughCoinsDesc: 'เคลียร์ด่านในแผนที่ โหมดไร้ที่สิ้นสุด หรือด่านรายวันเพื่อสะสมเหรียญอาคมเพิ่มเติม!',
    openChapters: 'เปิดแผนที่ด่าน',
    heartsLabel: 'หัวใจ',
    nextHeartIn: 'หัวใจถัดไปใน',
    heartsFull: 'หัวใจเต็มแล้ว',
    outOfHeartsTitle: 'หัวใจหมดแล้ว',
    outOfHeartsDesc: 'คุณเหลือหัวใจ 0 ดวง รอหัวใจฟื้นฟู (ทุก 30 นาที) หรือดื่มน้ำยาฟื้นหัวใจจากคลังไอเทม',
    heartLostNotice: 'เสีย 1 หัวใจ · เหลือ {hearts}/3 ดวง',
    usePotionBtn: 'ดื่มยาสมุนไพรศักดิ์สิทธิ์ (+1 ♥)',
    useHighPotionBtn: 'ดื่มมหาโอสถจันทรา (+3 ♥)',
    leaveMatchTitle: 'ออกจากด่านนี้หรือไม่?',
    leaveMatchHeartWarn: 'คุณแน่ใจหรือไม่ว่าต้องการออกจากด่าน? หากออกกลางคันจะเสียหัวใจ 1 ♥ ({hearts}/{max} → {next}/{max})',
    leaveMatchEndlessDesc: 'คุณต้องการออกจากโหมดไร้ที่สิ้นสุดหรือไม่? จะไม่เสียหัวใจ ♥',
    leaveMatchEndlessGoldDesc: 'ต้องการออกจากโหมดไร้ที่สิ้นสุดและรับ +{gold} เหรียญอาคมตอนนี้หรือไม่? จะไม่เสียหัวใจ ♥',
    leaveMatchStayBtn: 'เล่นต่อ',
    leaveMatchConfirmHeartBtn: 'ออก (เสีย 1 ♥)',
    leaveMatchConfirmFreeBtn: 'ออกจากโหมด',
    endlessMode: 'โหมดไร้ที่สิ้นสุด',
    endlessModeSub: 'ไม่ใช้ ♥ · ไม่มีเวลา · เล่นชิลล์วางแผน',
    endlessModeShort: 'ไร้ที่สิ้นสุด',
    endlessModeDesc: '0 ♥ · ไม่จำกัดเวลา',
    endlessNoHeartsTag: 'ไม่ใช้ ♥ · ผ่อนคลาย · ไม่จำกัดเวลา',
    endlessRelaxTag: 'ผ่อนคลาย · ไม่จำกัดเวลา',
    endlessFinishBtn: 'จบและรับรางวัล',
    endlessFinishConfirm: 'จบรอบและรับเหรียญเลยไหม?',
    endlessWaveLabel: 'ระลอก',
    endlessGoldLabel: 'เหรียญอาคมที่ฟาร์มได้',
    endlessSurvivedStat: 'เวลาที่เล่น',
    endlessMatchesStat: 'จับคู่สำเร็จ',
    endlessWavesClearedStat: 'ผ่านแล้ว',
    endlessNoLootNotice: 'ดรอปได้ทุกไอเทมเมื่อผ่านแต่ละระลอก — เล่นได้ตามจังหวะของคุณโดยไม่มีเวลากดดัน',
    endlessSummaryTitle: 'จบพิธีโหมดไร้ที่สิ้นสุด',
    endlessSummarySub: 'วางแผนได้ตามสบายไร้เวลากดดัน ทุกการจับคู่และระลอกที่ผ่านจะมอบเหรียญอาคมและของขลัง',
    endlessWaveClearToast: 'ผ่านระลอกที่ {wave}! +{gold} เหรียญอาคม!',
    endlessPlayAgain: 'เล่นโหมดไร้ที่สิ้นสุดอีกครั้ง (0 ♥)',
    endlessTipTitle: 'เคล็ดลับ: เล่นชิลล์ฟาร์มเหรียญในโหมดไร้ที่สิ้นสุด',
    endlessTipDesc: 'โหมดไร้ที่สิ้นสุดไม่ใช้หัวใจและไม่จำกัดเวลา! ค่อยๆ วางแผนจับคู่เพื่อฟาร์มเหรียญอาคมและของดรอป หรือนำเหรียญไปซื้อน้ำยาในตลาดอาคม',
    playEndlessBtn: 'เล่นโหมดไร้ที่สิ้นสุด (0 ♥ · ไม่จำกัดเวลา)',
    endlessRule: 'โหมดไร้ที่สิ้นสุดไม่ใช้หัวใจและไม่มีเวลานับถอยหลัง! ค่อยๆ วางแผนจับคู่อย่างผ่อนคลาย เลือกพรศาลเจ้าทุก 2 ระลอก และฟาร์มเหรียญอาคมกับไอเทมไปใช้หรือซื้อน้ำยาในตลาดอาคม',
    inventory: 'คลังไอเทม',
    inventorySub: 'ของขลังและน้ำยาที่คุณครอบครอง · กดใช้น้ำยาเพื่อฟื้นฟูหัวใจหรือนำไปขายในตลาดอาคม',
    inventoryEmpty: 'ยังไม่มีไอเทมในคลัง ลองเคลียร์ด่านเพื่อสุ่มรับของดรอป!',
    droppedLoot: 'ไอเทมที่ดรอป',
    noLootDropped: 'ไม่มีไอเทมดรอปในรอบนี้',
    useItem: 'ใช้งาน',
    healPotionToast: 'ดื่มยาสมุนไพรศักดิ์สิทธิ์! ฟื้นฟู +1 หัวใจ',
    healHighPotionToast: 'ดื่มมหาโอสถจันทรา! ฟื้นฟูครบ 3 หัวใจ',
    ownedLabel: 'มีอยู่',
    market: 'ตลาดอาคม',
    marketBrowse: 'เลือกซื้อ',
    marketSell: 'ลงขาย',
    marketSortLowHigh: 'ราคา: ต่ำ → สูง',
    marketSortHighLow: 'ราคา: สูง → ต่ำ',
    marketPriceLabel: 'ราคา',
    marketCoinsUnit: 'เหรียญ',
    marketSetPrice: 'ตั้งราคาขาย (เหรียญอาคม)',
    marketSelectItem: 'เลือกไอเทมที่จะขาย',
    marketListBtn: 'วางขายในตลาด',
    marketBuyBtn: 'ซื้อเลย',
    marketCancelBtn: 'ยกเลิก',
    marketSellerLabel: 'ผู้ขาย',
    marketYourListing: 'สินค้าของคุณ',
    marketMyListings: 'รายการที่คุณกำลังขาย',
    marketEmpty: 'ยังไม่มีสินค้าวางขายในตลาดอาคมขณะนี้',
    marketNoSellItems: 'คุณยังไม่มีไอเทมในคลังสำหรับวางขาย',
    marketOffline: 'ออฟไลน์ — เชื่อมต่ออินเทอร์เน็ตเพื่อใช้งานตลาดอาคม',
    marketLoading: 'กำลังเปิดแผงตลาดอาคม...',
    marketBoughtToast: 'ซื้อ {item} สำเร็จในราคา {price} เหรียญอาคม!',
    marketListedToast: 'วางขาย {item} ในราคา {price} เหรียญอาคมแล้ว!',
    marketCancelledToast: 'ยกเลิกการขายและคืนไอเทมเข้าคลังแล้ว',
    marketSalesClaimedToast: 'ได้รับ +{coins} เหรียญอาคมจากการขาย {count} รายการ!',
    marketInvalidPrice: 'กรุณาระบุราคาตั้งแต่ 1 ถึง 99,999 เหรียญอาคม',
    marketNotEnoughCoins: 'เหรียญอาคมไม่เพียงพอสำหรับซื้อสินค้านี้',
    pvpTitle: 'ประลองอาคม PvP',
    pvpMenuSub: 'ไม่ใช้ ♥ · ดวลสด 1v1',
    pvpModeShort: 'ดวล PvP',
    pvpModeDesc: '0 ♥ · ดวลสด 1v1',
    pvpSubtitle: 'ดวลสดบนกระดานเดียวกันกับผู้เล่นอื่น! ทุกครั้งที่จับคู่ 3 ใบ จะส่งไพ่คำสาป 3 ใบไปโผล่ฝั่งคู่แข่งทันที',
    pvpRivalLabel: 'คู่แข่ง',
    pvpFindMatchBtn: 'จับคู่ต่อสู้อัตโนมัติ',
    pvpConnecting: 'กำลังเข้าคิว...',
    pvpWinRewardLabel: 'ผู้ชนะรับ +{coins} เหรียญ',
    pvpTimerTag: 'เวลาเอาชีวิตรอด {sec} วิ',
    pvpPrivateRoomTitle: 'ห้องประลองส่วนตัว',
    pvpCreateRoomBtn: 'สร้างห้อง',
    pvpRoomCodePlaceholder: 'กรอกรหัสห้อง 6 หลัก',
    pvpJoinRoomBtn: 'เข้าร่วม',
    pvpRulesTitle: 'กติกาโหมด PvP',
    pvpRule1: 'เมื่อจับคู่ไพ่ครบ 3 ใบ จะส่งไพ่คำสาป 3 ใบไปเพิ่มบนกระดานคู่แข่งทันที!',
    pvpRule2: 'ใครเคลียร์ไพ่บนกระดานหมดก่อนเป็นฝ่ายชนะทันที (ทั้งสองฝั่งเริ่มด้วยกระดานเหมือนกัน)',
    pvpRule3: 'จับคู่ 3 ใบช่วยต่อเวลา +2.5 วิ (คอมโบ x3 ได้เพิ่มอีก +2 วิ) ใครรอดเวลาได้นานกว่าหรือทำให้อีกฝั่งแท่นเต็มก่อนชนะ!',
    pvpSearchingTitle: 'กำลังค้นหาคู่แข่ง',
    pvpWaitingOpponent: 'กำลังจับคู่...',
    pvpShareCodeHint: 'ส่งรหัสนี้ให้เพื่อนเพื่อเริ่มดวลสดทันที:',
    pvpSearchingDesc: 'กำลังรอผู้ปราบผีอีกคนในระบบจับคู่ เมื่อพบคู่แข่งแล้วการประลองจะเริ่มโดยอัตโนมัติ',
    pvpCancelSearch: 'ยกเลิกการจับคู่',
    pvpCountdownTip: 'จับคู่ 3 ใบ เพื่อส่งไพ่ +3 ใบไปป่วนฝั่งคู่แข่งทันที!',
    pvpSurrenderBtn: 'ยอมแพ้',
    pvpSurrenderConfirm: 'ต้องการยอมแพ้การประลองนี้หรือไม่?',
    pvpSentBanner: 'ส่ง +3 {tile} ไปฝั่งคู่แข่ง! (+{sec} วิ)',
    pvpChargeBanner: 'ชาร์จคำสาป {cur}/{max} (+{sec} วิ)',
    pvpIncomingBanner: 'คู่แข่งส่ง +{count} {tile} มาฝั่งคุณ!',
    pvpSentShort: 'ส่งโจมตี',
    pvpChargeShort: 'ชาร์จ',
    pvpReceivedShort: 'รับโจมตี',
    pvpVictoryHeadline: 'ชนะการประลอง!',
    pvpDefeatHeadline: 'พ่ายแพ้การประลอง',
    pvpReasonClearedWin: 'คุณเคลียร์กระดานได้สำเร็จก่อนคู่แข่ง!',
    pvpReasonClearedLose: 'คู่แข่งเคลียร์กระดานได้สำเร็จก่อนคุณ',
    pvpReasonTimerWin: 'คุณเอาชีวิตรอดได้นานกว่าเวลาของคู่แข่ง!',
    pvpReasonTimerLose: 'เวลาพิธีของคุณหมดลงก่อนคู่แข่ง',
    pvpReasonTrayWin: 'แท่นบูชา 7 ช่องของคู่แข่งเต็มก่อน!',
    pvpReasonTrayLose: 'แท่นบูชา 7 ช่องของคุณเต็มก่อนคู่แข่ง',
    pvpReasonForfeitWin: 'คู่แข่งยอมแพ้หรือหลุดการเชื่อมต่อ',
    pvpReasonForfeitLose: 'คุณได้ยอมแพ้การประลองนี้',
    pvpTilesSentStat: 'ไพ่ที่ส่งไป',
    pvpPlayAgainBtn: 'ค้นหาคู่แข่งใหม่',
    pvpOffline: 'ออฟไลน์ — กรุณาเชื่อมต่ออินเทอร์เน็ตเพื่อเล่นโหมด PvP',
    pvpMatchmakeError: 'ไม่สามารถเริ่มระบบจับคู่ได้ในขณะนี้ กรุณาลองใหม่',
    pvpSyncError: 'การเชื่อมต่อการประลองขาดหาย โปรดตรวจสอบอินเทอร์เน็ต',
    pvpInvalidCode: 'กรุณากรอกรหัสห้อง 4–8 ตัวอักษรให้ถูกต้อง',
    pvpRoomNotFound: 'ไม่พบห้องประลองนี้ กรุณาตรวจสอบรหัสกับเพื่อนอีกครั้ง',
    pvpRoomFull: 'ห้องประลองนี้เริ่มเกมไปแล้วหรือถูกปิดแล้ว',
    pvpCannotJoinSelf: 'คุณไม่สามารถเข้าร่วมห้องของตัวเองได้',
    powerIncenseToast: 'เปลวเทียนอาคม! แช่แข็งเวลาไพ่ต้องสาป 4.5 วิ',
    powerLanternToast: 'โคมวิญญาณ! ต่อคอมโบ +1.5 วิ และส่องทะลุเงามืด',
    powerKrisMirageToast: 'มีดหมออาคม! ทำลายภาพลวงตา 1 ใบทันที',
    powerKrisUnbindToast: 'มีดหมออาคม! ตัดผนึกคำสาป 1 จุดสำเร็จ',
    powerKumanToast: 'โชคกุมารทอง! +{coins} เหรียญอาคม',
    tilePowersTitle: 'พลังพิเศษประจำไพ่ผีไทย',
    tilePowersSub: 'เมื่อจับคู่ 3 ใบของไพ่พิเศษเหล่านี้ จะปลดปล่อยอาคมเสริมทันที:',
    tilePowerLotusDesc: 'คลื่นมนตรา: ตัดสายสิญจน์ 1 เส้น หรือเปิดหมอกมืดบนกระดาน',
    tilePowerIncenseDesc: 'หยุดเวลาไพ่ต้องสาปสีแดงทุกใบไว้ชั่วคราว 4.5 วินาที',
    tilePowerLanternDesc: 'ต่อเวลาคอมโบ +1.5 วิ และส่องเห็นไพ่ใต้เงามืดนาน 2.5 วิ',
    tilePowerKrisDesc: 'ทำลายภาพลวงตา 1 ใบทันที หรือตัดสายสิญจน์/เปิดเงามืด 1 ใบ',
    tilePowerKumanDesc: 'รับโบนัส +2 เหรียญอาคมต่อครั้ง (+3 ระหว่างอาคมเดือด)',
    bossCurseGaugeLabel: 'คำสาป',
    bossCurseImminent: 'กำลังโจมตี!',
    bossPracticeBanner: '',
    bossPracticeBtn: '',
    bossPracticeSub: '',
    bossPracticeCompleteTitle: '',
    bossPracticeCompleteSub: '',
    bossChallengeRealBtn: '',
    bossRefundNotice: '',
    dailyHeartRestoredNotice: 'พรศาลรายวัน: ฟื้นฟู +1 ♥!',
    blessingModalTitle: 'พรศาลเจ้า',
    blessingModalSub: 'ผ่านระลอกที่ {wave} · เลือกพรกลยุทธ์ 1 อย่างสำหรับรอบนี้',
    blessingPickHint: 'เลือกได้ตามสบาย — ไม่จำกัดเวลา',
    blessingActiveTitle: 'พรที่ใช้งานอยู่',
    blessingStackTag: 'x{count}',
    blessings: {
      waveRewind: {
        name: 'มนต์ย้อนกาล',
        desc: 'รับสิทธิ์ย้อนเวลาฟรี +1 ครั้งทันที และเพิ่ม +1 ทุกๆ 2 ระลอก',
        shortTag: '+ย้อนเวลา',
      },
      comboExtend: {
        name: 'คาถารัวเร็ว',
        desc: 'ต่ออายุแถบคอมโบให้นานขึ้นอีก +1.5 วินาทีเพื่อเก็บอาคมเดือดง่ายขึ้น',
        shortTag: 'คอมโบ +1.5 วิ',
      },
      autoSnap: {
        name: 'มีดตัดสายสิญจน์',
        desc: 'ทุกๆ การจับคู่ครั้งที่ 2 จะตัดสายสิญจน์ 1 ใบหรือเปิดเงามืด 1 ใบ',
        shortTag: 'ตัดสายสิญจน์',
      },
      doubleGold: {
        name: 'พานทองคำ',
        desc: 'รับเหรียญผ่านระลอกและเหรียญกุมารทองเพิ่มเป็น 2 เท่า',
        shortTag: 'เหรียญ x2',
      },
      mirrorSight: {
        name: 'เนตรสลายมายา',
        desc: 'ทำลายภาพลวงตาทุกใบอัตโนมัติทันทีที่เริ่มระลอกใหม่',
        shortTag: 'ไร้ภาพลวงตา',
      },
      pocketSanctuary: {
        name: 'ย่ามศักดิ์สิทธิ์',
        desc: 'รับสิทธิ์ใช้ช่องเก็บฟรี +1 ครั้งทันที และรับเพิ่มทุกต้นระลอกใหม่',
        shortTag: '+ช่องเก็บ/ระลอก',
      },
    },
    tabBestiary: 'ตำนานผี',
    tabAmulets: 'เครื่องราง',
    amuletEquippedSlots: 'สวมใส่ ({count}/2)',
    amuletEquipBtn: 'สวมใส่',
    amuletEquippedTag: 'สวมใส่อยู่',
    amuletUnequipBtn: 'ถอดออก',
    amuletBuyBtn: 'ปลดล็อก ({cost} เหรียญ)',
    amuletMilestoneLabel: 'ปลดฟรี: {cur}/{target}',
    amuletUnlockedToast: 'ปลดล็อกเครื่องราง: {name}!',
    amuletMaxEquippedToast: 'สวมใส่ได้สูงสุด 2 ชิ้น กรุณาถอดชิ้นเดิมออกก่อน',
    amuletMenuEmpty: 'สวมใส่เครื่องรางได้สูงสุด 2 ชิ้น',
    amuletFreePocketTag: 'ฟรี',
    masteryTierLabel: 'ขั้น {tier}',
    masteryMaxTag: 'เชี่ยวชาญสูงสุด',
    amulets: {
      takrutSpeed: {
        name: 'ตะกรุดว่องไว',
        desc: 'ยืดเวลาแถบคอมโบเพิ่มขึ้น +1.2 วินาทีในโหมดเล่นเดี่ยวทั้งหมด',
        milestoneHint: 'ปราบวิญญาณสะสมครบ 15 ชุด',
      },
      monkRosary: {
        name: 'ลูกประคำพระอาจารย์',
        desc: 'พลังดอกบัวชมพู/ผ้ายันต์จะตัดสายสิญจน์ 2 ใบ หรือเปิดเงามืด 3 ใบ',
        milestoneHint: 'ปราบดอกบัวชมพู/ผ้ายันต์ครบ 10 ชุด',
      },
      goldenKuman: {
        name: 'จี้กุมารทองคำ',
        desc: 'เพิ่มโบนัสเหรียญอาคม +25% จากด่านหลัก ด่านรายวัน และโหมดไร้ที่สิ้นสุด',
        milestoneHint: 'ปราบกุมารทองครบ 8 ชุด',
      },
      mirrorWard: {
        name: 'ยันต์กันกระจกมายา',
        desc: 'แสดงสัญลักษณ์เตือนบนไพ่ลวงตา และทำลายภาพลวงตาใบแรกของด่านอัตโนมัติ',
        milestoneHint: 'ปราบกระจกต้องสาป/กระสือครบ 8 ชุด',
      },
      candleRelic: {
        name: 'เทียนขี้ผึ้งปลุกเสก',
        desc: 'เริ่มด่านหลักและด่านรายวันด้วยเวลาพิเศษเพิ่ม +5 วินาที',
        milestoneHint: 'ปราบวิญญาณสะสมครบ 25 ชุด',
      },
      spiritPouch: {
        name: 'ย่ามเก็บของขลัง',
        desc: 'รับสิทธิ์ใช้ช่องเก็บวิญญาณฟรี 1 ครั้งต่อด่าน โดยไม่หักจากคลัง',
        milestoneHint: 'ปราบวิญญาณสะสมครบ 20 ชุด',
      },
    },
    pvpDeflectBanner: 'สะท้อนกลับสำเร็จ! เด้ง +3 ไพ่กลับใส่คู่แข่ง!',
    pvpIncomingTelegraphLabel: 'กำลังโดนส่ง +{count} {tile}!',
    pvpIncomingTelegraphHint: 'รีบจับคู่ 3 เพื่อสะท้อนกลับ!',
    pvpCurseMirageTag: 'ลวงตา',
    pvpCurseCountdownTag: 'ต้องสาป',
    pvpBotBtn: 'ดวลบอทวิญญาณ (เล่นทันที · 0 ♥)',
    pvpBotDesc: 'ดวล 1v1 กับ AI บอทวิญญาณทันที · ชนะรับ +{coins} เหรียญ',
    pvpSummonBotBtn: 'อัญเชิญบอทวิญญาณมาดวลทันที',
    pvpBotName: 'บอทวิญญาณ',
    pvpBotTag: 'AI บอท',
    pvpBotRewardLabel: '+{coins} เหรียญ (ดวลบอท)',
    tutorialStartBtn: 'โหมดสอนเล่นแบบโต้ตอบ',
    tutorialReplayBtn: 'ดูวิธีเล่นอีกครั้ง',
    tutorialSkipBtn: 'ข้าม',
    tutorialBackBtn: 'ย้อนกลับ',
    tutorialNextBtn: 'ถัดไป',
    tutorialFinishBtn: 'เข้าสู่ศาลเจ้า',
    tutorialStepLabel: 'ขั้นตอนที่ {cur} / {total}',
    tutorialStep1Title: 'จับคู่ไพ่ผี 3 ใบเพื่อปราบ',
    tutorialStep1Desc: 'แตะไพ่ที่สว่างและไม่ถูกทับเพื่อส่งลงแท่นบูชา 7 ช่อง จับคู่ไพ่เหมือนกัน 3 ใบให้ทันก่อนแท่นเต็ม!',
    tutorialStep1Hint: 'ลองเล่นเลย: แตะไพ่ดอกบัวชมพูเรืองแสง 3 ใบด้านล่าง',
    tutorialStep1Done: 'ปราบวิญญาณสำเร็จ! พร้อมเรียนรู้พลังพิเศษขั้นต่อไป',
    tutorialStep1TrayLabel: 'แท่นบูชาจำลอง',
    tutorialStep2Title: 'พลังพิเศษของไพ่ผีไทย',
    tutorialStep2Desc: 'ไพ่พิเศษ 5 ชนิดจะปลดปล่อยพลังอาคมเมื่อจับคู่ครบ 3 ใบ เลือกจับคู่ให้ถูกจังหวะเพื่อพลิกเกม!',
    tutorialStep3Title: 'อุปสรรคคำสาป & คอมโบต่อเนื่อง',
    tutorialStep3Desc: 'เมื่อเล่นด่านลึกขึ้น ระวังไพ่พันสายสิญจน์ เงามืด ไพ่ต้องสาปนับถอยหลังสีแดง และไพ่ภาพลวงตาที่ต้องแตะ 1 ครั้งเพื่อสลาย',
    tutorialStep3BossTip: 'จับคู่ต่อเนื่องเพื่อสะสมคอมโบ! ทุกๆ 3 คอมโบฟื้นเวลา +3 วิ ในด่านจับเวลา และ x5+ เข้าสู่อาคมเดือด พร้อมใช้มีดหมอหรือดอกบัวชมพูล้างอุปสรรคบนกระดาน',
    tutorialStep4Title: 'เครื่องรางไทย & โหมดไร้ที่สิ้นสุดแบบชิลล์',
    tutorialStep4Desc: 'ปราบวิญญาณสะสมเพื่อปลดล็อกเครื่องรางไทยในเมนูเครื่องราง สวมใส่ได้สูงสุด 2 ชิ้นเพื่อรับบัฟถาวร',
    tutorialStep4EndlessTip: 'โหมดไร้ที่สิ้นสุด (0 ♥) ไม่จำกัดเวลา! ค่อยๆ วางแผนจับคู่และเลือกพรศาลเจ้า 1 จาก 3 แบบทุกๆ 2 ระลอก',
    tutorialStep5Title: 'สะท้อนโจมตี PvP & ฟื้นหัวใจรายวัน',
    tutorialStep5Desc: 'ในโหมด PvP 1v1 การโจมตีของคู่แข่งจะเตือนล่วงหน้า 1.8 วิ หากคุณจับคู่ 3 ทันจะสะท้อน +3 ไพ่กลับไปทันที! คอมโบ x3+ ติดกับดักลวงตา/ต้องสาป หรือกดดวลบอท AI ได้ตลอดเวลา',
    tutorialStep5DailyTip: 'เคลียร์ด่านรายวันเมื่อหัวใจไม่เต็มรับ +1 ♥ ฟรี และโหมดไร้ที่สิ้นสุด/PvP ใช้ 0 ♥!',
    items: {
      rewind: {
        name: 'ย้อนเวลา',
        desc: 'คืนไพ่ใบล่าสุดจากแท่นบูชากลับคืนสู่กระดาน',
        tag: 'เครื่องรางช่วยเล่น',
      },
      shuffle: {
        name: 'ลมวิญญาณ',
        desc: 'สลับตำแหน่งไพ่ทั้งหมดที่เหลือบนกระดานและสลายภาพลวงตา',
        tag: 'เครื่องรางช่วยเล่น',
      },
      thirdEye: {
        name: 'ตาทิพย์',
        desc: 'ค้นหาและจับคู่ทำลายไพ่ที่เหมือนกัน 3 ใบให้โดยอัตโนมัติ',
        tag: 'เครื่องรางช่วยเล่น',
      },
      pocket: {
        name: 'ช่องเก็บ',
        desc: 'ดึงไพ่ 1 ใบจากแท่นบูชามาพักเก็บไว้ชั่วคราวแล้วเรียกคืนได้',
        tag: 'เครื่องรางช่วยเล่น',
      },
      potion: {
        name: 'ยาสมุนไพรศักดิ์สิทธิ์',
        desc: 'น้ำยาสมุนไพรปลุกเสกขวดสีเขียว ใช้จากคลังเพื่อฟื้นฟู 1 หัวใจ',
        tag: 'ฟื้นฟู +1 ♥',
      },
      highPotion: {
        name: 'มหาโอสถจันทรา',
        desc: 'น้ำยาจันทร์เพ็ญหายากขวดสีม่วง ใช้จากคลังเพื่อฟื้นฟู 3 หัวใจเต็ม',
        tag: 'ฟื้นฟู +3 ♥',
      },
    },
    dangerWarning: 'แท่นบูชาใกล้เต็ม',
    tiles: {
      krasue: 'กระสือ',
      phitakhon: 'ผีตาโขน',
      kuman: 'กุมารทอง',
      sanphraphum: 'ศาลพระภูมิ',
      yant: 'ผ้ายันต์',
      lotus: 'ดอกบัวชมพู',
      incense: 'เทียนอาคม',
      lantern: 'โคมวิญญาณ',
      mirror: 'กระจกต้องสาป',
      kris: 'มีดหมอ',
      betel: 'หมากพลู',
      crow: 'อีกาจันทร์เลือด',
    },
    spiritLore: {
      krasue: {
        title: 'กระสือ',
        danger: 'ระดับ S · วิญญาณเร่ร่อน',
        lore: 'ผีราตรีแสงสีเขียวมรกตที่ล่องลอยยามค่ำคืน ในด่านลึกไพ่กระสือที่เปิดอยู่จะล่องลอยสลับตำแหน่งบนกระดาน',
      },
      phitakhon: {
        title: 'ผีตาโขน',
        danger: 'ระดับ A · วิญญาณเจ้าเล่ห์',
        lore: 'หน้ากากวิญญาณสีม่วงทองสุดสีสันแห่งเทศกาลเมืองเลย มักส่งเสียงหัวเราะลึกลับก้องกังวานท่ามกลางลานวัด',
      },
      kuman: {
        title: 'กุมารทอง',
        danger: 'พลังพิเศษ · +2 เหรียญ/ชุด',
        lore: 'วิญญาณเด็กน้อยสีทองอร่ามตามความเชื่อโบราณ เมื่อจับคู่ 3 ใบจะมอบ +2 เหรียญอาคมทันที (+3 ระหว่างอาคมเดือด)',
      },
      sanphraphum: {
        title: 'ศาลพระภูมิ',
        danger: 'สถานที่ · เจ้าที่เจ้าทาง',
        lore: 'เรือนศักดิ์สิทธิ์สีส้มทองประจำอาณาเขต มีผีน้อยขี้อายแอบชะโงกมองจากประตูแสงทองด้านใน',
      },
      yant: {
        title: 'ผ้ายันต์',
        danger: 'พลังพิเศษ · คลื่นมนตรา',
        lore: 'ผ้ายันต์กระดาษสาสีครีมทองลงอักขระสีแดงชาด เมื่อจับคู่ครบ 3 ใบจะปล่อยคลื่นแสงศักดิ์สิทธิ์ช่วยคลายสายสิญจน์หรือเปิดหมอกมืด',
      },
      lotus: {
        title: 'ดอกบัวชมพู',
        danger: 'พลังพิเศษ · น้ำมนต์ล้างสาป',
        lore: 'ดอกบัวสีชมพูสดใสที่ใช้บูชาและสงบจิตวิญญาณอาฆาต เมื่อจับคู่ครบ 3 ใบจะปล่อยคลื่นมนตราคลายสายสิญจน์หรือเปิดเงามืด',
      },
      incense: {
        title: 'เทียนอาคม',
        danger: 'พลังพิเศษ · แช่คำสาป 4.5 วิ',
        lore: 'เทียนพิธีสีแดงทับทิมสามเล่มที่จุดเปลวไฟสีทอง เมื่อจับคู่ 3 ใบจะหยุดเวลานับถอยหลังของไพ่ต้องสาปทุกใบชั่วคราว 4.5 วินาที',
      },
      lantern: {
        title: 'โคมวิญญาณ',
        danger: 'พลังพิเศษ · คอมโบ +1.5 วิ & ส่องเงา',
        lore: 'โคมเพลิงสีฟ้าสดที่ส่องสว่างท่ามกลางศาลร้าง เมื่อจับคู่ 3 ใบจะต่อเวลาคอมโบ +1.5 วิ และส่องเห็นไพ่ใต้เงามืด 2.5 วิ',
      },
      mirror: {
        title: 'กระจกต้องสาป',
        danger: 'ระดับ S · ภาพลวงตา',
        lore: 'กระจกโบราณกรอบสีน้ำเงินไพลินที่สะท้อนเงาปริศนา สามารถพรางไพ่ให้กลายเป็นภาพลวงตาจนกว่าจะแตะทำลาย',
      },
      kris: {
        title: 'มีดหมอ',
        danger: 'พลังพิเศษ · สลายมายา / ตัดผนึก',
        lore: 'มีดอาคมใบเงินประกายและด้ามทองประดับทับทิม เมื่อจับคู่ 3 ใบจะทำลายภาพลวงตา 1 ใบทันที หรือช่วยตัดสายสิญจน์และสลายเงามืด',
      },
      betel: {
        title: 'หมากพลู',
        danger: 'เครื่องเซ่น · พานบูชา',
        lore: 'ใบพลูสีเขียวสดรูปหัวใจคู่กับลูกหมากสีแดงส้มที่วางไว้ใต้ต้นไทรใหญ่ยามเที่ยงคืนเพื่อเซ่นไหว้วิญญาณบรรพชน',
      },
      crow: {
        title: 'อีกาจันทร์เลือด',
        danger: 'ลางบอกเหตุ · ยามเที่ยงคืน',
        lore: 'อีกาดำปากทองที่เกาะกิ่งไม้หน้าพระจันทร์สีแดงฉาน เสียงร้องใต้จันทร์เลือดคือสัญญาณเตือนเวลาพิธีใกล้หมด',
      },
    },
    levelNames: [
      'ซุ้มประตูร้าง',
      'ใต้ร่มไทรต้องห้าม',
      'เปลวเทียนกระซิบ',
      'ลานวัดร้างกลางดึก',
      'หมอกแห่งเมรุเก่า',
      'ศาลพระภูมิไร้เงา',
      'ขบวนโคมวิญญาณ',
      'โถงสายสิญจน์',
      'สระบัวชมพูอาถรรพ์',
      'เรือนกระจกแตกร้าว',
      'หอระฆังเที่ยงคืน',
      'กรุเครื่องรางต้องสาป',
    ],
    bossNames: [
      'กระสือออกหากิน',
      'อาถรรพ์ผีตาโขน',
      'คำสาปกระจกวิญญาณ',
      'จันทรุปราคาสามภพ',
      'เจ้าแห่งศาลาราตรี',
    ],
  },
};

export function getLevelDisplayName(level: number, lang: Lang): string {
  const dict = i18n[lang];
  if (level === 0) {
    return dict.dailyBannerLabel;
  }
  const idx = (Math.max(1, level) - 1) % dict.levelNames.length;
  return dict.levelNames[idx];
}

export function getChapterTitle(chapterIndex: number, lang: Lang): string {
  const names = i18n[lang].chapterNames;
  if (chapterIndex <= names.length) {
    return names[Math.max(0, chapterIndex - 1)];
  }
  // Beyond Chapter 7, alternate between the upper cosmic realms (Heaven & Naraka Abyss)
  return names[5 + ((chapterIndex - 6) % 2)];
}
