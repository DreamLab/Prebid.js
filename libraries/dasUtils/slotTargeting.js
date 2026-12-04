/**
 * Slot key-values returned by the DAS bidder in `response.ext.imp[impid].targeting`.
 *
 * They describe the slot, not an offer (e.g. the bidder variant and experiments that
 * handled it), so they are sent to the ad server for every slot DAS was asked about,
 * also when DAS lost or did not bid. The das bid adapter stores them here per auction
 * and the das RTD module hands them over as ad unit targeting at auction end.
 */

// Auctions whose data was stored but never taken (no RTD module configured, response
// after auction end) are dropped once more auctions than this are kept.
export const MAX_AUCTIONS = 20;

const byAuction = new Map();

/**
 * @param {string} auctionId
 * @param {Object<string, Object>} targetingByAdUnit ad unit code -> key-values
 */
export function storeSlotTargeting(auctionId, targetingByAdUnit) {
  if (!auctionId || !targetingByAdUnit || !Object.keys(targetingByAdUnit).length) {
    return;
  }
  const stored = byAuction.get(auctionId) || {};
  Object.entries(targetingByAdUnit).forEach(([adUnitCode, targeting]) => {
    stored[adUnitCode] = Object.assign(stored[adUnitCode] || {}, targeting);
  });
  byAuction.delete(auctionId); // re-insert as the newest
  byAuction.set(auctionId, stored);
  while (byAuction.size > MAX_AUCTIONS) {
    byAuction.delete(byAuction.keys().next().value);
  }
}

/**
 * Returns the stored key-values of the auction for the given ad units and forgets the
 * auction.
 * @param {string} auctionId
 * @param {string[]} adUnitCodes
 * @returns {Object<string, Object>} ad unit code -> key-values
 */
export function takeSlotTargeting(auctionId, adUnitCodes) {
  const stored = byAuction.get(auctionId);
  byAuction.delete(auctionId);
  const result = {};
  if (!stored) {
    return result;
  }
  (adUnitCodes || []).forEach((adUnitCode) => {
    if (stored[adUnitCode]) {
      result[adUnitCode] = stored[adUnitCode];
    }
  });
  return result;
}

export function resetSlotTargeting() {
  byAuction.clear();
}
