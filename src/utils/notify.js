export function notify(type, message) {
  window.dispatchEvent(new CustomEvent('app:notify', { detail: { type, message } }));
}
