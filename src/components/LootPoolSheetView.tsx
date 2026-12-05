import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  Loader2,
  RefreshCw,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  ALL_LOOT_GAME_MODES,
  getDefaultLootPool,
  isLootPoolCustomized,
  type LootGameMode,
  type LootPoolEntry,
} from '../game';
import {
  clearSheetsAccessToken,
  connectGoogleSheets,
  getSheetsAccessToken,
} from '../firebase';
import {
  SheetsAuthError,
  createLootPoolSpreadsheet,
  extractSpreadsheetId,
  fetchSpreadsheetMetadata,
  lootPoolToCsv,
  readLootPoolFromSheet,
  writeLootPoolToSheet,
  type SpreadsheetMetadata,
} from '../sheetsLoot';
import type { Lang } from '../i18n';
import { ItemIcon } from '../tileArt';

interface LootPoolSheetViewProps {
  lang: Lang;
  activePool: LootPoolEntry[];
  linkedSheet: SpreadsheetMetadata | null;
  selectedTabTitle: string;
  onLinkedSheetChange: (meta: SpreadsheetMetadata | null, tabTitle: string) => void;
  onApplyLootPool: (entries: LootPoolEntry[]) => void;
  onResetLootPool: () => void;
  onBack: () => void;
}

const GOLD_CTA_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #fef08a 0%, #f59e0b 52%, #b45309 100%)',
  boxShadow: '0 8px 22px rgba(245, 158, 11, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
};

