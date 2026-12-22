const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const copyButton = document.querySelector('.copy-button');
const copyStatus = document.querySelector('.copy-status');

function updateTheme(theme) {
  root.dataset.theme = theme;
  const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  themeToggle.setAttribute('aria-label', label);
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#172a49' : '#e1eaf9';
}

updateTheme(root.dataset.theme);
themeToggle.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  updateTheme(theme);
  try { localStorage.setItem('rr-glass-theme', theme); } catch (_) {}
});

function setMenu(open) {
  navLinks.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navLinks.classList.contains('open')) {
    setMenu(false);
    menuToggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.nav')) setMenu(false);
});
window.matchMedia('(min-width: 850px)').addEventListener('change', () => setMenu(false));

let copyTimer;
copyButton.addEventListener('click', async () => {
  const email = document.querySelector('#email-address').textContent.trim();
  clearTimeout(copyTimer);
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(email);
    } else {
      const field = document.createElement('textarea');
      field.value = email;
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.append(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      copyButton.focus();
      if (!copied) throw new Error('Copy unavailable');
    }
    copyButton.querySelector('span').textContent = 'Copied!';
    copyButton.querySelector('use').setAttribute('href', '#check');
    copyStatus.textContent = 'Email copied to clipboard.';
  } catch (_) {
    copyStatus.textContent = 'Unable to copy automatically. Please select and copy the email address.';
  }
  copyTimer = setTimeout(() => {
    copyButton.querySelector('span').textContent = 'Copy Email';
    copyButton.querySelector('use').setAttribute('href', '#copy');
    copyStatus.textContent = '';
  }, 3000);
});

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('pending');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(element => {
    if (element.getBoundingClientRect().top > window.innerHeight) element.classList.add('pending');
    observer.observe(element);
  });
}

document.querySelector('#year').textContent = new Date().getFullYear();

