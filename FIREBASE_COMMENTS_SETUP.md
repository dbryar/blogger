# Firebase Comments System Setup

This starter includes a Firebase-based comments system with Google sign-in, magic-link sign-in, threaded comments, and moderation support. All configuration values in this repo are placeholders and must be replaced with your own Firebase project details before use.

## 1. Create Your Firebase Project

1. Open the Firebase console.
2. Create a project, such as `your-firebase-project-id`.
3. Enable Authentication and turn on Google and Email/Password sign-in.
4. Create a Firestore database and a default Storage bucket.

## 2. Replace the Placeholder Configuration

Update these files with your project values:

- `static/assets/js/firebase.js`
- `firebase-config.template.js`
- `.firebaserc`
- `.github/workflows/firebase-hosting-merge.yml`
- `storage.cors.json`

## 3. Deploy Security Rules and Indexes

Run the Firebase CLI after replacing the placeholders:

```sh
firebase deploy --only firestore:rules,firestore:indexes,storage
```

## 4. Configure GitHub Actions

Add a repository secret containing your Firebase service-account JSON. The workflow file uses a placeholder secret name that you should rename to match your project.
