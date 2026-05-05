// Login system for Firebase authentication

let loginModal = null;

function createLoginModal() {
  // Remove existing modal if present
  const existingModal = document.getElementById('login-modal');
  if (existingModal) {
    existingModal.remove();
  }

  // Create modal HTML structure
  const modalHTML = `
    <div id="login-modal" class="login-modal">
      <div class="login-modal-content">
        <div class="login-header">
          <h3>Sign in to continue</h3>
          <span class="login-close" onclick="closeLoginModal()">&times;</span>
        </div>
        <div class="login-body">
          <div class="login-methods">
            <button id="google-login-btn" class="login-btn google-btn" onclick="handleGoogleLogin()">
              <svg class="google-icon" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign in with Google
            </button>
            
            <div class="login-divider">
              <span>or</span>
            </div>
            
            <div class="magic-link-section">
              <input 
                type="email" 
                id="magic-link-email" 
                placeholder="Enter your email address" 
                class="email-input"
                onkeypress="handleEmailKeypress(event)"
              />
              <button id="magic-link-btn" class="login-btn magic-btn" onclick="handleMagicLink()">
                Send Magic Link
              </button>
            </div>
          </div>
          
          <div id="login-status" class="login-status"></div>
        </div>
      </div>
    </div>
  `;

  // Insert modal into DOM
  document.body.insertAdjacentHTML('beforeend', modalHTML);
  loginModal = document.getElementById('login-modal');

  // Show modal
  loginModal.style.display = 'flex';
  
  // Focus email input without scrolling to top
  setTimeout(() => {
    const emailInput = document.getElementById('magic-link-email');
    if (emailInput) {
      emailInput.focus({ preventScroll: true });
    }
  }, 100);

  // Close modal when clicking outside
  loginModal.addEventListener('click', (e) => {
    if (e.target === loginModal) {
      closeLoginModal();
    }
  });

  // Handle escape key
  document.addEventListener('keydown', handleEscapeKey);
}

function closeLoginModal() {
  if (loginModal) {
    loginModal.style.display = 'none';
    loginModal.remove();
    loginModal = null;
  }
  document.removeEventListener('keydown', handleEscapeKey);
}

function handleEscapeKey(e) {
  if (e.key === 'Escape') {
    closeLoginModal();
  }
}

function handleEmailKeypress(event) {
  if (event.key === 'Enter') {
    handleMagicLink();
  }
}

async function handleGoogleLogin() {
  const statusEl = document.getElementById('login-status');
  const googleBtn = document.getElementById('google-login-btn');
  
  try {
    statusEl.innerHTML = '<div class="loading">Signing in with Google...</div>';
    googleBtn.disabled = true;
    
    await signInWithGoogle();
    
    statusEl.innerHTML = '<div class="success">Successfully signed in!</div>';
    
    setTimeout(() => {
      closeLoginModal();
    }, 1000);
    
  } catch (error) {
    console.error('Google sign-in error:', error);
    let errorMessage = 'Failed to sign in with Google. Please try again.';
    
    if (error.code === 'auth/popup-closed-by-user') {
      errorMessage = 'Sign-in was cancelled.';
    } else if (error.code === 'auth/popup-blocked') {
      errorMessage = 'Pop-up blocked. Please allow pop-ups and try again.';
    }
    
    statusEl.innerHTML = `<div class="error">${errorMessage}</div>`;
  } finally {
    googleBtn.disabled = false;
  }
}

async function handleMagicLink() {
  const emailInput = document.getElementById('magic-link-email');
  const statusEl = document.getElementById('login-status');
  const magicBtn = document.getElementById('magic-link-btn');
  
  const email = emailInput.value.trim();
  
  if (!email) {
    statusEl.innerHTML = '<div class="error">Please enter your email address.</div>';
    emailInput.focus();
    return;
  }
  
  if (!isValidEmail(email)) {
    statusEl.innerHTML = '<div class="error">Please enter a valid email address.</div>';
    emailInput.focus();
    return;
  }
  
  try {
    statusEl.innerHTML = '<div class="loading">Sending magic link...</div>';
    magicBtn.disabled = true;
    
    await sendMagicLink(email);
    
    statusEl.innerHTML = `
      <div class="success">
        Magic link sent to ${email}!<br>
        Check your email and click the link to sign in.
      </div>
    `;
    
    emailInput.value = '';
    
  } catch (error) {
    console.error('Magic link error:', error);
    let errorMessage = 'Failed to send magic link. Please try again.';
    
    if (error.code === 'auth/invalid-email') {
      errorMessage = 'Invalid email address.';
    } else if (error.code === 'auth/user-disabled') {
      errorMessage = 'This account has been disabled.';
    }
    
    statusEl.innerHTML = `<div class="error">${errorMessage}</div>`;
  } finally {
    magicBtn.disabled = false;
  }
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function showLoginModal() {
  createLoginModal();
}

// Login button initialization is now handled by the comments system