/**
 * This module adds the DAS provider to the real time data module.
 * The {@link module:modules/realTimeData} module is required.
 *
 * The das bid adapter receives slot key-values from the DAS bidder in
 * `response.ext.imp[impid].targeting` (e.g. the bidder variant and experiments that
 * handled the slot). They describe the slot, not a bid, so this module sets them as ad
 * unit targeting at auction end: they reach the ad server for every slot DAS was asked
 * about, also when DAS lost the auction or did not bid.
 * @module modules/dasRtdProvider
 * @requires module:modules/realTimeData
 */

import { submodule } from '../src/hook.js';
import { takeSlotTargeting } from '../libraries/dasUtils/slotTargeting.js';
import type { RtdProviderSpec } from './rtdModule/spec.ts';

declare module './rtdModule/spec' {
  interface ProviderConfig {
    // no parameters
    das: Record<string, never>;
  }
}

export const dasRtdSubmodule: RtdProviderSpec<'das'> = {
  name: 'das',
  init: () => true,
  getTargetingData(adUnitCodes, config, userConsent, auction) {
    const bidderRequestIds = (auction?.bidderRequests || []).map((bidderRequest) => bidderRequest.bidderRequestId);
    return takeSlotTargeting(bidderRequestIds, adUnitCodes);
  },
};

submodule('realTimeData', dasRtdSubmodule);
