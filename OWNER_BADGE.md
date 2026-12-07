# Owner verified badge

BBMate reserves the blue verified check for its project owner/author, Lugas Firdaus.

- The badge is a project-owner identity marker, not an official BlackBerry verification or endorsement.
- It is separate from optional supporter/donor recognition.
- Users cannot self-assign the badge through the client.
- Apply `supabase/migrations/0002_owner_verified_badge.sql` in the Supabase SQL Editor.
- After the owner's account has been registered, find its Auth user UUID in Supabase Dashboard > Authentication > Users, then run the owner activation SQL included at the bottom of that migration.

The owner UUID is intentionally not guessed or hard-coded before the owner account exists.
