'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'
import {
  FiMenu, FiX, FiSearch, FiImage, FiEdit3, FiGrid,
  FiBarChart2, FiLayers, FiDownload, FiCopy, FiRefreshCw,
  FiCheck, FiChevronRight, FiChevronDown, FiArrowRight,
  FiClock, FiTag, FiFileText, FiMail, FiHash,
  FiStar, FiTarget, FiTrendingUp, FiActivity, FiZap
} from 'react-icons/fi'
import {
  HiOutlineSparkles, HiOutlinePhotograph, HiOutlineDocumentText,
  HiOutlineClipboardList, HiOutlinePencilAlt
} from 'react-icons/hi'

// ─── CONSTANTS ─────────────────────────────────────────────────────────────
const MARKETING_COORDINATOR_ID = '69996600730bbd74d53e8ba8'
const GRAPHICS_GENERATOR_ID = '699966131b86f70befdb2481'

type ScreenType = 'dashboard' | 'content-review' | 'graphics-studio' | 'asset-library'

// ─── INTERFACES ────────────────────────────────────────────────────────────
interface PrimaryKeyword {
  keyword: string
  volume: string
  difficulty: string
}

interface HeadingStructure {
  tag: string
  text: string
}

interface SeoAnalysis {
  primary_keywords: PrimaryKeyword[]
  secondary_keywords: string[]
  content_score: string
  title_tag: string
  meta_description: string
  heading_structure: HeadingStructure[]
}

interface SocialPost {
  platform: string
  text: string
  hashtags: string
}

interface EmailVariant {
  subject_line: string
  preview_text: string
  body: string
}

interface GeneratedContent {
  content_type: string
  title: string
  body: string
  social_posts: SocialPost[]
  email_variants: EmailVariant[]
}

interface MetaInfo {
  word_count: string
  readability_score: string
  tone: string
  keywords_used: string[]
}

interface ContentResult {
  campaign_title: string
  seo_analysis: SeoAnalysis
  generated_content: GeneratedContent
  meta_info: MetaInfo
  campaign_summary: string
  optimization_notes: string
}

interface GraphicItem {
  type: string
  description: string
  dimensions: string
  visual_elements: string
  suggested_use: string
}

interface GraphicsResult {
  graphics: GraphicItem[]
  design_notes: string
  brand_alignment: string
  summary: string
}

interface GeneratedImage {
  url: string
  description: string
  dimensions: string
  type: string
  suggested_use: string
}

interface Campaign {
  id: string
  title: string
  date: string
  types: string[]
  status: string
  contentResult: ContentResult | null
  graphicsResult: GraphicsResult | null
  images: GeneratedImage[]
  topic: string
  audience: string
  keywords: string
  tone: string
}

// ─── SAMPLE DATA ────────────────────────────────────────────────────────────
const SAMPLE_CONTENT_RESULT: ContentResult = {
  campaign_title: 'AI-Powered SaaS Platform Launch Campaign',
  seo_analysis: {
    primary_keywords: [
      { keyword: 'AI SaaS platform', volume: '12,400/mo', difficulty: 'Medium' },
      { keyword: 'enterprise AI tools', volume: '8,200/mo', difficulty: 'High' },
      { keyword: 'machine learning automation', volume: '6,100/mo', difficulty: 'Low' }
    ],
    secondary_keywords: ['AI workflow automation', 'business intelligence AI', 'predictive analytics software', 'no-code AI platform'],
    content_score: '92/100',
    title_tag: 'AI-Powered SaaS Platform | Transform Your Business with Intelligent Automation',
    meta_description: 'Discover how our AI-powered SaaS platform helps enterprises automate workflows, gain insights, and scale operations. Start your free trial today.',
    heading_structure: [
      { tag: 'H1', text: 'Transform Your Business with AI-Powered Automation' },
      { tag: 'H2', text: 'Key Features That Drive Results' },
      { tag: 'H2', text: 'Why Enterprises Choose Our Platform' },
      { tag: 'H3', text: 'Intelligent Workflow Automation' },
      { tag: 'H3', text: 'Predictive Analytics Dashboard' }
    ]
  },
  generated_content: {
    content_type: 'Blog Post + Social Media + Email',
    title: 'How AI-Powered SaaS is Revolutionizing Enterprise Operations in 2025',
    body: '# How AI-Powered SaaS is Revolutionizing Enterprise Operations\n\nIn the rapidly evolving landscape of enterprise technology, AI-powered SaaS platforms are emerging as the cornerstone of digital transformation. Organizations that embrace intelligent automation are seeing **3x faster** workflow completion and **40% reduction** in operational costs.\n\n## The Rise of Intelligent Automation\n\nTraditional software solutions require extensive manual configuration and constant oversight. Modern AI-powered platforms learn from your data, adapt to your workflows, and continuously optimize performance.\n\n## Key Benefits for Your Organization\n\n- **Automated Decision Making**: Leverage machine learning to make data-driven decisions in real-time\n- **Predictive Analytics**: Forecast trends and identify opportunities before your competitors\n- **Seamless Integration**: Connect with your existing tech stack through 200+ native integrations\n- **Scalable Architecture**: Grow from startup to enterprise without changing platforms\n\n## Getting Started\n\nImplementation takes less than a week with our guided onboarding process. Our team of experts will help you configure the platform to match your specific use case.',
    social_posts: [
      { platform: 'Twitter/X', text: 'AI is transforming how enterprises operate. Our new platform automates workflows, predicts trends, and scales with your business. The future of work is here.', hashtags: '#AI #SaaS #DigitalTransformation #Enterprise' },
      { platform: 'LinkedIn', text: 'Exciting news! We are launching our AI-powered SaaS platform designed for modern enterprises. With intelligent automation, predictive analytics, and seamless integrations, we are helping organizations achieve 3x faster workflow completion. Learn how we can transform your operations.', hashtags: '#ArtificialIntelligence #B2BSaaS #Innovation #FutureOfWork' },
      { platform: 'Instagram', text: 'The future of enterprise is intelligent. Our AI platform does the heavy lifting so your team can focus on what matters most - innovation and growth.', hashtags: '#AI #TechStartup #Innovation #Automation #SaaS' }
    ],
    email_variants: [
      { subject_line: 'Unlock 3x Faster Workflows with AI', preview_text: 'See how leading enterprises are transforming operations', body: 'Hi there,\n\nAre you looking to accelerate your team\'s productivity? Our new AI-powered platform helps enterprises automate repetitive workflows, surface actionable insights, and scale operations effortlessly.\n\nKey highlights:\n- 40% reduction in operational costs\n- 200+ native integrations\n- Implementation in under a week\n\nStart your free trial today.\n\nBest regards,\nThe Team' },
      { subject_line: 'Your competitors are already using AI - are you?', preview_text: 'Don\'t get left behind in the AI revolution', body: 'Hi there,\n\nThe enterprises leading their industries have one thing in common: they have embraced AI-powered automation.\n\nOur platform makes it easy to get started with:\n- No-code workflow builder\n- Pre-built AI models for common tasks\n- Real-time analytics dashboard\n\nJoin 500+ companies already transforming their operations.\n\nBest regards,\nThe Team' }
    ]
  },
  meta_info: {
    word_count: '847',
    readability_score: '72 (Flesch-Kincaid)',
    tone: 'Professional',
    keywords_used: ['AI SaaS platform', 'enterprise AI', 'workflow automation', 'predictive analytics', 'machine learning']
  },
  campaign_summary: 'Comprehensive marketing campaign for AI SaaS platform launch targeting enterprise decision-makers. Content includes SEO-optimized blog post, social media posts for Twitter/X, LinkedIn, and Instagram, plus two email variants for outreach.',
  optimization_notes: 'Consider adding case studies and customer testimonials to boost credibility. The primary keyword "AI SaaS platform" has moderate competition - focus on long-tail variations for initial organic traffic. Social posts are optimized for each platform\'s character limits and audience expectations.'
}

