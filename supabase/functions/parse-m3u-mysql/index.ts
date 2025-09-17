import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
}

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

interface ParsedItem {
  title: string
  logo: string | null
  url: string
  category?: string
  group?: string
}

function parseM3U(content: string): ParsedItem[] {
  const results: ParsedItem[] = []
  let current: Partial<ParsedItem> = {}
  
  const lines = content.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  
  for (const line of lines) {
    if (line.startsWith('#EXTINF')) {
      // Extrair logo
      let logo: string | null = null
      if (line.includes('tvg-logo="')) {
        const logoMatch = line.match(/tvg-logo="([^"]*)"/)
        logo = logoMatch ? logoMatch[1] : null
      }
      
      // Extrair título (após a última vírgula)
      const titleParts = line.split(',')
      const title = titleParts[titleParts.length - 1].trim()
      
      // Extrair grupo/categoria
      let group: string | null = null
      if (line.includes('group-title="')) {
        const groupMatch = line.match(/group-title="([^"]*)"/)
        group = groupMatch ? groupMatch[1] : null
      }
      
      current = {
        title,
        logo,
        group: group || undefined,
        url: ""
      }
    } else if (line.startsWith('http')) {
      current.url = line
      
      // Categorizar automaticamente
      current.category = categorizeContent(current.title || '', current.group)
      
      if (current.title && current.url) {
        results.push(current as ParsedItem)
      }
      current = {}
    }
  }
  
  return results
}

function categorizeContent(title: string, group?: string): string {
  const titleLower = title.toLowerCase()
  const groupLower = group?.toLowerCase() || ''
  
  // Verificar categoria por grupo primeiro
  if (groupLower.includes('filme') || groupLower.includes('movie') || groupLower.includes('cinema')) {
    return 'filmes'
  }
  if (groupLower.includes('série') || groupLower.includes('series') || groupLower.includes('seriado')) {
    return 'series'
  }
  if (groupLower.includes('sport') || groupLower.includes('esporte')) {
    return 'esportes'
  }
  if (groupLower.includes('news') || groupLower.includes('notícia') || groupLower.includes('jornal')) {
    return 'noticias'
  }
  if (groupLower.includes('kids') || groupLower.includes('infantil') || groupLower.includes('criança')) {
    return 'infantil'
  }
  
  // Verificar por título se não encontrou no grupo
  if (titleLower.includes('filme') || titleLower.includes('movie') || 
      titleLower.match(/\b(19|20)\d{2}\b/)) {
    return 'filmes'
  }
  if (titleLower.includes('série') || titleLower.includes('series') || 
      titleLower.includes('temporada') || titleLower.includes('season')) {
    return 'series'
  }
  if (titleLower.includes('sport') || titleLower.includes('futebol') || 
      titleLower.includes('football')) {
    return 'esportes'
  }
  if (titleLower.includes('news') || titleLower.includes('jornal') || 
      titleLower.includes('notícia')) {
    return 'noticias'
  }
  if (titleLower.includes('kids') || titleLower.includes('infantil') || 
      titleLower.includes('cartoon')) {
    return 'infantil'
  }
  
  return 'geral'
}

