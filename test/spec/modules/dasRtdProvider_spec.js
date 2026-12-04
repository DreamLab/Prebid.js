import { expect } from 'chai';
import { dasRtdSubmodule } from 'modules/dasRtdProvider.js';
import { spec } from 'modules/dasBidAdapter.js';
import { resetSlotTargeting, storeSlotTargeting } from 'libraries/dasUtils/slotTargeting.js';

describe('dasRtdProvider', function () {
  beforeEach(function () {
    resetSlotTargeting();
  });

  it('is named das and initializes without parameters', function () {
    expect(dasRtdSubmodule.name).to.equal('das');
    expect(dasRtdSubmodule.init({ name: 'das' })).to.equal(true);
  });

  it('returns the slot key-values of the ended auction for its ad units', function () {
    storeSlotTargeting('req-1', {
      'div-top': { bidder_variant: 'v1', experiment_name: ['e1'] },
      'div-right': { bidder_variant: 'v1' }
    });

    const targeting = dasRtdSubmodule.getTargetingData(['div-top'], {}, {}, { auctionId: 'auction-1', bidderRequests: [{ bidderRequestId: 'other' }, { bidderRequestId: 'req-1' }] });

    expect(targeting).to.deep.equal({ 'div-top': { bidder_variant: 'v1', experiment_name: ['e1'] } });
  });

  it('returns an empty object for an auction without DAS data', function () {
    expect(dasRtdSubmodule.getTargetingData(['div-top'], {}, {}, { auctionId: 'other', bidderRequests: [{ bidderRequestId: 'x' }] })).to.deep.equal({});
    expect(dasRtdSubmodule.getTargetingData(['div-top'], {}, {}, { auctionId: 'other' })).to.deep.equal({});
    expect(dasRtdSubmodule.getTargetingData(['div-top'], {}, {}, undefined)).to.deep.equal({});
  });

  it('hands over what the das adapter read from response.ext.imp, also without bids', function () {
    const request = spec.buildRequests([{
      bidId: 'bid-top',
      adUnitCode: 'div-top',
      params: { site: 'site1', area: 'area1', slot: 'top', network: 'network1' },
      mediaTypes: { banner: { sizes: [[300, 250]] } }
    }], {
      auctionId: 'auction-2',
      bidderRequestId: 'req-2',
      timeout: 1000,
      refererInfo: { page: 'https://example.com' },
      ortb2: { site: {} }
    });
    spec.interpretResponse({
      body: { ext: { imp: { 'bid-top': { targeting: { bidder_variant: 'v2' } } } } }
    }, request);

    const targeting = dasRtdSubmodule.getTargetingData(['div-top'], {}, {}, { auctionId: 'auction-2', bidderRequests: [{ bidderRequestId: 'req-2' }] });

    expect(targeting).to.deep.equal({ 'div-top': { bidder_variant: 'v2' } });
  });
});
