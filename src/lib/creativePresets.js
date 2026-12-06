export const IMAGE_STYLES = [
  { id: 'realistic', label: 'Realistic', prompt: 'photorealistic, ultra-detailed, 8k, professional photography, sharp focus' },
  { id: 'anime', label: 'Anime', prompt: 'anime style, vibrant colors, cel shaded, studio anime production' },
  { id: 'pixar', label: 'Pixar', prompt: 'Pixar 3D animation style, soft lighting, expressive characters, high quality render' },
  { id: 'ghibli', label: 'Ghibli', prompt: 'Studio Ghibli style, hand-painted, soft watercolor backgrounds, whimsical' },
  { id: 'cyberpunk', label: 'Cyberpunk', prompt: 'cyberpunk style, neon lights, futuristic city, rain-soaked streets, high contrast' },
  { id: 'fantasy', label: 'Fantasy', prompt: 'epic fantasy art, magical, dramatic lighting, highly detailed digital painting' },
  { id: 'cartoon', label: 'Cartoon', prompt: 'cartoon style, bold outlines, flat colors, playful, vector art' },
  { id: 'pixel', label: 'Pixel Art', prompt: 'pixel art, 16-bit retro game style, detailed pixel work' },
  { id: 'watercolor', label: 'Watercolor', prompt: 'watercolor painting, soft washes, delicate brush strokes, artistic' },
  { id: 'oil', label: 'Oil Painting', prompt: 'oil painting, rich textures, visible brushstrokes, classical art style' },
  { id: 'sketch', label: 'Sketch', prompt: 'detailed pencil sketch, graphite drawing, cross-hatching, artistic' },
  { id: '3d', label: '3D Render', prompt: '3D render, octane render, ray tracing, ultra realistic materials, studio lighting' },
];

export const ASPECT_RATIOS = [
  { id: '1:1', label: 'Square', w: 1, h: 1 },
  { id: '9:16', label: 'Portrait', w: 9, h: 16 },
  { id: '16:9', label: 'Landscape', w: 16, h: 9 },
  { id: '4:5', label: 'Social', w: 4, h: 5 },
];

export const CAMERA_MOVEMENTS = [
  { id: 'static', label: 'Static', desc: 'Fixed shot, no movement' },
  { id: 'zoom', label: 'Zoom', desc: 'Smooth dolly toward subject' },
  { id: 'pan', label: 'Pan', desc: 'Horizontal camera sweep' },
  { id: 'orbit', label: 'Orbit', desc: 'Camera circles the subject' },
  { id: 'dolly', label: 'Dolly', desc: 'Slow forward tracking' },
  { id: 'tilt', label: 'Tilt', desc: 'Vertical camera movement' },
];

export const VIDEO_DURATIONS = [4, 6, 8];

export function buildImagePrompt(text, styleId) {
  const style = IMAGE_STYLES.find((s) => s.id === styleId);
  return `${text}. ${style?.prompt || ''}`;
}