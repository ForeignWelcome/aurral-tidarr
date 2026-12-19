# Live acceptance checklist

Use a separate test library and config where possible. Record Aurral version, Tidarr image digest, tiddl version and plugin versions. Pick music available in your region that you have permission to download. Choose items absent from the library. Existing files can suppress the request entirely. Do not delete music to force a test.

## Observe the whole path

Start with no active jobs. Disable built-in Tidarr, any parallel Tidarr route, and other Aurral download sources. Leave the two plugins enabled, album exclusivity off. Open Activity. Start separate terminals on the Docker host, replacing container names as needed.

```sh
docker exec aurral tail -n 0 -f /config/logs/aurral.log
```

```sh
docker logs --tail 0 -f tidarr-lidarr
```

```sh
docker exec aurral sh -c 'ls -la /downloads'
```

Verify the URL kind, plugin job ID, final count, library path, metadata, first and last track playback, playlist membership and eventual removal of that specific job directory. Check the library player after scanning. A Lidarr log prefix is expected. A plain numeric directory with SABnzbd addfile suggests the old path. A successful tiddl exit or an empty staging directory alone does not prove import.

| Test | Expected result |
| --- | --- |
| New song from a multi-track album added to a playlist | One /track/ URL, aurral-ID-UUID, one file in the library. No /album/ for this request. |
| New Flow item | Same single-track behavior. Check temporary ownership and favorite handling in Aurral. |
| Explicit new album from the album page | One /album/ URL and aurral-album-COUNT-ID-UUID. All tracks verified. Separate /track/ jobs alone indicate fallback, not album success. |
| Album containing the previous song | The album may transfer that song again. Count stored copies and check playlist links. One copy is desired. Do not assume deduplication. |
| Four-track EP, e.g. Boards of Canada, In a Beautiful Place Out in the Country | Four tracks for the matching edition. Compare Aurral's requested count and available Tidal edition on failure. |
| Two-disc set with both discs starting at 01 | No overwritten tracks. Configure distinct disc paths in Tidarr first. Verify disc and track tags. |
| Arabic, Hindi, Cyrillic, CJK, accents | Original spelling and marks survive. Different titles must never match because they sound alike. Check artist, version, duration and tags. |
| Mixed-script title and single-script file | Record whether search found it and whether Aurral accepted it separately. See issue 2528. Do not force a wrong recording. |
| Reordered album, guest credit or 2–5 second difference | Inspect ISRC and release metadata. An unambiguous recording can pass. Wrong recordings must still fail. |
| Clean/explicit, deluxe, live and studio variants | Confirm edition and explicitness by ear and tags. Same count does not guarantee the right edition. |
| Two different songs requested together | Unique IDs and correct files. No cross-cleanup. Aurral may coalesce repeated requests. |
| Single-only and albums-only trials | With Tracks alone, no native album URL. With Albums alone, automatic playlist songs should not grab an album. Restore both. |
| Upgrade from lossy, then high-resolution source | Check real bit depth, sample rate and Aurral's decision. Already high-resolution audio should not be offered an upgrade by this pair. |

## Failure checks

Use test-only settings or a disposable instance. Return to known-good settings after each case. Keep production credentials and network untouched.

1. Set a dummy key in one test plugin. Expect an authorization error when Tidarr enforces authentication. Restore it. Test with a nonexistent path and expect local failure. A writable but wrong folder can pass Test and fail only during handoff.
2. Search for a nonexistent title. Expect no selection. Try different edition counts and confirm no partial release is passed as complete. Check the next source if fallback is enabled.
3. Cancel a plugin job in Activity while queued. Verify only its own ID disappears. Keep a separate harmless test folder as a control. Never clear the whole queue.
4. On a test instance interrupt connectivity during polling, then restore it. Temporary read failures should wait. Lost queue records, explicit errors and missing output should fail. After restart verify pending IDs before retrying. A lost POST response can leave an orphan.
5. Run `node --test` at the repository root for malformed IDs, bad paths, symlinks, missing/extra files, zero-byte output, simultaneous requests, rejected releases, Unicode and simulated rate limiting. Do not corrupt a working library to test those cases.
6. Test a large release on the actual storage. Watch free space and the 60-second status deadline. A job directory remaining after import needs review. Compare the exact ID against Activity and Tidarr before touching it.

Before reporting success repeat a playlist request and an album request after restarting Aurral with core Tidarr disabled. Keep logs from the same time window. Remove keys, tokens, IP addresses and personal paths before posting. Include whether the failing stage was search, queue, output, staging, verification or indexing.

### Aurral compatibility

| Aurral version | Plugin version | Status |
| --- | --- | --- |
| 3.4.1 | 0.2.1 | ✅ Locally verified |

Compatibility validation performed using Aurral's tagged release
source code and Node.js 26.15.1.

- [x] Plugin API compatibility
- [x] Plugin installation and manifest validation
- [x] Track and album source registration
- [x] Independent track and album routing
- [x] Download lifecycle and file staging
- [x] Original filename preservation
- [x] All 14 automated plugin tests passing

Compatibility tests use simulated Tidarr responses.
