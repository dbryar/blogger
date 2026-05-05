// Contact page Firebase authentication and placeholder email protection.
// Replace PLACEHOLDER_CONTACT_EMAIL with your own address.

const PLACEHOLDER_CONTACT_EMAIL = "you@example.com"
let currentContactUser = null

function initContactAuth() {
  if (typeof auth !== "undefined") {
    auth.onAuthStateChanged(updateContactUI)
  } else {
    console.error("Firebase auth not available")
  }
}

function updateContactUI(user) {
  currentContactUser = user

  const authPrompt = document.getElementById("contact-auth-prompt")
  const protectedContent = document.getElementById("contact-protected-content")

  if (user) {
    if (authPrompt) authPrompt.style.display = "none"
    if (protectedContent) {
      protectedContent.style.display = "block"
      revealProtectedEmail()
    }
  } else {
    if (authPrompt) authPrompt.style.display = "block"
    if (protectedContent) protectedContent.style.display = "none"
  }
}

function revealProtectedEmail() {
  const emailDisplay = document.getElementById("protected-email-display")
  const emailLink = document.getElementById("protected-email-link")

  if (!emailDisplay || !emailLink) return

  const placeholderText = "Hover to reveal email"
  emailDisplay.textContent = placeholderText
  emailLink.removeAttribute("href")
  emailLink.style.cursor = "pointer"

  emailLink.onmouseover = function () {
    emailDisplay.textContent = PLACEHOLDER_CONTACT_EMAIL
  }

  emailLink.onmouseout = function () {
    emailDisplay.textContent = placeholderText
  }

  emailLink.onclick = function (e) {
    e.preventDefault()
    const tempLink = document.createElement("a")
    tempLink.href = `mailto:${PLACEHOLDER_CONTACT_EMAIL}`
    tempLink.style.display = "none"
    document.body.appendChild(tempLink)
    tempLink.click()

    setTimeout(() => {
      if (tempLink.parentNode) {
        document.body.removeChild(tempLink)
      }
    }, 100)

    return false
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initContactAuth)
} else {
  initContactAuth()
}

function handleInlineLogin() {
  if (typeof showLoginModal === "function") {
    showLoginModal()
  } else {
    console.error("Login modal not available")
  }
}
