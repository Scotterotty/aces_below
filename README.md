# Aces Below

A poker dungeon crawler for Android phones. You fight monsters by laying cards on a five by five board to make poker hands, in the spirit of the grid poker RPGs of early iPhone gaming.

## How to play

- Every fight is played on a five by five board. Nine cards start in the middle.
- On your turn, lay two cards from your hand on the two open ends of one line: across, down or diagonal. Those five cards are your poker hand.
- The better the hand, the more coins you knock out of the other purse. Your weapon sets the amounts. A high card does nothing.
- Both hands are face up, so you can see what your foe could finish.
- When no line can be finished, the board is swept and dealt again.
- Making hands fills your wild gauge. When it is full, turn one card in your hand into a wild card.
- You may read one scroll a turn before you strike.
- Empty the other purse to win. Your purse refills after every fight, and the gold you win buys weapons, shields, scrolls and a bigger purse.

The dungeon has five floors of branching rooms with monsters, chests, a merchant and a boss. **Two-player duel** is a pass-and-play fight on one phone.

## Getting the APK

Every push to `main` runs the **Build APK** workflow, which builds the app and attaches `AcesBelow.apk` to a new release.

1. On your phone, open this repository's **Releases** page and download `AcesBelow.apk` from the newest release.
2. Open the file. Android will ask you to allow installs from your browser or file manager the first time.

The app works offline and asks for no permissions. Your descent and settings stay on the phone.

## Signing and updates

Android only installs an update over an existing app when both are signed with the same key.

The app's signing key is `signing/aces_below.p12` (key alias `acesbelow`). The file is locked with a password that is not in the repository: it is the Actions secret `ACES_BELOW_KEYSTORE_PASSWORD` (Settings, Secrets and variables, Actions). With that secret in place, every build is signed with the same key and installs over the last one, keeping the saved descent.

Without the secret, for example in a fork, the build still works but is signed with a temporary key made during that build, so it cannot update an existing install.

## Layout

| Path | What it is |
| --- | --- |
| `app/src/main/assets/index.html` | the whole game: styles, rules (`<script id="core">`) and screens (`<script id="ui">`) |
| `app/src/main/assets/art/` | portraits, floor backdrops and title art, listed by slot in `manifest.js` |
| `app/src/main/assets/fonts.css` | the two fonts, embedded so the game works offline |
| `app/src/main/java/` | a small Android activity that shows the game full screen |
| `tests/core.test.js` | checks of the rules, run with `node tests/core.test.js` |
| `.github/workflows/build.yml` | the build |

To try a change without building, open `app/src/main/assets/index.html` in a browser.

## Art

To swap a picture, replace its file in `art/`. To add one under a new name, list it in `art/manifest.js` by slot. Any slot left out of the manifest shows a drawn placeholder.

## Credits

Fonts: Pirata One and Alegreya Sans, both under the SIL Open Font License.
