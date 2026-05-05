// Comments system for blog posts

let currentUser = null;
let commentsContainer = null;
let currentPostPath = null;

// Initialize comments system
function initializeComments() {
  currentPostPath = getCurrentPostPath();
  
  // Create comments container if it doesn't exist
  createCommentsContainer();
  
  // Listen for auth state changes
  if (typeof auth !== 'undefined') {
    auth.onAuthStateChanged(updateCommentsUI);
  }
  
  // Load existing comments
  loadComments();
}

function createCommentsContainer() {
  // Look for existing comments container
  commentsContainer = document.getElementById('comments-section');
  
  if (!commentsContainer) {
    // Find the main content area or article
    const article = document.querySelector('article') || 
                   document.querySelector('.content') || 
                   document.querySelector('main') ||
                   document.body;
    
    // Create comments section HTML
    const commentsHTML = `
      <section id="comments-section" class="comments-section">
        <div class="comments-header">
          <h3>Comments</h3>
          <div id="comments-auth-status" class="auth-status" style="display: none;"></div>
          <div id="comments-auth-prompt" class="auth-prompt" style="display: none;">
            <p>Please <a href="#" onclick="showLoginModal(); return false;">sign in</a> to join the conversation.</p>
          </div>
        </div>
        
        <div id="comment-form" class="comment-form" style="display: none;">
          <div class="comment-input-container">
            <textarea 
              id="comment-input" 
              placeholder="What are your thoughts?"
              maxlength="1000"
              rows="3"
            ></textarea>
            <div class="comment-input-footer">
              <span id="char-count" class="char-count">0/1000</span>
              <div class="comment-actions">
                <button id="cancel-comment" class="btn-secondary" onclick="clearCommentForm()" style="display: none;">
                  Cancel
                </button>
                <button id="submit-comment" class="btn-primary" onclick="submitComment()">
                  Post Comment
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div id="comments-list" class="comments-list">
          <div id="comments-loading" class="loading-state">Loading comments...</div>
        </div>
      </section>
    `;
    
    // Insert comments section
    article.insertAdjacentHTML('beforeend', commentsHTML);
    commentsContainer = document.getElementById('comments-section');
  }
  
  // Set up comment input event listeners
  setupCommentInput();
}

function setupCommentInput() {
  const commentInput = document.getElementById('comment-input');
  const charCount = document.getElementById('char-count');
  const submitButton = document.getElementById('submit-comment');
  
  if (commentInput && charCount) {
    commentInput.addEventListener('input', function() {
      const length = this.value.length;
      charCount.textContent = `${length}/1000`;
      
      // Update submit button state
      if (submitButton) {
        submitButton.disabled = length === 0 || length > 1000;
      }
      
      // Show/hide cancel button based on content
      const cancelButton = document.getElementById('cancel-comment');
      if (cancelButton) {
        cancelButton.style.display = length > 0 ? 'inline-block' : 'none';
      }
    });
    
    // Handle Enter key (Ctrl+Enter to submit)
    commentInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        submitComment();
      }
    });
  }
}

function updateCommentsUI(user) {
  currentUser = user;
  
  const authPrompt = document.getElementById('comments-auth-prompt');
  const commentForm = document.getElementById('comment-form');
  const authStatus = document.getElementById('comments-auth-status');
  
  if (user) {
    // User is signed in - show comment form, hide auth prompt, show status
    if (authPrompt) authPrompt.style.display = 'none';
    if (commentForm) commentForm.style.display = 'block';
    if (authStatus) {
      const displayName = anonymizeAuthor(user.email, user.displayName);
      authStatus.innerHTML = `Signed in as <strong>${displayName}</strong> | <a href="#" onclick="signOut(); return false;" class="signout-link">Sign out</a>`;
      authStatus.style.display = 'block';
    }
  } else {
    // User is not signed in - hide comment form, show auth prompt, hide status
    if (authPrompt) authPrompt.style.display = 'block';
    if (commentForm) commentForm.style.display = 'none';
    if (authStatus) authStatus.style.display = 'none';
  }
  
  // Reload comments to show/hide user-specific actions
  loadComments();
}

