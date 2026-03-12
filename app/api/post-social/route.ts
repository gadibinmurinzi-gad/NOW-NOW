import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { title, hashtags, videoUrl, platforms } = await req.json()

  const apiKey = process.env.AYRSHARE_API_KEY
  if (!apiKey) {
    // Simulate posting if no key
    await new Promise(r => setTimeout(r, 1000))
    return NextResponse.json({
      success: true,
      demo: true,
      message: 'Demo mode — add AYRSHARE_API_KEY to post for real',
    })
  }

  const activePlatforms = []
  if (platforms.youtube)   activePlatforms.push('youtube')
  if (platforms.tiktok)    activePlatforms.push('tiktokv2')
  if (platforms.instagram) activePlatforms.push('instagram')

  if (!activePlatforms.length) {
    return NextResponse.json({ error: 'No platforms connected' }, { status: 400 })
  }

  try {
    const body: any = {
      post: `${title}\n\n${hashtags}`,
      platforms: activePlatforms,
    }
    if (videoUrl) body.mediaUrls = [videoUrl]

    const res = await fetch('https://app.ayrshare.com/api/post', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    })

    const data = await res.json()
    if (data.status === 'error') throw new Error(data.message)

    return NextResponse.json({ success: true, data, platforms: activePlatforms })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
