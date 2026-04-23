// Cash Plug Mini App - Shared Functions
// Version 1.2 - Admin Panel Support | Updated for Cashplug01_bot

// Initialize Lucide icons on every page load
document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide!== 'undefined') {
    lucide.createIcons();
  }
});

// === USER DATA MANAGEMENT ===
function getUserData() {
  const params = new URLSearchParams(window.location.search);
  const tg = window.Telegram?.WebApp;
  const userData = tg?.initDataUnsafe?.user || {};
  const savedUser = JSON.parse(localStorage.getItem('cashplug_user') || '{}');

  const userId = params.get('id') || userData.id || savedUser.id || 'guest';
  const userName = params.get('name') || userData.first_name || userData.username || savedUser.name || 'Guest';

  // Save to localStorage for persistence
  localStorage.setItem('cashplug_user', JSON.stringify({id: userId, name: userName}));

  return {id: userId, name: userName, username: userData.username || ''};
}

// Universal page navigation - AUTO APPENDS USER DATA
function goToPage(page) {
  const user = getUserData();
  const separator = page.includes('?')? '&' : '?';
  window.location.href = `${page}${separator}id=${user.id}&name=${encodeURIComponent(user.name)}`;
}

// Format Naira currency
function formatNaira(amount) {
  return '₦' + Number(amount).toLocaleString('en-NG');
}

// Copy text to clipboard with Telegram alert
function copyToClipboard(text, successMsg = 'Copied!') {
  navigator.clipboard.writeText(text).then(() => {
    showAlert(successMsg);
  }).catch((err) => {
    console.error('Copy failed:', err);
    showAlert('Failed to copy. Tap and hold to copy manually.');
  });
}

// Show Telegram alert safely
function showAlert(message) {
  if (window.Telegram && window.Telegram.WebApp) {
    window.Telegram.WebApp.showAlert(message);
  } else {
    alert(message);
  }
}

// Show Telegram confirm safely
function showConfirm(message, callback) {
  if (window.Telegram && window.Telegram.WebApp) {
    window.Telegram.WebApp.showConfirm(message, callback);
  } else {
    if (confirm(message)) callback(true);
    else callback(false);
  }
}

// Get URL parameter
function getUrlParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

// Validate Nigerian phone number
function isValidNigerianNumber(number) {
  const cleaned = number.replace(/\D/g, '');
  return cleaned.length === 11 && cleaned.startsWith('0');
}

// Validate bank account number
function isValidAccountNumber(number) {
  const cleaned = number.replace(/\D/g, '');
  return cleaned.length === 10;
}

// Debounce function for search inputs
function debounce(func, wait) {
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

// Set loading state on button
function setButtonLoading(button, isLoading, loadingText = 'Loading...') {
  if (!button) return;

  if (isLoading) {
    button.disabled = true;
    button.dataset.originalText = button.innerText;
    button.innerHTML = `
      <div class="flex items-center justify-center gap-2">
        <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        <span>${loadingText}</span>
      </div>
    `;
  } else {
    button.disabled = false;
    button.innerText = button.dataset.originalText || 'Submit';
  }
}

// === ADMIN HELPERS ===
function sendAdminData(action, data = {}) {
  const tg = window.Telegram?.WebApp;
  if (!tg) {
    console.error('Telegram WebApp not available');
    return;
  }
  tg.sendData(JSON.stringify({action: action,...data}));
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function showToast(message, type = 'success') {
  const colors = {
    success: 'bg-green-600',
    error: 'bg-red-600',
    warning: 'bg-amber-600',
    info: 'bg-blue-600'
  };

  const toast = document.createElement('div');
  toast.className = `fixed top-4 right-4 ${colors[type]} text-white px-4 py-2 rounded-lg shadow-lg z-50 text-sm font-semibold`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

// Toggle switch helper
function toggleSwitch(element, isActive) {
  const dot = element.querySelector('div');
  if (isActive) {
    element.classList.remove('bg-gray-300');
    element.classList.add('bg-green-600');
    dot.classList.remove('left-0.5');
    dot.classList.add('right-0.5');
  } else {
    element.classList.remove('bg-green-600');
    element.classList.add('bg-gray-300');
    dot.classList.remove('right-0.5');
    dot.classList.add('left-0.5');
  }
}

// Handle back button for all pages - SMART NAVIGATION
if (window.Telegram && window.Telegram.WebApp) {
  const tg = window.Telegram.WebApp;
  tg.BackButton.show();

  tg.BackButton.onClick(() => {
    const currentPage = window.location.pathname.split('/').pop();
    const user = getUserData();

    // Close app only on index/home
    if (currentPage === 'index.html' || currentPage === '' || currentPage === 'home.html') {
      tg.close();
    } else if (currentPage === 'admin9090.html') {
      tg.close();
    } else {
      // Go back to home with user data
      window.location.href = `home.html?id=${user.id}&name=${encodeURIComponent(user.name)}`;
    }
  });
}

// Prevent zoom on double tap iOS
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
  const now = new Date().getTime();
  if (now - lastTouchEnd <= 300) {
    e.preventDefault();
  }
  lastTouchEnd = now;
}, false);

// Disable pull-to-refresh except in scrollable areas
document.body.addEventListener('touchmove', (e) => {
  if (e.target.closest('.hide-scrollbar,.overflow-y-auto')) return;
  if (window.scrollY === 0 && e.touches[0].clientY > 0) {
    e.preventDefault();
  }
}, { passive: false });

// Haptic feedback helper
function hapticFeedback(type = 'light') {
  const tg = window.Telegram?.WebApp;
  if (tg?.HapticFeedback) {
    if (type === 'success') tg.HapticFeedback.notificationOccurred('success');
    else if (type === 'error') tg.HapticFeedback.notificationOccurred('error');
    else if (type === 'warning') tg.HapticFeedback.notificationOccurred('warning');
    else tg.HapticFeedback.impactOccurred('light');
  }
}

console.log('Cash Plug v1.2 - script.js loaded | User:', getUserData());