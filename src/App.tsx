/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Image as ImageIcon, 
  Palette, 
  Download, 
  FileText, 
  Printer, 
  ChevronLeft, 
  RotateCcw, 
  Star, 
  CheckCircle2,
  Plus,
  X,
  Layout,
  Settings2,
  Type as TypeIcon,
  User,
  Calendar,
  Layers,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { cn } from '@/src/lib/utils';
import { LabSettings, Page, PageType } from './types';
import confetti from 'canvas-confetti';

// --- Mock Data & Helpers ---
const DEFAULT_WORDS = "hero, cape, sky, fly, girl";

const generateEmptyGrid = (size: number) => {
  return Array(size).fill(null).map(() => Array(size).fill(''));
};

const fillRandomLetters = (grid: string[][]) => {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return grid.map(row => row.map(cell => cell || letters[Math.floor(Math.random() * letters.length)]));
};

const placeWordsInGrid = (words: string[], size: number) => {
  let grid = generateEmptyGrid(size);
  // 8 Directions: Horizontal (F/B), Vertical (D/U), Diagonal (DR/DL/UR/UL)
  const directions = [
    [0, 1],   // Forward
    [0, -1],  // Backward
    [1, 0],   // Downward
    [-1, 0],  // Upward
    [1, 1],   // Down-Right
    [1, -1],  // Down-Left
    [-1, 1],  // Up-Right
    [-1, -1]  // Up-Left
  ];

  words.forEach(word => {
    const upperWord = word.toUpperCase().replace(/\s/g, '');
    let placed = false;
    let attempts = 0;
    while (!placed && attempts < 200) {
      const dir = directions[Math.floor(Math.random() * directions.length)];
      const startR = Math.floor(Math.random() * size);
      const startC = Math.floor(Math.random() * size);

      if (canPlace(upperWord, startR, startC, dir, grid, size)) {
        for (let i = 0; i < upperWord.length; i++) {
          grid[startR + i * dir[0]][startC + i * dir[1]] = upperWord[i];
        }
        placed = true;
      }
      attempts++;
    }
  });

  return fillRandomLetters(grid);
};

const canPlace = (word: string, r: number, c: number, dir: number[], grid: string[][], size: number) => {
  if (r + word.length * dir[0] < 0 || r + word.length * dir[0] >= size) return false;
  if (c + word.length * dir[1] < 0 || c + word.length * dir[1] >= size) return false;

  for (let i = 0; i < word.length; i++) {
    const currR = r + i * dir[0];
    const currC = c + i * dir[1];
    if (grid[currR][currC] !== '' && grid[currR][currC] !== word[i]) return false;
  }
  return true;
};

