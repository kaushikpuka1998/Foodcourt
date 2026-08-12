export function money(value) {
  return `$${Number(value || 0).toFixed(2)}`;
}

export function shortOrderId(id = '') {
  return id.slice(-6).toUpperCase();
}

export function orderStatusLabel(status = '') {
  return status.replaceAll('_', ' ');
}
