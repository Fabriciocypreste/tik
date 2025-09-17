import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MobileNavigation from '../../components/feature/MobileNavigation';

interface DownloadItem {
  id: string;
  title: string;
  type: 'movie' | 'series';
  season?: number;
  episode?: number;
  episodeTitle?: string;
  image: string;
  size: string;
  downloadDate: string;
  progress: number;
  status: 'completed' | 'downloading' | 'paused';
}

const MobileDownloads: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'downloaded' | 'downloading'>('downloaded');

  const downloadedItems: DownloadItem[] = [
    {
      id: '1',
      title: 'Stranger Things',
      type: 'series',
      season: 4,
      episode: 9,
      episodeTitle: 'O Portão',
      image: 'https://readdy.ai/api/search-image?query=Stranger%20Things%20Netflix%20series%20episode%20thumbnail%20with%20supernatural%20dark%20theme%2C%20Hawkins%20setting%2C%20mysterious%20atmosphere&width=300&height=170&seq=st-download-1&orientation=landscape',
      size: '1.2 GB',
      downloadDate: '2 dias atrás',
      progress: 100,
      status: 'completed'
    },
    {
      id: '2',
      title: 'The Crown',
      type: 'series',
      season: 6,
      episode: 3,
      episodeTitle: 'Dis-Moi Oui',
      image: 'https://readdy.ai/api/search-image?query=The%20Crown%20Netflix%20series%20episode%20thumbnail%20with%20royal%20British%20theme%2C%20elegant%20palace%20setting%2C%20historical%20drama%20style&width=300&height=170&seq=crown-download-1&orientation=landscape',
      size: '950 MB',
      downloadDate: '1 semana atrás',
      progress: 100,
      status: 'completed'
    },
    {
      id: '3',
      title: 'Wednesday',
      type: 'series',
      season: 1,
      episode: 4,
      episodeTitle: 'Woe What a Night',
      image: 'https://readdy.ai/api/search-image?query=Wednesday%20Netflix%20series%20episode%20thumbnail%20with%20gothic%20dark%20theme%2C%20school%20setting%2C%20mysterious%20atmosphere&width=300&height=170&seq=wednesday-download-1&orientation=landscape',
      size: '800 MB',
      downloadDate: '3 dias atrás',
      progress: 100,
      status: 'completed'
    }
  ];

  const downloadingItems: DownloadItem[] = [
    {
      id: '4',
      title: 'The Witcher',
      type: 'series',
      season: 3,
      episode: 1,
      episodeTitle: 'Shaerrawedd',
      image: 'https://readdy.ai/api/search-image?query=The%20Witcher%20Netflix%20series%20episode%20thumbnail%20with%20medieval%20fantasy%20theme%2C%20Geralt%20character%2C%20magical%20atmosphere&width=300&height=170&seq=witcher-download-1&orientation=landscape',
      size: '1.1 GB',
      downloadDate: 'Baixando...',
      progress: 75,
      status: 'downloading'
    },
    {
      id: '5',
      title: 'Ozark',
      type: 'series',
      season: 4,
      episode: 12,
      episodeTitle: 'A Hard Way to Go',
      image: 'https://readdy.ai/api/search-image?query=Ozark%20Netflix%20series%20episode%20thumbnail%20with%20crime%20thriller%20theme%2C%20dark%20dramatic%20atmosphere%2C%20Missouri%20lake%20setting&width=300&height=170&seq=ozark-download-1&orientation=landscape',
      size: '890 MB',
      downloadDate: 'Pausado',
      progress: 45,
      status: 'paused'
    }
  ];

  const handlePlay = (item: DownloadItem) => {
    console.log('Playing:', item.title);
  };

  const handleDelete = (id: string) => {
    console.log('Deleting item:', id);
  };

  const handlePauseResume = (id: string, currentStatus: string) => {
    console.log(currentStatus === 'downloading' ? 'Pausing:' : 'Resuming:', id);
  };

  const renderDownloadItem = (item: DownloadItem) => (
    <div key={item.id} className="flex space-x-4 p-4 bg-gray-900/50 rounded-lg">
      <div className="relative w-28 h-16 bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover"
        />
        {item.status === 'downloading' && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
        {item.status === 'completed' && (
          <button
            onClick={() => handlePlay(item)}
            className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
          >
            <i className="ri-play-fill text-white text-2xl"></i>
          </button>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="text-white font-medium text-sm mb-1 truncate">{item.title}</h3>
        {item.type === 'series' && (
          <p className="text-gray-400 text-xs mb-1">
            T{item.season} E{item.episode}: {item.episodeTitle}
          </p>
        )}
        <div className="flex items-center space-x-2 text-xs text-gray-400 mb-2">
          <span>{item.size}</span>
          <span>•</span>
          <span>{item.downloadDate}</span>
        </div>
        
        {item.status !== 'completed' && (
          <div className="w-full bg-gray-700 rounded-full h-1 mb-2">
            <div
              className="bg-red-500 h-1 rounded-full transition-all duration-300"
              style={{ width: `${item.progress}%` }}
            />
          </div>
        )}
      </div>

      <div className="flex flex-col space-y-2">
        {item.status === 'completed' && (
          <>
            <button
              onClick={() => handlePlay(item)}
              className="p-2 bg-red-600 rounded-full hover:bg-red-700 transition-colors"
            >
              <i className="ri-play-fill text-white text-sm"></i>
            </button>
            <button
              onClick={() => handleDelete(item.id)}
              className="p-2 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors"
            >
              <i className="ri-delete-bin-line text-white text-sm"></i>
            </button>
          </>
        )}
        
        {item.status === 'downloading' && (
          <>
            <button
              onClick={() => handlePauseResume(item.id, item.status)}
              className="p-2 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors"
            >
              <i className="ri-pause-line text-white text-sm"></i>
            </button>
            <button
              onClick={() => handleDelete(item.id)}
              className="p-2 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors"
            >
              <i className="ri-close-line text-white text-sm"></i>
            </button>
          </>
        )}
        
        {item.status === 'paused' && (
          <>
            <button
              onClick={() => handlePauseResume(item.id, item.status)}
              className="p-2 bg-red-600 rounded-full hover:bg-red-700 transition-colors"
            >
              <i className="ri-play-line text-white text-sm"></i>
            </button>
            <button
              onClick={() => handleDelete(item.id)}
              className="p-2 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors"
            >
              <i className="ri-close-line text-white text-sm"></i>
            </button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      {/* Header */}
      <div className="sticky top-0 bg-black/95 backdrop-blur-sm border-b border-gray-800 z-10">
        <div className="flex items-center space-x-4 p-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center"
          >
            <i className="ri-arrow-left-line text-white text-xl"></i>
          </button>
          <h1 className="text-xl font-bold text-white">Downloads</h1>
        </div>

        {/* Tabs */}
        <div className="flex px-4 pb-2">
          <button
            onClick={() => setActiveTab('downloaded')}
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'downloaded'
                ? 'text-white border-red-500'
                : 'text-gray-400 border-transparent hover:text-white'
            }`}
          >
            Baixados ({downloadedItems.length})
          </button>
          <button
            onClick={() => setActiveTab('downloading')}
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'downloading'
                ? 'text-white border-red-500'
                : 'text-gray-400 border-transparent hover:text-white'
            }`}
          >
            Baixando ({downloadingItems.length})
          </button>
        </div>
      </div>

      <div className="p-4">
        {/* Info Banner */}
        <div className="bg-blue-600/20 border border-blue-500/30 rounded-lg p-4 mb-6">
          <div className="flex items-start space-x-3">
            <i className="ri-information-line text-blue-400 text-xl mt-0.5"></i>
            <div>
              <h3 className="text-blue-400 font-medium text-sm mb-1">Configurações de Download</h3>
              <p className="text-blue-300/80 text-xs leading-relaxed">
                Downloads são salvos automaticamente quando conectado ao Wi-Fi. 
                Configure a qualidade em Configurações &gt; Downloads.
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'downloaded' && (
          <div className="space-y-4">
            {downloadedItems.length > 0 ? (
              downloadedItems.map(renderDownloadItem)
            ) : (
              <div className="text-center py-12">
                <i className="ri-download-line text-gray-600 text-6xl mb-4"></i>
                <h3 className="text-white text-lg font-medium mb-2">Nenhum download concluído</h3>
                <p className="text-gray-400 text-sm">
                  Seus downloads aparecerão aqui quando estiverem prontos
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'downloading' && (
          <div className="space-y-4">
            {downloadingItems.length > 0 ? (
              downloadingItems.map(renderDownloadItem)
            ) : (
              <div className="text-center py-12">
                <i className="ri-download-2-line text-gray-600 text-6xl mb-4"></i>
                <h3 className="text-white text-lg font-medium mb-2">Nenhum download em andamento</h3>
                <p className="text-gray-400 text-sm">
                  Inicie um download para vê-lo aqui
                </p>
              </div>
            )}
          </div>
        )}

        {/* Storage Info */}
        <div className="mt-8 p-4 bg-gray-900/50 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-300 text-sm">Armazenamento usado</span>
            <span className="text-white text-sm font-medium">4.2 GB de 64 GB</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div className="bg-red-500 h-2 rounded-full" style={{ width: '6.5%' }}></div>
          </div>
          <p className="text-gray-400 text-xs mt-2">
            Gerencie seus downloads para liberar espaço
          </p>
        </div>
      </div>

      <MobileNavigation />
    </div>
  );
};

export default MobileDownloads;