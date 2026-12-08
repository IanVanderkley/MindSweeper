# Phase 3 — Testing Summary

## Testing Approach

MindSweeper was tested throughout development using an Android emulator. Features were tested individually before being integrated into the application, with regression testing performed to ensure that new functionality did not interfere with existing features.

Testing included manual application checks, independent game logic tests, TypeScript validation, dependency compatibility checks, database testing and a review of the implemented interface against the original Phase 2 designs.

## Android Application Testing

The following results represent manual checks completed throughout development, rather than a collection of unique automated test cases.

### Gameplay

| Testing Area | Result |
|---|---|
| Interactive game board | 21/22 initially; Expert board accessibility was corrected and verified during subsequent testing. |
| Timer, counters and zoom | 24/24 |
| Pause, resume and restart | 24/24 |
| Results and final-board review | 22/23 initially; the incorrect-flag indicator required revision. |
| Board legend and incorrect-flag indicator | 7/7 following the correction. |

Issues identified during gameplay testing were addressed and retested.

### Local Persistence

| Testing Area | Result |
|---|---:|
| Saved-game recovery and replacement | 28/28 |
| Completed-game storage | 12/12 |
| Practice statistics | 19/19 |
| Game history and board review | 24/24 |
| Gameplay settings | 23/23 |
| Offline gameplay, recovery, history and settings | 24/24 |
| History, board legend and settings regression | 17/17 |
| **Total** | **147/147** |

Offline functionality was verified by enabling airplane mode while the application was running. Practice gameplay, saved-game recovery, statistics, history and settings remained available without an internet connection.

### Authentication

| Testing Area | Result |
|---|---:|
| Authentication foundation | 5/5 |
| Registration and sign-in | 17/17 |
| Player profiles | 5/5 |
| **Total** | **27/27** |

Testing covered form validation, email confirmation, sign-in, sign-out, persistent authentication sessions, player profile creation and continued access to guest Practice functionality.

Ten additional authentication checks were reported following changes to the account management scope.

### Ranked Mode, Leaderboard and AI Coaching

| Testing Area | Result |
|---|---:|
| Ranked lobby and competitive rules | 6/6 |
| Ranked backend and placement information | 5/5 |
| Ranked gameplay and match settlement | 8/8 |
| Competitive progression and results | 7/7 |
| Leaderboard functionality | 6/6 |
| AI chatbot | 9/9 |
| Completed-game coaching | 7/7 |
| Integration regression testing | 7/7 |
| **Total** | **55/55** |

Testing covered placement matches, RP adjustments, forfeits, demotion protection, leaderboard access, AI responses, daily request limits and interactions between the application's online and offline features.

Live OpenAI requests were also tested directly through the Android application. Testing confirmed that the chatbot and completed-game feedback share the same daily request allowance and that AI feedback does not modify existing Practice records.

## Game Engine Validation

AI-assisted testing was used to evaluate the Minesweeper engine independently of the React Native interface. A total of 38 tests were executed, all of which passed.

The tests covered core gameplay operations, including:

- Board generation and mine placement.
- First-click safety.
- Adjacent mine calculations.
- Revealing squares and connected empty areas.
- Flagging and chording.
- Victory and defeat conditions.

Additional independent checks were performed on rank boundaries, completed-board calculations and coaching statistics.

## Code Validation

The following commands were used successfully throughout development to verify TypeScript, dependency compatibility and Git whitespace formatting.

### TypeScript Validation

```bash
npm run typecheck
```

### Expo Dependency Compatibility

```bash
npx expo install --check
```

### Git Whitespace Validation

```bash
git diff --check
```

## Database and Backend Testing

SQL tests and database permission checks were used to validate the functionality and security of the Supabase backend.

| Testing Area | Coverage |
|---|---|
| Player profiles | Username constraints, uniqueness and ownership permissions. |
| Ranked placements | Hidden starting RP, placement progression and initial rank assignment. |
| Rating settlement | RP calculations, forfeits and prevention of duplicate match results. |
| Match management | Prevention of multiple unfinished matches for the same player. |
| Demotion protection | Protected rank thresholds, demotion behaviour and recovery. |
| Leaderboard | Omniscient eligibility, personal global positions and public data restrictions. |
| AI request limits | Daily request tracking, rejection of additional requests and restrictions during unfinished Ranked matches. |
| Database permissions | Restrictions on unauthorized access and modification of private player records. |

Database tests were performed within transactions and rolled back afterwards to prevent permanent changes to existing player data.

Permission checks also confirmed that players cannot directly modify their Ranked Points or daily AI request allowance.

Further implementation details are available in [Authentication.md](Authentication.md), [Ranked.md](Ranked.md) and [Coaching.md](Coaching.md).

## User Interface and Navigation Review

The application was reviewed against the original Phase 2 mockups to evaluate visual consistency, readability, navigation and usability.

A total of 17 screens and interface states were reviewed across gameplay, statistics, authentication, Ranked Mode, Coaching, the leaderboard and Settings.

During this review, an issue was identified where the Android keyboard made it difficult to access the Coaching submission button. The screen was updated using React Native's `KeyboardAvoidingView` to improve accessibility while the keyboard was open.

All eight subsequent validation checks passed, including keyboard accessibility, layout restoration, text preservation, navigation and authentication screen regression, as well as TypeScript and Expo dependency checks.

## Testing Limitations

Although the application's primary features have undergone extensive testing, some areas remain unverified or have limitations within the current implementation.

| Area | Limitation |
|---|---|
| Platform support | Testing was performed using an Android emulator. |
| Offline startup | Offline functionality was tested while the application was running rather than through a packaged application starting without internet access. |
| Authentication | Duplicate username handling across multiple accounts and incomplete-profile guidance require further manual testing. |
| Ranked Mode | Simultaneous match creation across multiple devices and certain interrupted-match scenarios require further testing. |
| Competitive security | Match outcomes are reported by the mobile application rather than independently verified through server-side gameplay validation. |
| Leaderboard | Sorting across multiple actual player accounts has not been fully tested. |
| AI Coaching | Concurrent request reservations require additional testing. Coaching restrictions are checked when a request is reserved, and request limits apply per account rather than across the entire application. |
| Session storage | Authentication sessions are stored using AsyncStorage rather than encrypted local storage. |
| Dependency and backend security | Existing dependency audit and Supabase project-level security advisor warnings require further review. |

Additional information regarding deferred features and changes from the original project proposal is available in [ScopeChanges.md](ScopeChanges.md).

## Conclusion

Testing was an ongoing part of MindSweeper's development, allowing issues to be identified and addressed as individual features were implemented.

The testing performed covered the application's core gameplay, local persistence, authentication, competitive progression, leaderboard functionality and AI Coaching. Regression testing and database validation provided additional confidence that these features operate together as intended.

The project was developed and tested with Android as its primary platform, in accordance with the course requirements.