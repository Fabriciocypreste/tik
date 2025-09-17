
import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// Error Boundary Component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Erro capturado pelo ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="ri-error-warning-line text-2xl"></i>
            </div>
            <h1 className="text-2xl font-bold text-red-600 mb-4">Ops! Algo deu errado</h1>
            <p className="text-gray-300 mb-6">
              Houve um erro inesperado na aplicação. Tente recarregar a página.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Recarregar Página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Verificar se o elemento root existe
const rootElement = document.getElementById('root');

if (!rootElement) {
  console.error('Elemento root não encontrado no DOM');
  document.body.innerHTML = `
    <div class="error-fallback">
      <div>
        <h1 style="color: #dc2626; margin-bottom: 20px;">Erro Crítico</h1>
        <p style="margin-bottom: 20px;">Elemento root não encontrado.</p>
        <button onclick="window.location.reload()" style="background: #dc2626; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer;">
          Recarregar
        </button>
      </div>
    </div>
  `;
  throw new Error('Elemento root não encontrado no DOM');
}

// Criar e renderizar a aplicação com tratamento de erro
try {
  const root = createRoot(rootElement);
  
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>
  );
} catch (error) {
  console.error('Erro ao renderizar a aplicação:', error);
  rootElement.innerHTML = `
    <div class="error-fallback">
      <div>
        <h1 style="color: #dc2626; margin-bottom: 20px;">Erro de Renderização</h1>
        <p style="margin-bottom: 20px;">Falha ao inicializar a aplicação.</p>
        <button onclick="window.location.reload()" style="background: #dc2626; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer;">
          Tentar Novamente
        </button>
      </div>
    </div>
  `;
}
