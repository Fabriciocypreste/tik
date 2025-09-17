import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface ThemeConfig {
  id: string;
  name: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  background_gradient: string;
  text_color: string;
  logo_url: string;
  favicon_url: string;
  font_family: string;
  border_radius: string;
  button_style: string;
  card_style: string;
  active: boolean;
  created_at: string;
}

export default function ThemeSettings() {
  const [themes, setThemes] = useState<ThemeConfig[]>([]);
  const [currentTheme, setCurrentTheme] = useState<ThemeConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [newTheme, setNewTheme] = useState({
    name: '',
    primary_color: '#dc2626',
    secondary_color: '#991b1b',
    accent_color: '#fbbf24',
    background_gradient: 'from-black via-gray-900 to-red-900',
    text_color: '#ffffff',
    logo_url: '',
    favicon_url: '',
    font_family: 'Inter',
    border_radius: 'rounded-lg',
    button_style: 'solid',
    card_style: 'modern'
  });

  const colorPresets = [
    { name: 'Netflix Red', primary: '#e50914', secondary: '#831010', accent: '#ffd700' },
    { name: 'Prime Blue', primary: '#00a8e1', secondary: '#0f2027', accent: '#ff6b35' },
    { name: 'Disney Plus', primary: '#113ccf', secondary: '#040714', accent: '#f9f9f9' },
    { name: 'Hulu Green', primary: '#1ce783', secondary: '#0b4d26', accent: '#ffffff' },
    { name: 'RMJ Original', primary: '#dc2626', secondary: '#991b1b', accent: '#fbbf24' },
    { name: 'Dark Purple', primary: '#7c2d12', secondary: '#a21caf', accent: '#ea580c' },
    { name: 'Tech Green', primary: '#065f46', secondary: '#064e3b', accent: '#fbbf24' },
    { name: 'Cyber Blue', primary: '#0e7490', secondary: '#155e75', accent: '#f97316' }
  ];

  const themePresets = [
    {
      name: 'RMJ Netflix Style',
      primary_color: '#dc2626',
      secondary_color: '#991b1b', 
      accent_color: '#fbbf24',
      background_gradient: 'from-black via-gray-900 to-red-900',
      font_family: 'Inter',
      button_style: 'solid',
      card_style: 'modern'
    },
    {
      name: 'Prime Video Style',
      primary_color: '#00a8e1',
      secondary_color: '#0f2027',
      accent_color: '#ff6b35',
      background_gradient: 'from-blue-900 via-indigo-900 to-purple-900',
      font_family: 'Roboto',
      button_style: 'gradient',
      card_style: 'glass'
    },
    {
      name: 'Disney Plus Style',
      primary_color: '#113ccf',
      secondary_color: '#040714',
      accent_color: '#f9f9f9',
      background_gradient: 'from-blue-900 via-purple-900 to-indigo-900',
      font_family: 'Poppins',
      button_style: 'gradient',
      card_style: 'glass'
    },
    {
      name: 'Dark Minimalist',
      primary_color: '#374151',
      secondary_color: '#1f2937',
      accent_color: '#10b981',
      background_gradient: 'from-gray-900 via-gray-800 to-gray-900',
      font_family: 'Inter',
      button_style: 'outline',
      card_style: 'minimal'
    }
  ];

  const fontOptions = [
    'Inter', 'Roboto', 'Poppins', 'Montserrat', 'Open Sans', 'Lato', 'Source Sans Pro'
  ];

  const gradientOptions = [
    'from-black via-gray-900 to-red-900',
    'from-gray-900 via-blue-900 to-purple-900',
    'from-blue-900 via-indigo-900 to-purple-900',
    'from-green-900 via-teal-900 to-blue-900',
    'from-red-900 via-orange-900 to-yellow-900',
    'from-purple-900 via-pink-900 to-red-900',
    'from-gray-900 via-gray-800 to-gray-900'
  ];

  useEffect(() => {
    fetchThemes();
  }, []);

  const fetchThemes = async () => {
    try {
      // Fetch from database first
      const { data: dbThemes, error } = await supabase
        .from('site_configuration')
        .select('*')
        .eq('config_type', 'theme')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Convert database format to theme format
      const themes: ThemeConfig[] = dbThemes?.map(config => ({
        id: config.id.toString(),
        name: config.config_key,
        primary_color: config.config_value.primary_color || '#dc2626',
        secondary_color: config.config_value.secondary_color || '#991b1b',
        accent_color: config.config_value.accent_color || '#fbbf24',
        background_gradient: config.config_value.background_gradient || 'from-black via-gray-900 to-red-900',
        text_color: config.config_value.text_color || '#ffffff',
        logo_url: config.config_value.logo_url || '',
        favicon_url: config.config_value.favicon_url || '',
        font_family: config.config_value.font_family || 'Inter',
        border_radius: config.config_value.border_radius || 'rounded-lg',
        button_style: config.config_value.button_style || 'solid',
        card_style: config.config_value.card_style || 'modern',
        active: config.is_active || false,
        created_at: config.created_at
      })) || [];

      // If no themes in database, create default ones
      if (themes.length === 0) {
        await createDefaultThemes();
        return;
      }

      setThemes(themes);
      setCurrentTheme(themes.find(t => t.active) || themes[0]);
    } catch (error) {
      console.error('Erro ao buscar temas:', error);
      // Create default themes on error
      await createDefaultThemes();
    } finally {
      setLoading(false);
    }
  };

  const createDefaultThemes = async () => {
    try {
      const defaultThemes = themePresets.map((preset, index) => ({
        config_type: 'theme',
        config_key: preset.name,
        config_value: preset,
        is_active: index === 0, // First theme is active
        description: `Tema ${preset.name} - Paleta de cores personalizável`
      }));

      const { data, error } = await supabase
        .from('site_configuration')
        .insert(defaultThemes)
        .select();

      if (error) throw error;

      // Convert to theme format
      const themes: ThemeConfig[] = data?.map(config => ({
        id: config.id.toString(),
        name: config.config_key,
        ...config.config_value,
        active: config.is_active || false,
        created_at: config.created_at
      })) || [];

      setThemes(themes);
      setCurrentTheme(themes.find(t => t.active) || themes[0]);
    } catch (error) {
      console.error('Erro ao criar temas padrão:', error);
    }
  };

  const handleCreateTheme = async () => {
    try {
      const { data, error } = await supabase
        .from('site_configuration')
        .insert({
          config_type: 'theme',
          config_key: newTheme.name,
          config_value: {
            primary_color: newTheme.primary_color,
            secondary_color: newTheme.secondary_color,
            accent_color: newTheme.accent_color,
            background_gradient: newTheme.background_gradient,
            text_color: newTheme.text_color,
            logo_url: newTheme.logo_url,
            favicon_url: newTheme.favicon_url,
            font_family: newTheme.font_family,
            border_radius: newTheme.border_radius,
            button_style: newTheme.button_style,
            card_style: newTheme.card_style
          },
          is_active: false,
          description: `Tema personalizado ${newTheme.name}`
        })
        .select()
        .single();

      if (error) throw error;

      const theme: ThemeConfig = {
        id: data.id.toString(),
        name: data.config_key,
        ...data.config_value,
        active: data.is_active,
        created_at: data.created_at
      };

      setThemes([...themes, theme]);
      setShowCreateModal(false);
      setNewTheme({
        name: '',
        primary_color: '#dc2626',
        secondary_color: '#991b1b',
        accent_color: '#fbbf24',
        background_gradient: 'from-black via-gray-900 to-red-900',
        text_color: '#ffffff',
        logo_url: '',
        favicon_url: '',
        font_family: 'Inter',
        border_radius: 'rounded-lg',
        button_style: 'solid',
        card_style: 'modern'
      });

      alert('Tema criado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar tema:', error);
      alert('Erro ao criar tema');
    }
  };

  const handleActivateTheme = async (themeId: string) => {
    try {
      // Deactivate all themes
      await supabase
        .from('site_configuration')
        .update({ is_active: false })
        .eq('config_type', 'theme');

      // Activate selected theme
      const { error } = await supabase
        .from('site_configuration')
        .update({ is_active: true })
        .eq('id', parseInt(themeId))
        .eq('config_type', 'theme');

      if (error) throw error;

      // Update local state
      const updatedThemes = themes.map(theme => ({
        ...theme,
        active: theme.id === themeId
      }));
      setThemes(updatedThemes);
      setCurrentTheme(updatedThemes.find(t => t.id === themeId) || null);

      // Apply theme to CSS variables
      applyThemeToCSS(updatedThemes.find(t => t.id === themeId)!);
      
      alert('Tema ativado com sucesso! As mudanças serão aplicadas em toda a plataforma.');
    } catch (error) {
      console.error('Erro ao ativar tema:', error);
      alert('Erro ao ativar tema');
    }
  };

  const applyThemeToCSS = (theme: ThemeConfig) => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', theme.primary_color);
    root.style.setProperty('--secondary-color', theme.secondary_color);
    root.style.setProperty('--accent-color', theme.accent_color);
    root.style.setProperty('--text-color', theme.text_color);
    
    // Apply font family
    document.body.style.fontFamily = theme.font_family;
    
    // Update classes dynamically
    document.body.className = document.body.className.replace(/bg-gradient-to-r from-\S+ via-\S+ to-\S+/, '');
    document.body.classList.add('bg-gradient-to-r', ...theme.background_gradient.split(' '));
  };

  const handleDeleteTheme = async (themeId: string) => {
    if (window.confirm('Tem certeza que deseja deletar este tema?')) {
      try {
        const { error } = await supabase
          .from('site_configuration')
          .delete()
          .eq('id', parseInt(themeId))
          .eq('config_type', 'theme');

        if (error) throw error;

        setThemes(themes.filter(theme => theme.id !== themeId));
        alert('Tema deletado com sucesso!');
      } catch (error) {
        console.error('Erro ao deletar tema:', error);
        alert('Erro ao deletar tema');
      }
    }
  };

  const applyColorPreset = (preset: typeof colorPresets[0]) => {
    setNewTheme({
      ...newTheme,
      primary_color: preset.primary,
      secondary_color: preset.secondary,
      accent_color: preset.accent
    });
  };

  const applyThemePreset = (preset: typeof themePresets[0]) => {
    setNewTheme({
      ...newTheme,
      ...preset
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <i className="ri-loader-4-line animate-spin text-4xl text-white"></i>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Paleta de Cores & Temas</h2>
          <p className="text-gray-300 mt-1">Personalize a aparência da plataforma com um clique</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
              previewMode 
                ? 'bg-orange-600 text-white hover:bg-orange-700' 
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <i className="ri-eye-line mr-2"></i>
            {previewMode ? 'Sair do Preview' : 'Modo Preview'}
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center"
          >
            <i className="ri-add-line mr-2"></i>
            Criar Tema
          </button>
        </div>
      </div>

      {/* Current Theme Info */}
      {currentTheme && (
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Tema Atual: {currentTheme.name}</h3>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded" style={{ backgroundColor: currentTheme.primary_color }}></div>
                  <span className="text-sm text-gray-300">Primária</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded" style={{ backgroundColor: currentTheme.secondary_color }}></div>
                  <span className="text-sm text-gray-300">Secundária</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded" style={{ backgroundColor: currentTheme.accent_color }}></div>
                  <span className="text-sm text-gray-300">Destaque</span>
                </div>
                <span className="text-sm text-gray-300">Fonte: {currentTheme.font_family}</span>
              </div>
            </div>
            <div className="text-right">
              <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm font-medium">ATIVO</span>
            </div>
          </div>
        </div>
      )}

      {/* Quick Color Palette Selector */}
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center">
          <i className="ri-palette-line text-red-500 mr-2"></i>
          Paletas de Cores das Versões Passadas
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {colorPresets.map((preset, index) => (
            <button
              key={index}
              onClick={() => handleActivateTheme(themes.find(t => t.name.includes(preset.name.split(' ')[0]))?.id || themes[0].id)}
              className="group p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all duration-300 cursor-pointer border border-white/10 hover:border-white/20"
            >
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: preset.primary }}></div>
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: preset.secondary }}></div>
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: preset.accent }}></div>
              </div>
              <h4 className="text-white font-medium text-sm group-hover:text-red-400 transition-colors">
                {preset.name}
              </h4>
              <p className="text-gray-400 text-xs mt-1">Clique para aplicar</p>
            </button>
          ))}
        </div>
      </div>

      {/* Themes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {themes.map((theme) => (
          <div key={theme.id} className="bg-white/10 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/20">
            {/* Theme Preview */}
            <div className={`h-32 bg-gradient-to-r ${theme.background_gradient} p-4 relative`}>
              <div className="flex items-center space-x-2 mb-2">
                <div 
                  className="w-8 h-8 rounded"
                  style={{ backgroundColor: theme.primary_color }}
                ></div>
                <div className="flex-1">
                  <div 
                    className="h-2 rounded-full mb-1"
                    style={{ backgroundColor: theme.secondary_color, width: '80%' }}
                  ></div>
                  <div 
                    className="h-2 rounded-full"
                    style={{ backgroundColor: theme.accent_color, width: '60%' }}
                  ></div>
                </div>
              </div>
              
              <div className="absolute bottom-2 right-2">
                {theme.active && (
                  <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded text-xs font-medium">ATIVO</span>
                )}
              </div>
            </div>

            {/* Theme Info */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-bold">{theme.name}</h3>
                <span className="text-xs text-gray-400">{theme.font_family}</span>
              </div>

              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.primary_color }}></div>
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.secondary_color }}></div>
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.accent_color }}></div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs px-2 py-1 bg-blue-500/20 text-blue-300 rounded">{theme.card_style}</span>
                  <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-300 rounded">{theme.button_style}</span>
                </div>
              </div>

              <div className="flex space-x-2">
                {!theme.active && (
                  <button
                    onClick={() => handleActivateTheme(theme.id)}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap text-sm font-medium"
                  >
                    <i className="ri-check-line mr-1"></i>
                    Ativar
                  </button>
                )}
                <button
                  onClick={() => handleDeleteTheme(theme.id)}
                  disabled={theme.active}
                  className="bg-red-500/20 text-red-400 p-2 rounded-lg hover:bg-red-500/30 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i className="ri-delete-bin-line"></i>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Theme Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-4xl my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Criar Novo Tema</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Nome do Tema</label>
                  <input
                    type="text"
                    value={newTheme.name}
                    onChange={(e) => setNewTheme({...newTheme, name: e.target.value})}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                    placeholder="Ex: Meu Tema Personalizado"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Cor Primária</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={newTheme.primary_color}
                        onChange={(e) => setNewTheme({...newTheme, primary_color: e.target.value})}
                        className="w-10 h-10 rounded border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={newTheme.primary_color}
                        onChange={(e) => setNewTheme({...newTheme, primary_color: e.target.value})}
                        className="flex-1 px-2 py-1 bg-white/10 border border-white/20 rounded text-white text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Cor Secundária</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={newTheme.secondary_color}
                        onChange={(e) => setNewTheme({...newTheme, secondary_color: e.target.value})}
                        className="w-10 h-10 rounded border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={newTheme.secondary_color}
                        onChange={(e) => setNewTheme({...newTheme, secondary_color: e.target.value})}
                        className="flex-1 px-2 py-1 bg-white/10 border border-white/20 rounded text-white text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Cor de Destaque</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={newTheme.accent_color}
                        onChange={(e) => setNewTheme({...newTheme, accent_color: e.target.value})}
                        className="w-10 h-10 rounded border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={newTheme.accent_color}
                        onChange={(e) => setNewTheme({...newTheme, accent_color: e.target.value})}
                        className="flex-1 px-2 py-1 bg-white/10 border border-white/20 rounded text-white text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Color Presets */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Presets de Cores</label>
                  <div className="grid grid-cols-2 gap-2">
                    {colorPresets.map((preset, index) => (
                      <button
                        key={index}
                        onClick={() => applyColorPreset(preset)}
                        className="flex items-center space-x-2 p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                      >
                        <div className="flex space-x-1">
                          <div className="w-4 h-4 rounded" style={{ backgroundColor: preset.primary }}></div>
                          <div className="w-4 h-4 rounded" style={{ backgroundColor: preset.secondary }}></div>
                          <div className="w-4 h-4 rounded" style={{ backgroundColor: preset.accent }}></div>
                        </div>
                        <span className="text-sm text-gray-300">{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Gradiente de Fundo</label>
                  <select
                    value={newTheme.background_gradient}
                    onChange={(e) => setNewTheme({...newTheme, background_gradient: e.target.value})}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                  >
                    {gradientOptions.map(gradient => (
                      <option key={gradient} value={gradient}>{gradient.replace('from-', '').replace('via-', ' → ').replace('to-', ' → ')}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Fonte</label>
                  <select
                    value={newTheme.font_family}
                    onChange={(e) => setNewTheme({...newTheme, font_family: e.target.value})}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                  >
                    {fontOptions.map(font => (
                      <option key={font} value={font}>{font}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Estilo dos Botões</label>
                    <select
                      value={newTheme.button_style}
                      onChange={(e) => setNewTheme({...newTheme, button_style: e.target.value})}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                    >
                      <option value="gradient">Gradiente</option>
                      <option value="solid">Sólido</option>
                      <option value="outline">Contornado</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Estilo dos Cards</label>
                    <select
                      value={newTheme.card_style}
                      onChange={(e) => setNewTheme({...newTheme, card_style: e.target.value})}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                    >
                      <option value="glass">Vidro (Glass)</option>
                      <option value="modern">Moderno</option>
                      <option value="minimal">Minimalista</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div className="space-y-4">
                <h4 className="text-lg font-bold text-white">Preview</h4>
                <div className={`bg-gradient-to-r ${newTheme.background_gradient} rounded-lg p-6 min-h-80`}>
                  <div className="space-y-4">
                    {/* Header Preview */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-8 h-8 rounded-lg"
                          style={{ backgroundColor: newTheme.primary_color }}
                        ></div>
                        <div>
                          <h5 className="text-white font-bold" style={{ fontFamily: newTheme.font_family }}>RMJ IPTV</h5>
                          <p className="text-gray-300 text-xs">Preview do Tema</p>
                        </div>
                      </div>
                      <div 
                        className="px-3 py-1 rounded text-white text-sm"
                        style={{ backgroundColor: newTheme.accent_color }}
                      >
                        Destaque
                      </div>
                    </div>

                    {/* Card Preview */}
                    <div className="bg-white/10 backdrop-blur-xl rounded-lg p-4 border border-white/20">
                      <h6 className="text-white font-medium mb-2" style={{ fontFamily: newTheme.font_family }}>
                        Card de Exemplo
                      </h6>
                      <p className="text-gray-300 text-sm mb-3">
                        Este é um preview de como os cards aparecerão com o seu tema personalizado.
                      </p>
                      
                      {/* Button Preview */}
                      <div className="flex space-x-2">
                        <button
                          className={`px-4 py-2 rounded text-white text-sm ${
                            newTheme.button_style === 'gradient' 
                              ? 'bg-gradient-to-r'
                              : newTheme.button_style === 'outline'
                              ? 'border border-current bg-transparent'
                              : ''
                          }`}
                          style={
                            newTheme.button_style === 'gradient'
                              ? { backgroundImage: `linear-gradient(to right, ${newTheme.primary_color}, ${newTheme.secondary_color})` }
                              : newTheme.button_style === 'solid'
                              ? { backgroundColor: newTheme.primary_color }
                              : { color: newTheme.primary_color }
                          }
                        >
                          Botão Primário
                        </button>
                        <button
                          className="px-4 py-2 rounded text-white text-sm border border-gray-500"
                          style={{ color: newTheme.accent_color, borderColor: newTheme.accent_color }}
                        >
                          Botão Secundário
                        </button>
                      </div>
                    </div>

                    {/* Color Palette */}
                    <div className="flex items-center space-x-2">
                      <span className="text-white text-sm" style={{ fontFamily: newTheme.font_family }}>Paleta:</span>
                      <div className="w-6 h-6 rounded" style={{ backgroundColor: newTheme.primary_color }}></div>
                      <div className="w-6 h-6 rounded" style={{ backgroundColor: newTheme.secondary_color }}></div>
                      <div className="w-6 h-6 rounded" style={{ backgroundColor: newTheme.accent_color }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex space-x-3 pt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 bg-white/10 text-white py-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateTheme}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Criar Tema
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}