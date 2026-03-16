import React, { useState, useEffect, useRef } from 'react';
import { 
  Folder, 
  Key, 
  Plus, 
  Trash2, 
  Copy, 
  Download, 
  Upload,
  ChevronRight, 
  Search, 
  MoreVertical,
  ArrowLeft,
  Eye,
  EyeOff,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Project {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

interface Credential {
  id: string;
  project_id: string;
  key_name: string;
  key_value: string;
  context: string;
  created_at: string;
}

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [isAddingCredential, setIsAddingCredential] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [newCredential, setNewCredential] = useState({ key_name: '', key_value: '', context: '' });

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      fetchCredentials(selectedProject.id);
    }
  }, [selectedProject]);

  const fetchProjects = async () => {
    const res = await fetch('/api/projects');
    const data = await res.json();
    setProjects(data);
  };

  const fetchCredentials = async (projectId: string) => {
    const res = await fetch(`/api/projects/${projectId}/credentials`);
    const data = await res.json();
    setCredentials(data);
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = crypto.randomUUID();
    await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newProject, id }),
    });
    setNewProject({ name: '', description: '' });
    setIsAddingProject(false);
    fetchProjects();
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project and all its keys?')) return;
    await fetch(`/api/projects/${id}`, { method: 'DELETE' });
    if (selectedProject?.id === id) setSelectedProject(null);
    fetchProjects();
  };

  const handleAddCredential = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;
    const id = crypto.randomUUID();
    await fetch('/api/credentials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newCredential, id, project_id: selectedProject.id }),
    });
    setNewCredential({ key_name: '', key_value: '', context: '' });
    setIsAddingCredential(false);
    fetchCredentials(selectedProject.id);
  };

  const handleDeleteCredential = async (id: string) => {
    if (!confirm('Delete this key?')) return;
    await fetch(`/api/credentials/${id}`, { method: 'DELETE' });
    if (selectedProject) fetchCredentials(selectedProject.id);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleKeyVisibility = (id: string) => {
    setVisibleKeys(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const exportEnv = () => {
    if (!selectedProject || credentials.length === 0) return;
    const content = credentials
      .map(c => `# ${c.context || c.key_name}\n${c.key_name}=${c.key_value}`)
      .join('\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedProject.name.toLowerCase().replace(/\s+/g, '-')}.env`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedProject) return;

    const text = await file.text();
    const lines = text.split('\n');
    const newCreds = [];
    let currentContext = '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith('#')) {
        currentContext = trimmed.substring(1).trim();
        continue;
      }
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx > -1) {
        const key = trimmed.substring(0, eqIdx).trim();
        let val = trimmed.substring(eqIdx + 1).trim();
        // Remove surrounding quotes if present
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.substring(1, val.length - 1);
        }
        newCreds.push({ key_name: key, key_value: val, context: currentContext });
        currentContext = ''; // reset context
      }
    }

    if (newCreds.length > 0) {
      await fetch(`/api/projects/${selectedProject.id}/credentials/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credentials: newCreds }),
      });
      fetchCredentials(selectedProject.id);
    }
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen dot-pattern flex flex-col">
      {/* Header */}
      <header className="border-b border-white/10 glass sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)]">
              <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
            </div>
            <h1 className="font-serif italic text-xl tracking-tight">Blue Dot KeyVault</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-dot-muted group-focus-within:text-blue-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Search projects..."
                className="bg-white/5 border border-white/10 rounded-full py-1.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 w-64 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <AnimatePresence mode="wait">
          {!selectedProject ? (
            <motion.div 
              key="projects"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="flex items-end justify-between">
                <div>
                  <h2 className="text-3xl font-light tracking-tight">Projects</h2>
                  <p className="text-blue-dot-muted mt-1">Organize your credentials by app, product, or client.</p>
                </div>
                <button 
                  onClick={() => setIsAddingProject(true)}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-blue-900/20"
                >
                  <Plus className="w-4 h-4" />
                  New Project
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => (
                  <motion.div 
                    layoutId={project.id}
                    key={project.id}
                    onClick={() => setSelectedProject(project)}
                    className="glass p-6 rounded-2xl cursor-pointer group hover:border-blue-500/50 transition-all relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteProject(project.id);
                        }}
                        className="p-2 hover:bg-red-500/10 text-red-400 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Folder className="w-6 h-6 text-blue-500" />
                    </div>
                    
                    <h3 className="text-xl font-medium mb-2">{project.name}</h3>
                    <p className="text-blue-dot-muted text-sm line-clamp-2 mb-4">{project.description || 'No description provided.'}</p>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <span className="text-xs text-blue-dot-muted">
                        {new Date(project.created_at).toLocaleDateString()}
                      </span>
                      <ChevronRight className="w-4 h-4 text-blue-dot-muted group-hover:translate-x-1 transition-transform" />
                    </div>
                  </motion.div>
                ))}
                
                {filteredProjects.length === 0 && !isAddingProject && (
                  <div className="col-span-full py-20 text-center glass rounded-2xl">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Folder className="w-8 h-8 text-blue-dot-muted" />
                    </div>
                    <h3 className="text-lg font-medium">No projects found</h3>
                    <p className="text-blue-dot-muted">Create your first project to start storing keys.</p>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="credentials"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-4 mb-8">
                <button 
                  onClick={() => setSelectedProject(null)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-3xl font-light tracking-tight">{selectedProject.name}</h2>
                    <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 text-xs font-medium uppercase tracking-wider">Project</span>
                  </div>
                  <p className="text-blue-dot-muted mt-1">{selectedProject.description}</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <h3 className="text-xl font-medium">Credentials</h3>
                  <span className="text-blue-dot-muted text-sm">{credentials.length} keys stored</span>
                </div>
                <div className="flex items-center gap-3">
                  <input 
                    type="file" 
                    accept=".env,text/plain" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all border border-white/10"
                  >
                    <Upload className="w-4 h-4" />
                    Import .env
                  </button>
                  <button 
                    onClick={exportEnv}
                    disabled={credentials.length === 0}
                    className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download className="w-4 h-4" />
                    Export .env
                  </button>
                  <button 
                    onClick={() => setIsAddingCredential(true)}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-blue-900/20"
                  >
                    <Plus className="w-4 h-4" />
                    Add Key
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {credentials.map((cred) => (
                  <div 
                    key={cred.id}
                    className="glass p-5 rounded-2xl flex items-center justify-between group hover:border-white/20 transition-all"
                  >
                    <div className="flex items-center gap-6 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                        <Key className="w-5 h-5 text-blue-500" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-mono font-medium truncate">{cred.key_name}</h4>
                          {cred.context && (
                            <span className="text-xs text-blue-dot-muted bg-white/5 px-2 py-0.5 rounded italic">
                              {cred.context}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <code className="bg-black/40 px-3 py-1 rounded text-sm font-mono text-blue-400 flex items-center gap-2">
                            {visibleKeys[cred.id] ? cred.key_value : '•'.repeat(24)}
                            <button 
                              onClick={() => toggleKeyVisibility(cred.id)}
                              className="p-1 hover:text-white transition-colors"
                            >
                              {visibleKeys[cred.id] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            </button>
                          </code>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => copyToClipboard(cred.key_value, cred.id)}
                        className="p-2 hover:bg-white/5 rounded-lg transition-colors flex items-center gap-2 text-sm"
                        title="Copy Key"
                      >
                        {copiedId === cred.id ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                        <span className="hidden sm:inline">{copiedId === cred.id ? 'Copied' : 'Copy'}</span>
                      </button>
                      <button 
                        onClick={() => handleDeleteCredential(cred.id)}
                        className="p-2 hover:bg-red-500/10 text-red-400 rounded-lg transition-colors"
                        title="Delete Key"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}

                {credentials.length === 0 && !isAddingCredential && (
                  <div className="py-20 text-center glass rounded-2xl">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Key className="w-8 h-8 text-blue-dot-muted" />
                    </div>
                    <h3 className="text-lg font-medium">No keys in this project</h3>
                    <p className="text-blue-dot-muted">Add your first API key to get started.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {isAddingProject && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddingProject(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass w-full max-w-md p-8 rounded-3xl relative z-10"
            >
              <h3 className="text-2xl font-serif italic mb-6">New Project</h3>
              <form onSubmit={handleAddProject} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-blue-dot-muted mb-1.5">Project Name</label>
                  <input 
                    autoFocus
                    required
                    type="text" 
                    placeholder="e.g. Acme SaaS"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-blue-dot-muted mb-1.5">Description</label>
                  <textarea 
                    placeholder="What is this project for?"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all h-24 resize-none"
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsAddingProject(false)}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors shadow-lg shadow-blue-900/20"
                  >
                    Create Project
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {isAddingCredential && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddingCredential(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass w-full max-w-md p-8 rounded-3xl relative z-10"
            >
              <h3 className="text-2xl font-serif italic mb-6">Add API Key</h3>
              <form onSubmit={handleAddCredential} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-blue-dot-muted mb-1.5">Key Name (ENV Variable)</label>
                  <input 
                    autoFocus
                    required
                    type="text" 
                    placeholder="e.g. STRIPE_SECRET_KEY"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                    value={newCredential.key_name}
                    onChange={(e) => setNewCredential({ ...newCredential, key_name: e.target.value.toUpperCase().replace(/\s+/g, '_') })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-blue-dot-muted mb-1.5">Key Value</label>
                  <input 
                    required
                    type="password" 
                    placeholder="sk_test_..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                    value={newCredential.key_value}
                    onChange={(e) => setNewCredential({ ...newCredential, key_value: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-blue-dot-muted mb-1.5">Context / Notes</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Production key for payments"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                    value={newCredential.context}
                    onChange={(e) => setNewCredential({ ...newCredential, context: e.target.value })}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsAddingCredential(false)}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors shadow-lg shadow-blue-900/20"
                  >
                    Save Key
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5 text-center">
        <div className="flex items-center justify-center gap-2 text-blue-dot-muted text-sm">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          <span>Perspective, calm intelligence, systems thinking.</span>
        </div>
      </footer>
    </div>
  );
}
