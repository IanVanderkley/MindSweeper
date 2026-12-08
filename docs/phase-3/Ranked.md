# Ranked Mode

## Ranked Rules and Lobby

MindSweeper uses the same rank names as my INTP302 project, ranging from Copper to Omniscient. However, the mobile application uses a simpler ranking system based on fixed Ranked Point (RP) changes.

Each rank contains three divisions, with Division III being the lowest and Division I being the highest. Omniscient begins at 2,100 RP and does not contain divisions.

Players begin with 1,000 hidden RP and must complete ten placement matches before receiving their first visible rank.

The Ranked lobby reuses the application's existing `Screen`, `Card` and `PrimaryButton` components to maintain a consistent interface.

Guests can access the lobby and review the competitive rules but must sign in and complete their player profile before starting a match. If the application cannot retrieve the player's profile or ranking information, it provides an option to retry.

The rank helper converts RP values into their corresponding ranks and divisions for display purposes. Placement progression, rating adjustments, demotion protection and leaderboard eligibility are managed by the backend.

## Database Structure and Rating Settlement

Ranked Mode uses Supabase PostgreSQL to manage competitive progression. A ranking record is created when a player with a completed profile first accesses Ranked Mode.

Placement RP is stored privately in the database. Until all ten placement matches are completed, the application only receives the player's placement progress rather than their actual RP balance.

The Ranked system uses two private database tables:

| Table | Responsibility |
|---|---|
| `ranked_private.rankings` | Stores RP, placement progress and demotion protection. |
| `ranked_private.matches` | Stores match identifiers, completion status, outcomes and result receipts. |

A partial unique index ensures that each player can only have one unfinished Ranked match at a time.

When a match ends, the backend locks the relevant ranking and match records while processing the result. This prevents overlapping requests from incorrectly modifying a player's RP.

Each completed match also retains its original result receipt. If the application retries a settlement request because of a connection issue, the backend returns the existing receipt rather than applying the RP adjustment again.

Forfeiting a match is treated as a defeat and applies the corresponding RP deduction.

### Database Security

Ranked operations are accessed through PostgreSQL Remote Procedure Calls (RPCs). These functions use the authenticated player's identity to verify account and profile ownership before accessing private competitive records.

Guests cannot execute Ranked match functions, and authenticated players cannot directly modify their RP or access hidden placement values.

This approach protects the integrity of the ranking system by keeping rating calculations and database updates under the control of the backend.

However, the mobile application still reports the outcome of each match. Individual gameplay actions are not verified by the server, meaning that a modified client could potentially submit dishonest results. A more comprehensive anti-cheat system would require server-side gameplay validation.

## Ranked Gameplay

Ranked matches use Intermediate difficulty, providing a consistent board size and mine count for competitive gameplay.

Before displaying the game board, the application creates a Ranked match through Supabase and receives a unique match identifier.

Rather than developing a separate implementation of Minesweeper, Ranked Mode reuses the existing game engine, `GameBoard` component and gameplay preferences.

Ranked maintains its own game state independently of Practice Mode. Competitive matches do not contribute to Practice statistics, game history or saved-game progress.

When a match ends, the application submits the outcome to the backend and displays the returned result receipt. If the request fails, the player can retry using the same match identifier without risking duplicate RP adjustments.

Players can also forfeit a match after confirming their decision.

## Pausing and Match Recovery

Ranked games can be paused manually or automatically when the application moves into the background.

Unlike Practice Mode, pausing a Ranked match hides the board and stops the timer. When the player attempts to resume, the application communicates with Supabase to verify that the match is still active.

Players cannot start another Ranked match while an unfinished match exists. This restriction is enforced through a database row lock and a partial unique index, rather than relying solely on the mobile interface.

If a match has already been completed elsewhere, the application allows the player to return to the Ranked lobby rather than attempting to resume or forfeit an inactive match.

The current implementation supports pausing and resuming within the active application session. If the application is closed entirely, the unfinished match must be forfeited before another can begin.

Persistent Ranked board recovery, continuous connection monitoring and the original 24-hour recovery allowance are outside the current implementation. Further information is available in [ScopeChanges.md](ScopeChanges.md).

## Rank Progression and Match Results

The Ranked lobby and results screen share a reusable `RankedProgress` component to maintain a consistent presentation of competitive progression.

During placements, the component displays the number of completed placement matches without revealing the player's RP.

After placements, it displays the player's current rank, RP balance and progress towards the next division.

Demotion protection is handled using two separate values: the player's actual RP and their protected rank threshold. This allows the interface to display a protected rank while accurately reflecting the player's current RP balance.

Omniscient does not display progress towards another division because it is the highest available rank.

The Ranked results screen displays:

