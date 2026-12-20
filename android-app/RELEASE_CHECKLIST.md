# BBMate Android Release Checklist

## One-time signing setup
- [ ] Download the private signing-key archive from the project owner in this conversation.
- [ ] Store the archive in two secure backups. Never commit it to Git.
- [ ] Add the four repository Actions secrets documented in `android-app/ANDROID_UPDATES.md`.
- [ ] Confirm the secrets are present without printing their values in logs.

## Before each public release
- [ ] Merge the reviewed Android rebuild branch.
- [ ] Confirm the app compiles and inspect the latest CI artifact.
- [ ] Create a strict version tag `vMAJOR.MINOR.PATCH`. The release workflow derives Android version fields from this tag.
- [ ] Confirm the signed APK is attached to the GitHub Release and has a SHA-256 asset digest.
- [ ] Install the APK on a test Android device.
- [ ] Install the next signed release over the previous signed build; confirm Android accepts the update.
- [ ] Confirm login, PIN, contacts, private messages, group text chat, attachments, and status data remain available.
- [ ] Test the in-app update prompt, download, digest verification, and Android installer handoff.
- [ ] Only after these checks, distribute the exact same signed APK through the chosen download sites.

## Distribution safety
- Never rotate or regenerate the release keystore for an ordinary app update.
- Never ask users to disable Play Protect.
- Investigate Play Protect warnings; do not distribute a build with unresolved security warnings.
- Keep a copy of the exact APK, release notes, and signing-key backup for every published version.
- App-store/developer verification and privacy disclosures must be completed for each distribution platform as required.
