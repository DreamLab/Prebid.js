import { expect } from 'chai';
import {
  MAX_AUCTIONS,
  resetSlotTargeting,
  storeSlotTargeting,
  takeSlotTargeting
} from '../../../../libraries/dasUtils/slotTargeting.js';

describe('dasUtils slotTargeting', function () {
  beforeEach(function () {
    resetSlotTargeting();
  });

  it('returns the stored key-values of the requested ad units only', function () {
    storeSlotTargeting('a1', {
      'div-top': { bidder_variant: 'v1' },
      'div-right': { bidder_variant: 'v2' }
    });

    expect(takeSlotTargeting('a1', ['div-top', 'div-other'])).to.deep.equal({
      'div-top': { bidder_variant: 'v1' }
    });
  });

  it('forgets the auction once taken', function () {
    storeSlotTargeting('a1', { 'div-top': { bidder_variant: 'v1' } });

    takeSlotTargeting('a1', ['div-top']);

    expect(takeSlotTargeting('a1', ['div-top'])).to.deep.equal({});
  });

  it('merges key-values stored for the same auction', function () {
    storeSlotTargeting('a1', { 'div-top': { bidder_variant: 'v1' } });
    storeSlotTargeting('a1', {
      'div-top': { experiment_name: ['e1'] },
      'div-right': { bidder_variant: 'v2' }
    });

    expect(takeSlotTargeting('a1', ['div-top', 'div-right'])).to.deep.equal({
      'div-top': { bidder_variant: 'v1', experiment_name: ['e1'] },
      'div-right': { bidder_variant: 'v2' }
    });
  });

  it('keeps auctions apart', function () {
    storeSlotTargeting('a1', { 'div-top': { bidder_variant: 'v1' } });
    storeSlotTargeting('a2', { 'div-top': { bidder_variant: 'v2' } });

    expect(takeSlotTargeting('a2', ['div-top'])).to.deep.equal({ 'div-top': { bidder_variant: 'v2' } });
    expect(takeSlotTargeting('a1', ['div-top'])).to.deep.equal({ 'div-top': { bidder_variant: 'v1' } });
  });

  it('ignores empty input', function () {
    storeSlotTargeting(undefined, { 'div-top': { bidder_variant: 'v1' } });
    storeSlotTargeting('a1', {});
    storeSlotTargeting('a1', undefined);

    expect(takeSlotTargeting(undefined, ['div-top'])).to.deep.equal({});
    expect(takeSlotTargeting('a1', ['div-top'])).to.deep.equal({});
    expect(takeSlotTargeting('a1', undefined)).to.deep.equal({});
  });

  it('drops the oldest auctions that were never taken', function () {
    for (let i = 0; i <= MAX_AUCTIONS; i++) {
      storeSlotTargeting(`a${i}`, { 'div-top': { bidder_variant: `v${i}` } });
    }

    expect(takeSlotTargeting('a0', ['div-top'])).to.deep.equal({});
    expect(takeSlotTargeting(`a${MAX_AUCTIONS}`, ['div-top'])).to.deep.equal({
      'div-top': { bidder_variant: `v${MAX_AUCTIONS}` }
    });
  });
});
