/**
 * Slot key-values returned by the DAS bidder in `response.ext.imp[impid].targeting`.
 *
 * They describe the slot, not an offer (e.g. the bidder variant and experiments that
 * handled it), so they are sent to the ad server for every slot DAS was asked about,
 * also when DAS lost or did not bid. The das bid adapter stores them here per bidder
 * request and the das RTD module hands them over as ad unit targeting at auction end.
 *
 * Keyed by `bidderRequestId`, not `auctionId`: adapters get `auctionId` only with
 * `enableTIDs`, while the bidder request id is always there and the RTD module finds it
 * in `auction.bidderRequests`.
 */

// Bidder requests whose data was stored but never taken (no RTD module configured,
// response after auction end) are dropped once more than this are kept.
export const MAX_REQUESTS = 50;

const byRequest = new Map();

/**
 * @param {string} bidderRequestId
 * @param {Object<string, Object>} targetingByAdUnit ad unit code -> key-values
 */
export function storeSlotTargeting(bidderRequestId, targetingByAdUnit) {
  if (!bidderRequestId || !targetingByAdUnit || !Object.keys(targetingByAdUnit).length) {
    return;
  }
  const stored = byRequest.get(bidderRequestId) || {};
  Object.entries(targetingByAdUnit).forEach(([adUnitCode, targeting]) => {
    stored[adUnitCode] = Object.assign(stored[adUnitCode] || {}, targeting);
  });
  byRequest.delete(bidderRequestId); // re-insert as the newest
  byRequest.set(bidderRequestId, stored);
  while (byRequest.size > MAX_REQUESTS) {
    byRequest.delete(byRequest.keys().next().value);
  }
}

/**
 * Returns the key-values stored for the given bidder requests (one auction) for the
 * given ad units and forgets those requests.
 * @param {string[]} bidderRequestIds
 * @param {string[]} adUnitCodes
 * @returns {Object<string, Object>} ad unit code -> key-values
 */
export function takeSlotTargeting(bidderRequestIds, adUnitCodes) {
  const result = {};
  (bidderRequestIds || []).forEach((bidderRequestId) => {
    const stored = byRequest.get(bidderRequestId);
    byRequest.delete(bidderRequestId);
    if (!stored) {
      return;
    }
    (adUnitCodes || []).forEach((adUnitCode) => {
      if (stored[adUnitCode]) {
        result[adUnitCode] = Object.assign(result[adUnitCode] || {}, stored[adUnitCode]);
      }
    });
  });
  return result;
}

export function resetSlotTargeting() {
  byRequest.clear();
}
