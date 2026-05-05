# Firebase Comments System Setup

This blog now includes a custom Firebase-based comments system with the following features:

## Features

✅ **Authentication**

- Google Sign-in
- Magic Link email authentication
- User session management

✅ **Comments**

- Threaded replies
- 1000 character limit
- Markdown support (bold/italic)
- Edit comments within 1 hour of posting
- Timestamp display in Australian format

✅ **Moderation**

- User reporting system
- Auto-removal after 3 reports
- User ban after 10+ cumulative reports
- Soft deletion ([deleted] flag)

✅ **Security**

- Firestore security rules
- Input validation
- XSS protection
- Authentication required for posting

## Setup Instructions

### 1. Firebase Project Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create or select the `daniel-bryar` project
3. Enable Authentication:
   - Go to Authentication > Sign-in method
   - Enable Google and Email/Password providers
   - For Google: Add your domain to authorised domains
4. Enable Firestore:
   - Go to Firestore Database
   - Create database in production mode
   - Deploy the security rules (see below)

### 2. Firebase Configuration

1. Go to Project Settings > General > Your apps
2. Copy the Firebase configuration object
3. Update `static/assets/js/firebase.js` with your actual configuration:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyD1KeDCmiwv-_ELoAwgwaEE5J6Z8RoLoYk",
  authDomain: "daniel-bryar.firebaseapp.com",
  projectId: "daniel-bryar",
  storageBucket: "daniel-bryar.firebasestorage.app",
  messagingSenderId: "738333332697",
  appId: "1:738333332697:web:12cea5415bae3c86509ac8",
  measurementId: "G-J31ER4V33K",
}
```

### 3. Firestore Security Rules

Deploy these rules to your Firestore database:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /comments/{commentId} {
      allow read: if true;
      allow create: if request.auth != null
        && request.auth.uid == request.resource.data.authorId
        && request.resource.data.content.size() <= 1000
        && request.resource.data.content.size() > 0
        && request.resource.data.postPath is string
        && request.resource.data.deleted == false;
      allow update: if request.auth != null
        && request.auth.uid == resource.data.authorId
        && (
          // Allow content updates within 1 hour
          (request.resource.data.content.size() <= 1000
           && request.resource.data.content.size() > 0
           && request.time < resource.data.timestamp + duration.value(3600, 's'))
          // Allow report count updates
          || request.resource.data.keys().hasOnly(['reports', 'deleted'])
        );
    }

    match /reports/{reportId} {
      // Report ID must be in format: commentId_userId to prevent duplicates
      allow create: if request.auth != null
        && request.auth.uid == request.resource.data.reporterId
        && request.resource.data.commentId is string
        && reportId == request.resource.data.commentId + '_' + request.auth.uid;
      
      // Allow users to check if they've already reported
      allow get: if request.auth != null
        && reportId == resource.data.commentId + '_' + request.auth.uid;
      
      allow list, update, delete: if false;
    }
  }
}
```

### 4. Firestore Indexes

Create these composite indexes in Firestore:

1. Collection: `comments`
   - Fields: `postPath` (Ascending), `timestamp` (Ascending)
   - Fields: `authorId` (Ascending), `reports` (Descending)
   - Fields: `deleted` (Ascending), `timestamp` (Ascending)

### 5. Enable Comments on Posts

Add these front matter parameters to blog posts:

```yaml
---
title: "Your Post Title"
date: 2025-03-12T10:45:00+10:00
comments: true # Enable comments functionality
show_comments: true # Show comments section
---
```

## File Structure

```
static/assets/
├── js/
│   ├── firebase.js    # Firebase configuration and utilities
│   ├── login.js       # Authentication UI and logic
│   └── discuss.js     # Comments system logic
└── css/
    ├── login.css      # Login modal styles
    └── comments.css   # Comments section styles

layouts/
├── posts/
│   └── single.html    # Updated to include Firebase comments
└── _partials/posts/
    └── firebase-comments.html  # Comments system partial

content/posts/2025/03/
└── bringing-workplace-up-to-speed-ai-presentation.md  # Example with comments enabled
```

## Data Structure

### Comments Collection

```javascript
{
  postPath: "/posts/2025/03/bringing-workplace-up-to-speed-ai-presentation/",
  content: "This is a comment",
  authorId: "firebase-user-uid",
  authorEmail: "user@example.com",
  authorName: "John Doe" | null, // Display name from Google/OAuth provider
  timestamp: Firestore.Timestamp,
  editedAt: Firestore.Timestamp | null,
  deleted: false,
  reports: 0,
  parentId: "parent-comment-id" | null
}
```

### Reports Collection

```javascript
{
  commentId: "comment-id",
  reporterId: "reporter-user-uid",
  timestamp: Firestore.Timestamp
}
```

## Customisation

### Styling

- Modify `static/assets/css/comments.css` for comments appearance
- Modify `static/assets/css/login.css` for login modal appearance
- Both files include dark mode support

### Behaviour

- Edit character limits in `discuss.js` (currently 1000)
- Adjust edit time window in `firebase.js` (currently 1 hour)
- Modify report thresholds (currently 3 reports = deletion, 10 total = user ban)

### Authentication

- Add more providers in Firebase Console and update `firebase.js`
- Customise login UI in `login.js`

## Security & Privacy

1. **Data Validation**: All inputs are validated client and server-side
2. **Authentication**: Comments require user authentication
3. **Authorisation**: Users can only edit their own comments
4. **Privacy Protection**: 
   - Display names are anonymised to "First Name S." format
   - Full email addresses are never displayed publicly
   - Uses display name from OAuth provider when available
   - Falls back to extracting name from email prefix
5. **Duplicate Prevention**: Users cannot report the same comment multiple times
6. **Rate Limiting**: Consider adding Firestore rate limiting for production
7. **Content Filtering**: Currently basic - consider adding profanity filters
8. **GDPR Compliance**: Email addresses are stored for moderation - ensure compliance if needed

## Production Deployment

1. Test thoroughly with actual Firebase project
2. Deploy Firestore rules and indexes
3. Configure domain authorisation in Firebase Authentication
4. Consider adding monitoring and analytics
5. Set up backup/export procedures for comment data

## Troubleshooting

### Common Issues

1. **Comments don't load**: Check browser console for Firebase connection errors
2. **Login fails**: Verify Firebase configuration and domain authorisation
3. **Permission denied**: Check Firestore security rules
4. **Styling issues**: Verify CSS files are loading correctly

### Debug Mode

Enable debug logging by adding to browser console:

```javascript
firebase.firestore.setLogLevel("debug")
```

This provides detailed Firestore operation logs.
