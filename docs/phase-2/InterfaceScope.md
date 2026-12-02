# MindSweeper — Phase 2 Interface Scope

## Overview

This is my Phase 2 plan for each MindSweeper screen, based on the nine [user flows](UserFlows.md). It shows what goes on each screen, what the player can do and where they can go next. See [Gameplay](../phase-3/Gameplay.md) and [Persistence](../phase-3/Persistence.md) for changes made during development.

The app has five main tabs: Play, Statistics, Coaching, Leaderboard, and Profile. Other screens open through stack navigation or confirmation dialogs. Practice works offline without an account. Ranked and AI Coaching require sign-in and internet access, while guests can still view the public Master leaderboard.

I used the same layout for each screen so I can refer to it while building the app.

## 1. Play, Practice, and Ranked

### Play (`play.svg`)

**User flows:** 1, 2, 3

- **Purpose:** Give players a starting point for Practice or Ranked.
- **What the player sees:** Practice selected by default, Beginner/Intermediate/Expert difficulties (9×9/10 mines, 16×16/40 mines, 16×30/99 mines), and the two game modes.
- **Player actions:** Choose a mode and difficulty; start Practice or enter Ranked.
- **Controls:** Mode selector, difficulty choices, Start Practice and Ranked entry controls, five-tab navigation.
- **Navigation:** Practice opens full-screen gameplay. Ranked checks sign-in and internet access before proceeding.
- **Feedback:** If an unfinished Practice game exists, the Play area offers Resume Game and protects it from accidental replacement.

### Practice game (`practice-game.svg`)

**User flows:** 1, 2

- **Purpose:** Let the player complete a Minesweeper game without an account or internet.
- **What the player sees:** Board, timer, mine/flag counter, and active gameplay state.
- **Player actions:** Reveal a square, place or remove a flag, chord when allowed, zoom, pan, or pause.
- **Controls:** Interactive game board, long-press flagging or Flag Mode, optional Chord button or number-tap chording, zoom buttons and pinch/pan gestures, and Pause control.
- **Navigation:** Opens from Play or Resume; goes to paused state when paused and to Victory or Game Over when finished.
- **Feedback:** First revealed square opens a safe area. Valid moves update the board and counters. A win or mine reveal ends gameplay; starting over must not silently discard an unfinished game.

### Paused Practice (`practice-paused.svg`)

**User flows:** 2

- **Purpose:** Hold an unfinished Practice game safely until the player resumes.
- **What the player sees:** Saved game board remains visible, with the timer stopped.
- **Player actions:** Resume the current game or leave it saved for later.
- **Controls:** Resume Game button; the board remains visible but disabled.
- **Navigation:** Resume returns to active Practice. Leaving goes to Play with Resume Game available.
- **Feedback:** Players cannot reveal or flag squares while the game is paused. If they switch to another app or close MindSweeper, the game will automatically save and pause.

### Resume Game (`resume-game.svg`)

**User flows:** 2

- **Purpose:** Show the player that an unfinished Practice game can be continued.
- **What the player sees:** Resume Game option on Play when a saved session exists.
- **Player actions:** Resume the saved game or choose to start a different one.
- **Controls:** Resume Game and Start Practice controls.
- **Navigation:** Resume opens the saved game in a paused state; starting a new game opens Replace Saved Game confirmation.
- **Feedback:** The saved game stays intact until the player chooses to replace it. Resume Game is another state of the Play screen.

### Replace Saved Game (`replace-saved-game.svg`)

**User flows:** 2

- **Purpose:** Prevent accidental loss of unfinished Practice progress.
- **What the player sees:** Warning that beginning another Practice game replaces the saved session.
- **Player actions:** Choose Cancel or Replace.
- **Controls:** Cancel and Discard & Start New buttons.
- **Navigation:** Cancel returns to the existing saved-game choice; Replace starts a fresh Practice game.
- **Feedback:** Cancel changes nothing. Replace removes the previous unfinished game.