async function loadComments() {
  const loadingEl = document.getElementById('comments-loading');
  const commentsListEl = document.getElementById('comments-list');
  
  if (!commentsListEl) return;
  
  try {
    if (loadingEl) loadingEl.style.display = 'block';
    
    const comments = await getComments(currentPostPath);
    displayComments(comments);
    
  } catch (error) {
    console.error('Error loading comments:', error);
    commentsListEl.innerHTML = '<div class="error-message">Failed to load comments. Please try again later.</div>';
  } finally {
    if (loadingEl) loadingEl.style.display = 'none';
  }
}

function displayComments(comments) {
  const commentsListEl = document.getElementById('comments-list');
  if (!commentsListEl) return;
  
  if (comments.length === 0) {
    commentsListEl.innerHTML = '<div class="no-comments">Be the first to comment!</div>';
    return;
  }
  
  const commentsHTML = comments.map(comment => renderComment(comment, 0)).join('');
  commentsListEl.innerHTML = commentsHTML;
}

function anonymizeAuthor(email, displayName) {
  // If we have a display name, use that
  if (displayName && displayName !== email) {
    const parts = displayName.split(' ');
    if (parts.length >= 2) {
      return `${parts[0]} ${parts[1].charAt(0).toUpperCase()}.`;
    }
    return parts[0];
  }
  
  // Otherwise, extract from email
  const localPart = email.split('@')[0];
  
  // Try to extract first and last name from email
  // Handle common patterns: firstname.lastname, firstname_lastname, firstnamelastname
  const cleaned = localPart.replace(/[0-9]+/g, ''); // Remove numbers
  
  // Check for separators
  if (cleaned.includes('.')) {
    const parts = cleaned.split('.');
    if (parts.length >= 2) {
      return `${parts[0].charAt(0).toUpperCase() + parts[0].slice(1)} ${parts[1].charAt(0).toUpperCase()}.`;
    }
  } else if (cleaned.includes('_')) {
    const parts = cleaned.split('_');
    if (parts.length >= 2) {
      return `${parts[0].charAt(0).toUpperCase() + parts[0].slice(1)} ${parts[1].charAt(0).toUpperCase()}.`;
    }
  }
  
  // If no separator, just use the first part of email
  const name = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return name.length > 0 ? name : 'Anonymous';
}