export const LootPoolSheetView: React.FC<LootPoolSheetViewProps> = ({
  lang,
  activePool,
  linkedSheet,
  selectedTabTitle,
  onLinkedSheetChange,
  onApplyLootPool,
  onResetLootPool,
  onBack,
}) => {
  const isTh = lang === 'th';

  const [accessToken, setAccessToken] = useState<string | null>(() => getSheetsAccessToken());
  const [connectingAuth, setConnectingAuth] = useState(false);
  const [busyAction, setBusyAction] = useState<
    null | 'create' | 'loadMeta' | 'read' | 'write'
  >(null);
  const [sheetInput, setSheetInput] = useState<string>(linkedSheet?.spreadsheetUrl ?? '');
  const [stagedPool, setStagedPool] = useState<LootPoolEntry[] | null>(null);
  const [stagedWarnings, setStagedWarnings] = useState<string[]>([]);
  const [selectedMode, setSelectedMode] = useState<LootGameMode | 'ALL'>(
    'Campaign (Normal Stage)'
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedCsv, setCopiedCsv] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [confirmOverwriteOpen, setConfirmOverwriteOpen] = useState(false);

  const defaults = useMemo(() => getDefaultLootPool(), []);
  const isCustomized = useMemo(() => isLootPoolCustomized(), [activePool]);
  const displayPool = stagedPool ?? activePool;

  const diffCount = useMemo(() => {
    let changes = 0;
    for (const row of displayPool) {
      const base = defaults.find(
        (d) => d.gameMode === row.gameMode && d.itemId === row.itemId
      );
      if (
        base &&
        (base.rollType !== row.rollType ||
          Math.abs(base.effectiveDropPct - row.effectiveDropPct) > 0.001 ||
          base.qty !== row.qty)
      ) {
        changes += 1;
      }
    }
    return changes;
  }, [defaults, displayPool]);

  const stagedVsActiveDiffs = useMemo(() => {
    if (!stagedPool) return 0;
    let count = 0;
    for (const row of stagedPool) {
      const cur = activePool.find(
        (c) => c.gameMode === row.gameMode && c.itemId === row.itemId
      );
      if (
        cur &&
        (cur.rollType !== row.rollType ||
          Math.abs(cur.effectiveDropPct - row.effectiveDropPct) > 0.001 ||
          cur.qty !== row.qty)
      ) {
        count += 1;
      }
    }
    return count;
  }, [activePool, stagedPool]);

  const visibleRows = useMemo(() => {
    if (selectedMode === 'ALL') return displayPool;
    return displayPool.filter((row) => row.gameMode === selectedMode);
  }, [displayPool, selectedMode]);

  const handleAuthFailure = (err: unknown) => {
    if (err instanceof SheetsAuthError) {
      clearSheetsAccessToken();
      setAccessToken(null);
    }
    setErrorMessage(err instanceof Error ? err.message : String(err));
  };

  const handleConnectGoogle = async () => {
    setConnectingAuth(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await connectGoogleSheets();
      setAccessToken(res.accessToken);
      setStatusMessage(
        isTh
          ? 'เชื่อมต่อ Google Sheets สำเร็จแล้ว'
          : 'Connected to Google Sheets.'
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isTh
            ? 'ไม่สามารถเชื่อมต่อ Google Sheets ได้'
            : 'Could not connect to Google Sheets.'
      );
    } finally {
      setConnectingAuth(false);
    }
  };

  const handleCreateNewSheet = async () => {
    if (!accessToken) return;
    setBusyAction('create');
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const meta = await createLootPoolSpreadsheet(activePool, accessToken);
      const firstTab = meta.tabs[0]?.title || 'Loot Pool';
      onLinkedSheetChange(meta, firstTab);
      setSheetInput(meta.spreadsheetUrl);
      setStatusMessage(
        isTh
          ? `สร้างชีต "${meta.title}" และใส่ตารางโอกาสดรอปครบแล้ว`
          : `Created "${meta.title}" and exported all ${activePool.length} loot pool rows.`
      );
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setBusyAction(null);
    }
  };

  const handleLoadExistingSheet = async () => {
    if (!accessToken) return;
    const id = extractSpreadsheetId(sheetInput);
    if (!id) {
      setErrorMessage(
        isTh
          ? 'กรุณาวางลิงก์ Google Sheets หรือ Spreadsheet ID ที่ถูกต้อง'
          : 'Please paste a valid Google Sheets URL or Spreadsheet ID.'
      );
      return;
    }

    setBusyAction('loadMeta');
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const meta = await fetchSpreadsheetMetadata(id, accessToken);
      if (meta.tabs.length === 0) {
        throw new Error('No tabs found in this spreadsheet.');
      }
      const preferredTab =
        meta.tabs.find((tab) => tab.title.toLowerCase().includes('loot'))?.title ||
        meta.tabs[0].title;
      onLinkedSheetChange(meta, preferredTab);
      setSheetInput(meta.spreadsheetUrl);
      setStatusMessage(
        isTh
          ? `เชื่อมต่อชีต "${meta.title}" (${meta.tabs.length} แท็บ) แล้ว`
          : `Linked "${meta.title}" (${meta.tabs.length} tab${meta.tabs.length > 1 ? 's' : ''} found).`
      );
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setBusyAction(null);
    }
  };

  const handleReadFromSheet = async () => {
    if (!accessToken || !linkedSheet || !selectedTabTitle) return;
    setBusyAction('read');
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const parsed = await readLootPoolFromSheet(
        linkedSheet.spreadsheetId,
        selectedTabTitle,
        accessToken
      );
      setStagedPool(parsed.entries);
      setStagedWarnings(parsed.warnings);
      setStatusMessage(
        isTh
          ? `ดึงข้อมูลจากแท็บ "${selectedTabTitle}" จำนวน ${parsed.matchedRows} แถวแล้ว — ตรวจสอบและกดนำไปใช้ในเกม`
          : `Loaded ${parsed.matchedRows} rows from "${selectedTabTitle}". Review changes below and apply to the game.`
      );
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmedPushToSheet = async () => {
    if (!accessToken || !linkedSheet || !selectedTabTitle) return;
    setConfirmOverwriteOpen(false);
    setBusyAction('write');
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await writeLootPoolToSheet(
        linkedSheet.spreadsheetId,
        selectedTabTitle,
        activePool,
        accessToken
      );
      setStagedPool(null);
      setStagedWarnings([]);
      setStatusMessage(
        isTh
          ? `อัปเดตข้อมูลไปยังแท็บ "${selectedTabTitle}" บน Google Sheets แล้ว`
          : `Updated "${selectedTabTitle}" in Google Sheets with the current loot pool.`
      );
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setBusyAction(null);
    }
  };

  const handleApplyStaged = () => {
    if (!stagedPool) return;
    onApplyLootPool(stagedPool);
    setStagedPool(null);
    setStagedWarnings([]);
    setStatusMessage(
      isTh
        ? 'นำเรตดรอปจาก Google Sheets ไปใช้ในเกมเรียบร้อยแล้ว!'
        : 'Applied Google Sheets drop rates to the live game!'
    );
  };

  const handleCopyCsv = async () => {
    try {
      await navigator.clipboard.writeText(lootPoolToCsv(displayPool));
      setCopiedCsv(true);
      window.setTimeout(() => setCopiedCsv(false), 2000);
    } catch {
      setErrorMessage('Clipboard access denied.');
    }
  };

  const handleCopySheetUrl = async () => {
    if (!linkedSheet) return;
    try {
      await navigator.clipboard.writeText(linkedSheet.spreadsheetUrl);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 2000);
    } catch {
      setErrorMessage('Clipboard access denied.');
    }
  };

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in bg-[#0b0814]/94">
      <header className="shrink-0 px-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-amber-200/22 bg-[#0c0916]/94 backdrop-blur-md flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-w-[40px] min-h-[40px] -ml-0.5 rounded-xl bg-[#130f22]/90 hover:bg-[#1e1735] border border-amber-200/25 hover:border-amber-200/55 flex items-center justify-center text-stone-100 hover:text-amber-100 transition active:scale-95 cursor-pointer shrink-0"
          aria-label={isTh ? 'กลับ' : 'Back'}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0 justify-center">
          <FileSpreadsheet className="w-4 h-4 text-emerald-300 shrink-0" />
          <h1 className="font-display text-base sm:text-lg font-bold text-amber-50 truncate">
            {isTh ? 'ตารางดรอป · Google Sheets' : 'Loot Pool · Google Sheets'}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleCopyCsv}
          className="min-h-[36px] px-2.5 rounded-lg bg-[#151026] hover:bg-[#211a3a] border border-amber-200/25 text-amber-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
          title="Copy CSV"
        >
          {copiedCsv ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedCsv ? (isTh ? 'คัดลอกแล้ว' : 'Copied') : 'CSV'}</span>
        </button>
      </header>

      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-3.5">
        {/* Status & Error Banners */}
        {statusMessage && (
          <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-400/45 text-emerald-100 text-xs leading-relaxed">
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-400/45 text-rose-100 text-xs leading-relaxed flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Section 1: Google Sheets Connection / Official Sign-in Button */}
        <section className="p-4 rounded-xl bg-[#120e20]/92 border border-amber-200/22 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
              <FileSpreadsheet className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>
                {isTh ? 'เชื่อมต่อ Google Sheets' : 'Google Sheets Connection'}
              </span>
            </div>
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded border ${
                accessToken
                  ? 'bg-emerald-950/70 border-emerald-400/45 text-emerald-200'
                  : 'bg-[#1a132a] border-amber-200/25 text-stone-300'
              }`}
            >
              {accessToken
                ? isTh
                  ? 'เชื่อมต่อแล้ว'
                  : 'Connected'
                : isTh
                  ? 'ยังไม่เชื่อมต่อ'
                  : 'Not connected'}
            </span>
          </div>

          <div className="px-2.5 py-1.5 rounded-lg bg-[#0d0a18] border border-amber-200/20 text-[11px] text-amber-100/85">
            {isTh
              ? 'เฉพาะบัญชีเจ้าของแอป (cc.yonq@gmail.com) เท่านั้นที่มองเห็นและแก้ไขเมนูนี้ได้'
              : 'Private Admin View — Only your verified owner account (cc.yonq@gmail.com) can see or change this loot pool.'}
          </div>

          {!accessToken ? (
            <div className="space-y-3">
              <p className="text-xs text-stone-300/80 leading-relaxed">
                {isTh
                  ? 'ลงชื่อเข้าใช้ด้วย Google เพื่ออนุญาตให้สร้างชีตตารางดรอปในบัญชีของคุณ แก้ไขตัวเลขใน Google Sheets แล้วซิงก์กลับมาใช้ในเกมได้ทันที'
                  : 'Sign in with Google to create a Loot Pool spreadsheet in your Google account, edit drop percentages in Google Sheets, and sync them back into the game.'}
              </p>

              {/* Official Google Material Sign-In Button Style */}
              <button
                type="button"
                onClick={() => void handleConnectGoogle()}
                disabled={connectingAuth}
                className="w-full min-h-[44px] px-4 rounded-full bg-white hover:bg-[#f7f8f8] active:bg-[#eeeeee] border border-[#747775]/45 text-[#1f1f1f] font-medium text-sm flex items-center justify-center gap-3 shadow-sm transition cursor-pointer disabled:opacity-60"
              >
                {connectingAuth ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#1f1f1f]" />
                ) : (
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    className="w-[18px] h-[18px] block shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                )}
                <span>Sign in with Google</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Quick Create New Sheet */}
              <button
                type="button"
                onClick={() => void handleCreateNewSheet()}
                disabled={busyAction !== null}
                style={GOLD_CTA_STYLE}
                className="w-full min-h-[46px] px-4 rounded-xl text-[#1b0f03] font-display font-extrabold text-sm flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] disabled:opacity-60 transition cursor-pointer"
              >
                {busyAction === 'create' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileSpreadsheet className="w-4 h-4" />
                )}
                <span>
                  {isTh
                    ? 'สร้าง Google Sheet ตารางดรอปใหม่'
                    : 'Create New Loot Pool Google Sheet'}
                </span>
              </button>

              {/* Or Link Existing Spreadsheet */}
              <div className="pt-2 border-t border-white/10 space-y-2">
                <label
                  htmlFor="sheet-url-input"
                  className="block text-[11px] font-semibold text-stone-300/80"
                >
                  {isTh
                    ? 'หรือวางลิงก์ / Spreadsheet ID ที่มีอยู่:'
                    : 'Or link an existing Google Sheet URL / ID:'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="sheet-url-input"
                    type="text"
                    value={sheetInput}
                    onChange={(e) => setSheetInput(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    className="flex-1 min-w-0 min-h-[40px] px-3 rounded-lg bg-[#0b0815] border border-amber-200/25 focus:border-amber-300/70 focus:outline-none text-xs text-amber-50 placeholder:text-stone-500"
                  />
                  <button
                    type="button"
                    onClick={() => void handleLoadExistingSheet()}
                    disabled={busyAction !== null || !sheetInput.trim()}
                    className="min-h-[40px] px-3 rounded-lg bg-[#1d1633] hover:bg-[#2a2048] border border-amber-200/35 text-xs font-bold text-amber-100 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shrink-0"
                  >
                    {busyAction === 'loadMeta' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Link2 className="w-3.5 h-3.5" />
                    )}
                    <span>{isTh ? 'เชื่อม' : 'Link'}</span>
                  </button>
                </div>
              </div>

              {/* Linked Spreadsheet Controls */}
              {linkedSheet && (
                <div className="p-3 rounded-xl bg-[#0d0919] border border-emerald-400/30 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-amber-50 truncate">
                        {linkedSheet.title}
                      </div>
                      <div className="text-[10px] font-mono text-stone-400 truncate mt-0.5">
                        ID: {linkedSheet.spreadsheetId}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopySheetUrl}
                        className="min-h-[30px] px-2 rounded-md bg-[#18122b] border border-white/15 text-[11px] font-semibold text-stone-200 flex items-center gap-1 cursor-pointer"
                        title="Copy Sheet URL"
                      >
                        {copiedId ? (
                          <Check className="w-3 h-3 text-emerald-300" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                      <a
                        href={linkedSheet.spreadsheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[30px] px-2.5 rounded-md bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 text-[11px] font-bold text-emerald-200 flex items-center gap-1"
                      >
                        <span>{isTh ? 'เปิดชีต' : 'Open'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  {/* Sheet Tab Selector */}
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="sheet-tab-select"
                      className="text-[11px] text-stone-300/80 shrink-0"
                    >
                      {isTh ? 'แท็บ:' : 'Sheet Tab:'}
                    </label>
                    <select
                      id="sheet-tab-select"
                      value={selectedTabTitle}
                      onChange={(e) => onLinkedSheetChange(linkedSheet, e.target.value)}
                      className="flex-1 min-w-0 min-h-[34px] px-2.5 rounded-lg bg-[#161028] border border-amber-200/25 text-xs text-amber-50 focus:outline-none"
                    >
                      {linkedSheet.tabs.map((tab) => (
                        <option key={`${tab.sheetId}_${tab.title}`} value={tab.title}>
                          {tab.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Read & Push Actions */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleReadFromSheet()}
                      disabled={busyAction !== null}
                      className="min-h-[40px] px-2.5 rounded-lg bg-[#132623] hover:bg-[#19332f] border border-emerald-400/45 text-emerald-100 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      {busyAction === 'read' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      <span>{isTh ? 'ดึงค่าจากชีต' : 'Pull from Sheet'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmOverwriteOpen(true)}
                      disabled={busyAction !== null}
                      className="min-h-[40px] px-2.5 rounded-lg bg-[#231836] hover:bg-[#2f2049] border border-amber-300/45 text-amber-100 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      {busyAction === 'write' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{isTh ? 'เขียนลงชีต' : 'Push to Sheet'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Staged Changes Banner */}
        {stagedPool && (
          <section className="p-3.5 rounded-xl bg-amber-950/45 border border-amber-300/55 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-amber-100">
                {isTh
                  ? `พรีวิวจากชีต (${stagedVsActiveDiffs} รายการเปลี่ยน)`
                  : `Staged Preview (${stagedVsActiveDiffs} item${stagedVsActiveDiffs === 1 ? '' : 's'} changed)`}
              </div>
              <button
                type="button"
                onClick={() => {
                  setStagedPool(null);
                  setStagedWarnings([]);
                }}
                className="text-[11px] font-semibold text-stone-300 hover:text-amber-100 cursor-pointer"
              >
                {isTh ? 'ยกเลิก' : 'Discard'}
              </button>
            </div>

            {stagedWarnings.length > 0 && (
              <div className="text-[11px] text-amber-200/85 space-y-0.5 max-h-20 overflow-y-auto">
                {stagedWarnings.map((w, idx) => (
                  <div key={idx}>• {w}</div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={handleApplyStaged}
              style={GOLD_CTA_STYLE}
              className="w-full min-h-[42px] rounded-xl text-[#1b0f03] font-display font-extrabold text-xs tracking-wide flex items-center justify-center gap-1.5 hover:brightness-110 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>
                {isTh ? 'นำเรตดรอปนี้ไปใช้ในเกมทันที' : 'Apply Sheet Rates to Game'}
              </span>
            </button>
          </section>
        )}

        {/* Section 2: Loot Pool Preview Table */}
        <section className="p-3.5 rounded-xl bg-[#120e20]/92 border border-amber-200/20 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold text-amber-100">
              {isTh ? 'ตารางโอกาสดรอปในเกม' : 'Active Loot Table'}
              {diffCount > 0 && (
                <span className="ml-2 text-[10px] font-mono text-emerald-300">
                  ({diffCount} custom)
                </span>
              )}
            </div>
            {isCustomized && (
              <button
                type="button"
                onClick={() => {
                  onResetLootPool();
                  setStagedPool(null);
                  setStatusMessage(
                    isTh ? 'รีเซ็ตเป็นเรตดรอปเริ่มต้นแล้ว' : 'Reset loot pool to defaults.'
                  );
                }}
                className="text-[11px] font-semibold text-rose-200 hover:text-rose-100 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isTh ? 'รีเซ็ตค่าเริ่มต้น' : 'Reset Defaults'}</span>
              </button>
            )}
          </div>

          <select
            aria-label={isTh ? 'เลือกโหมดเกม' : 'Filter by Game Mode'}
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value as LootGameMode | 'ALL')}
            className="w-full min-h-[38px] px-3 rounded-lg bg-[#0b0815] border border-amber-200/25 text-xs font-semibold text-amber-50 focus:outline-none"
          >
            <option value="ALL">
              {isTh
                ? `ทุกโหมดเกม (${displayPool.length} แถว)`
                : `All Game Modes (${displayPool.length} rows)`}
            </option>
            {ALL_LOOT_GAME_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>

          <div className="space-y-2">
            {visibleRows.map((row) => {
              const baseline = defaults.find(
                (d) => d.gameMode === row.gameMode && d.itemId === row.itemId
              );
              const changed =
                baseline &&
                (baseline.rollType !== row.rollType ||
                  Math.abs(baseline.effectiveDropPct - row.effectiveDropPct) > 0.001 ||
                  baseline.qty !== row.qty);

              return (
                <div
                  key={`${row.gameMode}_${row.itemId}`}
                  className={`p-2.5 rounded-xl border flex items-center gap-2.5 ${
                    changed
                      ? 'bg-[#132125]/90 border-emerald-400/50'
                      : 'bg-[#0b0815]/90 border-white/10'
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-[#160e24] border border-amber-200/20 overflow-hidden shrink-0 flex items-center justify-center">
                    <ItemIcon itemId={row.itemId} className="w-full h-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-amber-50 truncate">
                        {row.itemName}
                      </span>
                      <span className="font-mono text-xs font-extrabold text-amber-300 tabular-nums shrink-0">
                        {Number(row.effectiveDropPct.toFixed(3))}%
                        {row.qty > 1 ? ` ×${row.qty}` : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[10px] text-stone-400 mt-0.5">
                      <span className="truncate">
                        {selectedMode === 'ALL' ? `${row.gameMode} · ` : ''}
                        {row.rollType}
                      </span>
                      {row.rollType.startsWith('Shared') && (
                        <span className="font-mono text-sky-300/90 shrink-0">
                          Pool {Number(row.poolRollPct.toFixed(2))}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Explicit User Confirmation Dialog Before Overwriting User's Google Sheet */}
      {confirmOverwriteOpen && linkedSheet && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#06040d]/85 backdrop-blur-sm px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-sheet-overwrite-title"
        >
          <div className="w-full max-w-[360px] rounded-2xl border border-amber-200/35 bg-[#100c1d] p-5 shadow-[0_24px_64px_rgba(0,0,0,0.92)] space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-300/45 flex items-center justify-center text-amber-300 shrink-0">
                <Upload className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2
                  id="confirm-sheet-overwrite-title"
                  className="font-display text-base font-bold text-amber-50"
                >
                  {isTh ? 'ยืนยันการเขียนทับ Google Sheet?' : 'Update Google Sheet Data?'}
                </h2>
                <p className="text-xs text-stone-300/85 mt-1 leading-relaxed">
                  {isTh
                    ? `การดำเนินการนี้จะล้างและเขียนทับข้อมูล ${activePool.length} แถว (A1:G${activePool.length + 1}) ในแท็บ "${selectedTabTitle}" ของไฟล์ "${linkedSheet.title}"`
                    : `This will replace cells A1:G${activePool.length + 1} (${activePool.length} loot rows) in tab "${selectedTabTitle}" of "${linkedSheet.title}".`}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOverwriteOpen(false)}
                className="min-h-[42px] rounded-xl bg-[#18132b] hover:bg-[#231b3d] border border-white/15 text-stone-200 text-xs font-bold cursor-pointer"
              >
                {isTh ? 'ยกเลิก' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmedPushToSheet()}
                style={GOLD_CTA_STYLE}
                className="min-h-[42px] rounded-xl text-[#1b0f03] font-display font-extrabold text-xs cursor-pointer hover:brightness-110"
              >
                {isTh ? 'ยืนยันอัปเดต' : 'Confirm Update'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
