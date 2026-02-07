
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { TOOLS } from '../constants';
import { ToolCategory } from '../types';
import { Search, ArrowRight, Grid } from 'lucide-react';

const AllTools: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const categories = Object.values(ToolCategory);

  const filteredTools = TOOLS.filter(tool => 
    tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tool.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout>
      <div className="max-w-7xl mx-auto w-full pb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                    <Grid className="text-emerald-500" /> All AI Tools
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Explore our complete suite of {TOOLS.length} AI-powered tools.</p>
            </div>
            
            <div className="relative w-full md:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search tools..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500/50 transition-all"
                />
            </div>
        </div>

        <div className="space-y-12">
            {categories.map((category) => {
                const categoryTools = filteredTools.filter(t => t.category === category);
                
                if (categoryTools.length === 0) return null;

                return (
                    <section key={category} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 px-2 flex items-center gap-2 border-b border-gray-200 dark:border-white/5 pb-2">
                           <span className="text-emerald-500">#</span> {category}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 px-2">
                            {categoryTools.map((tool) => (
                                <Link 
                                    key={tool.id} 
                                    to={tool.route}
                                    className="glass-card p-5 rounded-2xl bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 transition-all border border-gray-200 dark:border-white/5 hover:border-emerald-500/50 group relative overflow-hidden shadow-sm flex flex-col h-full"
                                >
                                    {tool.isPremium && (
                                        <div className="absolute top-0 right-0 bg-gold-500 text-white text-[9px] font-bold px-2 py-1 rounded-bl-lg z-10">
                                            PRO
                                        </div>
                                    )}
                                    <div className="flex items-start gap-4 mb-4">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform duration-300">
                                            <tool.icon size={24} />
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-slate-900 dark:text-white mb-2 group-hover:text-emerald-500 transition-colors">{tool.name}</h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">{tool.description}</p>
                                    </div>
                                    <div className="mt-4 pt-3 border-t border-gray-100 dark:border-white/5 flex items-center text-xs font-semibold text-emerald-600 dark:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                        Launch Tool <ArrowRight size={12} className="ml-1" />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                );
            })}

            {filteredTools.length === 0 && (
                <div className="text-center py-20 text-gray-500">
                    <p>No tools found matching "{searchQuery}"</p>
                </div>
            )}
        </div>
      </div>
    </Layout>
  );
};

export default AllTools;