function renderComment(comment, depth = 0) {
  const isOwner = currentUser && currentUser.uid === comment.authorId;
  const canEdit = isOwner && canEditComment(comment.timestamp) && !comment.deleted;
  const indentClass = depth > 0 ? `comment-indent-${Math.min(depth, 5)}` : '';
  
  // Handle deleted comments
  if (comment.deleted) {
    const repliesHTML = comment.replies && comment.replies.length > 0 
      ? comment.replies.map(reply => renderComment(reply, depth + 1)).join('')
      : '';
    
    return `
      <div class="comment comment-deleted ${indentClass}" data-comment-id="${comment.id}">
        <div class="comment-content">
          <em>[Deleted]</em>
        </div>
        <div class="comment-replies">
          ${repliesHTML}
        </div>
      </div>
    `;
  }
  
  // Format timestamp
  const timeStr = formatCommentTime(comment.timestamp);
  
  // Handle edited status
  const editedStr = comment.editedAt ? ' (edited)' : '';
  
  // Anonymize author display
  const authorDisplay = anonymizeAuthor(comment.authorEmail, comment.authorName);
  
  const actionsHTML = currentUser ? `
    <div class="comment-actions">
      <button class="comment-action-btn" onclick="toggleReplyForm('${comment.id}')" title="Reply">
        ⏎
      </button>
      ${canEdit ? `
        <button class="comment-action-btn" onclick="showEditForm('${comment.id}')" title="Edit">
          ✏️
        </button>
      ` : ''}
      ${isOwner ? `
        <button class="comment-action-btn delete-btn" onclick="handleDeleteComment('${comment.id}')" title="Delete">
          🗑️
        </button>
      ` : `
        <button class="comment-action-btn report-btn" onclick="handleReportComment('${comment.id}')" title="Report">
          🚩
        </button>
      `}
    </div>
  ` : '';
  
  const repliesHTML = comment.replies && comment.replies.length > 0 
    ? comment.replies.map(reply => renderComment(reply, depth + 1)).join('')
    : '';
  
  return `
    <div class="comment ${indentClass}" data-comment-id="${comment.id}">
      <div class="comment-header">
        <span class="comment-author">${authorDisplay}</span>
        <span class="comment-time">${timeStr}${editedStr}</span>
      </div>
      <div class="comment-content" id="content-${comment.id}">
        ${formatCommentContent(comment.content)}
      </div>
      <div class="comment-edit-form" id="edit-form-${comment.id}" style="display: none;">
        <textarea id="edit-input-${comment.id}" maxlength="1000">${comment.content}</textarea>
        <div class="edit-actions">
          <button class="btn-secondary" onclick="cancelEdit('${comment.id}')">Cancel</button>
          <button class="btn-primary" onclick="saveEdit('${comment.id}')">Save</button>
        </div>
      </div>
      ${actionsHTML}
      <div class="reply-form" id="reply-form-${comment.id}" style="display: none;">
        <textarea 
          id="reply-input-${comment.id}" 
          placeholder="Write a reply..." 
          maxlength="1000"
          rows="3"
        ></textarea>
        <div class="reply-actions">
          <button class="btn-secondary" onclick="hideReplyForm('${comment.id}')">Cancel</button>
          <button class="btn-primary" onclick="submitReply('${comment.id}')">Reply</button>
        </div>
      </div>
      <div class="comment-replies">
        ${repliesHTML}
      </div>
    </div>
  `;
}

