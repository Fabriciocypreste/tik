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
  channel_id: string
  title: string
  group_title: string
  logo: string
  url: string
  tvg_id?: string
  tvg_name?: string
  category: string
  description?: string
  playlist_source: string
}

function parseM3U(content: string, playlistUrl: string): Channel[] {
  const lines = content.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  const channels: Channel[] = []
  let currentMeta: string | null = null
  let channelCount = 0

  for (const line of lines) {
    if (line.startsWith('#EXTINF')) {
      currentMeta = line
    } else if (!line.startsWith('#') && currentMeta && line.startsWith('http')) {
      channelCount++
      
      // Extrair informações do EXTINF
      const tvgIdMatch = currentMeta.match(/tvg-id="([^"]*)"/)
      const tvgNameMatch = currentMeta.match(/tvg-name="([^"]*)"/)
      const logoMatch = currentMeta.match(/tvg-logo="([^"]*)"/)
      const groupMatch = currentMeta.match(/group-title="([^"]*)"/)
      
      // Extrair título (depois da última vírgula)
      const titleMatch = currentMeta.split(',').pop()?.trim()
      const title = titleMatch || `Canal ${channelCount}`
      
      const groupTitle = groupMatch ? groupMatch[1] : 'GERAL'
      const category = categorizeContent(groupTitle, title)
      
      const channel: Channel = {
        channel_id: `iptv_${channelCount}_${Date.now()}`,
        title: title,
        group_title: groupTitle,
        logo: logoMatch ? logoMatch[1] : `https://ui-avatars.com/api/?name=${encodeURIComponent(title.substring(0, 2))}&background=DC2626&color=fff&size=200`,
        url: line,
        tvg_id: tvgIdMatch ? tvgIdMatch[1] : '',
        tvg_name: tvgNameMatch ? tvgNameMatch[1] : '',
        category: category,
        description: `${title} - ${groupTitle}`,
        playlist_source: playlistUrl
      }
      
      channels.push(channel)
      currentMeta = null
    }
  }
  
  return channels
}

function categorizeContent(groupTitle: string, title: string): string {
  const group = groupTitle.toLowerCase()
  const titleLower = title.toLowerCase()
  
  // Filmes
  if (group.includes('filme') || group.includes('movie') || group.includes('cinema') || 
      titleLower.includes('filme') || titleLower.includes('movie')) {
    return 'movies'
  }
  
  // Séries
  if (group.includes('serie') || group.includes('series') || group.includes('tv show') ||
      titleLower.includes('serie') || titleLower.includes('temporada') || titleLower.includes('season')) {
    return 'series'
  }
  
  // Esportes
  if (group.includes('sport') || group.includes('futebol') || group.includes('football') ||
      titleLower.includes('sport') || titleLower.includes('futebol') || titleLower.includes('copa')) {
    return 'sports'
  }
  
  // Infantil
  if (group.includes('kids') || group.includes('infantil') || group.includes('criança') ||
      titleLower.includes('kids') || titleLower.includes('infantil') || titleLower.includes('cartoon')) {
    return 'kids'
  }
  
  // Notícias
  if (group.includes('news') || group.includes('noticia') || group.includes('jornalismo') ||
      titleLower.includes('news') || titleLower.includes('jornal') || titleLower.includes('noticia')) {
    return 'news'
  }
  
  // Documentários
  if (group.includes('documentar') || group.includes('discovery') || group.includes('nat geo') ||
      titleLower.includes('documentar') || titleLower.includes('discovery')) {
    return 'geral'
  }
  
  // Música
  if (group.includes('music') || group.includes('musica') || titleLower.includes('music')) {
    return 'geral'
  }
  
  return 'geral'
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    if (req.method === 'POST') {
      const { playlistUrl } = await req.json()
      const urlToLoad = playlistUrl || 'http://rmjconcept.com/lista2.m3u'
      
      console.log('Carregando playlist IPTV de:', urlToLoad)
      
      const response = await fetch(urlToLoad, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': '*/*',
          'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
          'Cache-Control': 'no-cache'
        },
        method: 'GET'
      })
      
      if (!response.ok) {
        throw new Error(`Erro ao carregar playlist: ${response.status} - ${response.statusText}`)
      }
      
      const content = await response.text()
      console.log('Conteúdo M3U carregado, tamanho:', content.length)
      
      if (!content.includes('#EXTM3U')) {
        throw new Error('Arquivo não é uma playlist M3U válida')
      }
      
      const channels = parseM3U(content, urlToLoad)
      console.log(`${channels.length} canais encontrados`)
      
      if (channels.length === 0) {
        throw new Error('Nenhum canal encontrado na playlist')
      }
      
      // Limpar dados antigos da mesma fonte
      await supabase
        .from('iptv_channels')
        .delete()
        .eq('playlist_source', urlToLoad)
      
      // Inserir novos canais em lotes
      const batchSize = 100
      let insertedCount = 0
      
      for (let i = 0; i < channels.length; i += batchSize) {
        const batch = channels.slice(i, i + batchSize)
        
        const { data, error } = await supabase
          .from('iptv_channels')
          .insert(batch)
          .select()
        
        if (error) {
          console.error('Erro ao inserir lote:', error)
          throw error
        }
        
        insertedCount += batch.length
        console.log(`Inseridos ${insertedCount}/${channels.length} canais`)
      }
      
      // Estatísticas por categoria
      const stats = {}
      channels.forEach(ch => {
        stats[ch.category] = (stats[ch.category] || 0) + 1
      })
      
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: `${insertedCount} canais importados com sucesso da lista IPTV`,
          total: insertedCount,
          source: urlToLoad,
          categories: stats
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    if (req.method === 'GET') {
      const url = new URL(req.url)
      const category = url.searchParams.get('category')
      const search = url.searchParams.get('search')
      const limit = parseInt(url.searchParams.get('limit') || '50')
      const offset = parseInt(url.searchParams.get('offset') || '0')
      
      let query = supabase
        .from('iptv_channels')
        .select('*')
        .eq('is_active', true)
        .order('title', { ascending: true })
        .range(offset, offset + limit - 1)
      
      if (category && category !== 'all') {
        query = query.eq('category', category)
      }
      
      if (search) {
        query = query.or(`title.ilike.%${search}%,group_title.ilike.%${search}%,description.ilike.%${search}%`)
      }
      
      const { data, error } = await query
      
      if (error) {
        throw error
      }
      
      return new Response(
        JSON.stringify({ 
          success: true, 
          channels: data || [],
          count: data?.length || 0
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    return new Response(
      JSON.stringify({ error: 'Método não permitido' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
    
  } catch (error) {
    console.error('Erro na função:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})