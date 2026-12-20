# BBM Android 2013 login restoration

## Locked product decision

Restore the original BBM for Android 2013 sign-in screen as the visual source of truth. Do not redesign it as a modern login card and do not add a decorative landing page.

- Remove the multi-step welcome/onboarding wizard.
- Open directly to one authentication screen.
- Keep the original 2013 composition, spacing, colors, typography, logo treatment, controls, and button styling wherever the recovered source resources allow.
- Provide **Masuk** and **Daftar** directly on that screen. Registration may reveal a compact inline form/state, but must not introduce a separate welcome wizard.
- Use the new BBM Nostalgia authentication/backend because the original BBM service is discontinued.
- Add only these project-specific details, with restrained sizing so they do not displace the original form:
  - Brand text: **BBM Nostalgia**
  - Greeting/tagline: **“Masih hafal PIN sendiri? Atau sudah lupa, sama seperti orang-orang di dalamnya?”**
  - Author credit: **by Lugas Firdaus · Garut 🇮🇩**
  - Small footer links for **Syarat & Ketentuan**, **Kebijakan Privasi**, and **Disclaimer Hak Cipta**.

## Authentication behavior

- Login and registration are available from the same initial screen.
- Use the project's own backend/authentication; do not attempt to connect to the retired BBM/BlackBerry ID service.
- Do not treat a BBM PIN as the login credential unless the new account system explicitly defines it that way. The current Android backend design uses its own account authentication and profile PIN.
- After successful sign-in or registration, proceed directly into the app. No additional welcome wizard.

## Copyright and attribution

The app must clearly state that BBM Nostalgia is an independent nostalgia project and is not an official BlackBerry/BBM product or affiliated with or endorsed by BlackBerry. Do not claim ownership of BlackBerry/BBM marks or third-party assets. Keep any required rights notices with the relevant assets.

## Implementation gate

Do not implement a guessed login layout. Before changing the login screen code, inspect the original BBM Android 2013 login/onboarding resources and identify the exact screen/layout and its drawable, font, and string dependencies. Reuse the original assets where technically compatible and recreate only the layout behavior that depends on unavailable BlackBerry custom view classes.

The original APK/resource archive is required for a reliable pixel-level restoration. Until it is available in the working project, this file is the implementation specification, not a claim that the screen has been restored.

## Verification required

- Compare the resulting screen against the original BBM Android 2013 screenshot/resource layout.
- Check that the tagline, author credit, and legal links do not crowd or obscure the original form.
- Verify login, registration, password recovery, and session restoration against the new backend.
- Test on a physical Android phone at common display sizes and font scales.
- Do not mark the login restoration complete based on compilation alone.
