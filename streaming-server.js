
const express = require('express');
const fetch = require('node-fetch'); // npm i node-fetch@2
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Pasta pública para servir HLS
const STREAMS_DIR = path.join(__dirname, 'streams');
const PUBLIC_DIR = path.join(__dirname, 'public');

// Criar diretórios se não existirem
[STREAMS_DIR, PUBLIC_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Cache para streams ativos
const activeStreams = new Map();
const streamMetadata = new Map();

// Simple M3U parser (fallback)
function parseM3U(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const items = [];
  let lastMeta = null;

  for (const line of lines) {
    if (line.startsWith('#EXTINF')) {
      lastMeta = line;
    } else if (!line.startsWith('#')) {
      items.push({ meta: lastMeta, url: line });
      lastMeta = null;
    }
  }

  // Extract title from meta
  return items.map((it, i) => {
    let title = `channel-${i}`;
    let logo = null;
    let group = null;

    if (it.meta) {
      // Extrair título
      const titleMatch = it.meta.split(',');
      if (titleMatch.length > 1) {
        title = titleMatch[1].trim();
      }

      // Extrair logo
      const logoMatch = it.meta.match(/tvg-logo="([^"]+)"/);
      if (logoMatch) {
        logo = logoMatch[1];
      }

      // Extrair grupo
      const groupMatch = it.meta.match(/group-title="([^"]+)"/);
      if (groupMatch) {
        group = groupMatch[1];
      }
    }

    return { 
      id: `ch${i}`, 
      title: cleanTitle(title), 
      url: it.url,
      logo,
      group,
      originalMeta: it.meta
    };
  });
}

// Limpar título do canal
function cleanTitle(title) {
  return title
    .replace(/^\[.*?\]\s*/, '') // Remove [tags] no início
    .replace(/\s*\(.*?\)\s*$/, '') // Remove (info) no final
    .replace(/\s+/g, ' ') // Normaliza espaços
    .trim();
}

