import React, { useState, useRef, useEffect } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

interface EditableElement {
  id: string;
  type: 'text' | 'image' | 'logo' | 'banner' | 'poster' | 'background';
  content: string;
  styles?: Record<string, string>;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

interface DragDropEditorProps {
  initialElements: EditableElement[];
  onSave: (elements: EditableElement[]) => void;
  onClose: () => void;
}

const ItemType = 'EDITABLE_ELEMENT';

interface DraggableElementProps {
  element: EditableElement;
  onUpdate: (id: string, updates: Partial<EditableElement>) => void;
  onSelect: (id: string) => void;
  isSelected: boolean;
}

const DraggableElement: React.FC<DraggableElementProps> = ({
  element,
  onUpdate,
  onSelect,
  isSelected
}) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [tempContent, setTempContent] = useState(element.content);

  const [{ isDragging }, drag] = useDrag({
    type: ItemType,
    item: { id: element.id, type: element.type },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: ItemType,
    hover: (item: { id: string }, monitor) => {
      if (!elementRef.current) return;
      
      const dragIndex = item.id;
      const hoverIndex = element.id;
      
      if (dragIndex === hoverIndex) return;
      
      const hoverBoundingRect = elementRef.current.getBoundingClientRect();
      const clientOffset = monitor.getClientOffset();
      
      if (clientOffset) {
        const newPosition = {
          x: clientOffset.x - hoverBoundingRect.left,
          y: clientOffset.y - hoverBoundingRect.top
        };
        
        onUpdate(element.id, { position: newPosition });
      }
    },
  });

  drag(drop(elementRef));