const SAMPLE_GRAPHICS_RESULT: GraphicsResult = {
  graphics: [
    { type: 'Social Media Graphic', description: 'Eye-catching gradient graphic with AI circuit patterns and bold typography announcing the platform launch', dimensions: '1080x1080', visual_elements: 'Gradient background, circuit board patterns, bold sans-serif typography, call-to-action button', suggested_use: 'Instagram feed post, LinkedIn post' },
    { type: 'Ad Creative', description: 'Professional ad banner showcasing key metrics (3x faster, 40% cost reduction) with modern data visualization elements', dimensions: '1200x630', visual_elements: 'Data chart illustrations, metric callouts, brand colors, clean layout', suggested_use: 'Facebook/LinkedIn advertising, blog header' }
  ],
  design_notes: 'Used a modern tech aesthetic with gradient accents and clean typography. The circuit board pattern subtly reinforces the AI/tech theme without being overwhelming.',
  brand_alignment: 'Design follows modern SaaS branding conventions with professional color palette, ample whitespace, and data-forward visual elements that reinforce the platform\'s analytical capabilities.',
  summary: 'Generated 2 marketing graphics optimized for social media and advertising placements. Each asset is designed to grab attention and communicate the platform\'s key value propositions visually.'
}

const SAMPLE_IMAGES: GeneratedImage[] = [
  { url: '', description: 'AI platform social media graphic with gradient and bold typography', dimensions: '1080x1080', type: 'Social Media Graphic', suggested_use: 'Instagram feed, LinkedIn post' },
  { url: '', description: 'Professional ad banner with metrics and data visualization', dimensions: '1200x630', type: 'Ad Creative', suggested_use: 'Facebook/LinkedIn ads, blog header' }
]

const SAMPLE_CAMPAIGNS: Campaign[] = [
  {
    id: 'sample-1',
    title: 'AI-Powered SaaS Platform Launch Campaign',
    date: '2025-01-15',
    types: ['Blog Post', 'Social Media', 'Email'],
    status: 'completed',
    contentResult: SAMPLE_CONTENT_RESULT,
    graphicsResult: SAMPLE_GRAPHICS_RESULT,
    images: SAMPLE_IMAGES,
    topic: 'AI-Powered SaaS Platform Launch',
    audience: 'Enterprise CTOs and IT Directors',
    keywords: 'AI SaaS, enterprise automation, workflow AI',
    tone: 'professional'
  },
  {
    id: 'sample-2',
    title: 'Q1 Product Update Announcement',
    date: '2025-01-10',
    types: ['Email', 'Social Media'],
    status: 'completed',
    contentResult: null,
    graphicsResult: null,
    images: [],
    topic: 'Q1 Product Updates',
    audience: 'Existing customers',
    keywords: 'product update, new features',
    tone: 'friendly'
  }
]

// ─── ERROR BOUNDARY ─────────────────────────────────────────────────────────
class InlineErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getDifficultyColor(difficulty: string): string {
  const d = (difficulty ?? '').toLowerCase()
  if (d.includes('low') || d.includes('easy')) return 'bg-green-100 text-green-700 border-green-200'
  if (d.includes('high') || d.includes('hard')) return 'bg-red-100 text-red-700 border-red-200'
  return 'bg-yellow-100 text-yellow-700 border-yellow-200'
}

function getStatusColor(status: string): string {
  const s = (status ?? '').toLowerCase()
  if (s.includes('completed') || s.includes('done')) return 'bg-green-100 text-green-700'
  if (s.includes('generating') || s.includes('progress')) return 'bg-blue-100 text-blue-700'
  return 'bg-gray-100 text-gray-600'
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 15)
}

// ─── GLASS CARD ──────────────────────────────────────────────────────────────
function GlassCard({ children, className = '', onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={`bg-white/75 backdrop-blur-md border border-white/20 shadow-md rounded-xl ${className}`}
      style={{ borderRadius: '0.875rem' }}
    >
      {children}
    </div>
  )
}

