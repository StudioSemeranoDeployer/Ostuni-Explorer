
import React, { useState, useEffect, useRef } from 'react';
import { LandmarkInfo } from '../types';
import { GeminiService } from '../services/geminiService';
import { decode, decodeAudioData } from '../utils/audio';

interface ResultViewProps {
  landmark: LandmarkInfo;
  image: string;
  onReset: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ landmark, image, onReset }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    const fetchAudio = async () => {
      setLoadingAudio(true);
      try {
        const gemini = new GeminiService();
        const base64Audio = await gemini.generateNarration(landmark.shortDescription || landmark.name);
        
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        
        const decoded = await decodeAudioData(
          decode(base64Audio),
          audioContextRef.current,
          24000,
          1
        );
        setAudioBuffer(decoded);
      } catch (err) {
        console.error("Audio generation failed:", err);
      } finally {
        setLoadingAudio(false);
      }
    };
    fetchAudio();

    return () => {
      sourceRef.current?.stop();
    };
  }, [landmark]);

  const toggleAudio = () => {
    if (isPlaying) {
      sourceRef.current?.stop();
      setIsPlaying(false);
    } else if (audioBuffer && audioContextRef.current) {
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => setIsPlaying(false);
      source.start();
      sourceRef.current = source;
      setIsPlaying(true);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <div className="relative h-72 md:h-96 w-full overflow-hidden shadow-xl">
        <img src={image} alt={landmark.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6">
          <h1 className="text-white text-3xl md:text-5xl font-serif font-bold drop-shadow-lg">
            {landmark.name}
          </h1>
          <p className="text-white/90 italic mt-2">Ostuni, Italy</p>
        </div>
        <button 
          onClick={onReset}
          className="absolute top-6 left-6 bg-white/20 backdrop-blur-md p-2 rounded-full text-white hover:bg-white/40 transition"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
      </div>

      <div className="max-w-4xl mx-auto w-full p-6 -mt-10 relative z-10">
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 border-b pb-8">
            <div className="flex-1">
              <span className="text-blue-600 font-bold uppercase tracking-widest text-xs">Landmark Recognition</span>
              <h2 className="text-2xl font-serif text-slate-800 mt-2">Historical Insights</h2>
            </div>
            
            <button 
              onClick={toggleAudio}
              disabled={loadingAudio || !audioBuffer}
              className={`flex items-center gap-3 px-6 py-4 rounded-2xl transition-all transform active:scale-95 ${
                isPlaying 
                ? 'bg-red-500 text-white shadow-red-200' 
                : 'bg-blue-600 text-white shadow-blue-200'
              } shadow-xl disabled:opacity-50`}
            >
              {loadingAudio ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : isPlaying ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              <span className="font-bold">{isPlaying ? "Stop Guide" : "Play Audio Guide"}</span>
            </button>
          </div>

          <div className="prose prose-slate max-w-none">
            <p className="text-xl text-slate-600 font-light leading-relaxed italic mb-8 border-l-4 border-blue-500 pl-6">
              {landmark.shortDescription}
            </p>
            <div className="text-slate-800 leading-loose whitespace-pre-wrap">
              {landmark.detailedHistory}
            </div>
          </div>

          {landmark.sources.length > 0 && (
            <div className="mt-12 pt-8 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Sources via Google Search</h3>
              <div className="flex flex-wrap gap-4">
                {landmark.sources.map((source, idx) => (
                  <a 
                    key={idx} 
                    href={source.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 text-sm bg-blue-50 px-4 py-2 rounded-lg transition"
                  >
                    {source.title}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-12 text-center pb-12">
          <button 
            onClick={onReset}
            className="text-slate-400 hover:text-blue-600 font-medium transition flex items-center gap-2 mx-auto"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Scan another landmark
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultView;
