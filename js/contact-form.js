(() => {
  // A link such as contact.html?package=flythrough fills in the first answers.
  const PACKAGES = {
    stills: '4K pictures of a venue',
    flythrough: 'Flythrough video',
    'bond-set': 'Bond or fundraising set',
    'walk-around': 'Walk-around app',
    game: 'Playable branded game',
    drawings: 'Concept drawing set',
    venue: 'Stadium or venue visualization',
  };
  const wanted = PACKAGES[new URLSearchParams(location.search).get('package')];

  document.querySelectorAll('form[data-contact-form]').forEach((form) => {
    const submit = form.querySelector('[type="submit"]');
    const status = form.querySelector('.form-status');

    if (wanted) {
      const type = form.elements.project_type;
      const made = form.elements.deliverables;
      if (type && !type.value) type.value = '3D environment or stadium';
      if (made && !made.value) made.value = wanted;
    }

    function show(message, isError = true) {
      status.textContent = message;
      status.classList.toggle('is-error', isError);
      status.classList.toggle('is-success', !isError);
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const values = new FormData(form);
      if (values.get('website')) return;

      const payload = {
        name: String(values.get('name') || '').trim(),
        email: String(values.get('email') || '').trim(),
        message: [String(values.get('message') || '').trim(), '', 'Project type: ' + String(values.get('project_type') || 'Not specified'), 'Stage: ' + String(values.get('project_stage') || 'Not specified'), 'Timeline: ' + String(values.get('timeline') || 'Not specified'), 'Budget: ' + String(values.get('budget') || 'Not specified'), 'Deliverables: ' + String(values.get('deliverables') || 'Not specified')].join('\n').slice(0, 5000),
        website: '',
        turnstileToken: String(values.get('cf-turnstile-response') || ''),
      };

      if (!payload.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) || payload.message.length < 5) {
        show('Please provide a valid name, email, and message.');
        return;
      }

      if (!payload.turnstileToken) {
        show('Please complete the quick verification check.');
        return;
      }

      submit.disabled = true;
      show('Sending…', false);
      try {
        const response = await fetch(window.ARPEGGIO_CONTACT.endpoint, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.ok !== true) {
          throw new Error(result.error || 'Unable to send your message. Please try again.');
        }
        form.reset();
        if (window.turnstile) window.turnstile.reset();
        show('Thanks — your message was sent.', false);
      } catch (error) {
        show(error.message || 'Unable to send your message. Please try again.');
        if (window.turnstile) window.turnstile.reset();
      } finally {
        submit.disabled = false;
      }
    });
  });
})();