### Victory (`victory.svg`)

**User flows:** 1

- **Purpose:** Show a completed Practice win and the player's next choices.
- **What the player sees:** Victory result, difficulty, elapsed time, move count, and flags.
- **Player actions:** Play again, review final board, return to Play, or request AI analysis.
- **Controls:** Four result actions; final board is available through Game Details.
- **Navigation:** Play Again opens a new Practice game; Review opens Game Details; Return goes to Play; AI analysis follows Coaching access requirements.
- **Feedback:** Gameplay is completed and the result no longer accepts moves. AI analysis does not start automatically.

### Game Over (`game-over.svg`)

**User flows:** 1

- **Purpose:** Explain that the Practice game ended in a loss.
- **What the player sees:** Loss result, difficulty, time, moves, and flags, with an option to review the final board.
- **Player actions:** Play again, review final board, return to Play, or request AI analysis.
- **Controls:** Result actions corresponding to Victory.
- **Navigation:** Uses the same destinations as Victory.
- **Feedback:** The game is over after a mine is revealed; mistakes can be reviewed without making further moves.

### Account Required (`account-required.svg`)

**User flows:** 3, 7

- **Purpose:** Explain why an unauthenticated player cannot enter Ranked.
- **What the player sees:** Message that Ranked requires an account.
- **Player actions:** Sign in, create an account, or cancel.
- **Controls:** Sign In, Create Account, and Cancel controls.
- **Navigation:** Account options open the account flow; Cancel returns to Play. After sign-in and any guest-history choice, the player returns to the feature they selected.
- **Feedback:** Ranked does not start for guests; Practice remains available.

### Ranked Offline (`ranked-offline.svg`)

**User flows:** 3

- **Purpose:** Explain why Ranked cannot start without an internet connection.
- **What the player sees:** Connection requirement and availability of offline Practice.
- **Player actions:** Retry the connection or return to Play.
- **Controls:** Retry Connection and Back to Play buttons.
- **Navigation:** A successful retry can continue the Ranked entry flow. Back to Play returns to the Play tab.
- **Feedback:** Ranked cannot start without a connection. The message explains why.

### Ranked Placements (`ranked-placements.svg`)

**User flows:** 3

- **Purpose:** Guide a new Ranked player through the 10 placement matches.
- **What the player sees:** Placement count and progress (for example 5/10), fixed Intermediate difficulty, and match-start action.
- **Player actions:** Start the next placement match.
- **Controls:** Placement progress indicator, Start Placement Match, and Ranked Rules controls.
- **Navigation:** Opens Ranked gameplay, then returns through Ranked Results to the next placement or, after ten games, the Ranked Lobby.
- **Feedback:** Rank and RP remain hidden during placements; progress advances only after a result is checked.

### Ranked Lobby (`ranked-lobby.svg`)

**User flows:** 3

- **Purpose:** Let a placed player review their rank and start a Ranked match.
- **What the player sees:** Rank badge, rank name, RP, progress to the next division, personal global position, Ranked win rate, and Intermediate difficulty.
- **Player actions:** Start a Ranked match, view the Master leaderboard, or return to Play.
- **Controls:** Start Ranked Match, View Master Leaderboard, rank/progress display, and Back.
- **Navigation:** Start Ranked Match opens full-screen gameplay, which leads to Ranked Results. The leaderboard option opens the Leaderboard tab.
- **Feedback:** The lobby is available after sign-in and an internet check. Rank and RP show the latest verified results.

### Ranked Results (`ranked-results.svg`)

**User flows:** 3

- **Purpose:** Tell the player the outcome of a verified Ranked match.
- **What the player sees:** Win or loss, any RP change, and updated Ranked position or placement progress when applicable.
- **Player actions:** Return to Ranked and choose whether to play another match.
- **Controls:** Return to Ranked Lobby button and result summary.
- **Navigation:** Returns to the next placement or Ranked Lobby, where another match can be started.
- **Feedback:** RP changes appear as final only after the match is verified. The same match cannot change RP twice.

