# Publication proofs

Each `*.txt` file is a manifest of SHA-256 hashes of every post file at the
moment it was published or changed. Each `*.txt.ots` is an
[OpenTimestamps](https://opentimestamps.org) proof that the manifest existed no
later than a specific Bitcoin block, which nobody (including me) can backdate.

## Verifying a post

```sh
pip install opentimestamps-client
# 1. Check the proof (needs a Bitcoin node, or drag the .ots file onto https://opentimestamps.org)
ots verify timestamps/<manifest>.txt.ots
# 2. Check the post's content matches the manifest
git show <commit>:src/posts/<slug>/index.md | sha256sum
grep <slug>/index.md timestamps/<manifest>.txt
```

Posts from before the move to GitHub Pages (2017–2026) were published on
WordPress. [`wordpress-wayback.txt`](wordpress-wayback.txt) lists, for each one,
the earliest independent Internet Archive capture found and the full-site capture
taken on 2026-12-07 just before the move.

Further independent records:

- [Wayback Machine](https://web.archive.org/web/*/blog.rachelbarrett.co.uk/*): each post, and its PDF version, is archived when it's published or changed.
- [Software Heritage](https://archive.softwareheritage.org/browse/origin/?origin_url=https://github.com/rachel-barrett/blog): archives this repository's full history.
