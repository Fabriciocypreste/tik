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
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    )

    const url = new URL(req.url)
    const movieId = url.searchParams.get('id')

    if (movieId) {
      // Buscar filme específico por ID
      const { data: movie, error } = await supabaseClient
        .from('movies')
        .select('*')
        .eq('id', movieId)
        .single()

      if (error) {
        throw error
      }

      return new Response(
        JSON.stringify({ movie }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      )
    } else {
      // Buscar todos os filmes organizados por categoria
      const { data: movies, error } = await supabaseClient
        .from('movies')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        throw error
      }

      // Organizar filmes por gênero
      const categories = {}
      movies.forEach(movie => {
        const genre = movie.genre || 'Geral'
        if (!categories[genre]) {
          categories[genre] = []
        }
        categories[genre].push({
          id: movie.id,
          title: movie.title,
          image: movie.poster_url,
          rating: movie.rating,
          duration: `${movie.duration}min`,
          genre: movie.genre,
          year: movie.year,
          description: movie.description,
          category: movie.genre,
          type: 'movie',
          video_url: movie.video_url
        })
      })

      // Converter para formato esperado pela interface
      const formattedCategories = Object.entries(categories).map(([name, movies], index) => ({
        id: index + 1,
        name,
        movies,
        showAll: true
      }))

      return new Response(
        JSON.stringify({ categories: formattedCategories }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      )
    }

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})