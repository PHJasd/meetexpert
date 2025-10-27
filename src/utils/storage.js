export function getItem(key) {
  const data = window.localStorage.getItem(key);
  return JSON.parse(data);
}

export function setItem(key, data) {
  data = JSON.stringify(data);
  window.localStorage.setItem(key, data);
}

export function removeItem(key) {
  window.localStorage.removeItem(key);
}