## 2. Statistics and Game History

### Practice Statistics (`practice-statistics.svg`)

**User flows:** 4

- **Purpose:** Show progress in offline Practice games, including for guests.
- **What the player sees:** Games played, wins, losses, win rate, best times, and the selected difficulty filter.
- **Player actions:** Switch between All, Beginner, Intermediate, and Expert; open Game History.
- **Controls:** Difficulty filter, statistics cards, Game History entry, Statistics tab navigation.
- **Navigation:** History opens in a stack and Back returns to Statistics.
- **Feedback:** Figures change with the filter; an account is not required to see local Practice statistics.

### Ranked Statistics (`ranked-statistics.svg`)

**User flows:** 4

- **Purpose:** Show the player's competitive results.
- **What the player sees:** Played/won/lost counts, win rate, current rank and RP, global position, Best Ranked Time, and All-Time Highest Ranked.
- **Player actions:** Review statistics and open Game History.
- **Controls:** Rank displays, separate best-time/highest-rank cards, history entry.
- **Navigation:** Opened through Statistics mode selection; history and details use stack navigation.
- **Feedback:** Rank and RP reflect checked Ranked results. Signed-out players cannot view account-specific Ranked statistics.

### Game History (`game-history.svg`)

**User flows:** 4, 5

- **Purpose:** Allow the player to find a previous completed game.
- **What the player sees:** Recent completed games with their result, difficulty, completion time, and date. The same layout will support Practice and Ranked history.
- **Player actions:** Choose a completed game or return to Statistics or the originating flow.
- **Controls:** Selectable history entries and Back control.
- **Navigation:** Selecting a game opens Game Details; Coaching may also use a selected completed game for analysis.
- **Feedback:** An empty-history state explains when there are no completed games to review.

### Game Details (`game-details.svg`)

**User flows:** 1, 4, 5

- **Purpose:** Let the player inspect the final board without changing the game.
- **What the player sees:** Revealed numbers, mines, placed flags, incorrect flags, and final game information.
- **Player actions:** Zoom, pan, centre the board, or go back.
- **Controls:** Read-only board, zoom/centre controls, Back.
- **Navigation:** Returns to history, a result screen, or a Coaching report depending on where it was opened.
- **Feedback:** Board input is disabled. Incorrect flags are visibly identified.

## 3. AI Coaching

### Coaching (`coaching.svg`)

**User flows:** 1, 5

- **Purpose:** Give the player access to questions and completed-game analysis.
- **What the player sees:** Ask a Question and Analyze a Completed Game options, plus remaining daily requests.
- **Player actions:** Choose a coaching task or follow the sign-in requirement.
- **Controls:** Two entry controls, request counter, Coaching tab navigation.
- **Navigation:** Chat and Report open in a stack; a Practice result can lead here for analysis.
- **Feedback:** Signed-out, offline, and exhausted-request cases show why Coaching is unavailable. Daily allowance resets at 00:00 UTC.

### Coaching Chat (`coaching-chat.svg`)

**User flows:** 5

- **Purpose:** Allow the player to ask a Minesweeper question and read the answer.
- **What the player sees:** Conversation, submitted question, returned explanation, and remaining requests.
- **Player actions:** Type and submit a question; return to Coaching.
- **Controls:** Text input, Send control, chat messages, Back.
- **Navigation:** Opens from Coaching and returns there with Back.
- **Feedback:** Sending a question shows a loading state before the answer appears. If the service fails, the player sees an error. A failed request without a usable answer does not reduce the daily allowance.

### Coaching Report (`coaching-report.svg`)

**User flows:** 1, 5

