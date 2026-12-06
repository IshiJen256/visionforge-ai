import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Video, Sparkles, Loader2, Download, Heart, Film } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useQuota } from '@/lib/useQuota';
import QuotaBadge from '@/components/QuotaBadge';
import { CAMERA_MOVEMENTS, VIDEO_DURATIONS } from '@/lib/creativePresets';

export default function VideoGenerator() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { check, recordUsage } = useQuota();
  const [prompt, setPrompt] = useState('');
  const [camera, setCamera] = useState('static');
  const [duration, setDuration] = useState(6);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const pending = localStorage.getItem('vf_pending_prompt');
    if (pending) {
      setPrompt(pending);
      localStorage.removeItem('vf_pending_prompt');
    }
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({ title: 'Enter a prompt first', variant: 'destructive' });
      return;
    }
    if (!check('video')) {
      toast({ title: 'Daily video limit reached', description: 'Upgrade to Pro for unlimited generations.', action: { label: 'Upgrade', onClick: () => navigate('/pricing') }, duration: 6000 });
      return;
    }
    setLoading(true);
    try {
      const cam = CAMERA_MOVEMENTS.find((c) => c.id === camera);
      const fullPrompt = cam && cam.id !== 'static'
        ? `${prompt}. Cinematic ${camera} camera movement, smooth motion, professional cinematography, high quality.`
        : `${prompt}. Cinematic, professional cinematography, high quality.`;

      const { url } = await base44.integrations.Core.GenerateVideo({
        prompt: fullPrompt,
        duration,
        aspect_ratio: '16:9',
        generate_audio: false,
      });
      setResult({ url, prompt: fullPrompt });
      await recordUsage('video');
      toast({ title: 'Video ready 🎬' });
    } catch (e) {
      toast({ title: 'Generation failed', description: e.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    try {
      await base44.entities.Creation.create({
        title: prompt.slice(0, 60),
        type: 'video',
        prompt,
        enhanced_prompt: result.prompt,
        camera_movement: camera,
        duration,
        media_url: result.url,
        aspect_ratio: '16:9',
      });
      toast({ title: 'Saved to workspace 📁' });
    } catch {
      toast({ title: 'Save failed', variant: 'destructive' });
    }
  };

  return (
    <div className="grid lg:grid-cols-[420px_1fr] gap-6">
      {/* Controls */}
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Video className="h-6 w-6 text-accent" />
            Video Studio
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Text to cinematic video.</p>
        </div>

        <div className="glass rounded-3xl p-5 space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Scene description</label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A lone astronaut walking across a red desert under twin moons..."
              className="resize-none bg-background/50 border-border min-h-[120px]"
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Camera movement</label>
            <div className="grid grid-cols-3 gap-2">
              {CAMERA_MOVEMENTS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCamera(c.id)}
                  title={c.desc}
                  className={cn(
                    'rounded-xl px-2 py-2.5 text-xs font-medium transition-all border',
                    camera === c.id
                      ? 'bg-primary/20 border-primary text-primary'
                      : 'glass border-transparent hover:bg-muted/60'
                  )}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Duration</label>
            <div className="grid grid-cols-3 gap-2">
              {VIDEO_DURATIONS.map((d) => (
                <button
                  key={d}
                  onClick={() => setDuration(d)}
                  className={cn(
                    'rounded-xl py-2.5 text-xs font-medium transition-all border',
                    duration === d
                      ? 'bg-accent/20 border-accent text-accent'
                      : 'glass border-transparent hover:bg-muted/60'
                  )}
                >
                  {d}s
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">Longer videos take more time and credits.</p>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Your daily quota</span>
            <QuotaBadge type="video" />
          </div>

          <Button onClick={handleGenerate} disabled={loading} className="w-full h-12 rounded-xl text-base glow-cyan bg-accent text-accent-foreground hover:bg-accent/90">
            {loading ? (
              <><Loader2 className="h-5 w-5 animate-spin" /> Rendering video...</>
            ) : (
              <><Film className="h-5 w-5" /> Generate Video</>
            )}
          </Button>
        </div>
      </div>

      {/* Preview */}
      <div className="glass rounded-3xl p-5 min-h-[500px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
              <div className="relative mx-auto h-32 w-32">
                <div className="absolute inset-0 rounded-2xl border-4 border-accent/20" />
                <div className="absolute inset-0 rounded-2xl border-4 border-t-accent animate-spin-slow" />
                <Film className="absolute inset-0 m-auto h-8 w-8 text-accent animate-pulse" />
              </div>
              <p className="mt-6 text-muted-foreground">Directing your scene...</p>
              <p className="text-xs text-muted-foreground mt-1">This can take 30–60 seconds</p>
            </motion.div>
          ) : result ? (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="w-full space-y-4">
              <div className="relative rounded-2xl overflow-hidden gradient-border">
                <video src={result.url} controls autoPlay loop className="w-full max-h-[70vh] bg-black" />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={handleSave} variant="outline" className="rounded-xl"><Heart className="h-4 w-4" /> Save</Button>
                <a href={result.url} download target="_blank" rel="noreferrer">
                  <Button variant="outline" className="rounded-xl"><Download className="h-4 w-4" /> Download</Button>
                </a>
              </div>
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-muted-foreground">
              <Film className="h-16 w-16 mx-auto mb-4 opacity-30" />
              <p>Your cinematic creation will play here</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}