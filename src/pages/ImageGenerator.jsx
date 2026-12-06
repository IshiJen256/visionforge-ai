import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Wand2, Download, Heart, RefreshCw, Loader2, Image as ImageIcon } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useQuota } from '@/lib/useQuota';
import QuotaBadge from '@/components/QuotaBadge';
import { IMAGE_STYLES, ASPECT_RATIOS, buildImagePrompt } from '@/lib/creativePresets';

export default function ImageGenerator() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { check, recordUsage } = useQuota();
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [style, setStyle] = useState('realistic');
  const [ratio, setRatio] = useState('1:1');
  const [enhance, setEnhance] = useState(true);
  const [loading, setLoading] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const pending = localStorage.getItem('vf_pending_prompt');
    if (pending) {
      setPrompt(pending);
      localStorage.removeItem('vf_pending_prompt');
    }
  }, []);

  const handleEnhance = async () => {
    if (!prompt.trim()) {
      toast({ title: 'Enter a prompt first', variant: 'destructive' });
      return;
    }
    setEnhancing(true);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Enhance this AI image generation prompt to be more vivid, detailed, and cinematic. Keep it under 80 words. Return ONLY the enhanced prompt, no explanation.\n\nOriginal: ${prompt}`,
        response_json_schema: { type: 'object', properties: { enhanced: { type: 'string' } } },
      });
      setPrompt(res.enhanced);
      toast({ title: 'Prompt enhanced ✨' });
    } catch {
      toast({ title: 'Enhancement failed', variant: 'destructive' });
    } finally {
      setEnhancing(false);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({ title: 'Enter a prompt first', variant: 'destructive' });
      return;
    }
    if (!check('image')) {
      toast({ title: 'Daily image limit reached', description: 'Upgrade to Pro for unlimited generations.', action: { label: 'Upgrade', onClick: () => navigate('/pricing') }, duration: 6000 });
      return;
    }
    setLoading(true);
    try {
      let finalPrompt = prompt;
      if (enhance) {
        setEnhancing(true);
        try {
          const res = await base44.integrations.Core.InvokeLLM({
            prompt: `Enhance this AI image generation prompt to be more vivid, detailed, and cinematic. Keep it under 80 words. Return ONLY the enhanced prompt.\n\nOriginal: ${prompt}`,
            response_json_schema: { type: 'object', properties: { enhanced: { type: 'string' } } },
          });
          finalPrompt = res.enhanced || prompt;
        } catch { /* fall back to raw */ }
        setEnhancing(false);
      }

      const fullPrompt = buildImagePrompt(finalPrompt, style);
      const negPart = negativePrompt.trim() ? ` Avoid: ${negativePrompt}` : '';
      const { url } = await base44.integrations.Core.GenerateImage({
        prompt: fullPrompt + negPart,
      });
      setResult({ url, prompt: finalPrompt });
      await recordUsage('image');
      toast({ title: 'Image generated 🎨' });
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
        type: 'image',
        prompt,
        enhanced_prompt: result.prompt,
        negative_prompt: negativePrompt,
        style,
        aspect_ratio: ratio,
        media_url: result.url,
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
            <ImageIcon className="h-6 w-6 text-accent" />
            Image Studio
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Describe it. We'll paint it.</p>
        </div>

        <div className="glass rounded-3xl p-5 space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Prompt</label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A serene mountain lake at golden hour..."
              className="resize-none bg-background/50 border-border min-h-[100px]"
            />
            <button
              onClick={handleEnhance}
              disabled={enhancing}
              className="mt-2 inline-flex items-center gap-1.5 text-xs text-accent hover:underline disabled:opacity-50"
            >
              {enhancing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
              Enhance prompt with AI
            </button>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Negative prompt</label>
            <input
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
              placeholder="blurry, low quality, watermark..."
              className="w-full rounded-xl bg-background/50 border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Style</label>
            <div className="grid grid-cols-3 gap-2">
              {IMAGE_STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s.id)}
                  className={cn(
                    'rounded-xl px-2 py-2.5 text-xs font-medium transition-all border',
                    style === s.id
                      ? 'bg-primary/20 border-primary text-primary'
                      : 'glass border-transparent hover:bg-muted/60'
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Aspect ratio</label>
            <div className="grid grid-cols-4 gap-2">
              {ASPECT_RATIOS.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRatio(r.id)}
                  className={cn(
                    'rounded-xl py-2.5 text-xs font-medium transition-all border',
                    ratio === r.id
                      ? 'bg-accent/20 border-accent text-accent'
                      : 'glass border-transparent hover:bg-muted/60'
                  )}
                >
                  {r.id}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={enhance} onChange={(e) => setEnhance(e.target.checked)} className="accent-primary" />
            Auto-enhance prompt on generate
          </label>

          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Your daily quota</span>
            <QuotaBadge type="image" />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full h-12 rounded-xl text-base glow-purple"
          >
            {loading ? (
              <><Loader2 className="h-5 w-5 animate-spin" /> Generating...</>
            ) : (
              <><Sparkles className="h-5 w-5" /> Generate Image</>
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
                <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                <div className="absolute inset-0 rounded-full border-4 border-t-primary animate-spin-slow" />
                <Sparkles className="absolute inset-0 m-auto h-8 w-8 text-accent animate-pulse" />
              </div>
              <p className="mt-6 text-muted-foreground">Painting your vision...</p>
            </motion.div>
          ) : result ? (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="w-full space-y-4">
              <div className="relative rounded-2xl overflow-hidden gradient-border">
                <img src={result.url} alt={result.prompt} className="w-full max-h-[70vh] object-contain bg-black/20" />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={handleSave} variant="outline" className="rounded-xl"><Heart className="h-4 w-4" /> Save</Button>
                <a href={result.url} download target="_blank" rel="noreferrer">
                  <Button variant="outline" className="rounded-xl"><Download className="h-4 w-4" /> Download</Button>
                </a>
                <Button onClick={handleGenerate} variant="outline" className="rounded-xl"><RefreshCw className="h-4 w-4" /> Variation</Button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-muted-foreground">
              <ImageIcon className="h-16 w-16 mx-auto mb-4 opacity-30" />
              <p>Your masterpiece will appear here</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}