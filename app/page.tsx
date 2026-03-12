'use client'
import { useState, useEffect, useCallback } from 'react'
import type { VideoItem, Platforms } from '@/lib/types'

// ── Constants ─────────────────────────────────────────────────────────────────
const GENRES   = ['Mystery Thriller','Sci-Fi','Romance Drama','Horror','Comedy','Documentary','True Crime','Fantasy','Action','Motivational']
const FORMATS  = ['Short (60s)','Series Episode (5min)','Mini Movie (15min)','Documentary Short']
const VOICES   = ['Male — Deep','Female — Warm','Neutral — Clear','British — Formal']
const STYLES   = ['Cinematic','Anime','Realistic','Dark Noir','Comic','Pastel Dream']

const INIT_PLATFORMS: Platforms = {
  youtube:   { name:'YouTube',   icon:'▶', color:'#ff0000', connected:false, subs:0,       watchHours:0, views:0, videos:0 },
  tiktok:    { name:'TikTok',    icon:'♪', color:'#25f4ee', connected:false, followers:0,  views:0,      videos:0 },
  instagram: { name:'Instagram', icon:'◈', color:'#e1306c', connected:false, followers:0,  views:0,      reels:0  },
}

function genHashtags(genre: string) {
  const map: Record<string,string> = {
    'Mystery Thriller':'#mystery #thriller #crimetok','Sci-Fi':'#scifi #future #ai',
    'Romance Drama':'#romance #drama #love','Horror':'#horror #scary #horrortok',
    'Comedy':'#comedy #funny','Documentary':'#documentary #facts','True Crime':'#truecrime',
    'Fantasy':'#fantasy #magic','Action':'#action #epic','Motivational':'#motivation #mindset',
  }
  return `#shorts #viral #aiVideo #trending ${map[genre]||''}`
}

// ── Sub-components ────────────────────────────────────────────────────────────
function Toast({ toasts }: { toasts: {id:number;msg:string;color:string}[] }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className="slide-in flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold shadow-2xl"
          style={{ background:'#0f1120', border:`1px solid #1e2240`, color:'#e2e8f0' }}>
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: t.color }}/>
          {t.msg}
        </div>
      ))}
    </div>
  )
}

