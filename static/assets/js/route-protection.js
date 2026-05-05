// Server-style route protection with immediate redirect for Firebase authentication

let protectedRoutes = ['/resume', '/cv'];

// Initialize route protection with immediate redirect
function initRouteProtection() {
  const currentPath = window.location.pathname;
  
  // Check if current route is protected
  if (isProtectedRoute(currentPath)) {
    // Don't show any content - immediately check auth and redirect if needed
    hidePageContent();
    
    if (typeof auth !== 'undefined') {
      // Check auth state immediately
      const unsubscribe = auth.onAuthStateChanged((user) => {
        if (user) {
          // User is authenticated - show content
          console.log('User authenticated:', user.email);
          showProtectedContent();
          updateFooterWithUser(user);
        } else {
          // User is not authenticated - immediate redirect
          console.log('User not authenticated, redirecting to login');
          redirectToLogin(currentPath);
        }
        unsubscribe(); // Only need to check once
      });
    } else {
      console.error('Firebase auth not available, redirecting to login');
      redirectToLogin(currentPath);
    }
  } else {
    // Update footer if user is authenticated on public pages
    if (typeof auth !== 'undefined') {
      auth.onAuthStateChanged((user) => {
        if (user) {
          updateFooterWithUser(user);
        }
      });
    }
  }
}

function isProtectedRoute(path) {
  return protectedRoutes.some(route => 
    path === route || path.startsWith(route + '/')
  );
}

function hidePageContent() {
  // Immediately hide all page content to prevent flash
  const body = document.body;
  const style = document.createElement('style');
  style.textContent = 'body { opacity: 0; pointer-events: none; }';
  document.head.appendChild(style);
}

function redirectToLogin(requestedUrl) {
  // Encode the requested URL as a return parameter
  const returnParam = encodeURIComponent(requestedUrl);
  const loginUrl = `/login/?return_to=${returnParam}`;
  
  // Immediate redirect - no content exposed
  window.location.href = loginUrl;
}

function showProtectedContent() {
  // Remove hiding style and restore page visibility
  const hideStyle = document.querySelector('style');
  if (hideStyle && hideStyle.textContent.includes('opacity: 0')) {
    hideStyle.remove();
  }
  
  // Ensure body is visible
  document.body.style.opacity = '1';
  document.body.style.pointerEvents = 'auto';
}


function updateFooterWithUser(user) {
  // Update footer to show authenticated user
  const footerAuth = document.getElementById('footer-auth-status');
  if (footerAuth) {
    footerAuth.innerHTML = `<span class="auth-status">Viewing as ${user.email}</span>`;
    footerAuth.style.display = 'block';
  } else {
    // Create footer auth element if it doesn't exist
    const footer = document.querySelector('footer') || document.querySelector('.footer');
    if (footer) {
      const authDiv = document.createElement('div');
      authDiv.id = 'footer-auth-status';
      authDiv.className = 'footer-auth-status';
      authDiv.innerHTML = `<span class="auth-status">Viewing as ${user.email}</span>`;
      footer.appendChild(authDiv);
    }
  }
}

// Override the existing login modal to handle redirect after successful login
function handleSuccessfulLogin() {
  // Remove auth overlay if present
  const overlay = document.getElementById('auth-overlay');
  if (overlay) {
    overlay.remove();
  }
  
  // Restore main content visibility
  const mainContent = document.querySelector('main') || document.querySelector('.container');
  if (mainContent) {
    mainContent.style.filter = 'none';
    mainContent.style.pointerEvents = 'auto';
  }
  
  // Show protected content
  showProtectedContent();
}

// Enhanced login modal closer to handle route protection
function enhanceLoginModal() {
  // Override the existing closeLoginModal function to handle successful auth
  const originalCloseModal = window.closeLoginModal;
  window.closeLoginModal = function() {
    if (originalCloseModal) {
      originalCloseModal();
    }
    
    // Check if user is now authenticated and we were showing a protection overlay
    if (currentUser && document.getElementById('auth-overlay')) {
      handleSuccessfulLogin();
    }
  };
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initRouteProtection();
    enhanceLoginModal();
  });
} else {
  initRouteProtection();
  enhanceLoginModal();
}