- Match outcome.
- RP gained or lost.
- Updated RP balance.
- Rank changes.
- Placement progress.
- Initial rank reveal after completing placements.

All competitive results are based on the information returned by the backend. The results screen does not independently calculate or award RP.

## Leaderboard

The Leaderboard tab retrieves a read-only snapshot of competitive standings from Supabase.

The public leaderboard displays up to 100 Omniscient players and is accessible without an account. Players who have completed their placements can also view their own global position, even if they have not reached Omniscient.

Competitive standings are determined by actual RP in descending order, with usernames used to resolve ties.

Players must maintain at least 2,100 RP to remain eligible for the public leaderboard. Demotion below this threshold removes them from the Omniscient standings.

### Data Access and Privacy

The public leaderboard only returns the information required to display competitive standings:

- Username.
- Ranked Points.
- Leaderboard position.

A player's personal ranking is retrieved using their authenticated identity. Private ranking records and match information are not directly exposed through the leaderboard.

The leaderboard refreshes when the screen regains focus or when the player manually selects Refresh Leaderboard. If the request fails, the application provides an option to retry rather than incorrectly displaying an empty leaderboard.

## Course References

The Ranked implementation builds on several concepts covered throughout CPRG303.

| Course Material | Application |
|---|---|
| Stack Navigation | Navigation between the Play tab, Ranked lobby, gameplay and results screens. |
| Context API | Accessing authentication state through the existing provider and custom hook. |
| Week 13, slides 13 and 16 | Retrieving player information and separating database operations from the interface. |
| Core Visual Components | Board layout, gameplay controls and screen structure. |
| Reusable Components | Shared Screen, Card, PrimaryButton, GameBoard and RankedProgress components. |
| React State and Effects | Managing game state, timers, application lifecycle events and cleanup. |
| Typed Props and Conditional Rendering | Displaying placement progress, competitive ranks and match results. |
| Screen Focus and Navigation | Refreshing leaderboard information through `useFocusEffect`. |

## Concepts Beyond the Course Examples

The Ranked implementation extends beyond the concepts covered in CPRG303 by introducing additional database techniques to maintain reliable competitive records, prevent duplicate results and manage simultaneous requests.

| Concept | Purpose | Supporting Documentation |
|---|---|---|
| Database transactions | Ensures match results and RP adjustments are processed together, preventing incomplete database updates. | [PostgreSQL — Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html) |
| Row-level locking | Prevents simultaneous requests from interfering with the same player's ranking or match records. | [PostgreSQL — Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html) |
| Partial unique indexes | Enforces the restriction of one unfinished Ranked match per player while allowing multiple completed matches. | [PostgreSQL — Partial Indexes](https://www.postgresql.org/docs/current/indexes-partial.html) |
| Database functions and RPCs | Allows the application to request backend-controlled operations without directly modifying competitive records. | [Supabase — Database Functions](https://supabase.com/docs/guides/database/functions), [Supabase — RPC](https://supabase.com/docs/reference/javascript/rpc) |

These techniques help maintain consistency across competitive records, particularly when handling connection issues, repeated requests and simultaneous database operations.

AI assisted with my teaching/development of these concepts, as documented in [AI-USAGE.md](../../AI-USAGE.md).

## Testing and Validation

Ranked Mode was tested throughout development using an Android emulator, alongside SQL tests and database permission checks.

### Application Testing

| Testing Area | Result |
|---|---:|
| Ranked lobby and competitive rules | 6/6 |
| Authentication and placement information | 5/5 |
| Ranked gameplay and match settlement | 8/8 |
| Rank progression and results | 6/6 |
| Leaderboard functionality | 6/6 |
| **Total** | **31/31** |

Additional testing confirmed that victories, defeats, forfeits, pausing and resuming worked as expected following the final integration changes.

### Database Testing

SQL tests were performed to verify the following:

- Hidden RP during placements.
- Placement completion and initial rank assignment.
- Fixed RP adjustments.
- Prevention of duplicate match settlement.
- Restriction of simultaneous unfinished matches.
- Demotion protection and recovery.
- Forfeit penalties.
- Omniscient promotion and demotion.
- Leaderboard eligibility and personal global positions.
- Restrictions on public access to private competitive records.

These tests were rolled back afterwards to ensure that no permanent test results or rating changes were retained in the database.

Database permission checks also confirmed that guests cannot start Ranked matches, authenticated players cannot directly modify their RP, and public leaderboard access remains available without exposing private ranking records.

### Remaining Verification

Further testing is required for simultaneous activity across multiple devices, leaderboard sorting with multiple actual player accounts, complete API role coverage and certain Android lifecycle scenarios.

Ranked Mode has not been tested on iOS.

Additional testing information and remaining limitations are documented in [Testing.md](Testing.md).