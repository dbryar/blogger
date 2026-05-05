// Firebase configuration for blog comments system
const firebaseConfig = {
  apiKey: "AIzaSyD1KeDCmiwv-_ELoAwgwaEE5J6Z8RoLoYk",
  authDomain: "daniel-bryar.firebaseapp.com",
  projectId: "daniel-bryar",
  storageBucket: "daniel-bryar.firebasestorage.app",
  messagingSenderId: "738333332697",
  appId: "1:738333332697:web:12cea5415bae3c86509ac8",
  measurementId: "G-J31ER4V33K",
}

// Make config available globally for other scripts
window.firebaseConfig = firebaseConfig

// Initialize Firebase
firebase.initializeApp(firebaseConfig)
const auth = firebase.auth()
const db = firebase.firestore()

// Configure sign-in flow for magic link
const actionCodeSettings = {
  url: window.location.origin,
  handleCodeInApp: true,
}

// Configure Google Auth provider
const googleProvider = new firebase.auth.GoogleAuthProvider()
googleProvider.setCustomParameters({
  prompt: "select_account",
})

// Auth state management
auth.onAuthStateChanged((user) => {
  if (user) {
    console.log("User signed in:", user.email)
    updateAuthUI(user)
  } else {
    console.log("User signed out")
    updateAuthUI(null)
  }
})

// Handle sign-in link for magic link authentication
if (auth.isSignInWithEmailLink(window.location.href)) {
  const email = window.localStorage.getItem("emailForSignIn")
  if (email) {
    auth
      .signInWithEmailLink(email, window.location.href)
      .then((result) => {
        window.localStorage.removeItem("emailForSignIn")
        console.log("Successfully signed in:", result.user.email)
        // Close login modal if it exists
        const loginModal = document.getElementById("login-modal")
        if (loginModal) {
          loginModal.style.display = "none"
        }
      })
      .catch((error) => {
        console.error("Sign-in error:", error)
        alert("Sign-in failed. Please try again.")
      })
  }
}

// Authentication functions
function signInWithGoogle() {
  return auth.signInWithPopup(googleProvider)
}

function sendMagicLink(email) {
  window.localStorage.setItem("emailForSignIn", email)
  return auth.sendSignInLinkToEmail(email, actionCodeSettings)
}

function signOut() {
  return auth.signOut()
}

function updateAuthUI(user) {
  // Update comments UI if present
  if (typeof updateCommentsUI === "function") {
    updateCommentsUI(user)
  }
}

// Comments system functions
async function getComments(postPath) {
  try {
    const commentsRef = db.collection("comments").where("postPath", "==", postPath)
    const snapshot = await commentsRef.orderBy("timestamp", "asc").get()

    const comments = []
    snapshot.forEach((doc) => {
      const data = doc.data()
      // Include all comments, even deleted ones (we'll handle display separately)
      comments.push({ id: doc.id, ...data })
    })

    return buildCommentTree(comments)
  } catch (error) {
    console.error("Error fetching comments:", error)
    return []
  }
}

function buildCommentTree(comments) {
  const commentMap = {}
  const rootComments = []

  // First pass: create comment objects
  comments.forEach((comment) => {
    commentMap[comment.id] = { ...comment, replies: [] }
  })

  // Second pass: build tree structure
  comments.forEach((comment) => {
    if (comment.parentId && commentMap[comment.parentId]) {
      commentMap[comment.parentId].replies.push(commentMap[comment.id])
    } else {
      rootComments.push(commentMap[comment.id])
    }
  })

  return rootComments
}

async function postComment(postPath, content, parentId = null) {
  const user = auth.currentUser
  if (!user) {
    throw new Error("User must be authenticated to post comments")
  }

  if (content.trim().length === 0 || content.length > 1000) {
    throw new Error("Comment must be between 1 and 1000 characters")
  }

  try {
    const commentData = {
      postPath: postPath,
      content: content.trim(),
      authorId: user.uid,
      authorEmail: user.email,
      authorName: user.displayName || null, // Store display name for privacy
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      deleted: false,
      reports: 0,
      parentId: parentId,
    }

    const docRef = await db.collection("comments").add(commentData)
    return docRef.id
  } catch (error) {
    console.error("Error posting comment:", error)
    throw error
  }
}

