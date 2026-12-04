# Overview

```
Module Name: DAS Rtd Provider
Module Type: Rtd Provider
Maintainer: support@ringpublishing.com
```

# Description

Sets the slot key-values returned by the DAS bidder as ad unit targeting, so they reach
the ad server for every slot DAS was asked about, also when DAS lost the auction or did
not bid.

The das bid adapter reads them from `response.ext.imp[impid].targeting` and keeps them
per auction; this module hands them over at auction end (`getTargetingData`). Today these
are `bidder_variant` and `experiment_name`. The module has no parameters and does not
delay the auction.

Requires the `dasBidAdapter` and `rtdModule` modules.

# Integration

```
gulp build --modules=rtdModule,dasBidAdapter,dasRtdProvider,...
```

```javascript
pbjs.setConfig({
  realTimeData: {
    dataProviders: [{
      name: 'das'
    }]
  }
});
```

Custom keys reach the ad server only when targeting is not limited to an allow list
(`targetingControls.allowTargetingKeys`), or when the keys are on that list.
