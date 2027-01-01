# Dataset License Audit (corrected 2027-01-01)

We check licenses before using any dataset. **4 are USABLE**, **4 are NOT**.
Persona packs are built from the 4 licensed sources, with our original prompts
kept as the base. See [PERSONA_PACKS.md](PERSONA_PACKS.md).

## USABLE (4)

| # | Dataset | Where | License | Use in Amour |
| --- | --- | --- | --- | --- |
| 1 | `Bluestrikeai/Conversational-Hinglish` | Hugging Face | **Apache-2.0** | Hinglish conversational rhythm, greetings, natural fillers |
| 2 | `manishiitg/aditi-syn-v1` | Hugging Face | **Apache-2.0** | Cute girlfriend-style warm Hinglish tone (SFW-filtered) |
| 3 | `Abhishekcr448/Hinglish-Everyday-Conversations-1M` | Hugging Face | **MIT** | Everyday Hinglish chat patterns, bestfriend/banter tone |
| 4 | `siddikisahil47/conversation` | Kaggle | **Apache-2.0** | General supportive conversation flow (boyfriend tone) |

## NOT USABLE (4)

| # | Dataset | Status | Why |
| --- | --- | --- | --- |
| 5 | `skmanish/hinglish-conv-dataset` | GitHub | No license (all rights reserved) |
| 6 | `Code-WithFaiz/aiko-dataset` | Gone | 404 |
| 7 | `antricoretech/Shanaya-ChatApp` | Gone | 404 |
| 8 | `kautilya91/chatbot-training-dataset` | Gone | 404 |

## Rules
- Only the 4 licensed sources above are ingested by `scripts/build-packs.mjs`.
- Every dataset line passes a strict **SFW / 13+ filter** before it enters a pack.
- Pack files store short tone patterns, not raw user data, and ship with attribution.
- Apache-2.0 and MIT notices are preserved in `data/packs/SOURCES.md`.