async function salvarNoSupabase(dados: ParsedItem[]) {
  const supabase = createClient(supabaseUrl, supabaseServiceKey)
  
  // Verificar se a tabela existe, senão criar
  const { error: tableError } = await supabase
    .from('iptv_channels')
    .select('id')
    .limit(1)
  
  if (tableError && tableError.message.includes('relation')) {
    // Tabela não existe, vamos criá-la via SQL
    console.log('Criando tabela iptv_channels...')
  }
  
  // Limpar dados existentes (opcional)
  const { error: deleteError } = await supabase
    .from('iptv_channels')
    .delete()
    .neq('id', '')
  
  if (deleteError && !deleteError.message.includes('relation')) {
    console.error('Erro ao limpar tabela:', deleteError)
  }
  
  // Inserir novos dados em lotes
  const batchSize = 100
  let insertCount = 0
  
  for (let i = 0; i < dados.length; i += batchSize) {
    const batch = dados.slice(i, i + batchSize).map((item, index) => ({
      id: `ch_${i + index + 1}`,
      name: item.title,
      url: item.url,
      logo: item.logo || '',
      category: item.category || 'geral',
      group_title: item.group || '',
      created_at: new Date().toISOString()
    }))
    
    const { data, error } = await supabase
      .from('iptv_channels')
      .insert(batch)
    
    if (error) {
      console.error(`Erro no lote ${Math.floor(i/batchSize) + 1}:`, error)
    } else {
      insertCount += batch.length
      console.log(`Lote ${Math.floor(i/batchSize) + 1} inserido: ${batch.length} itens`)
    }
  }
  
  return insertCount
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    if (req.method === 'POST') {
      const { m3uContent, m3uUrl, filePath } = await req.json()
      
      let content = ''
      
      // Determinar fonte do conteúdo M3U
      if (m3uContent) {
        content = m3uContent
      } else if (m3uUrl) {
        console.log('Carregando M3U da URL:', m3uUrl)
        const response = await fetch(m3uUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; M3U-Parser/1.0)',
            'Accept': 'application/vnd.apple.mpegurl, application/x-mpegurl, text/plain, */*'
          }
        })
        
        if (!response.ok) {
          throw new Error(`Erro ao carregar URL: ${response.status} ${response.statusText}`)
        }
        
        content = await response.text()
      } else {
        throw new Error('Nenhum conteúdo M3U fornecido. Use m3uContent (string) ou m3uUrl.')
      }
      
      if (!content || content.length < 10) {
        throw new Error('Conteúdo M3U vazio ou inválido')
      }
      
      // Validar formato M3U
      if (!content.includes('#EXTINF') && !content.includes('#EXTM3U')) {
        throw new Error('Arquivo não é um M3U válido')
      }
      
      console.log('Iniciando parse do M3U...')
      const dadosParsed = parseM3U(content)
      
      if (dadosParsed.length === 0) {
        throw new Error('Nenhum item válido encontrado no M3U')
      }
      
      console.log(`${dadosParsed.length} itens encontrados, salvando no Supabase...`)
      const insertCount = await salvarNoSupabase(dadosParsed)
      
      // Estatísticas por categoria
      const stats = dadosParsed.reduce((acc, item) => {
        const category = item.category || 'geral'
        acc[category] = (acc[category] || 0) + 1
        return acc
      }, {} as Record<string, number>)
      
      return new Response(
        JSON.stringify({
          success: true,
          message: `M3U processado com sucesso! ${insertCount} itens salvos no Supabase.`,
          total: dadosParsed.length,
          inserted: insertCount,
          categories: stats,
          items: dadosParsed.slice(0, 10) // Primeiros 10 itens como exemplo
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }
    
    if (req.method === 'GET') {
      // Buscar dados salvos
      const supabase = createClient(supabaseUrl, supabaseServiceKey)
      
      const { data, error } = await supabase
        .from('iptv_channels')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1000)
      
      if (error) {
        throw new Error(`Erro ao buscar dados: ${error.message}`)
      }
      
      // Agrupar por categoria
      const groupedData = (data || []).reduce((acc, item) => {
        const category = item.category || 'geral'
        if (!acc[category]) acc[category] = []
        acc[category].push(item)
        return acc
      }, {} as Record<string, any[]>)
      
      return new Response(
        JSON.stringify({
          success: true,
          total: data?.length || 0,
          categories: groupedData,
          stats: Object.keys(groupedData).reduce((acc, key) => {
            acc[key] = groupedData[key].length
            return acc
          }, {} as Record<string, number>)
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }
    
    return new Response(
      JSON.stringify({ error: 'Método não permitido' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
    
  } catch (error) {
    console.error('Erro:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})