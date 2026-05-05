// Contact page Firebase authentication and email protection

let currentContactUser = null;

// Initialize contact page authentication
function initContactAuth() {
  // Listen for auth state changes
  if (typeof auth !== 'undefined') {
    auth.onAuthStateChanged(updateContactUI);
  } else {
    console.error('Firebase auth not available');
  }
}

function updateContactUI(user) {
  currentContactUser = user;
  
  const authPrompt = document.getElementById('contact-auth-prompt');
  const protectedContent = document.getElementById('contact-protected-content');
  
  if (user) {
    // User is authenticated - show protected content
    if (authPrompt) authPrompt.style.display = 'none';
    if (protectedContent) {
      protectedContent.style.display = 'block';
      revealProtectedEmail();
    }
  } else {
    // User is not authenticated - show auth prompt
    if (authPrompt) authPrompt.style.display = 'block';
    if (protectedContent) protectedContent.style.display = 'none';
  }
}

function revealProtectedEmail() {
  const emailDisplay = document.getElementById('protected-email-display');
  const emailLink = document.getElementById('protected-email-link');
  
  if (!emailDisplay || !emailLink) return;
  
  // Multi-layer obfuscated email - XOR encrypted
  const obfuscatedData = [0x69, 0x6f, 0x7f, 0x74, 0x6c, 0x7f, 0x4d, 0x6a, 0x60, 0x6c, 0x64, 0x61, 0x23, 0x6e, 0x62, 0x60];
  const key = 0x0d;
  
  // Display placeholder text only
  const placeholderText = 'Hover to reveal email';
  emailDisplay.textContent = placeholderText;
  
  // Remove any existing href to avoid DOM inspection
  emailLink.removeAttribute('href');
  emailLink.style.cursor = 'pointer';
  
  let decodedEmail = null;
  
  // Reveal email on mouseover
  emailLink.onmouseover = function() {
    if (!decodedEmail) {
      // Reconstruct email from obfuscated data only when needed
      decodedEmail = '';
      for (let i = 0; i < obfuscatedData.length; i++) {
        decodedEmail += String.fromCharCode(obfuscatedData[i] ^ key);
      }
    }
    emailDisplay.textContent = decodedEmail;
  };
  
  // Hide email on mouseout
  emailLink.onmouseout = function() {
    emailDisplay.textContent = placeholderText;
  };
  
  // Create secure click handler for mailto
  emailLink.onclick = function(e) {
    e.preventDefault();
    
    if (!decodedEmail) {
      // Reconstruct email if not already done
      decodedEmail = '';
      for (let i = 0; i < obfuscatedData.length; i++) {
        decodedEmail += String.fromCharCode(obfuscatedData[i] ^ key);
      }
    }
    
    // Create temporary link element
    const tempLink = document.createElement('a');
    tempLink.href = 'mailto:' + decodedEmail;
    tempLink.style.display = 'none';
    
    // Add to DOM, trigger, and immediately remove
    document.body.appendChild(tempLink);
    tempLink.click();
    
    // Clean up after short delay to ensure mailto triggers
    setTimeout(() => {
      if (tempLink.parentNode) {
        document.body.removeChild(tempLink);
      }
    }, 100);
    
    console.log('Protected email accessed by authenticated user');
    return false;
  };
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initContactAuth);
} else {
  initContactAuth();
}

// Handle login modal from inline button
function handleInlineLogin() {
  if (typeof showLoginModal === 'function') {
    showLoginModal();
  } else {
    console.error('Login modal not available');
  }
}