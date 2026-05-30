'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useInView, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
  Rocket, TrendingUp, Users, Zap, Brain, Target, Mail, Phone,
  MapPin, Linkedin, ChevronDown, ArrowRight, Sparkles, BarChart3,
  Bot, Workflow, Search, Code2, CheckCircle2, Clock, Star,
  Sunrise, Sun, Moon, Flame, BookOpen, Dumbbell, MessageSquare,
  Lightbulb, ExternalLink, Github, Twitter, Menu, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';

/* ──────────────────────────────────────────────
   DATA
   ────────────────────────────────────────────── */

const NAV_ITEMS = [
  { label: 'Home', href: '#hero' },
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Daily Tasks', href: '#daily-tasks' },
  { label: 'Contact', href: '#contact' },
];

const STATS = [
  { value: 10, suffix: 'M+', label: 'Revenue Generated', icon: TrendingUp, prefix: '$' },
  { value: 500, suffix: '+', label: 'Automation Pipelines', icon: Workflow },
  { value: 50, suffix: '+', label: 'Global Brands Served', icon: Users },
  { value: 35, suffix: '%', label: 'CAC Reduction', icon: Target },
];

const EXPERIENCE = [
  {
    title: 'Director of Operations',
    company: 'VSUAL Digital Media',
    location: 'Santa Ana, CA',
    period: 'Feb 2025 — Present',
    type: 'current',
    highlights: [
      'Lead social media engineering and data-driven strategy across platforms',
      'Implemented AI-powered content scheduling — 40% improvement in engagement',
      'Reduced content creation time by 25% with automation tools',
    ],
  },
  {
    title: 'Growth Strategist & CRM Architect',
    company: 'Snewroof',
    location: 'Santa Ana, CA',
    period: 'Jan 2026 — Apr 2026',
    type: 'contract',
    highlights: [
      'Spearheaded strategic development for productivity application',
      'Orchestrated GoHighLevel CRM integration for US markets',
      'Developed automated lead nurturing — 30% increase in conversions',
      'Vibe Coding tools reduced dashboard development time by 60%',
    ],
  },
  {
    title: 'Senior Online Marketing Manager',
    company: 'EBIW Info Analytics',
    location: 'Kolkata, India',
    period: 'Nov 2025 — Feb 2026',
    type: 'fulltime',
    highlights: [
      'Led data-driven marketing across SEO, SEM, social media, and paid ads',
      'AI-powered bid management reduced cost-per-acquisition by 22%',
      'Created automated reporting systems saving 15 hours/week',
    ],
  },
  {
    title: 'Content Specialist & SEO Specialist',
    company: 'StellarMind.ai',
    location: 'Ahmedabad, India',
    period: 'Feb 2022 — May 2025',
    type: 'fulltime',
    highlights: [
      'Created SEO-optimized content on AI, ML, and IoT',
      'Content automation workflows increased production by 300%',
      'Implemented schema markup — 45% increase in organic traffic',
    ],
  },
];

const SKILL_CATEGORIES = [
  {
    name: 'CRM & Automation',
    icon: Workflow,
    color: 'emerald',
    skills: [
      { name: 'GoHighLevel', level: 95 },
      { name: 'HubSpot', level: 90 },
      { name: 'Zapier', level: 92 },
      { name: 'Make.com', level: 88 },
      { name: 'ActiveCampaign', level: 85 },
      { name: 'Klaviyo', level: 82 },
    ],
  },
  {
    name: 'Growth & Paid Media',
    icon: Rocket,
    color: 'teal',
    skills: [
      { name: 'Meta Ads', level: 90 },
      { name: 'Google Ads', level: 88 },
      { name: 'LinkedIn Ads', level: 82 },
      { name: 'ClickFunnels', level: 85 },
    ],
  },
  {
    name: 'AI & No-Code',
    icon: Bot,
    color: 'emerald',
    skills: [
      { name: 'Vibe Coding', level: 88 },
      { name: 'Generative AI', level: 90 },
      { name: 'Prompt Engineering', level: 92 },
      { name: 'API Integration', level: 85 },
      { name: 'Webflow', level: 80 },
      { name: 'Airtable', level: 82 },
    ],
  },
  {
    name: 'Analytics & SEO',
    icon: BarChart3,
    color: 'teal',
    skills: [
      { name: 'GA4', level: 90 },
      { name: 'Looker Studio', level: 85 },
      { name: 'Technical SEO', level: 88 },
      { name: 'AEO Strategy', level: 80 },
      { name: 'Keyword Research', level: 92 },
      { name: 'Competitor Analysis', level: 85 },
    ],
  },
];

