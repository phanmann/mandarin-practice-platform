import { NextRequest } from 'next/server'
import { POST } from '@/app/api/tts/route'

// Mock fetch for external API calls
global.fetch = jest.fn()

describe('/api/tts', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('successfully returns TTS audio with Google Translate', async () => {
    const mockAudioBuffer = Buffer.from('fake-audio-data')
    ;(fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
      ok: true,
      arrayBuffer: () => Promise.resolve(mockAudioBuffer),
    } as Response)

    const request = new NextRequest('http://localhost/api/tts', {
      method: 'POST',
      body: JSON.stringify({
        text: '你好',
        language: 'zh',
        voice: 'chinese-female'
      }),
    })

    const response = await POST(request)
    
    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe('audio/mpeg')
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=86400')
  })

  it('handles missing text parameter', async () => {
    const request = new NextRequest('http://localhost/api/tts', {
      method: 'POST',
      body: JSON.stringify({
        language: 'zh',
        voice: 'chinese-female'
      }),
    })

    const response = await POST(request)
    const data = await response.json()
    
    expect(response.status).toBe(400)
    expect(data.error).toBe('Text parameter is required')
  })

  it('falls back to ElevenLabs when Google Translate fails', async () => {
    // Mock Google Translate failure
    ;(fetch as jest.MockedFunction<typeof fetch>)
      .mockRejectedValueOnce(new Error('Network error'))
    
    // Mock ElevenLabs success
    const mockAudioBuffer = Buffer.from('fake-elevenlabs-audio')
    ;(fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
      ok: true,
      arrayBuffer: () => Promise.resolve(mockAudioBuffer),
    } as Response)

    const request = new NextRequest('http://localhost/api/tts', {
      method: 'POST',
      body: JSON.stringify({
        text: '你好',
        language: 'zh',
        voice: 'chinese-female'
      }),
    })

    const response = await POST(request)
    
    expect(response.status).toBe(200)
    expect(fetch).toHaveBeenCalledTimes(2) // Google + ElevenLabs
  })

  it('returns error when all providers fail', async () => {
    // Mock all providers failing
    ;(fetch as jest.MockedFunction<typeof fetch>)
      .mockRejectedValue(new Error('Network error'))

    const request = new NextRequest('http://localhost/api/tts', {
      method: 'POST',
      body: JSON.stringify({
        text: '你好',
        language: 'zh',
        voice: 'chinese-female'
      }),
    })

    const response = await POST(request)
    const data = await response.json()
    
    expect(response.status).toBe(500)
    expect(data.error).toBe('Text-to-speech service unavailable')
  })

  it('applies correct cache headers for premium services', async () => {
    process.env.ELEVENLABS_API_KEY = 'test-key'
    
    const mockAudioBuffer = Buffer.from('fake-elevenlabs-audio')
    ;(fetch as jest.MockedFunction<typeof fetch>).mockResolvedValueOnce({
      ok: true,
      arrayBuffer: () => Promise.resolve(mockAudioBuffer),
    } as Response)

    const request = new NextRequest('http://localhost/api/tts', {
      method: 'POST',
      body: JSON.stringify({
        text: '你好',
        language: 'zh',
        voice: 'chinese-female'
      }),
    })

    const response = await POST(request)
    
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=31536000') // 1 year
  })
})