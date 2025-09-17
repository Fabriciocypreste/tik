const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Cache em memória para reduzir requisições repetidas
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Accept', 'User-Agent']
}));

app.use(express.json());
app.use(express.static('dist'));

// Função para limpar cache expirado
function cleanExpiredCache() {
  const now = Date.now();
  for (const [key, value] of cache.entries()) {
    if (now > value.expiry) {
      cache.delete(key);
    }
  }
}

// Limpar cache a cada 10 minutos
setInterval(cleanExpiredCache, 10 * 60 * 1000);

// Endpoint principal do proxy
app.get('/proxy', async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({
        error: 'URL é obrigatória',
        message: 'Forneça uma URL M3U válida no parâmetro ?url='
      });
    }

    // Decodificar URL se necessário
    const decodedUrl = decodeURIComponent(url);
    
    // Validar URL
    try {
      new URL(decodedUrl);
    } catch (err) {
      return res.status(400).json({
        error: 'URL inválida',
        message: 'A URL fornecida não é válida'
      });
    }

    console.log(`[${new Date().toISOString()}] Requisição para: ${decodedUrl}`);

    // Verificar cache
    const cached = cache.get(decodedUrl);
    if (cached && Date.now() < cached.expiry) {
      console.log('Cache hit para:', decodedUrl);
      res.set({
        'Content-Type': 'audio/mpegurl',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=300',
        'X-Cache': 'HIT'
      });
      return res.send(cached.data);
    }

    // Fazer requisição para a URL M3U
    const response = await fetch(decodedUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; IPTV-Proxy/1.0)',
        'Accept': 'application/vnd.apple.mpegurl, application/x-mpegurl, text/plain, */*',
        'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
        'Cache-Control': 'no-cache'
      },
      timeout: 15000 // 15 segundos timeout
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type');
    const m3uContent = await response.text();

    // Validar se é um arquivo M3U
    if (!m3uContent.includes('#EXTM3U') && !m3uContent.includes('#EXTINF')) {
      return res.status(400).json({
        error: 'Arquivo inválido',
        message: 'O arquivo não parece ser um M3U válido'
      });
    }

    // Processar e limpar conteúdo M3U
    const processedContent = processM3UContent(m3uContent, decodedUrl);

    // Armazenar no cache
    cache.set(decodedUrl, {
      data: processedContent,
      expiry: Date.now() + CACHE_TTL,
      timestamp: new Date().toISOString()
    });

    // Headers de resposta
    res.set({
      'Content-Type': 'audio/mpegurl',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=300',
      'X-Cache': 'MISS',
      'X-Content-Length': processedContent.length.toString(),
      'X-Channels-Count': (processedContent.match(/#EXTINF/g) || []).length.toString()
    });

    console.log(`Sucesso: ${processedContent.length} bytes, ${(processedContent.match(/#EXTINF/g) || []).length} canais`);
    res.send(processedContent);

  } catch (error) {
    console.error('Erro no proxy:', error.message);
    
    let errorMessage = 'Erro interno do servidor';
    let statusCode = 500;

    if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      errorMessage = 'URL não encontrada ou inacessível';
      statusCode = 404;
    } else if (error.code === 'ETIMEDOUT' || error.message.includes('timeout')) {
      errorMessage = 'Timeout na requisição - servidor muito lento';
      statusCode = 408;
    } else if (error.message.includes('HTTP')) {
      errorMessage = error.message;
      statusCode = 502;
    }

    res.status(statusCode).json({
      error: 'Erro no proxy',
      message: errorMessage,
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Função para processar e otimizar conteúdo M3U
function processM3UContent(content, baseUrl) {
  const lines = content.split('\n').map(line => line.trim()).filter(line => line);
  const processedLines = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Manter cabeçalho M3U
    if (line.startsWith('#EXTM3U')) {
      processedLines.push(line);
      continue;
    }
    
    // Processar linhas EXTINF
    if (line.startsWith('#EXTINF:')) {
      // Limpar e otimizar atributos
      let processedLine = line
        .replace(/tvg-logo="([^"]*)"/, (match, logo) => {
          // Resolver URLs relativas para absolutas
          if (logo && !logo.startsWith('http') && !logo.startsWith('data:')) {
            try {
              const absoluteUrl = new URL(logo, baseUrl).href;
              return `tvg-logo="${absoluteUrl}"`;
            } catch {
              return match;
            }
          }
          return match;
        });
      
      processedLines.push(processedLine);
      continue;
    }
    
    // Processar URLs de stream
    if (line.startsWith('http') || line.startsWith('rtmp') || line.startsWith('rtsp')) {
      processedLines.push(line);
      continue;
    }
    
    // Manter outras linhas de metadados
    if (line.startsWith('#')) {
      processedLines.push(line);
    }
  }
  
  return processedLines.join('\n');
}

// Status do servidor e cache
app.get('/status', (req, res) => {
  const cacheStats = {
    entries: cache.size,
    memoryUsage: process.memoryUsage(),
    uptime: process.uptime(),
    requests: req.app.locals.requestCount || 0
  };
  
  res.json({
    status: 'online',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    cache: cacheStats,
    endpoints: {
      proxy: '/proxy?url=<encoded_m3u_url>',
      status: '/status',
      health: '/health'
    }
  });
});

// Health check para monitoramento
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Limpar cache manualmente
app.post('/clear-cache', (req, res) => {
  const entriesBefore = cache.size;
  cache.clear();
  res.json({
    message: 'Cache limpo com sucesso',
    entriesRemoved: entriesBefore,
    timestamp: new Date().toISOString()
  });
});

// Servir arquivos estáticos do frontend (se existir)
app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'dist', 'index.html');
  if (require('fs').existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).json({
      error: 'Não encontrado',
      message: 'Frontend não encontrado. Execute npm run build primeiro.',
      availableEndpoints: ['/proxy', '/status', '/health']
    });
  }
});

// Middleware de contagem de requisições
app.use((req, res, next) => {
  req.app.locals.requestCount = (req.app.locals.requestCount || 0) + 1;
  next();
});

// Tratamento de erros global
app.use((err, req, res, next) => {
  console.error('Erro global:', err);
  res.status(500).json({
    error: 'Erro interno do servidor',
    message: 'Algo deu errado no servidor proxy',
    timestamp: new Date().toISOString()
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
🚀 Servidor Proxy IPTV iniciado com sucesso!

📡 URL: http://localhost:${PORT}
🔧 Proxy: http://localhost:${PORT}/proxy?url=<encoded_m3u_url>
📊 Status: http://localhost:${PORT}/status
💚 Health: http://localhost:${PORT}/health

🎬 Exemplo de uso:
   http://localhost:${PORT}/proxy?url=${encodeURIComponent('https://rmjconcept.com/lista.m3u')}

⚡ Cache TTL: ${CACHE_TTL / 1000}s
🕒 Timestamp: ${new Date().toISOString()}
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Recebido SIGTERM, encerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('Recebido SIGINT, encerrando servidor...');
  process.exit(0);
});

module.exports = app;