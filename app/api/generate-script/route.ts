import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { topic, genre, format, vstyle, voice } = await req.json()

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    // Return demo script if no key
    return NextResponse.json({ script: getDemoScript(topic, genre) })
  }

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-opus-4-5',
        max_tokens: 1200,
        messages: [{
          role: 'user',
          content: `You are a viral social media scriptwriter. Write a compelling ${format} video script.

Topic: ${topic}
Genre: ${genre}
Visual Style: ${vstyle}
Narrator Voice: ${voice}

Format the script with:
- [HOOK] — first 3 seconds that grab attention
- [SCENE 1], [SCENE 2] etc — each with [VISUAL: description] and narration
- [CTA] — strong call to action at the end

Make it punchy, emotional, and viral. Keep narration natural for voiceover.`
        }]
      })
    })

    const data = await res.json()
    if (data.error) throw new Error(data.error.message)
    return NextResponse.json({ script: data.content[0].text })
  } catch (e: any) {
    return NextResponse.json({ script: getDemoScript(topic, genre), error: e.message }, { status: 200 })
  }
}

function getDemoScript(topic: string, genre: string) {
  return `[HOOK — 0:00–0:03]
[VISUAL: Dramatic close-up, slow zoom, cinematic lighting]
"What if everything you knew... was a lie?"

[SCENE 1 — Setup]
[VISUAL: Wide establishing shot, ${genre} atmosphere]
Our story begins where all great stories do — with a secret.
${topic}

[SCENE 2 — Rising Action]
[VISUAL: Fast cuts, tension building]
Every clue leads deeper. Every answer births three new questions.
The kind of mystery that keeps you awake at 3AM.

[SCENE 3 — Climax]
[VISUAL: Peak dramatic moment, music swells]
And then — in one single moment — everything changes.

[SCENE 4 — Resolution]
[VISUAL: Emotional close-up, soft lighting fades in]
Some stories stay with you forever. This is one of them.

[CTA — Final 3 seconds]
[VISUAL: Channel branding]
"Follow for Part 2 — dropping tomorrow. 👇 Comment your theory below."`
}
