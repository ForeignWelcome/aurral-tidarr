# Aurral Tidarr

**Maintainer wanted.** I can host this beta temporarily. My work schedule limits ongoing support and releases. If you can maintain it, please comment on [Aurral #2970](https://github.com/lklynet/aurral/issues/2970) to coordinate. This is an independent community project.

**Install the beta** using the release ZIP link in Aurral’s Settings → Plugins → Install from a link. See [release notes and known issues](CHANGELOG.md) before testing.

Community beta 0.2.1 for Aurral plugin API 1. One install link offers two independently configurable download sources.

| Source | Job | Suggested priority |
| --- | --- | --- |
| [Tidarr Tracks](tidarr-tracks) | One Tida1 track per request, including playlists and Flows | 9 |
| [Tidarr Albums](tidarr-albums) | A requested album or EP in a single Tidarr job | 10 |

## Installation

1. Use a Tidarr server signed in to Tida1, with its API key available. Use only for music you have permission to download. Plugins run server-side with filesystem access. Review the source before installing.
2. Bind the same writable host directory into both containers. For example, mount /srv/tidarr-complete at /shared/nzb_downloads in Tidarr and /downloads in Aurral. Both service users need read, write and traversal access. Keep the library and Aurral's own download directory separate. Do not grant untrusted users write access.
3. Drain downloads and back up your plugin folders and settings. Disable built-in Tidarr and any duplicate Tidarr indexer routes in Aurral. Keep the Tidarr server running. For an isolated trial temporarily disable other download sources too.
4. Paste this repository's GitHub URL in Settings → Plugins → Install from a link, check it and select both plugins. For an offline install extract the release ZIP under /config/plugins while Aurral is stopped. Each plugin needs its own folder with manifest.json, index.js and client.mjs directly inside. Restart after manual changes.
5. Enter the same Tidarr URL, API key and Aurral path in each plugin. Use a reachable URL such as http://tidarr:8484 on a shared Docker network. Protect the connection. Keep the quality limit blank to follow the server. Optional low, normal, high or max limits cannot raise a known lower server setting. Tida1 availability, your account, Atmos filtering and Aurral's quality rules still apply.
6. Enable both plugins and both download sources. Lower priority numbers run first. If your Aurral version provides an album exclusivity setting,
leave it disabled initially to allow fallback to other download
sources for missing or incomplete albums. Run the [acceptance checks](TESTING.md).
7. For updates, preserve the plugin IDs. Older Tidarr Tracks settings use the same keys. Verify them after the update. Configure Albums separately. In-flight core jobs, old source priorities, deny lists and remote-path mappings are not migrated.

## Architecture and limits

Aurral manages requests, release detection, matching, import, naming and library updates. This pair uses the [plugin API](https://docs.aurral.org/api/plugins/#download-sources). It does not register a Newznab indexer or use Aurral's Tidarr, Prowlarr or SABnzbd clients. There is no dependency on a running Lidarr instance.

API 1 may ask an album-capable source for a whole release to satisfy one song. The album search callback does not expose requestKind. The Albums manifest uses keeps to opt out of automatic track requests. This is a routing workaround. Tidarr doesn't permanently file the album. The plugin returns done with staged files, without filed. Check this behavior when upgrading Aurral. A dedicated album-requests-only flag would be preferable. A playlist containing every song is still a playlist. Aurral decides whether to retry an incomplete album track by track.

Both sources use X-Api-Key with GET /api/settings and GET /proxy/tida1/v2/search. POST /api/save queues a URL with source set to lidarr and a unique ID. GET /api/queue/list reports status. After staging or on discard, DELETE /api/remove and local cleanup target that ID. This depends on [Tidarr](https://github.com/cstaelen/tidarr) accepting custom IDs, retaining the job until polling and writing under /shared/nzb_downloads/<id>. These internal details may change. Do not run automatic sweeps on that directory. The API controls jobs. Audio bytes are copied over the shared storage. Successful staging precedes Aurral's validation and does not guarantee import.

Search preserves Unicode letters and combining marks, normalizes NFC, and retries with alternate terms. It never transliterates titles to assert identity. Album matching is deliberately conservative, including expected count when known. No edition picker, per-track selection inside an album job or automatic mapping of artist aliases. Upgrades use affirmative lossless availability signals. Availability does not guarantee delivery. Failed queue reads on rate limiting or server outages wait for the next poll. Aurral limits polling to about a day. Very large albums on slow storage may exceed the 60-second status call. Leave enough space for a temporary second copy. An interruption or cleanup failure can leave a job folder behind. Check Activity before manual cleanup.

## Development

## Testing and validation

This plugin has been tested in a real self-hosted environment

### Test environment

| Component | Environment |
| --- | --- |
| Operating system | TrueNAS SCALE |
| Deployment | Docker |
| Music discovery and management | Aurral |
| Download backend | Tidarr (TIDDL) |
| Music streaming | Navidrome |
| Plugin versions | 0.2.0 and 0.2.1 |
| Built-in Tidarr integration | Disabled during plugin testing |

### Live integration tests

| Test | Status |
| --- | --- |
| Individual track download | ✅ Passed |
| Download a single track from a multi-track album | ✅ Passed |
| Add a song to a new playlist | ✅ Passed |
| Add a song to an existing playlist | ✅ Passed |
| Full album download through a single API request | ✅ Passed |
| 12-track album download | ✅ Passed |
| Simultaneous individual track downloads | ✅ Passed |
| Independent download job identifiers | ✅ Passed |
| Download cancellation directly from Aurral | ✅ Passed |
| Invalid API key detection | ✅ Passed |
| Invalid download directory detection | ✅ Passed |
| Shared download directory cleanup | ✅ Passed |
| ReplayGain processing through Tidarr | ✅ Passed |
| File ownership and permissions | ✅ Passed |
| 16-bit / 44.1 kHz FLAC downloads | ✅ Passed |
| 24-bit / 44.1 kHz FLAC downloads | ✅ Passed |
| 24-bit / 48 kHz FLAC downloads | ✅ Passed |
| Aurral library import | ✅ Passed |
| Navidrome library detection | ✅ Passed |
| Album-only source isolation from playlist requests | ✅ Passed |
| Arabic artist and album metadata | ⚠️ Partial success |
| Album completion with previously downloaded tracks | ⚠️ Further testing required |
| Japanese and mixed-script filename verification | 🧪 Fixed in v0.2.1, pending live retest |

### Automated tests

All 14 standalone automated tests passed on v0.2.1.

| Test | Status |
| --- | --- |
| Track search and download requests | ✅ Passed |
| Album search and download requests | ✅ Passed |
| Search result deduplication | ✅ Passed |
| Album track count validation | ✅ Passed |
| Multi-disc album staging | ✅ Passed |
| Quality limits and upgrade filtering | ✅ Passed |
| Unicode and non-Latin character preservation | ✅ Passed |
| Bilingual search fallback | ✅ Passed |
| Japanese filename preservation | ✅ Passed |
| Concurrent download isolation | ✅ Passed |
| Download cancellation and cleanup | ✅ Passed |
| Missing, empty and unexpected audio files | ✅ Passed |
| Symbolic link rejection | ✅ Passed |
| Invalid download job identifiers | ✅ Passed |
| Temporary service failures and rate limiting | ✅ Passed |
| Authentication and configuration validation | ✅ Passed |

Run the automated tests locally using:

    node --test

No additional npm dependencies are required.

### Known limitations

- Mixed-script artist names and album titles may affect matching.
- Transliteration differences between TIDA1 and MusicBrainz
  metadata may cause some tracks to be rejected.
- Differences in recording duration, album editions and track
  counts may trigger Aurral's verification safeguards.
- Requesting an entire album containing previously downloaded
  tracks may result in those tracks being downloaded again.
- Final recording verification and library import are handled
  by Aurral's matching and import pipeline.
- The plugin currently depends on Tidarr's native API and
  shared download directory behavior.

### Related Aurral issues

The following issues were considered during development and testing:

- [#2528 – Mixed-script recording matching](https://github.com/lklynet/aurral/issues/2528)
- [#2450 – Exact album rejected during automatic search](https://github.com/lklynet/aurral/issues/2450)
- [#2563 – Recording duration and ISRC verification](https://github.com/lklynet/aurral/issues/2563)
- [#2526 – Hindi search query fragmentation](https://github.com/lklynet/aurral/issues/2526)
- [#2303 – Album track order and artist credit differences](https://github.com/lklynet/aurral/issues/2303)
- [#909 – Non-Latin title matching](https://github.com/lklynet/aurral/issues/909)
- [#1750 – Downloading an entire album for a single track](https://github.com/lklynet/aurral/issues/1750)

> [!NOTE]
> Live integration testing was primarily performed on v0.2.0.
> Version 0.2.1 includes additional filename preservation fixes
> and automated regression tests.
>
> This project is currently a community beta. Additional testing,
> feedback and contributions are welcome.
