import React from 'react';
import { useNavigate } from 'react-router-dom';

const Footer = () => {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 border-t border-gray-800">
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Logo e Descrição */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-3 mb-6">
              <div className="relative bg-black w-12 h-12 rounded-xl flex items-center justify-center border-2 border-red-600 shadow-xl">
                <div className="absolute inset-1 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-lg opacity-20"></div>
                <div className="relative z-10 flex items-center justify-center">
                  <i className="ri-tv-2-line text-white text-xl"></i>
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-600 rounded-full border border-white"></div>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-red-600 font-black text-2xl tracking-tight" style={{ fontFamily: "Pacifico, serif" }}>AppPito</span>
                <div className="flex items-center space-x-2 -mt-1">
                  <span className="text-white font-semibold text-xs tracking-wide">STREAMING</span>
                  <div className="w-1 h-1 bg-red-600 rounded-full"></div>
                  <span className="text-gray-300 font-medium text-xs tracking-wide">PREMIUM</span>
                </div>
              </div>
            </div>
            <p className="text-gray-400 mb-6 leading-relaxed">
              A melhor plataforma de streaming do Brasil. Mais de 800 canais, filmes e séries em alta definição.
            </p>
            <div className="flex space-x-4">
              <a 
                href="#" 
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-red-600 transition-all duration-300"
                aria-label="Facebook"
              >
                <i className="ri-facebook-fill text-lg"></i>
              </a>
              <a 
                href="#" 
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-red-600 transition-all duration-300"
                aria-label="Instagram"
              >
                <i className="ri-instagram-line text-lg"></i>
              </a>
              <a 
                href="#" 
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-red-600 transition-all duration-300"
                aria-label="Twitter"
              >
                <i className="ri-twitter-line text-lg"></i>
              </a>
              <a 
                href="#" 
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-red-600 transition-all duration-300"
                aria-label="YouTube"
              >
                <i className="ri-youtube-line text-lg"></i>
              </a>
            </div>
          </div>

          {/* Navegação */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6">Navegação</h3>
            <ul className="space-y-4">
              <li>
                <button 
                  onClick={() => navigate('/')}
                  className="text-gray-400 hover:text-white transition-colors duration-300 cursor-pointer"
                >
                  Início
                </button>
              </li>
              <li>
                <button 
                  onClick={() => navigate('/channels')}
                  className="text-gray-400 hover:text-white transition-colors duration-300 cursor-pointer"
                >
                  TV ao Vivo
                </button>
              </li>
              <li>
                <button 
                  onClick={() => navigate('/movies')}
                  className="text-gray-400 hover:text-white transition-colors duration-300 cursor-pointer"
                >
                  Filmes
                </button>
              </li>
              <li>
                <button 
                  onClick={() => navigate('/series')}
                  className="text-gray-400 hover:text-white transition-colors duration-300 cursor-pointer"
                >
                  Séries
                </button>
              </li>
              <li>
                <button 
                  onClick={() => navigate('/sports')}
                  className="text-gray-400 hover:text-white transition-colors duration-300 cursor-pointer"
                >
                  Esportes
                </button>
              </li>
            </ul>
          </div>

          {/* Suporte */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6">Suporte</h3>
            <ul className="space-y-4">
              <li>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors duration-300"
                >
                  Central de Ajuda
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors duration-300"
                >
                  Contato
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors duration-300"
                >
                  WhatsApp: (11) 99999-9999
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors duration-300"
                >
                  Email: suporte@apppito.com
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors duration-300"
                >
                  Tutoriais
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6">Legal</h3>
            <ul className="space-y-4">
              <li>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors duration-300"
                >
                  Política de Privacidade
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors duration-300"
                >
                  Termos de Uso
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors duration-300"
                >
                  Política de Reembolso
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors duration-300"
                >
                  LGPD
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors duration-300"
                >
                  Denúncias
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        <div className="border-t border-gray-800 pt-12 mt-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-white font-bold text-xl mb-4">
                📧 Receba novidades e promoções exclusivas
              </h3>
              <p className="text-gray-400">
                Seja o primeiro a saber sobre novos canais, filmes e ofertas especiais.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="email"
                placeholder="Digite seu melhor e-mail"
                className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:border-red-500 focus:outline-none"
              />
              <button className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors whitespace-nowrap">
                <i className="ri-send-plane-line mr-2"></i>
                Inscrever-se
              </button>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 pt-8 mt-12">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6">
              <p className="text-gray-400 text-sm">
                © {currentYear} AppPito. Todos os direitos reservados.
              </p>
              <div className="flex items-center space-x-4">
                <div className="flex items-center text-gray-400 text-sm">
                  <i className="ri-shield-check-line text-green-400 mr-1"></i>
                  <span>Site Seguro</span>
                </div>
                <div className="flex items-center text-gray-400 text-sm">
                  <i className="ri-customer-service-line text-blue-400 mr-1"></i>
                  <span>Suporte 24/7</span>
                </div>
              </div>
            </div>
            
            {/* Quick Links */}
            <div className="flex items-center space-x-6">
              <a 
                href="https://readdy.ai/?origin=logo" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white text-sm transition-colors duration-300"
              >
                Made with Readdy
              </a>
              <div className="flex items-center space-x-4">
                <img 
                  src="https://readdy.ai/api/search-image?query=payment%20methods%20credit%20card%20pix%20boleto%20icons%20brazilian%20payment&width=200&height=40&seq=payment001&orientation=landscape" 
                  alt="Métodos de Pagamento" 
                  className="h-6 opacity-70"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

// Adicionar named export
export { Footer };