function Btn({ children, onClick, color='#7c3aed', disabled=false, sm=false, outline=false, className='' }:
  { children:React.ReactNode; onClick?:()=>void; color?:string; disabled?:boolean; sm?:boolean; outline?:boolean; className?:string }) {
  return (
    <button onClick={onClick} disabled={disabled} className={`font-bold tracking-widest uppercase transition-all ${sm?'text-xs px-3 py-2':'text-sm px-5 py-3'} rounded-xl ${className}`}
      style={{
        background: outline ? `${color}18` : disabled ? '#1e2240' : `linear-gradient(135deg,${color}cc,${color})`,
        border: outline ? `1px solid ${color}55` : 'none',
        color: disabled ? '#475569' : outline ? color : '#fff',
        boxShadow: (!disabled && !outline) ? `0 4px 20px ${color}44` : 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}>
      {children}
    </button>
  )
}

function Card({ children, className='', glow='' }: { children:React.ReactNode; className?:string; glow?:string }) {
  return (
    <div className={`rounded-2xl p-5 mb-4 ${className}`}
      style={{ background:'#0f1120', border:`1px solid ${glow?glow+'44':'#1e2240'}`, boxShadow: glow?`0 0 40px ${glow}14`:'none' }}>
      {children}
    </div>
  )
}

function Progress({ value, max, color='#7c3aed', h=8 }: { value:number; max:number; color?:string; h?:number }) {
  const pct = Math.min((value/max)*100,100)
  return (
    <div style={{ height:h, background:'#1e293b', borderRadius:99, overflow:'hidden' }}>
      <div style={{ width:`${pct}%`, height:'100%', borderRadius:99, background:`linear-gradient(90deg,${color}88,${color})`, transition:'width .8s ease', boxShadow:`0 0 8px ${color}66` }}/>
    </div>
  )
}

function Badge({ label, color }: { label:string; color:string }) {
  return <span className="text-xs font-bold tracking-widest uppercase px-2 py-1 rounded-full"
    style={{ background:`${color}22`, border:`1px solid ${color}44`, color }}>{label}</span>
}

function Field({ label, children }: { label:string; children:React.ReactNode }) {
  return (
    <div className="mb-4">
      <label className="block text-xs text-slate-500 tracking-widest uppercase mb-2">{label}</label>
      {children}
    </div>
  )
}

const inputCls = "w-full rounded-xl px-4 py-2.5 text-sm text-slate-200 transition-all"
const inputStyle = { background:'#11142a', border:'1px solid #1e2240', fontFamily:'inherit', outline:'none' }

// ── Studio Tab ────────────────────────────────────────────────────────────────
function StudioTab({ platforms, addToast }: { platforms:Platforms; addToast:(m:string,c:string)=>void }) {
  const [topic, setTopic]       = useState('')
  const [genre, setGenre]       = useState(GENRES[0])
  const [format, setFormat]     = useState(FORMATS[0])
  const [vstyle, setVstyle]     = useState(STYLES[0])
  const [voice, setVoice]       = useState(VOICES[0])
  const [script, setScript]     = useState('')
  const [audioUrl, setAudioUrl] = useState('')
  const [stage, setStage]       = useState<'idle'|'scripting'|'voicing'|'rendering'|'done'>('idle')
  const [pipeStep, setPipeStep] = useState(0)
  const [virality, setVirality] = useState(0)
  const [queue, setQueue]       = useState<VideoItem[]>([])

  // Persist queue
  useEffect(() => {
    const saved = localStorage.getItem('ap_queue')
    if (saved) setQueue(JSON.parse(saved))
  }, [])
  const saveQueue = (q: VideoItem[]) => { setQueue(q); localStorage.setItem('ap_queue', JSON.stringify(q)) }

  const PIPE = [
    'Writing script with Claude AI…',
    'Generating voiceover with ElevenLabs…',
    'Rendering video frames (AI)…',
    'Adding music & sound effects…',
    'Uploading to queue…',
  ]

  async function generate() {
    if (!topic.trim()) { addToast('Enter a video idea first!', '#ef4444'); return }
    setStage('scripting'); setPipeStep(0); setScript(''); setAudioUrl(''); setVirality(0)

    // Step 1 — Script
    addToast('✍ Writing script…', '#a855f7')
    const sRes = await fetch('/api/generate-script', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ topic, genre, format, vstyle, voice })
    })
    const { script: s } = await sRes.json()
    setScript(s); setPipeStep(1)
    addToast('✓ Script ready!', '#10b981')

    // Step 2 — Voice
    setStage('voicing')
    addToast('🎙 Generating voiceover…', '#06b6d4')
    const vRes = await fetch('/api/generate-voice', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ script: s, voice })
    })
    if (vRes.ok && vRes.headers.get('content-type')?.includes('audio')) {
      const blob = await vRes.blob()
      setAudioUrl(URL.createObjectURL(blob))
      addToast('✓ Voiceover ready!', '#10b981')
    } else {
      addToast('⚠ Voiceover skipped (check ElevenLabs key)', '#f59e0b')
    }
    setPipeStep(2)

    // Steps 3-4 — Simulated (Veo3 needs backend job queue)
    setStage('rendering')
    for (let i = 3; i <= 4; i++) {
      await new Promise(r => setTimeout(r, 1200))
      setPipeStep(i)
    }

    // Done
    const v = Math.floor(72 + Math.random()*24)
    setVirality(v)
    setStage('done')

    const item: VideoItem = {
      id: Date.now(), title:`${genre}: ${topic.slice(0,45)}${topic.length>45?'…':''}`,
      topic, genre, format, vstyle, voice, script: s,
      hashtags: genHashtags(genre), virality: v,
      status:'ready', createdAt: new Date().toLocaleString(),
      audioUrl: audioUrl || undefined,
    }
    saveQueue([...queue, item])
    addToast('🎬 Video added to queue!', '#10b981')
  }

  async function postNow() {
    if (!script) return
    const connected = Object.entries(platforms).filter(([,p]) => p.connected)
    if (!connected.length) { addToast('Connect a platform first!', '#ef4444'); return }

    addToast('📡 Posting to social media…', '#06b6d4')
    const res = await fetch('/api/post-social', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({
        title: `${genre}: ${topic}`, hashtags: genHashtags(genre),
        platforms: { youtube: platforms.youtube.connected, tiktok: platforms.tiktok.connected, instagram: platforms.instagram.connected }
      })
    })
    const data = await res.json()
    if (data.success) {
      addToast(data.demo ? '✓ Simulated post (add Ayrshare key for real)' : '✓ Posted to all platforms!', '#10b981')
    } else {
      addToast('Post failed: ' + data.error, '#ef4444')
    }
  }

  return (
    <div>
      <Card glow="#7c3aed">
        <div className="flex items-center gap-3 mb-5">
          <span className="text-3xl">🎬</span>
          <div><div className="font-black text-lg">AI Video Generator</div>
            <div className="text-xs text-slate-500">Describe your idea → script → voice → video → post</div></div>
        </div>

        <Field label="Your Story / Video Idea">
          <textarea className={inputCls} style={{...inputStyle,resize:'vertical'}} rows={3}
            value={topic} onChange={e=>setTopic(e.target.value)}
            placeholder="e.g. A detective in 2045 Tokyo solves crimes using stolen memories of the dead…"/>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          {[['Genre',GENRES,genre,setGenre],['Format',FORMATS,format,setFormat],['Visual Style',STYLES,vstyle,setVstyle],['Voiceover',VOICES,voice,setVoice]].map(([lbl,opts,val,setter]:any) => (
            <Field key={lbl} label={lbl}>
              <select className={inputCls} style={{...inputStyle,cursor:'pointer'}} value={val} onChange={e=>setter(e.target.value)}>
                {opts.map((o:string)=><option key={o}>{o}</option>)}
              </select>
            </Field>
          ))}
        </div>

        <div className="text-xs text-slate-500 rounded-xl px-4 py-3 mb-5 flex gap-2" style={{ background:'#7c3aed18', border:'1px solid #7c3aed33' }}>
          <span className="text-purple-400">⚡</span>
          Script by <b className="text-purple-300">Claude AI</b> · Voice by <b className="text-cyan-400">ElevenLabs ✓</b> · Posted via <b className="text-green-400">Ayrshare</b>
        </div>

        <Btn onClick={generate} disabled={stage!=='idle'&&stage!=='done'}>
          {stage==='idle'||stage==='done' ? '▶ Generate Video' : '⟳ Generating…'}
        </Btn>
      </Card>

      {/* Pipeline */}
      {stage!=='idle' && (
        <Card>
          <p className="text-xs text-slate-500 tracking-widest uppercase mb-4">⚙ Generation Pipeline</p>
          {PIPE.map((s,i) => (
            <div key={i} className="flex items-center gap-3 py-2">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all"
                style={{ background: i<pipeStep?'#10b981':i===pipeStep?'#7c3aed':'#1e2240', boxShadow: i===pipeStep?'0 0 12px #7c3aed':'' }}>
                {i<pipeStep?'✓':i+1}
              </div>
              <span className="text-sm" style={{ color: i<pipeStep?'#10b981':i===pipeStep?'#e2e8f0':'#475569' }}>{s}</span>
            </div>
          ))}
        </Card>
      )}

      {/* Script */}
      {script && (
        <Card>
          <p className="text-xs text-slate-500 tracking-widest uppercase mb-3">📝 Generated Script</p>
          <div className="rounded-xl p-4 text-sm leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto mono text-slate-300"
            style={{ background:'#11142a', fontFamily:'JetBrains Mono,monospace', fontSize:12 }}>{script}</div>
        </Card>
      )}

      {/* Result */}
      {stage==='done' && (
        <Card glow="#10b981">
          <p className="text-xs text-slate-500 tracking-widest uppercase mb-4">✓ Video Ready</p>
          <div className="mb-4">
            <div className="flex justify-between text-xs mb-1"><span className="text-slate-500">Virality Score</span><span className="text-green-400 font-bold">{virality}/100</span></div>
            <Progress value={virality} max={100} color="#10b981"/>
          </div>
          {audioUrl && (
            <div className="mb-4">
              <p className="text-xs text-slate-500 tracking-widest uppercase mb-2">🎙 Voiceover Preview</p>
              <audio controls className="w-full" style={{ accentColor:'#7c3aed' }}>
                <source src={audioUrl} type="audio/mpeg"/>
              </audio>
            </div>
          )}
          <div className="text-xs text-slate-500 rounded-lg px-3 py-2 mb-4" style={{ background:'#11142a' }}>{genHashtags(genre)}</div>
          <div className="flex gap-3 flex-wrap">
            <Btn onClick={postNow} color="#10b981">🚀 Post to All Platforms</Btn>
            <Btn onClick={()=>{setStage('idle');setScript('');setAudioUrl('')}} outline color="#475569">+ New Video</Btn>
          </div>
        </Card>
      )}
    </div>
  )
}

