import React, { useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  Coins,
  LogIn,
  RefreshCw,
  Store,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { ALL_INVENTORY_ITEMS, type InventoryItemId } from '../game';
import { i18n, type Lang } from '../i18n';
import { ItemIcon } from '../tileArt';
import {
  getItemCountFromProgress,
  type MarketListing,
  type PlayerProgress,
} from '../firebase';

interface SpiritMarketProps {
  lang: Lang;
  progress: PlayerProgress;
  listings: MarketListing[];
  sortDir: 'asc' | 'desc';
  loading: boolean;
  actionPendingId: string | null;
  error: string | null;
  isOnline: boolean;
  currentUser: User | null;
  onChangeSort: (dir: 'asc' | 'desc') => void;
  onRefresh: () => void;
  onSignIn: () => void;
  onBuyListing: (listing: MarketListing) => Promise<void>;
  onCreateListing: (itemId: InventoryItemId, price: number) => Promise<boolean>;
  onCancelListing: (listing: MarketListing) => Promise<void>;
  onBack: () => void;
}

function getItemSurfaceClass(itemId: InventoryItemId): string {
  if (itemId === 'potion') {
    return 'border-2 border-emerald-400/85 bg-emerald-950/20';
  }
  if (itemId === 'highPotion') {
    return 'border-2 border-purple-400/90 bg-purple-950/20';
  }
  return 'border border-stone-800 bg-[#14111e]';
}

export const SpiritMarket: React.FC<SpiritMarketProps> = ({
  lang,
  progress,
  listings,
  sortDir,
  loading,
  actionPendingId,
  error,
  isOnline,
  currentUser,
  onChangeSort,
  onRefresh,
  onSignIn,
  onBuyListing,
  onCreateListing,
  onCancelListing,
  onBack,
}) => {
  const t = i18n[lang];
  const [tab, setTab] = useState<'browse' | 'sell'>('browse');
  const ownedItems = ALL_INVENTORY_ITEMS.filter(
    (itemId) => getItemCountFromProgress(progress, itemId) > 0
  );
  const [selectedSellItem, setSelectedSellItem] = useState<InventoryItemId>(
    () => ownedItems[0] ?? 'rewind'
  );
  const [priceInput, setPriceInput] = useState<string>('25');
  const [localErr, setLocalErr] = useState<string | null>(null);

  const effectiveSelectedItem: InventoryItemId | null =
    ownedItems.includes(selectedSellItem) ? selectedSellItem : ownedItems[0] ?? null;

  const myActiveListings = currentUser
    ? listings.filter((l) => l.sellerUid === currentUser.uid)
    : [];

  const handleListSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalErr(null);
    if (!effectiveSelectedItem) return;
    const parsedPrice = Math.floor(Number(priceInput));
    if (!Number.isFinite(parsedPrice) || parsedPrice < 1 || parsedPrice > 99999) {
      setLocalErr(t.marketInvalidPrice);
      return;
    }
    const ok = await onCreateListing(effectiveSelectedItem, parsedPrice);
    if (ok) {
      setPriceInput('25');
    }
  };

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0">
      {/* Compact Portrait Top Bar */}
      <header className="shrink-0 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-stone-800/85 bg-[#0b0912]/90 backdrop-blur-md flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-w-[44px] min-h-[44px] -ml-1 rounded-xl flex items-center justify-center text-stone-300 hover:text-white hover:bg-stone-900/80 transition cursor-pointer shrink-0"
          aria-label={t.menu}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <Store className="w-4 h-4 text-amber-400 shrink-0" />
          <h1 className="font-display text-lg font-bold text-stone-50 truncate">
            {t.market}
          </h1>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center gap-1 font-mono text-xs font-bold text-amber-300 tabular-nums px-2 py-1.5 rounded-lg bg-stone-950/90 border border-stone-800">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span>{progress.spiritCoins}</span>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-stone-400 hover:text-stone-100 hover:bg-stone-900/80 transition cursor-pointer"
            aria-label="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Sub-header Controls: Segmented Browse / Sell Tabs */}
      <div className="shrink-0 px-4 pt-3 pb-2 space-y-2.5 bg-[#09080f]/80">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-stone-950 border border-stone-800/90">
          <button
            type="button"
            onClick={() => {
              setLocalErr(null);
              setTab('browse');
            }}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap px-3 ${
              tab === 'browse'
                ? 'bg-amber-500 text-stone-950 shadow-sm'
                : 'text-stone-400 hover:text-stone-100'
            }`}
          >
            {t.marketBrowse}
          </button>
          <button
            type="button"
            onClick={() => {
              setLocalErr(null);
              setTab('sell');
            }}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap px-3 ${
              tab === 'sell'
                ? 'bg-emerald-500 text-stone-950 shadow-sm'
                : 'text-stone-400 hover:text-stone-100'
            }`}
          >
            {t.marketSell}
          </button>
        </div>

        {tab === 'browse' && isOnline && (
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-xs text-stone-400 flex items-center gap-1.5 whitespace-nowrap">
              <ArrowUpDown className="w-3.5 h-3.5 text-amber-300" />
              <span>{t.marketPriceLabel}</span>
            </span>
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-stone-950 border border-stone-800">
              <button
                type="button"
                onClick={() => onChangeSort('asc')}
                className={`min-h-[32px] px-2.5 rounded-md text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                  sortDir === 'asc'
                    ? 'bg-amber-500 text-stone-950'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                {t.marketSortLowHigh}
              </button>
              <button
                type="button"
                onClick={() => onChangeSort('desc')}
                className={`min-h-[32px] px-2.5 rounded-md text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                  sortDir === 'desc'
                    ? 'bg-amber-500 text-stone-950'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                {t.marketSortHighLow}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Scrollable Portrait Content Area */}
      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-3">
        {!currentUser && (
          <div className="p-3.5 rounded-2xl bg-[#161221] border border-amber-500/25 space-y-2.5">
            <p className="text-xs text-stone-300 leading-relaxed">{t.marketSignInRequired}</p>
            <button
              type="button"
              onClick={onSignIn}
              className="w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.signInGoogle}</span>
            </button>
          </div>
        )}

        {(error || localErr) && (
          <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-xs text-red-200 break-words">
            {localErr || error}
          </div>
        )}

        {!isOnline ? (
          <div className="py-16 text-center text-sm text-stone-400">{t.marketOffline}</div>
        ) : tab === 'browse' ? (
          loading ? (
            <div className="py-16 text-center text-sm text-stone-400">{t.marketLoading}</div>
          ) : listings.length === 0 ? (
            <div className="py-14 px-4 text-center text-sm text-stone-400 rounded-2xl border border-stone-800/70 bg-[#120f1a]">
              {t.marketEmpty}
            </div>
          ) : (
            <div className="space-y-2.5">
              {listings.map((listing) => {
                const meta = t.items[listing.itemId];
                const isMine = Boolean(currentUser && listing.sellerUid === currentUser.uid);
                const canAfford = progress.spiritCoins >= listing.price;
                const isBusy = actionPendingId === listing.id;

                return (
                  <div
                    key={listing.id}
                    className={`p-3.5 rounded-2xl flex items-center gap-3.5 ${getItemSurfaceClass(
                      listing.itemId
                    )}`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#0a0811] p-1.5 shrink-0 flex items-center justify-center">
                      <ItemIcon itemId={listing.itemId} className="w-full h-full" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-stone-100 truncate">{meta.name}</div>
                      <p className="text-xs text-stone-400 leading-snug line-clamp-2 mt-0.5">
                        {meta.desc}
                      </p>
                      <div className="mt-1.5 text-[11px] text-stone-500 truncate">
                        {isMine ? (
                          <span className="text-cyan-300/90 font-medium">{t.marketYourListing}</span>
                        ) : (
                          <span>
                            {t.marketSellerLabel}: {listing.sellerName}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex items-center gap-1 font-mono text-sm font-extrabold text-amber-300 tabular-nums">
                        <Coins className="w-3.5 h-3.5" />
                        <span>{listing.price}</span>
                      </div>
                      {isMine ? (
                        <button
                          type="button"
                          disabled={Boolean(actionPendingId)}
                          onClick={() => void onCancelListing(listing)}
                          className="min-h-[38px] px-3.5 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-200 text-xs font-semibold transition cursor-pointer whitespace-nowrap disabled:opacity-50"
                        >
                          {isBusy ? '...' : t.marketCancelBtn}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!currentUser || !canAfford || Boolean(actionPendingId)}
                          onClick={() => void onBuyListing(listing)}
                          className={`min-h-[38px] px-4 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                            currentUser && canAfford
                              ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 cursor-pointer'
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          {isBusy ? '...' : t.marketBuyBtn}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="space-y-5">
            {ownedItems.length === 0 ? (
              <div className="py-12 px-4 text-center text-sm text-stone-400 rounded-2xl border border-stone-800/70 bg-[#120f1a]">
                {t.marketNoSellItems}
              </div>
            ) : (
              <form onSubmit={(e) => void handleListSubmit(e)} className="space-y-4">
                <div>
                  <div className="text-xs font-medium text-stone-400 mb-2">
                    {t.marketSelectItem}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {ownedItems.map((itemId) => {
                      const count = getItemCountFromProgress(progress, itemId);
                      const meta = t.items[itemId];
                      const selected = effectiveSelectedItem === itemId;
                      return (
                        <button
                          key={itemId}
                          type="button"
                          onClick={() => setSelectedSellItem(itemId)}
                          className={`p-3 rounded-2xl text-left flex items-center gap-2.5 transition cursor-pointer ${getItemSurfaceClass(
                            itemId
                          )} ${selected ? 'ring-2 ring-amber-400' : 'opacity-80 hover:opacity-100'}`}
                        >
                          <div className="w-9 h-9 rounded-lg bg-[#0a0811] p-1 shrink-0">
                            <ItemIcon itemId={itemId} className="w-full h-full" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-stone-100 truncate">
                              {meta.name}
                            </div>
                            <div className="text-[11px] font-mono text-amber-300 tabular-nums mt-0.5">
                              {t.ownedLabel}: {count}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {effectiveSelectedItem && (
                  <p className="text-xs text-stone-300/90 leading-relaxed px-0.5">
                    {t.items[effectiveSelectedItem].desc}
                  </p>
                )}

                <div className="space-y-2.5 pt-1">
                  <label className="block">
                    <span className="text-xs font-medium text-stone-400">{t.marketSetPrice}</span>
                    <div className="mt-1.5 relative">
                      <input
                        type="number"
                        min={1}
                        max={99999}
                        step={1}
                        value={priceInput}
                        onChange={(e) => setPriceInput(e.target.value)}
                        className="w-full h-12 pl-3.5 pr-10 rounded-xl bg-[#120f1a] border border-stone-700 focus:border-amber-400 focus:outline-none font-mono text-base font-bold text-amber-300 tabular-nums"
                      />
                      <Coins className="w-4 h-4 text-amber-400/80 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </label>
                  <button
                    type="submit"
                    disabled={!currentUser || !effectiveSelectedItem || Boolean(actionPendingId)}
                    className="w-full min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-bold text-sm transition cursor-pointer whitespace-nowrap"
                  >
                    {actionPendingId === 'create' ? '...' : t.marketListBtn}
                  </button>
                </div>
              </form>
            )}

            {myActiveListings.length > 0 && (
              <div className="pt-4 border-t border-stone-800/85 space-y-2.5">
                <div className="text-xs font-semibold text-stone-300">{t.marketMyListings}</div>
                {myActiveListings.map((listing) => (
                  <div
                    key={listing.id}
                    className={`p-3 rounded-2xl flex items-center justify-between gap-3 ${getItemSurfaceClass(
                      listing.itemId
                    )}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#0a0811] p-1 shrink-0">
                        <ItemIcon itemId={listing.itemId} className="w-full h-full" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-stone-100 truncate">
                          {t.items[listing.itemId].name}
                        </div>
                        <div className="text-[11px] font-mono text-amber-300 tabular-nums">
                          {listing.price} {t.marketCoinsUnit}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(actionPendingId)}
                      onClick={() => void onCancelListing(listing)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-200 text-xs font-semibold transition cursor-pointer whitespace-nowrap"
                    >
                      {actionPendingId === listing.id ? '...' : t.marketCancelBtn}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
