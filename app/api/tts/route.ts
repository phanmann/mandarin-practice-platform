import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { text, voice = 'chinese-female', language = 'zh' } = await request.json()
    
    // For demo: Try multiple TTS services with fallbacks
    
    // Option 1: Try Google Translate TTS (free, works immediately)
    try {
      const googleTTSUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=zh-cn&client=tw-ob&ttsspeed=0.8`
      
      const response = await fetch(googleTTSUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      })
      
      if (response.ok) {
        const audioBuffer = await response.arrayBuffer()
        return new NextResponse(audioBuffer, {
          headers: {
            'Content-Type': 'audio/mpeg',
            'Cache-Control': 'public, max-age=3600' // Cache for 1 hour
          }
        })
      }
    } catch (googleError) {
      console.warn('Google TTS failed:', googleError)
    }
    
    // Option 2: ElevenLabs (if configured)
    const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY
    const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB'
    
    if (ELEVENLABS_API_KEY) {
      try {
        // Call ElevenLabs TTS API
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
          method: 'POST',
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': ELEVENLABS_API_KEY
          },
          body: JSON.stringify({
            text: text,
            model_id: 'eleven_multilingual_v2', // Best for Chinese
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.8,
              style: 0.2,
              use_speaker_boost: true
            }
          })
        })
        
        if (response.ok) {
          const audioBuffer = await response.arrayBuffer()
          return new NextResponse(audioBuffer, {
            headers: {
              'Content-Type': 'audio/mpeg',
              'Cache-Control': 'public, max-age=31536000' // Cache for 1 year
            }
          })
        }
      } catch (elevenlabsError) {
        console.warn('ElevenLabs TTS failed:', elevenlabsError)
      }
    }
    
    // If all services fail, return error to trigger client-side fallback
    return NextResponse.json({ error: 'All TTS services unavailable' }, { status: 503 })
    
  } catch (error) {
    console.error('TTS API error:', error)
    return NextResponse.json(
      { error: 'Text-to-speech generation failed' },
      { status: 500 }
    )
  }
}

// Alternative implementation (not exported as route handler)
async function azureTTSImplementation(request: NextRequest) {
  try {
    const { text } = await request.json()
    
    const AZURE_TTS_KEY = process.env.AZURE_TTS_KEY
    const AZURE_TTS_REGION = process.env.AZURE_TTS_REGION || 'eastus'
    
    if (!AZURE_TTS_KEY) {
      return NextResponse.json({ error: 'Azure TTS not configured' }, { status: 503 })
    }
    
    // Get access token
    const tokenResponse = await fetch(`https://${AZURE_TTS_REGION}.api.cognitive.microsoft.com/sts/v1.0/issuetoken`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': AZURE_TTS_KEY,
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    })
    
    const accessToken = await tokenResponse.text()
    
    // SSML for better Chinese pronunciation
    const ssml = `<speak version='1.0' xml:lang='zh-CN'>
      <voice xml:lang='zh-CN' xml:gender='Female' name='zh-CN-XiaoxiaoNeural'>
        <prosody rate='0.8' pitch='0%'>${text}</prosody>
      </voice>
    </speak>`
    
    // Synthesize speech
    const ttsResponse = await fetch(`https://${AZURE_TTS_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3'
      },
      body: ssml
    })
    
    const audioBuffer = await ttsResponse.arrayBuffer()
    
    return new NextResponse(audioBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=31536000'
      }
    })
    
  } catch (error) {
    console.error('Azure TTS error:', error)
    return NextResponse.json({ error: 'Azure TTS failed' }, { status: 500 })
  }
}