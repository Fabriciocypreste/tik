import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

type FilmeSerie = {
  title: string;
  logo: string | null;
  url: string;
  category: string | null;
};

function parseM3UContent(content: string): FilmeSerie[] {
  const lines = content.split('\n');
  const results: FilmeSerie[] = [];
  let current: Partial<FilmeSerie> = {};

  for (let line of lines) {
    line = line.trim();

    if (line.startsWith('#EXTINF')) {
      const logoMatch = line.match(/tvg-logo="(.*?)"/);
      const categoryMatch = line.match(/group-title="(.*?)"/);
      const title = line.split(',').pop()?.trim() || 'Sem título';

      current = {
        title,
        logo: logoMatch ? logoMatch[1] : null,
        url: '',
        category: categoryMatch ? categoryMatch[1] : null
      };
    } else if (line.startsWith('http')) {
      current.url = line;
      if (current.title) {
        results.push(current as FilmeSerie);
      }
      current = {};
    }
  }

  return results;
}

function categorizeContent(items: FilmeSerie[]): FilmeSerie[] {
  return items.filter(item => {
    const title = item.title.toLowerCase();
    const category = item.category?.toLowerCase() || '';
    
    // Filtrar apenas filmes e séries
    const isMovie = category.includes('filme') || category.includes('movie') || 
                   title.includes('filme') || title.includes('movie');
    
    const isSeries = category.includes('série') || category.includes('series') || 
                    category.includes('temporada') || title.includes('temporada') ||
                    title.includes('season') || title.includes('episode');
    
    const isAnimacao = category.includes('animação') || category.includes('animation') ||
                      category.includes('desenho') || category.includes('cartoon');
    
    return isMovie || isSeries || isAnimacao;
  });
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { m3uUrl, m3uContent, clearExisting = false } = await req.json()

    if (!m3uUrl && !m3uContent) {
      return new Response(
        JSON.stringify({ error: 'URL ou conteúdo M3U é obrigatório' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    let content = m3uContent;

    // Se foi fornecida uma URL, fazer download do conteúdo
    if (m3uUrl && !content) {
      console.log('Fazendo download da URL:', m3uUrl);
      const response = await fetch(m3uUrl);
      if (!response.ok) {
        throw new Error(`Erro ao baixar M3U: ${response.status} ${response.statusText}`);
      }
      content = await response.text();
    }

    if (!content) {
      return new Response(
        JSON.stringify({ error: 'Conteúdo M3U vazio' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log('Processando conteúdo M3U...');
    
    // Parse do conteúdo M3U
    const allItems = parseM3UContent(content);
    console.log(`Itens encontrados no M3U: ${allItems.length}`);
    
    // Filtrar apenas filmes e séries
    const filmesESeries = categorizeContent(allItems);
    console.log(`Filmes e séries filtrados: ${filmesESeries.length}`);

    if (filmesESeries.length === 0) {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Nenhum filme ou série encontrado na lista M3U',
          totalProcessed: allItems.length,
          totalInserted: 0,
          categories: {},
          preview: []
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Limpar dados existentes se solicitado
    if (clearExisting) {
      console.log('Limpando dados existentes...');
      const { error: deleteError } = await supabase
        .from('filmes_series')
        .delete()
        .neq('id', 0); // Deleta todos os registros

      if (deleteError) {
        console.error('Erro ao limpar dados:', deleteError);
      } else {
        console.log('Dados existentes removidos com sucesso');
      }
    }

    // Remover duplicatas baseado na URL
    const uniqueItems = filmesESeries.filter((item, index, self) => 
      index === self.findIndex(t => t.url === item.url)
    );

    console.log(`Itens únicos após remoção de duplicatas: ${uniqueItems.length}`);

    // Inserir em lotes para evitar timeout
    const batchSize = 500;
    let totalInserted = 0;
    const categories: Record<string, number> = {};

    for (let i = 0; i < uniqueItems.length; i += batchSize) {
      const batch = uniqueItems.slice(i, i + batchSize);
      
      const { data, error } = await supabase
        .from('filmes_series')
        .insert(batch)
        .select();

      if (error) {
        console.error(`Erro no lote ${Math.floor(i/batchSize) + 1}:`, error);
        continue;
      }

      totalInserted += batch.length;
      
      // Contar por categoria
      batch.forEach(item => {
        const cat = item.category || 'Sem categoria';
        categories[cat] = (categories[cat] || 0) + 1;
      });

      console.log(`Lote ${Math.floor(i/batchSize) + 1} inserido: ${batch.length} itens`);
    }

    // Preview dos primeiros 5 itens
    const preview = uniqueItems.slice(0, 5).map(item => ({
      title: item.title,
      category: item.category,
      hasLogo: !!item.logo
    }));

    console.log(`Processamento concluído: ${totalInserted} itens inseridos`);

    return new Response(
      JSON.stringify({
        success: true,
        message: `${totalInserted} filmes e séries importados com sucesso!`,
        totalProcessed: allItems.length,
        totalFiltered: filmesESeries.length,
        totalInserted,
        categories,
        preview
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Erro na função:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Erro interno do servidor', 
        details: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})