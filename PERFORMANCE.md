# Performance — smooth on 4GB RAM devices

**Golden rule: these are optimization rules ONLY.**
We do **NOT** remove, reduce, or delay any feature. Everything ships:
voice (TTS/STT), 100+ avatar poses, stories, stickers, reactions, relationship
simulation, proactive messages, custom companions, all languages, chat extras.
We just build each one efficiently. **Performance never costs a feature.**

## Rules (follow from Step 1 onward)

1. **Windows = Tauri, never Electron.** Small binary, low RAM. Capacitor stays for Android/iOS.
2. **Small web bundle:** lazy loading + code splitting per route/feature. No heavy UI libraries (no MUI, Chakra, Ant, Bootstrap). Plain CSS + small components.
3. **Images:** WebP/AVIF only, thumbnails for grids, `loading="lazy"`, fixed aspect ratios. **Never load all 100+ poses at once** — paginate / virtualize the pose gallery.
4. **Chat list:** virtualized rendering (only visible rows in DOM), minimal re-renders, light CSS animations only. No heavy animation libraries.
5. **Heavy work stays server-side:** AI calls, memory search, persona packs, scheduling all run on Cloudflare Workers. The app only displays results.
6. **Test:** Chrome DevTools "Low-end mobile" CPU/network throttling **and** a real 4GB RAM device before each release. See [docs/TESTING-4GB.md](docs/TESTING-4GB.md) and run `npm run perf`.

Persona pack processing also runs at **build time** (`npm run packs`), never on the device.

## Budget targets

- Initial JS bundle: < 150 KB gzipped (load the rest on demand)
- Idle memory: light enough for a 4GB phone with other apps open
- Chat scroll: smooth with thousands of messages
- Pose gallery: loads a small page at a time, never 100+ full images

## Checklist for every new feature

- [ ] Is the heavy part on the server?
- [ ] Is this screen lazy-loaded?
- [ ] Are images compressed WebP/AVIF with thumbnails?
- [ ] Does the chat/grid stay virtualized?
- [ ] Tested under low-end throttling?
- [ ] Feature still fully present? (Must be yes.)
