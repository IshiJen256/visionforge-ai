import { Sparkles, Infinity as InfinityIcon, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuota } from '@/lib/useQuota';

export default function QuotaBadge({ type, className }) {
  const { state, loading } = useQuota();

  if (loading || !state) return null;

  if (state.unlimited) {
    return (
      <div className={cn('inline-flex items-center gap-1.5 rounded-full glass px-3 py-1.5 text-xs font-medium text-accent', className)}>
        <InfinityIcon className="h-3.5 w-3.5" />
        Unlimited · Pro
      </div>
    );
  }

  const used = type === 'image' ? state.imageCount : state.videoCount;
  const limit = type === 'image' ? state.imageLimit : state.videoLimit;
  const left = Math.max(0, limit - used);
  const isLow = left <= 1;

  return (
    <div className={cn('inline-flex items-center gap-1.5 rounded-full glass px-3 py-1.5 text-xs font-medium', isLow ? 'text-destructive' : 'text-muted-foreground', className)}>
      <Zap className="h-3.5 w-3.5" />
      {left} / {limit} left today
      {isLow && <Sparkles className="h-3 w-3 text-accent" />}
    </div>
  );
}