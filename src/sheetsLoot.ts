import {
  ALL_INVENTORY_ITEMS,
  ALL_LOOT_GAME_MODES,
  LOOT_ITEM_DISPLAY_NAMES,
  getDefaultLootPool,
  type InventoryItemId,
  type LootGameMode,
  type LootPoolEntry,
  type LootRollType,
} from './game';

export class SheetsAuthError extends Error {
  constructor(message = 'Google Sheets permission expired. Please sign in with Google again.') {
    super(message);
    this.name = 'SheetsAuthError';
  }
}

export interface SpreadsheetTabInfo {
  sheetId: number;
  title: string;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
  tabs: SpreadsheetTabInfo[];
}

export interface ParsedSheetLootResult {
  entries: LootPoolEntry[];
  matchedRows: number;
  warnings: string[];
}

const SHEET_HEADERS = [
  'Game Mode',
  'Item ID',
  'Item Name',
  'Roll Type',
  'Pool Roll %',
  'Effective Drop %',
  'Qty',
];

const DEFAULT_TAB_TITLE = 'Loot Pool';

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (urlMatch?.[1]) return urlMatch[1];
  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) return trimmed;
  return null;
}

function escapeSheetTitleForA1(title: string): string {
  const escaped = title.replace(/'/g, "''");
  return `'${escaped}'`;
}

function formatPctCell(val: number): string {
  const rounded = Number(val.toFixed(3));
  return `${rounded}%`;
}

export function lootPoolToRows(entries: LootPoolEntry[]): Array<Array<string | number>> {
  return [
    SHEET_HEADERS,
    ...entries.map((e) => [
      e.gameMode,
      e.itemId,
      e.itemName,
      e.rollType,
      formatPctCell(e.poolRollPct),
      formatPctCell(e.effectiveDropPct),
      e.qty,
    ]),
  ];
}

export function lootPoolToCsv(entries: LootPoolEntry[]): string {
  return lootPoolToRows(entries)
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell);
          return s.includes(',') || s.includes('"') || s.includes('\n')
            ? `"${s.replace(/"/g, '""')}"`
            : s;
        })
        .join(',')
    )
    .join('\n');
}

async function sheetsFetchJson<T>(
  url: string,
  accessToken: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init?.headers ?? {}),
    },
  });

  if (res.status === 401) {
    throw new SheetsAuthError();
  }

  const text = await res.text();
  let parsed: Record<string, unknown> | null = null;
  try {
    parsed = text ? (JSON.parse(text) as Record<string, unknown>) : null;
  } catch {
    parsed = null;
  }

  if (!res.ok) {
    const apiErr =
      parsed && typeof parsed.error === 'object' && parsed.error !== null
        ? (parsed.error as { message?: string; status?: string })
        : null;
    const msg =
      apiErr?.message ||
      (res.status === 403
        ? 'Access denied by Google Sheets API. Make sure Google Sheets permission is granted.'
        : `Google Sheets request failed (HTTP ${res.status}).`);
    throw new Error(msg);
  }

  return (parsed ?? {}) as T;
}

export async function fetchSpreadsheetMetadata(
  spreadsheetId: string,
  accessToken: string
): Promise<SpreadsheetMetadata> {
  const fields = encodeURIComponent(
    'spreadsheetId,spreadsheetUrl,properties.title,sheets(properties(sheetId,title))'
  );
  const data = await sheetsFetchJson<{
    spreadsheetId?: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=${fields}`,
    accessToken
  );

  const tabs: SpreadsheetTabInfo[] = (data.sheets ?? [])
    .map((s) => ({
      sheetId: typeof s.properties?.sheetId === 'number' ? s.properties.sheetId : 0,
      title: String(s.properties?.title || 'Sheet1'),
    }))
    .filter((s) => Boolean(s.title));

  return {
    spreadsheetId: data.spreadsheetId || spreadsheetId,
    spreadsheetUrl:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/edit`,
    title: data.properties?.title || 'Untitled Spreadsheet',
    tabs,
  };
}

