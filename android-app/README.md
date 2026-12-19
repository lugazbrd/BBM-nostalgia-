# BBMate Android — native rebuild foundation

Separate Android client project. It does not patch or impersonate the retired BBM service. The intended visual baseline is the user-supplied 2013 BBM Android APK; authentication and data requests use the existing BBMate Supabase project.

This is an early development foundation, not a release APK. Existing database migrations are not run by this project. Never put a Supabase service-role key in the Android client; only the public publishable key is used.

Planned implementation order: original BBM navigation/assets and login; contacts and one-to-one messaging; delivery/read states and Ping; groups, invitations, Updates, profile; attachments; realtime/reconnect; device testing and visual comparison.

CI workflow added for Android debug APK builds.