- **Purpose:** Explain what a player did well and could improve in a completed game.
- **What the player sees:** Performance grade, positive actions, areas to improve, and explanations connected to the finished board.
- **Player actions:** Read the report, review Game Details, or return to Coaching.
- **Controls:** Report sections, Review Final Board control, Back.
- **Navigation:** Opens from a selected completed game or Practice result; Game Details opens in a stack.
- **Feedback:** The report covers the game the player selected. Completing a game does not automatically use an AI request.

### AI Request Limit (`ai-request-limit.svg`)

**User flows:** 5

- **Purpose:** Explain that the player's daily coaching allowance has been exhausted.
- **What the player sees:** No requests remain and the next reset occurs at 00:00 UTC.
- **Player actions:** Return to Coaching.
- **Controls:** Limit message and Got It button.
- **Navigation:** Returns to the Coaching home screen.
- **Feedback:** Players cannot submit another AI request until the allowance resets.

## 4. Leaderboard

### Guest Leaderboard (`guest-leaderboard.svg`)

**User flows:** 6

- **Purpose:** Let guests view the Master ranking list without an account.
- **What the player sees:** Public list of current Master players, including position, username, RP, and Master emblem.
- **Player actions:** View the list or choose to sign in.
- **Controls:** Leaderboard list, Sign In entry, tab navigation.
- **Navigation:** Sign In opens in a stack; the player can return to the public leaderboard.
- **Feedback:** Personal ranking area displays 'Sign in to see your global position.' No public player-profile navigation is required.

### Leaderboard (`leaderboard.svg`)

**User flows:** 6

- **Purpose:** Show the public Master list and a signed-in player's personal rank information.
- **What the player sees:** Current Master player positions/usernames/RP; own global position after placements, or placement progress beforehand.
- **Player actions:** View the standings and personal position.
- **Controls:** Ranked list, personal ranking/progress area, tab navigation.
- **Navigation:** Remains within the Leaderboard tab; no other-player profile screen opens from list entries.
- **Feedback:** Only Master players appear in the public list. Lower-ranked players can still see their own separate global position after placements.

## 5. Profiles and Accounts

### Guest Profile (`guest-profile.svg`)

**User flows:** 7, 8

- **Purpose:** Give guests access to account creation, sign-in, and permitted settings.
- **What the player sees:** Guest account state and account access options.
- **Player actions:** Sign in, create an account, or open Settings.
- **Controls:** Sign In/Create Account entries and Settings access.
- **Navigation:** Account screens and Settings open in a stack; the bottom Profile tab remains the entry point.
- **Feedback:** Practice remains available without sign-in; account-only features remain gated.

### Profile (`profile.svg`)

**User flows:** 7, 8, 9

- **Purpose:** Show the signed-in player's account area and access to Settings.
- **What the player sees:** Player identity, account information, current competitive rank, and Settings entry.
- **Player actions:** Open Settings or sign out.
- **Controls:** Profile content, Settings, Sign Out, and tab navigation.
- **Navigation:** Settings opens in a stack from Profile. Signing out returns to Guest Profile.
- **Feedback:** This state is shown after sign-in and any guest-history choice; signing out returns to Guest Profile.

### Sign In (`sign-in.svg`)

**User flows:** 3, 5, 6, 7

- **Purpose:** Authenticate a player for online features.
- **What the player sees:** Email and password fields, Forgot Password, and 'No account needed for practice.'
- **Player actions:** Enter credentials, show/hide password, sign in, reset password, or return.
- **Controls:** Email/password inputs, show-password toggle, Sign In, Forgot Password, navigation back.
- **Navigation:** Successful sign-in continues through guest-history choice if needed, then returns to Profile or the originally requested feature.
- **Feedback:** Failed credentials show an error. Practice is not blocked by a sign-in failure.

### Sign Up (`sign-up.svg`)

**User flows:** 7

