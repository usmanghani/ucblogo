# iPad development

The React Native app uses the same Vite classroom as the website inside an app-bound WKWebView. Deploy this branch's web build and agent together first. Set EXPO_PUBLIC_CLASSROOM to that trusted HTTPS origin without a trailing slash in both the local shell and EAS environment. The domain goes into Info.plist and requires a new build to change. Never point a production build at a temporary preview.

From mobile/ run npm ci, sign in with EAS CLI, create or link a separate Expo project for each app, and set EAS_PROJECT_ID to its UUID locally and in the build environment. Use Xcode 26 or later. The development client includes the local Swift module, which Expo Go lacks.

    eas build --platform ios --profile development
    npx expo start --dev-client

Install the development build on a registered physical iPad. For standalone airplane-mode tests use a release build with embedded JavaScript. Launch online and wait for Offline files ready. The service worker stores static classroom assets including Monaco and the language runtime. Clearing website data or OS cache eviction requires a new download.

On a supported iPad running iPadOS 26 or newer, enable Apple Intelligence and download its model. Tap Pip to choose on-device text chat or disconnect. Check the response with airplane mode enabled, run a program, save it, then reconnect and verify it in the same account on the website. Local chat is transient. Attachments and agent tools require the online tutor. Offline saves are new programs. Remote deletions require connectivity. After an offline cold start the classroom uses guest storage until the account is available. Guest programs import into the next signed-in account. Avoid sharing that storage across students.

For the web smoke test run npm ci, npm run build and node scripts/ipad-smoke.mjs from the repository root with Playwright Chromium installed. CHROMIUM can specify a browser executable. This tests offline reload, execution and mock native and account responses.

After confirming the bundle ID, Apple team and App Store Connect record, configure EAS-managed signing and submission credentials. Run these separately for each app.

    eas build --platform ios --profile production
    eas submit --platform ios --profile production --id BUILD_UUID

Use the exact reviewed EAS build UUID. Keep signing keys and tokens out of Git.
