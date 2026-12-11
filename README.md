# UMAIR APK STORE

A responsive APK directory with public guest browsing, Firebase Authentication for admins, Firestore listings, and MediaFire download links.

## 1. Create your Firebase project

1. Open https://console.firebase.google.com/ and create a project.
2. In Project settings → General → Your apps, add a Web app.
3. Copy the Firebase web configuration into `firebase-config.js`. Replace `YOUR_API_KEY`, `YOUR_PROJECT_ID`, and `YOUR_APP_ID`.
4. In Authentication → Sign-in method, enable **Email/Password**.
5. In Authentication → Users, add your admin email and password.
6. Copy the admin user's **UID**.
7. In Firestore Database, create a database (production mode is fine).
8. In the Firestore Data tab, create collection `admins`. Add a document whose document ID is exactly the admin UID. Add field `active` (boolean) = `true`.
9. In Firestore → Rules, publish the contents of `firestore.rules`.

Important: do not create an admin document from the public website. Only the project owner should create admin UID records in the Firebase Console. Never publish service-account keys or private credentials.

## 2. Run locally

Install Node.js, then install Firebase CLI:

```bash
npm install -g firebase-tools

```

In this project folder, update `.firebaserc` with your actual project ID, then run:

```bash
firebase use --add
firebase emulators:start
```

For a simple local preview you can also run any static HTTP server in this folder. Firebase features require the correct config and deployed Firestore rules.

## 3. Deploy free on Firebase Hosting

From this project folder:

```bash
firebase login
firebase use --add
firebase deploy --only firestore:rules
firebase deploy --only hosting
```

Firebase Hosting has a no-cost Spark plan with usage limits. Check current Firebase pricing and quotas before publishing a high-traffic site: https://firebase.google.com/pricing

## 4. Add apps

1. Visit `https://YOUR_PROJECT_ID.web.app/admin.html`.
2. Sign in using the admin user created in Firebase Authentication.
3. Add app name, category, version, description, icon URL, screenshot URLs and MediaFire URL.
4. Choose whether to publish immediately or save as a draft.
5. Visitors can browse the public store without signing in.

## 5. Notes and safety

- The site stores image URLs, not uploaded image files. Use stable HTTPS image hosting. You can add Firebase Storage later if you want image uploads.
- The download button opens the MediaFire URL in a new tab. Only publish APKs you own or are authorized to distribute. Respect developer licenses and copyright.
- APKs from third-party sources can be modified or unsafe. Verify files, provide clear version/source information, and scan downloads before recommending installation.
- This starter intentionally does not bypass app licensing, paid features, ads, subscriptions, or security protections.
- The Firebase web API key is a public client identifier, not an admin secret. Firestore rules and Authentication protect the database.
- Keep Firebase rules deployed. Do not use open test-mode rules in production.
