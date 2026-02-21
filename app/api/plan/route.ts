import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const GROQ_API_KEY = process.env.GROQ_API_KEY
const GROQ_MODEL = process.env.GROQ_MODEL

const client = new OpenAI({
  apiKey: GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
})

export async function GET() {
  console.log('GET /api/plan triggered')
  return NextResponse.json({ status: 'API route is working!' })
}

export async function POST(req: NextRequest) {
  console.log('POST /api/plan triggered')
  try {
    const { business } = await req.json()
    if (!business) return NextResponse.json({ error: 'Missing business' }, { status: 400 })

    const prompt = `You are a helpful AI business planner. Create a clear, step-by-step actionable plan to start a new business in India: ${business}. Tailor your advice for the Indian market, including cultural, economic, and regulatory context. Include market validation steps, minimal viable product, marketing channels (digital and local), 6-month milestones, basic cost estimates (in INR), and common risks with mitigations. Keep it concise but thorough.`
    console.log('Prompt:', prompt)

    const response = await client.chat.completions.create({
      model: GROQ_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 800
    })

    const plan = response.choices?.[0]?.message?.content || JSON.stringify(response)
    return NextResponse.json({ plan })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