- **Purpose:** Collect the details needed to register an account.
- **What the player sees:** Username, email, password, confirm password, and password requirements.
- **Player actions:** Enter information and submit registration, or return to Sign In.
- **Controls:** Four inputs, submit control, password requirement indicators, Back/Sign In entry.
- **Navigation:** Successful registration leads to Check Email.
- **Feedback:** Username length and allowed characters are validated, uniqueness is case-insensitive, and passwords must match; unmet requirements show an error or unmet indicator.

### Check Email (`check-email.svg`)

**User flows:** 7

- **Purpose:** Tell a new user what to do after registration.
- **What the player sees:** Email verification instructions and next step toward sign-in.
- **Player actions:** Continue to Sign In or go back.
- **Controls:** Instruction text and Sign In/Back navigation.
- **Navigation:** Returns to the Sign In flow.
- **Feedback:** The player completes email verification and sign-in before accessing account-only features.

### Password Reset (`password-reset.svg`)

**User flows:** 7

- **Purpose:** Allow an account holder to request password recovery.
- **What the player sees:** Email entry and explanation of the reset request.
- **Player actions:** Enter an email, request a reset, or return to Sign In.
- **Controls:** Email input, Send Reset Link, and Return to Sign In.
- **Navigation:** Returns to Sign In after the request or when cancelled.
- **Feedback:** Confirmation or error feedback tells the player whether the request was accepted; no password is changed directly on this screen.

### Guest History Choice (`guest-history-import.svg`)

**User flows:** 7

- **Purpose:** Allow a signed-in player to decide what happens to existing guest Practice history.
- **What the player sees:** Number of saved guest games and victories, with the choices to keep or discard that history.
- **Player actions:** Keep My Practice History or Discard Guest History.
- **Controls:** Two choice controls.
- **Navigation:** Keep continues to Profile/original destination; Discard opens an additional confirmation.
- **Feedback:** Guest history stays saved unless the player confirms they want to discard it.

### Discard Guest History (`discard-guest-history.svg`)

**User flows:** 7

- **Purpose:** Confirm an irreversible choice to discard local guest Practice history.
- **What the player sees:** Warning that the guest history will be removed if confirmed.
- **Player actions:** Cancel or confirm the discard.
- **Controls:** Keep My Practice History and Permanently Discard History buttons.
- **Navigation:** Cancel returns to Guest History Choice; confirmation continues to Profile/original destination.
- **Feedback:** Cancel preserves the guest history; Confirm removes the guest history.

### Account Settings (`account-settings.svg`)

**User flows:** 8, 9

- **Purpose:** Give a signed-in player a place to manage account details and security actions.
- **What the player sees:** Account information, security options, username editing, Sign Out, and Delete Account.
- **Player actions:** Choose an account action or return to Settings.
- **Controls:** Edit Username, Password & Security, Sign Out, Delete Account, and Back entries.
- **Navigation:** Edit Username and Delete Account open in a stack. Password & Security provides access to the existing password reset flow. Sign Out returns to Guest Profile.
- **Feedback:** Delete Account is not a direct action on the main Profile. Account-only actions require a signed-in state.

### Edit Username (`edit-username.svg`)

**User flows:** 9

- **Purpose:** Allow a player to change their public username within account rules.
- **What the player sees:** Current username, new username field, and once-per-30-days restriction.
- **Player actions:** Enter a new username, save, or go back.
- **Controls:** Username input, Save and Back controls.
- **Navigation:** Returns to Account Settings after saving or cancelling.
- **Feedback:** Invalid or unavailable names show feedback. Changes are blocked while the 30-day restriction applies.

### Delete Account (`delete-account.svg`)

**User flows:** 9

- **Purpose:** Confirm that the player wants to permanently delete their account.
- **What the player sees:** Warning that the account and associated saved progress will be permanently deleted.
- **Player actions:** Confirm deletion or cancel.
- **Controls:** Explicit Confirm and Cancel controls.
- **Navigation:** Cancel returns to Account Settings; confirmed deletion returns to the guest experience.
- **Feedback:** Cancel leaves the account unchanged. After confirmed deletion, the app returns to the guest experience.

