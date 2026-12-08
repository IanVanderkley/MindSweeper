# Phase 3 — Scope Changes

## Project Overview

My main goal was to deliver a complete mobile Minesweeper application that allows players to practice offline while providing opportunities to compete and improve online.

The final application retains the five main navigation tabs, the dark red and charcoal design, three Practice difficulties, saved games, statistics, account registration, Ranked progression, the leaderboard and AI Coaching.

The original [Interface Scope](../phase-2/InterfaceScope.md), [User Flows](../phase-2/UserFlows.md) and [Mockups](../../design/mockups/) remain in the repository as Phase 2 design references. These documents represent my original vision for MindSweeper, while the following sections explain how the application evolved throughout development.

## Changes to the Original Plan

| Area | Original Plan | Final Implementation and Reasoning |
|---|---|---|
| Local Storage | SQLite for games and AsyncStorage for settings. | I chose AsyncStorage for both. The application's storage requirements did not justify introducing a separate relational database, and this approach aligns with the local storage concepts covered in class. |
| Board Controls | Zoom buttons, pinch-to-zoom and panning. | Implemented zoom buttons, Fit / Center, scrolling and customizable flagging and chording controls. Pinch-to-zoom was deferred because I do not have access to a physical Android device to properly evaluate multi-touch interactions. |
| Practice History | Detailed move history and game review. | The application retains the latest 100 completed boards alongside lifetime statistics for each difficulty. This keeps storage requirements manageable while allowing players to review their completed games. |
| Cloud Synchronization | Synchronize Practice history and allow players to import or discard guest history. | Practice data remains local to the device. Cloud synchronization would require additional work involving account-specific storage, duplicate prevention and resolving conflicting data between devices. |
| Account Management | Email authentication, password recovery, username editing and account deletion. | Email registration, confirmation, sign-in, sign-out, persistent sessions and unique player usernames are implemented. Password recovery, username changes, account deletion, Google Sign-In and custom SMTP were deferred due to the additional authentication, security and testing requirements. |
| Ranked Ladder | Bronze through Master, with three divisions per rank. | The ranking system now uses Copper, Bronze, Silver, Gold, Platinum, Emerald, Diamond and Omniscient, matching the rank names from my INTP302 project. The mobile implementation retains fixed RP changes, three divisions per rank below Omniscient and 100 RP per division. Omniscient begins at 2,100 RP. |
| Ranked Recovery and Security | Validated results, continuous connection monitoring and a cumulative 24-hour pause allowance. | Ranked matches support pausing and resuming within the current application session, with the board hidden while paused. If the application is closed, the unfinished match must be forfeited before another Ranked match can begin. The backend manages RP and prevents duplicate settlement, but match outcomes are still reported by the client. Full match recovery and server-side gameplay verification remain future improvements. |
| Ranked Statistics | Dedicated Ranked history, win rate, fastest victory and highest achieved rank. | The Ranked lobby and leaderboard display placement progress, current rank, RP and personal global position. More detailed competitive statistics and historical performance tracking were deferred. |
| Leaderboard | Public leaderboard restricted to Master players. | The public leaderboard displays up to 100 Omniscient players ordered by RP. Players who have completed their placements can also view their personal global position regardless of their rank. |
| AI Coaching | Chatbot, three-level live hints and detailed board analysis. | Implemented an AI chatbot, locally calculated final-board statistics and optional feedback on completed Practice games. Live hints, replay analysis and coaching preferences were deferred. Without a complete move history, the AI cannot reliably determine the exact decisions that caused a loss. Generated feedback is not saved when leaving Game Details. In a future version, I would like to retain these reports so players can revisit their feedback without using another daily request. |
| Coaching Quota | Ten successful requests per UTC day, excluding failed requests. | Each account receives ten requests per UTC day, shared between the chatbot and completed-game feedback. Requests are reserved before being sent to OpenAI and still count if the provider fails afterwards. Checking the remaining allowance does not consume a request. |
| Settings | Gameplay controls, colour customization, sound, vibration and notifications. | Persistent flagging and chording preferences are implemented. Colour customization, sound effects, haptic feedback, Ranked notifications and Coaching preferences remain opportunities for future development. |
| Platform Support | Android and iOS. | The application was developed and tested using an Android emulator. While React Native and Expo support both platforms, iOS functionality has not been independently verified. App store distribution is outside the scope of this course. |

## Changes to User Flows

The application's overall navigation remains consistent with the original Phase 2 designs, although several individual interactions were adjusted during development.

- **Play:** Players can access Practice or Ranked Mode. Practice gameplay and its results are displayed within the same route, and guests can play without creating an account.

- **Statistics:** Difficulty selection uses reusable buttons rather than the originally planned dropdown. Game History opens a dedicated Game Details screen containing the saved board, game information and optional AI feedback.

- **Ranked:** A single lobby handles account requirements, placement progress, current rank, unfinished matches and error states. Gameplay and results reuse existing board and progression components.

- **Coaching:** Guests can access general Minesweeper tips, while signed-in players with a completed profile can use the AI chatbot and request feedback on completed Practice games. The backend restricts AI requests when an unfinished Ranked match exists at the time of request reservation.

- **Profile:** The Profile tab provides account access, username confirmation and gameplay settings. The additional account management and customization screens proposed during Phase 2 were reduced to reflect the implemented functionality.

## Additional Documentation

Further information about the application's implementation and architectural decisions is available in the [Project Documentation](../../README.md#project-documentation).

Detailed testing results and remaining verification requirements are documented in [Testing.md](Testing.md).