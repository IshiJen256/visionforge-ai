import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ImageIcon, Video, Wand2, Sparkles, Zap, Layers, Globe } from 'lucide-react';

const features = [
  { icon: ImageIcon, title: 'AI Image Studio', desc: '12 artistic styles, 8K resolution, negative prompts, and one-click variations.', to: '/image' },
  { icon: Video, title: 'Cinematic Video', desc: 'Text and images into motion with AI camera movements up to 5 minutes.', to: '/video' },
  { icon: Wand2, title: 'Prompt Magic', desc: 'AI-enhanced prompts that turn simple ideas into stunning visuals.', to: '/image' },
  { icon: Layers, title: 'Creative Workspace', desc: 'Save, organize, and revisit every creation in one place.', to: '/workspace' },
];

const stats = [
  { value: '12+', label: 'Art Styles' },
  { value: '8K', label: 'Resolution' },
  { value: '5 min', label: 'Max Video' },
  { value: '∞', label: 'Imagination' },
];

export default function Home() {
  return (
    <div className="space-y-20">
      {/* Hero */}
      <section className="relative pt-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-sm text-muted-foreground mb-8"
        >
          <Sparkles className="h-4 w-4 text-accent" />
          Powered by next-gen AI models
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-5xl sm:text-7xl font-bold tracking-tight leading-[1.05]"
        >
          Forge your vision
          <br />
          <span className="gradient-text">into reality</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground"
        >
          Generate breathtaking images and cinematic videos from a single line of text.
          Twelve styles. Infinite possibilities. One beautiful studio.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            to="/image"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground glow-purple transition-all hover:scale-105"
          >
            <ImageIcon className="h-5 w-5" />
            Start Creating
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/video"
            className="group inline-flex items-center gap-2 rounded-full glass px-7 py-3.5 font-semibold transition-all hover:scale-105"
          >
            <Video className="h-5 w-5 text-accent" />
            Make a Video
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto"
        >
          {stats.map((s) => (
            <div key={s.label} className="glass rounded-2xl py-5">
              <div className="text-3xl font-bold gradient-text">{s.value}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section>
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold">Everything you need to create</h2>
          <p className="mt-3 text-muted-foreground">A complete AI creative toolkit, beautifully designed.</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Link
                to={f.to}
                className="group glass rounded-3xl p-6 flex items-start gap-5 transition-all hover:bg-card/70 hover:scale-[1.02] block h-full"
              >
                <div className="flex-shrink-0 h-14 w-14 rounded-2xl bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center">
                  <f.icon className="h-7 w-7 text-accent" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    {f.title}
                    <ArrowRight className="h-4 w-4 opacity-0 -translate-x-2 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
                  </h3>
                  <p className="mt-2 text-muted-foreground">{f.desc}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden rounded-3xl glass-strong p-12 text-center">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-primary/20 blur-[100px]" />
        </div>
        <Zap className="h-10 w-10 text-accent mx-auto mb-4" />
        <h2 className="text-3xl font-bold">Ready to create something amazing?</h2>
        <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
          Join the next generation of AI-powered creators. Your imagination is the only limit.
        </p>
        <Link
          to="/image"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 font-semibold text-primary-foreground glow-purple transition-all hover:scale-105"
        >
          <Globe className="h-5 w-5" />
          Launch the Studio
        </Link>
      </section>
    </div>
  );
}