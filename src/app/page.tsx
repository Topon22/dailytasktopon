'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import { motion, useInView, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
  Rocket, TrendingUp, Users, Zap, Brain, Target, Mail, Phone,
  MapPin, Linkedin, ChevronDown, ArrowRight, Sparkles, BarChart3,
  Bot, Workflow, Search, CheckCircle2, Clock, Star,
  Sunrise, Sun, Moon, Flame, BookOpen, Dumbbell, MessageSquare,
  Lightbulb, ExternalLink, Menu, X, Bell, Settings, LogOut,
  LayoutDashboard, ListTodo, Mailbox, FileText, User,
  Plus, Filter, ChevronLeft, ChevronRight,
  Calendar, Tag, Activity,
  RefreshCw, Wifi, WifiOff, AlertCircle,
  Pencil, Eye, MoreHorizontal, Shield, Monitor,
  Key, UsersRound, Globe, Timer, CircleDot, Columns3, List,
  ArrowUpRight, ArrowDownRight, AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';
import {
  LineChart, Line, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, Tooltip as RTooltip, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';

/* ══════════════════════════════════════════════
   TYPES
   ══════════════════════════════════════════════ */

type DailyTask = {
  id: string; title: string; description: string;
  category: string; duration: number; priority: string; timeSlot: string;
};

type TaskItem = {
  id: string; title: string; description?: string;
  status: string; priority: string; dueDate?: string;
  completedAt?: string; createdAt: string;
  assignee?: { id: string; name: string; email: string; role: string; avatarUrl?: string } | null;
  account?: { id: string; emailAddress: string; provider: string; status: string } | null;
  tags?: string; extractionMethod?: string; confidenceScore?: number;
  sourceEmailSubject?: string;
};

type AccountItem = {
  id: string; emailAddress: string; provider: string;
  isActive: boolean; status: string; pollingInterval: number;
  lastSyncAt?: string; errorMessage?: string; taskCount: number;
  user: { id: string; name: string; email: string; role: string };
};

type StatsData = {
  totalOpen: number; dueToday: number; overdue: number;
  avgResolutionDays: number;
  tasksByStatus: Array<{ status: string; count: number }>;
  tasksByAssignee: Array<{ name: string; count: number }>;
  tasksOverTime: Array<{ date: string; created: number; completed: number }>;
};

type NotificationItem = {
  id: string; type: string; title: string; message?: string;
  isRead: boolean; createdAt: string;
  task?: { id: string; title: string; status: string; priority: string } | null;
};

/* ══════════════════════════════════════════════
   LANDING PAGE DATA (preserved)
   ══════════════════════════════════════════════ */

const NAV_ITEMS = [
  { label: 'Home', href: '#hero' }, { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' }, { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' }, { label: 'Testimonials', href: '#testimonials' },
  { label: 'Daily Tasks', href: '#daily-tasks' }, { label: 'Contact', href: '#contact' },
];

const STATS = [
  { value: 10, suffix: 'M+', label: 'Revenue Generated', icon: TrendingUp, prefix: '$' },
  { value: 500, suffix: '+', label: 'Automation Pipelines', icon: Workflow },
  { value: 50, suffix: '+', label: 'Global Brands Served', icon: Users },
  { value: 35, suffix: '%', label: 'CAC Reduction', icon: Target },
];

const EXPERIENCE = [
  { title: 'Director of Operations', company: 'VSUAL Digital Media', location: 'Santa Ana, CA', period: 'Feb 2025 — Present', type: 'current', highlights: ['Lead social media engineering and data-driven strategy across platforms', 'Implemented AI-powered content scheduling — 40% improvement in engagement', 'Reduced content creation time by 25% with automation tools'] },
  { title: 'Growth Strategist & CRM Architect', company: 'Snewroof', location: 'Santa Ana, CA', period: 'Jan 2026 — Apr 2026', type: 'contract', highlights: ['Spearheaded strategic development for productivity application', 'Orchestrated GoHighLevel CRM integration for US markets', 'Developed automated lead nurturing — 30% increase in conversions', 'Vibe Coding tools reduced dashboard development time by 60%'] },
  { title: 'Senior Online Marketing Manager', company: 'EBIW Info Analytics', location: 'Kolkata, India', period: 'Nov 2025 — Feb 2026', type: 'fulltime', highlights: ['Led data-driven marketing across SEO, SEM, social media, and paid ads', 'AI-powered bid management reduced cost-per-acquisition by 22%', 'Created automated reporting systems saving 15 hours/week'] },
  { title: 'Content Specialist & SEO Specialist', company: 'StellarMind.ai', location: 'Ahmedabad, India', period: 'Feb 2022 — May 2025', type: 'fulltime', highlights: ['Created SEO-optimized content on AI, ML, and IoT', 'Content automation workflows increased production by 300%', 'Implemented schema markup — 45% increase in organic traffic'] },
];

const SKILL_CATEGORIES = [
  { name: 'CRM & Automation', icon: Workflow, color: 'emerald', skills: [{ name: 'GoHighLevel', level: 95 }, { name: 'HubSpot', level: 90 }, { name: 'Zapier', level: 92 }, { name: 'Make.com', level: 88 }, { name: 'ActiveCampaign', level: 85 }, { name: 'Klaviyo', level: 82 }] },
  { name: 'Growth & Paid Media', icon: Rocket, color: 'teal', skills: [{ name: 'Meta Ads', level: 90 }, { name: 'Google Ads', level: 88 }, { name: 'LinkedIn Ads', level: 82 }, { name: 'ClickFunnels', level: 85 }] },
  { name: 'AI & No-Code', icon: Bot, color: 'emerald', skills: [{ name: 'Vibe Coding', level: 88 }, { name: 'Generative AI', level: 90 }, { name: 'Prompt Engineering', level: 92 }, { name: 'API Integration', level: 85 }, { name: 'Webflow', level: 80 }, { name: 'Airtable', level: 82 }] },
  { name: 'Analytics & SEO', icon: BarChart3, color: 'teal', skills: [{ name: 'GA4', level: 90 }, { name: 'Looker Studio', level: 85 }, { name: 'Technical SEO', level: 88 }, { name: 'AEO Strategy', level: 80 }, { name: 'Keyword Research', level: 92 }, { name: 'Competitor Analysis', level: 85 }] },
];

const PROJECTS = [
  { title: 'E-Commerce Growth Automation System', year: '2025', tags: ['No-Code', 'CRM Integration'], description: 'Designed and implemented a comprehensive automation ecosystem using GoHighLevel, Zapier, and custom API integrations.', results: ['45% increase in conversion rates', '30% reduction in manual workload'], icon: Workflow },
  { title: 'AI-Powered Content Optimization Platform', year: '2025', tags: ['AI Integration', 'Vibe Coding'], description: 'Built a prototype content optimization platform using Vibe Coding tools and AI APIs for SEO analysis and meta generation.', results: ['Saved content teams 15+ hours per week', 'Automated SEO suggestions'], icon: Brain },
  { title: 'Multi-Channel Attribution Model', year: '2024', tags: ['Data Analytics', 'Marketing Automation'], description: 'Developed a custom attribution model using GA4 and Looker Studio to track customer journeys across multiple touchpoints.', results: ['Improved marketing ROI by 25%', 'Budget reallocated to high-performing channels'], icon: BarChart3 },
];

const CERTIFICATIONS = [
  'IAB Digital Marketing & Media Foundations', 'Advanced Search Engine Optimization',
  'Introduction to Generative AI', 'Google Ads & Analytics Certification (2024)',
  'HubSpot Marketing Software Certification (2024)', 'Zapier Advanced Automation (2025)',
  'AI for Marketing Specialization (Coursera, 2025)',
];

const TESTIMONIALS = [
  { name: 'Alex Thompson', role: 'CEO, VSUAL Digital Media', text: 'Topon transformed our entire marketing operation. His CRM architecture and automation strategies increased our lead conversion by 40% within the first quarter. An absolute game-changer for our team.', avatar: 'AT' },
  { name: 'Priya Sharma', role: 'Head of Growth, Snewroof', text: 'Working with Topon on our GoHighLevel integration was exceptional. He built automated lead nurturing workflows that boosted our conversion rates by 30%. His strategic thinking is unmatched.', avatar: 'PS' },
  { name: 'Michael Chen', role: 'Marketing Director, EBIW Analytics', text: 'Topon\'s data-driven approach to marketing automation saved us 15+ hours per week. His AI-powered bid management reduced our cost-per-acquisition significantly. Highly recommended.', avatar: 'MC' },
  { name: 'Sarah Williams', role: 'CTO, StellarMind.ai', text: 'Topon\'s content automation workflows tripled our production output. His SEO expertise drove a 45% increase in organic traffic. A true growth strategist who delivers measurable results.', avatar: 'SW' },
];

const TOOL_CATEGORIES = [
  { name: 'CRM Platforms', tools: ['GoHighLevel', 'HubSpot', 'ActiveCampaign', 'Klaviyo', 'Salesforce'] },
  { name: 'Automation', tools: ['Zapier', 'Make.com', 'n8n', 'Power Automate'] },
  { name: 'Advertising', tools: ['Meta Ads', 'Google Ads', 'LinkedIn Ads', 'TikTok Ads'] },
  { name: 'Analytics', tools: ['GA4', 'Looker Studio', 'Ahrefs', 'SEMrush', 'Hotjar'] },
  { name: 'AI & No-Code', tools: ['ChatGPT', 'Claude', 'Midjourney', 'Webflow', 'Airtable', 'Bubble'] },
  { name: 'SEO & Content', tools: ['Yoast', 'Schema Pro', 'Surfer SEO', 'Clearscope', 'Jasper'] },
];

/* ══════════════════════════════════════════════
   CHART COLORS
   ══════════════════════════════════════════════ */

const CHART_COLORS = ['#10b981', '#14b8a6', '#34d399', '#059669', '#2dd4bf', '#0d9488'];
const PRIORITY_COLORS: Record<string, string> = { urgent: '#ef4444', high: '#f59e0b', medium: '#10b981', low: '#6366f1' };
const STATUS_COLORS: Record<string, string> = { pending: '#f59e0b', in_progress: '#10b981', review: '#6366f1', completed: '#059669', archived: '#64748b' };

/* ══════════════════════════════════════════════
   SHARED HELPERS
   ══════════════════════════════════════════════ */

function AnimatedCounter({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-50px' });
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 1500;
    const step = value / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setCount(value); clearInterval(timer); }
      else { setCount(Math.floor(start)); }
    }, 16);
    return () => clearInterval(timer);
  }, [inView, value]);
  return <span ref={ref} className="tabular-nums">{prefix}{count}{suffix}</span>;
}