## 6. Settings and Customization

### Settings (`settings.svg`)

**User flows:** 8, 9

- **Purpose:** Let guests and signed-in players control gameplay behaviour and open related settings.
- **What the player sees:** Gameplay control methods, sound and vibration, colours, Ranked reminders, Coaching preferences, and account options.
- **Player actions:** Choose a control method, toggle sound/vibration, or open another settings area.
- **Controls:** Control selection, switches, Colours/Ranked Notifications/Account Settings entries, Back.
- **Navigation:** Opened from Profile; other pages use stack navigation. Guests can access general settings, while account-only actions require sign-in.
- **Feedback:** Current selections are visible and changes are saved automatically. Gameplay uses the selected control settings.

### Coaching Preferences (`coaching-preferences.svg`)

**User flows:** 8

- **Purpose:** Let signed-in players choose how the AI Coach explains Minesweeper.
- **What the player sees:** Hint level, explanation length, and board example preferences.
- **Player actions:** Choose Nudge, Explain, or Answer; select Brief, Standard, or Detailed explanations; toggle board examples.
- **Controls:** Hint level selection, explanation length selection, board example switch, and Back.
- **Navigation:** Opens from Settings and returns there.
- **Feedback:** Selected preferences are saved automatically. These settings do not enable live hints in Ranked Mode.

### Colour Customization (`colour-customization.svg`)

**User flows:** 8

- **Purpose:** Let players change the game's appearance.
- **What the player sees:** Adjustable colours for numbers, flags, mines, covered/revealed squares, backgrounds, borders and buttons; small board preview.
- **Player actions:** Choose colours, reset them, or return to Settings.
- **Controls:** Colour selectors, live board preview, Reset to Defaults, Back.
- **Navigation:** Opens from Settings and returns there.
- **Feedback:** The preview reflects selected colours. Reset to Defaults restores the original palette.

### Ranked Notifications (`ranked-notifications.svg`)

**User flows:** 8

- **Purpose:** Allow players to control reminders for paused Ranked matches.
- **What the player sees:** Notification option for an approaching end to a paused Ranked game's total time allowance.
- **Player actions:** Enable or disable the reminder, review notification permissions, or return to Settings.
- **Controls:** Reminder switch, Review Notification Permissions, and Back.
- **Navigation:** Opens from Settings and returns there. The permissions option opens device notification settings if supported.
- **Feedback:** The reminder preference is visible. Enabling it does not extend the 24-hour Ranked pause allowance, and notifications require device permission.

## Shared interface behaviour

- **Five tabs:** Play, Statistics, Coaching, Leaderboard, and Profile provide main navigation. Settings is opened through Profile, not as a sixth tab.
- **Full-screen gameplay:** Gameplay hides the bottom tabs to give the board more room. Game results, account pages, history details, and settings use stack navigation where appropriate.
- **Practice and Ranked pauses differ:** A paused Practice board remains visible but cannot be played. In Ranked Mode, the board is hidden when the game is paused or the player switches to another app.
- **Access rules:** Practice and local Practice statistics remain available to guests. Ranked and Coaching require sign-in and internet. The public Master leaderboard is viewable without an account.
- **Confirmation for destructive actions:** Replacing an unfinished Practice game, discarding guest history, and deleting an account require clear choices before data is lost.
- **Ranked gameplay state:** Active Ranked matches use the full-screen Minesweeper gameplay interface with Intermediate difficulty. The Ranked-specific state adds authenticated session handling, result checking, hidden board on interruption, and a cumulative 24-hour paused-time allowance.
- **Coaching limits:** Each account has 10 requests per UTC day. The interface shows how many remain. Failed requests without a usable answer do not count, and Ranked has no live AI hints.