// Endpoint para parsear M3U
app.post('/api/parse-m3u', async (req, res) => {
  try {
    const { url, content } = req.body;
    let m3uContent = '';

    if (url) {
      console.log(`Buscando M3U de: ${url}`);
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      m3uContent = await response.text();
    } else if (content) {
      m3uContent = content;
    } else {
      return res.status(400).json({ error: 'URL ou conteúdo M3U é obrigatório' });
    }

    const channels = parseM3U(m3uContent);
    
    console.log(`M3U parseado com sucesso: ${channels.length} canais encontrados`);
    
    res.json({
      success: true,
      channels,
      count: channels.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro ao parsear M3U:', error);
    res.status(500).json({
      error: 'Erro ao processar M3U',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Endpoint para iniciar stream HLS
app.post('/api/start-stream/:channelId', async (req, res) => {
  try {
    const { channelId } = req.params;
    const { streamUrl, title } = req.body;

    if (!streamUrl) {
      return res.status(400).json({ error: 'URL do stream é obrigatória' });
    }

    // Verificar se o stream já está ativo
    if (activeStreams.has(channelId)) {
      console.log(`Stream ${channelId} já está ativo`);
      return res.json({
        success: true,
        message: 'Stream já está ativo',
        hlsUrl: `/streams/${channelId}/playlist.m3u8`,
        channelId
      });
    }

    console.log(`Iniciando stream HLS para ${channelId}: ${streamUrl}`);

    // Criar diretório para o canal
    const channelDir = path.join(STREAMS_DIR, channelId);
    if (!fs.existsSync(channelDir)) {
      fs.mkdirSync(channelDir, { recursive: true });
    }

    // Comando ffmpeg para conversão HLS
    const ffmpegArgs = [
      '-i', streamUrl,
      '-c:v', 'libx264',
      '-c:a', 'aac',
      '-preset', 'ultrafast',
      '-tune', 'zerolatency',
      '-f', 'hls',
      '-hls_time', '6',
      '-hls_list_size', '10',
      '-hls_delete_threshold', '5',
      '-hls_flags', 'delete_segments+append_list',
      '-hls_segment_filename', path.join(channelDir, 'segment_%03d.ts'),
      path.join(channelDir, 'playlist.m3u8')
    ];

    // Iniciar processo ffmpeg
    const ffmpegProcess = spawn('ffmpeg', ffmpegArgs);
    
    // Armazenar informações do stream
    activeStreams.set(channelId, {
      process: ffmpegProcess,
      startTime: Date.now(),
      streamUrl,
      title: title || channelId
    });

    streamMetadata.set(channelId, {
      title: title || channelId,
      streamUrl,
      hlsUrl: `/streams/${channelId}/playlist.m3u8`,
      status: 'starting',
      startTime: new Date().toISOString()
    });

    // Handlers para o processo ffmpeg
    ffmpegProcess.stdout.on('data', (data) => {
      console.log(`[${channelId}] stdout: ${data}`);
    });

    ffmpegProcess.stderr.on('data', (data) => {
      const output = data.toString();
      if (output.includes('time=')) {
        // Stream está rodando
        const metadata = streamMetadata.get(channelId);
        if (metadata) {
          metadata.status = 'running';
          streamMetadata.set(channelId, metadata);
        }
      }
      console.log(`[${channelId}] stderr: ${output}`);
    });

    ffmpegProcess.on('close', (code) => {
      console.log(`[${channelId}] Processo ffmpeg finalizado com código ${code}`);
      activeStreams.delete(channelId);
      streamMetadata.delete(channelId);
      
      // Limpar arquivos do stream
      setTimeout(() => {
        const channelDir = path.join(STREAMS_DIR, channelId);
        if (fs.existsSync(channelDir)) {
          fs.rmSync(channelDir, { recursive: true, force: true });
        }
      }, 30000); // Aguardar 30 segundos antes de limpar
    });

    ffmpegProcess.on('error', (error) => {
      console.error(`[${channelId}] Erro no ffmpeg:`, error);
      activeStreams.delete(channelId);
      streamMetadata.delete(channelId);
    });

    // Aguardar alguns segundos para o stream inicializar
    await new Promise(resolve => setTimeout(resolve, 3000));

    res.json({
      success: true,
      message: 'Stream HLS iniciado com sucesso',
      hlsUrl: `/streams/${channelId}/playlist.m3u8`,
      channelId,
      metadata: streamMetadata.get(channelId)
    });

  } catch (error) {
    console.error('Erro ao iniciar stream:', error);
    res.status(500).json({
      error: 'Erro ao iniciar stream',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Endpoint para parar stream
app.post('/api/stop-stream/:channelId', (req, res) => {
  try {
    const { channelId } = req.params;
    
    const streamInfo = activeStreams.get(channelId);
    if (!streamInfo) {
      return res.status(404).json({ error: 'Stream não encontrado' });
    }

    console.log(`Parando stream ${channelId}`);
    
    // Finalizar processo ffmpeg
    streamInfo.process.kill('SIGTERM');
    
    // Remover do cache
    activeStreams.delete(channelId);
    streamMetadata.delete(channelId);

    res.json({
      success: true,
      message: 'Stream parado com sucesso',
      channelId
    });

  } catch (error) {
    console.error('Erro ao parar stream:', error);
    res.status(500).json({
      error: 'Erro ao parar stream',
      message: error.message
    });
  }
});

// Endpoint para listar streams ativos
app.get('/api/active-streams', (req, res) => {
  const streams = Array.from(streamMetadata.entries()).map(([id, metadata]) => ({
    channelId: id,
    ...metadata,
    uptime: activeStreams.has(id) ? Date.now() - activeStreams.get(id).startTime : 0
  }));

  res.json({
    success: true,
    activeStreams: streams.length,
    streams,
    timestamp: new Date().toISOString()
  });
});

// Servir arquivos HLS
app.use('/streams', express.static(STREAMS_DIR, {
  setHeaders: (res, path) => {
    if (path.endsWith('.m3u8')) {
      res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    } else if (path.endsWith('.ts')) {
      res.setHeader('Content-Type', 'video/mp2t');
      res.setHeader('Cache-Control', 'public, max-age=60');
    }
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
}));

// Endpoint de status do servidor
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    version: '1.0.0',
    activeStreams: activeStreams.size,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString(),
    endpoints: {
      parseM3U: 'POST /api/parse-m3u',
      startStream: 'POST /api/start-stream/:channelId',
      stopStream: 'POST /api/stop-stream/:channelId',
      activeStreams: 'GET /api/active-streams',
      hlsStreams: 'GET /streams/:channelId/playlist.m3u8'
    }
  });
});

// Endpoint de health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    activeStreams: activeStreams.size
  });
});

// Limpeza automática de streams órfãos
setInterval(() => {
  console.log(`Verificando streams ativos: ${activeStreams.size}`);
  
  // Limpar streams que não estão mais ativos
  for (const [channelId, streamInfo] of activeStreams.entries()) {
    if (streamInfo.process.killed) {
      console.log(`Removendo stream órfão: ${channelId}`);
      activeStreams.delete(channelId);
      streamMetadata.delete(channelId);
    }
  }
}, 60000); // Verificar a cada minuto

// Tratamento de erros global
app.use((err, req, res, next) => {
  console.error('Erro global:', err);
  res.status(500).json({
    error: 'Erro interno do servidor',
    message: 'Algo deu errado no servidor de streaming',
    timestamp: new Date().toISOString()
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Recebido SIGTERM, finalizando streams...');
  
  // Finalizar todos os streams ativos
  for (const [channelId, streamInfo] of activeStreams.entries()) {
    console.log(`Finalizando stream: ${channelId}`);
    streamInfo.process.kill('SIGTERM');
  }
  
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('Recebido SIGINT, finalizando streams...');
  
  // Finalizar todos os streams ativos
  for (const [channelId, streamInfo] of activeStreams.entries()) {
    console.log(`Finalizando stream: ${channelId}`);
    streamInfo.process.kill('SIGTERM');
  }
  
  process.exit(0);
});

/* New Endpoints Added */

// Endpoint para carregar e parsear M3U (novo endpoint solicitado)
app.post('/load-playlist', async (req, res) => {
  try {
    const { playlistUrl, playlistText } = req.body;
    let text;

    if (playlistText) {
      text = playlistText;
      console.log('Carregando playlist a partir do texto fornecido');
    } else if (playlistUrl) {
      console.log(`Carregando playlist de: ${playlistUrl}`);
      
      // Validar URL
      try {
        new URL(playlistUrl);
      } catch {
        return res.status(400).json({ error: 'URL da playlist inválida' });
      }

      const response = await fetch(playlistUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; IPTV-Parser/1.0)',
          'Accept': 'application/vnd.apple.mpegurl, application/x-mpegurl, text/plain, */*'
        },
        timeout: 15000
      });

      if (!response.ok) {
        return res.status(400).json({ 
          error: 'Não foi possível carregar a playlist',
          status: response.status,
          statusText: response.statusText
        });
      }

      text = await response.text();
    } else {
      return res.status(400).json({ 
        error: 'Forneça playlistUrl ou playlistText' 
      });
    }

    // Validar se é um M3U válido
    if (!text.includes('#EXTM3U') && !text.includes('#EXTINF')) {
      return res.status(400).json({ 
        error: 'Arquivo não é um M3U válido. Deve conter #EXTM3U ou #EXTINF' 
      });
    }

    const channels = parseM3U(text);
    
    console.log(`Playlist parseada com sucesso: ${channels.length} canais encontrados`);
    
    return res.json({ 
      success: true,
      channels,
      count: channels.length,
      timestamp: new Date().toISOString(),
      source: playlistUrl || 'text-input'
    });

  } catch (err) {
    console.error('Erro ao carregar playlist:', err);
    return res.status(500).json({ 
      error: 'Falha ao processar playlist',
      message: err.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Endpoint para streaming HLS direto (novo endpoint solicitado)
app.get('/stream/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { url, title } = req.query;

    console.log(`Requisição de stream para canal ${id}`);

    // Verificar se o stream já está ativo
    if (activeStreams.has(id)) {
      const streamDir = path.join(STREAMS_DIR, id);
      const playlistPath = path.join(streamDir, 'playlist.m3u8');
      
      if (fs.existsSync(playlistPath)) {
        console.log(`Stream ${id} já está ativo, servindo playlist existente`);
        
        // Definir headers apropriados para HLS
        res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Headers', 'Range');
        
        return res.sendFile(playlistPath);
      }
    }

    // Se não há stream ativo e não foi fornecida URL, retornar erro
    if (!url) {
      return res.status(400).json({
        error: 'Stream não encontrado',
        message: 'Forneça a URL do stream no parâmetro ?url= para iniciar um novo stream',
        channelId: id
      });
    }

    console.log(`Iniciando novo stream HLS para ${id}: ${url}`);

    // Criar diretório para o canal
    const channelDir = path.join(STREAMS_DIR, id);
    if (!fs.existsSync(channelDir)) {
      fs.mkdirSync(channelDir, { recursive: true });
    }

    // Comando ffmpeg otimizado para HLS
    const ffmpegArgs = [
      '-i', decodeURIComponent(url),
      '-c:v', 'libx264',
      '-c:a', 'aac',
      '-preset', 'veryfast',
      '-tune', 'zerolatency',
      '-f', 'hls',
      '-hls_time', '4',
      '-hls_list_size', '8',
      '-hls_delete_threshold', '4',
      '-hls_flags', 'delete_segments+append_list',
      '-hls_segment_filename', path.join(channelDir, 'segment_%05d.ts'),
      '-y', // Sobrescrever arquivos existentes
      path.join(channelDir, 'playlist.m3u8')
    ];

    // Iniciar processo ffmpeg
    console.log(`Executando: ffmpeg ${ffmpegArgs.join(' ')}`);
    const ffmpegProcess = spawn('ffmpeg', ffmpegArgs);
    
    // Armazenar informações do stream
    activeStreams.set(id, {
      process: ffmpegProcess,
      startTime: Date.now(),
      streamUrl: url,
      title: title || id
    });

    streamMetadata.set(id, {
      title: title || id,
      streamUrl: url,
      hlsUrl: `/stream/${id}`,
      status: 'starting',
      startTime: new Date().toISOString()
    });

    // Promise para aguardar o início do stream
    const waitForStream = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Timeout: Stream demorou muito para iniciar'));
      }, 30000); // 30 segundos timeout

      // Handler para output do ffmpeg
      ffmpegProcess.stderr.on('data', (data) => {
        const output = data.toString();
        
        if (output.includes('time=') || output.includes('.ts')) {
          // Stream está funcionando
          const metadata = streamMetadata.get(id);
          if (metadata) {
            metadata.status = 'running';
            streamMetadata.set(id, metadata);
          }
          
          clearTimeout(timeout);
          resolve(true);
        }
        
        if (output.includes('Error') || output.includes('failed')) {
          clearTimeout(timeout);
          reject(new Error(`FFmpeg error: ${output}`));
        }
      });

      ffmpegProcess.on('error', (error) => {
        clearTimeout(timeout);
        reject(error);
      });

      ffmpegProcess.on('close', (code) => {
        if (code !== 0) {
          clearTimeout(timeout);
          reject(new Error(`FFmpeg process exited with code ${code}`));
        }
      });
    });

    // Aguardar o stream inicializar
    try {
      await waitForStream;
      
      // Aguardar um pouco mais para garantir que a playlist foi criada
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const playlistPath = path.join(channelDir, 'playlist.m3u8');
      
      if (fs.existsSync(playlistPath)) {
        console.log(`Stream ${id} iniciado com sucesso`);
        
        // Definir headers apropriados para HLS
        res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Headers', 'Range');
        
        return res.sendFile(playlistPath);
      } else {
        throw new Error('Playlist HLS não foi gerada');
      }
      
    } catch (error) {
      console.error(`Erro ao iniciar stream ${id}:`, error);
      
      // Limpar resources
      if (activeStreams.has(id)) {
        const streamInfo = activeStreams.get(id);
        streamInfo.process.kill('SIGTERM');
        activeStreams.delete(id);
      }
      streamMetadata.delete(id);
      
      return res.status(500).json({
        error: 'Falha ao iniciar stream',
        message: error.message,
        channelId: id,
        timestamp: new Date().toISOString()
      });
    }

  } catch (error) {
    console.error('Erro no endpoint de stream:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Endpoint adicional para verificar status de um stream específico
app.get('/stream/:id/status', (req, res) => {
  const { id } = req.params;
  
  const streamInfo = activeStreams.get(id);
  const metadata = streamMetadata.get(id);
  
  if (!streamInfo || !metadata) {
    return res.status(404).json({
      error: 'Stream não encontrado',
      channelId: id,
      status: 'not_found'
    });
  }

  const playlistPath = path.join(STREAMS_DIR, id, 'playlist.m3u8');
  const playlistExists = fs.existsSync(playlistPath);
  
  res.json({
    channelId: id,
    status: metadata.status,
    uptime: Date.now() - streamInfo.startTime,
    playlistExists,
    hlsUrl: `/stream/${id}`,
    metadata,
    timestamp: new Date().toISOString()
  });
});

// Endpoint para parar um stream específico
app.delete('/stream/:id', (req, res) => {
  const { id } = req.params;
  
  const streamInfo = activeStreams.get(id);
  if (!streamInfo) {
    return res.status(404).json({
      error: 'Stream não encontrado',
      channelId: id
    });
  }

  console.log(`Parando stream ${id}`);
  
  // Finalizar processo ffmpeg
  streamInfo.process.kill('SIGTERM');
  
  // Remover do cache
  activeStreams.delete(id);
  streamMetadata.delete(id);

  // Limpar arquivos após um tempo
  setTimeout(() => {
    const channelDir = path.join(STREAMS_DIR, id);
    if (fs.existsSync(channelDir)) {
      fs.rmSync(channelDir, { recursive: true, force: true });
    }
  }, 10000); // 10 segundos

  res.json({
    success: true,
    message: 'Stream parado com sucesso',
    channelId: id,
    timestamp: new Date().toISOString()
  });
});

/* End of New Endpoints */

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
🎬 Servidor de Streaming IPTV iniciado com sucesso!

📡 URL: http://localhost:${PORT}
🔧 Status: http://localhost:${PORT}/api/status
💚 Health: http://localhost:${PORT}/health

📊 Endpoints principais:
   POST /load-playlist - Carregar e parsear M3U
   GET /stream/:id - Streaming HLS direto
   GET /stream/:id/status - Status do stream
   DELETE /stream/:id - Parar stream

📊 Endpoints da API:
   POST /api/parse-m3u - Parsear lista M3U
   POST /api/start-stream/:channelId - Iniciar stream HLS
   POST /api/stop-stream/:channelId - Parar stream
   GET /api/active-streams - Listar streams ativos

🎯 Exemplos de uso:
   1. POST /load-playlist com { "playlistUrl": "http://exemplo.com/lista.m3u" }
   2. GET /stream/canal1?url=rtmp://servidor.com/stream&title=Canal1
   3. GET /stream/canal1/status - Verificar status
   4. DELETE /stream/canal1 - Parar stream

⚡ Streams ativos: ${activeStreams.size}
🕒 Timestamp: ${new Date().toISOString()}

⚠️  Requisitos:
   - Node.js >=14
   - ffmpeg instalado e no PATH
   - npm i express node-fetch@2 cors

💡 Dicas:
   - Use VLC ou player compatível com HLS
   - O endpoint /stream/:id serve diretamente a playlist M3U8
   - Streams são automaticamente limpos após inatividade
  `);
});

module.exports = app;
