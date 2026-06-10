// Wazuh API client — proxy requests to the Wazuh manager

const axios = require('axios')

const API = process.env.UNISHIELD360_API_URL || 'http://192.168.1.77:9999'

const client = axios.create({ baseURL: API, timeout: 30000 })

client.interceptors.request.use(config => {
  const token = process.env.WAZUH_API_KEY || process.env.UNISHIELD360_API_KEY || ''
  if (token) config.headers.Authorization = 'Bearer ' + token
  return config
})

module.exports = {
  get: (path, params) => client.get(path, { params }),
  post: (path, data) => client.post(path, data),
  put: (path, data) => client.put(path, data),
  delete: (path) => client.delete(path),
  request: (method, path, data) => {
    switch (method.toUpperCase()) {
      case 'GET': return client.get(path)
      case 'POST': return client.post(path, data)
      case 'PUT': return client.put(path, data)
      case 'DELETE': return client.delete(path)
      default: return client.get(path)
    }
  }
}
