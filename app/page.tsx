'use client'

import { useState } from 'react'

export default function Home() {
  const [business, setBusiness] = useState('')
  const [plan, setPlan] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setPlan('')

    const res = await fetch('/api/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ business })
    })
    console.log(`API response status: ${JSON.stringify(res)}`)
    const data = await res.json()
    setPlan(data.plan || 'Error generating plan')
    setLoading(false)
  }

  return (
    <main className="container">
      <h1>Business Planner</h1>
      <form onSubmit={handleSubmit} className="form">
        <input
          placeholder="Enter the business you want to start (e.g., coffee shop)"
          value={business}
          onChange={(e) => setBusiness(e.target.value)}
          required
        />
        <button type="submit" disabled={loading || !business}>
          {loading ? 'Thinking...' : 'Generate Plan'}
        </button>
      </form>
      {plan && (
        <section className="plan">
          <h2>Plan</h2>
          <pre>{plan}</pre>
        </section>
      )}
    </main>
  )
}
