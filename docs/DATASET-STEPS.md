# Download the 4 datasets & build persona packs (simple steps)

All 4 are free and permissively licensed. See [DATASETS.md](DATASETS.md).

## Step 1 — download 4 files (free accounts)

1. **Bluestrikeai/Conversational-Hinglish** (Apache-2.0)
   Open `https://huggingface.co/datasets/Bluestrikeai/Conversational-Hinglish`
   → **Files and versions** → download `.json` / `.jsonl` / `.csv`
   → save in `data/raw/bluestrikeai-hinglish/`

2. **manishiitg/aditi-syn-v1** (Apache-2.0)
   Open `https://huggingface.co/datasets/manishiitg/aditi-syn-v1`
   → **Files and versions** → download the data file
   → save in `data/raw/aditi-syn-v1/`

3. **Abhishekcr448/Hinglish-Everyday-Conversations-1M** (MIT)
   Open `https://huggingface.co/datasets/Abhishekcr448/Hinglish-Everyday-Conversations-1M`
   → **Files and versions** → download `.json` / `.jsonl` / `.csv`
   → save in `data/raw/hinglish-everyday-1m/`

4. **siddikisahil47/conversation** (Apache-2.0)
   Open `https://www.kaggle.com/datasets/siddikisahil47/conversation`
   → sign in (free) → **Download** → unzip
   → save in `data/raw/siddiki-conversation/`

## Step 2 — build packs
```bash
npm run packs
```
Done. Small SFW-filtered packs appear in `data/packs/` with attribution in `SOURCES.md`.
Original Amour prompts stay as the base. `data/raw/` is ignored by Git (large files stay local).
