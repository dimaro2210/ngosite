export function openDonateModal(initiative = '') {
  window.dispatchEvent(new CustomEvent('open-donate-modal', { detail: { initiative } }));
}
