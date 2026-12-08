# Authentication

## Supabase Configuration

MindSweeper uses its own Supabase project, separate from my previously mentioned Emerging Trends project. The application connects to Supabase using the project URL and publishable key stored in `.env.local`. The `.env.example` file provides a template containing the environment variables required to access the online features.

The publishable key is intended for client-side use, while private credentials, including secret keys and database passwords, remain separate from the mobile application.

## Authentication Context

The authentication implementation follows the Context API pattern covered in CPRG303 and used in my Week 12 authentication assignment.

`AuthProvider` manages the current authentication session, listens for changes in authentication state and provides sign-in, registration and sign-out functions through the `useAuth()` hook. This makes authentication information accessible throughout the application without requiring individual screens to manage their own sessions.

Supabase uses AsyncStorage to persist authentication sessions, allowing players to remain signed in after closing and reopening the application. Access tokens have a limited lifespan for security reasons, so Supabase uses refresh tokens to renew authentication sessions without requiring players to sign in again. Automatic token refreshing is managed according to the application's foreground state to avoid unnecessary background activity.

Unlike an application that requires authentication on startup, MindSweeper allows players to access Practice Mode, statistics, game history and gameplay settings without an account. Authentication is only required when accessing features that depend on an online player profile.

If Supabase has not been configured, the application's local functionality remains available.

## Account Forms and Validation

The sign-in and registration forms use React Hook Form, Zod and Controller, building on the form validation and authentication concepts covered in class.

Both screens share an `AuthField` component to maintain consistent styling, input behaviour and validation feedback.

The registration form validates the following information:

- Username format and length.
- Email address format.
- Password requirements.
- Matching password and confirmation fields.

Zod's `refine()` method is used to compare the password fields, while Supabase handles the actual email and password authentication.

After registration, players must confirm their email address before signing into MindSweeper. If Supabase successfully creates the account but does not return an authenticated session, the application displays the Check Email screen to guide the player through this process.

The username entered during registration is stored in the user's authentication metadata and used to automatically populate the username field when they complete their player profile. This allows players to keep their originally requested username without entering it again. The username is only considered official once it has been validated and saved in the profiles table.

Authentication metadata is used for convenience rather than access control. Database permissions are determined using the player's authenticated user ID.

## Player Profiles

I chose to separate account registration from player profile creation to maintain a clear distinction between authentication and the application's player data. Once a player has confirmed their email and signed in, they can finalize their profile by selecting an available username.

This approach removes the need for a database trigger during registration and allows username conflicts to be resolved independently of account creation. If a requested username is already taken, the player can select an alternative without having to repeat the registration process.

The profiles table serves as the authoritative source for player usernames, ensuring that username validity and uniqueness are enforced at the database level rather than relying on client-side validation or authentication metadata.

### Database Structure

The `profiles` table uses the Supabase Auth user ID as both its primary key and a foreign key referencing `auth.users`. This establishes a direct relationship between an authenticated account and its corresponding player profile.

Username requirements are enforced at both the application and database levels.

| Constraint | Purpose |
|---|---|
| Primary key | Ensures each account has only one player profile |
| Foreign key | Associates each profile with an existing authenticated user |
| Check constraint | Restricts usernames to 3–20 letters, numbers or underscores |
| Unique index on `lower(username)` | Prevents duplicate usernames regardless of capitalization |

Enforcing these requirements through the database is important because client-side validation alone cannot guarantee data integrity. Database constraints remain effective even if a request bypasses the application's forms.

Email addresses remain within Supabase Auth rather than being duplicated in the profiles table.

### Row Level Security

Row Level Security (RLS) is used to restrict access to player profiles.

Authenticated players can read and create their own profile but cannot directly access another player's private profile. Direct profile updates and deletions are not permitted in the current implementation.

Public leaderboard information is accessed separately through restricted database functions, allowing eligible usernames and competitive rankings to be displayed without exposing private account information.

This separation allows MindSweeper to support public competitive features while maintaining appropriate access restrictions on player data.

### Database Migration

The player profile schema was introduced through the following migration:

`20261202232803_create_player_profiles`

The migration is stored in `supabase/migrations/` and has already been applied to the MindSweeper-Mobile Supabase project.

Keeping database changes in version-controlled migration files provides a record of how the schema has developed and makes it possible to reproduce the database structure in a separate Supabase project.

## Account Management and Current Scope

The current authentication system supports email registration, account confirmation, sign-in, sign-out, persistent sessions and player profile creation.

Ranked Mode and AI Coaching require an authenticated account with a completed profile. Practice Mode and its associated data remain available locally, regardless of authentication status.

Additional features, including password recovery, username changes, account deletion, Google Sign-In and cross-device Practice synchronization, have been deferred. Further details regarding these decisions are available in [ScopeChanges.md](ScopeChanges.md).

The project currently uses Supabase's default email service rather than a custom SMTP provider. Due to its recipient restrictions and email delivery limits, a confirmed account will be provided separately for grading.

## Testing

Authentication was tested throughout development using an Android emulator. Testing focused on form validation, session persistence, profile creation and ensuring that authentication changes did not interfere with local gameplay.

| Testing Area | Results |
|---|---:|
| Authentication foundation | 5/5 |
| Sign-in and registration | 17/17 |
| Player profiles | 5/5 |
| **Total** | **27/27** |

The player profile migration was also reviewed to verify database permissions, Row Level Security policies and username uniqueness constraints.

AI helped me create the manual testing checklists used to verify the authentication system.

Further testing results and remaining limitations are documented in [Testing.md](Testing.md).

## Course References

The authentication implementation builds on several concepts covered throughout CPRG303.

| Course Material | Application |
|---|---|
| Week 12 Presentation, slides 6 and 8 | Environment variables, Supabase client configuration and session storage |
| Week 12 Presentation, slides 9–12 and 16–18 | Authentication Context, session management, authentication events and route protection |
| Forms Validation, slides 8, 10–11, 13 and 15 | React Hook Form, Zod schemas, Controller and validation feedback |
| Week 12 Presentation, slides 13, 15 and 17–18 | Account forms, password confirmation, sign-out and account information |
| Week 13 Presentation, slides 4 and 7–11 | Database constraints, foreign keys and Row Level Security |
| Week 13 Presentation, slides 13 and 15–16 | Database queries, `maybeSingle()` and separating database operations from the interface |

I also referenced the following assignments and documentation:

- [CPRG303 Supabase Authentication Assignment](https://github.com/IanVanderkley/CPRG303-Supabase-Auth) — Supabase configuration, authentication context and account confirmation.
- [Sign-Up Form with Validation Assignment](https://github.com/IanVanderkley/Sign-Up-Form-with-validation) — Form validation, reusable input components and field-level error messages.
- [Supabase React Native Quickstart](https://supabase.com/docs/guides/auth/quickstarts/react-native) — Client configuration, session persistence and token refresh.
- [Supabase Row Level Security Documentation](https://supabase.com/docs/guides/database/postgres/row-level-security) — Database permissions and ownership-based access policies.