async function editComment(commentId, newContent) {
  const user = auth.currentUser
  if (!user) {
    throw new Error("User must be authenticated to edit comments")
  }

  try {
    const commentRef = db.collection("comments").doc(commentId)
    const commentDoc = await commentRef.get()

    if (!commentDoc.exists) {
      throw new Error("Comment not found")
    }

    const commentData = commentDoc.data()
    if (commentData.authorId !== user.uid) {
      throw new Error("You can only edit your own comments")
    }

    // Check if comment is within 1-hour edit window
    const now = new Date()
    const commentTime = commentData.timestamp.toDate()
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)

    if (commentTime < oneHourAgo) {
      throw new Error("Comments can only be edited within 1 hour of posting")
    }

    await commentRef.update({
      content: newContent.trim(),
      editedAt: firebase.firestore.FieldValue.serverTimestamp(),
    })

    return true
  } catch (error) {
    console.error("Error editing comment:", error)
    throw error
  }
}

async function reportComment(commentId) {
  const user = auth.currentUser
  if (!user) {
    throw new Error("User must be authenticated to report comments")
  }

  try {
    const commentRef = db.collection("comments").doc(commentId)
    const reportRef = db.collection("reports").doc(`${commentId}_${user.uid}`)

    // Check if user has already reported this comment
    const existingReport = await reportRef.get()
    if (existingReport.exists) {
      throw new Error("You have already reported this comment")
    }

    // Add report and increment comment report count
    await db.runTransaction(async (transaction) => {
      const commentDoc = await transaction.get(commentRef)
      if (!commentDoc.exists) {
        throw new Error("Comment not found")
      }

      const commentData = commentDoc.data()
      const newReportCount = (commentData.reports || 0) + 1

      // Create report record
      transaction.set(reportRef, {
        commentId: commentId,
        reporterId: user.uid,
        timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      })

      // Update comment report count
      transaction.update(commentRef, { reports: newReportCount })

      // If 3 or more reports, mark as deleted
      if (newReportCount >= 3) {
        transaction.update(commentRef, { deleted: true })

        // Check if author should be banned (10+ total reports)
        const authorReportsQuery = db.collection("comments").where("authorId", "==", commentData.authorId)

        const authorComments = await authorReportsQuery.get()
        let totalReports = 0
        authorComments.forEach((doc) => {
          totalReports += doc.data().reports || 0
        })

        if (totalReports >= 10) {
          // Mark all author's comments as deleted
          const batch = db.batch()
          authorComments.forEach((doc) => {
            batch.update(doc.ref, { deleted: true })
          })
          await batch.commit()
        }
      }
    })

    return true
  } catch (error) {
    console.error("Error reporting comment:", error)
    throw error
  }
}

async function deleteComment(commentId) {
  const user = auth.currentUser
  if (!user) {
    throw new Error("User must be authenticated to delete comments")
  }

  try {
    const commentRef = db.collection("comments").doc(commentId)
    const commentDoc = await commentRef.get()
    
    if (!commentDoc.exists) {
      throw new Error("Comment not found")
    }
    
    const commentData = commentDoc.data()
    if (commentData.authorId !== user.uid) {
      throw new Error("You can only delete your own comments")
    }
    
    // Mark as deleted instead of actually deleting
    await commentRef.update({
      deleted: true,
      deletedAt: firebase.firestore.FieldValue.serverTimestamp(),
      deletedBy: "author" // vs "moderator" for reported comments
    })
    
    return true
  } catch (error) {
    console.error("Error deleting comment:", error)
    throw error
  }
}

// Utility function to get current post path
function getCurrentPostPath() {
  return window.location.pathname
}