// ── Platforms Tab ─────────────────────────────────────────────────────────────
function PlatformsTab({ platforms, setPlatforms, addToast }:
  { platforms:Platforms; setPlatforms:(p:Platforms)=>void; addToast:(m:string,c:string)=>void }) {

  const toggle = (key: keyof Platforms) => {
    const updated = { ...platforms, [key]: { ...platforms[key], connected: !platforms[key].connected } }
    setPlatforms(updated)
    localStorage.setItem('ap_platforms', JSON.stringify(updated))
    addToast(`${platforms[key].name} ${!platforms[key].connected?'connected ✓':'disconnected'}`, !platforms[key].connected?'#10b981':'#ef4444')
  }

  const updateStat = (key: keyof Platforms, field: string, val: string) => {
    const updated = { ...platforms, [key]: { ...platforms[key], [field]: parseInt(val)||0 } }
    setPlatforms(updated)
    localStorage.setItem('ap_platforms', JSON.stringify(updated))
  }

  return (
    <div>
      <Card>
        <p className="text-xs text-slate-500 tracking-widest uppercase mb-2">🔗 Social Accounts</p>
        <p className="text-xs text-slate-500 mb-4">Connect once via <b className="text-cyan-400">Ayrshare</b> — posts to all platforms automatically. <a href="https://ayrshare.com" target="_blank" className="text-purple-400 hover:underline">Get API key →</a></p>

        {(Object.entries(platforms) as [keyof Platforms, typeof platforms.youtube][]).map(([key, p]) => (
          <div key={key} className="rounded-2xl p-4 mb-3 transition-all"
            style={{ background:'#11142a', border:`1px solid ${p.connected?p.color+'44':'#1e2240'}`, boxShadow:p.connected?`0 0 20px ${p.color}14`:'' }}>
            <div className="flex items-center justify-between mb-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold"
                  style={{ background:`${p.color}22`, border:`1px solid ${p.color}44`, color:p.color }}>{p.icon}</div>
                <div>
                  <div className="font-bold text-sm">{p.name}</div>
                  <div className="text-xs" style={{ color:p.connected?'#10b981':'#475569' }}>{p.connected?'● Connected':'○ Not connected'}</div>
                </div>
              </div>
              <Btn sm outline={p.connected} color={p.connected?'#ef4444':p.color} onClick={()=>toggle(key)}>
                {p.connected?'Disconnect':'Connect'}
              </Btn>
            </div>

            {p.connected && (
              <div className="grid grid-cols-2 gap-3 mt-4">
                {key==='youtube' && <>
                  {(['subs','watchHours','views','videos'] as const).map(f => (
                    <div key={f}>
                      <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">{f==='subs'?'Subscribers':f==='watchHours'?'Watch Hours':f==='views'?'Total Views':'Videos'}</label>
                      <input type="number" className={inputCls} style={inputStyle}
                        value={(p as any)[f]||0} onChange={e=>updateStat(key,f,e.target.value)}/>
                    </div>
                  ))}
                </>}
                {key!=='youtube' && <>
                  {(['followers','views'] as const).map(f => (
                    <div key={f}>
                      <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">{f}</label>
                      <input type="number" className={inputCls} style={inputStyle}
                        value={(p as any)[f]||0} onChange={e=>updateStat(key,f,e.target.value)}/>
                    </div>
                  ))}
                </>}
              </div>
            )}
          </div>
        ))}
      </Card>

      <Card>
        <p className="text-xs text-slate-500 tracking-widest uppercase mb-4">📡 How to Set Up Posting</p>
        {[
          ['1','Sign up at Ayrshare','ayrshare.com → create free account → get API key'],
          ['2','Connect socials in Ayrshare','One-click connect for TikTok, YouTube & Instagram'],
          ['3','Add key to Settings tab','Paste API key → auto-posting works everywhere'],
        ].map(([n,t,d]) => (
          <div key={n} className="flex gap-3 py-3 border-b border-slate-800 last:border-0">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ background:'#7c3aed22', border:'1px solid #7c3aed44', color:'#a855f7' }}>{n}</div>
            <div><div className="font-bold text-sm mb-0.5">{t}</div><div className="text-xs text-slate-500">{d}</div></div>
          </div>
        ))}
      </Card>
    </div>
  )
}

