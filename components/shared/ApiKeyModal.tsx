'use client';

import React, { useState, useEffect } from 'react';
import { Shield, Key, Eye, EyeOff, Check, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function ApiKeyModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [geminiKey, setGeminiKey] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('gemini_api_key') || '';
    }
    return '';
  });
  const [openaiKey, setOpenaiKey] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('openai_api_key') || '';
    }
    return '';
  });
  const [showGemini, setShowGemini] = useState(false);
  const [showOpenai, setShowOpenai] = useState(false);
  const [saveStatus, setSaveStatus] = useState(false);

  // Listen to global settings events
  useEffect(() => {
    const handleOpen = () => {
      if (typeof window !== 'undefined') {
        setGeminiKey(localStorage.getItem('gemini_api_key') || '');
        setOpenaiKey(localStorage.getItem('openai_api_key') || '');
      }
      setIsOpen(true);
    };
    window.addEventListener('open_api_settings', handleOpen);
    
    return () => {
      window.removeEventListener('open_api_settings', handleOpen);
    };
  }, []);

  const handleSave = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('gemini_api_key', geminiKey.trim());
      localStorage.setItem('openai_api_key', openaiKey.trim());
      
      // Dispatch event to notify providers and components of key changes
      window.dispatchEvent(new Event('api_keys_changed'));
      
      setSaveStatus(true);
      setTimeout(() => {
        setSaveStatus(false);
        setIsOpen(false);
      }, 1000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 backdrop-blur-sm p-4 overflow-y-auto pt-24 animate-fade-in">
      <div className="w-full max-w-md p-6 bg-[#0a1224] border border-white/10 shadow-2xl rounded-xl relative mt-12">
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 text-slate-450 hover:text-white text-lg font-semibold cursor-pointer"
        >
          &times;
        </button>

        <div className="flex items-center space-x-2.5 mb-4">
          <Shield className="h-5 w-5 text-indigo-400" />
          <h2 className="text-base font-bold text-white">Optional API Key Overrides (Local-Only Demo)</h2>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed mb-4">
          By default, this production sandbox utilizes secure server-side environment variables (e.g., <code>OPENAI_API_KEY</code>, <code>GEMINI_API_KEY</code>). For custom testing or local overrides, you may optionally supply personal keys below. These overrides are stored strictly in your {"browser's"} local storage.
        </p>

        <div className="space-y-4">
          {/* Gemini Key */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Google Gemini API Key</span>
              <Link
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                className="text-[10px] text-indigo-400 hover:underline"
              >
                Get free key
              </Link>
            </label>
            <div className="relative flex items-center border border-slate-800 rounded-lg bg-slate-950 focus-within:border-indigo-500 transition-colors px-3 py-2">
              <Key className="h-3.5 w-3.5 text-slate-500 mr-2 flex-shrink-0" />
              <input
                type={showGemini ? 'text' : 'password'}
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600"
              />
              <button
                onClick={() => setShowGemini(!showGemini)}
                className="text-slate-550 hover:text-slate-300 ml-1.5 cursor-pointer"
              >
                {showGemini ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* OpenAI Key */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>OpenAI API Key</span>
              <Link
                href="https://platform.openai.com/api-keys"
                target="_blank"
                className="text-[10px] text-indigo-400 hover:underline"
              >
                Get key
              </Link>
            </label>
            <div className="relative flex items-center border border-slate-800 rounded-lg bg-slate-950 focus-within:border-indigo-500 transition-colors px-3 py-2">
              <Key className="h-3.5 w-3.5 text-slate-500 mr-2 flex-shrink-0" />
              <input
                type={showOpenai ? 'text' : 'password'}
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-proj-..."
                className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600"
              />
              <button
                onClick={() => setShowOpenai(!showOpenai)}
                className="text-slate-555 hover:text-slate-300 ml-1.5 cursor-pointer"
              >
                {showOpenai ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center p-2.5 mt-4 rounded-lg bg-indigo-500/5 border border-indigo-500/10">
          <AlertCircle className="h-4 w-4 text-indigo-400 flex-shrink-0 mr-2" />
          <p className="text-[10px] text-indigo-300/80 leading-relaxed">
            If no keys are supplied, the playground will automatically leverage the **Mock Local Simulator** so you can still experiment with sliders and visualizations completely free!
          </p>
        </div>

        <div className="flex justify-end space-x-2 mt-5">
          <button
            onClick={() => setIsOpen(false)}
            className="px-3.5 py-1.5 text-xs text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saveStatus}
            className="flex items-center space-x-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-all min-w-[70px] justify-center cursor-pointer shadow-lg shadow-indigo-600/15"
          >
            {saveStatus ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Saved!</span>
              </>
            ) : (
              <span>Save Keys</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
