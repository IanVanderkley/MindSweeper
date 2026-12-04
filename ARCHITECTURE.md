# MindSweeper Architecture

- **Course:** CPRG303, Mobile Application Development
- **Developer:** Ian Vanderkley
- **Project:** MindSweeper
- **Platforms:** Android and iOS (Android tested; iOS untested)
- **Stage:** Phase 3 MVP, updated from the original Phase 1/2 plan

For the consolidated changes from the original Phase 2 plan, see [ScopeChanges.md](docs/phase-3/ScopeChanges.md). For the current verification record, see [Testing.md](docs/phase-3/Testing.md).

## 1. Project Overview

MindSweeper is a Minesweeper app I'm building for Android and iOS. I want the game itself to be the main focus, with a few extra features that help players practice and see how they're improving. It will have two modes. Practice Mode will work offline without an account, while Ranked Mode will require an account and an internet connection.

AI Coaching includes a Minesweeper chatbot and feedback on completed Practice games. Live Practice hints are deferred, and the server blocks AI requests when an unfinished Ranked match exists at reservation time.

The app will be free, with no ads or purchases, and won't be published to an app store for this course.

**Main user story:** As a player, I want to play Minesweeper on my phone without needing internet access, so I can practice whenever I want.

## 2. How the App Will Work

I'm using React Native, Expo, and TypeScript so I can work from one codebase for Android and iOS. The game rules will run directly on the phone, separate from the screens. That way, Practice Mode won't depend on a database or API responding every time someone makes a move.

The app will have three main parts:

1. **The mobile app:** Screens, navigation, game controls, settings, and the Minesweeper engine.
2. **Local storage:** Saved games, game history, and player settings that work without internet.
3. **Online services:** Supabase for accounts, profiles, Ranked Mode, the leaderboard and coaching quotas, with an Edge Function to handle requests to the OpenAI API.

The phone will handle normal gameplay. Online services will only be needed for features such as signing in, playing Ranked, viewing the online leaderboard, or using AI coaching.

## 3. Tools and Dependencies

| Technology | What I'll use it for |
|---|---|
| React Native and Expo | Building the Android and iOS app |
| TypeScript | Game rules and app logic |
| Expo Router | Tabs and navigation between screens |
| React Native StyleSheet | Styling the screens |
| `@expo/vector-icons` | Icons throughout the app |
| React Native Pressable and ScrollView | Tap, hold, button-based zoom, and board scrolling |
| AsyncStorage | Implemented: unfinished Practice games, recent final boards, lifetime totals and gameplay settings |
| React Native FlatList | Implemented: recent game history list |
| Supabase Auth | Implemented: email accounts, confirmation, sign-in and sign-out |
| Supabase PostgreSQL | Implemented: player profiles, private Ranked records, leaderboard RPC and coaching quotas; Practice cloud sync deferred |
| React Hook Form and Zod | Implemented: account form validation |
| Supabase Edge Functions | Implemented: authenticated AI requests (Ranked uses PostgreSQL RPCs) |
| OpenAI API | Implemented: chatbot and completed Practice feedback |
| Expo Haptics and audio support | Deferred: optional vibration and game sounds |

The installed package versions are recorded in package.json and package-lock.json. Google Sign-In is deferred.

## 4. Navigation and Mobile Controls

The app will have five main tabs:

| Tab | What players will find there |
|---|---|
| Play | Practice and Ranked Mode, difficulty selection, and starting a game |
| Statistics | Win rates, game history, best times, and board reviews |
| Coaching | AI chat and post-game feedback |
| Leaderboard | Public Omniscient rankings and a placed player's own global position |
| Profile | Account details, username and Settings; competitive rank is shown in Ranked and Leaderboard |

Expo Router will handle the tabs and separate screens for gameplay, results, sign-in, and Settings. I'll hide the bottom tabs during a game to give the board more room. Guests can play Practice Mode and view local statistics, but will need to sign in for Ranked Mode or coaching. Anyone can view the Omniscient leaderboard. After their placements, signed-in players can also see their own global position, even if they are below Omniscient.

### Game controls

Players will be able to choose how they place flags. One option will be tapping to reveal and holding to flag. The other will use a button to switch between revealing and flagging. Chording will also have two options: tapping a revealed number or using a separate Chord button.

