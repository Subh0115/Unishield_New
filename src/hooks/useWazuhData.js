import { useState, useEffect, useRef } from 'react'
import { api } from '../api'

export default function useWazuhData(queryConfig = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const queryKey = JSON.stringify(queryConfig)
  const counterRef = useRef(0)

  const fetchData = async () => {
    const gen = ++counterRef.current
    setLoading(true)
    setError(null)
    try {
      const { index, field, type, limit, startDate, endDate } = queryConfig
      let result
      if (type === 'aggregate' || field) {
        result = await api('aggregate', {
          index: index || 'unishield360-alerts-4.x-*',
          field: field || 'rule.level',
          type: type || 'terms',
          limit: limit || 10,
          start_date: startDate || 'now-24h',
          end_date: endDate || 'now'
        })
        setData(result.buckets || [])
      } else {
        result = await api('search', {
          index: index || 'unishield360-alerts-4.x-*',
          limit: limit || 50,
          start_date: startDate || 'now-24h',
          end_date: endDate || 'now',
          q: queryConfig.q || '*'
        })
        setData(result.results || [])
      }
    } catch (e) {
      if (gen === counterRef.current) setError(e.message)
    } finally {
      if (gen === counterRef.current) setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [queryKey])

  return { data, loading, error, refetch: fetchData }
}
