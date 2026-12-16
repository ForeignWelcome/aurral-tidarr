# Changelog

## 0.2.1 • Community beta

- Preserve the filename supplied by Tidarr when staging single tracks. In 0.2.0 the generic name track.flac could cause Aurral to reject a correctly tagged non-Latin title. A local matcher test for SEE-SAW LOVE(シーソー・ラブ) reproduced the rejection with the generic name and passed with the title-bearing filename. The fix needs a live retest.
- Added a regression test. Both plugin folders include the same shared client. Album routing and validation remain unchanged.

## 0.2.0 • Field test

- Added a separate album source alongside individual tracks. A TrueNAS test showed one playlist track request, a single album request covering 12 tracks, two independent song jobs, cancellation reaching Tidarr, and expected failures for an incorrect API key and missing folder.
- An Arabic release used separate track requests. Three searches produced no suitable candidate and one downloaded track triggered a duration warning. The final listing showed nine recently written tracks. Mixed-script artist credits, transliteration and edition differences remain open test cases. No universal matching fix is claimed.
- See TESTING.md for additional tests and COMPATIBILITY.md for source references. Please report component versions and sanitized logs.
