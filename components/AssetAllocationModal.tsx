import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { AssetAllocation } from '../types';
import { calculateWeightedAverageReturn } from '../services/calculator';

interface AssetAllocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  allocations: AssetAllocation[];
  onSave: (newAllocations: AssetAllocation[], useAllocation: boolean) => void;
  isUsingAllocation: boolean;
}

const PRESET_COLORS = [
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#eab308', // Yellow
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#f43f5e', // Rose
  '#6366f1', // Indigo
  '#84cc16', // Lime
];

export const AssetAllocationModal: React.FC<AssetAllocationModalProps> = ({
  isOpen,
  onClose,
  allocations,
  onSave,
  isUsingAllocation
}) => {
  const [localAllocations, setLocalAllocations] = useState<AssetAllocation[]>(allocations);
  const [toggleActive, setToggleActive] = useState(isUsingAllocation);

  useEffect(() => {
    if (isOpen) {
      setLocalAllocations(allocations);
      setToggleActive(isUsingAllocation);
    }
  }, [isOpen, allocations, isUsingAllocation]);

  if (!isOpen) return null;

  const totalPercentage = localAllocations.reduce((sum, item) => sum + item.percentage, 0);
  const weightedReturn = calculateWeightedAverageReturn(localAllocations);

  const handleUpdate = (id: string, field: keyof AssetAllocation, value: any) => {
    setLocalAllocations(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const handleAddAsset = () => {
    const newId = Date.now().toString();
    const randomColor = PRESET_COLORS[localAllocations.length % PRESET_COLORS.length];
    
    // Calculate remaining percentage
    const currentTotal = localAllocations.reduce((sum, item) => sum + item.percentage, 0);
    const suggestedPercentage = Math.max(0, 100 - currentTotal);

    const newAsset: AssetAllocation = {
      id: newId,
      name: 'Yeni Varlık',
      percentage: suggestedPercentage,
      expectedReturn: 0,
      color: randomColor
    };
    
    setLocalAllocations([...localAllocations, newAsset]);
  };

  const handleRemoveAsset = (id: string) => {
    setLocalAllocations(prev => prev.filter(item => item.id !== id));
  };

  const handleSave = () => {
    onSave(localAllocations, toggleActive);
    onClose();
  };

  // Prepare data for PieChart
  const chartData = localAllocations.map(a => ({
    name: a.name,
    value: a.percentage,
    color: a.color
  })).filter(a => a.value > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-none sm:rounded-2xl shadow-2xl w-full max-w-5xl flex flex-col h-[100dvh] sm:h-[85vh] border-0 sm:border border-slate-200 dark:border-slate-800 overflow-hidden ring-1 ring-white/10 transition-all">
        
        {/* Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md flex flex-row justify-between items-center gap-2 shrink-0 z-20">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-purple-100 dark:bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M2.25 13.5a8.25 8.25 0 018.25-8.25.75.75 0 01.75.75v6.75H18a.75.75 0 01.75.75 8.25 8.25 0 01-16.5 0z" clipRule="evenodd" />
                  <path fillRule="evenodd" d="M12.75 3a.75.75 0 01.75-.75 8.25 8.25 0 018.25 8.25.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V3z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="hidden sm:inline">Varlık Dağılımı</span>
              <span className="sm:hidden">Dağılım</span>
            </h3>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
             {/* Toggle Switch */}
             <button 
                onClick={() => setToggleActive(!toggleActive)}
                className={`flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-1.5 rounded-lg border transition-all ${
                  toggleActive 
                  ? 'bg-purple-50 dark:bg-purple-900/10 border-purple-200 dark:border-purple-800' 
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
             >
                <div className="flex flex-col items-start">
                  <span className={`text-[10px] font-bold uppercase tracking-wide ${toggleActive ? 'text-purple-700 dark:text-purple-300' : 'text-slate-500'}`}>
                    {toggleActive ? 'Aktif' : 'Pasif'}
                  </span>
                </div>
                <div className={`relative inline-flex h-4 w-8 sm:h-5 sm:w-9 items-center rounded-full transition-colors ${toggleActive ? 'bg-purple-600' : 'bg-slate-300 dark:bg-slate-600'}`}>
                  <span className={`inline-block h-3 w-3 sm:h-3.5 sm:w-3.5 transform rounded-full bg-white shadow transition-transform ${toggleActive ? 'translate-x-4' : 'translate-x-1'}`} />
                </div>
             </button>
             
             <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
             </button>
          </div>
        </div>

        {/* Content Body: Split View (Column on Mobile, Row on Desktop) */}
        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden bg-slate-50/50 dark:bg-[#0b1120]">
            
            {/* Left: Asset List */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 custom-scrollbar min-h-0">
              <div className="flex flex-col gap-3">
              {localAllocations.map((asset) => (
                <div 
                  key={asset.id} 
                  className="group relative grid grid-cols-12 gap-3 sm:gap-6 p-3 sm:p-5 bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm hover:shadow-md hover:border-purple-200 dark:hover:border-purple-800 transition-all duration-200"
                >
                   {/* Left Accent Bar */}
                   <div className="absolute left-0 top-3 bottom-3 w-1 rounded-r-lg" style={{ backgroundColor: asset.color }}></div>
                   
                   {/* Name & Slider Section */}
                   <div className="col-span-12 sm:col-span-7 flex flex-col gap-2 pl-2">
                      <input 
                         type="text"
                         value={asset.name}
                         onChange={(e) => handleUpdate(asset.id, 'name', e.target.value)}
                         className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white bg-transparent border-none p-0 focus:ring-0 placeholder-slate-400 focus:text-purple-600 dark:focus:text-purple-400 transition-colors w-full"
                         placeholder="Varlık Adı"
                       />
                      <div className="flex items-center gap-2 pt-1">
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={asset.percentage}
                          onChange={(e) => handleUpdate(asset.id, 'percentage', parseInt(e.target.value))}
                          className="w-full h-1.5 bg-slate-100 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-600 hover:accent-purple-500"
                        />
                      </div>
                   </div>

                   {/* Inputs Group - Right Aligned on Desktop */}
                   <div className="col-span-12 sm:col-span-5 flex items-center justify-between sm:justify-end gap-3 sm:gap-4 border-t sm:border-t-0 border-slate-100 dark:border-slate-700 pt-3 sm:pt-0">
                      
                      {/* Weight Input */}
                      <div className="flex flex-col items-center">
                         <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Ağırlık</label>
                         <div className="relative group/input w-16 sm:w-20">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={asset.percentage}
                              onChange={(e) => handleUpdate(asset.id, 'percentage', parseFloat(e.target.value))}
                              className="w-full py-1.5 pl-2 pr-5 sm:pr-6 text-center font-bold text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all tabular-nums text-xs sm:text-sm"
                            />
                            <span className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 text-[10px] sm:text-xs text-slate-400 group-focus-within/input:text-purple-500 transition-colors">%</span>
                         </div>
                      </div>

                      {/* Return Input */}
                      <div className="flex flex-col items-center">
                         <label className="text-[9px] font-bold text-emerald-600/70 dark:text-emerald-400/70 uppercase tracking-wider mb-1">Getiri</label>
                         <div className="relative group/input w-16 sm:w-20">
                            <input
                              type="number"
                              min="0"
                              value={asset.expectedReturn}
                              onChange={(e) => handleUpdate(asset.id, 'expectedReturn', parseFloat(e.target.value))}
                              className="w-full py-1.5 pl-2 pr-5 sm:pr-6 text-center font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all tabular-nums text-xs sm:text-sm"
                            />
                            <span className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 text-[10px] sm:text-xs text-emerald-500 group-focus-within/input:text-emerald-600 transition-colors">%</span>
                         </div>
                      </div>

                      <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 hidden sm:block mx-1"></div>

                      <button 
                        onClick={() => handleRemoveAsset(asset.id)}
                        className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        title="Varlığı Sil"
                      >
                         <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                          <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" />
                        </svg>
                      </button>
                   </div>
                </div>
              ))}
              </div>
              
              <button 
                onClick={handleAddAsset}
                className="w-full py-3.5 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-slate-500 dark:text-slate-400 font-medium hover:border-purple-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/10 transition-all flex items-center justify-center gap-2 group mb-6 lg:mb-0"
              >
                <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 group-hover:bg-purple-500 group-hover:text-white flex items-center justify-center transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                    <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                  </svg>
                </div>
                Yeni Varlık Ekle
              </button>
            </div>

            {/* Right: Summary & Chart - Stacked on Mobile */}
            <div className="lg:w-[350px] bg-white dark:bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-[-10px_0_30px_rgba(0,0,0,0.02)] z-10 shrink-0">
               
               <div className="p-4 sm:p-5 pb-0 shrink-0">
                 <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                   <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
                   Portföy Özeti
                 </h4>
               </div>

               {/* Chart Container */}
               <div className="h-[150px] sm:h-[200px] w-full relative shrink-0">
                 <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                        stroke="none"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                         formatter={(value: number) => [`%${value}`, 'Ağırlık']}
                         contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                         itemStyle={{ color: '#fff' }}
                      />
                    </PieChart>
                 </ResponsiveContainer>
                 {/* Center Text */}
                 <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">Toplam</span>
                    <span className={`text-xl sm:text-2xl font-bold tabular-nums ${totalPercentage === 100 ? 'text-slate-900 dark:text-white' : 'text-orange-500'}`}>
                      %{totalPercentage}
                    </span>
                 </div>
               </div>

               {/* Asset Legend - Scrollable if too many items, but limit height on mobile */}
               <div className="flex-1 overflow-y-auto px-4 sm:px-5 custom-scrollbar max-h-[120px] lg:max-h-none lg:min-h-[100px]">
                 <div className="space-y-2 pb-4">
                 {localAllocations.map(asset => (
                   <div key={asset.id} className="flex justify-between items-center text-xs sm:text-sm p-1.5 sm:p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <div className="flex items-center gap-2.5 overflow-hidden">
                         <span className="w-2.5 h-2.5 rounded-full shadow-sm shrink-0" style={{ backgroundColor: asset.color }}></span>
                         <span className="text-slate-600 dark:text-slate-300 font-medium truncate">{asset.name}</span>
                      </div>
                      <div className="text-right flex items-center gap-3 shrink-0">
                         <span className="font-bold text-slate-900 dark:text-white tabular-nums">%{asset.percentage}</span>
                         <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 font-medium tabular-nums border border-emerald-100 dark:border-emerald-900/30">
                           %{asset.expectedReturn}
                         </span>
                      </div>
                   </div>
                 ))}
                 </div>
               </div>

               {/* Weighted Return Card (Sticky Bottom) */}
               <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800 mt-auto shrink-0 pb-6 sm:pb-5">
                  <div className="flex justify-between items-end mb-3 sm:mb-4">
                     <div>
                       <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">Ortalama Getiri</span>
                       <div className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-500 dark:from-purple-400 dark:to-indigo-300 tabular-nums leading-none">
                          %{weightedReturn.toFixed(2)}
                       </div>
                     </div>
                     <div className="text-right">
                       <div className={`text-[10px] font-bold px-2 py-1 rounded-md inline-block uppercase tracking-wide ${totalPercentage === 100 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'}`}>
                          {totalPercentage === 100 ? 'Dengeli' : 'Dengesiz'}
                       </div>
                     </div>
                  </div>
                  
                  <div className="flex gap-3">
                    <button 
                      onClick={onClose}
                      className="flex-1 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl transition-all"
                    >
                      İptal
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={totalPercentage !== 100}
                      className={`flex-1 py-2.5 text-xs sm:text-sm font-bold text-white rounded-xl shadow-lg transition-all transform active:scale-[0.98] ${
                        totalPercentage === 100 
                        ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-purple-500/20' 
                        : 'bg-slate-300 dark:bg-slate-700 cursor-not-allowed text-slate-500'
                      }`}
                    >
                      {totalPercentage === 100 ? 'Kaydet' : '%100 Yapın'}
                    </button>
                  </div>
               </div>
            </div>
        </div>
      </div>
    </div>
  );
};