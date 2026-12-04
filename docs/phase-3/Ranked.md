# Ranked Mode

## Batch 3F.1 — Rules and lobby

I'm using the same rank names as the INTP302 project, from Copper to Omniscient. I kept the mobile project's original fixed RP changes and three divisions per rank, with III as the lowest and I as the highest. Omniscient starts at 2,100 RP and has no divisions. The placements still start at 1,000 hidden RP and require 10 completed matches.

The Ranked lobby uses the existing Screen, Card and PrimaryButton components. It checks the authentication state and loads the player's profile using the existing Supabase database function. Guests can read the rules but need an account and a completed profile to access matches. If the profile request fails, the lobby shows a retry option. Practice is unchanged.

The rank helper converts an RP value into its natural rank and division. It is only for presentation and reference at this stage; the server will own placements, match settlement, demotion protection and leaderboard eligibility. No match results or sample rankings are created in this batch.

I plan to keep the competitive implementation simpler than the web project. The backend will control RP and prevent repeated settlement of a match, but the first mobile version will not validate every move on the server. This means it cannot guarantee fair results from a modified client.

### Course references

- Stack Navigation: registered Ranked screen and navigation from Play.
- Context API: existing authentication provider and hook.
- Week 13, slides 13 and 16: loading player data using the separate database function.
- Reusable Components: existing Screen, Card and button components.

### Testing

All six lobby foundation checks passed on Android: guest navigation, account requirement, rank tiers, signed-in username, Omniscient leaderboard naming and Practice regression. The division order was corrected after these checks and the later progression checks passed. At this stage, gameplay, online results and the real leaderboard were not yet implemented; subsequent batches below cover them. The original Phase 2 mockups remain historical design references.

## Batch 3F.2 — Database and rating settlement

I kept the corrected division order (III, II, I). The database creates a ranking when a player with a completed profile first opens Ranked. Placement RP is stored in a private schema and the lobby only receives the completed placement count until all ten matches are finished.

There are two private tables: rankings and matches. The ranking row holds RP, placements and the protected major-rank floor. The match row holds the outcome and the original result receipt. A unique partial index limits each player to one unfinished match. Settlement locks the ranking row and match row and returns the stored receipt on retries, so a repeated request cannot award RP twice. Forfeits count as losses.

The public RPC functions call private functions that check auth.uid() and profile ownership. Guests cannot execute the public Ranked functions and clients cannot directly read hidden RP or update ranking rows. The app will still submit its own win or loss, so this is not an anti-cheat system; a modified client can report dishonest results.

The migration is recorded in the mobile Supabase project. Rollback-only SQL checks passed for hidden placement RP, repeated match creation, fixed RP, duplicate settlement, completing placements, demotion protection, forfeits, recovery from protection and Omniscient demotion. No test match or ranking data remained. The permission checks confirmed that guests cannot start matches and authenticated users cannot directly read or update rankings. Full API role testing remains pending; the Android lobby checks passed.

The lobby now reads the actual placement count and displayed rank. At this stage match creation and settlement were not connected to gameplay; they were added in 3F.3 and the leaderboard in 3F.5. Full recovery is deferred. No new packages were needed.

## Batch 3F.3 — Playable matches

The lobby now starts a match through the database before showing an Intermediate board. I reused GameBoard, the Minesweeper engine and the existing gameplay settings rather than creating a second game engine. The Ranked component keeps its own board and does not write to Practice history or saved games. Finishing a game submits the outcome to the server and displays its stored receipt; retries use the same match ID. A forfeit requires confirmation and counts as a loss.

Backgrounding or manually pausing hides the board and stops the local timer. Resuming checks the active match with Supabase. Continuous connection monitoring, durable board recovery and the 24-hour allowance are not implemented. If the application closes, the lobby requires the old match to be forfeited before another can start. If a result cannot be saved, the player can retry while the screen is open. The client still reports its own outcome; this is not server-verified gameplay.

The five Android checks in Batch 3F.2 passed (signed-in lobby, username, placement count, hidden starting RP, guest restriction). All eight playable match checks passed on Android, including the Intermediate board, controls, pause/resume, loss and forfeit settlement, placement progression and unchanged Practice history.

### Course references

- Core Visual Components and Reusable Components: shared board, cards and controls.
- React state and effects: board state, timer and AppState subscription cleanup.
- Week 13, slides 13 and 16: database requests in the separate Ranked service.

## Batch 3F.4 — Progression and results

The lobby and match results now use the same RankedProgress component. It shows completed placements without exposing RP, then shows the displayed rank, RP balance and progress to the next division. Protected ranks use the server's protected floor for their label but the actual RP balance for progress. Omniscient has no next division. The result screen uses the server's receipt, shows the first rank reveal after placements and displays rank changes and RP gained or lost. It does not calculate or award RP locally.

This reuses the course's typed component props, conditional rendering and shared styles. No dependencies or database changes were required. All six Android progression checks passed, including the first rank reveal and persistent RP after a regular match. I also tested a win successfully.

## Batch 3F.5 — Leaderboard

The Leaderboard tab now loads a read-only snapshot from Supabase. Guests can view the top 100 Omniscient players. Players who have completed their placements can also see their own global position, even if they have not reached Omniscient. The database ranks completed players by actual RP in descending order, with username as the tie-breaker. A player below 2,100 RP is not eligible for the public list. The personal rank display still uses the protected rank when applicable.

Only usernames, RP and positions are returned in the public list. The personal result uses the authenticated caller's identity, and the private ranking and match tables are not exposed. The leaderboard refreshes when I revisit its tab or press Refresh Leaderboard. A failed request shows a retry option instead of pretending that the leaderboard is empty. No new packages were needed.

The migration is applied in MindSweeper-Mobile. Rollback checks passed for placement exclusion, personal rank below Omniscient, eligibility at 2,100 RP, demotion removal, public field restrictions and no personal result for guests. Permission checks confirmed that guests can read the leaderboard RPC but cannot start matches or directly read rankings; authenticated players still cannot directly update RP. The rollback tests used one existing player temporarily and did not change their saved results. All six reported Android leaderboard checks passed: personal position, rank and RP, empty state, refresh, guest access and no guest personal ranking. Multi-player sorting with actual accounts remains untested.

### Course references

- Stack Navigation: existing Leaderboard tab and useFocusEffect.
- Week 13, slides 13 and 16: database requests and separate service functions.
- Reusable Components: shared Screen, Card, PrimaryButton and RankedProgress components.

## Batch 3F.7 — Integration cleanup

The new migration keeps the existing RPC signature but rejects a second start while a match is unfinished. The ranking row lock and partial unique index protect match creation; the lobby refreshes after a conflict. A paused match that has already been settled elsewhere now offers Return to Ranked Lobby instead of an unusable Resume button or another forfeit. Authenticated rollback checks confirmed the first start succeeds, the second is rejected, the original match stays active, a new match can start after settlement, and saved data is unchanged. Guest execution remains blocked. The normal Android start, pause, resume and forfeit flow passed after this change, including updated RP in the lobby. Simultaneous-device and Android inactive-resume checks still need testing. This does not provide server-verified gameplay or durable recovery.
