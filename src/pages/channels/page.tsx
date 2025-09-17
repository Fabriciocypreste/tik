import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { workingChannels } from '../../mocks/workingChannels';
import OptimizedVideoPlayer from '../../components/feature/OptimizedVideoPlayer';

interface Program {
  id: string;
  time: string;
  title: string;
  description: string;
  duration: string;
  isLive?: boolean;
}

interface ChannelWithPrograms {
  id: string;
  name: string;
  logo: string;
  url: string;
  category: string;
  description: string;
  language: string;
  country: string;
  number: number;
  programs: Program[];
}

const ChannelsPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedChannel, setSelectedChannel] = useState<ChannelWithPrograms | null>(null);
  const [channels, setChannels] = useState<ChannelWithPrograms[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [showImporter, setShowImporter] = useState(false);

  // Gerar programação fictícia para cada canal
  const generatePrograms = (channelId: string): Program[] => {
    const programs: Program[] = [];
    const currentTime = new Date();
    
    const programTemplates = [
      { title: 'Jornal da Manhã', description: 'Principais notícias do dia', duration: '01:30' },
      { title: 'Bom Dia Brasil', description: 'Informativo matinal', duration: '02:00' },
      { title: 'Globo Esporte', description: 'Notícias do mundo esportivo', duration: '00:30' },
      { title: 'Jornal Hoje', description: 'Noticiário do meio-dia', duration: '01:00' },
      { title: 'Sessão da Tarde', description: 'Cinema na sua TV', duration: '02:30' },
      { title: 'Vale a Pena Ver de Novo', description: 'Reprises das melhores novelas', duration: '01:00' },
      { title: 'Jornal Nacional', description: 'O noticiário mais importante do país', duration: '01:30' },
      { title: 'Novela das 21h', description: 'Drama nacional', duration: '01:00' },
      { title: 'Programa do Jô', description: 'Talk show com convidados especiais', duration: '01:30' },
      { title: 'Jornal da Globo', description: 'Últimas notícias do dia', duration: '01:00' }
    ];

    let timePointer = new Date(currentTime);
    timePointer.setHours(6, 0, 0, 0); // Começar às 6h da manhã

    for (let i = 0; i < 24; i++) {
      const template = programTemplates[i % programTemplates.length];
      const [hours, minutes] = template.duration.split(':').map(Number);
      const endTime = new Date(timePointer);
      endTime.setHours(endTime.getHours() + hours, endTime.getMinutes() + minutes);

      const isCurrentlyLive = currentTime >= timePointer && currentTime <= endTime;

      programs.push({
        id: `${channelId}-prog-${i}`,
        time: `${timePointer.getHours().toString().padStart(2, '0')}:${timePointer.getMinutes().toString().padStart(2, '0')} - ${endTime.getHours().toString().padStart(2, '0')}:${endTime.getMinutes().toString().padStart(2, '0')}`,
        title: template.title,
        description: template.description,
        duration: template.duration,
        isLive: isCurrentlyLive
      });

      timePointer = new Date(endTime);
    }

    return programs;
  };

  useEffect(() => {
    // Converter canais para o formato com programação
    const channelsWithPrograms: ChannelWithPrograms[] = workingChannels.map((channel, index) => ({
      ...channel,
      number: index + 1,
      programs: generatePrograms(channel.id)
    }));

    setChannels(channelsWithPrograms);
    setSelectedChannel(channelsWithPrograms[0]);
  }, []);

  const categories = ['Todos', ...Array.from(new Set(channels.map(c => c.category)))];
  
  const filteredChannels = selectedCategory === 'Todos' 
    ? channels 
    : channels.filter(c => c.category === selectedCategory);

  const handleChannelSelect = (channel: ChannelWithPrograms) => {
    setSelectedChannel(channel);
  };

  const handleWatchChannel = (channel: ChannelWithPrograms) => {
    setSelectedChannel(channel);
    setIsPlayerOpen(true);
  };

  const getCurrentDate = () => {
    const today = new Date();
    const months = [
      'JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN',
      'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'
    ];
    const days = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'];
    
    return {
      day: today.getDate(),
      month: months[today.getMonth()],
      dayOfWeek: days[today.getDay()]
    };
  };

  const dateInfo = getCurrentDate();

  if (isPlayerOpen && selectedChannel) {
    return (
      <OptimizedVideoPlayer
        channel={{
          id: selectedChannel.id,
          name: selectedChannel.name,
          url: selectedChannel.url,
          logo: selectedChannel.logo,
          category: selectedChannel.category,
          description: selectedChannel.description,
          language: selectedChannel.language,
          country: selectedChannel.country
        }}
        isOpen={isPlayerOpen}
        onClose={() => setIsPlayerOpen(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-black px-6 py-4 flex items-center justify-between border-b border-gray-700">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => navigate('/')}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <i className="ri-arrow-left-line text-xl"></i>
          </button>
          <div>
            <h1 className="text-2xl font-bold">Canais de TV</h1>
            <p className="text-gray-400 text-sm">Programação ao vivo 24 horas</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <div className="text-2xl font-bold text-red-500">
              {dateInfo.day}
            </div>
            <div className="text-xs text-gray-400">
              {dateInfo.month}
            </div>
            <div className="text-xs text-gray-400">
              {dateInfo.dayOfWeek}
            </div>
          </div>
          <div className="bg-red-600 px-3 py-1 rounded text-sm font-semibold">
            AO VIVO
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="bg-gray-800 px-6 py-3 border-b border-gray-700">
        <div className="flex space-x-2 overflow-x-auto">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="flex h-[calc(100vh-140px)]">
        {/* Channels List */}
        <div className="w-80 bg-gray-800 border-r border-gray-700 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-lg font-semibold mb-4 text-gray-300">
              Canais ({filteredChannels.length})
            </h3>
            
            <div className="space-y-2">
              {filteredChannels.map((channel) => (
                <div
                  key={channel.id}
                  onClick={() => handleChannelSelect(channel)}
                  className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all hover:bg-gray-700 ${
                    selectedChannel?.id === channel.id 
                      ? 'bg-red-600/20 border border-red-600/50' 
                      : 'bg-gray-700/50'
                  }`}
                >
                  <div className="w-12 h-8 bg-gray-600 rounded flex items-center justify-center text-xs font-bold">
                    {channel.number}
                  </div>
                  
                  <div className="w-10 h-10 rounded overflow-hidden bg-gray-600 flex-shrink-0">
                    <img 
                      src={channel.logo} 
                      alt={channel.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-white truncate">
                      {channel.name}
                    </h4>
                    <p className="text-xs text-gray-400 truncate">
                      {channel.category}
                    </p>
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleWatchChannel(channel);
                    }}
                    className="p-2 hover:bg-red-600 rounded-full transition-colors text-gray-400 hover:text-white"
                  >
                    <i className="ri-play-fill text-sm"></i>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Program Guide */}
        <div className="flex-1 bg-gray-900 overflow-y-auto">
          {selectedChannel ? (
            <div className="p-6">
              {/* Channel Header */}
              <div className="flex items-center space-x-4 mb-6 pb-4 border-b border-gray-700">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-700">
                  <img 
                    src={selectedChannel.logo} 
                    alt={selectedChannel.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-white mb-1">
                    {selectedChannel.name}
                  </h2>
                  <p className="text-gray-400 mb-2">
                    {selectedChannel.description}
                  </p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>{selectedChannel.category}</span>
                    <span>•</span>
                    <span>{selectedChannel.language}</span>
                    <span>•</span>
                    <span>{selectedChannel.country}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleWatchChannel(selectedChannel)}
                  className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-lg font-semibold transition-colors flex items-center space-x-2"
                >
                  <i className="ri-play-fill"></i>
                  <span>Assistir</span>
                </button>
              </div>

              {/* Current Program Highlight */}
              {selectedChannel.programs.find(p => p.isLive) && (
                <div className="bg-red-600/20 border border-red-600/50 rounded-lg p-4 mb-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-red-400 font-semibold text-sm">AGORA</span>
                  </div>
                  {(() => {
                    const liveProgram = selectedChannel.programs.find(p => p.isLive);
                    return liveProgram ? (
                      <>
                        <h3 className="text-xl font-bold text-white mb-1">
                          {liveProgram.title}
                        </h3>
                        <p className="text-gray-300 mb-2">
                          {liveProgram.description}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-400">
                            Duração: {liveProgram.time}
                          </span>
                          <span className="text-sm text-gray-400">
                            {liveProgram.duration}
                          </span>
                        </div>
                      </>
                    ) : null;
                  })()}
                </div>
              )}

              {/* Program Schedule */}
              <div>
                <h3 className="text-lg font-semibold mb-4 text-gray-300">
                  Programação do Dia
                </h3>
                
                <div className="space-y-2">
                  {selectedChannel.programs.map((program) => (
                    <div
                      key={program.id}
                      className={`flex items-center justify-between p-4 rounded-lg transition-colors ${
                        program.isLive 
                          ? 'bg-red-600/20 border border-red-600/50' 
                          : 'bg-gray-800/50 hover:bg-gray-800'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-1">
                          <span className={`text-sm font-medium ${
                            program.isLive ? 'text-red-400' : 'text-gray-400'
                          }`}>
                            {program.time}
                          </span>
                          {program.isLive && (
                            <span className="bg-red-600 px-2 py-1 rounded text-xs font-semibold">
                              AO VIVO
                            </span>
                          )}
                        </div>
                        <h4 className="font-semibold text-white mb-1">
                          {program.title}
                        </h4>
                        <p className="text-sm text-gray-400">
                          {program.description}
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <span className="text-sm text-gray-500">
                          {program.duration}
                        </span>
                        <button className="p-2 hover:bg-red-600 rounded-full transition-colors text-gray-400 hover:text-white">
                          <i className="ri-notification-line text-sm"></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <i className="ri-tv-line text-6xl text-gray-600 mb-4"></i>
                <p className="text-gray-400 text-lg">
                  Selecione um canal para ver a programação
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChannelsPage;