function sanitizeComment(content) {
  // Strip all HTML tags first
  let sanitized = content.replace(/<[^>]*>/g, '');
  
  // Remove potentially dangerous characters and sequences
  sanitized = sanitized
    .replace(/javascript:/gi, '')
    .replace(/data:/gi, '')
    .replace(/vbscript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .replace(/<script/gi, '')
    .replace(/<\/script>/gi, '')
    .replace(/<iframe/gi, '')
    .replace(/<\/iframe>/gi, '')
    .replace(/<object/gi, '')
    .replace(/<\/object>/gi, '')
    .replace(/<embed/gi, '')
    .replace(/<\/embed>/gi, '');
  
  return sanitized.trim();
}

function formatCommentContent(content) {
  // First sanitize the content
  const sanitized = sanitizeComment(content);
  
  // Split into lines for better processing
  const lines = sanitized.split('\n');
  const processed = [];
  let inNumberedList = false;
  let inBulletList = false;
  let inBlockquote = false;

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    // Check for blockquote lines
    if (/^>\s?/.test(line)) {
      if (!inBlockquote) {
        if (inNumberedList) { processed.push('</ol>'); inNumberedList = false; }
        if (inBulletList) { processed.push('</ul>'); inBulletList = false; }
        processed.push('<blockquote>');
        inBlockquote = true;
      }
      line = line.replace(/^>\s?(.*)$/, '$1');
      processed.push(line);
      continue;
    }
    // Not a blockquote line - close if we were in one
    if (inBlockquote) {
      processed.push('</blockquote>');
      inBlockquote = false;
    }

    // Check for numbered list items
    if (/^\d+\.\s/.test(line)) {
      if (!inNumberedList) {
        if (inBulletList) {
          processed.push('</ul>');
          inBulletList = false;
        }
        processed.push('<ol>');
        inNumberedList = true;
      }
      line = line.replace(/^\d+\.\s(.+)$/, '<li>$1</li>');
    }
    // Check for bullet list items
    else if (/^\*\s/.test(line)) {
      if (!inBulletList) {
        if (inNumberedList) {
          processed.push('</ol>');
          inNumberedList = false;
        }
        processed.push('<ul>');
        inBulletList = true;
      }
      line = line.replace(/^\*\s(.+)$/, '<li>$1</li>');
    }
    // Not a list item
    else {
      if (inNumberedList) {
        processed.push('</ol>');
        inNumberedList = false;
      }
      if (inBulletList) {
        processed.push('</ul>');
        inBulletList = false;
      }
    }

    processed.push(line);
  }

  // Close any open lists or blockquotes
  if (inNumberedList) processed.push('</ol>');
  if (inBulletList) processed.push('</ul>');
  if (inBlockquote) processed.push('</blockquote>');
  
  // Rejoin and process other markdown
  return processed.join('\n')
    // Headings: # text (any number of # becomes h3)
    .replace(/^#+\s(.+)$/gm, '<h3>$1</h3>')
    // Bold text: **text**
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // Italic text: _text_
    .replace(/_(.*?)_/g, '<em>$1</em>')
    // Strikethrough: ~~text~~
    .replace(/~~(.*?)~~/g, '<del>$1</del>')
    // Simple table support: |col1|col2|
    .replace(/\|(.+)\|/g, function(match, content) {
      const cells = content.split('|').map(cell => `<td>${cell.trim()}</td>`).join('');
      return `<tr>${cells}</tr>`;
    })
    // Wrap consecutive table rows in table tags
    .replace(/(<tr>.*<\/tr>)/gs, '<table>$1</table>')
    // Line breaks (after all other processing)
    .replace(/\n/g, '<br>');
}

function formatCommentTime(timestamp) {
  if (!timestamp) return 'just now';
  
  const now = new Date();
  const commentTime = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  const diff = now - commentTime;
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  
  return commentTime.toLocaleDateString('en-AU', { 
    day: 'numeric', 
    month: 'short',
    year: commentTime.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
}

function canEditComment(timestamp) {
  if (!timestamp) return false;
  
  const now = new Date();
  const commentTime = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  const oneHourAgo = new Date(now.getTime() - (60 * 60 * 1000));
  
  return commentTime > oneHourAgo;
}

async function submitComment() {
  const commentInput = document.getElementById('comment-input');
  const submitButton = document.getElementById('submit-comment');
  
  if (!commentInput || !currentUser) return;
  
  const rawContent = commentInput.value.trim();
  if (!rawContent) return;
  
  // Sanitize content before posting
  const sanitizedContent = sanitizeComment(rawContent);
  if (!sanitizedContent) {
    alert('Comment cannot be empty after removing invalid content.');
    return;
  }
  
  try {
    submitButton.disabled = true;
    submitButton.textContent = 'Posting...';
    
    await postComment(currentPostPath, sanitizedContent);
    
    // Clear form and reload comments
    commentInput.value = '';
    document.getElementById('char-count').textContent = '0/1000';
    document.getElementById('cancel-comment').style.display = 'none';
    
    await loadComments();
    
  } catch (error) {
    console.error('Error submitting comment:', error);
    alert('Failed to post comment. Please try again.');
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Post Comment';
  }
}

async function submitReply(parentId) {
  const replyInput = document.getElementById(`reply-input-${parentId}`);
  if (!replyInput || !currentUser) return;
  
  const rawContent = replyInput.value.trim();
  if (!rawContent) return;
  
  // Sanitize content before posting
  const sanitizedContent = sanitizeComment(rawContent);
  if (!sanitizedContent) {
    alert('Reply cannot be empty after removing invalid content.');
    return;
  }
  
  try {
    await postComment(currentPostPath, sanitizedContent, parentId);
    hideReplyForm(parentId);
    await loadComments();
  } catch (error) {
    console.error('Error submitting reply:', error);
    alert('Failed to post reply. Please try again.');
  }
}

function toggleReplyForm(commentId) {
  const replyForm = document.getElementById(`reply-form-${commentId}`);
  if (!replyForm) return;
  
  const isVisible = replyForm.style.display !== 'none';
  
  // Hide all other reply forms
  document.querySelectorAll('.reply-form').forEach(form => {
    form.style.display = 'none';
  });
  
  if (!isVisible) {
    replyForm.style.display = 'block';
    const replyInput = document.getElementById(`reply-input-${commentId}`);
    if (replyInput) replyInput.focus();
  }
}

function hideReplyForm(commentId) {
  const replyForm = document.getElementById(`reply-form-${commentId}`);
  if (replyForm) {
    replyForm.style.display = 'none';
    const replyInput = document.getElementById(`reply-input-${commentId}`);
    if (replyInput) replyInput.value = '';
  }
}

function showEditForm(commentId) {
  const contentEl = document.getElementById(`content-${commentId}`);
  const editForm = document.getElementById(`edit-form-${commentId}`);
  
  if (contentEl && editForm) {
    contentEl.style.display = 'none';
    editForm.style.display = 'block';
    
    const editInput = document.getElementById(`edit-input-${commentId}`);
    if (editInput) {
      editInput.focus();
      editInput.setSelectionRange(editInput.value.length, editInput.value.length);
    }
  }
}

function cancelEdit(commentId) {
  const contentEl = document.getElementById(`content-${commentId}`);
  const editForm = document.getElementById(`edit-form-${commentId}`);
  
  if (contentEl && editForm) {
    contentEl.style.display = 'block';
    editForm.style.display = 'none';
  }
}

async function saveEdit(commentId) {
  const editInput = document.getElementById(`edit-input-${commentId}`);
  if (!editInput) return;
  
  const rawContent = editInput.value.trim();
  if (!rawContent) return;
  
  // Sanitize content before saving
  const sanitizedContent = sanitizeComment(rawContent);
  if (!sanitizedContent) {
    alert('Comment cannot be empty after removing invalid content.');
    return;
  }
  
  try {
    await editComment(commentId, sanitizedContent);
    await loadComments();
  } catch (error) {
    console.error('Error editing comment:', error);
    alert(error.message || 'Failed to edit comment. Please try again.');
  }
}

async function handleReportComment(commentId) {
  if (!confirm('Are you sure you want to report this comment?')) {
    return;
  }
  
  try {
    await reportComment(commentId);
    alert('Comment reported. Thank you for helping keep our community safe.');
    await loadComments();
  } catch (error) {
    console.error('Error reporting comment:', error);
    alert(error.message || 'Failed to report comment. Please try again.');
  }
}

async function handleDeleteComment(commentId) {
  if (!confirm('Are you sure you want to delete this comment? This action cannot be undone.')) {
    return;
  }
  
  try {
    await deleteComment(commentId);
    await loadComments();
  } catch (error) {
    console.error('Error deleting comment:', error);
    alert(error.message || 'Failed to delete comment. Please try again.');
  }
}

function clearCommentForm() {
  const commentInput = document.getElementById('comment-input');
  const charCount = document.getElementById('char-count');
  const cancelButton = document.getElementById('cancel-comment');
  
  if (commentInput) commentInput.value = '';
  if (charCount) charCount.textContent = '0/1000';
  if (cancelButton) cancelButton.style.display = 'none';
}

// Initialize comments when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeComments);
} else {
  initializeComments();
}

// Check if comments are enabled for this page
function shouldShowComments() {
  // Check for front matter meta tag
  const commentsEnabled = document.querySelector('meta[name="comments"]');
  const showComments = document.querySelector('meta[name="show-comments"]');
  
  return (commentsEnabled && commentsEnabled.content === 'true') ||
         (showComments && showComments.content === 'true');
}

// Only initialize if comments are enabled
if (shouldShowComments()) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeComments);
  } else {
    initializeComments();
  }
}