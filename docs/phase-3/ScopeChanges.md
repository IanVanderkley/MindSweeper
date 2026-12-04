# Phase 3 — MVP Scope Changes

## What I kept

My main goal was to deliver a Minesweeper app that works offline for Practice and gives players a way to compete and learn online. I kept the five main tabs, the dark red and charcoal design, the three Practice difficulties, saved games, statistics, account registration, Ranked placements and rating progression, the leaderboard, and basic AI Coaching.

The original [interface scope](../phase-2/InterfaceScope.md), [user flows](../phase-2/UserFlows.md), and [mockups](../../design/mockups/) are still in the repository as Phase 2 design references. They show what I originally planned, not a promise that every screen was built exactly as drawn.

## Changes to the original plan

| Area | Original plan | What I delivered and why |
|---|---|---|
| Local storage | SQLite for games; AsyncStorage for settings | Used AsyncStorage for both. JSON is enough for one unfinished game and a limited history, and this follows the storage approach covered in class without adding another database dependency. |
| Board controls | Zoom buttons, pinch-to-zoom and panning | Kept zoom buttons, Fit / Center and scrolling. This gives players access to the larger boards with simpler touch handling. Both flagging and chording preferences are implemented. |
| Practice history | Detailed move history and game review | Retained the latest 100 final boards, plus lifetime totals per difficulty. This keeps storage manageable and allows read-only review without storing every move. |
| Cloud synchronization | Sync Practice history and allow guest history import or discard | Practice data stays on the device and is shared across guest and signed-in use. The backend stores profiles, Ranked results and coaching quotas. I prioritized those online features instead of implementing conflict resolution and account-specific Practice history. |
| Accounts | Email authentication, password recovery, username editing and deletion | Email registration, confirmation, sign-in, sign-out, saved sessions and unique usernames are implemented. Password recovery, username changes, account deletion, Google sign-in and custom SMTP are deferred. Recovery links required additional native deep-link and authentication work; a confirmed grading account avoids the default email recipient limits. |
| Ranked ladder | Bronze through Master, three divisions | Uses Copper, Bronze, Silver, Gold, Platinum, Emerald, Diamond and Omniscient, matching the tier names of my related INTP302 project. Mobile keeps three divisions (III to I), 100 RP per division and fixed RP changes. Omniscient starts at 2,100 RP. |
| Ranked recovery and security | Checked results, continuous connection monitoring and a cumulative 24-hour pause allowance | Ranked pauses and resumes within the current app session, with a hidden board and server connection checks. Closing the app requires forfeiting the unfinished match before starting another. The backend controls rating changes and prevents duplicate settlement, but the client reports outcomes; move-by-move verification and full recovery are deferred to keep the competitive MVP manageable. |
| Ranked statistics | Dedicated Ranked history, win rate, fastest win and highest rank | The lobby and leaderboard show placement progress, current rank, RP and personal global position. Detailed Ranked statistics and historical bests are deferred; Practice statistics remain complete. |
| Leaderboard | Master-only public list | The public list now shows up to 100 Omniscient players by RP. All players who finish placements can see their personal global position. Placement players are excluded. |
| AI Coaching | Chatbot, live three-level Practice hints and detailed board analysis | Implemented a chatbot, local final-board counts and optional AI feedback on completed Practice games. A final snapshot cannot establish the order of moves, guesses or cause of a loss. Live hints, replay analysis and coaching preferences are deferred so the feedback remains tied to the available data. |
| Coaching quota | Ten successful requests per UTC day; failed requests do not count | Ten reserved requests per account per UTC day, shared by chat and post-game feedback. A provider failure after reservation still counts, preventing repeated failed requests from bypassing the limit. Refreshing the allowance does not count. |
| Settings | Control preferences, colours, sound, vibration and notifications | Saved flagging and chording preferences are implemented. Colour customization, sound, haptics, Ranked reminders and coaching preferences are deferred so I could finish and test the core gameplay. |
| Platforms | Android and iOS | Developed and tested on an Android emulator. The codebase targets both platforms, but I have not verified iOS. Store distribution is outside the course MVP. |

## How I adapted the user flows

- Play still leads to Practice or Ranked; the Practice board and result review use the same route. Guests can play Practice without signing in.
- Statistics uses reusable difficulty buttons instead of a dropdown. History opens a dynamic Game Details route with the saved board and post-game coaching section.
- Ranked uses one lobby for account requirements, placements, current rank, unfinished matches and errors. Results use the shared board and progression components rather than separate copies of every mockup.
- Coaching includes guest tips, signed-in chat and an allowance display. Players can request completed-game feedback from Game Details. The server blocks AI requests when it detects an unfinished Ranked match at request reservation time.
- Profile provides account and settings access. The separate account-management and customization screens from Phase 2 were reduced to the implemented controls.

These changes keep the main Play, Learn and Improve experience usable while reducing the number of partially finished features. The individual implementation notes in [Project Documentation](../../README.md#project-documentation) cover the technical details. [Testing.md](Testing.md) records the checks performed and what remains unverified.
