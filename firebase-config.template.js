// Firebase configuration template
// Copy this to firebase-config.js and update with your actual values

const firebaseConfig = {
  apiKey: "your-api-key-here",
  authDomain: "daniel-bryar.firebaseapp.com",
  projectId: "daniel-bryar",
  storageBucket: "daniel-bryar.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};

// Instructions:
// 1. Get your Firebase project configuration from the Firebase Console
// 2. Replace the values above with your actual Firebase project credentials
// 3. Save this file as firebase-config.js
// 4. Update assets/js/firebase.js to use the correct configuration

// Required Firestore security rules (add to your Firebase console):
/*
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /comments/{commentId} {
      allow read: if true;
      allow create: if request.auth != null 
        && request.auth.uid == resource.data.authorId
        && request.data.content.size() <= 1000
        && request.data.content.size() > 0;
      allow update: if request.auth != null 
        && request.auth.uid == resource.data.authorId
        && request.data.content.size() <= 1000
        && request.data.content.size() > 0;
      allow delete: if false; // Comments are flagged as deleted, not actually deleted
    }
    
    match /reports/{reportId} {
      allow create: if request.auth != null 
        && request.auth.uid == resource.data.reporterId;
      allow read, update, delete: if false; // Only server-side operations
    }
  }
}
*/

// Required Firestore indexes (add via Firebase CLI or console):
/*
Collection: comments
Fields: postPath (Ascending), timestamp (Ascending)
Fields: authorId (Ascending), reports (Descending)
Fields: deleted (Ascending), timestamp (Ascending)
*/