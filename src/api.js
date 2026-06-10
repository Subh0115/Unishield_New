import axios from 'axios'

const client = axios.create({ baseURL: '/api', timeout: 120000 })

let onUnauthorized = null
export function setOnUnauthorized(fn) { onUnauthorized = fn }

// Attach JWT token automatically
client.interceptors.request.use(config => {
  const token = localStorage.getItem('dashboard_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally — auto-login (with guard to prevent infinite loop)
let authRetrying = false
client.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401 && onUnauthorized && !authRetrying) {
      authRetrying = true
      localStorage.removeItem('dashboard_token')
      onUnauthorized()
      setTimeout(() => { authRetrying = false }, 5000)
    }
    return Promise.reject(err)
  }
)

export async function api(endpoint, params, extra = {}) {
  const { data } = await client.get('/' + endpoint, { params, ...extra })
  if (data.error) throw new Error(typeof data.error === 'string' ? data.error : JSON.stringify(data.error))
  return data
}

export async function apiPost(endpoint, body) {
  const { data } = await client.post('/' + endpoint, body)
  if (data.error) throw new Error(typeof data.error === 'string' ? data.error : JSON.stringify(data.error))
  return data
}

export async function apiPut(endpoint, body) {
  const { data } = await client.put('/' + endpoint, body)
  if (data.error) throw new Error(typeof data.error === 'string' ? data.error : JSON.stringify(data.error))
  return data
}

export async function apiDelete(endpoint) {
  const { data } = await client.delete('/' + endpoint)
  if (data.error) throw new Error(typeof data.error === 'string' ? data.error : JSON.stringify(data.error))
  return data
}
