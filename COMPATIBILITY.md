# Compatibility notes for 0.2.0

Research snapshot from 16 December 2026. The following links identify the code used for the local checks.

- [Aurral routing](https://github.com/lklynet/aurral/blob/9ef219941ba25a496a847131904f33d133b762e2/backend/services/downloadSourceService.ts) and [quick search](https://github.com/lklynet/aurral/blob/9ef219941ba25a496a847131904f33d133b762e2/backend/services/downloadJobs/downloadTracker.ts) explain the split sources. Other providers can still grab albums for songs.
- [Plugin adapter](https://github.com/lklynet/aurral/blob/9ef219941ba25a496a847131904f33d133b762e2/backend/services/plugins/pluginDownloadSource.ts) filters automatic album titles. [Source pipeline](https://github.com/lklynet/aurral/blob/9ef219941ba25a496a847131904f33d133b762e2/backend/services/download/sourcePipeline.ts) manages attempts and staged files.
- [Old client](https://github.com/lklynet/aurral/blob/9ef219941ba25a496a847131904f33d133b762e2/backend/services/tidarrClient.ts) uses /api/lidarr and NZBs. This plugin uses the [Tidarr processing API](https://github.com/cstaelen/tidarr/blob/35a6b2a5f877df21e4dec79fe377b2c8e51c0252/api/src/routes/processing.ts), [Tidal proxy](https://github.com/cstaelen/tidarr/blob/35a6b2a5f877df21e4dec79fe377b2c8e51c0252/api/src/proxies/tidal.ts) and [download path selection](https://github.com/cstaelen/tidarr/blob/35a6b2a5f877df21e4dec79fe377b2c8e51c0252/api/src/services/tiddl.ts). Recheck all three after Tidarr updates.
- [Aurral release judge](https://github.com/lklynet/aurral/blob/9ef219941ba25a496a847131904f33d133b762e2/backend/services/trackMatching/releaseJudge.ts) and [recording matcher](https://github.com/lklynet/aurral/blob/9ef219941ba25a496a847131904f33d133b762e2/backend/services/trackMatching/nativeMatcher.ts) remain authoritative.

| Report | Implication |
| --- | --- |
| [2528](https://github.com/lklynet/aurral/issues/2528) open | Reproduced all three single-script skips in the native matcher. Mixed-script query fallback aids discovery only. Aurral may reject a correct file. Strict album credits may also exclude an alias. |
| [2450](https://github.com/lklynet/aurral/issues/2450) open | Structured Tidal fields avoid parsing a formatted Newznab title. A synthetic four-track EP matched. The original cause is unconfirmed. A different release length or Aurral's title filter can still reject it. |
| [2563](https://github.com/lklynet/aurral/issues/2563) closed | Aurral handles duration differences with an unambiguous recording ISRC. Preserve original tags. Avoid broadening duration tolerances globally. |
| [2526](https://github.com/lklynet/aurral/issues/2526) closed | No Newznab token splitting. Preserve Indic vowel signs in URL-encoded queries. |
| [2303](https://github.com/lklynet/aurral/issues/2303) closed | Preserve disc structure, tags and numbering. Aurral checks recording identity across order, spelling and credit changes. Missing or contradictory evidence can still fail. |
| [909](https://github.com/lklynet/aurral/issues/909) closed | Keep Мой / Мои and 時 / 詩 distinct. Never substitute a romanized title for the source title. |
| [1579](https://github.com/lklynet/aurral/issues/1579) | Deduplicate listings by Tidal ID within a search. Independent requests may download the same audio again. |
| [1750](https://github.com/lklynet/aurral/issues/1750), [1749](https://github.com/lklynet/aurral/issues/1749), [1840](https://github.com/lklynet/aurral/issues/1840) | Keep track and album requests separate and reject unexpected file counts. No automatic retention of extra tracks. |
| [2812](https://github.com/lklynet/aurral/issues/2812) | Retention and expiry of Flow content belong to Aurral. This pair does not implement a temporary full-album library. |

Local validation used simulated Tidal responses and synthetic audio bytes with actual Tidarr routes, queue and processing code and the Aurral plugin runner. Routing was checked with the actual source selector and stubbed settings and clients. Release-judge tests ran with Node's test runner substituted for the test import. This does not certify live streaming, tags, disk permissions on another machine, a particular custom Tidarr image, or the complete Aurral worker and library pipeline.