All Practice boards now fit the available width initially and support zoom buttons, Fit / Center, and scrolling. This is especially useful for Expert Mode with its 30 columns. I went with built-in React Native components instead of pinch-to-zoom and custom panning. See [Gameplay.md](docs/phase-3/Gameplay.md) for the implemented controls, scope changes, and validation.

Sound effects and haptic feedback are deferred. Gameplay control preferences are implemented and saved locally. The app uses touch input and app background events; Ranked checks connectivity when starting, resuming and settling; continuous monitoring is deferred. The game doesn't need GPS, camera access, or biometric authentication.

## 5. Minesweeper Gameplay

I'll keep the game engine in its own TypeScript files instead of putting all the rules inside the React Native screens. This will make it easier to test and fix gameplay without affecting the interface.

### Difficulties

| Difficulty | Board | Mines |
|---|---|---:|
| Beginner | 9 x 9 | 10 |
| Intermediate | 16 x 16 | 40 |
| Expert | 16 x 30 | 99 |

Practice Mode will offer all three difficulties. Ranked Mode will only use Intermediate.

### Game rules

- The first square a player reveals, along with the eight surrounding squares, will be safe. Mines will be placed after that first choice so it opens an empty area.
- Revealing an empty square will automatically open connected empty squares and their numbered edges.
- Players can flag hidden squares, up to the total number of mines on the board. A flagged square can't be revealed until its flag is removed.
- Chording will reveal the unflagged squares around a number when the number of surrounding flags matches it. Incorrect flags can still cause a loss.
- A game is won when every square without a mine is revealed. Players don't need to flag every mine.
- Revealing a mine ends the game. The timer starts on the first reveal and stops when the game ends.

At the end of a game, players will see whether they won or lost, their time, difficulty, and move count. They can also review the final board to see mines and incorrect flags. Starting a new Practice game will create a new random board, with a confirmation if an unfinished game would be lost.

## 6. Offline Practice, History, and Cloud Saves

Practice Mode will always work without an account or internet connection. Players can pause manually, and the game will pause automatically when the app goes into the background. **The board will stay visible while Practice is paused**, but the timer will stop and players won't be able to reveal or flag squares until they resume. The player must use Resume Game before making another move.

I switched from SQLite to AsyncStorage in Batch 3D. The unfinished game is saved as JSON with its board, ID, move count, time and Flag Mode. It opens paused when resumed. Practice Context shares saved progress between screens and keeps writes in order. Settings are also saved using AsyncStorage.

### Statistics and history

Practice lifetime totals include games, wins, losses, win rates by difficulty and best and average winning times. The latest **100 completed Practice games** retain their final boards, IDs, outcome, move count, time and completion date. Full move-by-move replays are deferred. Each cell is encoded compactly to keep the history value small.

I store the history and lifetime totals under one key. Removing an old board does not change the lifetime totals. A queue for records that have not synced online is still planned and will be needed for reliable cloud recovery.

### Synchronization (deferred from the current MVP)

When someone is signed in and online, completed Practice results will sync to Supabase. Each game will have its own ID, so retrying an upload won't create duplicates. The plan is to sync lifetime summaries and the latest 100 detailed records between devices, although full synchronization may be completed after the initial MVP.

If someone plays as a guest and then signs in, the app will ask whether they want to keep and import their guest Practice history or discard it. Discarding that history will need a second confirmation. Practice results won't affect Ranked Points (RP). Signed-in data and unsynced guest data will also be kept separate so one account can't accidentally receive another account's history.

## 7. Accounts, Database, and Security

I use Supabase Auth for email and password accounts instead of building my own login system. Registration, email confirmation, sign-in and sign-out are implemented. Google Sign-In is deferred.

Players confirm a username with 3 to 20 letters, numbers or underscores after signing in. The database enforces uniqueness regardless of capitalization. Profiles are private; eligible leaderboard usernames are public through a limited RPC. Username changes, password recovery and account deletion are deferred. Native sessions use AsyncStorage, following the Week 12 example; it is not encrypted storage.

Supabase PostgreSQL stores online data. These are the implemented tables:

| Table | Purpose |
|---|---|
| `profiles` | Implemented: player IDs and unique usernames, currently private |
| `ranked_private.rankings` | RP, placements and demotion protection (implemented) |
| `ranked_private.matches` | Match identity, completion status and result receipt (implemented); full recovery planned |
| `coaching_usage` | Per-player UTC daily request counter |

