# Android update and release setup

## How in-app updates work
- On opening the signed-in home screen, the app checks the latest non-draft, non-prerelease GitHub Release.
- Release tags use semantic versions, for example `v0.1.2`.
- The release must contain an asset named `BBMate-Android-release.apk` with GitHub's SHA-256 asset digest available; the app verifies that digest before opening the installer.
- If newer, the app offers **Update Sekarang**. Android downloads the APK and opens its normal package installer. The user must approve installation; updates are never silent.
- The update keeps app data only when the new APK has the exact same application ID and is signed with the same permanent release key.

## One-time signing setup (required before publishing)
Create one permanent Android release keystore and keep a secure offline backup. Never commit the keystore, passwords, or private key to this repository. Losing the key prevents seamless in-place updates for existing installations.

Add these four GitHub Actions repository secrets:
- `ANDROID_KEYSTORE_BASE64`: base64-encoded contents of the release keystore file.
- `ANDROID_STORE_PASSWORD`: keystore password.
- `ANDROID_KEY_ALIAS`: key alias.
- `ANDROID_KEY_PASSWORD`: key password.

The release workflow is `.github/workflows/android-release.yml`. Push a strict semantic version tag such as `v0.1.2`. The workflow derives `versionName` and a monotonically increasing `versionCode` from that tag before building, then signs the APK and attaches it to a GitHub Release. The calculated code is `MAJOR × 1,000,000 + MINOR × 1,000 + PATCH`; tags must be numeric `vMAJOR.MINOR.PATCH` values.

Do not generate a fresh key for every release. Do not publish a release until the secrets are configured and the signed APK has been tested as an in-place upgrade from the previous signed build.

## Google Play Protect
This project does not bypass, disable, or hide from Play Protect. Android may show its standard unknown-source installation confirmation for APKs installed outside Google Play. If Play Protect displays a warning, investigate the warning and submit the app through Google's official review/reporting process; never instruct users to turn off protection as a workaround.

## Current limitations
- The update checker currently reads the latest public GitHub Release and expects the exact APK asset name above.
- No release signing key or GitHub Actions signing secrets have been configured by this change.
- The update path still needs a real-device test, including install-over-existing-app and preservation of login/chat data.
