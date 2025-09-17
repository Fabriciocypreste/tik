const { parseM3UContent, categorizeChannel, isValidStreamUrl } = require('../utils/m3u-parser-test');

// Mock data para testes
const validM3U = `#EXTM3U
#EXTINF:-1 tvg-logo="https://example.com/logo1.png" group-title="Movies",Canal Filme 1
http://example.com/stream1.m3u8
#EXTINF:-1 tvg-logo="https://example.com/logo2.png" group-title="Sports",Canal Esporte 1
http://example.com/stream2.m3u8
#EXTINF:-1 tvg-id="news1" tvg-logo="https://example.com/logo3.png" group-title="News",Canal Notícias 1
http://example.com/stream3.m3u8`;

const invalidM3U = `Não é um arquivo M3U válido
http://example.com/stream.m3u8`;

const malformedM3U = `#EXTM3U
#EXTINF:-1 tvg-logo="broken" group-title="Test"
http://example.com/stream.m3u8`;

describe('M3U Parser', () => {
  describe('parseM3UContent', () => {
    test('deve parsear arquivo M3U válido corretamente', () => {
      const channels = parseM3UContent(validM3U);
      
      expect(channels).toHaveLength(3);
      expect(channels[0]).toMatchObject({
        name: 'Canal Filme 1',
        url: 'http://example.com/stream1.m3u8',
        logo: 'https://example.com/logo1.png',
        category: 'Filmes'
      });
    });

    test('deve rejeitar arquivo não-M3U', () => {
      expect(() => parseM3UContent(invalidM3U)).toThrow('Arquivo não é um M3U válido');
    });

    test('deve lidar com M3U malformado graciosamente', () => {
      const channels = parseM3UContent(malformedM3U);
      
      expect(channels).toHaveLength(1);
      expect(channels[0].name).toBeDefined();
      expect(channels[0].url).toBe('http://example.com/stream.m3u8');
    });

    test('deve gerar IDs únicos para cada canal', () => {
      const channels = parseM3UContent(validM3U);
      const ids = channels.map(ch => ch.id);
      const uniqueIds = [...new Set(ids)];
      
      expect(ids).toHaveLength(uniqueIds.length);
    });

    test('deve gerar logos fallback quando necessário', () => {
      const m3uWithoutLogos = `#EXTM3U
#EXTINF:-1 group-title="Test",Canal Sem Logo
http://example.com/stream.m3u8`;

      const channels = parseM3UContent(m3uWithoutLogos);
      
      expect(channels[0].logo).toContain('readdy.ai/api/search-image');
    });
  });

  describe('categorizeChannel', () => {
    test('deve categorizar por grupo corretamente', () => {
      expect(categorizeChannel('Canal Test', 'Movies')).toBe('Filmes');
      expect(categorizeChannel('Canal Test', 'Sports')).toBe('Esportes');
      expect(categorizeChannel('Canal Test', 'News')).toBe('Notícias');
    });

    test('deve categorizar por nome do canal', () => {
      expect(categorizeChannel('Globo HD', '')).toBe('Canais Abertos');
      expect(categorizeChannel('ESPN Brasil', '')).toBe('Esportes');
      expect(categorizeChannel('CNN Internacional', '')).toBe('Notícias');
    });

    test('deve detectar filmes por padrões', () => {
      expect(categorizeChannel('Filme Ação 2023', '')).toBe('Filmes');
      expect(categorizeChannel('Cinema Premium', '')).toBe('Filmes');
    });

    test('deve usar categoria padrão quando não conseguir categorizar', () => {
      expect(categorizeChannel('Canal Desconhecido', '')).toBe('Canais de TV');
    });
  });

  describe('isValidStreamUrl', () => {
    test('deve validar URLs HTTP/HTTPS', () => {
      expect(isValidStreamUrl('http://example.com/stream.m3u8')).toBe(true);
      expect(isValidStreamUrl('https://example.com/stream.m3u8')).toBe(true);
    });

    test('deve validar URLs RTMP/RTSP', () => {
      expect(isValidStreamUrl('rtmp://example.com/live/stream')).toBe(true);
      expect(isValidStreamUrl('rtsp://example.com/stream')).toBe(true);
    });

    test('deve rejeitar URLs inválidas', () => {
      expect(isValidStreamUrl('ftp://example.com/stream.m3u8')).toBe(false);
      expect(isValidStreamUrl('invalid-url')).toBe(false);
      expect(isValidStreamUrl('')).toBe(false);
    });
  });

  describe('Performance Tests', () => {
    test('deve processar arquivo grande em tempo razoável', () => {
      // Gerar M3U com 1000 canais
      const largeM3U = generateLargeM3U(1000);
      
      const startTime = Date.now();
      const channels = parseM3UContent(largeM3U);
      const endTime = Date.now();
      
      expect(channels).toHaveLength(1000);
      expect(endTime - startTime).toBeLessThan(5000); // Menos de 5 segundos
    });

    test('deve lidar com caracteres especiais', () => {
      const m3uWithSpecialChars = `#EXTM3U
#EXTINF:-1 tvg-logo="https://example.com/logo.png" group-title="Português",Canal Açaí & Çedilha
http://example.com/stream.m3u8`;

      const channels = parseM3UContent(m3uWithSpecialChars);
      
      expect(channels[0].name).toBe('Canal Açaí & Çedilha');
      expect(channels[0].category).toBeDefined();
    });
  });

  describe('Edge Cases', () => {
    test('deve lidar com arquivo vazio', () => {
      expect(() => parseM3UContent('')).toThrow();
    });

    test('deve lidar com URLs duplicadas', () => {
      const m3uWithDuplicates = `#EXTM3U
#EXTINF:-1 group-title="Test",Canal 1
http://example.com/stream.m3u8
#EXTINF:-1 group-title="Test",Canal 2
http://example.com/stream.m3u8`;

      const channels = parseM3UContent(m3uWithDuplicates);
      
      expect(channels).toHaveLength(2); // Mantém duplicatas por design
    });

    test('deve processar M3U sem cabeçalho', () => {
      const m3uWithoutHeader = `#EXTINF:-1 group-title="Test",Canal Test
http://example.com/stream.m3u8`;

      const channels = parseM3UContent(m3uWithoutHeader);
      
      expect(channels).toHaveLength(1);
    });
  });
});

// Utilitários para testes
function generateLargeM3U(count) {
  const lines = ['#EXTM3U'];
  
  for (let i = 1; i <= count; i++) {
    lines.push(`#EXTINF:-1 tvg-logo="https://example.com/logo${i}.png" group-title="Category${i % 10}",Canal ${i}`);
    lines.push(`http://example.com/stream${i}.m3u8`);
  }
  
  return lines.join('\n');
}

module.exports = {
  generateLargeM3U
};