// Read a cookie, or set it for a number of days. `false` deletes it.
export function cookie (name, value, days) {
  if (value === undefined) {
    const cookies = `; ${document.cookie}`.split(`; ${name}=`)
    return cookies.length === 2 ? cookies.pop().split(';').shift() : null
  }

  if (value === false) {
    days = -1
  }
  let expires = ''
  if (days) {
    const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
    expires = `; expires=${date.toUTCString()}`
  }
  // Same cookie as the old app, so users who already accepted are not asked again.
  // eslint-disable-next-line unicorn/no-document-cookie
  document.cookie = `${name}=${value}${expires}; path=/`
}
