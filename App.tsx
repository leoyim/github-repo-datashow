
import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Github, 
  Star, 
  GitFork, 
  Users, 
  Code2, 
  AlertCircle,
  ExternalLink,
  ChevronRight,
  RefreshCw,
  Info
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip
} from 'recharts';

import { 
  fetchRepoData, 
  fetchLanguages, 
  fetchContributors, 
  parseRepoPath, 
  estimateLOC 
} from './services/githubService';
import { GithubRepo, LanguageData, Contributor } from './types';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

const App: React.FC = () => {
  const [searchInput, setSearchInput] = useState('facebook/react');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [repo, setRepo] = useState<GithubRepo | null>(null);
  const [languages, setLanguages] = useState<LanguageData[]>([]);
  const [contributors, setContributors] = useState<Contributor[]>([]);
  const [loc, setLoc] = useState<number>(0);

  const fetchData = async (path: string) => {
    setLoading(true);
    setError(null);
    try {
      const repoPath = parseRepoPath(path);
      const [repoData, langData, contribData] = await Promise.all([
        fetchRepoData(repoPath),
        fetchLanguages(repoPath),
        fetchContributors(repoPath)
      ]);

      setRepo(repoData);
      setLanguages(langData);
      setContributors(contribData);
      setLoc(estimateLOC(langData));
    } catch (err: any) {
      setError(err.message || 'Failed to fetch repository data');
      setRepo(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData('facebook/react');
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      fetchData(searchInput);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-blue-500/30">
      <header className="sticky top-0 z-50 border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => window.location.reload()}>
            <div className="p-2 bg-slate-700 rounded-lg group-hover:bg-blue-600 transition-colors">
              <Github className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent hidden sm:block">
              GitScope
            </h1>
          </div>

          <form onSubmit={handleSearch} className="flex-1 max-w-xl relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
            <input 
              type="text" 
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="owner/repo or github url"
              className="w-full bg-slate-900/50 border border-slate-800 rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-sm"
            />
            {loading && <RefreshCw className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500 animate-spin" />}
          </form>

          <div className="flex items-center gap-3">
             <a href="https://github.com" target="_blank" className="p-2 text-slate-400 hover:text-white transition-colors">
               <ExternalLink className="w-5 h-5" />
             </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {repo && !loading ? (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-800">
              <div className="flex items-start gap-4">
                <img 
                  src={repo.owner.avatar_url} 
                  alt={repo.owner.login} 
                  className="w-16 h-16 rounded-2xl ring-4 ring-slate-900 shadow-xl"
                />
                <div>
                  <div className="flex items-center gap-2 text-slate-400 text-sm font-medium mb-1">
                    <a href={repo.owner.html_url} target="_blank" className="hover:text-blue-400">{repo.owner.login}</a>
                    <ChevronRight className="w-3 h-3" />
                  </div>
                  <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                    <a href={repo.html_url} target="_blank" className="hover:underline underline-offset-4 decoration-blue-500">{repo.name}</a>
                  </h2>
                  <p className="mt-2 text-slate-400 max-w-2xl">{repo.description || "No description provided."}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={<Star className="w-5 h-5 text-amber-400" />} label="Stars" value={repo.stargazers_count.toLocaleString()} />
              <StatCard icon={<GitFork className="w-5 h-5 text-blue-400" />} label="Forks" value={repo.forks_count.toLocaleString()} />
              <StatCard icon={<Code2 className="w-5 h-5 text-purple-400" />} label="Est. LOC" value={loc.toLocaleString()} />
              <StatCard icon={<Users className="w-5 h-5 text-emerald-400" />} label="Contributors" value={contributors.length >= 10 ? '10+' : contributors.length.toString()} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold mb-6 flex items-center justify-between">
                    <span>Repository Metadata</span>
                    <Info className="w-4 h-4 text-slate-500" />
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Main Language</span>
                      <p className="text-lg font-semibold text-white">{repo.language || "Unknown"}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Storage Size</span>
                      <p className="text-lg font-semibold text-white">{(repo.size / 1024).toFixed(2)} MB</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Created At</span>
                      <p className="text-lg font-semibold text-white">{new Date(repo.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Last Push</span>
                      <p className="text-lg font-semibold text-white">{new Date(repo.updated_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold mb-6">Top Contributors</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {contributors.map((c) => (
                      <a 
                        key={c.login} 
                        href={c.html_url}
                        target="_blank"
                        className="flex items-center gap-3 p-3 bg-slate-800/30 hover:bg-slate-800/60 rounded-xl border border-slate-800 transition-all"
                      >
                        <img src={c.avatar_url} alt={c.login} className="w-10 h-10 rounded-lg" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{c.login}</p>
                          <p className="text-xs text-slate-500">{c.contributions.toLocaleString()} contributions</p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 h-fit">
                <h3 className="text-lg font-semibold mb-4">Code Distribution</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={languages.slice(0, 5)}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {languages.slice(0, 5).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3 mt-4">
                  {languages.slice(0, 5).map((lang, idx) => (
                    <div key={lang.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                        <span className="text-sm font-medium text-slate-300">{lang.name}</span>
                      </div>
                      <span className="text-sm text-slate-500 font-mono">{lang.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-6">
            <RefreshCw className="w-12 h-12 text-blue-500 animate-spin" />
            <p className="text-xl font-medium text-slate-200">Loading Repository Data...</p>
          </div>
        ) : (
          <div className="py-24 text-center">
             <Github className="w-12 h-12 text-slate-700 mx-auto mb-4" />
             <h2 className="text-2xl font-bold">GitScope Explorer</h2>
             <p className="text-slate-500 mt-2">Enter any GitHub repository to see deep stats.</p>
          </div>
        )}
      </main>
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl">
    <div className="flex items-center gap-3 mb-3">
      <div className="p-2 bg-slate-800 rounded-lg">{icon}</div>
      <span className="text-sm font-medium text-slate-400">{label}</span>
    </div>
    <span className="text-2xl font-bold text-white tracking-tight">{value}</span>
  </div>
);

export default App;
