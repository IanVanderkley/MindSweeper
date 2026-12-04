# AI Coaching

## Scope

For the mobile version, I am keeping coaching simple. The mobile implementation includes a Minesweeper question-and-answer screen and basic feedback using completed Practice game statistics. I am not adding live Ranked hints or the advanced board replay analysis from the web project.

## Daily request limit

The `coaching_usage` table stores the number of requests per player and UTC date. The primary key prevents duplicate daily counters. The `coaching_claim_request` function reserves one request atomically before the backend calls the AI provider. A new UTC date starts a fresh counter without a scheduled job.

The function returns the remaining allowance (0–9), -1 if the player has an unfinished Ranked match, or -2 if the daily allowance is exhausted. A reserved request counts even if the AI provider fails later; this keeps repeated failed attempts from bypassing the limit. The Ranked check is made when the request is reserved, not continuously during the request.

The table uses RLS and has no direct player permissions. Only the backend service role can claim requests. The Edge Function must verify the caller's access token and use the verified player ID; it must not accept a player ID supplied by the app. A completed profile is required by the foreign key.

## Verification

The quota migration was applied to MindSweeper-Mobile. Rollback-only SQL assertions verified the first ten requests, the rejected eleventh request, the stored count and the unfinished Ranked match check. The test called the quota function as the service role. No test usage was retained. Permission checks confirmed that guests and signed-in clients cannot execute the quota function and that signed-in clients cannot directly update the counter.

## Chatbot implementation

The Coaching tab now uses an authenticated Edge Function to send questions to OpenAI. The function validates the session with Supabase Auth, checks the completed profile, and reserves an allowance before sending a question. It uses GPT-4.1 mini with a 450-token output limit, 600-character questions and up to six recent messages as context. The API key is stored as an Edge Function secret, never as an EXPO_PUBLIC variable. The app retains only the last twenty messages in memory and clears them when the account changes. It does not store chats in Supabase. Basic tips remain available to guests. The status request reads the current UTC allowance without consuming it.

The app TypeScript configuration excludes the separate Deno Edge Function. Requests are blocked when the quota reservation sees an unfinished Ranked match; this is not a complete anti-cheat system and cannot prevent a player using an external AI or starting a match after a coaching request begins. The daily limit is per account, not a project-wide spending cap. The student reported all nine chatbot checks passed, including two live questions and the shared daily allowance. Multi-account and concurrent quota tests remain outstanding.

## Completed Practice game feedback

The Game Details screen uses the saved final board to count revealed safe squares and correctly and incorrectly flagged squares. These are deterministic local counts and remain available to guests without internet access. The final snapshot does not contain a move history, so it cannot establish how a player guessed or why they lost.

Signed-in players can explicitly request AI feedback. The request uses only the difficulty, outcome, elapsed time, moves, board dimensions, mine count and final-board totals. It does not send the game ID, timestamps, board coordinates or player identity in the prompt. Practice history is local to the device, not account-specific. Feedback is not persisted, and no Practice records or statistics are changed. The same authenticated endpoint and daily quota are used as in the chatbot. The server rejects requests during unfinished Ranked matches. Returning to the Coaching tab refreshes the allowance. The full application typecheck passed before the integration cleanup, and all seven reported Android completed-game feedback checks passed, including a live feedback response and the shared quota.

## Batch 3F.7 — Integration cleanup

Game Details checks the allowance on focus and has a Refresh Allowance button even when the remaining count is zero. This status request does not use an AI request. Both the chatbot and Game Details show profile completion guidance and an Open Profile action when the server reports that a profile is missing. The user can refresh after completing their username. The Android integration regression checks passed for refreshing the allowance without consuming an AI request and viewing the remaining allowance in the chatbot. The incomplete-profile guidance path has not yet been manually tested.