const SettingsModal = ({ settings, setSettings, isOpen, onClose }: { settings: LabSettings, setSettings: React.Dispatch<React.SetStateAction<LabSettings>>, isOpen: boolean, onClose: () => void }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 rounded-xl">
                  <Settings2 className="w-5 h-5 text-indigo-600" />
                </div>
                <h2 className="text-xl font-black uppercase tracking-tight">AI Settings</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Gemini API Key (Free)</label>
                <input 
                  type="password" 
                  placeholder="Enter Gemini Key..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  value={settings.apiKeys.gemini}
                  onChange={e => setSettings(prev => ({ ...prev, apiKeys: { ...prev.apiKeys, gemini: e.target.value } }))}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">ChatGPT API Key (OpenAI)</label>
                <input 
                  type="password" 
                  placeholder="Enter OpenAI Key..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  value={settings.apiKeys.openai}
                  onChange={e => setSettings(prev => ({ ...prev, apiKeys: { ...prev.apiKeys, openai: e.target.value } }))}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Grok API Key (xAI)</label>
                <input 
                  type="password" 
                  placeholder="Enter Grok Key..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  value={settings.apiKeys.grok}
                  onChange={e => setSettings(prev => ({ ...prev, apiKeys: { ...prev.apiKeys, grok: e.target.value } }))}
                />
              </div>
            </div>

            <button 
              onClick={onClose}
              className="w-full mt-8 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest py-4 rounded-2xl transition-all shadow-lg shadow-indigo-200"
            >
              Save & Close
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// --- Components ---

const ColoringPage = ({ settings, data, onOpenAiSettings }: { settings: LabSettings, data: any, onOpenAiSettings: () => void }) => {
  return (
    <div className="w-[595px] h-[842px] bg-white shadow-2xl rounded-3xl p-10 flex flex-col relative overflow-hidden print:shadow-none print:rounded-none">
      <PageHeader 
        title="COLORING WORKBOOK LAB" 
        student={settings.studentName} 
        teacher={settings.teacherName} 
        date={settings.date}
        scoreLabel="Stars"
        scoreMax={5}
      />

      <div className="flex-1 flex flex-col items-center gap-8">
        <h2 className="text-4xl font-black italic uppercase tracking-tighter text-slate-800">{settings.heroTopics.toUpperCase()}</h2>
        
        <div className="relative w-full aspect-[4/3] rounded-3xl border-4 border-slate-900 overflow-hidden bg-white shadow-inner">
          <img 
            src={data?.imageUrl || `https://picsum.photos/seed/${encodeURIComponent(settings.heroTopics)}-outline/800/600?grayscale`} 
            alt="Coloring Scene" 
            className={cn(
              "w-full h-full object-cover transition-all duration-700",
              data?.isFallback ? "opacity-30 grayscale blur-[1px]" : "opacity-60 grayscale"
            )}
            style={{ filter: `contrast(4) grayscale(1) brightness(1.2)` }}
            referrerPolicy="no-referrer"
          />
          
          {data?.isFallback && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-slate-900/10 backdrop-blur-[1px]">
              <div className="p-4 bg-white/90 rounded-2xl shadow-2xl border border-white/20 animate-in zoom-in duration-500 max-w-[240px]">
                <AlertTriangle className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                <p className="text-xs font-black uppercase text-slate-800 tracking-tight leading-tight mb-3">
                  AI Generation Failed<br/>
                  <span className="text-[10px] font-bold text-slate-500">Showing Placeholder Outline</span>
                </p>
                <button 
                  onClick={onOpenAiSettings}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest py-2 rounded-xl transition-all shadow-lg"
                >
                  Fix AI Connection
                </button>
              </div>
            </div>
          )}

          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-6xl font-black text-slate-200 uppercase tracking-[2em] opacity-10 pointer-events-none">COLOR ME</span>
          </div>
        </div>

        <div className="w-full space-y-6">
          <div className="space-y-4">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Tracing Practice</p>
            <div className="space-y-8">
              {settings.tracingRows.map((row, idx) => (
                <div key={idx} className="flex flex-col gap-2">
                  <div className="flex items-center gap-6 h-12 relative">
                    <div className="text-3xl font-black text-slate-800 w-24 font-tracing">{row.text}</div>
                    <div className="flex-1 flex items-center gap-12 h-full tracing-lines px-4">
                      {[...Array(row.count)].map((_, i) => (
                        <span key={i} className="text-4xl font-black text-slate-200 uppercase tracking-widest select-none font-tracing opacity-30 border-b-2 border-dashed border-slate-100 pb-1">
                          {row.text}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-auto pt-4 flex justify-between items-end">
        <div className="flex items-center gap-2">
          <input type="checkbox" checked={settings.parentsSignature} readOnly className="w-4 h-4 rounded border-slate-300 text-orange-500" />
          <span className="text-[8px] font-bold uppercase text-slate-400">Parents' Signature Required</span>
        </div>
        <div className="text-[8px] font-bold uppercase text-slate-300">Level {settings.ageLevel} • Coloring ID: #C99X2L</div>
      </div>
    </div>
  );
};

const Sidebar = ({ settings, setSettings, onGenerate, aiStatus }: { 
  settings: LabSettings, 
  setSettings: React.Dispatch<React.SetStateAction<LabSettings>>, 
  onGenerate: () => void,
  aiStatus: 'ready' | 'error' | 'quota-exceeded'
}) => {
  const addTracingRow = () => {
    setSettings(prev => ({
      ...prev,
      tracingRows: [...prev.tracingRows, { text: "", count: 5 }]
    }));
  };

  const removeTracingRow = (index: number) => {
    setSettings(prev => ({
      ...prev,
      tracingRows: prev.tracingRows.filter((_, i) => i !== index)
    }));
  };

  const updateTracingRow = (index: number, field: 'text' | 'count', value: string | number) => {
    setSettings(prev => ({
      ...prev,
      tracingRows: prev.tracingRows.map((row, i) => i === index ? { ...row, [field]: value } : row)
    }));
  };

  return (
    <div className="w-80 h-screen bg-white border-r border-slate-200 overflow-y-auto p-6 flex flex-col gap-8 no-scrollbar">
      <div className="flex items-center gap-2 text-slate-400 text-xs font-bold tracking-widest uppercase">
        <ChevronLeft className="w-4 h-4" />
        Hub
      </div>

      <section className="space-y-4">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lab Context</h3>
        <div className="space-y-3">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Student Name"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              value={settings.studentName}
              onChange={e => setSettings(prev => ({ ...prev, studentName: e.target.value }))}
            />
          </div>
          <div className="relative">
            <input 
              type="text" 
              placeholder="Teacher Name"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              value={settings.teacherName}
              onChange={e => setSettings(prev => ({ ...prev, teacherName: e.target.value }))}
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Age Level (1-10)</span>
            <div className="flex items-center gap-2 flex-1">
              <span className="text-[10px] font-bold text-orange-500 whitespace-nowrap">
                {settings.ageLevel < 4 ? "Toddler" : settings.ageLevel < 7 ? "Kid" : "Pro"}
              </span>
              <input 
                type="range" 
                min="1" max="10" 
                className="w-full accent-orange-500 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                value={settings.ageLevel}
                onChange={e => setSettings(prev => ({ ...prev, ageLevel: parseInt(e.target.value) }))}
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Rewards</span>
            <select 
              className="text-[10px] font-bold text-orange-500 uppercase bg-transparent border-none focus:ring-0 cursor-pointer"
              value={settings.rewards}
              onChange={e => setSettings(prev => ({ ...prev, rewards: e.target.value }))}
            >
              <option>Stars</option>
              <option>Badges</option>
              <option>Points</option>
            </select>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Page Frame Style</span>
            <select 
              className="text-[10px] font-bold text-orange-500 uppercase bg-transparent border-none focus:ring-0 cursor-pointer"
              value={settings.pageFrameStyle}
              onChange={e => setSettings(prev => ({ ...prev, pageFrameStyle: e.target.value }))}
            >
              <option>Stars</option>
              <option>Dots</option>
              <option>Clean</option>
            </select>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Scene Calibration</h3>
          <button className="flex items-center gap-1 text-[10px] font-bold text-orange-500 uppercase hover:opacity-80 transition-opacity">
            <RotateCcw className="w-3 h-3" />
            Randomize
          </button>
        </div>
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Hero Topics</label>
            <input 
              type="text" 
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none"
              value={settings.heroTopics}
              onChange={e => setSettings(prev => ({ ...prev, heroTopics: e.target.value }))}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Hero Count (L-M-R)</label>
            <select 
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none"
              value={settings.heroCount}
              onChange={e => setSettings(prev => ({ ...prev, heroCount: e.target.value }))}
            >
              <option>1 Hero (Centered)</option>
              <option>3 Heroes (L/M/R)</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Hero Size</label>
            <select 
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none"
              value={settings.heroSize}
              onChange={e => setSettings(prev => ({ ...prev, heroSize: e.target.value }))}
            >
              <option>80% Size</option>
              <option>100% Size</option>
              <option>120% Size</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Outline Weight</label>
            <div className="flex items-center gap-4">
              <input 
                type="range" 
                min="1" max="10" 
                className="w-full accent-orange-500 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                value={settings.outlineWeight}
                onChange={e => setSettings(prev => ({ ...prev, outlineWeight: parseInt(e.target.value) }))}
              />
              <span className="text-[10px] font-bold text-orange-500 uppercase whitespace-nowrap">{settings.outlineWeight}PX</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Full Color</span>
            <input 
              type="checkbox" 
              className="w-4 h-4 rounded border-slate-300 text-orange-500 focus:ring-orange-500"
              checked={settings.fullColor}
              onChange={e => setSettings(prev => ({ ...prev, fullColor: e.target.checked }))}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tracing Rows</h3>
          <button 
            onClick={addTracingRow}
            className="text-orange-500 hover:text-orange-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-3">
          {settings.tracingRows.map((row, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input 
                type="text" 
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none"
                value={row.text}
                onChange={e => updateTracingRow(idx, 'text', e.target.value)}
                placeholder="Text"
              />
              <input 
                type="number" 
                className="w-16 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none"
                value={row.count}
                onChange={e => updateTracingRow(idx, 'count', parseInt(e.target.value))}
              />
              <button 
                onClick={() => removeTracingRow(idx)}
                className="text-slate-300 hover:text-red-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Word Search Words</h3>
        <textarea 
          className="w-full h-24 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none resize-none"
          value={settings.wordSearchWords}
          onChange={e => setSettings(prev => ({ ...prev, wordSearchWords: e.target.value }))}
        />
      </section>

      <section className="space-y-4 mt-auto">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase">AI Engine Status</span>
            <div className="flex items-center gap-1.5">
              <div className={cn(
                "w-2 h-2 rounded-full",
                aiStatus === 'ready' ? "bg-green-500" : aiStatus === 'quota-exceeded' ? "bg-orange-500" : "bg-red-500"
              )} />
              <span className="text-[10px] font-bold uppercase">
                {aiStatus === 'ready' ? "Ready" : aiStatus === 'quota-exceeded' ? "Quota Limit" : "Error"}
              </span>
            </div>
          </div>
          {aiStatus === 'quota-exceeded' && (
            <p className="text-[9px] text-orange-600 leading-tight">
              Default API quota reached. High-quality hero images are disabled. Please add your own key in <b>AI Settings</b>.
            </p>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-500 uppercase">Generate Batch</span>
          <span className="text-[10px] font-bold text-orange-500 uppercase">{settings.generateBatch} Sets</span>
        </div>
        <input 
          type="range" 
          min="1" max="10" 
          className="w-full accent-orange-500 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
          value={settings.generateBatch}
          onChange={e => setSettings(prev => ({ ...prev, generateBatch: parseInt(e.target.value) }))}
        />
        <button 
          onClick={onGenerate}
          className="w-full bg-[#1a2332] hover:bg-[#252f41] text-white font-black uppercase tracking-widest py-4 rounded-full transition-all active:scale-95 shadow-xl shadow-indigo-900/10"
        >
          Generate All Pages
        </button>
      </section>
    </div>
  );
};

const PageHeader = ({ title, student, teacher, date, scoreLabel, scoreMax }: { title: string, student: string, teacher: string, date: string, scoreLabel: string, scoreMax: number }) => (
  <div className="border-b-2 border-slate-900 pb-4 mb-6">
    <div className="flex justify-between items-start mb-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[8px] font-bold uppercase text-slate-400">Student:</span>
          <span className="text-[10px] font-bold border-b border-slate-300 min-w-[100px]">{student}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[8px] font-bold uppercase text-slate-400">Teacher:</span>
          <span className="text-[10px] font-bold border-b border-slate-300 min-w-[100px]">{teacher}</span>
        </div>
      </div>
      <div className="text-center">
        <h4 className="text-[10px] font-black italic uppercase tracking-widest text-slate-800">{title}</h4>
        <div className="flex justify-center gap-1 mt-1">
          {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-2 h-2 text-slate-200" />)}
        </div>
      </div>
      <div className="text-right space-y-1">
        <div className="flex items-center justify-end gap-2">
          <span className="text-[8px] font-bold uppercase text-slate-400">Date:</span>
          <span className="text-[10px] font-bold">{date}</span>
        </div>
        <div className="inline-block border-2 border-slate-900 px-3 py-1 rounded-sm">
          <div className="text-[8px] font-black uppercase text-slate-400 leading-none mb-1">{scoreLabel}</div>
          <div className="text-lg font-black leading-none">/ {scoreMax}</div>
        </div>
      </div>
    </div>
  </div>
);

const WordSearchPage = ({ data, settings }: { data: any, settings: LabSettings }) => {
  const gridSize = data.grid.length;
  return (
    <div className="w-[595px] h-[842px] bg-white shadow-2xl rounded-3xl p-10 flex flex-col relative overflow-hidden print:shadow-none print:rounded-none">
      {/* Background Stars Frame */}
      {settings.pageFrameStyle === 'Stars' && (
        <div className="absolute inset-0 pointer-events-none opacity-10">
          <div className="absolute top-4 left-4 flex flex-col gap-8">
            {[...Array(10)].map((_, i) => <Star key={i} className="w-4 h-4 fill-slate-400" />)}
          </div>
          <div className="absolute top-4 right-4 flex flex-col gap-8">
            {[...Array(10)].map((_, i) => <Star key={i} className="w-4 h-4 fill-slate-400" />)}
          </div>
          <div className="absolute bottom-4 left-4 flex gap-8">
            {[...Array(6)].map((_, i) => <Star key={i} className="w-4 h-4 fill-slate-400" />)}
          </div>
          <div className="absolute bottom-4 right-4 flex gap-8">
            {[...Array(6)].map((_, i) => <Star key={i} className="w-4 h-4 fill-slate-400" />)}
          </div>
        </div>
      )}

      <PageHeader 
        title="WORD SEARCH LAB" 
        student={settings.studentName} 
        teacher={settings.teacherName} 
        date={settings.date}
        scoreLabel="Grade"
        scoreMax={10}
      />

      <div className="flex-1 flex flex-col items-center justify-center gap-8">
        <h2 className="text-4xl font-black italic uppercase tracking-tighter text-slate-400/30">WORD SOUP LAB</h2>
        
        <div className="bg-slate-50/50 rounded-[40px] p-10 border border-slate-100">
          <div className={cn(
            "grid gap-2",
            gridSize === 6 ? "grid-cols-6" : gridSize === 10 ? "grid-cols-10" : "grid-cols-12"
          )}>
            {data.grid.map((row: string[], r: number) => (
              row.map((cell: string, c: number) => (
                <div key={`${r}-${c}`} className={cn(
                  "flex items-center justify-center font-black text-slate-800",
                  gridSize === 6 ? "w-12 h-12 text-xl" : gridSize === 10 ? "w-8 h-8 text-sm" : "w-6 h-6 text-xs"
                )}>
                  {cell}
                </div>
              ))
            ))}
          </div>
        </div>

        <div className="w-full space-y-4">
          <p className="text-[10px] font-black uppercase text-center text-slate-400 tracking-widest">Can you find all these words?</p>
          <div className="flex flex-wrap justify-center gap-3">
            {data.words.map((word: string) => (
              <div key={word} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
                <div className="w-3 h-3 rounded-full border-2 border-slate-200" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">{word}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const HiddenObjectPage = ({ data, settings, onOpenAiSettings }: { data: any, settings: LabSettings, onOpenAiSettings: () => void }) => {
  return (
    <div className="w-[595px] h-[842px] bg-white shadow-2xl rounded-3xl p-10 flex flex-col relative overflow-hidden print:shadow-none print:rounded-none">
      {/* Background Stars Frame */}
      {settings.pageFrameStyle === 'Stars' && (
        <div className="absolute inset-0 pointer-events-none opacity-10">
          <div className="absolute top-4 left-4 flex flex-col gap-8">
            {[...Array(10)].map((_, i) => <Star key={i} className="w-4 h-4 fill-slate-400" />)}
          </div>
          <div className="absolute top-4 right-4 flex flex-col gap-8">
            {[...Array(10)].map((_, i) => <Star key={i} className="w-4 h-4 fill-slate-400" />)}
          </div>
        </div>
      )}

      <PageHeader 
        title="HIDDEN OBJECT QUEST" 
        student={settings.studentName} 
        teacher={settings.teacherName} 
        date={settings.date}
        scoreLabel="Found"
        scoreMax={6}
      />

      <div className="flex-1 flex flex-col items-center gap-6">
        <h2 className="text-4xl font-black italic uppercase tracking-tighter text-slate-800">{data.title}</h2>
        
        <div className="relative w-full aspect-[4/3] rounded-3xl border-4 border-slate-900 overflow-hidden bg-sky-100 shadow-inner">
          <img 
            src={data.imageUrl} 
            alt="Scene" 
            className={cn(
              "w-full h-full object-cover transition-all duration-700",
              data.isFallback && "blur-[2px] opacity-60 grayscale-[0.5]"
            )}
            referrerPolicy="no-referrer"
          />
          
          {data.isFallback && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-slate-900/40 backdrop-blur-[1px]">
              <div className="p-4 bg-white/90 rounded-2xl shadow-2xl border border-white/20 animate-in zoom-in duration-500 max-w-[240px]">
                <AlertTriangle className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                <p className="text-xs font-black uppercase text-slate-800 tracking-tight leading-tight mb-3">
                  AI Generation Failed<br/>
                  <span className="text-[10px] font-bold text-slate-500">Showing Placeholder Scene</span>
                </p>
                <button 
                  onClick={onOpenAiSettings}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest py-2 rounded-xl transition-all shadow-lg"
                >
                  Fix AI Connection
                </button>
              </div>
            </div>
          )}

          {/* Dynamic labels from generated objects - only show if NOT fallback or show as emojis */}
          {data.objectsToFind.slice(0, 6).map((obj: any, i: number) => {
            const positions = [
              { top: '15%', left: '15%', rotate: '-12deg' },
              { top: '45%', left: '8%', rotate: '12deg' },
              { top: '25%', right: '12%', rotate: '-6deg' },
              { bottom: '15%', right: '18%', rotate: '3deg' },
              { top: '65%', right: '25%', rotate: '15deg' },
              { bottom: '35%', left: '20%', rotate: '-8deg' }
            ];
            const pos = positions[i];
            return (
              <div 
                key={obj.id}
                className={cn(
                  "absolute select-none drop-shadow-lg transition-all duration-500",
                  data.isFallback ? "text-4xl opacity-40 hover:opacity-100" : "text-3xl opacity-20 hover:opacity-60"
                )}
                style={{ ...pos, transform: `rotate(${pos.rotate})` }}
              >
                {data.isFallback ? obj.emoji : obj.name.toUpperCase()}
              </div>
            );
          })}
        </div>

        <div className="w-full space-y-4">
          <p className="text-[10px] font-black uppercase text-center text-slate-400 tracking-widest">Find 6 objects in the picture</p>
          <div className="grid grid-cols-6 gap-2">
            {data.objectsToFind.map((obj: any) => (
              <div key={obj.id} className="flex flex-col items-center gap-2">
                <div className="w-16 h-16 bg-white border-2 border-slate-100 rounded-2xl flex items-center justify-center text-3xl shadow-sm relative group cursor-pointer hover:border-indigo-500 transition-colors">
                  {obj.emoji}
                  {obj.found && (
                    <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-0.5">
                      <CheckCircle2 className="w-3 h-3" />
                    </div>
                  )}
                </div>
                <span className="text-[8px] font-black uppercase tracking-widest text-slate-500 text-center">
                  {obj.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="mt-auto pt-4 flex justify-between items-end">
        <div className="space-y-1">
          <span className="text-[8px] font-bold uppercase text-slate-300">Parents' Signature:</span>
          <div className="w-40 border-b border-slate-200 h-6" />
        </div>
        <div className="text-[8px] font-bold uppercase text-slate-300">Level 1 • Quest ID: #X28H1DK8</div>
      </div>
    </div>
  );
};

export default function App() {
  const [settings, setSettings] = useState<LabSettings>({
    studentName: "",
    teacherName: "",
    date: new Date().toLocaleDateString(),
    ageLevel: 2,
    rewards: "Stars",
    pageFrameStyle: "Stars",
    heroTopics: "Supergirl",
    heroCount: "1 Hero (Centered)",
    heroSize: "80% Size",
    compositionDensity: "Standard",
    fullColor: true,
    wordSearchWords: DEFAULT_WORDS,
    generateBatch: 1,
    parentsSignature: true,
    outlineWeight: 3,
    positioning: "Randomize per page",
    enableBackground: true,
    pages: 4,
    format: "A4 Full",
    tracingRows: [
      { text: "S", count: 5 },
      { text: "Super", count: 5 }
    ],
    apiKeys: {
      gemini: "",
      openai: "",
      grok: ""
    }
  });

  const [pages, setPages] = useState<Page[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState<string>("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [aiStatus, setAiStatus] = useState<'ready' | 'error' | 'quota-exceeded'>('ready');

  const withTimeout = (promise: Promise<any>, timeoutMs: number) => {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), timeoutMs))
    ]);
  };

  const generateAIContent = async (topic: string) => {
    const apiKey = settings.apiKeys.gemini || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      setAiStatus('error');
      return null;
    }

    const ai = new GoogleGenAI({ apiKey });
    
    try {
      const response = await withTimeout(ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate educational content for a child (Age Level: ${settings.ageLevel}/10) about the superhero/topic "${topic}". 
        Return a JSON object with:
        - words: array of 5-8 related words for word search
        - hiddenObjects: array of 6 objects to find. Each object should have:
            - name: string
            - emoji: a single relevant emoji character
        - tracingText: array of 2-3 short words or letters for tracing practice.
        Example: { "words": ["hero", "cape"], "hiddenObjects": [{"name": "Star", "emoji": "⭐"}], "tracingText": ["S", "Super"] }`,
        config: { responseMimeType: "application/json" }
      }), 15000);

      setAiStatus('ready');
      return JSON.parse(response.text);
    } catch (error) {
      console.error("AI Content Error:", error);
      if (error instanceof Error && error.message.includes("quota")) setAiStatus('quota-exceeded');
      else setAiStatus('error');
      return null;
    }
  };

  const generateAIImage = async (prompt: string, type: 'hidden' | 'coloring') => {
    const apiKey = settings.apiKeys.gemini || process.env.GEMINI_API_KEY;
    if (!apiKey) return { 
      url: `https://picsum.photos/seed/${encodeURIComponent(prompt)}/800/600`, 
      isFallback: true 
    };

    const ai = new GoogleGenAI({ apiKey });
    
    const basePrompt = type === 'hidden' 
      ? `A professional children's book illustration of a whimsical hidden object scene. The main focus is a heroic character clearly recognizable as ${settings.heroTopics} (superhero with cape and costume). The scene is vibrant, artistic, and beautiful, with objects cleverly hidden in the environment.`
      : `A professional black and white line art coloring page for kids. The subject is the superhero ${settings.heroTopics} in a heroic, dynamic pose. Bold, clean outlines, high contrast, no shading, beautiful composition.`;

    try {
      const response = await withTimeout(ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: basePrompt }] },
        config: { imageConfig: { aspectRatio: "4:3", imageSize: "1K" } }
      }), 30000);

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          setAiStatus('ready');
          return { url: `data:image/png;base64,${part.inlineData.data}`, isFallback: false };
        }
      }
    } catch (error) {
      console.error("AI Image Error:", error);
      if (error instanceof Error && error.message.includes("quota")) setAiStatus('quota-exceeded');
    }
    return { 
      url: `https://picsum.photos/seed/${encodeURIComponent(settings.heroTopics)}-hero/800/600`, 
      isFallback: true 
    };
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGenerationStep("Analyzing Topic...");
    
    try {
      const topic = settings.heroTopics;
      const aiContent = await generateAIContent(topic);

      setGenerationStep("Drawing Hero Illustrations...");
      // Parallelize image generation with specific hero-focused prompts
      const [hiddenImage, coloringImage] = await Promise.all([
        generateAIImage(topic, 'hidden'),
        generateAIImage(topic, 'coloring')
      ]);

      setGenerationStep("Building Quest Pages...");

      const newPages: Page[] = [];
      const words = aiContent?.words || settings.wordSearchWords.split(',').map(w => w.trim()).filter(w => w);
      
      if (aiContent?.tracingText) {
        setSettings(prev => ({
          ...prev,
          tracingRows: aiContent.tracingText.map((t: string) => ({ text: t, count: 5 }))
        }));
      }

      // Dynamic Grid Size based on Age Level (1-10)
      const gridSize = settings.ageLevel <= 3 ? 6 : settings.ageLevel <= 6 ? 10 : 12;

      // Generate Word Search
      newPages.push({
        id: Math.random().toString(36).substr(2, 9),
        type: 'word-search',
        data: {
          grid: placeWordsInGrid(words, gridSize),
          words: words,
          foundWords: []
        }
      });

      // Generate Hidden Object
      newPages.push({
        id: Math.random().toString(36).substr(2, 9),
        type: 'hidden-object',
        data: {
          title: topic.toUpperCase(),
          imageUrl: hiddenImage.url,
          isFallback: hiddenImage.isFallback,
          objectsToFind: aiContent?.hiddenObjects?.map((obj: any, i: number) => ({
            id: String(i),
            name: obj.name,
            emoji: obj.emoji,
            found: false
          })) || [
            { id: '1', name: 'Cape', emoji: '🧥', found: false },
            { id: '2', name: 'Sky', emoji: '☁️', found: false },
          ]
        }
      });

      // Generate Coloring Page
      newPages.push({
        id: Math.random().toString(36).substr(2, 9),
        type: 'coloring',
        data: { 
          imageUrl: coloringImage.url,
          isFallback: coloringImage.isFallback
        }
      });

      setPages(newPages);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (error) {
      console.error("Generation failed:", error);
      alert("Generation took too long or failed. Please check your API key in Settings.");
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    handleGenerate();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] font-sans text-slate-900 overflow-hidden">
      <Sidebar settings={settings} setSettings={setSettings} onGenerate={handleGenerate} aiStatus={aiStatus} />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-black italic uppercase tracking-tighter text-slate-800">Educational Quest Lab</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-[10px] font-black uppercase tracking-widest text-indigo-600 rounded-lg transition-all border border-indigo-100 shadow-sm"
            >
              <Settings2 className="w-4 h-4" />
              AI Settings
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all">
              <Layout className="w-3 h-3" />
              Export .HTM
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-orange-50 hover:bg-orange-100 text-[10px] font-black uppercase tracking-widest text-orange-600 rounded-lg transition-all">
              <FileText className="w-3 h-3" />
              Export Word
            </button>
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 px-6 py-2 bg-[#1a2332] hover:bg-[#252f41] text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all shadow-lg shadow-indigo-900/10"
            >
              <Printer className="w-3 h-3" />
              Print PDF
            </button>
          </div>
        </header>

        {/* Preview Area */}
        <div className="flex-1 overflow-y-auto p-12 flex flex-col items-center gap-12 no-scrollbar bg-slate-100/50">
          {aiStatus === 'quota-exceeded' && (
            <div className="w-full max-w-[595px] p-6 bg-orange-50 border-2 border-orange-200 rounded-[32px] flex items-center gap-6 animate-in fade-in slide-in-from-top-4 duration-500 shadow-xl shadow-orange-900/5">
              <div className="p-3 bg-orange-100 rounded-2xl">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
              <div className="flex-1">
                <p className="text-[10px] font-black text-orange-800 uppercase tracking-widest mb-1">AI Quota Limit Reached</p>
                <p className="text-xs text-orange-700 leading-relaxed">The default API key is exhausted. Images are currently generic (like the books shown). Please add your own <b>Gemini API Key</b> in <b>AI Settings</b> to restore high-quality, topic-accurate hero images.</p>
              </div>
              <button 
                onClick={() => setIsSettingsOpen(true)}
                className="px-5 py-3 bg-orange-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-orange-700 transition-all shadow-lg shadow-orange-600/20 active:scale-95"
              >
                Fix Now
              </button>
            </div>
          )}
          <AnimatePresence mode="wait">
            {isGenerating ? (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-full gap-6"
              >
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-indigo-100 rounded-full" />
                  <div className="absolute inset-0 w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                </div>
                <div className="text-center space-y-2">
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400">Generating your quest...</p>
                  <p className="text-[10px] font-bold text-indigo-500 uppercase animate-pulse">{generationStep}</p>
                </div>
                <button 
                  onClick={() => setIsGenerating(false)}
                  className="mt-4 px-4 py-2 text-[8px] font-black uppercase tracking-widest text-slate-300 hover:text-slate-500 transition-colors"
                >
                  Cancel Generation
                </button>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-12"
              >
                {pages.map(page => (
                  <div key={page.id} className="print:m-0 print:p-0">
                    {page.type === 'word-search' && <WordSearchPage data={page.data} settings={settings} />}
                    {page.type === 'hidden-object' && <HiddenObjectPage data={page.data} settings={settings} onOpenAiSettings={() => setIsSettingsOpen(true)} />}
                    {page.type === 'coloring' && <ColoringPage settings={settings} data={page.data} onOpenAiSettings={() => setIsSettingsOpen(true)} />}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Print Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * { visibility: hidden; }
          .print\\:m-0, .print\\:m-0 * { visibility: visible; }
          .print\\:m-0 { position: absolute; left: 0; top: 0; width: 100%; }
          @page { size: A4; margin: 0; }
          .no-scrollbar::-webkit-scrollbar { display: none; }
        }
      `}} />
      <SettingsModal 
        settings={settings} 
        setSettings={setSettings} 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </div>
  );
}