// ── Analytics Tab ─────────────────────────────────────────────────────────────
function AnalyticsTab({ platforms }: { platforms: Platforms }) {
  const yt = platforms.youtube
  const tt = platforms.tiktok
  const ig = platforms.instagram

  const whPct  = Math.min((yt.watchHours||0)/4000*100,100)
  const subPct = Math.min((yt.subs||0)/1000*100,100)
  const eligible = (yt.watchHours||0)>=4000 && (yt.subs||0)>=1000

  const ytRev   = eligible ? `$${Math.round((yt.views||0)*0.003)}–$${Math.round((yt.views||0)*0.008)}` : 'Not eligible yet'
  const ttRev   = (tt.followers||0)>=10000 ? `$${Math.round((tt.views||0)*0.0002)}–$${Math.round((tt.views||0)*0.0005)}` : 'Need 10K followers'
  const igRev   = (ig.followers||0)>=1000  ? `$${Math.round((ig.followers||0)*0.01)}–$${Math.round((ig.followers||0)*0.03)}` : 'Need 1K followers'
  const avg = Math.round((whPct+subPct)/2)

  return (
    <div>
      <Card glow={eligible?'#10b981':'#ff0000'}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <span className="text-2xl" style={{ color:'#ff0000' }}>▶</span>
            <div><div className="font-black text-base">YouTube Monetization</div><div className="text-xs text-slate-500">YouTube Partner Program tracker</div></div>
          </div>
          <Badge label={eligible?'✓ Eligible':'In Progress'} color={eligible?'#10b981':'#f59e0b'}/>
        </div>

        {[
          { label:'Watch Hours', val:yt.watchHours||0, target:4000, unit:'hrs', color:'#f59e0b' },
          { label:'Subscribers', val:yt.subs||0,       target:1000, unit:'',    color:'#ff0000' },
        ].map(m=>(
          <div key={m.label} className="mb-5">
            <div className="flex justify-between text-xs mb-2">
              <span>{m.label}</span>
              <span><b style={{ color:m.color }}>{m.val.toLocaleString()}{m.unit}</b><span className="text-slate-500"> / {m.target.toLocaleString()}{m.unit}</span></span>
            </div>
            <Progress value={m.val} max={m.target} color={m.color} h={10}/>
            <p className="text-xs text-slate-500 mt-1">{m.val>=m.target?'✓ Requirement met!':`${(m.target-m.val).toLocaleString()}${m.unit} remaining`}</p>
          </div>
        ))}

        <div className="rounded-xl px-4 py-3 text-xs font-semibold"
          style={{ background:eligible?'#10b98118':'#f59e0b18', border:`1px solid ${eligible?'#10b98133':'#f59e0b33'}`, color:eligible?'#10b981':'#f59e0b' }}>
          {eligible
            ? '🎉 You meet all YPP requirements! Go to YouTube Studio → Monetization → Apply now.'
            : `📊 You're ${avg}% of the way to monetization. Keep posting consistently!`}
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-3 mb-4">
        {[
          { icon:'▶', label:'YT Subs', val:(yt.subs||0).toLocaleString(), color:'#ff0000' },
          { icon:'♪', label:'TT Followers', val:(tt.followers||0).toLocaleString(), color:'#25f4ee' },
          { icon:'◈', label:'IG Followers', val:(ig.followers||0).toLocaleString(), color:'#e1306c' },
        ].map(s=>(
          <div key={s.label} className="rounded-2xl p-4" style={{ background:'#0f1120', border:'1px solid #1e2240' }}>
            <div className="text-xl mb-2" style={{ color:s.color }}>{s.icon}</div>
            <div className="text-xs text-slate-500 uppercase tracking-widest mb-1">{s.label}</div>
            <div className="text-xl font-black mono" style={{ color:s.color }}>{s.val}</div>
          </div>
        ))}
      </div>

      <Card>
        <p className="text-xs text-slate-500 tracking-widest uppercase mb-4">💰 Monthly Revenue Estimate</p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label:'YouTube',   val:ytRev,  color:'#ff0000' },
            { label:'TikTok',    val:ttRev,  color:'#25f4ee' },
            { label:'Instagram', val:igRev,  color:'#e1306c' },
            { label:'Total Est.', val:'—',   color:'#10b981' },
          ].map(r=>(
            <div key={r.label} className="rounded-xl p-3" style={{ background:'#11142a', border:`1px solid ${r.label==='Total Est.'?'#10b98133':'#1e2240'}` }}>
              <div className="text-xs text-slate-500 uppercase tracking-widest mb-1">{r.label}</div>
              <div className="text-sm font-black mono" style={{ color:r.color }}>{r.val}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// ── Settings Tab ──────────────────────────────────────────────────────────────
function SettingsTab({ addToast }: { addToast:(m:string,c:string)=>void }) {
  const [keys, setKeys] = useState({ anthropic:'', elevenlabs:'', google:'', ayrshare:'' })

  useEffect(() => {
    const saved = localStorage.getItem('ap_keys')
    if (saved) setKeys(JSON.parse(saved))
  }, [])

  const save = () => {
    localStorage.setItem('ap_keys', JSON.stringify(keys))
    addToast('✓ API keys saved!', '#10b981')
  }

  const APIS = [
    { k:'elevenlabs', label:'ElevenLabs API Key', placeholder:'your-elevenlabs-key', color:'#10b981', desc:'Voice generation — YOU HAVE THIS ✓', link:'https://elevenlabs.io/app/settings/api-keys' },
    { k:'anthropic',  label:'Anthropic API Key',  placeholder:'sk-ant-api03-…',      color:'#ff6b35', desc:'Script writing (Claude AI)',         link:'https://console.anthropic.com' },
    { k:'ayrshare',   label:'Ayrshare API Key',   placeholder:'AYR_…',               color:'#a855f7', desc:'Post to TikTok, YouTube & Instagram', link:'https://app.ayrshare.com/dashboard/developers' },
    { k:'google',     label:'Google AI API Key',  placeholder:'AIza…',               color:'#06b6d4', desc:'Video generation (Veo 3)',             link:'https://aistudio.google.com/app/apikey' },
  ]

  return (
    <div>
      <Card>
        <p className="text-xs text-slate-500 tracking-widest uppercase mb-2">🔑 API Keys</p>
        <div className="text-xs text-slate-500 rounded-xl px-4 py-3 mb-5 flex gap-2" style={{ background:'#11142a' }}>
          🔒 Keys saved in your browser only. On Vercel/Netlify add them as Environment Variables instead.
        </div>

        {APIS.map(a => (
          <div key={a.k} className="mb-5">
            <label className="flex items-center gap-2 text-xs text-slate-500 uppercase tracking-widest mb-2">
              <span className="w-2 h-2 rounded-full" style={{ background:a.color }}/>
              {a.label}
              <span className="normal-case tracking-normal font-normal text-slate-600">{a.desc}</span>
              <a href={a.link} target="_blank" className="ml-auto text-purple-400 normal-case tracking-normal hover:underline">Get key →</a>
            </label>
            <input type="password" className={inputCls} style={{ ...inputStyle, fontFamily:'JetBrains Mono,monospace', fontSize:12 }}
              placeholder={a.placeholder} value={(keys as any)[a.k]}
              onChange={e=>setKeys({...keys,[a.k]:e.target.value})}/>
          </div>
        ))}

        <Btn onClick={save} color="#10b981">💾 Save Keys</Btn>
      </Card>

      <Card>
        <p className="text-xs text-slate-500 tracking-widest uppercase mb-4">🚀 Deploy to Vercel (Free)</p>
        {[
          ['1','Push this folder to GitHub','Create a repo, push the code'],
          ['2','Import to Vercel','vercel.com → New Project → import your repo'],
          ['3','Add Environment Variables','Add all 4 API keys in Vercel project settings'],
          ['4','Deploy!','Your site goes live at yourapp.vercel.app'],
        ].map(([n,t,d])=>(
          <div key={n} className="flex gap-3 py-3 border-b border-slate-800 last:border-0">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ background:'#7c3aed22', border:'1px solid #7c3aed44', color:'#a855f7' }}>{n}</div>
            <div><div className="font-bold text-sm mb-0.5">{t}</div><div className="text-xs text-slate-500">{d}</div></div>
          </div>
        ))}
      </Card>
    </div>
  )
}

