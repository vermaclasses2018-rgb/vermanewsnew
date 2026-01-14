// ==============================================
// UTILITY FUNCTIONS - SLUG GENERATION & HELPERS
// ==============================================

/**
 * Generate SEO-friendly slug from title
 * Rules:
 * - Convert to lowercase
 * - Replace spaces with hyphens
 * - Remove special characters
 * - Remove multiple consecutive hyphens
 */
export function generateSlug(title) {
  if (!title) return '';
  
  return title
    .toLowerCase()
    .trim()
    // Remove special characters except spaces and hyphens
    .replace(/[^\w\s-]/g, '')
    // Replace spaces with hyphens
    .replace(/\s+/g, '-')
    // Replace multiple hyphens with single hyphen
    .replace(/-+/g, '-')
    // Remove leading/trailing hyphens
    .replace(/^-+|-+$/g, '');
}

/**
 * Generate unique slug by appending number if duplicate exists
 */
export function generateUniqueSlug(baseSlug, existingSlugs) {
  let slug = baseSlug;
  let counter = 1;
  
  while (existingSlugs.includes(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
  
  return slug;
}

/**
 * Format content with proper paragraphs and line breaks
 */
export function formatContent(content) {
  if (!content) return '';
  
  return content
    .split('\n\n')
    .map(para => `<p class="mb-4">${para.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

/**
 * Create eligibility table from data
 */
export function createEligibilityTable(eligibility) {
  if (!eligibility) return '';
  
  if (typeof eligibility === 'string') {
    return `<div class="bg-gray-50 p-4 rounded">${eligibility}</div>`;
  }
  
  if (Array.isArray(eligibility)) {
    return `
      <table class="eligibility-table w-full border-collapse">
        <thead>
          <tr class="bg-green-100">
            <th class="border border-green-300 px-4 py-2">Post Name</th>
            <th class="border border-green-300 px-4 py-2">Qualification</th>
            <th class="border border-green-300 px-4 py-2">Age Limit</th>
            <th class="border border-green-300 px-4 py-2">Vacancies</th>
          </tr>
        </thead>
        <tbody>
          ${eligibility.map(item => `
            <tr class="hover:bg-gray-50">
              <td class="border border-gray-300 px-4 py-2">${item.post || 'N/A'}</td>
              <td class="border border-gray-300 px-4 py-2">${item.qualification || 'N/A'}</td>
              <td class="border border-gray-300 px-4 py-2">${item.age || 'N/A'}</td>
              <td class="border border-gray-300 px-4 py-2">${item.vacancies || 'N/A'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }
  
  return '';
}

/**
 * Escape HTML to prevent XSS
 */
export function escapeHtml(text) {
  if (!text) return '';
  
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Format date to readable string
 */
export function formatDate(timestamp, options = {}) {
  if (!timestamp) return 'N/A';
  
  const date = new Date(timestamp);
  const defaultOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options
  };
  
  return date.toLocaleDateString('en-IN', defaultOptions);
}

/**
 * Format date to short string
 */
export function formatDateShort(timestamp) {
  if (!timestamp) return 'N/A';
  
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Get session ID for views tracking
 * Creates a unique session ID that persists for the browser session
 */
export function getSessionId() {
  let sessionId = sessionStorage.getItem('verma_news_session');
  
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('verma_news_session', sessionId);
  }
  
  return sessionId;
}

/**
 * Check if view should be counted for this session
 * Stores viewed post IDs in sessionStorage
 */
export function shouldCountView(postId, category) {
  const viewedKey = `viewed_${category}_${postId}`;
  const hasViewed = sessionStorage.getItem(viewedKey);
  
  if (!hasViewed) {
    sessionStorage.setItem(viewedKey, 'true');
    return true;
  }
  
  return false;
}

/**
 * Map category to Firebase database path
 */
export function getCategoryDbPath(category) {
  const dbPaths = {
    'news': 'news',
    'job': 'jobs',
    'jobs': 'jobs',
    'result': 'results',
    'results': 'results',
    'answer-key': 'answerKeys',
    'answer-keys': 'answerKeys',
    'answerKeys': 'answerKeys',
    'admit-card': 'admitCards',
    'admit-cards': 'admitCards',
    'admitCards': 'admitCards'
  };
  
  return dbPaths[category] || null;
}

/**
 * Map category to display name
 */
export function getCategoryDisplayName(category) {
  const displayNames = {
    'news': 'News',
    'job': 'Job',
    'jobs': 'Jobs',
    'result': 'Result',
    'results': 'Results',
    'answer-key': 'Answer Key',
    'answer-keys': 'Answer Keys',
    'answerKeys': 'Answer Keys',
    'admit-card': 'Admit Card',
    'admit-cards': 'Admit Cards',
    'admitCards': 'Admit Cards'
  };
  
  return displayNames[category] || category;
}

/**
 * Build canonical URL
 */
export function buildCanonicalUrl(category, slug) {
  const baseUrl = window.location.origin;
  return `${baseUrl}/${category}/${slug}`;
}

/**
 * Update SEO meta tags dynamically
 */
export function updateSEOTags(data, category, slug) {
  if (!data) return;
  
  const title = `${data.title} | VERMA NEWS`;
  const description = data.description || data.title;
  const canonicalUrl = buildCanonicalUrl(category, slug);
  const imageUrl = data.imageUrl || `${window.location.origin}/logo.jpeg`;
  
  // Update title
  document.title = title;
  
  // Update or create meta description
  let metaDesc = document.querySelector("meta[name='description']");
  if (!metaDesc) {
    metaDesc = document.createElement('meta');
    metaDesc.setAttribute('name', 'description');
    document.head.appendChild(metaDesc);
  }
  metaDesc.setAttribute('content', description);
  
  // Update or create canonical link
  let canonical = document.querySelector("link[rel='canonical']");
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);
  
  // Open Graph tags
  updateMetaTag('og:title', title);
  updateMetaTag('og:description', description);
  updateMetaTag('og:url', canonicalUrl);
  updateMetaTag('og:type', 'article');
  updateMetaTag('og:image', imageUrl);
  
  // Twitter Card tags
  updateMetaTag('twitter:card', 'summary_large_image');
  updateMetaTag('twitter:title', title);
  updateMetaTag('twitter:description', description);
  updateMetaTag('twitter:image', imageUrl);
}

/**
 * Helper to update or create meta tags
 */
function updateMetaTag(property, content) {
  let meta = document.querySelector(`meta[property='${property}']`);
  if (!meta) {
    meta = document.querySelector(`meta[name='${property}']`);
  }
  if (!meta) {
    meta = document.createElement('meta');
    if (property.startsWith('og:') || property.startsWith('twitter:')) {
      meta.setAttribute('property', property);
    } else {
      meta.setAttribute('name', property);
    }
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

/**
 * Show loading spinner
 */
export function showLoading(containerId) {
  const container = document.getElementById(containerId);
  if (container) {
    container.innerHTML = `
      <div class="flex justify-center items-center py-12">
        <div class="loading-spinner"></div>
      </div>
    `;
  }
}

/**
 * Show error message
 */
export function showError(containerId, message = 'An error occurred') {
  const container = document.getElementById(containerId);
  if (container) {
    container.innerHTML = `
      <div class="text-center py-12">
        <i class="fas fa-exclamation-triangle text-4xl text-red-500 mb-4"></i>
        <p class="text-gray-600">${message}</p>
      </div>
    `;
  }
}

/**
 * Show no content message
 */
export function showNoContent(containerId, message = 'No content available') {
  const container = document.getElementById(containerId);
  if (container) {
    container.innerHTML = `
      <div class="text-center py-12">
        <i class="fas fa-inbox text-4xl text-gray-400 mb-4"></i>
        <p class="text-gray-600">${message}</p>
      </div>
    `;
  }
}

/**
 * Debounce function for search/input optimization
 */
export function debounce(func, wait = 300) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
}

/**
 * Share functions
 */
export function shareOnFacebook(url, title) {
  const shareUrl = encodeURIComponent(url || window.location.href);
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`, '_blank');
}

export function shareOnTwitter(url, title) {
  const shareUrl = encodeURIComponent(url || window.location.href);
  const text = encodeURIComponent(title || document.title);
  window.open(`https://twitter.com/intent/tweet?url=${shareUrl}&text=${text}`, '_blank');
}

export function shareOnWhatsApp(url, title) {
  const shareUrl = encodeURIComponent(url || window.location.href);
  const text = encodeURIComponent(title || document.title);
  window.open(`https://wa.me/?text=${text}%20${shareUrl}`, '_blank');
}

/**
 * Validate email format
 */
export function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/**
 * Truncate text to specified length
 */
export function truncateText(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

/**
 * Get time ago string (e.g., "2 hours ago")
 */
export function getTimeAgo(timestamp) {
  if (!timestamp) return 'Unknown';
  
  const now = Date.now();
  const diff = now - timestamp;
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 60) {
    return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  } else if (hours < 24) {
    return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  } else if (days < 7) {
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  } else {
    return formatDateShort(timestamp);
  }
}

// Make functions available globally for inline onclick handlers
if (typeof window !== 'undefined') {
  window.shareOnFacebook = shareOnFacebook;
  window.shareOnTwitter = shareOnTwitter;
  window.shareOnWhatsApp = shareOnWhatsApp;
}