I use Row Level Security so players can only read and create their own profile. Ranked and quota tables deny direct player access. Restricted RPCs check ownership or server authorization. The public leaderboard returns only usernames, RP and positions for eligible Omniscient players; placed players can also read their own global position. RP changes are handled by the backend.

Signing out clears the local login session. Practice data stays on the device and is shared between guest and signed-in use until account-specific synchronization is implemented. Account deletion will require confirmation and a trusted backend operation to remove the account's active records. Any provider backup retention would follow the provider's policies.

## 8. Ranked Mode

Ranked Mode will require an account and an internet connection. Every match will use a 16 x 16 board with 40 mines.

### Placement matches and RP

Players will start placements at **1,000 hidden RP** and complete 10 placement games before their first rank and RP are shown. A placement win adds 40 RP and a loss removes 40 RP. After placements, wins and losses will change RP by 20. Negative RP is allowed, and game completion time won't change the points awarded. The backend checks the authenticated player and match identity, calculates RP and prevents duplicate settlement. The mobile client reports the outcome; individual board moves are not verified by the server.

The mobile ladder uses the same eight tier names as the INTP302 project, but keeps the simpler fixed-RP rules and three divisions per tier.

| Rank | Division III | Division II | Division I |
|---|---|---|---|
| Copper | Below 100 RP | 100 to 199 | 200 to 299 |
| Bronze | 300 to 399 | 400 to 499 | 500 to 599 |
| Silver | 600 to 699 | 700 to 799 | 800 to 899 |
| Gold | 900 to 999 | 1,000 to 1,099 | 1,100 to 1,199 |
| Platinum | 1,200 to 1,299 | 1,300 to 1,399 | 1,400 to 1,499 |
| Emerald | 1,500 to 1,599 | 1,600 to 1,699 | 1,700 to 1,799 |
| Diamond | 1,800 to 1,899 | 1,900 to 1,999 | 2,000 to 2,099 |
| Omniscient | 2,100 RP and above | | |

Division III is the lowest division within each rank and Division I is the highest. Copper III also includes negative RP. Omniscient has no divisions or upper limit, and only current Omniscient players appear in the public leaderboard list after placements. Players in lower ranks will still have a personal global position once they finish placements. Dropping below 2,100 RP removes Omniscient status and public leaderboard eligibility immediately.

### Demotion protection

Protection will only apply when dropping out of a major rank below Omniscient, not when moving between divisions. For example, a player at Gold III with 900 RP can lose a match and drop to 880 RP while still displaying Gold III. If they lose again without recovering, they'll be demoted. If they win enough RP to get back to 900, their protection resets. The backend will save this protection state separately from RP. Omniscient has no protection.

### Disconnects and unfinished games

Players can have one unfinished Ranked game at a time. Match creation locks the ranking row and rejects a second start rather than returning the existing match ID. If a paused match is settled elsewhere, the player can return to the lobby without forfeiting again. In the current MVP, manual pause or backgrounding hides the board and pauses the timer. Resuming and settling require a connection; continuous connection monitoring is planned. Closing the app leaves an unfinished server match that must be forfeited before another can start. This is different from Practice Mode, where the board stays visible while paused.

The longer-term recovery system will let players resume on the same device. Each match will have **24 hours of total paused time**, even if it is interrupted more than once. Resuming stops that allowance from being used but doesn't reset it. The backend will track session status and paused time using server timestamps. When the allowance runs out, the match will be forfeited and the appropriate RP deducted. Players can also choose to forfeit, with confirmation.

Match results must only be processed once, even if the app retries the same request. This is important because losing a connection should never award or deduct points twice.

### Limits of the first version

Basic Ranked Mode, RP, and the leaderboard are implemented in Phase 3. Fully automated recovery is a later step. Even with backend-controlled scoring, a modified app could still submit dishonest gameplay. A more secure competitive system would need stronger server-side validation, which is outside the first version's scope.

## 9. AI Coaching

The coaching features are meant to help people learn Minesweeper, not play the game for them. The MVP includes a general chatbot and completed Practice game feedback. AI requests require a signed-in account, completed profile and internet access. Guests can read tips and local final-board counts. Live hints are deferred.