const PROJECTS = [
  {
    title: 'E-Commerce Growth Automation System',
    year: '2025',
    tags: ['No-Code', 'CRM Integration'],
    description:
      'Designed and implemented a comprehensive automation ecosystem using GoHighLevel, Zapier, and custom API integrations.',
    results: ['45% increase in conversion rates', '30% reduction in manual workload'],
    icon: Workflow,
  },
  {
    title: 'AI-Powered Content Optimization Platform',
    year: '2025',
    tags: ['AI Integration', 'Vibe Coding'],
    description:
      'Built a prototype content optimization platform using Vibe Coding tools and AI APIs for SEO analysis and meta generation.',
    results: ['Saved content teams 15+ hours per week', 'Automated SEO suggestions'],
    icon: Brain,
  },
  {
    title: 'Multi-Channel Attribution Model',
    year: '2024',
    tags: ['Data Analytics', 'Marketing Automation'],
    description:
      'Developed a custom attribution model using GA4 and Looker Studio to track customer journeys across multiple touchpoints.',
    results: ['Improved marketing ROI by 25%', 'Budget reallocated to high-performing channels'],
    icon: BarChart3,
  },
];

const CERTIFICATIONS = [
  'IAB Digital Marketing & Media Foundations',
  'Advanced Search Engine Optimization',
  'Introduction to Generative AI',
  'Google Ads & Analytics Certification (2024)',
  'HubSpot Marketing Software Certification (2024)',
  'Zapier Advanced Automation (2025)',
  'AI for Marketing Specialization (Coursera, 2025)',
];

type DailyTask = {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: number;
  priority: string;
  timeSlot: string;
};

/* ──────────────────────────────────────────────
   REUSABLE ANIMATED COMPONENTS
   ────────────────────────────────────────────── */

function AnimatedCounter({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-50px' });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2000;
    const step = value / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}{count}{suffix}
    </span>
  );
}

function SectionHeading({ label, title, subtitle }: { label: string; title: string; subtitle?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6 }}
      className="text-center mb-16"
    >
      <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
        {label}
      </span>
      <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
        {title.split(' ').map((word, i) =>
          i === title.split(' ').length - 1 ? (
            <span key={i} className="text-gradient"> {word}</span>
          ) : (
            <span key={i}> {word}</span>
          )
        )}
      </h2>
      {subtitle && <p className="text-slate-400 max-w-2xl mx-auto text-lg">{subtitle}</p>}
      <div className="gradient-divider max-w-xs mx-auto mt-6" />
    </motion.div>
  );
}

