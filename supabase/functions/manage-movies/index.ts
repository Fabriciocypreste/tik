import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { action, data } = await req.json()

    switch (action) {
      case 'list':
        return await listMovies(supabaseClient, data)
      case 'create':
        return await createMovie(supabaseClient, data)
      case 'update':
        return await updateMovie(supabaseClient, data)
      case 'delete':
        return await deleteMovie(supabaseClient, data)
      case 'get_genres':
        return await getGenres(supabaseClient)
      case 'get_platforms':
        return await getPlatforms(supabaseClient)
      case 'bulk_import':
        return await bulkImportMovies(supabaseClient, data)
      case 'update_status':
        return await updateMovieStatus(supabaseClient, data)
      case 'get_stats':
        return await getMovieStats(supabaseClient)
      default:
        return new Response(
          JSON.stringify({ error: 'Ação não reconhecida' }),
          { 
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        )
    }
  } catch (error) {
    console.error('Erro:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})

async function listMovies(supabase, data) {
  const { page = 1, limit = 20, search, genre_id, platform_id, status } = data || {}
  
  let query = supabase
    .from('movies')
    .select(`
      *,
      genre:movie_genres(id, name, color, icon),
      platform:streaming_platforms(id, name, logo_url, brand_color)
    `)

  // Aplicar filtros
  if (search) {
    query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
  }
  
  if (genre_id) {
    query = query.eq('genre_id', genre_id)
  }
  
  if (platform_id) {
    query = query.eq('platform_id', platform_id)
  }
  
  if (status) {
    query = query.eq('status', status)
  }

  // Paginação
  const offset = (page - 1) * limit
  query = query.range(offset, offset + limit - 1)
  query = query.order('created_at', { ascending: false })

  const { data: movies, error, count } = await query

  if (error) throw error

  return new Response(
    JSON.stringify({ 
      movies,
      pagination: {
        page,
        limit,
        total: count,
        pages: Math.ceil(count / limit)
      }
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function createMovie(supabase, movieData) {
  const { data, error } = await supabase
    .from('movies')
    .insert([{
      ...movieData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }])
    .select()

  if (error) throw error

  return new Response(
    JSON.stringify({ movie: data[0] }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function updateMovie(supabase, { id, ...movieData }) {
  const { data, error } = await supabase
    .from('movies')
    .update({
      ...movieData,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()

  if (error) throw error

  return new Response(
    JSON.stringify({ movie: data[0] }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function deleteMovie(supabase, { id }) {
  const { error } = await supabase
    .from('movies')
    .delete()
    .eq('id', id)

  if (error) throw error

  return new Response(
    JSON.stringify({ success: true }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function getGenres(supabase) {
  const { data, error } = await supabase
    .from('movie_genres')
    .select('*')
    .eq('is_active', true)
    .order('sort_order')

  if (error) throw error

  return new Response(
    JSON.stringify({ genres: data }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function getPlatforms(supabase) {
  const { data, error } = await supabase
    .from('streaming_platforms')
    .select('*')
    .eq('is_active', true)
    .order('sort_order')

  if (error) throw error

  return new Response(
    JSON.stringify({ platforms: data }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function bulkImportMovies(supabase, { movies }) {
  const { data, error } = await supabase
    .from('movies')
    .insert(movies.map(movie => ({
      ...movie,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })))
    .select()

  if (error) throw error

  return new Response(
    JSON.stringify({ 
      success: true, 
      imported: data.length,
      movies: data 
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function updateMovieStatus(supabase, { ids, status }) {
  const { data, error } = await supabase
    .from('movies')
    .update({ 
      status,
      updated_at: new Date().toISOString()
    })
    .in('id', ids)
    .select()

  if (error) throw error

  return new Response(
    JSON.stringify({ 
      success: true,
      updated: data.length,
      movies: data 
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

async function getMovieStats(supabase) {
  // Total de filmes
  const { count: totalMovies } = await supabase
    .from('movies')
    .select('*', { count: 'exact', head: true })

  // Filmes por status
  const { data: statusStats } = await supabase
    .from('movies')
    .select('status')
    .not('status', 'is', null)

  // Filmes por gênero
  const { data: genreStats } = await supabase
    .from('movies')
    .select(`
      genre_id,
      genre:movie_genres(name, color)
    `)
    .not('genre_id', 'is', null)

  // Filmes por plataforma
  const { data: platformStats } = await supabase
    .from('movies')
    .select(`
      platform_id,
      platform:streaming_platforms(name, logo_url)
    `)
    .not('platform_id', 'is', null)

  // Total de visualizações
  const { data: viewStats } = await supabase
    .from('movies')
    .select('view_count')

  const totalViews = viewStats?.reduce((acc, movie) => acc + (movie.view_count || 0), 0) || 0

  // Filmes em destaque e premium
  const { count: featuredMovies } = await supabase
    .from('movies')
    .select('*', { count: 'exact', head: true })
    .eq('is_featured', true)

  const { count: premiumMovies } = await supabase
    .from('movies')
    .select('*', { count: 'exact', head: true })
    .eq('is_premium', true)

  // Processar estatísticas
  const statusCounts = statusStats?.reduce((acc, movie) => {
    acc[movie.status] = (acc[movie.status] || 0) + 1
    return acc
  }, {}) || {}

  const genreCounts = genreStats?.reduce((acc, movie) => {
    if (movie.genre) {
      const genreName = movie.genre.name
      acc[genreName] = (acc[genreName] || 0) + 1
    }
    return acc
  }, {}) || {}

  const platformCounts = platformStats?.reduce((acc, movie) => {
    if (movie.platform) {
      const platformName = movie.platform.name
      acc[platformName] = (acc[platformName] || 0) + 1
    }
    return acc
  }, {}) || {}

  return new Response(
    JSON.stringify({
      totalMovies: totalMovies || 0,
      featuredMovies: featuredMovies || 0,
      premiumMovies: premiumMovies || 0,
      totalViews,
      statusStats: statusCounts,
      genreStats: genreCounts,
      platformStats: platformCounts
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}