import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import JSZip from 'jszip';
import { FolderHeart, Heart, Trash2, Loader2, ImageIcon, Video, Search, CheckCircle2, Circle, Download, X, Package } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

export default function Workspace() {
  const { toast } = useToast();
  const [creations, setCreations] = useState(null);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(new Set());
  const [zipping, setZipping] = useState(false);

  const toggleSelect = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => setSelected(new Set(filtered.map((c) => c.id)));
  const clearSelection = () => setSelected(new Set());

  const downloadZip = async () => {
    const items = filtered.filter((c) => selected.has(c.id));
    if (items.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      const usedNames = new Set();
      await Promise.all(items.map(async (c) => {
        const res = await fetch(c.media_url);
        if (!res.ok) throw new Error('fetch failed');
        const blob = await res.blob();
        const ext = c.type === 'video' ? 'mp4' : (c.media_url.split('.').pop().split('?')[0] || 'png');
        let base = (c.title || c.prompt || 'creation').slice(0, 40).replace(/[^a-z0-9-_]+/gi, '_');
        let name = `${base}.${ext}`;
        let n = 1;
        while (usedNames.has(name)) { name = `${base}_${n}.${ext}`; n++; }
        usedNames.add(name);
        zip.file(name, blob);
      }));
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `visionforge_creations_${items.length}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast({ title: `Downloaded ${items.length} item${items.length > 1 ? 's' : ''} as ZIP` });
      clearSelection();
    } catch (e) {
      toast({ title: 'ZIP download failed', description: e.message, variant: 'destructive' });
    } finally {
      setZipping(false);
    }
  };

  const load = async () => {
    try {
      const data = await base44.entities.Creation.list('-created_date', 100);
      setCreations(data);
    } catch {
      setCreations([]);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleFav = async (c) => {
    try {
      await base44.entities.Creation.update(c.id, { is_favorite: !c.is_favorite });
      setCreations((prev) => prev.map((x) => x.id === c.id ? { ...x, is_favorite: !x.is_favorite } : x));
    } catch {
      toast({ title: 'Update failed', variant: 'destructive' });
    }
  };

  const remove = async (c) => {
    try {
      await base44.entities.Creation.delete(c.id);
      setCreations((prev) => prev.filter((x) => x.id !== c.id));
      toast({ title: 'Deleted' });
    } catch {
      toast({ title: 'Delete failed', variant: 'destructive' });
    }
  };

  const filtered = (creations || []).filter((c) => {
    if (filter === 'image' && c.type !== 'image') return false;
    if (filter === 'video' && c.type !== 'video') return false;
    if (filter === 'fav' && !c.is_favorite) return false;
    if (query && !c.prompt?.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'image', label: 'Images' },
    { id: 'video', label: 'Videos' },
    { id: 'fav', label: 'Favorites' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FolderHeart className="h-6 w-6 text-accent" />
            Workspace
          </h1>
          <p className="text-sm text-muted-foreground mt-1">All your creations in one place.</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search prompts..."
              className="glass rounded-full pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          {selected.size > 0 && (
            <button onClick={selectAll} className="glass rounded-full px-4 py-2 text-sm hover:bg-muted/60 transition-colors whitespace-nowrap">
              Select all
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selected.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="sticky top-4 z-20 glass-strong rounded-2xl p-3 flex items-center justify-between gap-3"
          >
            <span className="text-sm font-medium flex items-center gap-2">
              <Package className="h-4 w-4 text-accent" />
              {selected.size} selected
            </span>
            <div className="flex items-center gap-2">
              <button onClick={clearSelection} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-muted/60 transition-colors">
                <X className="h-4 w-4" /> Clear
              </button>
              <button
                onClick={downloadZip}
                disabled={zipping}
                className="text-sm font-medium bg-primary text-primary-foreground rounded-lg px-4 py-2 flex items-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                {zipping ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                {zipping ? 'Zipping...' : 'Download ZIP'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id)}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-medium transition-all',
              filter === t.id ? 'bg-primary text-primary-foreground' : 'glass hover:bg-muted/60'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {creations === null ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-3xl py-20 text-center text-muted-foreground">
          <ImageIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No creations yet. Start generating!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.03 }}
              className={cn('group glass rounded-2xl overflow-hidden', selected.has(c.id) && 'ring-2 ring-primary')}
            >
              <div
                onClick={() => toggleSelect(c.id)}
                className="relative aspect-square bg-black/20 cursor-pointer"
              >
                {c.type === 'video' ? (
                  <video src={c.media_url} className="h-full w-full object-cover" muted loop />
                ) : (
                  <img src={c.media_url} alt={c.prompt} className="h-full w-full object-cover" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                  <p className="text-xs text-white line-clamp-2">{c.prompt}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleFav(c); }}
                  className="absolute top-2 right-2 h-8 w-8 rounded-full glass-strong flex items-center justify-center"
                >
                  <Heart className={cn('h-4 w-4', c.is_favorite ? 'fill-red-500 text-red-500' : 'text-white')} />
                </button>
                <div className="absolute top-2 left-2 h-8 w-8 rounded-full glass-strong flex items-center justify-center">
                  {selected.has(c.id) ? (
                    <CheckCircle2 className="h-5 w-5 text-primary fill-primary/20" />
                  ) : c.type === 'video' ? (
                    <Video className="h-4 w-4 text-white" />
                  ) : (
                    <ImageIcon className="h-4 w-4 text-white" />
                  )}
                </div>
              </div>
              <div className="p-3 flex items-center justify-between">
                <span className="text-xs text-muted-foreground truncate">{c.style || c.camera_movement || c.type}</span>
                <button onClick={() => remove(c)} className="text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}