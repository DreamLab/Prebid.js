import { expect } from 'chai';
import {
  MAX_REQUESTS,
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

    expect(takeSlotTargeting(['a1'], ['div-top', 'div-other'])).to.deep.equal({
      'div-top': { bidder_variant: 'v1' }
    });
  });

  it('forgets the request once taken', function () {
    storeSlotTargeting('a1', { 'div-top': { bidder_variant: 'v1' } });

    takeSlotTargeting(['a1'], ['div-top']);

    expect(takeSlotTargeting(['a1'], ['div-top'])).to.deep.equal({});
  });

  it('merges key-values stored for the same request', function () {
    storeSlotTargeting('a1', { 'div-top': { bidder_variant: 'v1' } });
    storeSlotTargeting('a1', {
      'div-top': { experiment_name: ['e1'] },
      'div-right': { bidder_variant: 'v2' }
    });

    expect(takeSlotTargeting(['a1'], ['div-top', 'div-right'])).to.deep.equal({
      'div-top': { bidder_variant: 'v1', experiment_name: ['e1'] },
      'div-right': { bidder_variant: 'v2' }
    });
  });

  it('merges the requests of one auction and keeps other requests apart', function () {
    storeSlotTargeting('r1', { 'div-top': { bidder_variant: 'v1' } });
    storeSlotTargeting('r2', { 'div-right': { bidder_variant: 'v2' } });
    storeSlotTargeting('r3', { 'div-top': { bidder_variant: 'v3' } });

    expect(takeSlotTargeting(['r1', 'r2', 'other'], ['div-top', 'div-right'])).to.deep.equal({
      'div-top': { bidder_variant: 'v1' },
      'div-right': { bidder_variant: 'v2' }
    });
    expect(takeSlotTargeting(['r3'], ['div-top'])).to.deep.equal({ 'div-top': { bidder_variant: 'v3' } });
  });

  it('keeps requests apart', function () {
    storeSlotTargeting('a1', { 'div-top': { bidder_variant: 'v1' } });
    storeSlotTargeting('a2', { 'div-top': { bidder_variant: 'v2' } });

    expect(takeSlotTargeting(['a2'], ['div-top'])).to.deep.equal({ 'div-top': { bidder_variant: 'v2' } });
    expect(takeSlotTargeting(['a1'], ['div-top'])).to.deep.equal({ 'div-top': { bidder_variant: 'v1' } });
  });

  it('ignores empty input', function () {
    storeSlotTargeting(undefined, { 'div-top': { bidder_variant: 'v1' } });
    storeSlotTargeting('a1', {});
    storeSlotTargeting('a1', undefined);

    expect(takeSlotTargeting(undefined, ['div-top'])).to.deep.equal({});
    expect(takeSlotTargeting(['a1'], ['div-top'])).to.deep.equal({});
    expect(takeSlotTargeting(['a1'], undefined)).to.deep.equal({});
  });

  it('drops the oldest requests that were never taken', function () {
    for (let i = 0; i <= MAX_REQUESTS; i++) {
      storeSlotTargeting(`a${i}`, { 'div-top': { bidder_variant: `v${i}` } });
    }

    expect(takeSlotTargeting(['a0'], ['div-top'])).to.deep.equal({});
    expect(takeSlotTargeting([`a${MAX_REQUESTS}`], ['div-top'])).to.deep.equal({
      'div-top': { bidder_variant: `v${MAX_REQUESTS}` }
    });
  });
});
