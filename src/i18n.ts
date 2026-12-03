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

export interface TranslationDict {
  appTitle: string;
  appSubtitle: string;
  playContinue: string;
  playStart: string;
  playGuest: string;
  signInGoogle: string;
  signOut: string;
  signedInAs: string;
  guestMode: string;
  leaderboard: string;
  settings: string;
  howToPlay: string;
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
  breatherLevel: string;
  menu: string;
  restart: string;
  retry: string;
  nextLevel: string;
  music: string;
  sfx: string;
  language: string;
  on: string;
  off: string;
  // Power-ups
  rewind: string;
  rewindDesc: string;
  spiritWind: string;
  spiritWindDesc: string;
  thirdEye: string;
  thirdEyeDesc: string;
  // Mechanics
  saiSinTitle: string;
  saiSinDesc: string;
  shadowTitle: string;
  shadowDesc: string;
  // Modals
  victoryTitle: string;
  victoryBossTitle: string;
  victorySub: string;
  rewardEarned: string;
  gameOverTitle: string;
  gameOverSub: string;
  rescueWithRewind: string;
  rescueWithThirdEye: string;
  // Leaderboard
  lbTitle: string;
  lbRank: string;
  lbPlayer: string;
  lbLevel: string;
  lbEmpty: string;
  lbOffline: string;
  lbLoading: string;
  lbYou: string;
  lbSyncPrompt: string;
  // Profile / Settings
  ghostBadge: string;
  displayName: string;
  saveProfile: string;
  saved: string;
  syncing: string;
  progressMerged: string;
  resetDemoProgress: string;
  resetConfirm: string;
  cancel: string;
  confirm: string;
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
  // Timer & Combo
  timeLeft: string;
  timeUrgent: string;
  timeoutTitle: string;
  timeoutSub: string;
  timeRemainingStat: string;
  maxComboStat: string;
  comboLabel: string;
  comboFast: string;
  comboBlazing: string;
  comboFurious: string;
  comboMythic: string;
  // Boss mechanics
  bossDrainLabel: string;
  bossFrozenLabel: string;
  bossProtectedTag: string;
  bossIntroTip: string;
  bossPenaltyTitle: string;
  bossPenaltyDesc: string;
  fallBackToLevel: string;
  // Danger
  dangerWarning: string;
  // Tile names
  tiles: Record<string, string>;
  // Level flavor names
  levelNames: string[];
  bossNames: string[];
}