// ─── SPINNER ─────────────────────────────────────────────────────────────────
function Spinner({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
        <div className="absolute inset-0 border-4 border-transparent border-t-primary rounded-full animate-spin" />
      </div>
      <p className="text-sm text-muted-foreground font-medium">{text}</p>
    </div>
  )
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({
  activeScreen,
  setActiveScreen,
  collapsed,
  setCollapsed,
  activeAgentId
}: {
  activeScreen: ScreenType
  setActiveScreen: (s: ScreenType) => void
  collapsed: boolean
  setCollapsed: (c: boolean) => void
  activeAgentId: string | null
}) {
  const navItems: { key: ScreenType; label: string; icon: React.ReactNode; desc: string }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: <FiGrid className="w-5 h-5" />, desc: 'Campaign hub' },
    { key: 'content-review', label: 'Content Review', icon: <FiEdit3 className="w-5 h-5" />, desc: 'SEO & content' },
    { key: 'graphics-studio', label: 'Graphics Studio', icon: <FiImage className="w-5 h-5" />, desc: 'Visual assets' },
    { key: 'asset-library', label: 'Asset Library', icon: <FiLayers className="w-5 h-5" />, desc: 'All assets' }
  ]

  const agents = [
    { id: MARKETING_COORDINATOR_ID, name: 'Marketing Coordinator', role: 'Manager Agent' },
    { id: GRAPHICS_GENERATOR_ID, name: 'Graphics Generator', role: 'Image Agent' }
  ]

  return (
    <div
      className="h-screen flex flex-col border-r border-border/50 transition-all duration-300 shrink-0"
      style={{
        width: collapsed ? '72px' : '280px',
        background: 'hsl(30, 38%, 95%)'
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border/30">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <HiOutlineSparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-foreground tracking-tight">Marketing</h1>
              <p className="text-xs text-muted-foreground">Command Center</p>
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-black/5 transition-colors"
        >
          {collapsed ? <FiMenu className="w-5 h-5" /> : <FiX className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = activeScreen === item.key
          return (
            <button
              key={item.key}
              onClick={() => setActiveScreen(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-left ${isActive ? 'bg-primary text-primary-foreground shadow-md' : 'text-foreground hover:bg-black/5'}`}
            >
              {item.icon}
              {!collapsed && (
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  {!isActive && <p className="text-xs opacity-60">{item.desc}</p>}
                </div>
              )}
            </button>
          )
        })}
      </nav>

      {/* Agent Status */}
      {!collapsed && (
        <div className="p-3 border-t border-border/30">
          <p className="text-xs font-medium text-muted-foreground mb-2 px-2 uppercase tracking-wider">Agents</p>
          <div className="space-y-1.5">
            {agents.map((agent) => (
              <div key={agent.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg">
                <div className={`w-2 h-2 rounded-full shrink-0 ${activeAgentId === agent.id ? 'bg-green-400 animate-pulse' : 'bg-muted-foreground/30'}`} />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">{agent.name}</p>
                  <p className="text-[10px] text-muted-foreground">{agent.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── CONTENT TYPE CHIPS ──────────────────────────────────────────────────────
function ContentTypeChips({ selected, onChange }: { selected: string[]; onChange: (v: string[]) => void }) {
  const types = ['Blog Post', 'Social Media', 'Email', 'Product Description']
  return (
    <div className="flex flex-wrap gap-2">
      {types.map((type) => {
        const isSelected = selected.includes(type)
        return (
          <button
            key={type}
            onClick={() => {
              if (isSelected) {
                onChange(selected.filter((t) => t !== type))
              } else {
                onChange([...selected, type])
              }
            }}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${isSelected ? 'bg-primary text-primary-foreground border-primary shadow-sm' : 'bg-white/60 text-foreground border-border hover:border-primary/50'}`}
          >
            {isSelected && <FiCheck className="inline w-3.5 h-3.5 mr-1 -mt-0.5" />}
            {type}
          </button>
        )
      })}
    </div>
  )
}

