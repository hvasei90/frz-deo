# Frz Deo — patched development build

This is a patched copy of the supplied Frz Deo React/TypeScript + Express project.

## Changes in this patch

- Fixed stale-state handling in Tic-Tac-Toe, Chess, Connect Four, and Dots & Boxes bot turns so bot moves are applied to the latest board/line state instead of overwriting the player's last move.
- Changed Coins, Hearts, XP, League Points, and stage-completion updates to use functional user-state updates and persist the resulting profile.
- Game starts now consume one heart; the configured regeneration interval is used for heart recovery.
- Replaced the seeded demo student profile with a clean guest profile; old seeded demo IDs are migrated to guest.
- Added sign-in/sign-out controls to the top bar and connected the auth modal open action.
- Removed the client-side role-switch controls and the hardcoded demo administrator account. The admin navigation is only rendered for an account whose role is returned by the server.
- Added profile avatar selection with feminine-coded emoji choices and changed the default avatar.
- Added a 20-second question timer, randomized question order, and randomized answer-option order. The correct answer remains associated with its text.
- Removed answer-revealing song explanations from the pre-answer audio clue area.
- Removed Shaba/IBAN from the payment configuration and payment/admin screens.
- Added payment receipt image upload with JPG/PNG/WebP validation, a 2.5 MB limit, and a preview. The admin payment list can open the uploaded receipt image.
- Removed seeded fake payment receipts, support tickets, and moderation reports from storage defaults.
- Restricted development OTP behavior to `DEV_AUTH_ENABLED=true` outside production. Removed the universal `12345` OTP and hardcoded administrator phone number.

## Important limitations before production

This project still uses browser `localStorage` for user state, receipts, support tickets, challenges, and other app data. This is not a shared database and is not secure against browser-side tampering. Uploaded receipt images are stored as data URLs in localStorage, so this is suitable only for local prototyping and can hit browser storage limits.

Production authentication is not ready: an SMS provider integration and server-managed sessions are not implemented. Setting `OWNER_PHONE` alone is not a complete secure admin system. Admin API authorization, database-backed roles, and persistent server-side audit logs still need implementation.

Other reported items still requiring work include real video upload/storage for challenge and entertainment media, a complete feedback/rating feature, a separate invitation-code redemption flow, fully editable question pools and weekly challenge content, real support email notifications, and a persistent shared backend/database. Online matchmaking and private-room multiplayer are also not backed by a real realtime game server in this project.

## Environment

Copy `.env.example` to `.env` for local development. `DEV_AUTH_ENABLED=true` enables a development-only OTP returned in the API response; never enable it in production. A production SMS provider integration is required before production sign-in can be enabled.

## Commands

- `npm install`
- `npm run dev`
- `npm run build`

The dependency installation timed out in the patching environment, so a full Vite build and runtime test could not be completed here. Source files were checked for TypeScript/TSX syntax transpilation, but that is not a substitute for a full type-check/build.
