# Dharma Library (PWA)
Static site, no build step. Deploy the folder as-is (Vercel: Framework "Other", no build command, output dir `.`).
- data/c/*.json.gz   scripture text chunks
- data/ne/gita.json.gz   Nepali overlay for the Gita (AI-drafted from English; review before relying on it)
- data/c/st_*.json.gz    Stutis, Mantras & Aartis (English + Nepali meanings, AI-drafted)
- To rebuild data: see build/ (build.py, stuti_a.py, stuti_b.py, ne/gita_*.json). Source repos are cloned into /tmp as described in build.py.
