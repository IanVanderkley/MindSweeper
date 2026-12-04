# Phase 3 — Testing Summary

## Android emulator checks

I tested the app on Android as features were added. These counts are the manual check results recorded during development, not a count of unique automated test cases or a guarantee that the app has no bugs.

| Batch | Reported result | Coverage |
|---|---:|---|
| 3C — Gameplay | See [Gameplay.md](Gameplay.md) | Board interaction, timer, zoom, pause, restart, results and final-board review. Initial issues with board reachability and the incorrect-flag indicator were addressed in later checks. |
| 3D — Local persistence | 147/147 | Recovery, replacement, completed games, statistics, history, settings, airplane mode and regression checks. |
| 3E — Authentication | 27/27 documented in [Authentication.md](Authentication.md) | Auth foundation, forms, sign-in, session restoration and profiles. Ten additional final-launch checks were reported after password recovery was removed. |
| 3F.1 — Ranked foundation | 6/6 | Guest access, lobby, rank ladder, profile and Practice regression. |
| 3F.2 — Ranked backend | 5/5 | Signed-in lobby, username, hidden starting RP, placement count and guest restriction. |
| 3F.3 — Ranked gameplay | 8/8 | Board size, controls, pause/resume, loss, forfeit, placement progress and separate Practice history. |
| 3F.4 — Competitive progression | 7/7 | Placement progress, first rank reveal, regular RP change, saved RP and an additional victory check. |
| 3F.5 — Leaderboard | 6/6 | Personal position, public empty state, refresh and guest access. |
| 3F.6b — Chatbot | 9/9 | Live AI questions, follow-up, daily quota, refresh, clear chat and sign-out. |
| 3F.6c — Completed-game coaching | 7/7 | Board totals, guest access, live feedback, shared quota and unchanged Practice records. |
| 3F.7 — Integration regression | 7/7 | Profile message, Ranked start/pause/resume/forfeit, updated RP, allowance refresh and guest Practice. |
| **Batch 3F subtotal** | **55/55** | Reported feature and regression checks above. |

## Code and backend checks

- `npm run typecheck` passed on the 3F review archive before the integration cleanup. It is still important to run it against the final checkout.
- Git whitespace checks and Expo dependency checks were used during development. The final integration patch was also checked against the review archive.
- Separate development checks exercised mine placement, first-click safety, adjacent counts, flags, chording, completed boards, rank boundaries and coaching counts. These checks were assisted by AI and were not added as an automated test suite in the repository.
- Rollback-only database checks exercised the placement and rating rules, result retries, leaderboard eligibility, permissions, daily coaching quota and duplicate match creation rejection. They did not leave test results or usage records behind. See [Ranked.md](Ranked.md) and [Coaching.md](Coaching.md).
- Live OpenAI requests were tested from the Android app. The daily limit is shared across the chatbot and completed-game feedback.

## Final verification before submission

The following are checks to complete, not results already achieved:

- [ ] Clone the final branch into a fresh directory, run `npm ci`, `npm run typecheck` and `npx expo install --check`.
- [ ] Launch the app on Android and verify guest Practice, settings, history and saved-game recovery.
- [ ] Configure only the Supabase URL and publishable key, restart Expo, and verify the confirmed grading account can sign in and access Ranked, Leaderboard and Coaching.
- [ ] Review the actual Android screens against the Phase 2 mockups, including smaller-screen layout, readable text and navigation.
- [ ] Confirm that the README, scope document, AI usage document and GitHub board reflect the final submission.

## Remaining limitations

- iOS and a packaged app cold-starting offline have not been tested. Airplane-mode checks used the running Android app.
- The duplicate Ranked start check was tested sequentially under the authenticated database role; a real simultaneous two-device start and inactive-resume UI path have not been tested.
- Multi-account username conflicts, populated leaderboard sorting with multiple real accounts, concurrent quota claims and the incomplete-profile guidance path have not received full manual coverage.
- Ranked outcomes are client-reported, so a modified app can cheat. The quota check blocks coaching at reservation time, not throughout a live match. The per-account quota is not a project-wide spending cap.
- Native auth sessions use AsyncStorage. Existing dependency audit and Supabase project-level advisor warnings have not been fully resolved. The private Ranked tables and server-only quota table intentionally deny direct client access.

These limitations are recorded rather than treated as passing tests. The Android MVP is the required target for Phase 3; deferred features are explained in [ScopeChanges.md](ScopeChanges.md).