export async function writeLootPoolToSheet(
  spreadsheetId: string,
  tabTitle: string,
  entries: LootPoolEntry[],
  accessToken: string
): Promise<void> {
  const rows = lootPoolToRows(entries);
  const clearRange = encodeURIComponent(`${escapeSheetTitleForA1(tabTitle)}!A1:G200`);
  await sheetsFetchJson(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${clearRange}:clear`,
    accessToken,
    { method: 'POST', body: JSON.stringify({}) }
  );

  const targetRange = encodeURIComponent(
    `${escapeSheetTitleForA1(tabTitle)}!A1:G${rows.length}`
  );
  await sheetsFetchJson(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${targetRange}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify({
        range: `${escapeSheetTitleForA1(tabTitle)}!A1:G${rows.length}`,
        majorDimension: 'ROWS',
        values: rows,
      }),
    }
  );
}

export async function createLootPoolSpreadsheet(
  entries: LootPoolEntry[],
  accessToken: string
): Promise<SpreadsheetMetadata> {
  const created = await sheetsFetchJson<{
    spreadsheetId: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  }>('https://sheets.googleapis.com/v4/spreadsheets', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      properties: {
        title: 'Spirit Tiles — Loot Pool',
      },
      sheets: [
        {
          properties: {
            title: DEFAULT_TAB_TITLE,
            gridProperties: {
              frozenRowCount: 1,
            },
          },
        },
      ],
    }),
  });

  const actualTabTitle = created.sheets?.[0]?.properties?.title || DEFAULT_TAB_TITLE;
  const actualSheetId = created.sheets?.[0]?.properties?.sheetId ?? 0;

  await writeLootPoolToSheet(created.spreadsheetId, actualTabTitle, entries, accessToken);

  // Apply clean header styling & column widths best-effort
  try {
    await sheetsFetchJson(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(created.spreadsheetId)}:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          requests: [
            {
              repeatCell: {
                range: {
                  sheetId: actualSheetId,
                  startRowIndex: 0,
                  endRowIndex: 1,
                  startColumnIndex: 0,
                  endColumnIndex: 7,
                },
                cell: {
                  userEnteredFormat: {
                    backgroundColor: { red: 0.11, green: 0.08, blue: 0.18 },
                    textFormat: {
                      bold: true,
                      foregroundColor: { red: 0.99, green: 0.91, blue: 0.54 },
                    },
                  },
                },
                fields: 'userEnteredFormat(backgroundColor,textFormat)',
              },
            },
            {
              autoResizeDimensions: {
                dimensions: {
                  sheetId: actualSheetId,
                  dimension: 'COLUMNS',
                  startIndex: 0,
                  endIndex: 7,
                },
              },
            },
          ],
        }),
      }
    );
  } catch {
    // Styling is non-critical; data has already been written.
  }

  return {
    spreadsheetId: created.spreadsheetId,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${encodeURIComponent(created.spreadsheetId)}/edit`,
    title: created.properties?.title || 'Spirit Tiles — Loot Pool',
    tabs: [{ sheetId: actualSheetId, title: actualTabTitle }],
  };
}

function normalizeGameMode(raw: unknown): LootGameMode | null {
  const s = String(raw ?? '')
    .trim()
    .toLowerCase();
  if (!s) return null;

  for (const mode of ALL_LOOT_GAME_MODES) {
    if (mode.toLowerCase() === s) return mode;
  }
  if (s.includes('normal') || s === 'campaign') return 'Campaign (Normal Stage)';
  if (s.includes('daily') || s.includes('shrine')) return 'Daily Cursed Shrine';
  if (s.includes('endless') || s.includes('wave')) return 'Endless Mode (Per Wave)';
  if (s.includes('chest') || s.includes('15')) return 'Chapter 15-Star Chest';
  if (s.includes('pvp') || s.includes('duel')) return 'PvP Spirit Duel';
  return null;
}

function normalizeItemId(rawId: unknown, rawName?: unknown): InventoryItemId | null {
  const idStr = String(rawId ?? '')
    .trim()
    .toLowerCase();
  for (const itemId of ALL_INVENTORY_ITEMS) {
    if (itemId.toLowerCase() === idStr) return itemId;
  }

  const nameStr = String(rawName ?? '')
    .trim()
    .toLowerCase();
  const combined = idStr || nameStr;
  if (!combined) return null;

  for (const itemId of ALL_INVENTORY_ITEMS) {
    if (LOOT_ITEM_DISPLAY_NAMES[itemId].toLowerCase() === combined) return itemId;
  }
  if (combined.includes('high')) return 'highPotion';
  if (combined.includes('potion') || combined.includes('herb')) return 'potion';
  if (combined.includes('rewind')) return 'rewind';
  if (combined.includes('wind') || combined.includes('shuffle')) return 'shuffle';
  if (combined.includes('third') || combined.includes('eye')) return 'thirdEye';
  if (combined.includes('pocket')) return 'pocket';
  return null;
}

function normalizeRollType(raw: unknown, fallback: LootRollType): LootRollType {
  const s = String(raw ?? '')
    .trim()
    .toLowerCase();
  if (!s) return fallback;
  if (s.includes('shared')) return 'Shared Tool Pool (1 of 4)';
  if (s.includes('indep')) return 'Independent Roll';
  if (s.includes('guarant') || s.includes('100')) return 'Guaranteed';
  if (s.includes('none') || s === '0' || s === 'off') return 'None';
  return fallback;
}

