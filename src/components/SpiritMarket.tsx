import React, { useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  Coins,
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
  onBuyListing: (listing: MarketListing) => Promise<void>;
  onCreateListing: (itemId: InventoryItemId, price: number) => Promise<boolean>;
  onCancelListing: (listing: MarketListing) => Promise<void>;
  onBack: () => void;
}

function getItemSurfaceClass(itemId: InventoryItemId): string {
  if (itemId === 'potion') {
    return 'border-2 border-emerald-300/75 border-b-[4px] border-b-[#071f1a] bg-[#102926]/90 shadow-[0_6px_18px_rgba(16,185,129,0.16)]';
  }
  if (itemId === 'highPotion') {
    return 'border-2 border-purple-300/80 border-b-[4px] border-b-[#190a2e] bg-[#24133d]/90 shadow-[0_6px_18px_rgba(192,132,252,0.2)]';
  }
  return 'border border-purple-300/20 border-b-[4px] border-b-[#0a0514] bg-[#1c122e]/92';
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
    <div className="relative z-10 flex-1 flex flex-col min-h-0 animate-fade-in">
      {/* Cute Storybook Portrait Top Bar */}
      <header className="shrink-0 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-purple-300/20 bg-[#170e27]/96 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-w-[44px] min-h-[44px] -ml-1 rounded-2xl flex items-center justify-center text-purple-100 hover:text-amber-200 hover:bg-[#25173d] transition cursor-pointer shrink-0"
          aria-label={t.menu}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <Store className="w-4 h-4 text-amber-300 shrink-0" />
          <h1 className="font-display text-lg font-bold text-amber-50 truncate">
            {t.market}
          </h1>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center gap-1 font-mono text-xs font-bold text-amber-200 tabular-nums px-2.5 py-1.5 rounded-xl bg-[#10081d] border border-amber-300/30">
            <Coins className="w-3.5 h-3.5 text-amber-300" />
            <span>{progress.spiritCoins}</span>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="min-w-[44px] min-h-[44px] rounded-2xl flex items-center justify-center text-purple-200 hover:text-amber-200 hover:bg-[#25173d] transition cursor-pointer"
            aria-label="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Sub-header Controls: Segmented Browse / Sell Tabs */}
      <div className="shrink-0 px-4 pt-3 pb-2 space-y-2.5 bg-[#120a20]/85">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#0e071a] border border-purple-300/20">
          <button
            type="button"
            onClick={() => {
              setLocalErr(null);
              setTab('browse');
            }}
            className={`min-h-[40px] rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap px-3 ${
              tab === 'browse'
                ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#221006] shadow-sm'
                : 'text-purple-200/75 hover:text-purple-50'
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
            className={`min-h-[40px] rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap px-3 ${
              tab === 'sell'
                ? 'bg-gradient-to-b from-emerald-300 to-emerald-500 text-[#05241c] shadow-sm'
                : 'text-purple-200/75 hover:text-purple-50'
            }`}
          >
            {t.marketSell}
          </button>
        </div>

        {tab === 'browse' && isOnline && (
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-xs text-purple-200/80 flex items-center gap-1.5 whitespace-nowrap">
              <ArrowUpDown className="w-3.5 h-3.5 text-amber-300" />
              <span>{t.marketPriceLabel}</span>
            </span>
            <div className="flex items-center gap-1 p-0.5 rounded-xl bg-[#0e071a] border border-purple-300/20">
              <button
                type="button"
                onClick={() => onChangeSort('asc')}
                className={`min-h-[36px] px-2.5 rounded-lg text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                  sortDir === 'asc'
                    ? 'bg-amber-400 text-[#221006]'
                    : 'text-purple-200/70 hover:text-purple-50'
                }`}
              >
                {t.marketSortLowHigh}
              </button>
              <button
                type="button"
                onClick={() => onChangeSort('desc')}
                className={`min-h-[36px] px-2.5 rounded-lg text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                  sortDir === 'desc'
                    ? 'bg-amber-400 text-[#221006]'
                    : 'text-purple-200/70 hover:text-purple-50'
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
        {(error || localErr) && (
          <div className="p-3 rounded-2xl bg-rose-950/70 border border-rose-400/45 text-xs text-rose-100 break-words">
            {localErr || error}
          </div>
        )}

        {!isOnline ? (
          <div className="py-16 text-center text-sm text-purple-200/75">{t.marketOffline}</div>
        ) : tab === 'browse' ? (
          loading ? (
            <div className="py-16 text-center text-sm text-purple-200/75">{t.marketLoading}</div>
          ) : listings.length === 0 ? (
            <div className="py-14 px-4 text-center text-sm text-purple-200/75 rounded-3xl border border-purple-300/20 bg-[#1a102c]/85">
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
                    <div className="w-14 h-14 rounded-2xl bg-[#160a24] border border-purple-300/30 overflow-hidden shrink-0 flex items-center justify-center shadow-[0_4px_12px_rgba(6,3,15,0.5)]">
                      <ItemIcon itemId={listing.itemId} className="w-full h-full" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-amber-50 truncate">{meta.name}</div>
                      <p className="text-xs text-purple-200/75 leading-snug line-clamp-2 mt-0.5">
                        {meta.desc}
                      </p>
                      <div className="mt-1.5 text-[11px] text-purple-300/65 truncate">
                        {isMine ? (
                          <span className="text-teal-300 font-semibold">{t.marketYourListing}</span>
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
                          className="min-h-[42px] px-3.5 rounded-xl bg-[#27193f] hover:bg-[#332152] border border-purple-300/30 border-b-[3px] border-b-[#0a0514] text-purple-100 text-xs font-bold transition cursor-pointer whitespace-nowrap disabled:opacity-50"
                        >
                          {isBusy ? '...' : t.marketCancelBtn}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!currentUser || !canAfford || Boolean(actionPendingId)}
                          onClick={() => void onBuyListing(listing)}
                          className={`min-h-[42px] px-4 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                            currentUser && canAfford
                              ? 'bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-110 border-b-[3px] border-b-amber-800 text-[#221006] cursor-pointer'
                              : 'bg-[#1a112a] text-purple-300/40 cursor-not-allowed'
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
              <div className="py-12 px-4 text-center text-sm text-purple-200/75 rounded-3xl border border-purple-300/20 bg-[#1a102c]/85">
                {t.marketNoSellItems}
              </div>
            ) : (
              <form onSubmit={(e) => void handleListSubmit(e)} className="space-y-4">
                <div>
                  <div className="text-xs font-semibold text-purple-200/80 mb-2">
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
                          )} ${selected ? 'ring-2 ring-amber-300' : 'opacity-80 hover:opacity-100'}`}
                        >
                          <div className="w-11 h-11 rounded-xl bg-[#160a24] border border-purple-300/25 overflow-hidden shrink-0">
                            <ItemIcon itemId={itemId} className="w-full h-full" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-amber-50 truncate">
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
                  <p className="text-xs text-purple-100/85 leading-relaxed px-0.5">
                    {t.items[effectiveSelectedItem].desc}
                  </p>
                )}

                <div className="space-y-2.5 pt-1">
                  <label className="block">
                    <span className="text-xs font-semibold text-purple-200/80">{t.marketSetPrice}</span>
                    <div className="mt-1.5 relative">
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={99999}
                        step={1}
                        value={priceInput}
                        onChange={(e) => setPriceInput(e.target.value)}
                        className="w-full h-12 pl-3.5 pr-10 rounded-2xl bg-[#140b24] border border-purple-300/30 focus:border-amber-300 focus:outline-none font-mono text-base font-bold text-amber-300 tabular-nums"
                      />
                      <Coins className="w-4 h-4 text-amber-300/85 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </label>
                  <button
                    type="submit"
                    disabled={!currentUser || !effectiveSelectedItem || Boolean(actionPendingId)}
                    className="w-full min-h-[50px] rounded-2xl bg-gradient-to-b from-emerald-300 to-emerald-500 hover:brightness-110 border-b-[4px] border-b-emerald-800 disabled:opacity-45 text-[#05241c] font-bold text-sm transition cursor-pointer whitespace-nowrap"
                  >
                    {actionPendingId === 'create' ? '...' : t.marketListBtn}
                  </button>
                </div>
              </form>
            )}

            {myActiveListings.length > 0 && (
              <div className="pt-4 border-t border-purple-300/20 space-y-2.5">
                <div className="text-xs font-bold text-purple-100">{t.marketMyListings}</div>
                {myActiveListings.map((listing) => (
                  <div
                    key={listing.id}
                    className={`p-3 rounded-2xl flex items-center justify-between gap-3 ${getItemSurfaceClass(
                      listing.itemId
                    )}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#160a24] border border-purple-300/25 overflow-hidden shrink-0">
                        <ItemIcon itemId={listing.itemId} className="w-full h-full" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-amber-50 truncate">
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
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#27193f] hover:bg-[#332152] border border-purple-300/30 text-purple-100 text-xs font-semibold transition cursor-pointer whitespace-nowrap"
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