### Future hints (deferred from the MVP)

I'll start with a basic TypeScript analysis system that can check Minesweeper rules and prove straightforward deductions. It will only use information a player could actually see, rather than looking at hidden mines or treating every placed flag as correct.

The OpenAI model will explain findings that the analysis system has checked. It won't be trusted to choose a guaranteed-safe square on its own. If the solver can't prove a move is safe, the app will say so instead of guessing.

The longer-term hint system will have three levels: a nudge toward the relevant area, an explanation of the logic, and the specific square if its safety is proven. The levels will come from one request where AI generation is needed, so revealing the next level won't use another request. Hints will be cleared if the board changes.

Implemented post-game feedback uses difficulty, outcome, time, move count and deterministic final-board totals. No move history is available, so the coach cannot determine the exact cause of a loss.

### API access and limits

The app sends AI requests through an authenticated Supabase Edge Function, with the OpenAI API key kept on the server. The backend verifies the account and profile, validates the request, and atomically reserves one of **10 AI requests per account per UTC day**, resetting at **00:00 UTC**. Chat questions and post-game feedback share the limit. Status checks are free; reserved requests count even if the provider fails. Both coaching screens can refresh the allowance without consuming a request.

If the AI service is unavailable or the player has used their requests, Practice Mode will still work normally. The first coaching release includes a working chatbot and basic post-game explanations. More advanced board analysis will be added only after it can be tested properly.

## 10. Testing Plan

For Phase 3, I will prioritize manual gameplay and application testing on Android and TypeScript validation. Independent engine checks were used during development, but automated testing infrastructure is not part of the submitted application. The Phase 3 target is at least **15 documented gameplay test cases**. I'll use an Android emulator and device where available, plus an iPhone or iOS simulator where possible.

| Area | What I'll check |
|---|---|
| Game rules | Correct mine counts, safe first reveal, flagging, chording, and win/loss results |
| Controls | Taps, holds, flag mode, chording, zoom, and panning without accidental reveals |
| Offline Practice | Playing in airplane mode, pausing with the board visible but inactive, and restoring a saved game after closing the app |
| Statistics | Correct lifetime totals even after older detailed records are removed |
| Cloud saves (deferred) | Retrying uploads without duplicates or losing unsynced games |
| Accounts | Sign-in, privacy rules, and preventing access to other players' records |
| Ranked Mode | Placements, RP, divisions, protection, Omniscient eligibility, and forfeits |
| AI coaching | Chat responses, final-board counts, request limits, and handling API errors |

As the solver develops, I also want a set of known board situations with correct answers. The longer-term target is 50 to 100 examples, including situations where no guaranteed move can be proven.

## 11. Development Priorities

My main goal is to finish a reliable Minesweeper game instead of getting halfway through too many features. The project has four phases: Phase 1 planning, Phase 2 UI mockups and user flows, Phase 3 app development, and Phase 4 reflection and peer evaluation.

| Priority | What I'm aiming to finish |
|---|---|
| 1. Core game | Three difficulties, controls, chording, timer, results, offline Practice, saved games, and local statistics |
| 2. Basic online features | Email/password accounts, basic Ranked Mode, RP, leaderboard, and private Ranked match records |
| 3. Initial coaching | AI chatbot, simple post-game feedback, and basic deterministic analysis |

More complete cloud synchronization, Google Sign-In, automatic 24-hour Ranked recovery, three-level hints, and advanced solving are planned additions. Full replay, multiplayer, achievements, and stronger anti-cheat are future ideas rather than Phase 3 requirements.

If time gets tight, I'll simplify or postpone advanced online and AI features before cutting core gameplay. I'll clearly explain anything I had to postpone in my final reflection or demonstration.

## 12. Main Architecture Decisions

These are the main decisions behind the app, including changes I made during development. The initial online features are implemented; deferred features are identified separately.

### 12.1 One codebase for both platforms

Using React Native and Expo means I can build one game for Android and iOS instead of maintaining two separate native apps. That is a more realistic amount of work for me, and it fits what we've used in class. I'll still need to check both platforms because gestures and layouts won't always behave exactly the same.

### 12.2 Navigation with tabs and separate game screens