function FloatingParticle({ delay, x, y }: { delay: number; x: string; y: string }) {
  return (
    <motion.div
      className="absolute w-1 h-1 rounded-full bg-emerald-400/30"
      style={{ left: x, top: y }}
      animate={{
        y: [0, -30, 0],
        opacity: [0.2, 0.8, 0.2],
      }}
      transition={{
        duration: 4 + Math.random() * 2,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
}

/* ──────────────────────────────────────────────
   MAIN PAGE COMPONENT
   ────────────────────────────────────────────── */

export default function Home() {
  const [activeNav, setActiveNav] = useState('hero');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [typedText, setTypedText] = useState('');
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.95]);

  // Typing animation
  const typingTexts = [
    'Growth Strategist',
    'CRM Architect',
    'Automation Expert',
    'AI Innovator',
    'Revenue Driver',
  ];

  useEffect(() => {
    let textIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let timer: NodeJS.Timeout;

    function type() {
      const current = typingTexts[textIdx];
      if (!isDeleting) {
        setTypedText(current.substring(0, charIdx + 1));
        charIdx++;
        if (charIdx === current.length) {
          isDeleting = true;
          timer = setTimeout(type, 2000);
          return;
        }
      } else {
        setTypedText(current.substring(0, charIdx - 1));
        charIdx--;
        if (charIdx === 0) {
          isDeleting = false;
          textIdx = (textIdx + 1) % typingTexts.length;
        }
      }
      timer = setTimeout(type, isDeleting ? 40 : 80);
    }

    type();
    return () => clearTimeout(timer);
  }, []);

  // Scroll spy for active nav
  useEffect(() => {
    const handleScroll = () => {
      const sections = NAV_ITEMS.map((item) => item.href.substring(1));
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.getBoundingClientRect().top <= 150) {
          setActiveNav(sections[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch daily tasks
  const fetchDailyTasks = useCallback(async () => {
    setTasksLoading(true);
    try {
      const res = await fetch('/api/daily-tasks');
      if (res.ok) {
        const data = await res.json();
        setDailyTasks(data.tasks || []);
      }
    } catch (err) {
      console.error('Failed to fetch daily tasks:', err);
    } finally {
      setTasksLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDailyTasks();
  }, [fetchDailyTasks]);

  const scrollTo = (href: string) => {
    const id = href.substring(1);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileMenuOpen(false);
  };

  const morningTasks = dailyTasks.filter((t) => t.timeSlot === 'morning');
  const middayTasks = dailyTasks.filter((t) => t.timeSlot === 'midday');
  const eveningTasks = dailyTasks.filter((t) => t.timeSlot === 'evening');

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Skill Development': return BookOpen;
      case 'Networking': return MessageSquare;
      case 'Strategy': return Lightbulb;
      case 'Health': return Dumbbell;
      case 'Review': return CheckCircle2;
      default: return Star;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-400 bg-red-400/10 border-red-400/20';
      case 'medium': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'low': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
    }
  };

  /* ────── RENDER ────── */
  return (
    <div className="min-h-screen bg-navy-900 animated-gradient-bg">
      {/* ─── NAVIGATION ─── */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="fixed top-0 left-0 right-0 z-50 glass-dark"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <a href="#hero" onClick={(e) => { e.preventDefault(); scrollTo('#hero'); }} className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center glow-emerald-sm group-hover:glow-emerald transition-all">
                <span className="text-emerald-400 font-bold text-sm">TM</span>
              </div>
              <span className="font-semibold text-white hidden sm:block">
                Topon<span className="text-emerald-400">.</span>
              </span>
            </a>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.href}
                  onClick={() => scrollTo(item.href)}
                  className={`nav-link px-3 py-2 text-sm font-medium transition-colors ${activeNav === item.href.substring(1) ? 'active' : ''}`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* CTA + Mobile Toggle */}
            <div className="flex items-center gap-3">
              <Button
                size="sm"
                onClick={() => scrollTo('#contact')}
                className="hidden sm:flex bg-emerald-500 hover:bg-emerald-600 text-white glow-emerald-sm hover:glow-emerald transition-all"
              >
                <Mail className="w-4 h-4 mr-1" /> Hire Me
              </Button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-slate-400 hover:text-white"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden glass-dark border-t border-emerald-500/10"
            >
              <div className="px-4 py-3 space-y-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.href}
                    onClick={() => scrollTo(item.href)}
                    className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      activeNav === item.href.substring(1)
                        ? 'text-emerald-400 bg-emerald-500/10'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                <Button
                  size="sm"
                  onClick={() => scrollTo('#contact')}
                  className="w-full mt-2 bg-emerald-500 hover:bg-emerald-600 text-white"
                >
                  <Mail className="w-4 h-4 mr-2" /> Hire Me
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* ─── HERO SECTION ─── */}
      <motion.section
        id="hero"
        ref={heroRef}
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      >
        {/* Background Elements */}
        <div className="absolute inset-0 dot-grid-dense opacity-40" />
        <div className="absolute inset-0">
          {/* Gradient Orbs */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse-glow" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-teal-500/8 rounded-full blur-3xl animate-pulse-glow delay-500" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl" />
        </div>

        {/* Floating Particles */}
        {Array.from({ length: 20 }).map((_, i) => (
          <FloatingParticle
            key={i}
            delay={i * 0.3}
            x={`${Math.random() * 100}%`}
            y={`${Math.random() * 100}%`}
          />
        ))}

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <Badge variant="outline" className="mb-6 px-4 py-2 text-sm border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" /> Available for Opportunities
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6"
          >
            <span className="text-white">Topon</span>{' '}
            <span className="text-gradient">Mohonto</span>
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-xl sm:text-2xl md:text-3xl text-slate-300 mb-4 h-10"
          >
            <span>{typedText}</span>
            <span className="typing-cursor" />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            7+ years engineering high-performance marketing ecosystems. Generated <span className="text-emerald-400 font-semibold">$10M+ revenue</span> and
            built <span className="text-emerald-400 font-semibold">500+ automation pipelines</span> for 50+ global brands.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.0 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button
              size="lg"
              onClick={() => scrollTo('#about')}
              className="bg-emerald-500 hover:bg-emerald-600 text-white glow-emerald hover:glow-emerald-lg transition-all text-base px-8 py-6"
            >
              Explore My Journey <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => scrollTo('#daily-tasks')}
              className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/50 transition-all text-base px-8 py-6"
            >
              <Brain className="w-5 h-5 mr-2" /> AI Daily Tasks
            </Button>
          </motion.div>

          {/* Scroll Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
          >
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-slate-500"
            >
              <ChevronDown className="w-6 h-6" />
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* ─── STATS SECTION ─── */}
      <section className="relative py-16 -mt-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="glass-card p-6 text-center hover-lift"
              >
                <stat.icon className="w-6 h-6 text-emerald-400 mx-auto mb-3" />
                <div className="text-3xl md:text-4xl font-bold text-white mb-1">
                  <AnimatedCounter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
                </div>
                <div className="text-sm text-slate-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── ABOUT SECTION ─── */}
      <section id="about" className="relative py-24">
        <div className="max-w-6xl mx-auto px-4">
          <SectionHeading
            label="About Me"
            title="Engineering Growth at Scale"
            subtitle="Results-oriented strategist blending AI automation with data-driven marketing to build scalable growth infrastructures."
          />

          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Profile Art */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="relative w-full max-w-md mx-auto aspect-[3/4] rounded-2xl overflow-hidden glass-card p-1">
                <img
                  src="/profile-art.png"
                  alt="Topon Mohonto - Growth Strategist"
                  className="w-full h-full object-cover rounded-xl"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-900/80 via-transparent to-transparent rounded-xl" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="glass rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-xs text-emerald-400">Currently at VSUAL Digital Media</span>
                    </div>
                  </div>
                </div>
              </div>
              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 border border-emerald-500/20 rounded-xl rotate-12 animate-float" />
              <div className="absolute -bottom-4 -left-4 w-16 h-16 border border-teal-500/20 rounded-lg -rotate-12 animate-float delay-300" />
            </motion.div>

            {/* About Content */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-6"
            >
              <p className="text-slate-300 leading-relaxed text-lg">
                Results-oriented Growth Strategist with <span className="text-emerald-400 font-semibold">7+ years</span> engineering
                high-performance marketing ecosystems. Expert in integrating AI Automation and No-Code Development methodologies
                to scale operations efficiently.
              </p>
              <p className="text-slate-400 leading-relaxed">
                Successfully generated <span className="text-white font-medium">$10M+ revenue</span> and built{' '}
                <span className="text-white font-medium">500+ automation pipelines</span> for 50+ global brands.
                Specialized in reducing CAC by 35% through data-driven strategies and scalable growth infrastructures.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-4">
                {[
                  { icon: MapPin, label: 'Location', value: 'Dhaka, Bangladesh' },
                  { icon: Mail, label: 'Email', value: 'toponmohonto32@gmail.com' },
                  { icon: Phone, label: 'Phone', value: '+880 1705 937212' },
                  { icon: Linkedin, label: 'LinkedIn', value: 'topon-mohonto' },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wider">{item.label}</div>
                      <div className="text-sm text-slate-300">{item.value}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Education */}
              <div className="pt-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-4 h-4 text-teal-400" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wider">Education</div>
                    <div className="text-sm text-slate-300">BBA - Marketing, Southeast University (2013-2019)</div>
                  </div>
                </div>
              </div>

              {/* Languages */}
              <div className="flex gap-2 pt-2">
                {['English (Professional)', 'Bengali (Native)', 'Hindi (Conversational)'].map((lang) => (
                  <Badge key={lang} variant="outline" className="border-emerald-500/20 text-emerald-400 bg-emerald-500/5 text-xs">
                    {lang}
                  </Badge>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── EXPERIENCE SECTION ─── */}
      <section id="experience" className="relative py-24">
        <div className="max-w-5xl mx-auto px-4">
          <SectionHeading
            label="Experience"
            title="Professional Journey"
            subtitle="From content strategy to directing operations — a track record of scaling growth."
          />

          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-emerald-500/40 via-teal-500/20 to-transparent" />

            {EXPERIENCE.map((exp, i) => (
              <motion.div
                key={exp.company}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className={`relative mb-12 last:mb-0 md:w-[calc(50%-2rem)] ${
                  i % 2 === 0 ? 'md:mr-auto md:pr-0' : 'md:ml-auto md:pl-0'
                } pl-12 md:pl-0`}
              >
                {/* Timeline Dot */}
                <div className={`absolute top-2 w-3 h-3 rounded-full border-2 border-emerald-400 bg-navy-900 z-10 ${
                  i % 2 === 0 ? 'left-2.5 md:left-auto md:-right-[1.55rem]' : 'left-2.5 md:-left-[1.55rem]'
                } ${exp.type === 'current' ? 'bg-emerald-400 animate-pulse-glow' : ''}`} />

                <Card className="glass-card hover-lift overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-bold text-white">{exp.title}</h3>
                        <p className="text-emerald-400 text-sm font-medium">{exp.company}</p>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          exp.type === 'current'
                            ? 'border-emerald-400/30 text-emerald-400 bg-emerald-400/10'
                            : 'border-slate-500/30 text-slate-400 bg-slate-500/5'
                        }`}
                      >
                        {exp.type === 'current' ? 'Current' : exp.type === 'contract' ? 'Contract' : 'Full-time'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{exp.period}</span>
                      <span className="mx-1">•</span>
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{exp.location}</span>
                    </div>
                    <ul className="space-y-2">
                      {exp.highlights.map((h, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SKILLS SECTION ─── */}
      <section id="skills" className="relative py-24">
        <div className="max-w-6xl mx-auto px-4">
          <SectionHeading
            label="Skills"
            title="Core Expertise"
            subtitle="A comprehensive toolkit spanning CRM, automation, AI, analytics, and growth marketing."
          />

          <Tabs defaultValue="CRM & Automation" className="w-full">
            <TabsList className="flex flex-wrap justify-center gap-2 bg-transparent h-auto mb-10 p-0">
              {SKILL_CATEGORIES.map((cat) => (
                <TabsTrigger
                  key={cat.name}
                  value={cat.name}
                  className="data-[state=active]:bg-emerald-500/15 data-[state=active]:text-emerald-400 data-[state=active]:border-emerald-500/30 border border-transparent text-slate-400 px-4 py-2 rounded-lg transition-all"
                >
                  <cat.icon className="w-4 h-4 mr-2" />
                  {cat.name}
                </TabsTrigger>
              ))}
            </TabsList>

            {SKILL_CATEGORIES.map((cat) => (
              <TabsContent key={cat.name} value={cat.name}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  {cat.skills.map((skill, i) => (
                    <motion.div
                      key={skill.name}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.08 }}
                      className="glass-card p-5 hover-lift"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-white">{skill.name}</span>
                        <span className="text-xs text-emerald-400 font-mono">{skill.level}%</span>
                      </div>
                      <Progress value={skill.level} className="h-2 bg-navy-700 [&>div]:bg-gradient-to-r [&>div]:from-emerald-500 [&>div]:to-teal-400" />
                    </motion.div>
                  ))}
                </motion.div>
              </TabsContent>
            ))}
          </Tabs>

          {/* Certifications */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-16"
          >
            <h3 className="text-xl font-bold text-white text-center mb-8">
              <Star className="w-5 h-5 text-emerald-400 inline mr-2" />
              Certifications & Credentials
            </h3>
            <div className="flex flex-wrap justify-center gap-3">
              {CERTIFICATIONS.map((cert) => (
                <Badge
                  key={cert}
                  variant="outline"
                  className="px-4 py-2 border-emerald-500/15 text-slate-300 bg-emerald-500/5 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all cursor-default"
                >
                  {cert}
                </Badge>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── PROJECTS SECTION ─── */}
      <section id="projects" className="relative py-24">
        <div className="max-w-6xl mx-auto px-4">
          <SectionHeading
            label="Projects"
            title="Key Projects"
            subtitle="Featured work showcasing automation, AI integration, and data analytics expertise."
          />

          <div className="grid md:grid-cols-3 gap-6">
            {PROJECTS.map((project, i) => (
              <motion.div
                key={project.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                <Card className="glass-card hover-lift h-full group">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center group-hover:glow-emerald-sm transition-all">
                        <project.icon className="w-6 h-6 text-emerald-400" />
                      </div>
                      <span className="text-xs text-slate-500 font-mono">{project.year}</span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-2">{project.title}</h3>

                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {project.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs border-teal-500/20 text-teal-400 bg-teal-500/5">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    <p className="text-sm text-slate-400 mb-4 flex-1">{project.description}</p>

                    <div className="space-y-2 border-t border-emerald-500/10 pt-4">
                      {project.results.map((result, j) => (
                        <div key={j} className="flex items-center gap-2 text-sm">
                          <TrendingUp className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                          <span className="text-slate-300">{result}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── DAILY TASKS SECTION ─── */}
      <section id="daily-tasks" className="relative py-24">
        <div className="max-w-6xl mx-auto px-4">
          <SectionHeading
            label="AI-Powered"
            title="Daily Tasks for Success"
            subtitle="Personalized AI-generated daily tasks to accelerate your career growth as a Growth Strategist & CRM Architect."
          />

          {tasksLoading ? (
            <div className="grid md:grid-cols-3 gap-6">
              {['Morning', 'Midday', 'Evening'].map((slot) => (
                <Card key={slot} className="glass-card">
                  <CardContent className="p-6">
                    <div className="animate-shimmer h-6 w-32 bg-emerald-500/10 rounded mb-4" />
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="mb-4">
                        <div className="animate-shimmer h-4 w-3/4 bg-emerald-500/10 rounded mb-2" />
                        <div className="animate-shimmer h-3 w-full bg-slate-700/50 rounded" />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : dailyTasks.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {/* Morning */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <Card className="glass-card overflow-hidden h-full">
                  <div className="bg-gradient-to-r from-amber-500/20 to-orange-500/10 p-4 border-b border-emerald-500/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                        <Sunrise className="w-5 h-5 text-amber-400" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white">Morning</h3>
                        <p className="text-xs text-slate-400">Deep focus & strategy</p>
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-4 space-y-3 max-h-96 overflow-y-auto">
                    {morningTasks.map((task, i) => {
                      const Icon = getCategoryIcon(task.category);
                      return (
                        <motion.div
                          key={task.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="p-3 rounded-lg bg-navy-800/50 border border-emerald-500/5 hover:border-emerald-500/20 transition-all"
                        >
                          <div className="flex items-start gap-2">
                            <Icon className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-medium text-white truncate">{task.title}</span>
                              </div>
                              <p className="text-xs text-slate-400 line-clamp-2 mb-2">{task.description}</p>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getPriorityColor(task.priority)}`}>
                                  {task.priority}
                                </Badge>
                                <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> {task.duration}min
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Midday */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Card className="glass-card overflow-hidden h-full">
                  <div className="bg-gradient-to-r from-emerald-500/20 to-teal-500/10 p-4 border-b border-emerald-500/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                        <Sun className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white">Midday</h3>
                        <p className="text-xs text-slate-400">Execution & networking</p>
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-4 space-y-3 max-h-96 overflow-y-auto">
                    {middayTasks.map((task, i) => {
                      const Icon = getCategoryIcon(task.category);
                      return (
                        <motion.div
                          key={task.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="p-3 rounded-lg bg-navy-800/50 border border-emerald-500/5 hover:border-emerald-500/20 transition-all"
                        >
                          <div className="flex items-start gap-2">
                            <Icon className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-medium text-white truncate">{task.title}</span>
                              </div>
                              <p className="text-xs text-slate-400 line-clamp-2 mb-2">{task.description}</p>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getPriorityColor(task.priority)}`}>
                                  {task.priority}
                                </Badge>
                                <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> {task.duration}min
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Evening */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <Card className="glass-card overflow-hidden h-full">
                  <div className="bg-gradient-to-r from-indigo-500/20 to-purple-500/10 p-4 border-b border-emerald-500/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                        <Moon className="w-5 h-5 text-indigo-400" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white">Evening</h3>
                        <p className="text-xs text-slate-400">Review & recharge</p>
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-4 space-y-3 max-h-96 overflow-y-auto">
                    {eveningTasks.map((task, i) => {
                      const Icon = getCategoryIcon(task.category);
                      return (
                        <motion.div
                          key={task.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="p-3 rounded-lg bg-navy-800/50 border border-emerald-500/5 hover:border-emerald-500/20 transition-all"
                        >
                          <div className="flex items-start gap-2">
                            <Icon className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-medium text-white truncate">{task.title}</span>
                              </div>
                              <p className="text-xs text-slate-400 line-clamp-2 mb-2">{task.description}</p>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getPriorityColor(task.priority)}`}>
                                  {task.priority}
                                </Badge>
                                <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> {task.duration}min
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-slate-400 mb-4">Unable to load AI-generated tasks.</p>
              <Button onClick={fetchDailyTasks} variant="outline" className="border-emerald-500/30 text-emerald-400">
                <Flame className="w-4 h-4 mr-2" /> Retry
              </Button>
            </div>
          )}

          {/* Daily Success Tips */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-12"
          >
            <Card className="glass-card overflow-hidden">
              <div className="bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-emerald-500/15 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                    <Flame className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg">Career Acceleration Framework</h3>
                    <p className="text-sm text-slate-400">Daily habits that compound into extraordinary results</p>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      icon: Brain,
                      title: 'Learn Daily',
                      desc: 'Dedicate 30 min to mastering new AI tools, CRM features, or growth tactics',
                    },
                    {
                      icon: Workflow,
                      title: 'Automate First',
                      desc: 'Identify one repetitive task daily and build an automation pipeline for it',
                    },
                    {
                      icon: BarChart3,
                      title: 'Measure Everything',
                      desc: 'Track KPIs in Looker Studio — what gets measured gets improved',
                    },
                    {
                      icon: Users,
                      title: 'Network Intentionally',
                      desc: 'Connect with 2 industry peers daily — relationships drive opportunities',
                    },
                  ].map((tip) => (
                    <div key={tip.title} className="p-4 rounded-lg bg-navy-800/50 border border-emerald-500/10">
                      <tip.icon className="w-5 h-5 text-emerald-400 mb-2" />
                      <h4 className="text-sm font-semibold text-white mb-1">{tip.title}</h4>
                      <p className="text-xs text-slate-400">{tip.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* ─── CONTACT SECTION ─── */}
      <section id="contact" className="relative py-24">
        <div className="max-w-4xl mx-auto px-4">
          <SectionHeading
            label="Get in Touch"
            title="Let's Build Something Amazing"
            subtitle="Ready to scale your growth? Let's connect and explore how we can drive results together."
          />

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Card className="glass-card overflow-hidden">
              <div className="grid md:grid-cols-2 gap-0">
                {/* Left - Info */}
                <div className="p-8 bg-gradient-to-br from-emerald-500/10 to-teal-500/5">
                  <h3 className="text-2xl font-bold text-white mb-2">Topon Mohonto</h3>
                  <p className="text-emerald-400 font-medium mb-6">Growth Strategist & CRM Architect</p>

                  <div className="space-y-4">
                    <a href="mailto:toponmohonto32@gmail.com" className="flex items-center gap-3 text-slate-300 hover:text-emerald-400 transition-colors group">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center group-hover:glow-emerald-sm transition-all">
                        <Mail className="w-5 h-5 text-emerald-400" />
                      </div>
                      <span className="text-sm">toponmohonto32@gmail.com</span>
                    </a>

                    <a href="tel:+8801705937212" className="flex items-center gap-3 text-slate-300 hover:text-emerald-400 transition-colors group">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center group-hover:glow-emerald-sm transition-all">
                        <Phone className="w-5 h-5 text-emerald-400" />
                      </div>
                      <span className="text-sm">+880 1705 937212</span>
                    </a>

                    <div className="flex items-center gap-3 text-slate-300">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-emerald-400" />
                      </div>
                      <span className="text-sm">Dhaka, Bangladesh</span>
                    </div>

                    <a href="https://linkedin.com/in/topon-mohonto" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-slate-300 hover:text-emerald-400 transition-colors group">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center group-hover:glow-emerald-sm transition-all">
                        <Linkedin className="w-5 h-5 text-emerald-400" />
                      </div>
                      <span className="text-sm">linkedin.com/in/topon-mohonto</span>
                      <ExternalLink className="w-3 h-3 text-slate-500" />
                    </a>
                  </div>
                </div>

                {/* Right - CTA */}
                <div className="p-8 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-4 glow-emerald-sm">
                    <Rocket className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h4 className="text-xl font-bold text-white mb-2">Ready to Scale?</h4>
                  <p className="text-sm text-slate-400 mb-6 max-w-xs">
                    Whether you need CRM architecture, growth strategy, or marketing automation — let's talk.
                  </p>
                  <Button
                    size="lg"
                    className="bg-emerald-500 hover:bg-emerald-600 text-white glow-emerald hover:glow-emerald-lg transition-all w-full"
                    onClick={() => window.open('mailto:toponmohonto32@gmail.com')}
                  >
                    <Mail className="w-5 h-5 mr-2" /> Send Email
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="mt-3 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 w-full"
                    onClick={() => window.open('https://linkedin.com/in/topon-mohonto', '_blank')}
                  >
                    <Linkedin className="w-5 h-5 mr-2" /> Connect on LinkedIn
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-emerald-500/10 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                <span className="text-emerald-400 font-bold text-xs">TM</span>
              </div>
              <span className="text-sm text-slate-400">
                © {new Date().getFullYear()} Topon Mohonto. All rights reserved.
              </span>
            </div>
            <div className="flex items-center gap-4">
              <a href="https://linkedin.com/in/topon-mohonto" target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-emerald-400 transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="mailto:toponmohonto32@gmail.com" className="text-slate-500 hover:text-emerald-400 transition-colors">
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