export const i18n: Record<Lang, TranslationDict> = {
  en: {
    appTitle: 'Spirit Tiles',
    appSubtitle: 'Thai Horror · Curse of the Three Realms',
    playContinue: 'Continue Ritual',
    playStart: 'Begin Ritual',
    playGuest: 'Play as Guest',
    signInGoogle: 'Sign in with Google',
    signOut: 'Sign Out',
    signedInAs: 'Signed in',
    guestMode: 'Guest Mode (Local)',
    leaderboard: 'Leaderboard',
    settings: 'Settings',
    howToPlay: 'How to Play',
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
    breatherLevel: 'Calm Shrine',
    menu: 'Menu',
    restart: 'Restart',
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
    saiSinTitle: 'Sai Sin Bound',
    saiSinDesc: 'Clear an adjacent tile on the same layer to break the sacred thread.',
    shadowTitle: 'Shadow Shroud',
    shadowDesc: 'Hidden in mist until uncovered on the top layer.',
    victoryTitle: 'Curse Broken',
    victoryBossTitle: 'Boss Spirit Banished',
    victorySub: 'The shrine falls silent once more.',
    rewardEarned: 'Offering Earned',
    gameOverTitle: 'Tray Sealed',
    gameOverSub: 'All 7 spirit slots filled before a match could be completed.',
    rescueWithRewind: 'Use Rewind',
    rescueWithThirdEye: 'Use Third Eye',
    lbTitle: 'Spirit Rankings · Top 50',
    lbRank: '#',
    lbPlayer: 'Player',
    lbLevel: 'Best Lv.',
    lbEmpty: 'No spirit hunters ranked yet. Sign in to claim #1.',
    lbOffline: 'Offline — Connect to view global rankings.',
    lbLoading: 'Summoning rankings...',
    lbYou: 'You',
    lbSyncPrompt: 'Sign in with Google to save progress & join the Top 50.',
    ghostBadge: 'Spirit Badge',
    displayName: 'Display Name',
    saveProfile: 'Save Profile',
    saved: 'Saved',
    syncing: 'Syncing...',
    progressMerged: 'Cloud progress synced!',
    resetDemoProgress: 'Reset Local Progress',
    resetConfirm: 'Reset your local guest level back to Level 1?',
    cancel: 'Cancel',
    confirm: 'Reset',
    updateBanner: 'New Update Ready — Tap to Refresh',
    offlineBanner: 'Offline Mode — Playing locally',
    forceUpdateTitle: 'Update Required',
    forceUpdateDesc: 'A newer version of Spirit Tiles is live. Update now to continue playing.',
    forceUpdateButton: 'Update Now',
    updatingLabel: 'Updating...',
    checkingUpdateLabel: 'Checking...',
    rule1: 'Tap any bright, uncovered spirit tile to move it to the 7-slot altar tray.',
    rule2: 'Match 3 identical spirit tiles in the tray to banish them and trigger combos.',
    rule3: 'From Level 6, Sai Sin threads bind tiles until an adjacent tile on the same layer is cleared.',
    rule4: 'From Level 11, Shadow tiles stay shrouded until exposed to the top layer.',
    rule5: 'Clear the board before the ritual timer runs out, and match fast to chain x1, x2, x3+ combos!',
    rule6: 'Every 10th level is a Boss Stage that drains the timer faster. Match 3 to restore time, reach a combo above 7 (x8+) to freeze the boss drain, and beware: failing a boss throws you back 5 levels!',
    timeLeft: 'Timer',
    timeUrgent: 'Hurry!',
    timeoutTitle: 'Midnight Toll',
    timeoutSub: 'The ritual candle burned out before all spirits could be banished.',
    timeRemainingStat: 'Time Left',
    maxComboStat: 'Best Combo',
    comboLabel: 'COMBO',
    comboFast: 'SWIFT!',
    comboBlazing: 'BLAZING!',
    comboFurious: 'CURSE BREAKER!',
    comboMythic: 'SPIRIT OVERDRIVE!',
    bossDrainLabel: 'Drain',
    bossFrozenLabel: 'FROZEN',
    bossProtectedTag: 'Ward Active',
    bossIntroTip: 'Timer drains faster! Match 3 to regain time · Combo >7 (x8+) freezes drain · Defeat throws back 5 levels.',
    bossPenaltyTitle: 'Curse Setback (-5 Levels)',
    bossPenaltyDesc: 'Defeated by the Boss Spirit. Thrown back from Level {from} to Level {to}.',
    fallBackToLevel: 'Fall Back to Level',
    dangerWarning: 'Altar nearly full',
    tiles: {
      krasue: 'Krasue',
      phitakhon: 'Phi Ta Khon',
      kuman: 'Kuman Thong',
      sanphraphum: 'Spirit House',
      yant: 'Sacred Yant',
      lotus: 'White Lotus',
      incense: 'Incense Sticks',
      lantern: 'Spirit Lantern',
      mirror: 'Cursed Mirror',
      kris: 'Sacred Kris',
      betel: 'Betel Offering',
      crow: 'Midnight Owl',
    },
    levelNames: [
      'Abandoned Gate',
      'Banyan Shadows',
      'Whispering Incense',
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
    playContinue: 'ดำเนินพิธีต่อ',
    playStart: 'เริ่มพิธีกรรม',
    playGuest: 'เล่นแบบผู้เยี่ยมชม',
    signInGoogle: 'เข้าสู่ระบบด้วย Google',
    signOut: 'ออกจากระบบ',
    signedInAs: 'เข้าสู่ระบบแล้ว',
    guestMode: 'โหมดทดลอง (บันทึกในเครื่อง)',
    leaderboard: 'อันดับผู้ปราบผี',
    settings: 'ตั้งค่า',
    howToPlay: 'วิธีเล่น',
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
    breatherLevel: 'ศาลสงบ',
    menu: 'เมนู',
    restart: 'เริ่มใหม่',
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
    saiSinTitle: 'ไพ่พันสายสิญจน์',
    saiSinDesc: 'เคลียร์ไพ่ที่อยู่ติดกันในชั้นเดียวกันเพื่อคลายสายสิญจน์',
    shadowTitle: 'ไพ่เงามืด',
    shadowDesc: 'ถูกปกคลุมด้วยหมอกมืดจนกว่าจะเปิดสู่ชั้นบนสุด',
    victoryTitle: 'ปลดคำสาปสำเร็จ',
    victoryBossTitle: 'ปราบวิญญาณบอสสำเร็จ',
    victorySub: 'ความเงียบสงบกลับคืนสู่ศาลเจ้าอีกครั้ง',
    rewardEarned: 'ได้รับของขลัง',
    gameOverTitle: 'แท่นบูชาเต็ม',
    gameOverSub: 'ไพ่ครบ 7 ช่องแล้วโดยไม่สามารถจับคู่ 3 ใบได้',
    rescueWithRewind: 'ใช้ย้อนเวลา',
    rescueWithThirdEye: 'ใช้ตาทิพย์',
    lbTitle: 'ทำเนียบผู้ปราบผี · Top 50',
    lbRank: 'อันดับ',
    lbPlayer: 'ผู้เล่น',
    lbLevel: 'ด่านสูงสุด',
    lbEmpty: 'ยังไม่มีรายชื่อในทำเนียบ เข้าสู่ระบบเพื่อชิงอันดับ 1',
    lbOffline: 'ออฟไลน์ — เชื่อมต่ออินเทอร์เน็ตเพื่อดูอันดับโลก',
    lbLoading: 'กำลังอัญเชิญรายชื่อ...',
    lbYou: 'คุณ',
    lbSyncPrompt: 'เข้าสู่ระบบ Google เพื่อบันทึกความคืบหน้าและติดอันดับ Top 50',
    ghostBadge: 'ตราวิญญาณ',
    displayName: 'ชื่อผู้เล่น',
    saveProfile: 'บันทึกโปรไฟล์',
    saved: 'บันทึกแล้ว',
    syncing: 'กำลังซิงค์...',
    progressMerged: 'ซิงค์ความคืบหน้าคลาวด์แล้ว!',
    resetDemoProgress: 'รีเซ็ตข้อมูลในเครื่อง',
    resetConfirm: 'ต้องการรีเซ็ตด่านโหมดทดลองกลับไปด่านที่ 1 หรือไม่?',
    cancel: 'ยกเลิก',
    confirm: 'รีเซ็ต',
    updateBanner: 'มีอัปเดตใหม่พร้อมใช้งาน — แตะเพื่อรีเฟรช',
    offlineBanner: 'โหมดออฟไลน์ — กำลังเล่นบนเครื่อง',
    forceUpdateTitle: 'จำเป็นต้องอัปเดตเกม',
    forceUpdateDesc: 'มีไพ่ผีไทยเวอร์ชันใหม่พร้อมใช้งานแล้ว กรุณาอัปเดตตอนนี้เพื่อเล่นต่อ',
    forceUpdateButton: 'อัปเดตทันที',
    updatingLabel: 'กำลังอัปเดต...',
    checkingUpdateLabel: 'กำลังตรวจสอบ...',
    rule1: 'แตะไพ่ผีที่สว่างและไม่ถูกทับเพื่อส่งลงสู่แท่นบูชา 7 ช่องด้านล่าง',
    rule2: 'เรียงไพ่ผีเหมือนกัน 3 ใบเพื่อปลดปล่อยและสะสมคอมโบ',
    rule3: 'ตั้งแต่ด่าน 6 ไพ่พันสายสิญจน์จะปลดล็อกเมื่อเคลียร์ไพ่ข้างเคียงในชั้นเดียวกัน',
    rule4: 'ตั้งแต่ด่าน 11 ไพ่เงามืดจะเปิดเผยหน้าไพ่เมื่อไม่มีไพ่ชั้นบนทับอยู่',
    rule5: 'เคลียร์ไพ่ให้หมดก่อนเวลาพิธีสิ้นสุด และจับคู่ให้ไวเพื่อสะสมคอมโบ x1, x2, x3+!',
    rule6: 'ทุกๆ 10 ด่านจะเป็นด่านบอสที่ดูดเวลาเร็วขึ้น! จับคู่ 3 เพื่อฟื้นเวลา ทำคอมโบมากกว่า 7 ครั้ง (x8+) เพื่อแช่แข็งคำสาปบอส และหากแพ้บอสจะถูกย้อนกลับ 5 ด่าน!',
    timeLeft: 'เวลาพิธี',
    timeUrgent: 'เร่งมือ!',
    timeoutTitle: 'หมดเวลาพิธี',
    timeoutSub: 'เทียนพิธีดับลงก่อนจะปราบวิญญาณทั้งหมดสำเร็จ',
    timeRemainingStat: 'เวลาที่เหลือ',
    maxComboStat: 'คอมโบสูงสุด',
    comboLabel: 'คอมโบ',
    comboFast: 'ว่องไว!',
    comboBlazing: 'ต่อเนื่อง!',
    comboFurious: 'สะบั้นคำสาป!',
    comboMythic: 'เหนือวิญญาณ!',
    bossDrainLabel: 'ดูดเวลา',
    bossFrozenLabel: 'ผนึกแช่แข็ง',
    bossProtectedTag: 'ป้องกันเวลา',
    bossIntroTip: 'บอสดูดเวลาเร็วขึ้น! จับคู่ 3 ฟื้นเวลา · คอมโบเกิน 7 ครั้ง (x8+) แช่แข็งบอส · แพ้ถูกย้อนกลับ 5 ด่าน',
    bossPenaltyTitle: 'คำสาปบอส (ย้อนกลับ 5 ด่าน)',
    bossPenaltyDesc: 'พ่ายแพ้ต่อวิญญาณบอส ถูกสาปย้อนกลับจากด่าน {from} ไปยังด่าน {to}',
    fallBackToLevel: 'กลับสู่ด่านที่',
    dangerWarning: 'แท่นบูชาใกล้เต็ม',
    tiles: {
      krasue: 'กระสือ',
      phitakhon: 'ผีตาโขน',
      kuman: 'กุมารทอง',
      sanphraphum: 'ศาลพระภูมิ',
      yant: 'ผ้ายันต์',
      lotus: 'ดอกบัวขาว',
      incense: 'ธูปสามดอก',
      lantern: 'โคมวิญญาณ',
      mirror: 'กระจกต้องสาป',
      kris: 'มีดหมอ',
      betel: 'หมากพลู',
      crow: 'นกแสกราตรี',
    },
    levelNames: [
      'ซุ้มประตูร้าง',
      'ใต้ร่มไทรต้องห้าม',
      'ควันธูปกระซิบ',
      'ลานวัดร้างกลางดึก',
      'หมอกแห่งเมรุเก่า',
      'ศาลพระภูมิไร้เงา',
      'ขบวนโคมวิญญาณ',
      'โถงสายสิญจน์',
      'สระบัวขาวอาถรรพ์',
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
  if (level % 10 === 0) {
    const bossIndex = Math.floor(level / 10 - 1) % dict.bossNames.length;
    return dict.bossNames[bossIndex];
  }
  const idx = (level - 1) % dict.levelNames.length;
  return dict.levelNames[idx];
}