// ─── DASHBOARD SCREEN ────────────────────────────────────────────────────────
function DashboardScreen({
  topic, setTopic,
  contentTypes, setContentTypes,
  audience, setAudience,
  keywords, setKeywords,
  tone, setTone,
  contentLoading,
  onGenerate,
  campaigns,
  onLoadCampaign,
  error
}: {
  topic: string; setTopic: (v: string) => void
  contentTypes: string[]; setContentTypes: (v: string[]) => void
  audience: string; setAudience: (v: string) => void
  keywords: string; setKeywords: (v: string) => void
  tone: string; setTone: (v: string) => void
  contentLoading: boolean
  onGenerate: () => void
  campaigns: Campaign[]
  onLoadCampaign: (c: Campaign) => void
  error: string | null
}) {
  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight">Dashboard</h2>
        <p className="text-sm text-muted-foreground mt-1">Create campaign briefs and review past campaigns</p>
      </div>

      {contentLoading && <Spinner text="Researching keywords & writing content..." />}

      {!contentLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Campaign Brief Form */}
          <div className="lg:col-span-3">
            <GlassCard className="p-6">
              <div className="flex items-center gap-2 mb-5">
                <HiOutlinePencilAlt className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold">Campaign Brief</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Topic / Product</label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., AI-Powered SaaS Platform Launch"
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-white/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5">Content Types</label>
                  <ContentTypeChips selected={contentTypes} onChange={setContentTypes} />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5">Target Audience</label>
                  <textarea
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    placeholder="e.g., Enterprise CTOs and IT Directors looking for automation solutions"
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-white/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5">Keywords (comma-separated)</label>
                  <input
                    type="text"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    placeholder="e.g., AI SaaS, enterprise automation, workflow AI"
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-white/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5">Tone</label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-white/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  >
                    <option value="professional">Professional</option>
                    <option value="casual">Casual</option>
                    <option value="bold">Bold</option>
                    <option value="friendly">Friendly</option>
                  </select>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                    {error}
                  </div>
                )}

                <button
                  onClick={onGenerate}
                  disabled={!topic.trim() || contentTypes.length === 0}
                  className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-medium text-sm shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <HiOutlineSparkles className="w-4 h-4" />
                  Generate Content
                </button>
              </div>
            </GlassCard>
          </div>

          {/* Recent Campaigns */}
          <div className="lg:col-span-2">
            <GlassCard className="p-6">
              <div className="flex items-center gap-2 mb-5">
                <FiClock className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold">Recent Campaigns</h3>
              </div>

              {campaigns.length === 0 ? (
                <div className="text-center py-12">
                  <FiFileText className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
                  <p className="text-sm text-muted-foreground">No campaigns yet.</p>
                  <p className="text-xs text-muted-foreground mt-1">Create your first campaign brief to get started.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {campaigns.map((campaign) => (
                    <button
                      key={campaign.id}
                      onClick={() => onLoadCampaign(campaign)}
                      className="w-full text-left p-4 rounded-xl border border-border/50 hover:border-primary/30 hover:shadow-sm transition-all duration-200 bg-white/40"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="text-sm font-semibold text-foreground line-clamp-1 pr-2">{campaign.title}</h4>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ${getStatusColor(campaign.status)}`}>
                          {campaign.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">{campaign.date}</p>
                      <div className="flex flex-wrap gap-1">
                        {Array.isArray(campaign.types) && campaign.types.map((t) => (
                          <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                            {t}
                          </span>
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── CONTENT REVIEW SCREEN ──────────────────────────────────────────────────
function ContentReviewScreen({
  contentResult,
  onNavigateGraphics,
  onRegenerate,
  contentLoading
}: {
  contentResult: ContentResult | null
  onNavigateGraphics: () => void
  onRegenerate: () => void
  contentLoading: boolean
}) {
  const [activeTab, setActiveTab] = useState<'content' | 'social' | 'email'>('content')
  const [copied, setCopied] = useState<string | null>(null)
  const [editBody, setEditBody] = useState('')

  useEffect(() => {
    if (contentResult?.generated_content?.body) {
      setEditBody(contentResult.generated_content.body)
    }
  }, [contentResult])

  const handleCopy = useCallback(async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(key)
      setTimeout(() => setCopied(null), 2000)
    } catch {
      /* ignore */
    }
  }, [])

  if (contentLoading) {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-semibold tracking-tight mb-2">Content Review</h2>
        <Spinner text="Researching keywords & writing content..." />
      </div>
    )
  }

  if (!contentResult) {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-semibold tracking-tight mb-2">Content Review</h2>
        <p className="text-sm text-muted-foreground mb-6">Review SEO analysis and generated content</p>
        <GlassCard className="p-12 text-center">
          <FiEdit3 className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
          <p className="text-muted-foreground text-sm">No content generated yet.</p>
          <p className="text-xs text-muted-foreground mt-1">Go to Dashboard to create a campaign brief first.</p>
        </GlassCard>
      </div>
    )
  }

  const seo = contentResult?.seo_analysis
  const content = contentResult?.generated_content
  const meta = contentResult?.meta_info
  const primaryKws = Array.isArray(seo?.primary_keywords) ? seo.primary_keywords : []
  const secondaryKws = Array.isArray(seo?.secondary_keywords) ? seo.secondary_keywords : []
  const headings = Array.isArray(seo?.heading_structure) ? seo.heading_structure : []
  const socialPosts = Array.isArray(content?.social_posts) ? content.social_posts : []
  const emailVariants = Array.isArray(content?.email_variants) ? content.email_variants : []
  const keywordsUsed = Array.isArray(meta?.keywords_used) ? meta.keywords_used : []

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Content Review</h2>
          <p className="text-sm text-muted-foreground mt-1">{contentResult?.campaign_title ?? 'Campaign content'}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onRegenerate}
            className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-white/60 transition-all flex items-center gap-2"
          >
            <FiRefreshCw className="w-4 h-4" />
            Regenerate
          </button>
          <button
            onClick={onNavigateGraphics}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium shadow-md hover:shadow-lg transition-all flex items-center gap-2"
          >
            Approve & Continue
            <FiArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SEO Sidebar */}
        <div className="lg:col-span-5 space-y-4">
          {/* Content Score */}
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <FiBarChart2 className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold">SEO Score</h3>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 border-4 border-primary flex items-center justify-center">
                <span className="text-lg font-bold text-primary">{seo?.content_score ?? '--'}</span>
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap gap-1.5 mb-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">{meta?.word_count ?? '0'} words</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">{meta?.readability_score ?? 'N/A'}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">{meta?.tone ?? 'N/A'}</span>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Primary Keywords */}
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <FiTarget className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold">Primary Keywords</h3>
            </div>
            <div className="space-y-2">
              {primaryKws.map((kw, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-white/50 border border-border/30">
                  <span className="text-sm font-medium">{kw?.keyword ?? ''}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{kw?.volume ?? ''}</span>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${getDifficultyColor(kw?.difficulty ?? '')}`}>
                      {kw?.difficulty ?? ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Secondary Keywords */}
          {secondaryKws.length > 0 && (
            <GlassCard className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <FiHash className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold">Secondary Keywords</h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {secondaryKws.map((kw, i) => (
                  <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground">{kw}</span>
                ))}
              </div>
            </GlassCard>
          )}

          {/* SEO Meta */}
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <FiSearch className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold">SEO Meta</h3>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">Title Tag</p>
                <p className="text-sm text-foreground bg-white/50 p-2 rounded-lg border border-border/30">{seo?.title_tag ?? ''}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">Meta Description</p>
                <p className="text-sm text-foreground bg-white/50 p-2 rounded-lg border border-border/30">{seo?.meta_description ?? ''}</p>
              </div>
            </div>
          </GlassCard>

          {/* Heading Structure */}
          {headings.length > 0 && (
            <GlassCard className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <HiOutlineDocumentText className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold">Heading Structure</h3>
              </div>
              <div className="space-y-1.5">
                {headings.map((h, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${(h?.tag ?? '').includes('1') ? 'bg-primary/10 text-primary' : (h?.tag ?? '').includes('2') ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                      {h?.tag ?? ''}
                    </span>
                    <span className="text-sm text-foreground truncate">{h?.text ?? ''}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Keywords Used */}
          {keywordsUsed.length > 0 && (
            <GlassCard className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <FiTag className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold">Keywords Used</h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {keywordsUsed.map((kw, i) => (
                  <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">{kw}</span>
                ))}
              </div>
            </GlassCard>
          )}
        </div>

        {/* Content Panel */}
        <div className="lg:col-span-7 space-y-4">
          {/* Tabs */}
          <div className="flex gap-1 bg-white/40 p-1 rounded-xl border border-border/30">
            <button
              onClick={() => setActiveTab('content')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${activeTab === 'content' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <FiFileText className="inline w-4 h-4 mr-1.5 -mt-0.5" />
              Content
            </button>
            {socialPosts.length > 0 && (
              <button
                onClick={() => setActiveTab('social')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${activeTab === 'social' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <FiTrendingUp className="inline w-4 h-4 mr-1.5 -mt-0.5" />
                Social Posts
              </button>
            )}
            {emailVariants.length > 0 && (
              <button
                onClick={() => setActiveTab('email')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${activeTab === 'email' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <FiMail className="inline w-4 h-4 mr-1.5 -mt-0.5" />
                Email Variants
              </button>
            )}
          </div>

          {/* Content Tab */}
          {activeTab === 'content' && (
            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-1">{content?.content_type ?? ''}</p>
                  <h3 className="text-lg font-semibold">{content?.title ?? 'Untitled'}</h3>
                </div>
                <button
                  onClick={() => handleCopy(editBody, 'body')}
                  className="p-2 rounded-lg hover:bg-black/5 transition-colors"
                  title="Copy content"
                >
                  {copied === 'body' ? <FiCheck className="w-4 h-4 text-green-600" /> : <FiCopy className="w-4 h-4 text-muted-foreground" />}
                </button>
              </div>
              <textarea
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                className="w-full min-h-[400px] p-4 rounded-xl border border-border/30 bg-white/50 text-sm leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all font-sans"
              />

              {/* Campaign Summary */}
              {contentResult?.campaign_summary && (
                <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/10">
                  <p className="text-xs font-medium text-primary mb-1 uppercase tracking-wider">Campaign Summary</p>
                  <p className="text-sm text-foreground leading-relaxed">{contentResult.campaign_summary}</p>
                </div>
              )}

              {/* Optimization Notes */}
              {contentResult?.optimization_notes && (
                <div className="mt-3 p-4 rounded-xl bg-blue-50/50 border border-blue-100">
                  <p className="text-xs font-medium text-blue-700 mb-1 uppercase tracking-wider">Optimization Notes</p>
                  <p className="text-sm text-foreground leading-relaxed">{contentResult.optimization_notes}</p>
                </div>
              )}
            </GlassCard>
          )}

          {/* Social Posts Tab */}
          {activeTab === 'social' && (
            <div className="space-y-4">
              {socialPosts.map((post, i) => (
                <GlassCard key={i} className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold">{post?.platform ?? 'Social'}</span>
                    <button
                      onClick={() => handleCopy(`${post?.text ?? ''}\n\n${post?.hashtags ?? ''}`, `social-${i}`)}
                      className="p-1.5 rounded-lg hover:bg-black/5 transition-colors"
                    >
                      {copied === `social-${i}` ? <FiCheck className="w-3.5 h-3.5 text-green-600" /> : <FiCopy className="w-3.5 h-3.5 text-muted-foreground" />}
                    </button>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed mb-3">{post?.text ?? ''}</p>
                  {post?.hashtags && (
                    <p className="text-xs text-primary font-medium">{post.hashtags}</p>
                  )}
                </GlassCard>
              ))}
            </div>
          )}

          {/* Email Variants Tab */}
          {activeTab === 'email' && (
            <div className="space-y-4">
              {emailVariants.map((email, i) => (
                <GlassCard key={i} className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Variant {i + 1}</span>
                      <h4 className="text-sm font-semibold mt-0.5">{email?.subject_line ?? 'No subject'}</h4>
                    </div>
                    <button
                      onClick={() => handleCopy(`Subject: ${email?.subject_line ?? ''}\nPreview: ${email?.preview_text ?? ''}\n\n${email?.body ?? ''}`, `email-${i}`)}
                      className="p-1.5 rounded-lg hover:bg-black/5 transition-colors"
                    >
                      {copied === `email-${i}` ? <FiCheck className="w-3.5 h-3.5 text-green-600" /> : <FiCopy className="w-3.5 h-3.5 text-muted-foreground" />}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">Preview: {email?.preview_text ?? ''}</p>
                  <div className="p-3 rounded-lg bg-white/50 border border-border/30">
                    {renderMarkdown(email?.body ?? '')}
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── GRAPHICS STUDIO SCREEN ─────────────────────────────────────────────────
function GraphicsStudioScreen({
  contentResult,
  graphicTypes, setGraphicTypes,
  dimensions, setDimensions,
  styleNotes, setStyleNotes,
  graphicsLoading,
  graphicsResult,
  generatedImages,
  onGenerate,
  error
}: {
  contentResult: ContentResult | null
  graphicTypes: string[]; setGraphicTypes: (v: string[]) => void
  dimensions: string[]; setDimensions: (v: string[]) => void
  styleNotes: string; setStyleNotes: (v: string) => void
  graphicsLoading: boolean
  graphicsResult: GraphicsResult | null
  generatedImages: GeneratedImage[]
  onGenerate: () => void
  error: string | null
}) {
  const typeOptions = ['Infographic', 'Social Media Graphic', 'Ad Creative']
  const dimOptions = [
    { label: 'Instagram Square', value: '1080x1080' },
    { label: 'Facebook Cover', value: '1200x630' },
    { label: 'LinkedIn Post', value: '1200x627' }
  ]

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight">Graphics Studio</h2>
        <p className="text-sm text-muted-foreground mt-1">Configure and generate visual marketing assets</p>
      </div>

      {/* Config */}
      <GlassCard className="p-6 mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Graphic Types */}
          <div>
            <label className="block text-sm font-medium mb-2">Graphic Types</label>
            <div className="space-y-2">
              {typeOptions.map((type) => {
                const checked = graphicTypes.includes(type)
                return (
                  <label key={type} className="flex items-center gap-2.5 cursor-pointer">
                    <div
                      onClick={() => {
                        if (checked) setGraphicTypes(graphicTypes.filter(t => t !== type))
                        else setGraphicTypes([...graphicTypes, type])
                      }}
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all cursor-pointer ${checked ? 'bg-primary border-primary' : 'border-border bg-white/60'}`}
                    >
                      {checked && <FiCheck className="w-3 h-3 text-primary-foreground" />}
                    </div>
                    <span className="text-sm">{type}</span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* Dimensions */}
          <div>
            <label className="block text-sm font-medium mb-2">Dimension Presets</label>
            <div className="space-y-2">
              {dimOptions.map((dim) => {
                const checked = dimensions.includes(dim.value)
                return (
                  <label key={dim.value} className="flex items-center gap-2.5 cursor-pointer">
                    <div
                      onClick={() => {
                        if (checked) setDimensions(dimensions.filter(d => d !== dim.value))
                        else setDimensions([...dimensions, dim.value])
                      }}
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all cursor-pointer ${checked ? 'bg-primary border-primary' : 'border-border bg-white/60'}`}
                    >
                      {checked && <FiCheck className="w-3 h-3 text-primary-foreground" />}
                    </div>
                    <div>
                      <span className="text-sm">{dim.label}</span>
                      <span className="text-xs text-muted-foreground ml-1.5">({dim.value})</span>
                    </div>
                  </label>
                )
              })}
            </div>
          </div>

          {/* Style Notes + CTA */}
          <div className="flex flex-col">
            <label className="block text-sm font-medium mb-2">Style Notes</label>
            <textarea
              value={styleNotes}
              onChange={(e) => setStyleNotes(e.target.value)}
              placeholder="e.g., Modern tech aesthetic, gradient accents, clean typography"
              rows={4}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-white/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none flex-1"
            />
            {error && (
              <div className="p-2 mt-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}
            <button
              onClick={onGenerate}
              disabled={graphicsLoading || graphicTypes.length === 0 || dimensions.length === 0}
              className="mt-3 w-full py-2.5 bg-primary text-primary-foreground rounded-xl font-medium text-sm shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <FiImage className="w-4 h-4" />
              Generate Graphics
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Loading */}
      {graphicsLoading && <Spinner text="Creating visual assets..." />}

      {/* Generated Images Gallery */}
      {!graphicsLoading && generatedImages.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Generated Assets</h3>
            {generatedImages.some(img => img.url) && (
              <button className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-white/60 transition-all flex items-center gap-2">
                <FiDownload className="w-4 h-4" />
                Download All
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {generatedImages.map((img, i) => (
              <GlassCard key={i} className="overflow-hidden group">
                <div className="relative aspect-video bg-gradient-to-br from-primary/10 via-accent/10 to-secondary">
                  {img.url ? (
                    <img
                      src={img.url}
                      alt={img.description || 'Generated graphic'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <HiOutlinePhotograph className="w-16 h-16 text-muted-foreground/20" />
                    </div>
                  )}
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                    <p className="text-white text-sm font-medium mb-1">{img.description || 'Generated graphic'}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-2">
                        <span className="text-[10px] text-white/70 bg-white/20 px-2 py-0.5 rounded-full">{img.dimensions}</span>
                        <span className="text-[10px] text-white/70 bg-white/20 px-2 py-0.5 rounded-full">{img.type}</span>
                      </div>
                      {img.url && (
                        <a
                          href={img.url}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
                        >
                          <FiDownload className="w-4 h-4 text-white" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground font-medium">{img.type}</span>
                  <p className="text-sm text-foreground mt-2 line-clamp-2">{img.description}</p>
                  {img.suggested_use && (
                    <p className="text-xs text-muted-foreground mt-1">Use: {img.suggested_use}</p>
                  )}
                </div>
              </GlassCard>
            ))}
          </div>
        </>
      )}

      {/* Graphics Metadata */}
      {!graphicsLoading && graphicsResult && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {graphicsResult?.design_notes && (
            <GlassCard className="p-5">
              <p className="text-xs font-medium text-primary mb-1 uppercase tracking-wider">Design Notes</p>
              <p className="text-sm text-foreground leading-relaxed">{graphicsResult.design_notes}</p>
            </GlassCard>
          )}
          {graphicsResult?.brand_alignment && (
            <GlassCard className="p-5">
              <p className="text-xs font-medium text-primary mb-1 uppercase tracking-wider">Brand Alignment</p>
              <p className="text-sm text-foreground leading-relaxed">{graphicsResult.brand_alignment}</p>
            </GlassCard>
          )}
          {graphicsResult?.summary && (
            <GlassCard className="p-5">
              <p className="text-xs font-medium text-primary mb-1 uppercase tracking-wider">Summary</p>
              <p className="text-sm text-foreground leading-relaxed">{graphicsResult.summary}</p>
            </GlassCard>
          )}
        </div>
      )}

      {/* Empty state */}
      {!graphicsLoading && generatedImages.length === 0 && !graphicsResult && (
        <GlassCard className="p-12 text-center">
          <HiOutlinePhotograph className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
          <p className="text-muted-foreground text-sm">No graphics generated yet.</p>
          <p className="text-xs text-muted-foreground mt-1">Configure your graphic settings above and click Generate.</p>
        </GlassCard>
      )}
    </div>
  )
}

// ─── ASSET LIBRARY SCREEN ───────────────────────────────────────────────────
function AssetLibraryScreen({
  campaigns,
  contentResult,
  generatedImages
}: {
  campaigns: Campaign[]
  contentResult: ContentResult | null
  generatedImages: GeneratedImage[]
}) {
  const [filterType, setFilterType] = useState<'all' | 'content' | 'graphics'>('all')
  const [copied, setCopied] = useState<string | null>(null)

  const handleCopy = useCallback(async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(key)
      setTimeout(() => setCopied(null), 2000)
    } catch {
      /* ignore */
    }
  }, [])

  // Build assets from all campaigns + current session
  const allAssets = useMemo(() => {
    const assets: Array<{
      id: string
      type: 'content' | 'graphics'
      title: string
      summary: string
      campaign: string
      imageUrl?: string
      copyText?: string
      dimensions?: string
      contentType?: string
    }> = []

    // Current session content
    if (contentResult) {
      assets.push({
        id: 'current-content',
        type: 'content',
        title: contentResult?.generated_content?.title ?? 'Untitled',
        summary: contentResult?.campaign_summary ?? '',
        campaign: contentResult?.campaign_title ?? 'Current Campaign',
        copyText: contentResult?.generated_content?.body ?? '',
        contentType: contentResult?.generated_content?.content_type ?? 'Content'
      })

      const socialPosts = Array.isArray(contentResult?.generated_content?.social_posts) ? contentResult.generated_content.social_posts : []
      socialPosts.forEach((post, i) => {
        assets.push({
          id: `current-social-${i}`,
          type: 'content',
          title: `${post?.platform ?? 'Social'} Post`,
          summary: post?.text ?? '',
          campaign: contentResult?.campaign_title ?? 'Current Campaign',
          copyText: `${post?.text ?? ''}\n\n${post?.hashtags ?? ''}`,
          contentType: 'Social Media'
        })
      })

      const emailVariants = Array.isArray(contentResult?.generated_content?.email_variants) ? contentResult.generated_content.email_variants : []
      emailVariants.forEach((email, i) => {
        assets.push({
          id: `current-email-${i}`,
          type: 'content',
          title: email?.subject_line ?? 'Email Variant',
          summary: email?.preview_text ?? '',
          campaign: contentResult?.campaign_title ?? 'Current Campaign',
          copyText: `Subject: ${email?.subject_line ?? ''}\n\n${email?.body ?? ''}`,
          contentType: 'Email'
        })
      })
    }

    // Current session images
    generatedImages.forEach((img, i) => {
      assets.push({
        id: `current-img-${i}`,
        type: 'graphics',
        title: img.type || 'Graphic',
        summary: img.description || '',
        campaign: contentResult?.campaign_title ?? 'Current Campaign',
        imageUrl: img.url,
        dimensions: img.dimensions
      })
    })

    // Past campaigns
    campaigns.forEach((c) => {
      if (c.contentResult) {
        assets.push({
          id: `${c.id}-content`,
          type: 'content',
          title: c.contentResult?.generated_content?.title ?? c.title,
          summary: c.contentResult?.campaign_summary ?? '',
          campaign: c.title,
          copyText: c.contentResult?.generated_content?.body ?? '',
          contentType: c.contentResult?.generated_content?.content_type ?? 'Content'
        })
      }
      if (Array.isArray(c.images)) {
        c.images.forEach((img, i) => {
          assets.push({
            id: `${c.id}-img-${i}`,
            type: 'graphics',
            title: img.type || 'Graphic',
            summary: img.description || '',
            campaign: c.title,
            imageUrl: img.url,
            dimensions: img.dimensions
          })
        })
      }
    })

    return assets
  }, [campaigns, contentResult, generatedImages])

  const filteredAssets = filterType === 'all' ? allAssets : allAssets.filter(a => a.type === filterType)

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Asset Library</h2>
          <p className="text-sm text-muted-foreground mt-1">All campaign assets in one place</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {(['all', 'content', 'graphics'] as const).map((filter) => (
          <button
            key={filter}
            onClick={() => setFilterType(filter)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filterType === filter ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-white/60 text-foreground border border-border hover:border-primary/30'}`}
          >
            {filter === 'all' && <FiLayers className="inline w-4 h-4 mr-1.5 -mt-0.5" />}
            {filter === 'content' && <FiFileText className="inline w-4 h-4 mr-1.5 -mt-0.5" />}
            {filter === 'graphics' && <FiImage className="inline w-4 h-4 mr-1.5 -mt-0.5" />}
            {filter.charAt(0).toUpperCase() + filter.slice(1)}
          </button>
        ))}
        <span className="self-center text-xs text-muted-foreground ml-2">{filteredAssets.length} asset{filteredAssets.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Asset Grid */}
      {filteredAssets.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <FiLayers className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
          <p className="text-muted-foreground text-sm">No assets found.</p>
          <p className="text-xs text-muted-foreground mt-1">Generate content and graphics to populate your library.</p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAssets.map((asset) => (
            <GlassCard key={asset.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-200">
              {asset.type === 'graphics' && (
                <div className="aspect-video bg-gradient-to-br from-primary/10 via-accent/10 to-secondary relative">
                  {asset.imageUrl ? (
                    <img src={asset.imageUrl} alt={asset.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <HiOutlinePhotograph className="w-10 h-10 text-muted-foreground/20" />
                    </div>
                  )}
                  {asset.dimensions && (
                    <span className="absolute bottom-2 right-2 text-[10px] bg-black/50 text-white px-2 py-0.5 rounded-full">{asset.dimensions}</span>
                  )}
                </div>
              )}
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${asset.type === 'content' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                    {asset.contentType ?? asset.type}
                  </span>
                  <div className="flex items-center gap-1">
                    {asset.type === 'content' && asset.copyText && (
                      <button
                        onClick={() => handleCopy(asset.copyText ?? '', asset.id)}
                        className="p-1 rounded-md hover:bg-black/5 transition-colors"
                        title="Copy to clipboard"
                      >
                        {copied === asset.id ? <FiCheck className="w-3.5 h-3.5 text-green-600" /> : <FiCopy className="w-3.5 h-3.5 text-muted-foreground" />}
                      </button>
                    )}
                    {asset.type === 'graphics' && asset.imageUrl && (
                      <a
                        href={asset.imageUrl}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 rounded-md hover:bg-black/5 transition-colors"
                        title="Download"
                      >
                        <FiDownload className="w-3.5 h-3.5 text-muted-foreground" />
                      </a>
                    )}
                  </div>
                </div>
                <h4 className="text-sm font-semibold text-foreground line-clamp-1">{asset.title}</h4>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{asset.summary}</p>
                <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1">
                  <HiOutlineClipboardList className="w-3 h-3" />
                  {asset.campaign}
                </p>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── MAIN PAGE ──────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

export default function Page() {
  // Navigation
  const [activeScreen, setActiveScreen] = useState<ScreenType>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Sample Data Toggle
  const [sampleMode, setSampleMode] = useState(false)

  // Campaign Brief Form
  const [topic, setTopic] = useState('')
  const [contentTypes, setContentTypes] = useState<string[]>([])
  const [audience, setAudience] = useState('')
  const [keywords, setKeywords] = useState('')
  const [tone, setTone] = useState('professional')

  // Agent Results
  const [contentLoading, setContentLoading] = useState(false)
  const [graphicsLoading, setGraphicsLoading] = useState(false)
  const [contentResult, setContentResult] = useState<ContentResult | null>(null)
  const [graphicsResult, setGraphicsResult] = useState<GraphicsResult | null>(null)
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([])

  // Graphics Config
  const [graphicTypes, setGraphicTypes] = useState<string[]>([])
  const [dimensions, setDimensions] = useState<string[]>([])
  const [styleNotes, setStyleNotes] = useState('')

  // Campaign History
  const [campaigns, setCampaigns] = useState<Campaign[]>([])

  // Agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Error handling
  const [error, setError] = useState<string | null>(null)

  // ─── Sample data effect ─────────────────────────────────────────────────
  useEffect(() => {
    if (sampleMode) {
      setTopic('AI-Powered SaaS Platform Launch')
      setContentTypes(['Blog Post', 'Social Media', 'Email'])
      setAudience('Enterprise CTOs and IT Directors looking for automation solutions')
      setKeywords('AI SaaS, enterprise automation, workflow AI')
      setTone('professional')
      setContentResult(SAMPLE_CONTENT_RESULT)
      setGraphicsResult(SAMPLE_GRAPHICS_RESULT)
      setGeneratedImages(SAMPLE_IMAGES)
      setGraphicTypes(['Social Media Graphic', 'Ad Creative'])
      setDimensions(['1080x1080', '1200x630'])
      setStyleNotes('Modern tech aesthetic, gradient accents, clean typography')
      setCampaigns(SAMPLE_CAMPAIGNS)
    } else {
      setTopic('')
      setContentTypes([])
      setAudience('')
      setKeywords('')
      setTone('professional')
      setContentResult(null)
      setGraphicsResult(null)
      setGeneratedImages([])
      setGraphicTypes([])
      setDimensions([])
      setStyleNotes('')
      setCampaigns([])
    }
  }, [sampleMode])

  // ─── Generate Content ──────────────────────────────────────────────────
  const handleGenerateContent = useCallback(async () => {
    if (!topic.trim() || contentTypes.length === 0) return

    setError(null)
    setContentLoading(true)
    setActiveAgentId(MARKETING_COORDINATOR_ID)

    const message = `Campaign Brief:
- Topic/Product: ${topic}
- Content Types Requested: ${contentTypes.join(', ')}
- Target Audience: ${audience || 'General audience'}
- Keywords: ${keywords || 'None specified'}
- Tone: ${tone}

Please research SEO opportunities and generate optimized content for the requested content types.`

    try {
      const result: AIAgentResponse = await callAIAgent(message, MARKETING_COORDINATOR_ID)
      setActiveAgentId(null)

      if (result.success) {
        const data = result?.response?.result as ContentResult | undefined
        if (data) {
          setContentResult(data)

          // Add to campaign history
          const newCampaign: Campaign = {
            id: generateId(),
            title: data?.campaign_title ?? topic,
            date: new Date().toISOString().split('T')[0],
            types: contentTypes,
            status: 'completed',
            contentResult: data,
            graphicsResult: null,
            images: [],
            topic,
            audience,
            keywords,
            tone
          }
          setCampaigns(prev => [newCampaign, ...prev])
          setActiveScreen('content-review')
        } else {
          setError('No data returned from the agent. Please try again.')
        }
      } else {
        setError(result?.error ?? 'Failed to generate content. Please try again.')
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.')
      setActiveAgentId(null)
    }

    setContentLoading(false)
  }, [topic, contentTypes, audience, keywords, tone])

  // ─── Regenerate Content ───────────────────────────────────────────────
  const handleRegenerate = useCallback(() => {
    handleGenerateContent()
  }, [handleGenerateContent])

  // ─── Generate Graphics ────────────────────────────────────────────────
  const handleGenerateGraphics = useCallback(async () => {
    if (graphicTypes.length === 0 || dimensions.length === 0) return

    setError(null)
    setGraphicsLoading(true)
    setActiveAgentId(GRAPHICS_GENERATOR_ID)

    const campaignTitle = contentResult?.campaign_title ?? topic ?? 'Marketing Campaign'
    const campaignSummary = contentResult?.campaign_summary ?? ''
    const contentTitle = contentResult?.generated_content?.title ?? ''

    const message = `Campaign: ${campaignTitle}
Content Summary: ${campaignSummary}
Key Messages: ${contentTitle}

Generate the following graphics:
- Types: ${graphicTypes.join(', ')}
- Dimensions: ${dimensions.join(', ')}
- Style Notes: ${styleNotes || 'Professional marketing style'}

Create professional marketing visuals that align with the campaign theme and messaging.`

    try {
      const result: AIAgentResponse = await callAIAgent(message, GRAPHICS_GENERATOR_ID)
      setActiveAgentId(null)

      if (result.success) {
        const data = result?.response?.result as GraphicsResult | undefined
        if (data) {
          setGraphicsResult(data)
        }

        // Extract images from module_outputs at TOP LEVEL
        const artifactFiles = Array.isArray(result?.module_outputs?.artifact_files)
          ? result.module_outputs!.artifact_files!
          : []

        const graphicsArr = Array.isArray(data?.graphics) ? data.graphics : []

        const images: GeneratedImage[] = artifactFiles.map((file, i) => ({
          url: file?.file_url ?? '',
          description: graphicsArr[i]?.description ?? `Generated graphic ${i + 1}`,
          dimensions: graphicsArr[i]?.dimensions ?? (dimensions[0] ?? ''),
          type: graphicsArr[i]?.type ?? (graphicTypes[0] ?? 'Graphic'),
          suggested_use: graphicsArr[i]?.suggested_use ?? ''
        }))

        // If we got graphics metadata but no files, create entries for the metadata
        if (images.length === 0 && graphicsArr.length > 0) {
          graphicsArr.forEach((g) => {
            images.push({
              url: '',
              description: g?.description ?? '',
              dimensions: g?.dimensions ?? '',
              type: g?.type ?? 'Graphic',
              suggested_use: g?.suggested_use ?? ''
            })
          })
        }

        setGeneratedImages(images)

        // Update current campaign in history
        setCampaigns(prev => {
          if (prev.length === 0) return prev
          const updated = [...prev]
          updated[0] = {
            ...updated[0],
            graphicsResult: data ?? null,
            images
          }
          return updated
        })
      } else {
        setError(result?.error ?? 'Failed to generate graphics. Please try again.')
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.')
      setActiveAgentId(null)
    }

    setGraphicsLoading(false)
  }, [graphicTypes, dimensions, styleNotes, contentResult, topic])

  // ─── Load Campaign ────────────────────────────────────────────────────
  const handleLoadCampaign = useCallback((campaign: Campaign) => {
    setTopic(campaign.topic ?? '')
    setAudience(campaign.audience ?? '')
    setKeywords(campaign.keywords ?? '')
    setTone(campaign.tone ?? 'professional')
    setContentTypes(Array.isArray(campaign.types) ? campaign.types : [])
    setContentResult(campaign.contentResult ?? null)
    setGraphicsResult(campaign.graphicsResult ?? null)
    setGeneratedImages(Array.isArray(campaign.images) ? campaign.images : [])
    if (campaign.contentResult) {
      setActiveScreen('content-review')
    }
  }, [])

  return (
    <InlineErrorBoundary>
      <div
        className="min-h-screen flex font-sans"
        style={{
          background: 'linear-gradient(135deg, hsl(30, 50%, 97%) 0%, hsl(20, 45%, 95%) 35%, hsl(40, 40%, 96%) 70%, hsl(15, 35%, 97%) 100%)',
          letterSpacing: '-0.01em',
          lineHeight: '1.55'
        }}
      >
        {/* Sidebar */}
        <Sidebar
          activeScreen={activeScreen}
          setActiveScreen={setActiveScreen}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          activeAgentId={activeAgentId}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Top Bar */}
          <div className="flex items-center justify-between px-6 py-3 border-b border-border/30 bg-white/30 backdrop-blur-sm shrink-0">
            <div className="flex items-center gap-3">
              {activeAgentId && (
                <div className="flex items-center gap-2 text-xs text-primary font-medium">
                  <FiActivity className="w-3.5 h-3.5 animate-pulse" />
                  <span>Agent working...</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">Sample Data</span>
              <button
                onClick={() => setSampleMode(!sampleMode)}
                className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${sampleMode ? 'bg-primary' : 'bg-muted'}`}
                role="switch"
                aria-checked={sampleMode}
              >
                <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${sampleMode ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>

          {/* Screen Content */}
          <div className="flex-1 overflow-y-auto">
            {activeScreen === 'dashboard' && (
              <DashboardScreen
                topic={topic}
                setTopic={setTopic}
                contentTypes={contentTypes}
                setContentTypes={setContentTypes}
                audience={audience}
                setAudience={setAudience}
                keywords={keywords}
                setKeywords={setKeywords}
                tone={tone}
                setTone={setTone}
                contentLoading={contentLoading}
                onGenerate={handleGenerateContent}
                campaigns={campaigns}
                onLoadCampaign={handleLoadCampaign}
                error={error}
              />
            )}

            {activeScreen === 'content-review' && (
              <ContentReviewScreen
                contentResult={contentResult}
                onNavigateGraphics={() => setActiveScreen('graphics-studio')}
                onRegenerate={handleRegenerate}
                contentLoading={contentLoading}
              />
            )}

            {activeScreen === 'graphics-studio' && (
              <GraphicsStudioScreen
                contentResult={contentResult}
                graphicTypes={graphicTypes}
                setGraphicTypes={setGraphicTypes}
                dimensions={dimensions}
                setDimensions={setDimensions}
                styleNotes={styleNotes}
                setStyleNotes={setStyleNotes}
                graphicsLoading={graphicsLoading}
                graphicsResult={graphicsResult}
                generatedImages={generatedImages}
                onGenerate={handleGenerateGraphics}
                error={error}
              />
            )}

            {activeScreen === 'asset-library' && (
              <AssetLibraryScreen
                campaigns={campaigns}
                contentResult={contentResult}
                generatedImages={generatedImages}
              />
            )}
          </div>
        </div>
      </div>
    </InlineErrorBoundary>
  )
}
