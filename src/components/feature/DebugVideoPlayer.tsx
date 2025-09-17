"use client";

import React from "react";
import ReactPlayer from "react-player/lazy";

export default function DebugVideoPlayer({ url }: { url?: string }) {
  if (!url) {
    console.log("❌ PLAYER DEBUG: URL do stream não fornecida");
    return <div className="text-white text-center p-8">URL do stream não fornecida.</div>;
  }

  // ====== PASSO 1: LOG DA URL ======
  console.log("🎬 PLAYER URL:", url);
  console.log("🔍 URL Length:", url.length);
  console.log("🌐 URL starts with http:", url.startsWith('http'));
  console.log("📺 Is M3U8:", url.includes('.m3u8'));
  console.log("✅ ReactPlayer can play:", ReactPlayer.canPlay(url));

  return (
    <div className="w-full h-[80vh] bg-black relative">
      {/* Debug Info */}
      <div className="absolute top-4 left-4 bg-black/80 p-4 rounded-lg text-white text-xs z-10 max-w-md">
        <h4 className="font-bold mb-2">🔍 DEBUG INFO:</h4>
        <div className="space-y-1 font-mono">
          <div>URL: {url.substring(0, 50)}...</div>
          <div>Comprimento: {url.length} chars</div>
          <div>Protocolo: {url.split('://')[0]}</div>
          <div>É M3U8: {url.includes('.m3u8') ? '✅' : '❌'}</div>
          <div>ReactPlayer: {ReactPlayer.canPlay(url) ? '✅' : '❌'}</div>
        </div>
        
        {/* Botão para testar URL */}
        <button
          onClick={() => window.open(url, '_blank')}
          className="mt-3 bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-white text-xs"
        >
          🌐 Abrir URL no Navegador
        </button>
      </div>

      {/* ReactPlayer com configurações CORS */}
      <ReactPlayer
        url={url}
        controls
        playing={false}
        width="100%"
        height="100%"
        onReady={() => {
          console.log("✅ PLAYER DEBUG: ReactPlayer pronto");
        }}
        onStart={() => {
          console.log("▶️ PLAYER DEBUG: Reprodução iniciada");
        }}
        onPlay={() => {
          console.log("▶️ PLAYER DEBUG: Play disparado");
        }}
        onPause={() => {
          console.log("⏸️ PLAYER DEBUG: Pause disparado");
        }}
        onBuffer={() => {
          console.log("📡 PLAYER DEBUG: Fazendo buffer...");
        }}
        onBufferEnd={() => {
          console.log("✅ PLAYER DEBUG: Buffer completo");
        }}
        onError={(error) => {
          console.error("❌ PLAYER DEBUG: Erro no ReactPlayer:", error);
        }}
        onProgress={(state) => {
          // Log apenas a cada 10 segundos para não spammar
          if (Math.floor(state.playedSeconds) % 10 === 0) {
            console.log("⏱️ PLAYER DEBUG: Progresso:", Math.floor(state.playedSeconds), "s");
          }
        }}
        config={{
          file: {
            attributes: {
              crossOrigin: "anonymous", // Ajuda com CORS
              playsInline: true
            }
          }
        }}
      />
      
      {/* Instruções de debug */}
      <div className="absolute bottom-4 right-4 bg-black/80 p-4 rounded-lg text-white text-xs max-w-sm">
        <h4 className="font-bold mb-2">🛠️ PASSOS DE DEBUG:</h4>
        <div className="space-y-1">
          <div>1. ✅ Console logs ativados</div>
          <div>2. 🌐 Clique para testar URL</div>
          <div>3. 🔍 Abra DevTools → Network</div>
          <div>4. ⚠️ Verifique erros no Console</div>
        </div>
      </div>
    </div>
  );
}