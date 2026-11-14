# Tangi Voice: parked ideas

Ideas we've talked about for Tangi Voice and decided to come back to. Each one says what it is, why it's parked, and
what we know so far, so it can be picked up without starting over. Newest first.

## Parked

### A shorter piece of your recording for Faster and Best quality (done Nov 7 for Best quality; Faster keeps the whole recording, it did worse)
*Parked Nov 7, 2026.*

- **What:** before every sentence, the voice model re-reads a sample of your recording to copy your voice. Studio
  already uses a short piece (about 12 s of your steadiest reading, plus loved sentences, up to about 25 s). Faster and
  Best quality use the whole recording (37 s for "Sepi Best Try") plus the newest loved sentences.
- **Why it would help:** less to read before each sentence means quicker clips and less memory. Your own voice at
  Best quality peaks at 12–13 GB and takes about 2.4 s of work per second of audio.
- **The risk:** it could sound a little less like you.
- **How to try it:** use Studio's short piece (`short_reference` in `engine/server.py`) for Faster and Best quality
  too, run `engine/qa.py` on a few of your voices, and listen to before-and-after clips side by side.

### A cheaper "Keep this sound"
*Parked Nov 7, 2026.*

- **What:** when a voice has a kept sound, the engine makes each sentence at least twice and keeps the take closest
  to it (`good_needed = 2` in `_render_groups`, `engine/server.py`).
- **The cost:** measured on this Mac, per word: Best quality 0.5 s → 1.7 s, Faster 0.5 s → 1.6 s, Studio 1.2 s →
  1.3 s. So about three times slower on Faster and Best quality.
- **Ways to make it cheaper:**
  - Make one take, and a second only when the first is clearly off from the kept sound (`sound.cost` over a limit).
  - Or make one take and nudge it towards the kept sound afterwards (`sound.match`), with no choosing.
- **How to judge it:** `engine/qa.py` for speed, and listening for how close each version stays to the kept sound.

## Still to decide

These are in the app today; we're not sure they earn their place yet. To talk through before changing anything.

- **Loved sentences:** the ♥ on a sentence, the hearts on the wave, and the Loved sentences list. Loving a sentence
  feeds it back into the voice ("Sepi will sound more like this").
- **Pronunciations:** "Say it like" on a sentence, which teaches the app how to say one word everywhere, and the
  Pronunciations list. Clearly useful for names; the question is how prominent it should be.
- **What downloads on first install:** today nothing downloads until the first voice is made, then only the quality
  that suits the Mac. Options were: download that quality in the background right after setup, keep today's way, or
  ask during setup with sizes.
