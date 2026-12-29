document.getElementById('year').textContent = new Date().getFullYear();

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// PopReport chart grows the first time it is seen
const chart = document.querySelector('.chart');
if (!calm) new IntersectionObserver(([e], o) => {
  if (e.isIntersecting) { chart.classList.add('grow'); o.disconnect(); }
}, { threshold: 0.3 }).observe(chart);

// Η φόρμα στέλνει το μήνυμα στο info@infinite-loop.gr μέσω της υπηρεσίας FormSubmit (χωρίς δικό μας server).
// Την πρώτη φορά η FormSubmit στέλνει email επιβεβαίωσης στο info@: πατάμε «Activate» μία φορά.
let texts = {
  success_message: 'Many thanks for contacting us! We will get back to you as soon as possible.',
  error_message: 'Failed to send message. Please try again or email us at info@infinite-loop.gr.'
};
fetch('locales/en.json').then(r => r.json()).then(t => { texts = t; }).catch(() => {});

const form = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');
form.addEventListener('submit', async function (event) {
  event.preventDefault();
  const btn = document.getElementById('submit-btn');
  btn.disabled = true;
  btn.textContent = 'Sending…';
  statusEl.textContent = '';
  try {
    const res = await fetch('https://formsubmit.co/ajax/info@infinite-loop.gr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        message: document.getElementById('question').value,
        _subject: 'New message from infinite-loop.gr',
        _template: 'table',
        _honey: document.getElementById('honey').value
      })
    });
    const data = await res.json().catch(() => ({}));
    const msg = String(data.message || '');
    // Πριν την πρώτη ενεργοποίηση η FormSubmit απαντά «needs Activation» και στέλνει email στο info@: δεν είναι σφάλμα του επισκέπτη
    const needsActivation = /activat/i.test(msg);
    if (!needsActivation && (!res.ok || data.success === 'false' || data.success === false)) throw new Error(msg || res.status);
    statusEl.className = 'wide ok';
    statusEl.textContent = texts.success_message;
    form.reset();
  } catch (e) {
    console.error('Contact form error:', e);
    statusEl.className = 'wide bad';
    statusEl.textContent = texts.error_message;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Send message';
  }
});
