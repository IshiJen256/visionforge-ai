import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Wand2, Loader2, Copy, ImageIcon, Video, Check, Lightbulb, Shuffle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

const MOODS = ['Cinematic', 'Dreamy', 'Dramatic', 'Playful', 'Dark & Moody', 'Vibrant', 'Minimalist', 'Epic'];
const DETAILS = ['Concise', 'Detailed', 'Ultra-detailed'];
const MEDIA = [
  { id: 'image', label: 'Image', icon: ImageIcon },
  { id: 'video', label: 'Video', icon: Video },
];

const EXAMPLE_IDEAS = [
  'A futuristic city in the clouds',
  'A dragon made of autumn leaves',
  'An astronaut discovering a glowing forest',
  'A cozy coffee shop on a rainy night',
  'A samurai standing in a field of neon flowers',
];

export default function PromptGenerator() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [idea, setIdea] = useState('');
  const [medium, setMedium] = useState('image');
  const [mood, setMood] = useState('Cinematic');
  const [detail, setDetail] = useState('Detailed');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!idea.trim()) {
      toast({ title: 'Enter your idea first', variant: 'destructive' });
      return;
    }
    setLoading(true);
    setResult('');
    try {
      const prompt = `You are an expert AI prompt engineer. Expand this simple idea into a rich, high-quality ${medium === 'image' ? 'image generation' : 'video generation'} prompt.

Idea: "${idea}"
Mood: ${mood}
Detail level: ${detail}

Include: subject, composition, lighting, color palette, atmosphere, camera angle${medium === 'video' ? ', motion, and camera movement' : ''}. Make it vivid and specific. Return ONLY the final prompt, no preamble, under 90 words.`;

      const res = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: { type: 'object', properties: { prompt: { type: 'string' } } },
      });
      setResult(res.prompt || '');
    } catch (e) {
      toast({ title: 'Generation failed', description: e.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    toast({ title: 'Copied to clipboard' });
    setTimeout(() => setCopied(false), 2000);
  };

  const sendToStudio = () => {
    localStorage.setItem('vf_pending_prompt', result);
    navigate(medium === 'image' ? '/image' : '/video');
  };

  const pickExample = (ex) => setIdea(ex);

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Inputs */}
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Wand2 className="h-6 w-6 text-accent" />
            Prompt Generator
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Turn a spark of an idea into a detailed prompt.</p>
        </div>

        <div className="glass rounded-3xl p-5 space-y-5">
          <div>
            <label className="text-sm font-medium mb-2 block">Your idea</label>
            <Textarea
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Type a simple concept..."
              className="resize-none bg-background/50 border-border min-h-[90px]"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="text-xs text-muted-foreground inline-flex items-center gap-1"><Shuffle className="h-3 w-3" /> Try:</span>
              {EXAMPLE_IDEAS.map((ex) => (
                <button key={ex} onClick={() => pickExample(ex)} className="text-xs rounded-full glass px-2.5 py-1 hover:bg-muted/60 transition-colors">
                  {ex.length > 28 ? ex.slice(0, 28) + '…' : ex}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Medium</label>
            <div className="grid grid-cols-2 gap-2">
              {MEDIA.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMedium(m.id)}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition-all border',
                    medium === m.id ? 'bg-primary/20 border-primary text-primary' : 'glass border-transparent hover:bg-muted/60'
                  )}
                >
                  <m.icon className="h-4 w-4" />
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Mood</label>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-xs font-medium transition-all border',
                    mood === m ? 'bg-accent/20 border-accent text-accent' : 'glass border-transparent hover:bg-muted/60'
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Detail level</label>
            <div className="grid grid-cols-3 gap-2">
              {DETAILS.map((d) => (
                <button
                  key={d}
                  onClick={() => setDetail(d)}
                  className={cn(
                    'rounded-xl py-2.5 text-xs font-medium transition-all border',
                    detail === d ? 'bg-primary/20 border-primary text-primary' : 'glass border-transparent hover:bg-muted/60'
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <Button onClick={generate} disabled={loading} className="w-full h-12 rounded-xl text-base glow-purple">
            {loading ? <><Loader2 className="h-5 w-5 animate-spin" /> Crafting prompt...</> : <><Lightbulb className="h-5 w-5" /> Generate Prompt</>}
          </Button>
        </div>
      </div>

      {/* Result */}
      <div className="glass rounded-3xl p-6 min-h-[500px] flex flex-col">
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="relative mx-auto h-28 w-28">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                <div className="absolute inset-0 rounded-full border-4 border-t-primary animate-spin-slow" />
                <Wand2 className="absolute inset-0 m-auto h-7 w-7 text-accent animate-pulse" />
              </div>
              <p className="mt-5 text-muted-foreground">Crafting the perfect prompt...</p>
            </div>
          </div>
        ) : result ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex-1 flex flex-col">
            <div className="flex-1 rounded-2xl glass p-5">
              <p className="text-base leading-relaxed whitespace-pre-wrap">{result}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={copy} variant="outline" className="rounded-xl">
                {copied ? <><Check className="h-4 w-4 text-accent" /> Copied</> : <><Copy className="h-4 w-4" /> Copy</>}
              </Button>
              <Button onClick={sendToStudio} className="rounded-xl glow-purple">
                {medium === 'image' ? <ImageIcon className="h-4 w-4" /> : <Video className="h-4 w-4" />}
                Use in {medium === 'image' ? 'Image' : 'Video'} Studio
              </Button>
            </div>
          </motion.div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center text-muted-foreground">
            <div>
              <Lightbulb className="h-14 w-14 mx-auto mb-4 opacity-30" />
              <p>Your detailed prompt will appear here</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}