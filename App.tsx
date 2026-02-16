
import React, { useState, useCallback } from 'react';
import { AppState, LandmarkInfo } from './types';
import CameraView from './components/CameraView';
import ResultView from './components/ResultView';
import { GeminiService } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    step: 'home',
    capturedImage: null,
    landmark: null,
    error: null
  });

  const startScanning = () => {
    setState(prev => ({ ...prev, step: 'scanning', error: null }));
  };

  const handleCapture = async (image: string) => {
    setState(prev => ({ ...prev, step: 'analyzing', capturedImage: image, error: null }));
    
    try {
      const gemini = new GeminiService();
      
      // 1. Identify Landmark
      const name = await gemini.identifyLandmark(image);
      
      // 2. Fetch Details with Search Grounding
      const details = await gemini.getLandmarkDetails(name);
      
      setState(prev => ({ 
        ...prev, 
        step: 'result', 
        landmark: details 
      }));
    } catch (err) {
      console.error(err);
      setState(prev => ({ 
        ...prev, 
        step: 'home', 
        error: "Oops! We couldn't recognize that landmark. Please try again." 
      }));
    }
  };

  const reset = () => {
    setState({
      step: 'home',
      capturedImage: null,
      landmark: null,
      error: null
    });
  };

  if (state.step === 'scanning') {
    return <CameraView onCapture={handleCapture} onBack={reset} />;
  }

  if (state.step === 'analyzing') {
    return (
      <div className="fixed inset-0 bg-white z-[60] flex flex-col items-center justify-center p-8 text-center">
        <div className="relative w-48 h-48 mb-12">
          <div className="absolute inset-0 border-4 border-blue-500 rounded-full animate-ping opacity-25" />
          <div className="absolute inset-0 border-4 border-blue-600 rounded-full animate-pulse" />
          <img 
            src={state.capturedImage || ''} 
            className="w-full h-full object-cover rounded-full" 
            alt="Analyzing" 
          />
        </div>
        <h2 className="text-3xl font-serif font-bold text-slate-800 mb-4 animate-bounce">Consulting the Oracles...</h2>
        <p className="text-slate-500 max-w-sm mx-auto leading-relaxed">
          Our AI is identifying the landmark and fetching historical data from the web.
        </p>
        <div className="mt-12 flex gap-3">
          <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
          <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
          <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" />
        </div>
      </div>
    );
  }

  if (state.step === 'result' && state.landmark && state.capturedImage) {
    return <ResultView landmark={state.landmark} image={state.capturedImage} onReset={reset} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Hero Section */}
      <div className="relative h-[70vh] flex items-center justify-center overflow-hidden">
        <img 
          src="https://picsum.photos/seed/ostuni/1200/800" 
          alt="Ostuni Italy" 
          className="absolute inset-0 w-full h-full object-cover scale-110 hover:scale-100 transition-transform duration-[10s]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-slate-50" />
        
        <div className="relative z-10 text-center px-6">
          <span className="text-white/80 font-bold tracking-[0.3em] uppercase text-sm mb-4 block animate-fade-in">
            Discover the White City
          </span>
          <h1 className="text-white text-6xl md:text-8xl font-serif font-bold mb-8 drop-shadow-2xl">
            Ostuni <br/> <span className="text-blue-400">Explorer</span>
          </h1>
          <button 
            onClick={startScanning}
            className="bg-white text-slate-900 px-12 py-5 rounded-full font-bold text-lg shadow-2xl hover:bg-blue-600 hover:text-white transition-all transform hover:-translate-y-1 active:scale-95 flex items-center gap-4 mx-auto"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Identify Landmark
          </button>
          
          {state.error && (
            <div className="mt-8 bg-red-500/80 backdrop-blur-md text-white px-6 py-3 rounded-2xl inline-block shadow-lg animate-shake">
              {state.error}
            </div>
          )}
        </div>
      </div>

      {/* Featured Areas */}
      <div className="max-w-6xl mx-auto w-full px-6 py-20">
        <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-6">
          <div>
            <h2 className="text-4xl font-serif font-bold text-slate-800">Local Treasures</h2>
            <p className="text-slate-500 mt-2 text-lg">Point your camera at these iconic spots</p>
          </div>
          <div className="h-px bg-slate-200 flex-1 hidden md:block mx-8 mb-4" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { name: "Cattedrale di Ostuni", img: "https://picsum.photos/seed/cathedral/400/500" },
            { name: "Porta Blu", img: "https://picsum.photos/seed/portablu/400/500" },
            { name: "Piazza della Libertà", img: "https://picsum.photos/seed/piazza/400/500" }
          ].map((item, idx) => (
            <div key={idx} className="group relative overflow-hidden rounded-3xl aspect-[4/5] cursor-pointer">
              <img src={item.img} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
              <div className="absolute bottom-8 left-8 right-8 text-white">
                <h3 className="text-2xl font-serif font-bold mb-2">{item.name}</h3>
                <div className="flex items-center gap-2 text-sm text-white/70">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                  Historic Center
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* App Info */}
      <footer className="bg-slate-900 text-white py-20">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-16">
          <div className="space-y-6">
            <h3 className="text-2xl font-serif font-bold">Ostuni Explorer</h3>
            <p className="text-slate-400 leading-relaxed">
              Experience the magic of the 'White City' with cutting-edge AI guidance. Simply scan, listen, and learn.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-widest text-blue-500">How it works</h4>
            <ul className="space-y-3 text-slate-300">
              <li className="flex gap-3">
                <span className="text-white font-bold opacity-30">01</span>
                <span>Upload or take a photo of a building or landmark.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-white font-bold opacity-30">02</span>
                <span>AI identifies the spot and searches for real-time history.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-white font-bold opacity-30">03</span>
                <span>Listen to your personal AI guide narrate the story.</span>
              </li>
            </ul>
          </div>
          <div className="space-y-6">
            <h4 className="text-sm font-bold uppercase tracking-widest text-blue-500">Contact & Legal</h4>
            <div className="text-slate-400 text-sm space-y-2">
              <p>Made for Puglia Tourism & Exploration.</p>
              <p>Powered by Google Gemini Models.</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Sticky Scan Button for Mobile */}
      <div className="fixed bottom-8 left-0 right-0 flex justify-center md:hidden pointer-events-none">
        <button 
          onClick={startScanning}
          className="pointer-events-auto bg-blue-600 text-white p-5 rounded-full shadow-2xl active:scale-90 transition transform"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default App;
