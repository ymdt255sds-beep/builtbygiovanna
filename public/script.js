// Contact form: the existing Web3Forms integration and email fallback.
const CONTACT_EMAIL = 'giovanna@builtbygiovanna.com';
const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');
const submitButton = document.querySelector('#contact-submit');
const accessKey = form.elements.namedItem('access_key');
const ready = () => Boolean(accessKey.value.trim());
const idleMessage = () => ready()
  ? 'Your inquiry will be sent through Web3Forms to Giovanna.'
  : 'This opens your email app with a prepared inquiry. Press Send there to contact Giovanna.';
submitButton.textContent = ready() ? 'Send My Project Inquiry' : 'Open email draft';
status.textContent = idleMessage();
let sending = false;
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending || !form.reportValidity()) return;
  const values = new FormData(form);
  if (values.get('botcheck')) return;
  const payload = {};
  for (const name of new Set(values.keys())) {
    const entries = values.getAll(name).map(String);
    payload[name] = entries.join('; ');
  }
  if (!ready()) {
    const subject = `Built by Giovanna inquiry: ${values.get('topic')}`;
    const body = Object.entries(payload).filter(([key]) => !['access_key', 'botcheck', 'subject', 'from_name'].includes(key)).map(([key, value]) => `${key}: ${value || 'Not specified'}`).join('\n\n');
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'Your email app should open with the message ready. Please press Send there.';
    return;
  }
  sending = true;
  submitButton.disabled = true;
  submitButton.textContent = 'Sending…';
  form.setAttribute('aria-busy', 'true');
  status.textContent = 'Sending your inquiry…';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const result = await response.json();
    if (!response.ok || result.success !== true) throw new Error('Submission not accepted');
    status.textContent = 'Thanks for sharing your idea! Your inquiry was submitted successfully. I’ll review the details and email you about the next step. Sending an inquiry does not reserve a project slot or commit you to a purchase.';
    form.reset();
  } catch (error) {
    status.textContent = error.name === 'AbortError'
      ? 'We couldn’t confirm whether your inquiry arrived. Your text is still here. Please email giovanna@builtbygiovanna.com if you need help.'
      : 'We couldn’t confirm your inquiry was sent. Your text is still here—try again or email giovanna@builtbygiovanna.com.';
  } finally {
    clearTimeout(timeout);
    sending = false;
    submitButton.disabled = false;
    submitButton.textContent = 'Send My Project Inquiry';
    form.removeAttribute('aria-busy');
  }
});

form.addEventListener('input', () => {
  if (!sending) status.textContent = idleMessage();
});

// Service links carry a public topic code into the separate inquiry page.
const requestedTopic = new URLSearchParams(window.location.search).get('topic');
const topics = {website: 'A new website', redesign: 'A redesign of my existing website', support: 'Updates or support'};
if (Object.hasOwn(topics, requestedTopic)) document.querySelector('#topic').value = topics[requestedTopic];
