// Firebase configuration for the blog comments system.
// Replace these placeholder values with your Firebase web app credentials.
const firebaseConfig = {
  apiKey: "your-api-key-here",
  authDomain: "your-firebase-project-id.firebaseapp.com",
  projectId: "your-firebase-project-id",
  storageBucket: "your-firebase-project-id.firebasestorage.app",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id",
  measurementId: "your-measurement-id",
}

window.firebaseConfig = firebaseConfig
firebase.initializeApp(firebaseConfig)
const auth = firebase.auth()
const db = firebase.firestore()

const actionCodeSettings = {
  url: window.location.origin,
  handleCodeInApp: true,
}

const googleProvider = new firebase.auth.GoogleAuthProvider()
googleProvider.setCustomParameters({
  prompt: "select_account",
})

auth.onAuthStateChanged((user) => {
  if (user) {
    console.log("User signed in:", user.email)
    updateAuthUI(user)
  } else {
    console.log("User signed out")
    updateAuthUI(null)
  }
})

if (auth.isSignInWithEmailLink(window.location.href)) {
  const email = window.localStorage.getItem("emailForSignIn")
  if (email) {
    auth
      .signInWithEmailLink(email, window.location.href)
      .then((result) => {
        window.localStorage.removeItem("emailForSignIn")
        console.log("Successfully signed in:", result.user.email)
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
  if (typeof updateCommentsUI === "function") {
    updateCommentsUI(user)
  }
}

async function getComments(postPath) {
  try {
    const commentsRef = db.collection("comments").where("postPath", "==", postPath)
    const snapshot = await commentsRef.orderBy("timestamp", "asc").get()

    const comments = []
    snapshot.forEach((doc) => {
      const data = doc.data()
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

  comments.forEach((comment) => {
    commentMap[comment.id] = { ...comment, replies: [] }
  })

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
      authorName: user.displayName || null,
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
    const existingReport = await reportRef.get()
    if (existingReport.exists) {
      throw new Error("You have already reported this comment")
    }

    await db.runTransaction(async (transaction) => {
      const commentDoc = await transaction.get(commentRef)
      if (!commentDoc.exists) {
        throw new Error("Comment not found")
      }

      const commentData = commentDoc.data()
      const newReports = (commentData.reports || 0) + 1
      const shouldDelete = newReports >= 3

      transaction.set(reportRef, {
        commentId: commentId,
        reporterId: user.uid,
        timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      })

      transaction.update(commentRef, {
        reports: newReports,
        deleted: shouldDelete ? true : commentData.deleted,
      })
    })

    return true
  } catch (error) {
    console.error("Error reporting comment:", error)
    throw error
  }
}