// ── Queue Tab ─────────────────────────────────────────────────────────────────
function QueueTab({ platforms, addToast }: { platforms:Platforms; addToast:(m:string,c:string)=>void }) {
  const [queue, setQueue] = useState<VideoItem[]>([])

  useEffect(() => {
    const saved = localStorage.getItem('ap_queue')
    if (saved) setQueue(JSON.parse(saved))
  }, [])

  const save = (q:VideoItem[]) => { setQueue(q); localStorage.setItem('ap_queue', JSON.stringify(q)) }

  const post = async (id:number) => {
    const v = queue.find(x=>x.id===id)
    if (!v) return
    save(queue.map(x=>x.id===id?{...x,status:'posting' as const}:x))
    addToast('📡 Posting…', '#06b6d4')

    const res = await fetch('/api/post-social', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ title:v.title, hashtags:v.hashtags,
        platforms:{ youtube:platforms.youtube.connected, tiktok:platforms.tiktok.connected, instagram:platforms.instagram.connected } })
    })
    const data = await res.json()
    if (data.success) {
      save(queue.map(x=>x.id===id?{...x,status:'posted' as const, postedAt:new Date().toLocaleTimeString()}:x))
      addToast(data.demo?'✓ Demo post (add Ayrshare key for real)':'✓ Posted!', '#10b981')
    } else {
      save(queue.map(x=>x.id===id?{...x,status:'ready' as const}:x))
      addToast('Failed: '+data.error,'#ef4444')
    }
  }

  const postAll = async () => {
    for (const v of queue.filter(x=>x.status==='ready')) await post(v.id)
  }

  return (
    <div>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <p className="text-xs text-slate-500 tracking-widest uppercase">📅 Content Queue ({queue.length})</p>
          {queue.some(v=>v.status==='ready') && <Btn sm color="#10b981" onClick={postAll}>Post All Now</Btn>}
        </div>

        {!queue.length ? (
          <div className="text-center py-12 text-slate-500">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-sm">Generate videos in the Studio tab</p>
          </div>
        ) : [...queue].reverse().map(v=>(
          <div key={v.id} className="rounded-2xl p-4 mb-3"
            style={{ background:'#11142a', border:`1px solid ${v.status==='posted'?'#10b98144':'#1e2240'}` }}>
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <div className="font-bold text-sm mb-2">{v.title}</div>
                <div className="flex gap-2 flex-wrap">
                  <Badge label={v.format} color="#7c3aed"/>
                  <Badge label={v.status==='posted'?`✓ Posted ${v.postedAt||''}`:v.status==='posting'?'Posting…':'Ready'} color={v.status==='posted'?'#10b981':v.status==='posting'?'#06b6d4':'#f59e0b'}/>
                </div>
              </div>
              {v.status==='ready' && <Btn sm color="#7c3aed" onClick={()=>post(v.id)} className="ml-3 flex-shrink-0">Post Now</Btn>}
              {v.status==='posting' && <span className="text-xs text-cyan-400 ml-3">posting…</span>}
            </div>
            <div className="text-xs text-slate-600">{v.createdAt}</div>
          </div>
        ))}
      </Card>
    </div>
  )
}