  const handleContentChange = () => {
    onUpdate(element.id, { content: tempContent });
    setIsEditing(false);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          onUpdate(element.id, { content: e.target.result as string });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const generateImage = () => {
    let prompt = '';
    switch (element.type) {
      case 'logo':
        prompt = 'modern streaming platform logo design clean minimalist brand identity high quality professional logo';
        break;
      case 'banner':
        prompt = 'cinematic movie banner wide format dark background dramatic lighting streaming platform banner design';
        break;
      case 'poster':
        prompt = 'movie poster high quality cinematic design professional film poster with dramatic composition';
        break;
      case 'background':
        prompt = 'dark cinema background streaming platform interface background modern design';
        break;
      default:
        prompt = 'streaming platform visual element modern design';
    }
    
    const imageUrl = `https://readdy.ai/api/search-image?query=$%7BencodeURIComponent%28prompt%29%7D&width=400&height=300&seq=${Date.now()}&orientation=landscape`;
    onUpdate(element.id, { content: imageUrl });
  };

  const renderElement = () => {
    switch (element.type) {
      case 'text':
        return isEditing ? (
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={tempContent}
              onChange={(e) => setTempContent(e.target.value)}
              className="bg-gray-700 text-white px-2 py-1 rounded text-sm flex-1"
              onBlur={handleContentChange}
              onKeyPress={(e) => e.key === 'Enter' && handleContentChange()}
              autoFocus
            />
            <button
              onClick={handleContentChange}
              className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded text-xs"
            >
              <i className="ri-check-line"></i>
            </button>
          </div>
        ) : (
          <div
            className="text-white cursor-text hover:bg-white/10 px-2 py-1 rounded"
            onClick={() => setIsEditing(true)}
            style={element.styles}
          >
            {element.content || 'Clique para editar texto'}
          </div>
        );
      
      case 'image':
      case 'logo':
      case 'banner':
      case 'poster':
      case 'background':
        return (
          <div className="relative group">
            <img
              src={element.content || `https://readdy.ai/api/search-image?query=placeholder%20image&width=200&height=150&seq=${element.id}&orientation=landscape`}
              alt={`${element.type} editável`}
              className="w-full h-full object-cover rounded"
              style={{ width: element.size.width, height: element.size.height }}
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
              <label className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded text-xs cursor-pointer">
                <i className="ri-upload-line mr-1"></i>
                Upload
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <button
                onClick={generateImage}
                className="bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded text-xs"
              >
                <i className="ri-magic-line mr-1"></i>
                Gerar IA
              </button>
            </div>
          </div>
        );
      
      default:
        return <div className="text-gray-400">Elemento desconhecido</div>;
    }
  };

  return (
    <div
      ref={elementRef}
      className={`absolute cursor-move ${
        isSelected ? 'ring-2 ring-blue-500' : ''
      } ${isDragging ? 'opacity-50' : ''}`}
      style={{
        left: element.position.x,
        top: element.position.y,
        width: element.size.width,
        height: element.size.height,
      }}
      onClick={() => onSelect(element.id)}
    >
      {renderElement()}
      
      {isSelected && (
        <div className="absolute -top-8 left-0 bg-gray-800 text-white px-2 py-1 rounded text-xs flex items-center space-x-2">
          <span>{element.type}</span>
          <button
            onClick={() => onUpdate(element.id, { content: '' })}
            className="text-red-400 hover:text-red-300"
          >
            <i className="ri-delete-bin-line"></i>
          </button>
        </div>
      )}
    </div>
  );
};

const DragDropEditor: React.FC<DragDropEditorProps> = ({
  initialElements,
  onSave,
  onClose
}) => {
  const [elements, setElements] = useState<EditableElement[]>(initialElements);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateElement = (id: string, updates: Partial<EditableElement>) => {
    setElements(prev =>
      prev.map(el => el.id === id ? { ...el, ...updates } : el)
    );
  };

  const addElement = (type: EditableElement['type']) => {
    const newElement: EditableElement = {
      id: `element_${Date.now()}`,
      type,
      content: type === 'text' ? 'Novo texto' : '',
      position: { x: 100, y: 100 },
      size: {
        width: type === 'text' ? 200 : type === 'banner' ? 800 : 300,
        height: type === 'text' ? 50 : type === 'banner' ? 200 : 200
      }
    };
    
    setElements(prev => [...prev, newElement]);
    setSelectedElementId(newElement.id);
    setShowAddMenu(false);
  };

  const deleteElement = (id: string) => {
    setElements(prev => prev.filter(el => el.id !== id));
    if (selectedElementId === id) {
      setSelectedElementId(null);
    }
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="fixed inset-0 bg-black/90 z-50 flex">
        {/* Barra lateral de ferramentas */}
        <div className="w-80 bg-gray-900 border-r border-gray-700 p-4 overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">Editor Visual</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          {/* Adicionar elementos */}
          <div className="space-y-4">
            <div>
              <h4 className="text-white font-semibold mb-3">Adicionar Elementos</h4>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => addElement('text')}
                  className="bg-gray-800 hover:bg-gray-700 text-white p-3 rounded-lg flex flex-col items-center text-sm"
                >
                  <i className="ri-text text-xl mb-1"></i>
                  Texto
                </button>
                <button
                  onClick={() => addElement('logo')}
                  className="bg-gray-800 hover:bg-gray-700 text-white p-3 rounded-lg flex flex-col items-center text-sm"
                >
                  <i className="ri-award-line text-xl mb-1"></i>
                  Logo
                </button>
                <button
                  onClick={() => addElement('banner')}
                  className="bg-gray-800 hover:bg-gray-700 text-white p-3 rounded-lg flex flex-col items-center text-sm"
                >
                  <i className="ri-landscape-line text-xl mb-1"></i>
                  Banner
                </button>
                <button
                  onClick={() => addElement('poster')}
                  className="bg-gray-800 hover:bg-gray-700 text-white p-3 rounded-lg flex flex-col items-center text-sm"
                >
                  <i className="ri-movie-line text-xl mb-1"></i>
                  Poster
                </button>
              </div>
            </div>

            {/* Propriedades do elemento selecionado */}
            {selectedElementId && (
              <div className="border-t border-gray-700 pt-4">
                <h4 className="text-white font-semibold mb-3">Propriedades</h4>
                {(() => {
                  const selectedElement = elements.find(el => el.id === selectedElementId);
                  if (!selectedElement) return null;
                  
                  return (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-gray-300 text-sm mb-1">Largura</label>
                        <input
                          type="number"
                          value={selectedElement.size.width}
                          onChange={(e) => updateElement(selectedElementId, {
                            size: { ...selectedElement.size, width: parseInt(e.target.value) }
                          })}
                          className="w-full bg-gray-700 text-white px-3 py-2 rounded text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm mb-1">Altura</label>
                        <input
                          type="number"
                          value={selectedElement.size.height}
                          onChange={(e) => updateElement(selectedElementId, {
                            size: { ...selectedElement.size, height: parseInt(e.target.value) }
                          })}
                          className="w-full bg-gray-700 text-white px-3 py-2 rounded text-sm"
                        />
                      </div>
                      <button
                        onClick={() => deleteElement(selectedElementId)}
                        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded text-sm"
                      >
                        <i className="ri-delete-bin-line mr-1"></i>
                        Excluir Elemento
                      </button>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>

          {/* Ações */}
          <div className="border-t border-gray-700 pt-4 mt-6 space-y-3">
            <button
              onClick={() => onSave(elements)}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold"
            >
              <i className="ri-save-line mr-2"></i>
              Salvar Alterações
            </button>
            <button
              onClick={onClose}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-lg font-semibold"
            >
              <i className="ri-close-line mr-2"></i>
              Fechar Editor
            </button>
          </div>
        </div>

        {/* Área de edição */}
        <div className="flex-1 relative overflow-auto bg-gray-800">
          <div
            ref={containerRef}
            className="min-h-full relative"
            style={{ minHeight: '100vh', width: '100%' }}
          >
            {elements.map(element => (
              <DraggableElement
                key={element.id}
                element={element}
                onUpdate={updateElement}
                onSelect={setSelectedElementId}
                isSelected={selectedElementId === element.id}
              />
            ))}
            
            {elements.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-gray-400">
                  <i className="ri-drag-drop-line text-6xl mb-4"></i>
                  <h3 className="text-xl font-semibold mb-2">Editor Visual</h3>
                  <p>Use a barra lateral para adicionar elementos à página</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DndProvider>
  );
};

export default DragDropEditor;