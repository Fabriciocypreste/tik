
import { useState } from 'react';

interface FontConfig {
  primaryFont: string;
  secondaryFont: string;
  fontSize: {
    small: string;
    medium: string;
    large: string;
    xlarge: string;
  };
  fontWeight: {
    normal: string;
    bold: string;
    extraBold: string;
  };
  lineHeight: string;
  letterSpacing: string;
}

export default function FontSettings() {
  const [fontConfig, setFontConfig] = useState<FontConfig>({
    primaryFont: 'Inter',
    secondaryFont: 'Roboto',
    fontSize: {
      small: '14px',
      medium: '16px',
      large: '20px',
      xlarge: '32px'
    },
    fontWeight: {
      normal: '400',
      bold: '600',
      extraBold: '800'
    },
    lineHeight: '1.5',
    letterSpacing: '0px'
  });

  const [customFontUrl, setCustomFontUrl] = useState('');
  const [previewText, setPreviewText] = useState('La Casa de Papel - O maior assalto da história está prestes a começar');

  const googleFonts = [
    { name: 'Inter', category: 'Sans-serif' },
    { name: 'Roboto', category: 'Sans-serif' },
    { name: 'Open Sans', category: 'Sans-serif' },
    { name: 'Lato', category: 'Sans-serif' },
    { name: 'Montserrat', category: 'Sans-serif' },
    { name: 'Poppins', category: 'Sans-serif' },
    { name: 'Source Sans Pro', category: 'Sans-serif' },
    { name: 'Oswald', category: 'Sans-serif' },
    { name: 'Raleway', category: 'Sans-serif' },
    { name: 'Ubuntu', category: 'Sans-serif' },
    { name: 'Nunito', category: 'Sans-serif' },
    { name: 'Playfair Display', category: 'Serif' },
    { name: 'Merriweather', category: 'Serif' },
    { name: 'Lora', category: 'Serif' },
    { name: 'PT Serif', category: 'Serif' },
    { name: 'Crimson Text', category: 'Serif' },
    { name: 'Fira Code', category: 'Monospace' },
    { name: 'Source Code Pro', category: 'Monospace' },
    { name: 'JetBrains Mono', category: 'Monospace' }
  ];

  const predefinedConfigs = [
    {
      name: 'Netflix Moderno',
      config: {
        primaryFont: 'Inter',
        secondaryFont: 'Roboto',
        fontSize: {
          small: '14px',
          medium: '16px',
          large: '24px',
          xlarge: '36px'
        },
        fontWeight: {
          normal: '400',
          bold: '600',
          extraBold: '700'
        },
        lineHeight: '1.4',
        letterSpacing: '-0.5px'
      }
    },
    {
      name: 'Elegante',
      config: {
        primaryFont: 'Playfair Display',
        secondaryFont: 'Lato',
        fontSize: {
          small: '14px',
          medium: '17px',
          large: '28px',
          xlarge: '42px'
        },
        fontWeight: {
          normal: '400',
          bold: '600',
          extraBold: '700'
        },
        lineHeight: '1.6',
        letterSpacing: '0.5px'
      }
    },
    {
      name: 'Minimalista',
      config: {
        primaryFont: 'Montserrat',
        secondaryFont: 'Open Sans',
        fontSize: {
          small: '13px',
          medium: '15px',
          large: '22px',
          xlarge: '32px'
        },
        fontWeight: {
          normal: '300',
          bold: '500',
          extraBold: '600'
        },
        lineHeight: '1.5',
        letterSpacing: '0.25px'
      }
    },
    {
      name: 'Impactante',
      config: {
        primaryFont: 'Oswald',
        secondaryFont: 'Source Sans Pro',
        fontSize: {
          small: '14px',
          medium: '18px',
          large: '26px',
          xlarge: '40px'
        },
        fontWeight: {
          normal: '400',
          bold: '600',
          extraBold: '800'
        },
        lineHeight: '1.3',
        letterSpacing: '1px'
      }
    }
  ];

  const handleConfigChange = (section: string, field: string, value: string) => {
    setFontConfig(prev => ({
      ...prev,
      [section]: typeof prev[section as keyof FontConfig] === 'object' 
        ? { ...(prev[section as keyof FontConfig] as any), [field]: value }
        : value
    }));
  };

  const applyPredefinedConfig = (config: any) => {
    setFontConfig({ ...fontConfig, ...config });
  };

  const loadCustomFont = () => {
    if (customFontUrl) {
      const link = document.createElement('link');
      link.href = customFontUrl;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
  };

  const saveFontConfig = () => {
    localStorage.setItem('iptv-font-config', JSON.stringify(fontConfig));
    alert('Configurações de fonte salvas com sucesso!');
  };

  const resetFontConfig = () => {
    const defaultConfig = predefinedConfigs[0].config;
    setFontConfig({ ...fontConfig, ...defaultConfig });
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Configurações de Fontes</h2>
        <button
          onClick={saveFontConfig}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-save-line mr-2"></i>
          Salvar Configurações
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Configurações */}
        <div className="space-y-6">
          {/* Configurações Predefinidas */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Estilos Predefinidos</h3>
            <div className="grid grid-cols-1 gap-3">
              {predefinedConfigs.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => applyPredefinedConfig(preset.config)}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors cursor-pointer text-left"
                >
                  <div>
                    <div className="font-medium text-gray-900" style={{ fontFamily: preset.config.primaryFont }}>
                      {preset.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {preset.config.primaryFont} + {preset.config.secondaryFont}
                    </div>
                  </div>
                  <i className="ri-arrow-right-line text-gray-400"></i>
                </button>
              ))}
            </div>
          </div>

          {/* Seleção de Fontes */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Fontes Principais</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Fonte Primária (Títulos)</label>
                <select
                  value={fontConfig.primaryFont}
                  onChange={(e) => handleConfigChange('primaryFont', '', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent pr-8"
                >
                  {googleFonts.map((font) => (
                    <option key={font.name} value={font.name} style={{ fontFamily: font.name }}>
                      {font.name} ({font.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Fonte Secundária (Textos)</label>
                <select
                  value={fontConfig.secondaryFont}
                  onChange={(e) => handleConfigChange('secondaryFont', '', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent pr-8"
                >
                  {googleFonts.map((font) => (
                    <option key={font.name} value={font.name} style={{ fontFamily: font.name }}>
                      {font.name} ({font.category})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Tamanhos de Fonte */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tamanhos de Fonte</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pequeno</label>
                <input
                  type="text"
                  value={fontConfig.fontSize.small}
                  onChange={(e) => handleConfigChange('fontSize', 'small', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="14px"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Médio</label>
                <input
                  type="text"
                  value={fontConfig.fontSize.medium}
                  onChange={(e) => handleConfigChange('fontSize', 'medium', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="16px"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Grande</label>
                <input
                  type="text"
                  value={fontConfig.fontSize.large}
                  onChange={(e) => handleConfigChange('fontSize', 'large', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="20px"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Extra Grande</label>
                <input
                  type="text"
                  value={fontConfig.fontSize.xlarge}
                  onChange={(e) => handleConfigChange('fontSize', 'xlarge', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="32px"
                />
              </div>
            </div>
          </div>

          {/* Pesos da Fonte */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pesos da Fonte</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Normal</label>
                <select
                  value={fontConfig.fontWeight.normal}
                  onChange={(e) => handleConfigChange('fontWeight', 'normal', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent pr-8"
                >
                  <option value="300">300 (Light)</option>
                  <option value="400">400 (Normal)</option>
                  <option value="500">500 (Medium)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Negrito</label>
                <select
                  value={fontConfig.fontWeight.bold}
                  onChange={(e) => handleConfigChange('fontWeight', 'bold', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent pr-8"
                >
                  <option value="500">500 (Medium)</option>
                  <option value="600">600 (Semi Bold)</option>
                  <option value="700">700 (Bold)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Extra Negrito</label>
                <select
                  value={fontConfig.fontWeight.extraBold}
                  onChange={(e) => handleConfigChange('fontWeight', 'extraBold', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent pr-8"
                >
                  <option value="700">700 (Bold)</option>
                  <option value="800">800 (Extra Bold)</option>
                  <option value="900">900 (Black)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Configurações Avançadas */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Configurações Avançadas</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Altura da Linha</label>
                <input
                  type="text"
                  value={fontConfig.lineHeight}
                  onChange={(e) => handleConfigChange('lineHeight', '', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="1.5"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Espaçamento entre Letras</label>
                <input
                  type="text"
                  value={fontConfig.letterSpacing}
                  onChange={(e) => handleConfigChange('letterSpacing', '', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="0px"
                />
              </div>
            </div>
          </div>

          {/* Fonte Customizada */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Fonte Customizada</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">URL Google Fonts</label>
                <input
                  type="url"
                  value={customFontUrl}
                  onChange={(e) => setCustomFontUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="https://fonts.googleapis.com/css2?family=..."
                />
              </div>
              <button
                onClick={loadCustomFont}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-download-line mr-2"></i>
                Carregar Fonte Customizada
              </button>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={resetFontConfig}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-refresh-line mr-2"></i>
              Resetar para Padrão
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Preview das Fontes</h3>
            
            {/* Texto de Preview Personalizado */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Texto para Preview</label>
              <textarea
                value={previewText}
                onChange={(e) => setPreviewText(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                maxLength={200}
              />
              <div className="text-right text-xs text-gray-500 mt-1">
                {previewText.length}/200 caracteres
              </div>
            </div>

            <div className="bg-black text-white p-6 rounded-lg space-y-6">
              {/* Extra Grande - Título Principal */}
              <div>
                <div className="text-xs text-gray-400 mb-1">Extra Grande (Título Principal)</div>
                <div 
                  style={{ 
                    fontFamily: fontConfig.primaryFont,
                    fontSize: fontConfig.fontSize.xlarge,
                    fontWeight: fontConfig.fontWeight.extraBold,
                    lineHeight: fontConfig.lineHeight,
                    letterSpacing: fontConfig.letterSpacing
                  }}
                >
                  {previewText.split(' ').slice(0, 4).join(' ')}
                </div>
              </div>

              {/* Grande - Subtítulo */}
              <div>
                <div className="text-xs text-gray-400 mb-1">Grande (Subtítulo)</div>
                <div 
                  style={{ 
                    fontFamily: fontConfig.primaryFont,
                    fontSize: fontConfig.fontSize.large,
                    fontWeight: fontConfig.fontWeight.bold,
                    lineHeight: fontConfig.lineHeight,
                    letterSpacing: fontConfig.letterSpacing
                  }}
                >
                  NETFLIX SÉRIE ORIGINAL
                </div>
              </div>

              {/* Médio - Descrição */}
              <div>
                <div className="text-xs text-gray-400 mb-1">Médio (Descrição)</div>
                <div 
                  style={{ 
                    fontFamily: fontConfig.secondaryFont,
                    fontSize: fontConfig.fontSize.medium,
                    fontWeight: fontConfig.fontWeight.normal,
                    lineHeight: fontConfig.lineHeight,
                    letterSpacing: fontConfig.letterSpacing
                  }}
                >
                  {previewText}
                </div>
              </div>

              {/* Pequeno - Metadados */}
              <div>
                <div className="text-xs text-gray-400 mb-1">Pequeno (Metadados)</div>
                <div className="flex items-center space-x-4">
                  <span 
                    className="text-green-500"
                    style={{ 
                      fontFamily: fontConfig.secondaryFont,
                      fontSize: fontConfig.fontSize.small,
                      fontWeight: fontConfig.fontWeight.bold,
                      lineHeight: fontConfig.lineHeight,
                      letterSpacing: fontConfig.letterSpacing
                    }}
                  >
                    97% relevante
                  </span>
                  <span 
                    style={{ 
                      fontFamily: fontConfig.secondaryFont,
                      fontSize: fontConfig.fontSize.small,
                      fontWeight: fontConfig.fontWeight.normal,
                      lineHeight: fontConfig.lineHeight,
                      letterSpacing: fontConfig.letterSpacing
                    }}
                  >
                    2021
                  </span>
                  <span 
                    className="border border-gray-400 px-2 py-1"
                    style={{ 
                      fontFamily: fontConfig.secondaryFont,
                      fontSize: fontConfig.fontSize.small,
                      fontWeight: fontConfig.fontWeight.normal,
                      lineHeight: fontConfig.lineHeight,
                      letterSpacing: fontConfig.letterSpacing
                    }}
                  >
                    16
                  </span>
                </div>
              </div>

              {/* Botões */}
              <div className="flex space-x-3 pt-4">
                <button 
                  className="bg-white text-black px-6 py-3 rounded"
                  style={{ 
                    fontFamily: fontConfig.primaryFont,
                    fontSize: fontConfig.fontSize.medium,
                    fontWeight: fontConfig.fontWeight.bold,
                    letterSpacing: fontConfig.letterSpacing
                  }}
                >
                  Assistir
                </button>
                <button 
                  className="bg-gray-600 text-white px-6 py-3 rounded"
                  style={{ 
                    fontFamily: fontConfig.primaryFont,
                    fontSize: fontConfig.fontSize.medium,
                    fontWeight: fontConfig.fontWeight.bold,
                    letterSpacing: fontConfig.letterSpacing
                  }}
                >
                  Mais informações
                </button>
              </div>
            </div>
          </div>

          {/* Informações sobre as Fontes */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações das Fontes</h3>
            <div className="space-y-3">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="font-medium text-gray-900 mb-2">Fonte Primária: {fontConfig.primaryFont}</div>
                <div className="text-sm text-gray-600">
                  Usada para títulos, cabeçalhos e elementos de destaque
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="font-medium text-gray-900 mb-2">Fonte Secundária: {fontConfig.secondaryFont}</div>
                <div className="text-sm text-gray-600">
                  Usada para textos, descrições e conteúdo geral
                </div>
              </div>
            </div>
          </div>

          {/* CSS Gerado */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">CSS Gerado</h3>
            <div className="bg-gray-900 text-green-400 p-4 rounded-lg text-xs font-mono overflow-x-auto">
              <pre>{`@import url('https://fonts.googleapis.com/css2?family=${fontConfig.primaryFont.replace(' ', '+')}:wght@${fontConfig.fontWeight.normal};${fontConfig.fontWeight.bold};${fontConfig.fontWeight.extraBold}&family=${fontConfig.secondaryFont.replace(' ', '+')}:wght@${fontConfig.fontWeight.normal};${fontConfig.fontWeight.bold}&display=swap');

:root {
  --font-primary: '${fontConfig.primaryFont}', sans-serif;
  --font-secondary: '${fontConfig.secondaryFont}', sans-serif;
  --font-size-sm: ${fontConfig.fontSize.small};
  --font-size-md: ${fontConfig.fontSize.medium};
  --font-size-lg: ${fontConfig.fontSize.large};
  --font-size-xl: ${fontConfig.fontSize.xlarge};
  --font-weight-normal: ${fontConfig.fontWeight.normal};
  --font-weight-bold: ${fontConfig.fontWeight.bold};
  --font-weight-extra-bold: ${fontConfig.fontWeight.extraBold};
  --line-height: ${fontConfig.lineHeight};
  --letter-spacing: ${fontConfig.letterSpacing};
}`}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