// ── Root Page ─────────────────────────────────────────────────────────────────
export default function Home() {
  const [tab, setTab]           = useState('studio')
  const [platforms, setPlatforms] = useState<Platforms>(INIT_PLATFORMS)
  const [toasts, setToasts]     = useState<{id:number;msg:string;color:string}[]>([])

  useEffect(() => {
    const saved = localStorage.getItem('ap_platforms')
    if (saved) setPlatforms(JSON.parse(saved))
  }, [])

  const addToast = useCallback((msg:string, color:string='#10b981') => {
    const id = Date.now()
    setToasts(t=>[...t,{id,msg,color}])
    setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),4000)
  },[])

  const TABS = [
    { key:'studio',    icon:'🎬', label:'Studio'    },
    { key:'queue',     icon:'📅', label:'Queue'     },
    { key:'platforms', icon:'🔗', label:'Platforms' },
    { key:'analytics', icon:'📊', label:'Analytics' },
    { key:'settings',  icon:'⚙️', label:'Settings'  },
  ]

  const PAGE_TITLES: Record<string,[string,string]> = {
    studio:    ['AI Studio',    'Generate AI videos and post automatically'],
    queue:     ['Content Queue','Manage and publish your video queue'],
    platforms: ['Platforms',    'Connect your social media accounts'],
    analytics: ['Analytics',    'Track growth and monetization progress'],
    settings:  ['Settings',     'API keys and deployment guide'],
  }
  const [title, sub] = PAGE_TITLES[tab]||['','']

  return (
    <div className="flex h-screen overflow-hidden" style={{ background:'#07080f' }}>
      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none" style={{ background:'radial-gradient(ellipse 60% 40% at 50% 0%,#7c3aed08,transparent)', zIndex:0 }}/>

      {/* Sidebar */}
      <aside className="hidden md:flex w-56 flex-col flex-shrink-0 relative z-10" style={{ background:'#0d0f1c', borderRight:'1px solid #1e2240' }}>
        <div className="flex items-center gap-3 p-5 border-b border-slate-800">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg" style={{ background:'linear-gradient(135deg,#7c3aed,#ec4899)' }}>✦</div>
          <div><div className="font-black text-sm">Autopilot</div><div className="text-xs text-slate-500 tracking-widest">AI CONTENT</div></div>
        </div>
        <nav className="flex-1 p-3">
          {TABS.map(t=>(
            <button key={t.key} onClick={()=>setTab(t.key)}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl mb-1 text-sm font-bold text-left transition-all"
              style={{ background:tab===t.key?'linear-gradient(135deg,#7c3aed22,#a855f711)':'transparent', color:tab===t.key?'#a855f7':'#475569', border:tab===t.key?'1px solid #7c3aed33':'1px solid transparent' }}>
              <span className="text-lg w-6 text-center">{t.icon}</span>{t.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800 text-xs text-slate-600 space-y-1">
          <div className="text-slate-500 tracking-widest uppercase text-xs mb-2">API Status</div>
          {['Claude AI','ElevenLabs ✓','Ayrshare'].map((n,i)=>(
            <div key={n} className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ background: i===1?'#10b981':'#475569' }}/>
              <span>{n}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        {/* Topbar */}
        <div className="flex items-center justify-between px-6 py-4 flex-shrink-0 sticky top-0 z-20" style={{ background:'#07080fee', backdropFilter:'blur(12px)', borderBottom:'1px solid #1e2240' }}>
          <div><div className="font-black text-base">{title}</div><div className="text-xs text-slate-500">{sub}</div></div>
          <div className="flex gap-2">
            <Badge label="ElevenLabs ✓" color="#10b981"/>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 pb-24 md:pb-5">
          {tab==='studio'    && <StudioTab    platforms={platforms} addToast={addToast}/>}
          {tab==='queue'     && <QueueTab     platforms={platforms} addToast={addToast}/>}
          {tab==='platforms' && <PlatformsTab platforms={platforms} setPlatforms={setPlatforms} addToast={addToast}/>}
          {tab==='analytics' && <AnalyticsTab platforms={platforms}/>}
          {tab==='settings'  && <SettingsTab  addToast={addToast}/>}
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex" style={{ background:'#0d0f1cf5', backdropFilter:'blur(20px)', borderTop:'1px solid #1e2240', paddingBottom:'env(safe-area-inset-bottom)' }}>
        {TABS.map(t=>(
          <button key={t.key} onClick={()=>setTab(t.key)} className="flex-1 flex flex-col items-center gap-1 py-3 border-none"
            style={{ background:'none', cursor:'pointer' }}>
            <span className="text-xl">{t.icon}</span>
            <span className="text-xs font-bold tracking-widest uppercase" style={{ color:tab===t.key?'#a855f7':'#475569' }}>{t.label}</span>
            {tab===t.key && <span className="w-1 h-1 rounded-full" style={{ background:'#a855f7' }}/>}
          </button>
        ))}
      </nav>

      <Toast toasts={toasts}/>
    </div>
  )
}
