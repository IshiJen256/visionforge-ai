import { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';

export const FREE_LIMITS = { image: 10, video: 3 };
export const todayStr = () => new Date().toISOString().slice(0, 10);

export function useQuota() {
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const me = await base44.auth.me();
      const plan = me.plan || 'free';
      const sameDay = me.usage_date === todayStr();
      setState({
        plan,
        unlimited: plan === 'pro',
        imageCount: sameDay ? me.image_count || 0 : 0,
        videoCount: sameDay ? me.video_count || 0 : 0,
        imageLimit: FREE_LIMITS.image,
        videoLimit: FREE_LIMITS.video,
      });
    } catch {
      setState(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const remaining = (type) => {
    if (!state) return 0;
    if (state.unlimited) return Infinity;
    const used = type === 'image' ? state.imageCount : state.videoCount;
    const limit = type === 'image' ? state.imageLimit : state.videoLimit;
    return Math.max(0, limit - used);
  };

  const check = (type) => remaining(type) > 0;

  const recordUsage = async (type) => {
    const me = await base44.auth.me();
    const plan = me.plan || 'free';
    if (plan === 'pro') { refresh(); return; }
    const today = todayStr();
    const sameDay = me.usage_date === today;
    const imageCount = sameDay ? me.image_count || 0 : 0;
    const videoCount = sameDay ? me.video_count || 0 : 0;
    await base44.auth.updateMe({
      usage_date: today,
      image_count: type === 'image' ? imageCount + 1 : imageCount,
      video_count: type === 'video' ? videoCount + 1 : videoCount,
    });
    refresh();
  };

  const upgrade = async () => {
    await base44.auth.updateMe({ plan: 'pro', subscription_status: 'active' });
    refresh();
  };

  const downgrade = async () => {
    await base44.auth.updateMe({ plan: 'free', subscription_status: 'none' });
    refresh();
  };

  return { state, loading, check, remaining, recordUsage, upgrade, downgrade, refresh };
}