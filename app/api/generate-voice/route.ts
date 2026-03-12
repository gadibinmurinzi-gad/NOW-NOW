import { NextRequest, NextResponse } from 'next/server'

const VOICE_IDS: Record<string, string> = {
  'Male — Deep':      'TxGEqnHWrfWFTfGW9XjX',
  'Female — Warm':    'EXAVITQu4vr4xnSDxMaL',
  'Neutral — Clear':  'pNInz6obpgDQGcFmaJgB',
  'British — Formal': 'onwK4e9ZLuTAKqWW03F9',
}

export async function POST(req: NextRequest) {
  const { script, voice } = await req.json()

  const apiKey = process.env.ELEVENLABS_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'No ElevenLabs API key configured' }, { status: 400 })
  }

  // Strip scene directions, keep only narration
  const narration = script
    .replace(/\[.*?\]/g, '')
    .replace(/\n+/g, ' ')
    .trim()
    .slice(0, 800)

  const voiceId = VOICE_IDS[voice] || VOICE_IDS['Neutral — Clear']

  try {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
      },
      body: JSON.stringify({
        text: narration,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.4,
          use_speaker_boost: true,
        },
      }),
    })

    if (!res.ok) {
      const err = await res.text()
      throw new Error(`ElevenLabs error: ${err}`)
    }

    const audioBuffer = await res.arrayBuffer()
    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Disposition': 'inline; filename="voiceover.mp3"',
      },
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