function SectionHeading({ label, title, subtitle }: { label: string; title: string; subtitle?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="text-center mb-16">
      <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">{label}</span>
      <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
        {title.split(' ').map((word, i) => i === title.split(' ').length - 1 ? <span key={i} className="text-gradient"> {word}</span> : <span key={i}> {word}</span>)}
      </h2>
      {subtitle && <p className="text-slate-400 max-w-2xl mx-auto text-lg">{subtitle}</p>}
      <div className="gradient-divider max-w-xs mx-auto mt-6" />
    </motion.div>
  );
}

function FloatingParticle({ delay, x, y }: { delay: number; x: string; y: string }) {
  return (
    <motion.div className="absolute w-1 h-1 rounded-full bg-emerald-400/30" style={{ left: x, top: y }}
      animate={{ y: [0, -30, 0], opacity: [0.2, 0.8, 0.2] }}
      transition={{ duration: 4 + Math.random() * 2, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

const getPriorityBadge = (priority: string) => {
  const map: Record<string, string> = {
    urgent: 'text-red-400 bg-red-400/10 border-red-400/20',
    high: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    medium: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    low: 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20',
  };
  return map[priority] || 'text-slate-400 bg-slate-400/10 border-slate-400/20';
};

const getStatusBadge = (status: string) => {
  const map: Record<string, string> = {
    pending: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    in_progress: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    review: 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20',
    completed: 'text-teal-400 bg-teal-400/10 border-teal-400/20',
    archived: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
  };
  return map[status] || 'text-slate-400 bg-slate-400/10 border-slate-400/20';
};

const formatStatus = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

const timeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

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

/* ══════════════════════════════════════════════
   LANDING PAGE COMPONENT
   ══════════════════════════════════════════════ */

/* ══════════════════════════════════════════════
   LOGIN DIALOG COMPONENT
   ══════════════════════════════════════════════ */

function LoginDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });
      if (result?.error) {
        setError('Invalid email or password. Please try again.');
      } else {
        onOpenChange(false);
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-emerald-500/20 bg-navy-900 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white text-xl flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
              <LayoutDashboard className="w-4 h-4 text-emerald-400" />
            </div>
            Sign in to Dashboard
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="login-email" className="text-slate-300 text-sm">Email</Label>
            <Input
              id="login-email"
              type="email"
              placeholder="admin@taskmonitor.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="bg-navy-800/50 border-emerald-500/15 text-white placeholder:text-slate-500"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="login-password" className="text-slate-300 text-sm">Password</Label>
            <Input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="bg-navy-800/50 border-emerald-500/15 text-white placeholder:text-slate-500"
              required
            />
          </div>
          {error && (
            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </motion.div>
          )}
          <Button type="submit" disabled={loading} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white glow-emerald-sm transition-all">
            {loading ? <><RefreshCw className="w-4 h-4 mr-2 animate-spin" />Signing in...</> : <><LayoutDashboard className="w-4 h-4 mr-2" />Sign In</>}
          </Button>
          <div className="bg-navy-800/30 border border-emerald-500/10 rounded-lg p-3">
            <p className="text-xs text-slate-400 mb-2 font-medium">Demo Credentials:</p>
            <div className="space-y-1">
              <button type="button" onClick={() => { setEmail('admin@taskmonitor.com'); setPassword('admin123'); }} className="w-full text-left flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-emerald-500/10 transition-colors">
                <span className="text-xs text-slate-300">admin@taskmonitor.com</span>
                <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-emerald-400/20 text-emerald-400">Admin</Badge>
              </button>
              <button type="button" onClick={() => { setEmail('manager@taskmonitor.com'); setPassword('manager123'); }} className="w-full text-left flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-emerald-500/10 transition-colors">
                <span className="text-xs text-slate-300">manager@taskmonitor.com</span>
                <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-teal-400/20 text-teal-400">Manager</Badge>
              </button>
              <button type="button" onClick={() => { setEmail('user@taskmonitor.com'); setPassword('user123'); }} className="w-full text-left flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-emerald-500/10 transition-colors">
                <span className="text-xs text-slate-300">user@taskmonitor.com</span>
                <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-slate-400/20 text-slate-400">User</Badge>
              </button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function LandingPage() {
  const [activeNav, setActiveNav] = useState('hero');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [loginOpen, setLoginOpen] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.95]);

  const typingTexts = ['Growth Strategist', 'CRM Architect', 'Automation Expert', 'AI Innovator', 'Revenue Driver'];

  useEffect(() => {
    let textIdx = 0, charIdx = 0, isDeleting = false;
    let timer: NodeJS.Timeout;
    function type() {
      const current = typingTexts[textIdx];
      if (!isDeleting) { setTypedText(current.substring(0, charIdx + 1)); charIdx++; if (charIdx === current.length) { isDeleting = true; timer = setTimeout(type, 2000); return; } }
      else { setTypedText(current.substring(0, charIdx - 1)); charIdx--; if (charIdx === 0) { isDeleting = false; textIdx = (textIdx + 1) % typingTexts.length; } }
      timer = setTimeout(type, isDeleting ? 40 : 80);
    }
    type();
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const sections = NAV_ITEMS.map(item => item.href.substring(1));
      for (let i = sections.length - 1; i >= 0; i--) { const el = document.getElementById(sections[i]); if (el && el.getBoundingClientRect().top <= 150) { setActiveNav(sections[i]); break; } }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchDailyTasks = useCallback(async () => {
    setTasksLoading(true);
    try { const res = await fetch('/api/daily-tasks'); if (res.ok) { const data = await res.json(); setDailyTasks(data.tasks || []); } } catch (err) { console.error('Failed to fetch daily tasks:', err); }
    finally { setTasksLoading(false); }
  }, []);

  useEffect(() => { fetchDailyTasks(); }, [fetchDailyTasks]);

  const scrollTo = (href: string) => { document.getElementById(href.substring(1))?.scrollIntoView({ behavior: 'smooth' }); setMobileMenuOpen(false); };

  const morningTasks = dailyTasks.filter(t => t.timeSlot === 'morning');
  const middayTasks = dailyTasks.filter(t => t.timeSlot === 'midday');
  const eveningTasks = dailyTasks.filter(t => t.timeSlot === 'evening');

  return (
    <div className="min-h-screen bg-navy-900 animated-gradient-bg flex flex-col">
      {/* NAV */}
      <motion.nav initial={{ y: -100 }} animate={{ y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }} className="fixed top-0 left-0 right-0 z-50 glass-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <a href="#hero" onClick={e => { e.preventDefault(); scrollTo('#hero'); }} className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center glow-emerald-sm group-hover:glow-emerald transition-all">
                <span className="text-emerald-400 font-bold text-sm">TM</span>
              </div>
              <span className="font-semibold text-white hidden sm:block">Topon<span className="text-emerald-400">.</span></span>
            </a>
            <div className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map(item => (
                <button key={item.href} onClick={() => scrollTo(item.href)} className={`nav-link px-3 py-2 text-sm font-medium transition-colors ${activeNav === item.href.substring(1) ? 'active' : ''}`}>{item.label}</button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Button size="sm" onClick={() => setLoginOpen(true)} className="hidden sm:flex bg-emerald-500 hover:bg-emerald-600 text-white glow-emerald-sm hover:glow-emerald transition-all">
                <LayoutDashboard className="w-4 h-4 mr-1" /> Dashboard
              </Button>
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 text-slate-400 hover:text-white">
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="md:hidden glass-dark border-t border-emerald-500/10">
              <div className="px-4 py-3 space-y-1">
                {NAV_ITEMS.map(item => (
                  <button key={item.href} onClick={() => scrollTo(item.href)} className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${activeNav === item.href.substring(1) ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>{item.label}</button>
                ))}
                <Button size="sm" onClick={() => setLoginOpen(true)} className="w-full mt-2 bg-emerald-500 hover:bg-emerald-600 text-white">
                  <LayoutDashboard className="w-4 h-4 mr-2" /> Dashboard
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* HERO */}
      <motion.section id="hero" ref={heroRef} style={{ opacity: heroOpacity, scale: heroScale }} className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        <div className="absolute inset-0 dot-grid-dense opacity-40" />
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse-glow" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-teal-500/8 rounded-full blur-3xl animate-pulse-glow delay-500" />
        </div>
        {Array.from({ length: 20 }).map((_, i) => <FloatingParticle key={i} delay={i * 0.3} x={`${Math.random() * 100}%`} y={`${Math.random() * 100}%`} />)}
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}>
            <Badge variant="outline" className="mb-6 px-4 py-2 text-sm border-emerald-500/30 bg-emerald-500/10 text-emerald-400"><Sparkles className="w-3.5 h-3.5 mr-1.5" /> Available for Opportunities</Badge>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6">
            <span className="text-white">Topon</span> <span className="text-gradient">Mohonto</span>
          </motion.h1>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6 }} className="text-xl sm:text-2xl md:text-3xl text-slate-300 mb-4 h-10">
            <span>{typedText}</span><span className="typing-cursor" />
          </motion.div>
          <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.8 }} className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            7+ years engineering high-performance marketing ecosystems. Generated <span className="text-emerald-400 font-semibold">$10M+ revenue</span> and built <span className="text-emerald-400 font-semibold">500+ automation pipelines</span> for 50+ global brands.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1.0 }} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={() => scrollTo('#about')} className="bg-emerald-500 hover:bg-emerald-600 text-white glow-emerald hover:glow-emerald-lg transition-all text-base px-8 py-6">
              Explore My Journey <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => setLoginOpen(true)} className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/50 transition-all text-base px-8 py-6">
              <LayoutDashboard className="w-5 h-5 mr-2" /> Open Dashboard
            </Button>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} className="absolute bottom-8 left-1/2 -translate-x-1/2">
            <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }} className="text-slate-500"><ChevronDown className="w-6 h-6" /></motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* STATS */}
      <section className="relative py-16 -mt-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {STATS.map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.5, delay: i * 0.1 }} className="glass-card p-6 text-center hover-lift">
                <stat.icon className="w-6 h-6 text-emerald-400 mx-auto mb-3" />
                <div className="text-3xl md:text-4xl font-bold text-white mb-1"><AnimatedCounter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} /></div>
                <div className="text-sm text-slate-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="relative py-24">
        <div className="max-w-6xl mx-auto px-4">
          <SectionHeading label="About Me" title="Engineering Growth at Scale" subtitle="Results-oriented strategist blending AI automation with data-driven marketing to build scalable growth infrastructures." />
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="relative">
              <div className="relative w-full max-w-md mx-auto aspect-[3/4] rounded-2xl overflow-hidden glass-card p-1">
                <img src="/profile-art.png" alt="Topon Mohonto - Growth Strategist" className="w-full h-full object-cover rounded-xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-900/80 via-transparent to-transparent rounded-xl" />
                <div className="absolute bottom-4 left-4 right-4"><div className="glass rounded-lg p-3"><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /><span className="text-xs text-emerald-400">Currently at VSUAL Digital Media</span></div></div></div>
              </div>
              <div className="absolute -top-4 -right-4 w-24 h-24 border border-emerald-500/20 rounded-xl rotate-12 animate-float" />
              <div className="absolute -bottom-4 -left-4 w-16 h-16 border border-teal-500/20 rounded-lg -rotate-12 animate-float delay-300" />
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.2 }} className="space-y-6">
              <p className="text-slate-300 leading-relaxed text-lg">Results-oriented Growth Strategist with <span className="text-emerald-400 font-semibold">7+ years</span> engineering high-performance marketing ecosystems. Expert in integrating AI Automation and No-Code Development methodologies to scale operations efficiently.</p>
              <p className="text-slate-400 leading-relaxed">Successfully generated <span className="text-white font-medium">$10M+ revenue</span> and built <span className="text-white font-medium">500+ automation pipelines</span> for 50+ global brands. Specialized in reducing CAC by 35% through data-driven strategies.</p>
              <div className="grid grid-cols-2 gap-4 pt-4">
                {[{ icon: MapPin, label: 'Location', value: 'Dhaka, Bangladesh' }, { icon: Mail, label: 'Email', value: 'toponmohonto32@gmail.com' }, { icon: Phone, label: 'Phone', value: '+880 1705 937212' }, { icon: Linkedin, label: 'LinkedIn', value: 'topon-mohonto' }].map(item => (
                  <div key={item.label} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0"><item.icon className="w-4 h-4 text-emerald-400" /></div>
                    <div><div className="text-xs text-slate-500 uppercase tracking-wider">{item.label}</div><div className="text-sm text-slate-300">{item.value}</div></div>
                  </div>
                ))}
              </div>
              <div className="pt-4"><div className="flex items-start gap-3"><div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center flex-shrink-0"><BookOpen className="w-4 h-4 text-teal-400" /></div><div><div className="text-xs text-slate-500 uppercase tracking-wider">Education</div><div className="text-sm text-slate-300">BBA - Marketing, Southeast University (2013-2019)</div></div></div></div>
              <div className="flex gap-2 pt-2">{['English (Professional)', 'Bengali (Native)', 'Hindi (Conversational)'].map(lang => <Badge key={lang} variant="outline" className="border-emerald-500/20 text-emerald-400 bg-emerald-500/5 text-xs">{lang}</Badge>)}</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section id="experience" className="relative py-24">
        <div className="max-w-5xl mx-auto px-4">
          <SectionHeading label="Experience" title="Professional Journey" subtitle="From content strategy to directing operations — a track record of scaling growth." />
          <div className="relative">
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-emerald-500/40 via-teal-500/20 to-transparent" />
            {EXPERIENCE.map((exp, i) => (
              <motion.div key={exp.company} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.5, delay: i * 0.15 }} className={`relative mb-12 last:mb-0 md:w-[calc(50%-2rem)] ${i % 2 === 0 ? 'md:mr-auto md:pr-0' : 'md:ml-auto md:pl-0'} pl-12 md:pl-0`}>
                <div className={`absolute top-2 w-3 h-3 rounded-full border-2 border-emerald-400 bg-navy-900 z-10 ${i % 2 === 0 ? 'left-2.5 md:left-auto md:-right-[1.55rem]' : 'left-2.5 md:-left-[1.55rem]'} ${exp.type === 'current' ? 'bg-emerald-400 animate-pulse-glow' : ''}`} />
                <Card className="glass-card hover-lift overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3"><div><h3 className="text-lg font-bold text-white">{exp.title}</h3><p className="text-emerald-400 text-sm font-medium">{exp.company}</p></div><Badge variant="outline" className={`text-xs ${exp.type === 'current' ? 'border-emerald-400/30 text-emerald-400 bg-emerald-400/10' : 'border-slate-500/30 text-slate-400 bg-slate-500/5'}`}>{exp.type === 'current' ? 'Current' : exp.type === 'contract' ? 'Contract' : 'Full-time'}</Badge></div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-4"><Clock className="w-3.5 h-3.5" /><span>{exp.period}</span><span className="mx-1">•</span><MapPin className="w-3.5 h-3.5" /><span>{exp.location}</span></div>
                    <ul className="space-y-2">{exp.highlights.map((h, j) => <li key={j} className="flex items-start gap-2 text-sm text-slate-300"><CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" /><span>{h}</span></li>)}</ul>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills" className="relative py-24">
        <div className="max-w-6xl mx-auto px-4">
          <SectionHeading label="Skills" title="Core Expertise" subtitle="A comprehensive toolkit spanning CRM, automation, AI, analytics, and growth marketing." />
          <Tabs defaultValue="CRM & Automation" className="w-full">
            <TabsList className="flex flex-wrap justify-center gap-2 bg-transparent h-auto mb-10 p-0">
              {SKILL_CATEGORIES.map(cat => <TabsTrigger key={cat.name} value={cat.name} className="data-[state=active]:bg-emerald-500/15 data-[state=active]:text-emerald-400 data-[state=active]:border-emerald-500/30 border border-transparent text-slate-400 px-4 py-2 rounded-lg transition-all"><cat.icon className="w-4 h-4 mr-2" />{cat.name}</TabsTrigger>)}
            </TabsList>
            {SKILL_CATEGORIES.map(cat => (
              <TabsContent key={cat.name} value={cat.name}>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {cat.skills.map((skill, i) => <motion.div key={skill.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.08 }} className="glass-card p-5 hover-lift"><div className="flex items-center justify-between mb-3"><span className="text-sm font-medium text-white">{skill.name}</span><span className="text-xs text-emerald-400 font-mono">{skill.level}%</span></div><Progress value={skill.level} className="h-2 bg-navy-700 [&>div]:bg-gradient-to-r [&>div]:from-emerald-500 [&>div]:to-teal-400" /></motion.div>)}
                </motion.div>
              </TabsContent>
            ))}
          </Tabs>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="mt-16">
            <h3 className="text-xl font-bold text-white text-center mb-8"><Star className="w-5 h-5 text-emerald-400 inline mr-2" />Certifications & Credentials</h3>
            <div className="flex flex-wrap justify-center gap-3">{CERTIFICATIONS.map(cert => <Badge key={cert} variant="outline" className="px-4 py-2 border-emerald-500/15 text-slate-300 bg-emerald-500/5 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all cursor-default">{cert}</Badge>)}</div>
          </motion.div>
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="relative py-24">
        <div className="max-w-6xl mx-auto px-4">
          <SectionHeading label="Projects" title="Key Projects" subtitle="Featured work showcasing automation, AI integration, and data analytics expertise." />
          <div className="grid md:grid-cols-3 gap-6">
            {PROJECTS.map((project, i) => (
              <motion.div key={project.title} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.5, delay: i * 0.15 }}>
                <Card className="glass-card hover-lift h-full group">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-4"><div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center group-hover:glow-emerald-sm transition-all"><project.icon className="w-6 h-6 text-emerald-400" /></div><span className="text-xs text-slate-500 font-mono">{project.year}</span></div>
                    <h3 className="text-lg font-bold text-white mb-2">{project.title}</h3>
                    <div className="flex flex-wrap gap-1.5 mb-3">{project.tags.map(tag => <Badge key={tag} variant="outline" className="text-xs border-teal-500/20 text-teal-400 bg-teal-500/5">{tag}</Badge>)}</div>
                    <p className="text-sm text-slate-400 mb-4 flex-1">{project.description}</p>
                    <div className="space-y-2 border-t border-emerald-500/10 pt-4">{project.results.map((result, j) => <div key={j} className="flex items-center gap-2 text-sm"><TrendingUp className="w-4 h-4 text-emerald-400 flex-shrink-0" /><span className="text-slate-300">{result}</span></div>)}</div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="relative py-24">
        <div className="max-w-6xl mx-auto px-4">
          <SectionHeading label="Testimonials" title="What People Say" subtitle="Feedback from colleagues and clients who've experienced the impact firsthand." />
          <div className="grid md:grid-cols-2 gap-6">
            {TESTIMONIALS.map((testimonial, i) => (
              <motion.div key={testimonial.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.5, delay: i * 0.1 }}>
                <Card className="glass-card hover-lift h-full">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="flex items-center gap-1 mb-4">
                      {Array.from({ length: 5 }).map((_, j) => <Star key={j} className="w-4 h-4 text-amber-400 fill-amber-400" />)}
                    </div>
                    <p className="text-slate-300 leading-relaxed mb-6 flex-1 italic">"{testimonial.text}"</p>
                    <div className="flex items-center gap-3 pt-4 border-t border-emerald-500/10">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center"><span className="text-emerald-400 font-bold text-sm">{testimonial.avatar}</span></div>
                      <div><div className="text-sm font-semibold text-white">{testimonial.name}</div><div className="text-xs text-slate-400">{testimonial.role}</div></div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TOOLS & TECH STACK */}
      <section className="relative py-24">
        <div className="max-w-6xl mx-auto px-4">
          <SectionHeading label="Tech Stack" title="Tools I Master" subtitle="A comprehensive toolkit of industry-leading platforms and technologies for driving growth." />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TOOL_CATEGORIES.map((cat, i) => (
              <motion.div key={cat.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.5, delay: i * 0.1 }}>
                <Card className="glass-card hover-lift h-full">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400" />{cat.name}</h3>
                    <div className="flex flex-wrap gap-2">
                      {cat.tools.map(tool => <Badge key={tool} variant="outline" className="border-emerald-500/20 text-slate-300 bg-emerald-500/5 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all cursor-default text-xs">{tool}</Badge>)}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* DAILY TASKS */}
      <section id="daily-tasks" className="relative py-24">
        <div className="max-w-6xl mx-auto px-4">
          <SectionHeading label="AI-Powered" title="Daily Tasks for Success" subtitle="Personalized AI-generated daily tasks to accelerate your career growth." />
          {tasksLoading ? (
            <div className="grid md:grid-cols-3 gap-6">{['Morning', 'Midday', 'Evening'].map(slot => <Card key={slot} className="glass-card"><CardContent className="p-6"><div className="animate-shimmer h-6 w-32 bg-emerald-500/10 rounded mb-4" />{Array.from({ length: 3 }).map((_, i) => <div key={i} className="mb-4"><div className="animate-shimmer h-4 w-3/4 bg-emerald-500/10 rounded mb-2" /><div className="animate-shimmer h-3 w-full bg-slate-700/50 rounded" /></div>)}</CardContent></Card>)}</div>
          ) : dailyTasks.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[{ label: 'Morning', sub: 'Deep focus & strategy', icon: Sunrise, color: 'amber', tasks: morningTasks }, { label: 'Midday', sub: 'Execution & networking', icon: Sun, color: 'emerald', tasks: middayTasks }, { label: 'Evening', sub: 'Review & recharge', icon: Moon, color: 'indigo', tasks: eveningTasks }].map((slot, si) => (
                <motion.div key={slot.label} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: si * 0.1 }}>
                  <Card className="glass-card overflow-hidden h-full">
                    <div className={`bg-gradient-to-r ${slot.color === 'amber' ? 'from-amber-500/20 to-orange-500/10' : slot.color === 'emerald' ? 'from-emerald-500/20 to-teal-500/10' : 'from-indigo-500/20 to-purple-500/10'} p-4 border-b border-emerald-500/10`}>
                      <div className="flex items-center gap-3"><div className={`w-10 h-10 rounded-xl ${slot.color === 'amber' ? 'bg-amber-500/20 border-amber-500/30' : slot.color === 'emerald' ? 'bg-emerald-500/20 border-emerald-500/30' : 'bg-indigo-500/20 border-indigo-500/30'} border flex items-center justify-center`}><slot.icon className={`w-5 h-5 ${slot.color === 'amber' ? 'text-amber-400' : slot.color === 'emerald' ? 'text-emerald-400' : 'text-indigo-400'}`} /></div><div><h3 className="font-bold text-white">{slot.label}</h3><p className="text-xs text-slate-400">{slot.sub}</p></div></div>
                    </div>
                    <CardContent className="p-4 space-y-3 max-h-96 overflow-y-auto">
                      {slot.tasks.map((task, i) => { const Icon = getCategoryIcon(task.category); return (
                        <motion.div key={task.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="p-3 rounded-lg bg-navy-800/50 border border-emerald-500/5 hover:border-emerald-500/20 transition-all">
                          <div className="flex items-start gap-2"><Icon className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" /><div className="flex-1 min-w-0"><div className="text-sm font-medium text-white truncate">{task.title}</div><p className="text-xs text-slate-400 line-clamp-2 mb-1">{task.description}</p><div className="flex items-center gap-2"><Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getPriorityColor(task.priority)}`}>{task.priority}</Badge><span className="text-[10px] text-slate-500 flex items-center gap-1"><Clock className="w-3 h-3" />{task.duration}min</span></div></div></div>
                        </motion.div>
                      ); })}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : <div className="text-center py-12"><p className="text-slate-400 mb-4">Unable to load AI-generated tasks.</p><Button onClick={fetchDailyTasks} variant="outline" className="border-emerald-500/30 text-emerald-400"><Flame className="w-4 h-4 mr-2" />Retry</Button></div>}
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="mt-12">
            <Card className="glass-card overflow-hidden">
              <div className="bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-emerald-500/15 p-6">
                <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center"><Flame className="w-5 h-5 text-emerald-400" /></div><div><h3 className="font-bold text-white text-lg">Career Acceleration Framework</h3><p className="text-sm text-slate-400">Daily habits that compound into extraordinary results</p></div></div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[{ icon: Brain, title: 'Learn Daily', desc: 'Dedicate 30 min to mastering new AI tools' }, { icon: Workflow, title: 'Automate First', desc: 'Identify one repetitive task daily and automate' }, { icon: BarChart3, title: 'Measure Everything', desc: 'Track KPIs — what gets measured gets improved' }, { icon: Users, title: 'Network Intentionally', desc: 'Connect with 2 industry peers daily' }].map(tip => (
                    <div key={tip.title} className="p-4 rounded-lg bg-navy-800/50 border border-emerald-500/10"><tip.icon className="w-5 h-5 text-emerald-400 mb-2" /><h4 className="text-sm font-semibold text-white mb-1">{tip.title}</h4><p className="text-xs text-slate-400">{tip.desc}</p></div>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="relative py-24">
        <div className="max-w-4xl mx-auto px-4">
          <SectionHeading label="Get in Touch" title="Let's Build Something Amazing" subtitle="Ready to scale your growth? Let's connect and explore how we can drive results together." />
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <Card className="glass-card overflow-hidden">
              <div className="grid md:grid-cols-2 gap-0">
                <div className="p-8 bg-gradient-to-br from-emerald-500/10 to-teal-500/5">
                  <h3 className="text-2xl font-bold text-white mb-2">Topon Mohonto</h3>
                  <p className="text-emerald-400 font-medium mb-6">Growth Strategist & CRM Architect</p>
                  <div className="space-y-4">
                    <a href="mailto:toponmohonto32@gmail.com" className="flex items-center gap-3 text-slate-300 hover:text-emerald-400 transition-colors group"><div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center group-hover:glow-emerald-sm transition-all"><Mail className="w-5 h-5 text-emerald-400" /></div><span className="text-sm">toponmohonto32@gmail.com</span></a>
                    <a href="tel:+8801705937212" className="flex items-center gap-3 text-slate-300 hover:text-emerald-400 transition-colors group"><div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center group-hover:glow-emerald-sm transition-all"><Phone className="w-5 h-5 text-emerald-400" /></div><span className="text-sm">+880 1705 937212</span></a>
                    <div className="flex items-center gap-3 text-slate-300"><div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center"><MapPin className="w-5 h-5 text-emerald-400" /></div><span className="text-sm">Dhaka, Bangladesh</span></div>
                    <a href="https://linkedin.com/in/topon-mohonto" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-slate-300 hover:text-emerald-400 transition-colors group"><div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center group-hover:glow-emerald-sm transition-all"><Linkedin className="w-5 h-5 text-emerald-400" /></div><span className="text-sm">linkedin.com/in/topon-mohonto</span><ExternalLink className="w-3 h-3 text-slate-500" /></a>
                  </div>
                </div>
                <div className="p-8 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-4 glow-emerald-sm"><Rocket className="w-8 h-8 text-emerald-400" /></div>
                  <h4 className="text-xl font-bold text-white mb-2">Ready to Scale?</h4>
                  <p className="text-sm text-slate-400 mb-6 max-w-xs">Whether you need CRM architecture, growth strategy, or marketing automation — let's talk.</p>
                  <Button size="lg" className="bg-emerald-500 hover:bg-emerald-600 text-white glow-emerald hover:glow-emerald-lg transition-all w-full" onClick={() => window.open('mailto:toponmohonto32@gmail.com')}><Mail className="w-5 h-5 mr-2" />Send Email</Button>
                  <Button size="lg" variant="outline" className="mt-3 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 w-full" onClick={() => window.open('https://linkedin.com/in/topon-mohonto', '_blank')}><Linkedin className="w-5 h-5 mr-2" />Connect on LinkedIn</Button>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-emerald-500/10 py-8 mt-auto">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2"><div className="w-6 h-6 rounded bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center"><span className="text-emerald-400 font-bold text-xs">TM</span></div><span className="text-sm text-slate-400">&copy; {new Date().getFullYear()} Topon Mohonto. All rights reserved.</span></div>
            <div className="flex items-center gap-6">
              <a href="https://linkedin.com/in/topon-mohonto" target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-emerald-400 transition-colors"><Linkedin className="w-5 h-5" /></a>
              <a href="mailto:toponmohonto32@gmail.com" className="text-slate-500 hover:text-emerald-400 transition-colors"><Mail className="w-5 h-5" /></a>
              <a href="tel:+8801705937212" className="text-slate-500 hover:text-emerald-400 transition-colors"><Phone className="w-5 h-5" /></a>
            </div>
          </div>
          <div className="text-center mt-4"><p className="text-xs text-slate-600">Built with Next.js, Tailwind CSS & AI-powered automation</p></div>
        </div>
      </footer>

      {/* Scroll to Top */}
      <AnimatePresence>
        {typeof window !== 'undefined' && window.scrollY > 500 && (
          <motion.button initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg glow-emerald-sm transition-all flex items-center justify-center"><ChevronLeft className="w-5 h-5 rotate-90" /></motion.button>
        )}
      </AnimatePresence>

      {/* Login Dialog */}
      <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
    </div>
  );
}

/* ══════════════════════════════════════════════
   DASHBOARD COMPONENT
   ══════════════════════════════════════════════ */

type DashboardSection = 'dashboard' | 'tasks' | 'accounts' | 'reports' | 'settings';

function Dashboard() {
  const { data: session } = useSession();
  const [activeSection, setActiveSection] = useState<DashboardSection>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [accounts, setAccounts] = useState<AccountItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  // Task filters
  const [taskView, setTaskView] = useState<'kanban' | 'list'>('kanban');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [createTaskOpen, setCreateTaskOpen] = useState(false);

  // Settings state
  const [settingsTab, setSettingsTab] = useState('general');
  const [emailNotif, setEmailNotif] = useState(true);
  const [pushNotif, setPushNotif] = useState(false);
  const [taskAssigned, setTaskAssigned] = useState(true);
  const [taskDueSoon, setTaskDueSoon] = useState(true);
  const [taskOverdue, setTaskOverdue] = useState(true);
  const [keywordRules, setKeywordRules] = useState(['urgent', 'ASAP', 'deadline', 'critical', 'important']);

  // New task form
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium', dueDate: '', assigneeId: '' });

  const navItems: Array<{ id: DashboardSection; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Tasks', icon: ListTodo },
    { id: 'accounts', label: 'Email Accounts', icon: Mailbox },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [statsRes, tasksRes, accountsRes] = await Promise.all([
          fetch('/api/stats'), fetch('/api/tasks?limit=100'), fetch('/api/accounts'),
        ]);
        if (statsRes.ok) setStats(await statsRes.json());
        if (tasksRes.ok) { const td = await tasksRes.json(); setTasks(td.tasks || []); }
        if (accountsRes.ok) setAccounts(await accountsRes.json());
      } catch (err) { console.error('Failed to fetch dashboard data:', err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (session?.user) {
      const userId = (session.user as { id?: string }).id;
      if (userId) {
        fetch(`/api/notifications?userId=${userId}`).then(r => r.ok ? r.json() : null).then(d => {
          if (d) { setNotifications(d.notifications || []); setUnreadCount(d.unreadCount || 0); }
        }).catch(() => {});
      }
    }
  }, [session]);

  // Filter tasks
  const filteredTasks = tasks.filter(t => {
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
    if (searchQuery && !t.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const kanbanColumns = [
    { id: 'pending', label: 'Pending', color: 'border-amber-500/30' },
    { id: 'in_progress', label: 'In Progress', color: 'border-emerald-500/30' },
    { id: 'review', label: 'Review', color: 'border-indigo-500/30' },
    { id: 'completed', label: 'Completed', color: 'border-teal-500/30' },
    { id: 'archived', label: 'Archived', color: 'border-slate-500/30' },
  ];

  const handleCreateTask = async () => {
    try {
      const userId = (session?.user as { id?: string })?.id;
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newTask, createdById: userId }),
      });
      if (res.ok) {
        const task = await res.json();
        setTasks(prev => [task, ...prev]);
        setCreateTaskOpen(false);
        setNewTask({ title: '', description: '', priority: 'medium', dueDate: '', assigneeId: '' });
      }
    } catch (err) { console.error('Failed to create task:', err); }
  };

  const renderStatCard = (title: string, value: number | string, icon: typeof ListTodo, trend?: string, trendUp?: boolean, suffix = '') => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <Card className="glass-card hover-lift">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center"><icon className="w-5 h-5 text-emerald-400" /></div>
            {trend && <div className={`flex items-center gap-1 text-xs font-medium ${trendUp ? 'text-emerald-400' : 'text-red-400'}`}>{trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}{trend}</div>}
          </div>
          <div className="text-3xl font-bold text-white mb-1">{typeof value === 'number' ? <AnimatedCounter value={value} suffix={suffix} /> : value}</div>
          <div className="text-sm text-slate-400">{title}</div>
        </CardContent>
      </Card>
    </motion.div>
  );

  /* ─── SIDEBAR ─── */
  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-emerald-500/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center glow-emerald-sm"><Mailbox className="w-5 h-5 text-emerald-400" /></div>
          {sidebarOpen && <div><h2 className="font-bold text-white text-sm">EmailTask</h2><p className="text-[10px] text-emerald-400 font-medium">Monitor</p></div>}
        </div>
        {sidebarOpen && (
          <button onClick={() => signOut()} className="mt-3 w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 transition-all">
            <ArrowRight className="w-3.5 h-3.5 rotate-180" />Back to Portfolio
          </button>
        )}
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(item => (
          <button key={item.id} onClick={() => { setActiveSection(item.id); setMobileSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${activeSection === item.id ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 glow-emerald-sm' : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'}`}>
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span>{item.label}</span>}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-emerald-500/10">
        <div className="flex items-center gap-3">
          <Avatar className="w-8 h-8 border border-emerald-500/20"><AvatarFallback className="bg-emerald-500/20 text-emerald-400 text-xs">{session?.user?.name?.split(' ').map(n => n[0]).join('') || 'U'}</AvatarFallback></Avatar>
          {sidebarOpen && <div className="flex-1 min-w-0"><div className="flex items-center gap-2"><p className="text-sm font-medium text-white truncate">{session?.user?.name || 'User'}</p><Badge variant="outline" className="text-[8px] px-1 py-0 border-emerald-400/20 text-emerald-400">{(session?.user as Record<string, unknown>)?.role || 'user'}</Badge></div><p className="text-[10px] text-slate-400 truncate">{session?.user?.email || ''}</p></div>}
          {sidebarOpen && <TooltipProvider><Tooltip><TooltipTrigger asChild><button onClick={() => signOut()} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"><LogOut className="w-4 h-4" /></button></TooltipTrigger><TooltipContent>Logout</TooltipContent></Tooltip></TooltipProvider>}
        </div>
      </div>
    </div>
  );

  /* ─── DASHBOARD SECTION ─── */
  const DashboardSection = () => {
    if (loading || !stats) return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 bg-navy-800/50 rounded-xl" />)}</div>
        <div className="grid lg:grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-80 bg-navy-800/50 rounded-xl" />)}</div>
      </div>
    );

    const recentActivity = tasks.slice(0, 10).map(t => ({
      id: t.id, title: t.title, status: t.status, priority: t.priority, time: timeAgo(t.createdAt), assignee: t.assignee?.name || 'Unassigned',
    }));

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {renderStatCard('Total Open Tasks', stats.totalOpen, ListTodo, '12%', true)}
          {renderStatCard('Due Today', stats.dueToday, Calendar, '5%', false)}
          {renderStatCard('Overdue Tasks', stats.overdue, AlertTriangle, '3%', false)}
          {renderStatCard('Avg Resolution', stats.avgResolutionDays, Timer, '8%', true, 'd')}
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          {/* Tasks Over Time */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }} className="lg:col-span-2">
            <Card className="glass-card h-full">
              <CardHeader className="pb-2"><CardTitle className="text-base font-semibold text-white flex items-center gap-2"><Activity className="w-4 h-4 text-emerald-400" />Tasks Over Time (30 days)</CardTitle></CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={stats.tasksOverTime}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,185,129,0.08)" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(v: string) => v.slice(5)} />
                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <RTooltip contentStyle={{ backgroundColor: '#0d1321', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '8px', color: '#e2e8f0' }} />
                    <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
                    <Line type="monotone" dataKey="created" stroke="#10b981" strokeWidth={2} dot={false} name="Created" />
                    <Line type="monotone" dataKey="completed" stroke="#14b8a6" strokeWidth={2} dot={false} name="Completed" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Tasks by Status Donut */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }}>
            <Card className="glass-card h-full">
              <CardHeader className="pb-2"><CardTitle className="text-base font-semibold text-white flex items-center gap-2"><CircleDot className="w-4 h-4 text-emerald-400" />Tasks by Status</CardTitle></CardHeader>
              <CardContent className="pt-0 flex items-center justify-center">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={stats.tasksByStatus.map(s => ({ name: formatStatus(s.status), value: s.count }))} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
                      {stats.tasksByStatus.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                    </Pie>
                    <RTooltip contentStyle={{ backgroundColor: '#0d1321', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '8px', color: '#e2e8f0' }} />
                    <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          {/* Tasks by Priority */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.4 }}>
            <Card className="glass-card h-full">
              <CardHeader className="pb-2"><CardTitle className="text-base font-semibold text-white flex items-center gap-2"><BarChart3 className="w-4 h-4 text-emerald-400" />Tasks by Priority</CardTitle></CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={['urgent', 'high', 'medium', 'low'].map(p => ({ name: p.charAt(0).toUpperCase() + p.slice(1), count: tasks.filter(t => t.priority === p).length, fill: PRIORITY_COLORS[p] }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,185,129,0.08)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <RTooltip contentStyle={{ backgroundColor: '#0d1321', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '8px', color: '#e2e8f0' }} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Activity */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.5 }} className="lg:col-span-2">
            <Card className="glass-card h-full">
              <CardHeader className="pb-2"><CardTitle className="text-base font-semibold text-white flex items-center gap-2"><Activity className="w-4 h-4 text-emerald-400" />Recent Activity</CardTitle></CardHeader>
              <CardContent className="pt-0">
                <ScrollArea className="h-[240px]">
                  <div className="space-y-3">
                    {recentActivity.map((item, i) => (
                      <motion.div key={item.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: STATUS_COLORS[item.status] || '#64748b' }} />
                        <div className="flex-1 min-w-0"><p className="text-sm text-white truncate">{item.title}</p><p className="text-xs text-slate-400">{item.assignee} &bull; {item.time}</p></div>
                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getStatusBadge(item.status)}`}>{formatStatus(item.status)}</Badge>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  };

  /* ─── TASKS SECTION ─── */
  const TasksSection = () => (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="flex items-center gap-2 flex-1 w-full sm:w-auto">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="Search tasks..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9 bg-navy-800/50 border-emerald-500/15 text-white placeholder:text-slate-500 h-9" />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}><SelectTrigger className="w-32 bg-navy-800/50 border-emerald-500/15 text-white h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent className="bg-navy-800 border-emerald-500/15"><SelectItem value="all">All Status</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="in_progress">In Progress</SelectItem><SelectItem value="review">Review</SelectItem><SelectItem value="completed">Completed</SelectItem><SelectItem value="archived">Archived</SelectItem></SelectContent></Select>
          <Select value={filterPriority} onValueChange={setFilterPriority}><SelectTrigger className="w-32 bg-navy-800/50 border-emerald-500/15 text-white h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent className="bg-navy-800 border-emerald-500/15"><SelectItem value="all">All Priority</SelectItem><SelectItem value="urgent">Urgent</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="low">Low</SelectItem></SelectContent></Select>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center glass rounded-lg p-0.5">
            <button onClick={() => setTaskView('kanban')} className={`p-1.5 rounded-md transition-all ${taskView === 'kanban' ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400 hover:text-white'}`}><Columns3 className="w-4 h-4" /></button>
            <button onClick={() => setTaskView('list')} className={`p-1.5 rounded-md transition-all ${taskView === 'list' ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400 hover:text-white'}`}><List className="w-4 h-4" /></button>
          </div>
          <Dialog open={createTaskOpen} onOpenChange={setCreateTaskOpen}>
            <DialogTrigger asChild><Button size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white glow-emerald-sm"><Plus className="w-4 h-4 mr-1" />Create Task</Button></DialogTrigger>
            <DialogContent className="glass-card border-emerald-500/20 bg-navy-900 sm:max-w-md">
              <DialogHeader><DialogTitle className="text-white">Create New Task</DialogTitle></DialogHeader>
              <div className="space-y-3 py-2">
                <Input placeholder="Task title" value={newTask.title} onChange={e => setNewTask(p => ({ ...p, title: e.target.value }))} className="bg-navy-800/50 border-emerald-500/15 text-white" />
                <Input placeholder="Description (optional)" value={newTask.description} onChange={e => setNewTask(p => ({ ...p, description: e.target.value }))} className="bg-navy-800/50 border-emerald-500/15 text-white" />
                <div className="grid grid-cols-2 gap-3">
                  <Select value={newTask.priority} onValueChange={v => setNewTask(p => ({ ...p, priority: v }))}><SelectTrigger className="bg-navy-800/50 border-emerald-500/15 text-white"><SelectValue /></SelectTrigger><SelectContent className="bg-navy-800 border-emerald-500/15"><SelectItem value="urgent">Urgent</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="low">Low</SelectItem></SelectContent></Select>
                  <Input type="date" value={newTask.dueDate} onChange={e => setNewTask(p => ({ ...p, dueDate: e.target.value }))} className="bg-navy-800/50 border-emerald-500/15 text-white" />
                </div>
              </div>
              <DialogFooter><DialogClose asChild><Button variant="outline" className="border-emerald-500/20 text-slate-400">Cancel</Button></DialogClose><Button onClick={handleCreateTask} disabled={!newTask.title.trim()} className="bg-emerald-500 hover:bg-emerald-600 text-white">Create</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Kanban View */}
      {taskView === 'kanban' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 overflow-x-auto">
          {kanbanColumns.map(col => {
            const colTasks = filteredTasks.filter(t => t.status === col.id);
            return (
              <div key={col.id} className={`glass-card p-3 border-t-2 ${col.color} min-h-[300px]`}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-white">{col.label}</h3>
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-emerald-500/20 text-slate-400">{colTasks.length}</Badge>
                </div>
                <ScrollArea className="h-[calc(100vh-320px)] max-h-[500px]">
                  <div className="space-y-2">
                    {colTasks.map(task => (
                      <motion.div key={task.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 rounded-lg bg-navy-800/50 border border-emerald-500/5 hover:border-emerald-500/20 transition-all cursor-pointer group">
                        <p className="text-sm font-medium text-white mb-2 group-hover:text-emerald-400 transition-colors">{task.title}</p>
                        {task.description && <p className="text-xs text-slate-400 line-clamp-2 mb-2">{task.description}</p>}
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getPriorityBadge(task.priority)}`}>{task.priority}</Badge>
                          {task.dueDate && <span className="text-[10px] text-slate-500 flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(task.dueDate).toLocaleDateString()}</span>}
                        </div>
                        {task.assignee && <div className="flex items-center gap-1.5 mt-2"><Avatar className="w-5 h-5 border border-emerald-500/20"><AvatarFallback className="bg-emerald-500/20 text-emerald-400 text-[8px]">{task.assignee.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar><span className="text-[10px] text-slate-400">{task.assignee.name}</span></div>}
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {taskView === 'list' && (
        <Card className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-emerald-500/10">
                <th className="text-left p-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Task</th>
                <th className="text-left p-3 text-xs font-medium text-slate-400 uppercase tracking-wider hidden md:table-cell">Priority</th>
                <th className="text-left p-3 text-xs font-medium text-slate-400 uppercase tracking-wider hidden md:table-cell">Status</th>
                <th className="text-left p-3 text-xs font-medium text-slate-400 uppercase tracking-wider hidden lg:table-cell">Assignee</th>
                <th className="text-left p-3 text-xs font-medium text-slate-400 uppercase tracking-wider hidden lg:table-cell">Due Date</th>
              </tr></thead>
              <tbody>
                {filteredTasks.map(task => (
                  <tr key={task.id} className="border-b border-emerald-500/5 hover:bg-white/5 transition-colors">
                    <td className="p-3"><p className="text-sm font-medium text-white">{task.title}</p>{task.description && <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{task.description}</p>}</td>
                    <td className="p-3 hidden md:table-cell"><Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getPriorityBadge(task.priority)}`}>{task.priority}</Badge></td>
                    <td className="p-3 hidden md:table-cell"><Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getStatusBadge(task.status)}`}>{formatStatus(task.status)}</Badge></td>
                    <td className="p-3 hidden lg:table-cell"><span className="text-xs text-slate-300">{task.assignee?.name || '—'}</span></td>
                    <td className="p-3 hidden lg:table-cell"><span className="text-xs text-slate-400">{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );

  /* ─── ACCOUNTS SECTION ─── */
  const AccountsSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Email Accounts</h2>
        <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white glow-emerald-sm"><Plus className="w-4 h-4 mr-1" />Add Account</Button>
      </div>
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48 bg-navy-800/50 rounded-xl" />)}</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((account, i) => (
            <motion.div key={account.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="glass-card hover-lift">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${account.provider === 'gmail' ? 'bg-red-500/15 border-red-500/20' : account.provider === 'outlook' ? 'bg-blue-500/15 border-blue-500/20' : 'bg-emerald-500/15 border-emerald-500/20'} border`}>
                        <Mail className={`w-5 h-5 ${account.provider === 'gmail' ? 'text-red-400' : account.provider === 'outlook' ? 'text-blue-400' : 'text-emerald-400'}`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{account.emailAddress}</p>
                        <p className="text-xs text-slate-400 capitalize">{account.provider}</p>
                      </div>
                    </div>
                    <button className="p-1 text-slate-400 hover:text-white transition-colors"><Settings className="w-4 h-4" /></button>
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="outline" className={`text-xs ${account.status === 'active' || account.status === 'syncing' ? 'border-emerald-400/30 text-emerald-400 bg-emerald-400/10' : account.status === 'disconnected' ? 'border-red-400/30 text-red-400 bg-red-400/10' : 'border-amber-400/30 text-amber-400 bg-amber-400/10'}`}>
                      {account.status === 'active' || account.status === 'syncing' ? <Wifi className="w-3 h-3 mr-1" /> : account.status === 'disconnected' ? <WifiOff className="w-3 h-3 mr-1" /> : <AlertCircle className="w-3 h-3 mr-1" />}
                      {formatStatus(account.status)}
                    </Badge>
                    <span className="text-[10px] text-slate-500">{account.taskCount} tasks</span>
                  </div>
                  {account.errorMessage && <p className="text-[10px] text-red-400 mb-2 line-clamp-1">{account.errorMessage}</p>}
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span className="flex items-center gap-1"><RefreshCw className="w-3 h-3" />Every {account.pollingInterval}m</span>
                    <span>{account.lastSyncAt ? timeAgo(account.lastSyncAt) : 'Never synced'}</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  /* ─── REPORTS SECTION ─── */
  const ReportsSection = () => {
    if (loading || !stats) return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64 bg-navy-800/50 rounded-xl" />)}</div>;

    const extractionAccuracy = 91;
    const accCircumference = 2 * Math.PI * 45;
    const accOffset = accCircumference - (extractionAccuracy / 100) * accCircumference;

    return (
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: 'Extraction Accuracy', value: `${extractionAccuracy}%`, icon: Target, color: 'emerald' },
            { title: 'AI Extracted', value: tasks.filter(t => t.extractionMethod === 'ai').length, icon: Brain, color: 'teal' },
            { title: 'Rule Based', value: tasks.filter(t => t.extractionMethod === 'rule').length, icon: Workflow, color: 'emerald' },
            { title: 'Manual', value: tasks.filter(t => t.extractionMethod === 'manual').length, icon: Pencil, color: 'teal' },
          ].map((m, i) => (
            <motion.div key={m.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="glass-card hover-lift"><CardContent className="p-5"><div className="flex items-center gap-3"><div className={`w-10 h-10 rounded-lg ${m.color === 'emerald' ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-teal-500/10 border-teal-500/20'} border flex items-center justify-center`}><m.icon className={`w-5 h-5 ${m.color === 'emerald' ? 'text-emerald-400' : 'text-teal-400'}`} /></div><div><p className="text-2xl font-bold text-white">{m.value}</p><p className="text-xs text-slate-400">{m.title}</p></div></div></CardContent></Card>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          {/* Accuracy Gauge */}
          <Card className="glass-card">
            <CardHeader className="pb-2"><CardTitle className="text-base font-semibold text-white">Extraction Accuracy</CardTitle></CardHeader>
            <CardContent className="pt-0 flex items-center justify-center py-8">
              <div className="relative w-48 h-48">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(16,185,129,0.1)" strokeWidth="8" />
                  <motion.circle cx="50" cy="50" r="45" fill="none" stroke="#10b981" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={accCircumference} initial={{ strokeDashoffset: accCircumference }} animate={{ strokeDashoffset: accOffset }} transition={{ duration: 1.5, ease: 'easeOut' }} />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center"><span className="text-3xl font-bold text-white">{extractionAccuracy}%</span></div>
              </div>
            </CardContent>
          </Card>

          {/* Tasks by Source */}
          <Card className="glass-card">
            <CardHeader className="pb-2"><CardTitle className="text-base font-semibold text-white">Tasks by Source Account</CardTitle></CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={stats.tasksByAssignee.slice(0, 6)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,185,129,0.08)" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: '#94a3b8' }} width={80} />
                  <RTooltip contentStyle={{ backgroundColor: '#0d1321', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '8px', color: '#e2e8f0' }} />
                  <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  /* ─── SETTINGS SECTION ─── */
  const SettingsSection = () => {
    const tabs = [
      { id: 'general', label: 'General', icon: Settings },
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'rules', label: 'Task Rules', icon: Workflow },
      { id: 'integrations', label: 'Integrations', icon: Globe },
      { id: 'team', label: 'Team', icon: UsersRound },
    ];

    const teamMembers = [
      { name: 'Sarah Chen', role: 'admin', email: 'sarah@company.com' },
      { name: 'Marcus Johnson', role: 'manager', email: 'marcus@company.com' },
      { name: 'Emily Rodriguez', role: 'member', email: 'emily@company.com' },
      { name: 'David Kim', role: 'member', email: 'david@company.com' },
      { name: 'Lisa Wang', role: 'manager', email: 'lisa@company.com' },
    ];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setSettingsTab(tab.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${settingsTab === tab.id ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'}`}>
              <tab.icon className="w-4 h-4" />{tab.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={settingsTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
            {settingsTab === 'general' && (
              <Card className="glass-card"><CardContent className="p-6 space-y-6">
                <div><h3 className="text-base font-semibold text-white mb-4">General Settings</h3></div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between"><div><p className="text-sm text-white">Dark Mode</p><p className="text-xs text-slate-400">Use dark theme for the interface</p></div><Switch checked={true} disabled /></div>
                  <Separator className="bg-emerald-500/10" />
                  <div className="flex items-center justify-between"><div><p className="text-sm text-white">Email Polling Interval</p><p className="text-xs text-slate-400">How often to check for new emails</p></div><Select defaultValue="15"><SelectTrigger className="w-24 bg-navy-800/50 border-emerald-500/15 text-white h-8 text-xs"><SelectValue /></SelectTrigger><SelectContent className="bg-navy-800 border-emerald-500/15"><SelectItem value="5">5 min</SelectItem><SelectItem value="10">10 min</SelectItem><SelectItem value="15">15 min</SelectItem><SelectItem value="30">30 min</SelectItem></SelectContent></Select></div>
                  <Separator className="bg-emerald-500/10" />
                  <div className="flex items-center justify-between"><div><p className="text-sm text-white">Auto-extract Tasks</p><p className="text-xs text-slate-400">Automatically create tasks from emails</p></div><Switch checked={true} /></div>
                </div>
              </CardContent></Card>
            )}

            {settingsTab === 'notifications' && (
              <Card className="glass-card"><CardContent className="p-6 space-y-6">
                <div><h3 className="text-base font-semibold text-white mb-4">Notification Preferences</h3></div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between"><div><p className="text-sm text-white">Email Notifications</p><p className="text-xs text-slate-400">Receive email for important updates</p></div><Switch checked={emailNotif} onCheckedChange={setEmailNotif} /></div>
                  <Separator className="bg-emerald-500/10" />
                  <div className="flex items-center justify-between"><div><p className="text-sm text-white">Push Notifications</p><p className="text-xs text-slate-400">Browser push notifications</p></div><Switch checked={pushNotif} onCheckedChange={setPushNotif} /></div>
                  <Separator className="bg-emerald-500/10" />
                  <div><p className="text-sm text-white mb-3">Notify me when:</p></div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between"><p className="text-sm text-slate-300">Task is assigned to me</p><Switch checked={taskAssigned} onCheckedChange={setTaskAssigned} /></div>
                    <div className="flex items-center justify-between"><p className="text-sm text-slate-300">Task is due soon</p><Switch checked={taskDueSoon} onCheckedChange={setTaskDueSoon} /></div>
                    <div className="flex items-center justify-between"><p className="text-sm text-slate-300">Task becomes overdue</p><Switch checked={taskOverdue} onCheckedChange={setTaskOverdue} /></div>
                  </div>
                </div>
              </CardContent></Card>
            )}

            {settingsTab === 'rules' && (
              <Card className="glass-card"><CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between"><h3 className="text-base font-semibold text-white">Keyword Rules</h3><p className="text-xs text-slate-400">Emails with these keywords auto-create tasks</p></div>
                <div className="flex flex-wrap gap-2">
                  {keywordRules.map((rule, i) => (
                    <Badge key={i} variant="outline" className="px-3 py-1.5 border-emerald-500/20 text-emerald-400 bg-emerald-500/5 hover:bg-emerald-500/10 transition-all flex items-center gap-1.5">
                      {rule}<button onClick={() => setKeywordRules(prev => prev.filter((_, j) => j !== i))} className="text-slate-400 hover:text-red-400 transition-colors"><X className="w-3 h-3" /></button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input placeholder="Add keyword..." className="bg-navy-800/50 border-emerald-500/15 text-white h-9" onKeyDown={e => { if (e.key === 'Enter') { const v = (e.target as HTMLInputElement).value.trim(); if (v && !keywordRules.includes(v)) { setKeywordRules(prev => [...prev, v]); (e.target as HTMLInputElement).value = ''; } } }} />
                </div>
              </CardContent></Card>
            )}

            {settingsTab === 'integrations' && (
              <Card className="glass-card"><CardContent className="p-6 space-y-4">
                <h3 className="text-base font-semibold text-white">Connected Services</h3>
                {[{ name: 'Gmail', icon: Mail, status: 'Connected', color: 'emerald' }, { name: 'Outlook', icon: Mail, status: 'Connected', color: 'emerald' }, { name: 'Slack', icon: MessageSquare, status: 'Not Connected', color: 'slate' }, { name: 'Jira', icon: LayoutDashboard, status: 'Not Connected', color: 'slate' }].map((int, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-navy-800/30 border border-emerald-500/5">
                    <div className="flex items-center gap-3"><int.icon className={`w-5 h-5 ${int.color === 'emerald' ? 'text-emerald-400' : 'text-slate-400'}`} /><div><p className="text-sm text-white">{int.name}</p><p className="text-xs text-slate-400">{int.status}</p></div></div>
                    <Button variant="outline" size="sm" className={`text-xs ${int.color === 'emerald' ? 'border-emerald-500/20 text-emerald-400' : 'border-slate-500/20 text-slate-400'}`}>{int.color === 'emerald' ? 'Configure' : 'Connect'}</Button>
                  </div>
                ))}
              </CardContent></Card>
            )}

            {settingsTab === 'team' && (
              <Card className="glass-card"><CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between"><h3 className="text-base font-semibold text-white">Team Members</h3><Button size="sm" variant="outline" className="border-emerald-500/20 text-emerald-400"><Plus className="w-4 h-4 mr-1" />Invite</Button></div>
                <div className="space-y-2">
                  {teamMembers.map((member, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-navy-800/30 border border-emerald-500/5 hover:border-emerald-500/15 transition-all">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8 border border-emerald-500/20"><AvatarFallback className="bg-emerald-500/20 text-emerald-400 text-xs">{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                        <div><p className="text-sm text-white">{member.name}</p><p className="text-xs text-slate-400">{member.email}</p></div>
                      </div>
                      <Badge variant="outline" className={`text-[10px] px-2 py-0.5 ${member.role === 'admin' ? 'border-emerald-400/30 text-emerald-400 bg-emerald-400/10' : member.role === 'manager' ? 'border-teal-400/30 text-teal-400 bg-teal-400/10' : 'border-slate-500/30 text-slate-400 bg-slate-500/5'}`}>{member.role}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent></Card>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  };

  /* ─── RENDER DASHBOARD ─── */
  return (
    <div className="min-h-screen bg-navy-900 animated-gradient-bg flex">
      {/* Desktop Sidebar */}
      <motion.aside initial={{ width: 240 }} animate={{ width: sidebarOpen ? 240 : 72 }} transition={{ duration: 0.3 }} className="hidden lg:flex flex-col glass-sidebar flex-shrink-0">
        <SidebarContent />
        <div className="p-3 border-t border-emerald-500/10">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="w-full flex items-center justify-center p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/60" onClick={() => setMobileSidebarOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ duration: 0.3 }} className="relative w-[280px] h-full glass-sidebar">
              <SidebarContent />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-14 glass-dark flex items-center justify-between px-4 flex-shrink-0 border-b border-emerald-500/10">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileSidebarOpen(true)} className="lg:hidden p-2 text-slate-400 hover:text-white"><Menu className="w-5 h-5" /></button>
            <h1 className="text-base font-semibold text-white hidden sm:block">{navItems.find(n => n.id === activeSection)?.label || 'Dashboard'}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input placeholder="Search..." className="pl-9 bg-navy-800/50 border-emerald-500/15 text-white placeholder:text-slate-500 h-8 w-48 lg:w-64 text-sm" />
            </div>

            {/* Notification Bell */}
            <DropdownMenu open={notifOpen} onOpenChange={setNotifOpen}>
              <DropdownMenuTrigger asChild>
                <button className="relative p-2 text-slate-400 hover:text-white transition-colors">
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">{unreadCount > 9 ? '9+' : unreadCount}</span>}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 bg-navy-800 border-emerald-500/15 p-0">
                <div className="p-3 border-b border-emerald-500/10"><h3 className="text-sm font-semibold text-white">Notifications</h3></div>
                <ScrollArea className="h-72">
                  {notifications.slice(0, 8).map(n => (
                    <div key={n.id} className={`p-3 border-b border-emerald-500/5 hover:bg-white/5 transition-colors ${!n.isRead ? 'bg-emerald-500/5' : ''}`}>
                      <div className="flex items-start gap-2">
                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${!n.isRead ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                        <div><p className="text-xs font-medium text-white">{n.title}</p>{n.message && <p className="text-[10px] text-slate-400 mt-0.5">{n.message}</p>}<p className="text-[10px] text-slate-500 mt-1">{timeAgo(n.createdAt)}</p></div>
                      </div>
                    </div>
                  ))}
                  {notifications.length === 0 && <div className="p-6 text-center text-sm text-slate-400">No notifications</div>}
                </ScrollArea>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 p-1 rounded-lg hover:bg-white/5 transition-colors">
                  <Avatar className="w-7 h-7 border border-emerald-500/20"><AvatarFallback className="bg-emerald-500/20 text-emerald-400 text-[10px]">{session?.user?.name?.split(' ').map(n => n[0]).join('') || 'U'}</AvatarFallback></Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-navy-800 border-emerald-500/15 w-48">
                <div className="p-2 border-b border-emerald-500/10"><p className="text-sm font-medium text-white">{session?.user?.name}</p><p className="text-xs text-slate-400">{session?.user?.email}</p></div>
                <DropdownMenuItem className="text-slate-300 focus:text-white focus:bg-white/5 cursor-pointer"><User className="w-4 h-4 mr-2" />Profile</DropdownMenuItem>
                <DropdownMenuItem className="text-slate-300 focus:text-white focus:bg-white/5 cursor-pointer" onClick={() => setActiveSection('settings')}><Settings className="w-4 h-4 mr-2" />Settings</DropdownMenuItem>
                <DropdownMenuSeparator className="bg-emerald-500/10" />
                <DropdownMenuItem className="text-red-400 focus:text-red-300 focus:bg-red-400/5 cursor-pointer" onClick={() => signOut()}><LogOut className="w-4 h-4 mr-2" />Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div key={activeSection} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              {activeSection === 'dashboard' && <DashboardSection />}
              {activeSection === 'tasks' && <TasksSection />}
              {activeSection === 'accounts' && <AccountsSection />}
              {activeSection === 'reports' && <ReportsSection />}
              {activeSection === 'settings' && <SettingsSection />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   MAIN PAGE - ROUTES BETWEEN LANDING & DASHBOARD
   ══════════════════════════════════════════════ */

export default function Home() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-navy-900 animated-gradient-bg flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center animate-pulse"><Mailbox className="w-5 h-5 text-emerald-400" /></div>
          <span className="text-white font-medium">Loading...</span>
        </div>
      </div>
    );
  }

  if (session) {
    return <Dashboard />;
  }

  return <LandingPage />;
}
