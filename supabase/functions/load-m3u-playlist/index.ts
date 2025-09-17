import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
}

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

interface Channel {
  id: string
  title: string
  group: string
  logo: string
  url: string
  tvgId?: string
  tvgName?: string
}

function parseM3U(content: string): Channel[] {
  const lines = content.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  const channels: Channel[] = []
  let currentMeta: string | null = null
  let channelCount = 0

  for (const line of lines) {
    if (line.startsWith('#EXTINF')) {
      currentMeta = line
    } else if (!line.startsWith('#') && currentMeta) {
      channelCount++
      
      // Extrair informações do EXTINF
      const tvgIdMatch = currentMeta.match(/tvg-id="([^"]*)"/)
      const tvgNameMatch = currentMeta.match(/tvg-name="([^"]*)"/)
      const logoMatch = currentMeta.match(/tvg-logo="([^"]*)"/)
      const groupMatch = currentMeta.match(/group-title="([^"]*)"/)
      
      // Extrair título (depois da última vírgula)
      const titleMatch = currentMeta.split(',').pop()?.trim()
      
      const channel: Channel = {
        id: `ch_${channelCount}`,
        title: titleMatch || `Canal ${channelCount}`,
        group: groupMatch ? groupMatch[1] : 'GERAL',
        logo: logoMatch ? logoMatch[1] : '',
        url: line,
        tvgId: tvgIdMatch ? tvgIdMatch[1] : '',
        tvgName: tvgNameMatch ? tvgNameMatch[1] : ''
      }
      
      channels.push(channel)
      currentMeta = null
    }
  }
  
  return channels
}

function categorizeChannel(groupTitle: string, title: string): string {
  const group = groupTitle.toLowerCase()
  const titleLower = title.toLowerCase()
  
  if (group.includes('argentina') || group.includes('ar')) return 'argentina'
  if (group.includes('sport') || titleLower.includes('sport') || titleLower.includes('futbol')) return 'esportes'
  if (group.includes('news') || titleLower.includes('news') || titleLower.includes('noticias')) return 'noticias'
  if (group.includes('music') || titleLower.includes('music') || titleLower.includes('musica')) return 'musica'
  if (group.includes('kids') || titleLower.includes('kids') || titleLower.includes('infantil')) return 'infantil'
  if (group.includes('religio') || titleLower.includes('igreja') || titleLower.includes('gospel')) return 'religioso'
  if (titleLower.includes('documentar') || titleLower.includes('discovery')) return 'documentarios'
  
  return 'entretenimento'
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    if (req.method === 'POST') {
      const { playlistUrl } = await req.json()
      
      console.log('Fazendo fetch da URL:', playlistUrl || 'https://rmjconcept.com/lista.m3u')
      const response = await fetch(playlistUrl || 'https://rmjconcept.com/lista.m3u', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      })
      
      if (!response.ok) {
        throw new Error(`Erro ao buscar playlist: ${response.status}`)
      }
      
      const content = await response.text()
      
      console.log('Parseando M3U...')
      const channels = parseM3U(content)
      console.log(`${channels.length} canais encontrados`)
      
      // Categorizar e organizar canais
      const categorizedChannels = {
        argentina: channels.filter(ch => categorizeChannel(ch.group, ch.title) === 'argentina'),
        esportes: channels.filter(ch => categorizeChannel(ch.group, ch.title) === 'esportes'),
        noticias: channels.filter(ch => categorizeChannel(ch.group, ch.title) === 'noticias'),
        musica: channels.filter(ch => categorizeChannel(ch.group, ch.title) === 'musica'),
        infantil: channels.filter(ch => categorizeChannel(ch.group, ch.title) === 'infantil'),
        religioso: channels.filter(ch => categorizeChannel(ch.group, ch.title) === 'religioso'),
        documentarios: channels.filter(ch => categorizeChannel(ch.group, ch.title) === 'documentarios'),
        entretenimento: channels.filter(ch => categorizeChannel(ch.group, ch.title) === 'entretenimento')
      }
      
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: `${channels.length} canais carregados com sucesso`,
          channels: categorizedChannels,
          total: channels.length,
          stats: {
            argentina: categorizedChannels.argentina.length,
            esportes: categorizedChannels.esportes.length,
            noticias: categorizedChannels.noticias.length,
            musica: categorizedChannels.musica.length,
            infantil: categorizedChannels.infantil.length,
            religioso: categorizedChannels.religioso.length,
            documentarios: categorizedChannels.documentarios.length,
            entretenimento: categorizedChannels.entretenimento.length
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    return new Response(
      JSON.stringify({ error: 'Método não permitido' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
    
  } catch (error) {
    console.error('Erro:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})