function parsePctValue(raw: unknown, fallback: number): number | null {
  const s = String(raw ?? '')
    .trim()
    .replace(/%/g, '')
    .replace(/,/g, '');
  if (!s) return fallback;
  const num = Number(s);
  if (!Number.isFinite(num)) return null;
  return Math.max(0, Math.min(100, Number(num.toFixed(4))));
}

function parseQtyValue(raw: unknown, fallback: number): number {
  const s = String(raw ?? '').trim();
  if (!s) return fallback;
  const num = Number(s);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(99, Math.floor(num)));
}

export async function readLootPoolFromSheet(
  spreadsheetId: string,
  tabTitle: string,
  accessToken: string
): Promise<ParsedSheetLootResult> {
  const range = encodeURIComponent(`${escapeSheetTitleForA1(tabTitle)}!A1:G200`);
  const data = await sheetsFetchJson<{ values?: string[][] }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}?valueRenderOption=FORMATTED_VALUE`,
    accessToken
  );

  const rawRows = data.values ?? [];
  const defaults = getDefaultLootPool();
  const byKey = new Map<string, LootPoolEntry>();
  for (const d of defaults) {
    byKey.set(`${d.gameMode}::${d.itemId}`, { ...d });
  }

  const warnings: string[] = [];
  let matchedRows = 0;

  for (let idx = 0; idx < rawRows.length; idx++) {
    const row = rawRows[idx];
    if (!row || row.every((c) => !String(c ?? '').trim())) continue;

    // Skip header row
    const col0 = String(row[0] ?? '').trim().toLowerCase();
    const col1 = String(row[1] ?? '').trim().toLowerCase();
    if (idx === 0 && (col0.includes('game mode') || col1.includes('item'))) {
      continue;
    }
    // Gracefully skip legacy Campaign (Every 5th Stage) rows from older sheets
    if (col0.includes('5th') || col0.includes('milestone')) {
      continue;
    }

    const mode = normalizeGameMode(row[0]);
    const itemId = normalizeItemId(row[1], row[2]);
    if (!mode || !itemId) {
      warnings.push(`Row ${idx + 1}: Unrecognized Game Mode or Item ID (${row[0] || '-'} / ${row[1] || '-'})`);
      continue;
    }

    const key = `${mode}::${itemId}`;
    const baseline = byKey.get(key)!;
    const rollType = normalizeRollType(row[3], baseline.rollType);
    const parsedPool = parsePctValue(row[4], baseline.poolRollPct);
    const parsedEffective = parsePctValue(row[5], baseline.effectiveDropPct);

    if (parsedPool === null || parsedEffective === null) {
      warnings.push(`Row ${idx + 1}: Invalid percentage value.`);
      continue;
    }

    let poolRollPct = parsedPool;
    let effectiveDropPct = parsedEffective;
    let qty = parseQtyValue(row[6], baseline.qty);

    // Normalize roll types and sync Pool Roll % <-> Effective Drop % when only one column was edited
    if (rollType === 'None' || effectiveDropPct === 0 || qty === 0) {
      if (rollType === 'None') {
        effectiveDropPct = 0;
        poolRollPct = 0;
        qty = 0;
      }
    } else if (rollType === 'Guaranteed') {
      poolRollPct = 100;
      effectiveDropPct = 100;
      qty = Math.max(1, qty);
    } else if (rollType === 'Independent Roll') {
      if (
        Math.abs(parsedEffective - baseline.effectiveDropPct) < 0.0001 &&
        Math.abs(parsedPool - baseline.poolRollPct) >= 0.0001
      ) {
        effectiveDropPct = parsedPool;
      } else {
        poolRollPct = effectiveDropPct;
      }
    } else if (rollType.startsWith('Shared')) {
      if (
        Math.abs(parsedEffective - baseline.effectiveDropPct) < 0.0001 &&
        Math.abs(parsedPool - baseline.poolRollPct) >= 0.0001
      ) {
        effectiveDropPct = Number((parsedPool / 4).toFixed(4));
      }
    }

    byKey.set(key, {
      gameMode: mode,
      itemId,
      itemName: String(row[2] || baseline.itemName).trim() || baseline.itemName,
      rollType,
      poolRollPct,
      effectiveDropPct,
      qty,
    });
    matchedRows += 1;
  }

  return {
    entries: Array.from(byKey.values()),
    matchedRows,
    warnings,
  };
}
