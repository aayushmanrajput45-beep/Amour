# Persona Packs (100% free, no GPU)

Amour uses **original prompts as the base** and tunes the tone with 4 verified
permissively licensed datasets. See [DATASETS.md](DATASETS.md) for the audit.

| Dataset | Platform | License | Folder to drop files in |
| --- | --- | --- | --- |
| Bluestrikeai/Conversational-Hinglish | Hugging Face | Apache-2.0 | `data/raw/bluestrikeai-hinglish/` |
| manishiitg/aditi-syn-v1 | Hugging Face | Apache-2.0 | `data/raw/aditi-syn-v1/` |
| Abhishekcr448/Hinglish-Everyday-Conversations-1M | Hugging Face | MIT | `data/raw/hinglish-everyday-1m/` |
| siddikisahil47/conversation | Kaggle | Apache-2.0 | `data/raw/siddiki-conversation/` |

## How to build (simple steps)

1. Download any/all 4 datasets from their links in `data/sources.js` (free accounts).
2. Put the `.json`, `.jsonl`, `.csv`, or `.txt` files into the matching folder above.
3. Run: `node scripts/build-packs.mjs`
4. Done. Small packs are written to `data/packs/` and used automatically by the Worker.

`node scripts/build-packs.mjs --original` rebuilds with original prompts only.

## Safety + 4GB rules

- Strict SFW/13+ filter drops explicit or unsafe lines before they enter a pack.
- Only short tone patterns (max 40 per persona) are stored — not raw conversations.
- Packs are built **at build time**, server-side only. Zero runtime cost on the phone.
- Attribution: `data/packs/SOURCES.md`.
