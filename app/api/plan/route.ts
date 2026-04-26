import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const GROQ_API_KEY = process.env.GROQ_API_KEY
const GROQ_MODEL = process.env.GROQ_MODEL

const client = new OpenAI({
  apiKey: GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
})

export async function GET() {
  return NextResponse.json({ status: 'API route is working!' })
}

export async function POST(req: NextRequest) {
  try {
    const { idea, industry, audience } = await req.json()
    if (!idea) return NextResponse.json({ error: 'Missing business idea' }, { status: 400 })

    const prompt = `You are a helpful AI business planner. Generate a JSON response for a business idea.

CRITICAL: Respond with ONLY valid JSON, starting with { and ending with }, no markdown, no extra text.

Business Details:
- Idea: ${idea}
- Industry: ${industry || 'Not specified'}
- Audience: ${audience || 'Not specified'}

Respond with this EXACT JSON structure:
{
  "title": "Business name or concept",
  "summary": "2-3 sentences about market fit",
  "marketFit": "92%",
  "strategy": [
    {"title": "Strategy 1", "content": "Strategy content 1"},
    {"title": "Strategy 2", "content": "Strategy content 2"},
    {"title": "Strategy 3", "content": "Strategy content 3"},
    {"title": "Strategy 4", "content": "Strategy content 4"}
  ],
  "financialOutlook": "Financial projection text"
}`

    const response = await client.chat.completions.create({
      model: GROQ_MODEL as string,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1000,
    })

    let content = response.choices?.[0]?.message?.content || '{}'
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) content = jsonMatch[0]

    let plan
    try {
      plan = JSON.parse(content)
    } catch (parseErr) {
      return NextResponse.json({
        error: `Failed to parse AI response: ${String(parseErr)}`,
        rawContent: content,
      }, { status: 500 })
    }

    return NextResponse.json({ plan })
  } catch (err) {
    console.error('API Error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}