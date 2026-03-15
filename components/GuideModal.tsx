import React, { useState } from 'react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'concepts' | 'usage' | 'strategy' | 'features';

export const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('concepts');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-0 sm:p-4 md:p-6 bg-slate-900/80 backdrop-blur-md animate-fade-in">
      {/* Container: Adjusted height to dvh for mobile browsers, width full on mobile */}
      <div className="bg-white dark:bg-slate-900 rounded-none sm:rounded-2xl shadow-2xl w-full max-w-5xl flex flex-col h-[100dvh] sm:h-[90vh] border-0 sm:border border-slate-200 dark:border-slate-800 overflow-hidden ring-1 ring-white/10 transition-all">
        
        {/* Header */}
        <div className="px-4 py-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shrink-0 z-10">
          <div className="flex items-center gap-3 sm:gap-4">
             <div className="p-2 sm:p-3 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl shadow-lg shadow-indigo-500/20 text-white ring-1 ring-white/20">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 sm:w-7 sm:h-7">
                  <path d="M11.25 4.533A9.707 9.707 0 006 3a9.735 9.735 0 00-3.25.555.75.75 0 00-.5.707v14.25a.75.75 0 001 .707A8.237 8.237 0 016 18.75c1.995 0 3.823.707 5.25 1.886V4.533zM12.75 20.636A8.214 8.214 0 0118 18.75c.966 0 1.89.166 2.75.472V5.512c-.86-.306-1.784-.472-2.75-.472a9.707 9.707 0 00-5.25 1.533v14.063z" />
               </svg>
             </div>
             <div>
               <h3 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight leading-tight">Finansal Okuryazarlık</h3>
               <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">Paranızın geleceğini doğru okuyun</p>
             </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Sidebar + Content Layout */}
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden relative">
            
            {/* Sidebar Navigation: Horizontal scroll on mobile, Vertical on Desktop */}
            <div className="w-full md:w-72 bg-slate-50/90 dark:bg-[#0f1523] border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 p-2 sm:p-4 shrink-0 flex md:flex-col gap-2 overflow-x-auto md:overflow-visible hide-scrollbar z-20">
              {[
                { 
                  id: 'concepts', 
                  label: 'Kavramlar', 
                  fullLabel: 'Temel Kavramlar',
                  sub: 'Nominal vs Reel',
                  icon: 'M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5' 
                },
                { 
                  id: 'usage', 
                  label: 'Rehber', 
                  fullLabel: 'Uygulama Rehberi',
                  sub: 'Parametreler',
                  icon: 'M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m-9 0V12.695a2.25 2.25 0 012.036-2.234l6.304-.734m-8.34 2.983A22.5 22.5 0 0112 9a22.5 22.5 0 014.288.411m-8.628 3.332A22.5 22.5 0 0112 12a22.5 22.5 0 013.918.347m-3.918-6.197a22.5 22.5 0 01-1.636 6.197M12 5.853z' 
                },
                {
                  id: 'strategy',
                  label: 'Strateji',
                  fullLabel: 'Yatirim Stratejisi',
                  sub: 'Bilesik Getiri',
                  icon: 'M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z'
                },
                {
                  id: 'features',
                  label: 'Ozellikler',
                  fullLabel: 'Gelismis Ozellikler',
                  sub: 'Monte Carlo & Daha Fazla',
                  icon: 'M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z'
                }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center md:items-start gap-3 px-3 sm:px-4 py-2 sm:py-4 rounded-xl text-left transition-all whitespace-nowrap md:whitespace-normal group border shrink-0
                    ${activeTab === tab.id
                      ? 'bg-white dark:bg-slate-800 border-indigo-200 dark:border-indigo-500/30 shadow-md ring-1 ring-indigo-500/20'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-200 dark:hover:border-slate-700'
                    }`}
                >
                  <div className={`p-1.5 sm:p-2 rounded-lg transition-colors shrink-0 ${activeTab === tab.id ? 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 group-hover:bg-slate-300 dark:group-hover:bg-slate-700'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 sm:w-6 sm:h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d={tab.icon} />
                    </svg>
                  </div>
                  <div>
                    {/* Mobile Label vs Desktop Label */}
                    <span className={`block text-xs sm:text-sm font-bold md:hidden ${activeTab === tab.id ? 'text-indigo-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                      {tab.label}
                    </span>
                    <span className={`hidden md:block text-sm font-bold ${activeTab === tab.id ? 'text-indigo-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                      {tab.fullLabel}
                    </span>
                    
                    <span className="hidden md:block text-xs text-slate-500 dark:text-slate-500 mt-0.5 font-medium">
                      {tab.sub}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-10 bg-white dark:bg-slate-900 custom-scrollbar overscroll-contain pb-20 sm:pb-10">
                {activeTab === 'concepts' && (
                  <div className="space-y-6 sm:space-y-10 animate-fade-in max-w-4xl mx-auto">
                    
                    {/* Intro */}
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2 sm:mb-4">Para İlüzyonu Nedir?</h2>
                      <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                        Cebinizdeki paranın üzerindeki sayı artarken, o parayla alabildiğiniz şeyler azalıyorsa "Para İlüzyonu" yaşıyorsunuz demektir. Bu uygulama, bu ilüzyonu kaldırıp size gerçeği göstermek için tasarlandı.
                      </p>
                    </div>

                    {/* Visual Comparison */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                       {/* Nominal Card */}
                       <div className="p-4 sm:p-6 bg-blue-50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-800/30 relative overflow-hidden group hover:shadow-lg transition-shadow">
                          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-24 h-24 sm:w-32 sm:h-32 text-blue-600">
                              <path d="M12 7.5a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z" />
                              <path fillRule="evenodd" d="M1.5 4.875C1.5 3.839 2.34 3 3.375 3h17.25c1.035 0 1.875.84 1.875 1.875v9.75c0 1.036-.84 1.875-1.875 1.875H3.375A1.875 1.875 0 011.5 14.625v-9.75zM8.25 9.75a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM18.75 9a.75.75 0 00-.75.75v.008c0 .414.336.75.75.75h.008a.75.75 0 00.75-.75V9.75a.75.75 0 00-.75-.75h-.008zM4.5 9.75A.75.75 0 015.25 9h.008a.75.75 0 01.75.75v.008a.75.75 0 01-.75.75H5.25a.75.75 0 01-.75-.75V9.75z" clipRule="evenodd" />
                              <path d="M2.25 18a.75.75 0 000 1.5c5.4 0 10.63.722 15.6 2.075 1.19.324 2.4-.558 2.4-1.82V18.75a.75.75 0 00-.75-.75H2.25z" />
                            </svg>
                          </div>
                          <span className="inline-block px-2.5 py-1 rounded-md bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-2 sm:mb-3">Grafikte Mavi Alan</span>
                          <h3 className="text-lg sm:text-xl font-bold text-blue-900 dark:text-blue-100 mb-2">Nominal Değer</h3>
                          <p className="text-xs sm:text-sm text-blue-800/80 dark:text-blue-200/70 mb-4">
                             Banka hesabınızda veya yatırım uygulamanızda gördüğünüz rakamdır.
                          </p>
                          <div className="bg-white/60 dark:bg-black/20 p-3 rounded-lg text-xs sm:text-sm text-blue-900 dark:text-blue-200">
                             <strong>Örnek:</strong> 10 yıl sonra hesabınızda <strong>5.000.000 TL</strong> görünebilir.
                          </div>
                       </div>

                       {/* Real Card */}
                       <div className="p-4 sm:p-6 bg-emerald-50 dark:bg-emerald-900/10 rounded-2xl border border-emerald-100 dark:border-emerald-800/30 relative overflow-hidden group hover:shadow-lg transition-shadow">
                          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-24 h-24 sm:w-32 sm:h-32 text-emerald-600">
                              <path fillRule="evenodd" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A47.654 47.654 0 0112 3a47.654 47.654 0 016.75 1.97M6.375 4.285c1.78-.648 3.657-1.025 5.625-1.025s3.844.377 5.625 1.025M18.75 4.971v12.54a22.15 22.15 0 01-6.75 2.385m0 0a22.14 22.14 0 01-6.75-2.385V4.97m0 0a47.532 47.532 0 00-5.625 1.058m0 0c0 1.118-.335 2.01-.913 2.583m9.134-3.642a47.534 47.534 0 01-5.625-1.058" />
                            </svg>
                          </div>
                          <span className="inline-block px-2.5 py-1 rounded-md bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-2 sm:mb-3">Grafikte Yeşil Alan</span>
                          <h3 className="text-lg sm:text-xl font-bold text-emerald-900 dark:text-emerald-100 mb-2">Reel (Gerçek) Değer</h3>
                          <p className="text-xs sm:text-sm text-emerald-800/80 dark:text-emerald-200/70 mb-4">
                             Paranızın enflasyon etkisi arındırıldıktan sonraki <strong>bugünkü alım gücüdür</strong>.
                          </p>
                          <div className="bg-white/60 dark:bg-black/20 p-3 rounded-lg text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
                             <strong>Gerçek:</strong> 5 Milyon TL, o gün aslında bugünün <strong>750.000 TL</strong>'sine eşdeğer olabilir.
                          </div>
                       </div>
                    </div>

                    {/* Analogy */}
                    <div className="bg-slate-100 dark:bg-slate-800 p-4 sm:p-6 rounded-2xl flex gap-3 sm:gap-5 items-start">
                        <div className="text-3xl sm:text-4xl shrink-0">🍔</div>
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white mb-2">Hamburger Endeksi Örneği</h4>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            Bugün 1.000 TL ile <strong>5 adet</strong> hamburger alabiliyorsunuz. <br/>
                            1 yıl sonra paranızı %50 faize yatırdınız ve 1.500 TL oldu (Nominal Artış). <br/>
                            Ancak enflasyon %100 oldu ve hamburger fiyatı 2 katına çıktı. <br/>
                            Artık 1.500 TL ile sadece <strong>3.75 adet</strong> hamburger alabiliyorsunuz. <br/>
                            <span className="text-red-500 dark:text-red-400 font-bold block mt-2">Sonuç: Paranız sayısal olarak arttı ama hamburger bazında fakirleştiniz (Reel Zarar).</span>
                          </p>
                        </div>
                    </div>
                  </div>
                )}

                {activeTab === 'usage' && (
                  <div className="space-y-6 sm:space-y-8 animate-fade-in max-w-4xl mx-auto">
                    
                    <div className="mb-4 sm:mb-6">
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2">Parametreleri Doğru Kullanmak</h2>
                      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                        Doğru bir simülasyon için aşağıdaki alanların ne anlama geldiğini bilmek çok önemlidir.
                      </p>
                    </div>

                    <div className="space-y-4 sm:space-y-6">
                      {/* Input Item */}
                      <div className="flex gap-3 sm:gap-4 p-3 sm:p-4 border border-slate-100 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                         <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold shrink-0 text-sm sm:text-base">1</div>
                         <div>
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">Başlangıç Sermayesi & Aylık Tasarruf</h4>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                               Şu an kenarda duran toplu paranız ve her ay maaşınızdan ayırabileceğiniz net tutar.
                            </p>
                         </div>
                      </div>

                      {/* Input Item - Critical */}
                      <div className="flex gap-3 sm:gap-4 p-3 sm:p-4 border-l-4 border-l-orange-500 bg-orange-50/30 dark:bg-orange-900/10 rounded-r-xl">
                         <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold shrink-0 text-sm sm:text-base">!</div>
                         <div>
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">Tasarruf Artışı (Çok Önemli)</h4>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                               Maaşınıza zam geldiğinde (örn: %30), kenara koyduğunuz parayı da %30 artırmazsanız, tasarrufunuz zamanla "kuş olur". Bu oran genellikle <strong>yıllık enflasyon oranına yakın</strong> olmalıdır.
                            </p>
                         </div>
                      </div>

                       {/* Input Item */}
                      <div className="flex gap-3 sm:gap-4 p-3 sm:p-4 border border-slate-100 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                         <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold shrink-0 text-sm sm:text-base">3</div>
                         <div>
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">Yıllık Yatırım Getirisi</h4>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                               Paranızın yılda ortalama ne kadar büyüyeceği.
                               <br />
                               <span className="text-[10px] sm:text-xs text-slate-500 mt-1 block font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded w-fit">
                                  Borsa: ~%30-80 | Altın: ~%20-50
                               </span>
                            </p>
                         </div>
                      </div>

                      {/* Input Item */}
                       <div className="flex gap-3 sm:gap-4 p-3 sm:p-4 border border-slate-100 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                         <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400 font-bold shrink-0 text-sm sm:text-base">4</div>
                         <div>
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">Beklenen Enflasyon</h4>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                               Her şeyin fiyatının yıllık ortalama artış hızı. Bu oran yatırım getirinizden yüksekse, reel olarak para kaybedersiniz.
                            </p>
                         </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'features' && (
                  <div className="space-y-6 sm:space-y-8 animate-fade-in max-w-4xl mx-auto">
                    <div className="mb-4 sm:mb-6">
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2">Gelismis Ozellikler</h2>
                      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                        Simulasyonunuzu daha gercekci ve detayli hale getiren araclari taniyin.
                      </p>
                    </div>

                    <div className="space-y-4">
                      {[
                        {
                          icon: '📊',
                          color: 'violet',
                          title: 'Senaryo Karsilastirma',
                          desc: 'Farkli parametrelerle (orne. farkli getiri oranlari, farkli tasarruf miktarlari) senaryolar kaydedin ve bunlari yan yana kiyaslayin. Hangi stratejinin daha iyi sonuc verdigini gorsel olarak analiz edin.',
                          howTo: 'Ust menude "Senaryolar" butonuna tiklayin.'
                        },
                        {
                          icon: '📈',
                          color: 'amber',
                          title: 'Tarihsel Veri Entegrasyonu',
                          desc: 'BIST 100, altin, USD/TRY ve mevduat icin 2005-2024 arasi gercek getiri ve enflasyon verilerini kullanarak simulasyonunuzu gecmis performansa dayandirin.',
                          howTo: 'Ust menude "Tarihsel" butonuna tiklayin, varlik sinifi ve yil araligi secin.'
                        },
                        {
                          icon: '🎲',
                          color: 'purple',
                          title: 'Monte Carlo Simulasyonu',
                          desc: 'Getiri oranlarinin belirsizligini modellemek icin binlerce rastgele simulasyon calistirir. P10 (kotumser) ile P90 (iyimser) arasindaki olasilik araligini gosterir. Hedefinize ulasma olasiligini yuzde olarak hesaplar.',
                          howTo: 'Grafik uzerindeki "Monte Carlo" toggle\'ini acin.'
                        },
                        {
                          icon: '⭐',
                          color: 'amber',
                          title: 'Kilometre Taslari',
                          desc: 'Servetinizin 100K, 250K, 500K, 1M gibi onemli esik degerlerine ne zaman ulasacagini gosterir. Hem nominal hem reel bakiyeleri takip eder.',
                          howTo: 'Sonuc kartlarinin altindaki "Kilometre Taslari" basligi ile acilir.'
                        },
                        {
                          icon: '🔄',
                          color: 'orange',
                          title: 'Enflasyona Esle',
                          desc: 'Tasarruf artisinizi otomatik olarak her yilin enflasyon oranina eslestirerek, aliminiz gucunu sabit tutmanizi saglar.',
                          howTo: '"Tasarruf Artisi" yanindaki "Enf. Esle" butonunu etkinlestirin.'
                        },
                        {
                          icon: '📑',
                          color: 'blue',
                          title: 'PDF & Excel Raporu',
                          desc: 'Simulasyon sonuclarinizi PDF veya Excel formatinda indirin. PDF raporu grafik goruntusunu, ozet metrikleri ve yillik veri tablosunu icerir.',
                          howTo: 'Grafigin altindaki Excel veya PDF butonlarini kullanin.'
                        },
                      ].map((feature, i) => (
                        <div key={i} className="flex gap-3 sm:gap-4 p-3 sm:p-4 border border-slate-100 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                          <div className="text-2xl shrink-0 mt-0.5">{feature.icon}</div>
                          <div>
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{feature.title}</h4>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{feature.desc}</p>
                            <p className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 mt-1.5 font-medium">
                              Nasil: {feature.howTo}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'strategy' && (
                  <div className="space-y-6 sm:space-y-8 animate-fade-in max-w-4xl mx-auto">

                     <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                        {/* Strategy Card */}
                        <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden group">
                           <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700"></div>
                           <div className="relative z-10">
                             <div className="text-2xl sm:text-3xl mb-2 sm:mb-3">📈</div>
                             <h4 className="text-lg sm:text-xl font-bold mb-2">Bileşik Getiri Gücü</h4>
                             <p className="text-xs sm:text-sm opacity-90 leading-relaxed font-light">
                                "Kar topu etkisi" gibidir. İlk yıllarda yavaş ilerler, ancak 5-10 yıl sonra grafik dikleşir. <br/>
                                <strong>Püf Noktası:</strong> Elde edilen getirilerin çekilmeyip tekrar anaparaya eklenmesi, büyüme hızını katlayarak artırır.
                             </p>
                           </div>
                        </div>

                        {/* Strategy Card */}
                        <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden group">
                           <div className="relative z-10">
                             <div className="text-2xl sm:text-3xl mb-2 sm:mb-3">🛡️</div>
                             <h4 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">Enflasyon Kalkanı</h4>
                             <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                                Enflasyon oranı kadar getiri sadece paranızı korur. <br/>
                                <strong>Hedef:</strong> Reel büyüme için enflasyonun üzerinde, sürdürülebilir bir getiri oranı yakalamaktır.
                             </p>
                           </div>
                        </div>
                     </div>
                     
                     {/* Pro Tip */}
                     <div className="bg-amber-50 dark:bg-amber-900/10 p-4 sm:p-6 rounded-2xl border border-amber-100 dark:border-amber-800/30 flex gap-4 items-start">
                        <div className="text-2xl sm:text-3xl shrink-0 p-2 sm:p-3 bg-amber-100 dark:bg-amber-900/30 rounded-xl text-amber-600 dark:text-amber-400">💡</div>
                        <div>
                           <h5 className="text-base sm:text-lg font-bold text-amber-900 dark:text-amber-400 mb-1 sm:mb-2">Uzman İpucu: Gelir Artışı</h5>
                           <p className="text-xs sm:text-base text-amber-800/80 dark:text-amber-200/70 leading-relaxed">
                              Sürdürülebilir büyüme için:
                              <br/>
                              <strong>Geliriniz arttığında, yaşam standardınızı sabit tutup tasarruf oranınızı artırmak en etkili yöntemdir.</strong>
                           </p>
                        </div>
                     </div>

                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center mt-2">
                        <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                           <div className="font-bold text-slate-900 dark:text-white mb-1 text-sm sm:text-base">Erken Başla</div>
                           <div className="text-[10px] sm:text-xs text-slate-500">Zaman en büyük kaldıraçtır.</div>
                        </div>
                         <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                           <div className="font-bold text-slate-900 dark:text-white mb-1 text-sm sm:text-base">Düzenli Ol</div>
                           <div className="text-[10px] sm:text-xs text-slate-500">Piyasa zamanlaması yerine istikrar.</div>
                        </div>
                         <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                           <div className="font-bold text-slate-900 dark:text-white mb-1 text-sm sm:text-base">Sabırlı Ol</div>
                           <div className="text-[10px] sm:text-xs text-slate-500">Vade ne kadar uzunsa risk azalır.</div>
                        </div>
                     </div>
                  </div>
                )}
            </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-end shrink-0 z-20">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95 hover:-translate-y-0.5 text-sm sm:text-base"
          >
            Anlaşıldı, Hesaplamaya Dön
          </button>
        </div>
      </div>
    </div>
  );
};