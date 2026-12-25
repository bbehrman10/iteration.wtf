/* Only compare the user-selected file locally. No upload or analytics. */
(() => {
  'use strict';
  const picker = document.getElementById('package-file');
  const button = document.getElementById('check-package');
  const status = document.getElementById('check-result');
  const expected = '4b4f6078f0e6847f55134170de7bb7be5742374c6b1dab7f6b1f55018482c80f';
  if (!picker || !window.crypto?.subtle || !window.Blob?.prototype.arrayBuffer) return;
  picker.closest('.file-check').hidden = false;
  button.onclick = () => picker.click();
  picker.onchange = async () => {
    const file = picker.files[0];
    if (!file) return;
    picker.value = '';
    button.disabled = true;
    status.dataset.status = 'checking';
    status.textContent = 'Comparing your download…';
    try {
      let same = false;
      if (file.size === 27875978) {
        const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
        same = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('') === expected;
      }
      status.dataset.status = same ? 'same' : 'different';
      status.textContent = same
        ? 'Matches the signed and notarized 1.2.1 release exactly.'
        : 'This file doesn’t match the signed 1.2.1 release. Don’t open it. Download a fresh copy from this page.';
    } catch {
      status.dataset.status = 'different';
      status.textContent = 'Couldn’t check this file. Try selecting the downloaded .pkg again.';
    } finally {
      button.disabled = false;
    }
  };
})();
