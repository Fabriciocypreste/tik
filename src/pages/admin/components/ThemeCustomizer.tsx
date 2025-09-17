
import { useState } from 'react';

interface VisualSettings {
  logo: string;
  appName: string;
  favicon: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
}

interface ContentSettings {
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  featuredCategories: string[];
  autoPlayTrailers: boolean;
  showRatings: boolean;
  contentPerRow: number;
}

export default function ThemeCustomizer() {
  const [activeTab, setActiveTab] = useState('visual');
  
  const [visualSettings, setVisualSettings] = useState<VisualSettings>({
    logo: '',
    appName: 'TikTV',
    favicon: '',
    primaryColor: '#E50914',
    secondaryColor: '#221F1F',
    backgroundColor: '#000000',
    textColor: '#FFFFFF',
    accentColor: '#B9090B'
  });

  const [contentSettings, setContentSettings] = useState<ContentSettings>({
    heroTitle: 'La Casa de Papel',
    heroSubtitle: 'NETFLIX SÉRIE ORIGINAL',
    heroDescription: 'Um grupo de ladrões únicos assault a Casa da Moeda Real da Espanha em um dos roubos mais ousados da história.',
    featuredCategories: ['Filmes em Alta', 'Séries Populares', 'Documentários'],
    autoPlayTrailers: true,
    showRatings: true,
    contentPerRow: 6
  });

  const tabs = [
    { id: 'visual', name: 'Identidade Visual', icon: 'ri-brush-line' },
    { id: 'content', name: 'Conteúdo', icon: 'ri-file-text-line' },
    { id: 'layout', name: 'Layout', icon: 'ri-layout-grid-line' },
    { id: 'advanced', name: 'Avançado', icon: 'ri-settings-3-line' }
  ];

  const predefinedThemes = [
    {
      name: 'Netflix',
      colors: { primary: '#E50914', secondary: '#221F1F', background: '#000000', text: '#FFFFFF', accent: '#B9090B' }
    },
    {
      name: 'Prime Video',
      colors: { primary: '#00A8E1', secondary: '#232F3E', background: '#0F1419', text: '#FFFFFF', accent: '#00D4FF' }
    },
    {
      name: 'Disney+',
      colors: { primary: '#113CCF', secondary: '#1A1D29', background: '#040714', text: '#F9F9F9', accent: '#0063E5' }
    },
    {
      name: 'HBO Max',
      colors: { primary: '#673AB7', secondary: '#1E1E1E', background: '#0E0E0E', text: '#FFFFFF', accent: '#9C27B0' }
    }
  ];

  const applyTheme = (theme: any) => {
    setVisualSettings({
      ...visualSettings,
      primaryColor: theme.colors.primary,
      secondaryColor: theme.colors.secondary,
      backgroundColor: theme.colors.background,
      textColor: theme.colors.text,
      accentColor: theme.colors.accent
    });
  };

  const handleLogoUpload = (type: 'logo' | 'favicon') => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          setVisualSettings({
            ...visualSettings,
            [type]: result
          });
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const saveSettings = () => {
    localStorage.setItem('iptv-visual-settings', JSON.stringify(visualSettings));
    localStorage.setItem('iptv-content-settings', JSON.stringify(contentSettings));
    alert('Configurações salvas com sucesso!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Personalização de Tema</h2>
          <p className="text-gray-600">Configure a aparência e conteúdo da sua plataforma</p>
        </div>
        <button
          onClick={saveSettings}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-save-line mr-2"></i>
          Salvar Configurações
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-4 border-b-2 font-medium text-sm whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-red-500 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <i className={`${tab.icon} mr-2`}></i>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Visual Identity Tab */}
          {activeTab === 'visual' && (
            <div className="space-y-8">
              {/* Predefined Themes */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Temas Predefinidos</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {predefinedThemes.map((theme, index) => (
                    <button
                      key={index}
                      onClick={() => applyTheme(theme)}
                      className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors cursor-pointer text-left"
                    >
                      <div className="flex items-center space-x-2 mb-3">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: theme.colors.primary }}
                        ></div>
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: theme.colors.background }}
                        ></div>
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: theme.colors.accent }}
                        ></div>
                      </div>
                      <span className="font-medium text-gray-900">{theme.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Logo and Branding */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Logo e Identidade</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nome do App</label>
                    <input
                      type="text"
                      value={visualSettings.appName}
                      onChange={(e) => setVisualSettings({ ...visualSettings, appName: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      placeholder="Ex: MeuIPTV"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Logo Principal</label>
                    <div className="flex items-center space-x-3">
                      {visualSettings.logo && (
                        <img src={visualSettings.logo} alt="Logo" className="w-12 h-12 object-contain rounded-lg border" />
                      )}
                      <button
                        onClick={() => handleLogoUpload('logo')}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-upload-line mr-2"></i>
                        Escolher Arquivo
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Favicon</label>
                    <div className="flex items-center space-x-3">
                      {visualSettings.favicon && (
                        <img src={visualSettings.favicon} alt="Favicon" className="w-8 h-8 object-contain rounded border" />
                      )}
                      <button
                        onClick={() => handleLogoUpload('favicon')}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-upload-line mr-2"></i>
                        Escolher Ícone
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Color Customization */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Cores Personalizadas</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { key: 'primaryColor', label: 'Cor Primária', description: 'Cor principal da marca' },
                    { key: 'secondaryColor', label: 'Cor Secundária', description: 'Cor de apoio' },
                    { key: 'backgroundColor', label: 'Fundo', description: 'Cor de fundo principal' },
                    { key: 'textColor', label: 'Texto', description: 'Cor do texto principal' },
                    { key: 'accentColor', label: 'Destaque', description: 'Cor para elementos de destaque' }
                  ].map((color) => (
                    <div key={color.key} className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">{color.label}</label>
                      <div className="flex items-center space-x-3">
                        <input
                          type="color"
                          value={visualSettings[color.key as keyof VisualSettings] as string}
                          onChange={(e) => setVisualSettings({ 
                            ...visualSettings, 
                            [color.key]: e.target.value 
                          })}
                          className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={visualSettings[color.key as keyof VisualSettings] as string}
                          onChange={(e) => setVisualSettings({ 
                            ...visualSettings, 
                            [color.key]: e.target.value 
                          })}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm font-mono"
                        />
                      </div>
                      <p className="text-xs text-gray-500">{color.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Preview</h3>
                <div 
                  className="rounded-lg p-6 border"
                  style={{ 
                    backgroundColor: visualSettings.backgroundColor,
                    color: visualSettings.textColor,
                    borderColor: visualSettings.secondaryColor
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      {visualSettings.logo ? (
                        <img src={visualSettings.logo} alt="Logo" className="w-8 h-8 object-contain" />
                      ) : (
                        <div 
                          className="w-8 h-8 rounded flex items-center justify-center text-white font-bold text-sm"
                          style={{ backgroundColor: visualSettings.primaryColor }}
                        >
                          {visualSettings.appName.charAt(0) || 'T'}
                        </div>
                      )}
                      <span className="font-bold text-xl">{visualSettings.appName}</span>
                    </div>
                    <div className="flex space-x-2">
                      <div 
                        className="w-8 h-8 rounded"
                        style={{ backgroundColor: visualSettings.primaryColor }}
                      ></div>
                      <div 
                        className="w-8 h-8 rounded"
                        style={{ backgroundColor: visualSettings.accentColor }}
                      ></div>
                    </div>
                  </div>
                  
                  <div 
                    className="p-4 rounded-lg mb-4"
                    style={{ backgroundColor: visualSettings.secondaryColor }}
                  >
                    <h2 className="text-xl font-bold mb-2">Conteúdo em Destaque</h2>
                    <p className="text-sm opacity-75">Preview da sua plataforma personalizada</p>
                    <button 
                      className="mt-3 px-4 py-2 rounded font-medium text-sm"
                      style={{ 
                        backgroundColor: visualSettings.primaryColor,
                        color: visualSettings.backgroundColor 
                      }}
                    >
                      Assistir Agora
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Content Tab */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Conteúdo da Página Principal</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Título do Banner Principal</label>
                    <input
                      type="text"
                      value={contentSettings.heroTitle}
                      onChange={(e) => setContentSettings({ ...contentSettings, heroTitle: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Subtítulo</label>
                    <input
                      type="text"
                      value={contentSettings.heroSubtitle}
                      onChange={(e) => setContentSettings({ ...contentSettings, heroSubtitle: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Descrição</label>
                    <textarea
                      value={contentSettings.heroDescription}
                      onChange={(e) => setContentSettings({ ...contentSettings, heroDescription: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      maxLength={500}
                    />
                    <div className="text-right text-xs text-gray-500 mt-1">
                      {contentSettings.heroDescription.length}/500 caracteres
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Configurações de Exibição</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Conteúdo por Linha</label>
                    <select
                      value={contentSettings.contentPerRow}
                      onChange={(e) => setContentSettings({ ...contentSettings, contentPerRow: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent pr-8"
                    >
                      <option value={4}>4 itens por linha</option>
                      <option value={5}>5 itens por linha</option>
                      <option value={6}>6 itens por linha</option>
                      <option value={7}>7 itens por linha</option>
                      <option value={8}>8 itens por linha</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={contentSettings.autoPlayTrailers}
                        onChange={(e) => setContentSettings({ ...contentSettings, autoPlayTrailers: e.target.checked })}
                        className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Reproduzir trailers automaticamente</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={contentSettings.showRatings}
                        onChange={(e) => setContentSettings({ ...contentSettings, showRatings: e.target.checked })}
                        className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Mostrar avaliações</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Layout Tab */}
          {activeTab === 'layout' && (
            <div className="space-y-6">
              <div className="text-center py-12">
                <i className="ri-layout-grid-line text-6xl text-gray-400 mb-4"></i>
                <p className="text-gray-500">Configurações de layout em breve</p>
              </div>
            </div>
          )}

          {/* Advanced Tab */}
          {activeTab === 'advanced' && (
            <div className="space-y-6">
              <div className="text-center py-12">
                <i className="ri-settings-3-line text-6xl text-gray-400 mb-4"></i>
                <p className="text-gray-500">Configurações avançadas em breve</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
