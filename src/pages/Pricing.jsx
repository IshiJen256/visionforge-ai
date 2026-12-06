import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Sparkles, Zap, Infinity as InfinityIcon, Crown, Image, Video, Wand2, FolderHeart } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useQuota } from '@/lib/useQuota';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const FREE_FEATURES = [
  '10 image generations / day',
  '3 video generations / day',
  'All 12 art styles',
  'AI prompt enhancement',
  'Workspace & history',
];

const PRO_FEATURES = [
  'Unlimited image & video generations',
  'Priority rendering queue',
  'Up to 8K resolution exports',
  'Videos up to 5 minutes',
  'Exclusive premium styles',
  'Commercial license',
  'Batch generation',
  'Priority support',
];

export default function Pricing() {
  const { user, isAuthenticated } = useAuth();
  const { state, upgrade, loading } = useQuota();
  const { toast } = useToast();
  const navigate = useNavigate();
  const isPro = state?.unlimited;

  const handleUpgrade = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    // NOTE: Real recurring payments require connecting Stripe.
    // Ask Base44 chat to "Connect a payment method" to enable live checkout.
    await upgrade();
    toast({ title: 'Welcome to Pro! 👑', description: 'You now have unlimited generations.' });
  };

  return (
    <div className="space-y-12 py-6">
      <div className="text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl sm:text-5xl font-bold">
          Choose your <span className="gradient-text">creative power</span>
        </motion.h1>
        <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
          Start free, upgrade when you're ready. No limits on your imagination.
        </p>
      </div>

      {/* Demo notice */}
      <div className="mx-auto max-w-2xl glass rounded-2xl px-4 py-2.5 text-center text-xs text-muted-foreground">
        <Sparkles className="h-3.5 w-3.5 inline mr-1.5 text-accent" />
        Demo mode: upgrades apply instantly. Connect Stripe via chat to accept real payments.
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {/* Free */}
        <div className={cn('glass rounded-3xl p-7 flex flex-col', !isPro && 'gradient-border')}>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-xl font-bold">Free</h2>
          </div>
          <div className="mt-3 mb-6">
            <span className="text-4xl font-bold">$0</span>
            <span className="text-muted-foreground">/forever</span>
          </div>
          <ul className="space-y-3 flex-1">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm">
                <Check className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                {f}
              </li>
            ))}
          </ul>
          <Button
            variant="outline"
            disabled={isAuthenticated && !isPro}
            onClick={() => navigate('/image')}
            className="mt-6 rounded-xl h-11"
          >
            {isPro ? 'Current plan' : 'Start free'}
          </Button>
        </div>

        {/* Pro */}
        <div className={cn('relative glass-strong rounded-3xl p-7 flex flex-col gradient-border overflow-hidden', isPro && 'glow-purple')}>
          <div className="absolute top-0 right-0">
            <div className="bg-gradient-to-br from-primary to-accent text-white text-xs font-semibold px-4 py-1.5 rounded-bl-2xl">
              POPULAR
            </div>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <Crown className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold">Pro</h2>
          </div>
          <div className="mt-3 mb-6">
            <span className="text-4xl font-bold">$19</span>
            <span className="text-muted-foreground">/month</span>
          </div>
          <ul className="space-y-3 flex-1">
            {PRO_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm">
                <Check className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                {f}
              </li>
            ))}
          </ul>
          <Button
            onClick={handleUpgrade}
            disabled={loading || (isAuthenticated && isPro)}
            className="mt-6 rounded-xl h-11 glow-purple"
          >
            {isPro ? <><Crown className="h-4 w-4" /> You're Pro</> : <><Zap className="h-4 w-4" /> Upgrade to Pro</>}
          </Button>
        </div>
      </div>

      {/* Plan comparison extras */}
      <div className="max-w-4xl mx-auto grid sm:grid-cols-4 gap-4">
        {[
          { icon: InfinityIcon, label: 'Generations', free: '13 / day', pro: 'Unlimited' },
          { icon: Image, label: 'Max resolution', free: '4K', pro: '8K' },
          { icon: Video, label: 'Max video length', free: '8 sec', pro: '5 min' },
          { icon: FolderHeart, label: 'Workspace', free: 'Included', pro: 'Priority sync' },
        ].map((row) => (
          <div key={row.label} className="glass rounded-2xl p-4 text-center">
            <row.icon className="h-5 w-5 mx-auto mb-2 text-accent" />
            <div className="text-xs text-muted-foreground">{row.label}</div>
            <div className="text-sm font-semibold mt-1">{row.pro}</div>
            <div className="text-xs text-muted-foreground">Free: {row.free}</div>
          </div>
        ))}
      </div>
    </div>
  );
}