I chose five main tabs so players can quickly find the game, statistics, coaching, leaderboard, and profile. Putting everything in a single stack would make those sections harder to reach. The game screen will hide the tabs to make room for larger boards, but I'll need to handle paused and restored games carefully when navigating.

### 12.3 A separate TypeScript game engine

I could put the Minesweeper rules directly in the screen code, but that would make them harder to test and reuse. Keeping the engine separate lets the same rules be reused in Practice and Ranked Mode, and makes the rules easier to check independently of the interface. The extra work is keeping the board state and screen in sync.

### 12.4 Zooming and customizable controls

A fixed board that always fits the phone screen would be simpler, but Expert squares would be too small to tap reliably. Zooming, panning, and different flagging controls should make the game more usable. The downside is more work testing gestures so zooming or dragging can't accidentally reveal a mine.

### 12.5 Local saves for Practice Mode

I originally chose SQLite for games and AsyncStorage for settings. I switched to AsyncStorage for both in 3D because I do not need relational queries for one saved game and a limited history. It follows the Week 9 Local Storage examples and avoids adding another dependency. Cloud sync is deferred from the Phase 3 MVP.

### 12.6 Keeping lifetime results without unlimited detail

Practice keeps lifetime totals and the last 100 final boards in one JSON value. Removing an old board does not affect the totals. Full move history and protection of records that have not synced online are left for later. See [Persistence.md](docs/phase-3/Persistence.md).

### 12.7 Supabase for accounts and private data

I chose Supabase Auth instead of building a password system myself. It also gives me PostgreSQL and Row Level Security for protecting player records. The trade-off is learning how to manage secure mobile sessions, account permissions, and guest data properly. Google Sign-In can come after basic email and password accounts work.

### 12.8 Fixed RP and backend-controlled rankings

I chose fixed RP changes instead of ranking players by completion speed because the system will be easier to understand and test. New players start with 1,000 hidden RP during placements, and points will be processed through the backend rather than calculated and saved only on the phone. That protects the ranking table from direct edits, but it doesn't fully prevent cheating in a client-side game.

### 12.9 Rank protection and match recovery

Major-rank protection needs to be stored separately from RP because a player can temporarily have fewer points than their displayed rank requires. I also want interrupted matches to share one 24-hour pause allowance. Calculating rank only from RP or starting a fresh 24 hours after every disconnect would be simpler, but neither would follow the rules I've planned. Major-rank protection is implemented; the 24-hour recovery allowance is deferred.

### 12.10 Checking AI hints before explaining them (future scope)

I don't want the chatbot to claim a square is safe just because its answer sounds convincing. A small deterministic solver will check the move first, and the AI will explain results it can support. Asking the model to solve a board directly would be quicker, but the risk of wrong advice is too high. The MVP does not generate live hints. It uses deterministic counts from completed boards and general AI explanations.

### 12.11 Keeping AI keys and usage limits on the backend

I use an Edge Function instead of calling OpenAI directly from the app. That keeps the API key off the phone and lets me enforce account-based request limits. It takes more backend work, but a public mobile API key would be much harder to protect and could lead to unexpected costs.

### 12.12 Building the game before expanding features

I could try to develop the full Ranked and AI systems from the start, but that would put the core game at risk. I'll get offline Minesweeper working and tested first, then add accounts, basic Ranked Mode, and initial coaching. If something runs over schedule, I'll have a complete game to demonstrate rather than several partly finished features.

## 13. Keeping This Document Updated

This document started as my plan for the app. I am updating it as I finish features or change the original plan. I will keep tracking those changes through GitHub Issues and my Kanban board.

## 14. Design Files and Development Workflow

I'm developing MindSweeper on my own, so I'll use GitHub to organize my design files and track development progress. All 37 screen mockups are stored in `design/mockups/`, while the app logo and rank emblems are stored in `design/assets/branding/`. The user flows, interface scope, and design standards are located in `docs/phase-2/`.

I'll use my [GitHub Kanban board](https://github.com/users/IanVanderkley/projects/1) to track development tasks through Backlog, Ready, In Progress, In Review, and Done. Each relevant Phase 3 ticket will include links to its mockups, user flows, and interface requirements so I can refer to them while building the application.

If I make changes to a screen or feature during development, I'll update the relevant design documents and record the changes in the corresponding GitHub Issue. I'll also review completed work against the designs before marking a task as Done.
