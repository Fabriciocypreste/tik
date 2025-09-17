
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';

interface EditableElement {
  id: string;
  type: 'text' | 'image' | 'html';
  content: string;
  selector: string;
  page: string;
}

interface InlineEditorProps {
  isEditMode: boolean;
  onToggleEditMode: (enabled: boolean) => void;
  isAdmin: boolean;
}

export default function InlineEditor({ isEditMode, onToggleEditMode, isAdmin }: InlineEditorProps) {
  const [editableElements, setEditableElements] = useState<EditableElement[]>([]);
  const [activeElement, setActiveElement] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [savedElements, setSavedElements] = useState(0);
  const observerRef = useRef<MutationObserver | null>(null);

  // Não mostrar nada se não for admin
  if (!isAdmin) {
    return null;
  }

  useEffect(() => {
    if (isEditMode) {
      initializeEditMode();
      addEditableOverlays();
    } else {
      cleanupEditMode();
    }

    return () => {
      cleanupEditMode();
    };
  }, [isEditMode]);

  const initializeEditMode = () => {
    // Adicionar estilos CSS para modo de edição
    const style = document.createElement('style');
    style.id = 'inline-editor-styles';
    style.textContent = `
      .editable-element {
        position: relative;
        outline: 2px dashed #3b82f6 !important;
        outline-offset: 2px;
        cursor: pointer;
        transition: all 0.3s ease;
        min-height: 20px;
      }
      .editable-element:hover {
        outline-color: #ef4444 !important;
        background-color: rgba(59, 130, 246, 0.1) !important;
        box-shadow: 0 0 20px rgba(59, 130, 246, 0.3);
      }
      .editable-element.active {
        outline: 3px solid #10b981 !important;
        background-color: rgba(16, 185, 129, 0.15) !important;
        box-shadow: 0 0 25px rgba(16, 185, 129, 0.4);
      }
      .edit-overlay {
        position: absolute;
        top: -35px;
        left: 0;
        background: linear-gradient(135deg, #1f2937, #374151);
        color: white;
        padding: 6px 12px;
        border-radius: 8px;
        font-size: 11px;
        font-weight: 600;
        z-index: 10000;
        pointer-events: none;
        opacity: 0;
        transition: all 0.3s ease;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        border: 1px solid rgba(59, 130, 246, 0.5);
      }
      .edit-overlay::before {
        content: '';
        position: absolute;
        top: 100%;
        left: 12px;
        border: 5px solid transparent;
        border-top-color: #1f2937;
      }
      .editable-element:hover .edit-overlay {
        opacity: 1;
        transform: translateY(-5px);
      }
      .edit-toolbar {
        position: absolute;
        top: -65px;
        right: 0;
        background: linear-gradient(135deg, #1f2937, #374151);
        color: white;
        padding: 8px;
        border-radius: 12px;
        display: flex;
        gap: 6px;
        z-index: 10001;
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
        border: 1px solid rgba(59, 130, 246, 0.3);
        backdrop-filter: blur(10px);
      }
      .edit-toolbar button {
        background: #3b82f6;
        border: none;
        color: white;
        padding: 6px 8px;
        border-radius: 6px;
        cursor: pointer;
        font-size: 12px;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 30px;
        height: 30px;
      }
      .edit-toolbar button:hover {
        background: #2563eb;
        transform: translateY(-1px);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
      }
      .edit-toolbar button.save {
        background: #10b981;
      }
      .edit-toolbar button.save:hover {
        background: #059669;
      }
      .edit-toolbar button.cancel {
        background: #ef4444;
      }
      .edit-toolbar button.cancel:hover {
        background: #dc2626;
      }
      .content-editable {
        min-height: 20px;
        outline: none;
        border-radius: 4px;
        padding: 4px;
      }
      .content-editable:focus {
        background-color: rgba(16, 185, 129, 0.15) !important;
        outline: 2px solid #10b981 !important;
      }
      .edit-success {
        animation: editSuccess 2s ease;
      }
      .edit-error {
        animation: editError 2s ease;
      }
      @keyframes editSuccess {
        0% { background-color: rgba(16, 185, 129, 0.3); }
        100% { background-color: transparent; }
      }
      @keyframes editError {
        0% { background-color: rgba(239, 68, 68, 0.3); }
        100% { background-color: transparent; }
      }
      
      /* Melhorar visibilidade em elementos específicos */
      .editable-element h1,
      .editable-element h2,
      .editable-element h3,
      .editable-element h4,
      .editable-element h5,
      .editable-element h6 {
        position: relative;
      }
      
      .editable-element p,
      .editable-element span,
      .editable-element div {
        position: relative;
      }
      
      /* Estilos para elementos específicos de streaming */
      .editable-element[data-movie-title],
      .editable-element[data-series-title],
      .editable-element[data-channel-name] {
        outline-color: #f59e0b !important;
      }
      
      .editable-element[data-movie-title]:hover,
      .editable-element[data-series-title]:hover,
      .editable-element[data-channel-name]:hover {
        background-color: rgba(245, 158, 11, 0.1) !important;
      }
    `;
    document.head.appendChild(style);

    // Observar mudanças no DOM
    observerRef.current = new MutationObserver(() => {
      setTimeout(() => addEditableOverlays(), 500);
    });

    observerRef.current.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style']
    });
  };

  const cleanupEditMode = () => {
    // Remover estilos
    const style = document.getElementById('inline-editor-styles');
    if (style) {
      style.remove();
    }

    // Remover classes e overlays
    document.querySelectorAll('.editable-element').forEach(el => {
      el.classList.remove('editable-element', 'active');
      el.removeAttribute('contenteditable');
      const overlay = el.querySelector('.edit-overlay');
      const toolbar = el.querySelector('.edit-toolbar');
      if (overlay) overlay.remove();
      if (toolbar) toolbar.remove();
    });

    // Parar observador
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    setActiveElement(null);
  };

  const addEditableOverlays = () => {
    // Seletores mais específicos para elementos de streaming
    const editableSelectors = [
      // Títulos e textos principais
      'h1:not(.edit-overlay *):not(.edit-toolbar *):not([data-no-edit])',
      'h2:not(.edit-overlay *):not(.edit-toolbar *):not([data-no-edit])',
      'h3:not(.edit-overlay *):not(.edit-toolbar *):not([data-no-edit])',
      'h4:not(.edit-overlay *):not(.edit-toolbar *):not([data-no-edit])',
      'h5:not(.edit-overlay *):not(.edit-toolbar *):not([data-no-edit])',
      'h6:not(.edit-overlay *):not(.edit-toolbar *):not([data-no-edit])',
      
      // Parágrafos e textos
      'p:not(.edit-overlay):not(.edit-toolbar *):not([data-no-edit])',
      
      // Spans com conteúdo significativo
      'span:not(.edit-overlay):not(.edit-toolbar *):not([data-no-edit]):not([class*="ri-"]):not([class*="icon"])',
      
      // Divs com texto direto (não containers)
      'div:not(.edit-overlay):not(.edit-toolbar *):not([data-no-edit]):not(.fixed):not(.absolute):not([class*="grid"]):not([class*="flex"]):not([class*="container"]):not(.bg-black):not(.bg-gray-):not(.space-):not(.gap-):not(.overflow-):not([class*="slider"]):not([class*="carousel"])',
      
      // Imagens
      'img:not([data-no-edit]):not(.edit-overlay *):not(.edit-toolbar *)',
      
      // Links e botões importantes
      'a:not(.edit-toolbar a):not([data-no-edit]):not(.edit-overlay *)',
      'button:not(.edit-toolbar button):not([data-no-edit]):not(.edit-overlay *):not(.inline-editor-btn)',
      
      // Elementos com atributos de dados específicos
      '[data-editable]',
      '[data-movie-title]',
      '[data-series-title]',
      '[data-channel-name]',
      '[data-description]',
      '[data-category]'
    ];

    editableSelectors.forEach(selector => {
      try {
        document.querySelectorAll(selector).forEach((element, index) => {
          const el = element as HTMLElement;
          
          // Pular elementos que já são editáveis ou não devem ser editados
          if (el.classList.contains('editable-element') || 
              el.closest('.edit-toolbar') ||
              el.closest('.edit-overlay') ||
              el.closest('#inline-editor-panel') ||
              el.closest('[data-no-edit]') ||
              el.hasAttribute('data-no-edit') ||
              el.offsetWidth === 0 || 
              el.offsetHeight === 0 ||
              (el.textContent?.trim() === '' && el.tagName !== 'IMG') ||
              el.closest('script') ||
              el.closest('style') ||
              el.closest('noscript') ||
              // Pular elementos de navegação e UI
              el.closest('nav') ||
              el.closest('header') ||
              el.closest('footer') ||
              el.closest('[role="navigation"]') ||
              // Pular elementos muito pequenos
              (el.offsetWidth < 10 || el.offsetHeight < 10)) {
            return;
          }

          const elementId = `editable-${selector.replace(/[^a-zA-Z0-9]/g, '-')}-${index}-${Date.now()}`;
          el.setAttribute('data-editable-id', elementId);
          el.classList.add('editable-element');

          // Determinar o tipo de elemento para o overlay
          let elementType = el.tagName.toLowerCase();
          if (el.hasAttribute('data-movie-title')) elementType = 'título do filme';
          else if (el.hasAttribute('data-series-title')) elementType = 'título da série';
          else if (el.hasAttribute('data-channel-name')) elementType = 'nome do canal';
          else if (el.hasAttribute('data-description')) elementType = 'descrição';
          else if (el.hasAttribute('data-category')) elementType = 'categoria';

          // Adicionar overlay de informação
          const overlay = document.createElement('div');
          overlay.className = 'edit-overlay';
          overlay.innerHTML = `<i class="ri-edit-2-fill" style="margin-right: 4px;"></i>Editar ${elementType}`;
          el.appendChild(overlay);

          // Adicionar toolbar de edição
          const toolbar = document.createElement('div');
          toolbar.className = 'edit-toolbar';
          toolbar.style.display = 'none';

          if (el.tagName === 'IMG') {
            toolbar.innerHTML = `
              <button onclick="window.editImage('${elementId}')" title="Alterar Imagem">
                <i class="ri-image-line"></i>
              </button>
              <button onclick="window.editAlt('${elementId}')" title="Alterar Alt Text">
                <i class="ri-text"></i>
              </button>
            `;
          } else {
            toolbar.innerHTML = `
              <button onclick="window.editText('${elementId}')" title="Editar Texto">
                <i class="ri-edit-line"></i>
              </button>
              <button onclick="window.formatBold('${elementId}')" title="Negrito">
                <i class="ri-bold"></i>
              </button>
              <button onclick="window.formatItalic('${elementId}')" title="Itálico">
                <i class="ri-italic"></i>
              </button>
              <button onclick="window.formatUnderline('${elementId}')" title="Sublinhado">
                <i class="ri-underline"></i>
              </button>
            `;
          }

          toolbar.innerHTML += `
            <button onclick="window.saveElement('${elementId}')" title="Salvar" class="save">
              <i class="ri-save-line"></i>
            </button>
            <button onclick="window.cancelEdit('${elementId}')" title="Cancelar" class="cancel">
              <i class="ri-close-line"></i>
            </button>
          `;

          el.appendChild(toolbar);

          // Adicionar event listeners
          el.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            handleElementClick(elementId, el);
          });

          el.addEventListener('mouseenter', () => {
            if (activeElement !== elementId) {
              toolbar.style.display = 'flex';
            }
          });

          el.addEventListener('mouseleave', () => {
            if (activeElement !== elementId) {
              toolbar.style.display = 'none';
            }
          });
        });
      } catch (error) {
        console.error('Erro ao processar seletor:', selector, error);
      }
    });

    // Adicionar funções globais para os botões
    (window as any).editText = (elementId: string) => enableTextEditing(elementId);
    (window as any).editImage = (elementId: string) => enableImageEditing(elementId);
    (window as any).editAlt = (elementId: string) => enableAltEditing(elementId);
    (window as any).formatBold = (elementId: string) => formatText(elementId, 'bold');
    (window as any).formatItalic = (elementId: string) => formatText(elementId, 'italic');
    (window as any).formatUnderline = (elementId: string) => formatText(elementId, 'underline');
    (window as any).saveElement = (elementId: string) => saveElement(elementId);
    (window as any).cancelEdit = (elementId: string) => cancelEdit(elementId);
  };

  const handleElementClick = (elementId: string, element: HTMLElement) => {
    // Desativar elemento anterior
    if (activeElement) {
      const prevEl = document.querySelector(`[data-editable-id="${activeElement}"]`);
      if (prevEl) {
        prevEl.classList.remove('active');
        const toolbar = prevEl.querySelector('.edit-toolbar') as HTMLElement;
        if (toolbar) toolbar.style.display = 'none';
      }
    }

    // Ativar novo elemento
    setActiveElement(elementId);
    element.classList.add('active');
    const toolbar = element.querySelector('.edit-toolbar') as HTMLElement;
    if (toolbar) {
      toolbar.style.display = 'flex';
    }
  };

  const enableTextEditing = (elementId: string) => {
    const element = document.querySelector(`[data-editable-id="${elementId}"]`) as HTMLElement;
    if (!element) return;

    element.contentEditable = 'true';
    element.classList.add('content-editable');
    element.focus();

    // Salvar conteúdo original
    element.setAttribute('data-original-content', element.innerHTML);
    
    // Selecionar todo o texto
    const range = document.createRange();
    range.selectNodeContents(element);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  };

  const enableImageEditing = (elementId: string) => {
    const element = document.querySelector(`[data-editable-id="${elementId}"]`) as HTMLImageElement;
    if (!element) return;

    const newSrc = prompt('Digite a nova URL da imagem:', element.src);
    if (newSrc && newSrc !== element.src) {
      element.src = newSrc;
      element.setAttribute('data-modified', 'true');
    }
  };

  const enableAltEditing = (elementId: string) => {
    const element = document.querySelector(`[data-editable-id="${elementId}"]`) as HTMLImageElement;
    if (!element) return;

    const newAlt = prompt('Digite o novo texto alternativo:', element.alt || '');
    if (newAlt !== null) {
      element.alt = newAlt;
      element.setAttribute('data-modified', 'true');
    }
  };

  const formatText = (elementId: string, format: string) => {
    const element = document.querySelector(`[data-editable-id="${elementId}"]`) as HTMLElement;
    if (!element || !element.contentEditable) return;

    document.execCommand(format, false);
    element.setAttribute('data-modified', 'true');
  };

  const saveElement = async (elementId: string) => {
    const element = document.querySelector(`[data-editable-id="${elementId}"]`) as HTMLElement;
    if (!element) return;

    setIsLoading(true);

    try {
      let content = '';
      let type: 'text' | 'image' | 'html' = 'text';

      if (element.tagName === 'IMG') {
        const img = element as HTMLImageElement;
        content = JSON.stringify({
          src: img.src,
          alt: img.alt || '',
          width: img.width || 'auto',
          height: img.height || 'auto'
        });
        type = 'image';
      } else {
        content = element.innerHTML;
        type = element.children.length > 0 ? 'html' : 'text';
      }

      // Salvar no Supabase
      const { error } = await supabase.from('cms_content').upsert({
        id: elementId,
        element_id: elementId,
        page_path: window.location.pathname,
        selector: element.tagName.toLowerCase(),
        content: content,
        content_type: type,
        updated_at: new Date().toISOString()
      });

      if (error) throw error;

      // Feedback visual de sucesso
      element.classList.add('edit-success');
      setTimeout(() => {
        element.classList.remove('edit-success');
      }, 2000);

      // Desabilitar edição
      element.contentEditable = 'false';
      element.classList.remove('content-editable');
      element.removeAttribute('data-original-content');
      element.removeAttribute('data-modified');

      // Incrementar contador
      setSavedElements(prev => prev + 1);

      console.log('Elemento salvo com sucesso:', elementId);
    } catch (error) {
      console.error('Erro ao salvar elemento:', error);
      
      // Feedback de erro
      element.classList.add('edit-error');
      setTimeout(() => {
        element.classList.remove('edit-error');
      }, 2000);
    } finally {
      setIsLoading(false);
    }
  };

  const cancelEdit = (elementId: string) => {
    const element = document.querySelector(`[data-editable-id="${elementId}"]`) as HTMLElement;
    if (!element) return;

    // Restaurar conteúdo original
    const originalContent = element.getAttribute('data-original-content');
    if (originalContent) {
      element.innerHTML = originalContent;
    }

    // Desabilitar edição
    element.contentEditable = 'false';
    element.classList.remove('content-editable');
    element.removeAttribute('data-original-content');
    element.removeAttribute('data-modified');

    // Desativar elemento
    element.classList.remove('active');
    const toolbar = element.querySelector('.edit-toolbar') as HTMLElement;
    if (toolbar) toolbar.style.display = 'none';
    
    setActiveElement(null);
  };

  const loadSavedContent = async () => {
    try {
      const { data, error } = await supabase
        .from('cms_content')
        .select('*')
        .eq('page_path', window.location.pathname);

      if (error) throw error;

      let loadedCount = 0;

      data?.forEach(item => {
        const element = document.querySelector(`[data-editable-id="${item.element_id}"]`) as HTMLElement;
        if (element) {
          if (item.content_type === 'image') {
            try {
              const imageData = JSON.parse(item.content);
              const img = element as HTMLImageElement;
              img.src = imageData.src;
              img.alt = imageData.alt || '';
              loadedCount++;
            } catch (e) {
              console.error('Erro ao carregar dados da imagem:', e);
            }
          } else {
            element.innerHTML = item.content;
            loadedCount++;
          }
        }
      });

      console.log(`${loadedCount} elementos carregados com sucesso`);
    } catch (error) {
      console.error('Erro ao carregar conteúdo salvo:', error);
    }
  };

  // Carregar conteúdo salvo quando entrar no modo de edição
  useEffect(() => {
    if (isEditMode) {
      setTimeout(() => {
        loadSavedContent();
      }, 1000);
    }
  }, [isEditMode]);

  return (
    <>
      {/* Botão Flutuante Principal */}
      <div className="fixed bottom-6 right-6 z-[9999]" data-no-edit>
        <button
          onClick={() => setShowPanel(!showPanel)}
          className={`w-16 h-16 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 flex items-center justify-center inline-editor-btn ${
            isEditMode 
              ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600' 
              : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600'
          }`}
          data-no-edit
        >
          <i className={`${isEditMode ? 'ri-edit-box-line' : 'ri-edit-line'} text-white text-2xl`}></i>
        </button>

        {/* Tooltip */}
        <div className="absolute bottom-full right-0 mb-2 px-3 py-2 bg-black/90 text-white text-sm rounded-lg opacity-0 hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none" data-no-edit>
          {isEditMode ? 'Modo de Edição Ativo' : 'Ativar Edição Inline'}
        </div>
      </div>

      {/* Painel de Controle */}
      {showPanel && (
        <div 
          id="inline-editor-panel"
          className="fixed bottom-24 right-6 w-80 bg-slate-800/95 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-600/50 z-[9998] overflow-hidden"
          data-no-edit
        >
          {/* Header do Painel */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4" data-no-edit>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-bold text-lg">Editor Inline</h3>
                <p className="text-blue-100 text-sm">Edite conteúdo diretamente na página</p>
              </div>
              <button
                onClick={() => setShowPanel(false)}
                className="text-white/80 hover:text-white transition-colors inline-editor-btn"
                data-no-edit
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
          </div>

          {/* Conteúdo do Painel */}
          <div className="p-4 space-y-4" data-no-edit>
            {/* Toggle do Modo de Edição */}
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-white font-semibold">Modo de Edição</h4>
                <p className="text-slate-400 text-sm">
                  {isEditMode ? 'Clique nos elementos para editar' : 'Ativar edição inline'}
                </p>
              </div>
              <button
                onClick={() => onToggleEditMode(!isEditMode)}
                className={`relative w-14 h-8 rounded-full transition-all duration-300 inline-editor-btn ${
                  isEditMode ? 'bg-green-500' : 'bg-slate-600'
                }`}
                data-no-edit
              >
                <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all duration-300 ${
                  isEditMode ? 'left-7' : 'left-1'
                }`}></div>
              </button>
            </div>

            {/* Estatísticas */}
            {isEditMode && (
              <div className="bg-slate-700/50 rounded-xl p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white text-sm font-medium">Elementos Editáveis</span>
                  <span className="text-green-400 font-bold">
                    {document.querySelectorAll('.editable-element').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white text-sm font-medium">Salvos nesta sessão</span>
                  <span className="text-blue-400 font-bold">{savedElements}</span>
                </div>
              </div>
            )}

            {/* Status */}
            <div className="bg-slate-700/50 rounded-xl p-3">
              <div className="flex items-center space-x-2 mb-2">
                <div className={`w-3 h-3 rounded-full ${isEditMode ? 'bg-green-500 animate-pulse' : 'bg-slate-500'}`}></div>
                <span className="text-white text-sm font-medium">
                  {isEditMode ? 'Edição Ativada' : 'Modo Visualização'}
                </span>
              </div>
              
              {isEditMode && (
                <div className="space-y-2 text-slate-300 text-xs">
                  <p>✏️ Clique nos elementos para editar</p>
                  <p>🎨 Use as ferramentas que aparecem</p>
                  <p>💾 Salve as alterações</p>
                  <p>📱 Funciona em mobile e desktop</p>
                </div>
              )}
            </div>

            {/* Ações Rápidas */}
            {isEditMode && (
              <div className="space-y-2">
                <h4 className="text-white font-semibold text-sm">Ações Rápidas</h4>
                
                <button
                  onClick={() => loadSavedContent()}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors text-sm flex items-center justify-center space-x-2 inline-editor-btn"
                  data-no-edit
                >
                  <i className="ri-refresh-line"></i>
                  <span>Recarregar Conteúdo</span>
                </button>

                <button
                  onClick={() => {
                    if (confirm('Tem certeza que deseja cancelar todas as alterações não salvas?')) {
                      document.querySelectorAll('[data-modified]').forEach(el => {
                        const elementId = el.getAttribute('data-editable-id');
                        if (elementId) cancelEdit(elementId);
                      });
                    }
                  }}
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors text-sm flex items-center justify-center space-x-2 inline-editor-btn"
                  data-no-edit
                >
                  <i className="ri-close-circle-line"></i>
                  <span>Cancelar Tudo</span>
                </button>

                <button
                  onClick={() => {
                    const modifiedElements = document.querySelectorAll('[data-modified]');
                    modifiedElements.forEach(el => {
                      const elementId = el.getAttribute('data-editable-id');
                      if (elementId) saveElement(elementId);
                    });
                  }}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors text-sm flex items-center justify-center space-x-2 inline-editor-btn"
                  data-no-edit
                >
                  <i className="ri-save-3-line"></i>
                  <span>Salvar Tudo</span>
                </button>
              </div>
            )}

            {/* Loading */}
            {isLoading && (
              <div className="flex items-center justify-center space-x-2 text-blue-400">
                <i className="ri-loader-4-line animate-spin"></i>
                <span className="text-sm">Salvando...</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Overlay de Modo de Edição */}
      {isEditMode && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-500/90 backdrop-blur-sm text-white px-6 py-3 rounded-full shadow-xl z-[9997] animate-pulse" data-no-edit>
          <div className="flex items-center space-x-2">
            <i className="ri-edit-box-line text-lg"></i>
            <span className="font-semibold">Modo de Edição Ativo - Clique nos elementos para editar</span>
            <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
          </div>
        </div>
      )}

      {/* Instruções flutuantes */}
      {isEditMode && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-blue-600/90 backdrop-blur-sm text-white px-4 py-2 rounded-lg shadow-lg z-[9997] text-sm" data-no-edit>
          <p>💡 Dica: Elementos com borda azul podem ser editados</p>
        </div>
      )}
    </>
  );
}
