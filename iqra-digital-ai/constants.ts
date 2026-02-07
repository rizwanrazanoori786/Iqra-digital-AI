
import { 
  MessageSquare, Image as ImageIcon, FileText, Languages, 
  Mic, Code, Sparkles, UserCircle, BookOpen, PenTool, 
  Briefcase, Mail, Feather, Layout, Search, Music, 
  FileCode, ShieldCheck, Moon, Heart, Coffee, Globe,
  Video, Film, FileCheck, Headphones, Speaker, Download,
  ScanText, FileDigit, Printer, Zap, BrainCircuit, 
  Lightbulb, Calculator, GraduationCap
} from 'lucide-react';
import { Tool, ToolCategory, ToolInput, PricingPlan } from './types';

export const APP_NAME = "Iqra Digital AI";
// Updated Brand Logo
export const APP_LOGO = "https://file.aiquickdraw.com/imgcompressed/img/compressed_865c67a6272395814a2b24958ecbe522.webp";

export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'ur', name: 'Urdu', native: 'اردو' },
  { code: 'ar', name: 'Arabic', native: 'العربية' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'ru', name: 'Russian', native: 'Русский' },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia' },
  { code: 'tr', name: 'Turkish', native: 'Türkçe' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'zh', name: 'Chinese', native: '中文' },
];

// --- PREMIUM VOICE ARTISTS (Mapped to Gemini Voices) ---
export const VOICE_ARTISTS = [
  { id: 'Puck', name: 'Aarav (आरव)', gender: 'Male', style: 'Energetic & Clear', desc: 'Best for storytelling and explaining.' },
  { id: 'Charon', name: 'Vikram (विक्रम)', gender: 'Male', style: 'Deep & Serious', desc: 'Perfect for news, documentaries, and serious tones.' },
  { id: 'Kore', name: 'Sana (सना)', gender: 'Female', style: 'Calm & Soothing', desc: 'Ideal for meditation, poetry, and relaxation.' },
  { id: 'Fenrir', name: 'Kabir (कबीर)', gender: 'Male', style: 'Bold & Strong', desc: 'Great for motivation and confident speeches.' },
  { id: 'Zephyr', name: 'Priya (प्रिया)', gender: 'Female', style: 'Friendly & Soft', desc: 'Best for customer service and casual chat.' },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free Starter',
    price: '₹0',
    features: ['Access to Basic Tools', '5 Daily Credits', 'Standard Speed', 'Community Support'],
    color: 'bg-gray-700'
  },
  {
    id: 'pro',
    name: 'Standard Pro',
    price: '₹30/mo',
    features: ['Access to All Tools', '50 Daily Credits', 'High Quality Images', 'Priority Support', 'No Ads'],
    isPopular: true,
    color: 'bg-emerald-600'
  },
  {
    id: 'max',
    name: 'Ultra Premium',
    price: '₹99/mo',
    features: ['Unlimited Credits', '4K Image Generation', 'Video Generation', 'Text-to-Speech Pro', 'Early Access Features'],
    color: 'bg-gold-500'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    features: ['API Access', 'Dedicated Server', 'Custom Models', '24/7 Phone Support'],
    color: 'bg-indigo-600'
  }
];

// Reusable Inputs
const styleInput: ToolInput = { name: 'style', label: 'Style', type: 'select', options: ['Realistic', 'Cinematic', 'Anime', '3D Render', 'Islamic Art', 'Oil Painting', 'Cyberpunk'], defaultValue: 'Realistic' };
const qualityInput: ToolInput = { name: 'quality', label: 'Quality', type: 'select', options: ['Standard', 'HD', 'Ultra 4K'], defaultValue: 'HD' };
const ratioInput: ToolInput = { name: 'ratio', label: 'Aspect Ratio', type: 'select', options: ['1:1 (Square)', '16:9 (Landscape)', '9:16 (Portrait)'], defaultValue: '1:1 (Square)' };
const languageInput: ToolInput = { name: 'language', label: 'Output Language', type: 'select', options: LANGUAGES.map(l => l.name), defaultValue: 'Hindi' };

export const TOOLS: Tool[] = [
  // --- PRIME SUITE (NEW API TOOLS) ---
  {
    id: 'prime-writer',
    name: 'Prime Blog Writer',
    description: 'Generate comprehensive, SEO-friendly articles using the Prime API.',
    icon: Feather,
    category: ToolCategory.PRIME_SUITE,
    route: '/tool/prime-writer',
    outputType: 'text',
    isNew: true,
    inputs: [
      { name: 'topic', label: 'Article Topic', type: 'text', placeholder: 'e.g., Future of AI in 2025' },
      { name: 'tone', label: 'Tone', type: 'select', options: ['Professional', 'Casual', 'Witty', 'Academic'], defaultValue: 'Professional' },
      languageInput
    ]
  },
  {
    id: 'prime-logic',
    name: 'Logic & Math Solver',
    description: 'Solve complex logical problems and math equations step-by-step.',
    icon: BrainCircuit,
    category: ToolCategory.PRIME_SUITE,
    route: '/tool/prime-logic',
    outputType: 'text',
    isNew: true,
    inputs: [
      { name: 'problem', label: 'Problem Statement', type: 'textarea', placeholder: 'Paste math problem or logical riddle here...' }
    ]
  },
  {
    id: 'prime-idea',
    name: 'Startup Idea Gen',
    description: 'Brainstorm unique business ideas and validation strategies.',
    icon: Lightbulb,
    category: ToolCategory.PRIME_SUITE,
    route: '/tool/prime-idea',
    outputType: 'text',
    isNew: true,
    inputs: [
      { name: 'industry', label: 'Industry / Niche', type: 'text', placeholder: 'e.g., Sustainable Fashion' },
      { name: 'budget', label: 'Initial Budget', type: 'select', options: ['Low ($0-$100)', 'Medium ($1k-$10k)', 'High ($50k+)'], defaultValue: 'Low ($0-$100)' }
    ]
  },
  {
    id: 'prime-academic',
    name: 'Academic Researcher',
    description: 'Summarize topics and provide academic references.',
    icon: GraduationCap,
    category: ToolCategory.PRIME_SUITE,
    route: '/tool/prime-academic',
    outputType: 'text',
    isNew: true,
    inputs: [
      { name: 'subject', label: 'Research Subject', type: 'textarea', placeholder: 'e.g., Impact of climate change on agriculture...' },
      languageInput
    ]
  },
  {
    id: 'prime-email',
    name: 'Pro Email Drafter',
    description: 'Write persuasive and professional emails instantly.',
    icon: Mail,
    category: ToolCategory.PRIME_SUITE,
    route: '/tool/prime-email',
    outputType: 'text',
    isNew: true,
    inputs: [
      { name: 'recipient', label: 'Recipient Name', type: 'text', placeholder: 'e.g., Hiring Manager' },
      { name: 'purpose', label: 'Purpose of Email', type: 'textarea', placeholder: 'Asking for a job application update...' }
    ]
  },

  // --- ISLAMIC AI ---
  {
    id: 'islamic-assistant',
    name: 'Quran & Hadith Assistant',
    description: 'Get guidance based on Quran and authentic Hadith sources.',
    icon: BookOpen,
    category: ToolCategory.ISLAMIC,
    route: '/tool/islamic-assistant',
    outputType: 'text',
    inputs: [
      { name: 'query', label: 'Your Question', type: 'textarea', placeholder: 'Ask about a verse, hadith, or topic...' },
      languageInput
    ]
  },
  {
    id: 'islamic-dua',
    name: 'Dua Generator',
    description: 'Generate specific Duas for different life situations.',
    icon: Heart,
    category: ToolCategory.ISLAMIC,
    route: '/tool/islamic-dua',
    outputType: 'text',
    inputs: [
      { name: 'situation', label: 'Situation / Need', type: 'text', placeholder: 'e.g., For exams, anxiety, travel...' },
      languageInput
    ]
  },
  {
    id: 'islamic-reminder',
    name: 'Islamic Reminder',
    description: 'Create beautiful Islamic reminders for social media text.',
    icon: Moon,
    category: ToolCategory.ISLAMIC,
    route: '/tool/islamic-reminder',
    outputType: 'text',
    inputs: [
      { name: 'topic', label: 'Topic', type: 'text', placeholder: 'e.g., Patience, Gratitude' },
      languageInput
    ]
  },

  // --- IMAGE & MEDIA ---
  {
    id: 'image-gen',
    name: 'Text to Image',
    description: 'Turn text into stunning high-quality images.',
    icon: ImageIcon,
    category: ToolCategory.GENERATION,
    route: '/tool/image-gen',
    isPremium: true,
    outputType: 'image',
    inputs: [
      { name: 'prompt', label: 'Image Description', type: 'textarea', placeholder: 'A futuristic city of gold and emerald...' },
      styleInput,
      qualityInput,
      ratioInput
    ]
  },
  {
    id: 'image-to-text',
    name: 'Image to Text (OCR)',
    description: 'Extract text from images/scanned documents instantly.',
    icon: ScanText,
    category: ToolCategory.GENERATION,
    route: '/tool/image-to-text',
    outputType: 'text',
    inputs: [
      { name: 'image', label: 'Upload Image', type: 'file', accept: 'image/*' },
      languageInput
    ]
  },
  {
    id: 'image-to-image',
    name: 'Image to Image',
    description: 'Transform existing images into new styles.',
    icon: Sparkles,
    category: ToolCategory.GENERATION,
    route: '/tool/image-to-image',
    isPremium: true,
    outputType: 'image',
    inputs: [
      { name: 'source', label: 'Upload Source Image', type: 'file', accept: 'image/*' },
      { name: 'prompt', label: 'Modification Prompt', type: 'textarea', placeholder: 'Make it look like a cartoon...' },
      { name: 'strength', label: 'Transformation Strength', type: 'slider', min: 0, max: 100, defaultValue: 75 }
    ]
  },
  {
    id: '3d-cartoon',
    name: '3D Cartoon Generator',
    description: 'Create Pixar-style 3D characters.',
    icon: UserCircle,
    category: ToolCategory.GENERATION,
    route: '/tool/3d-cartoon',
    outputType: 'image',
    inputs: [
      { name: 'character', label: 'Character Description', type: 'textarea', placeholder: 'A cute cat wearing glasses...' },
    ]
  },

  // --- VIDEO ---
  {
    id: 'text-to-video',
    name: 'Text to Video',
    description: 'Generate short video clips from text prompts.',
    icon: Video,
    category: ToolCategory.VIDEO,
    route: '/tool/text-to-video',
    isPremium: true,
    outputType: 'video',
    inputs: [
      { name: 'prompt', label: 'Scene Description', type: 'textarea', placeholder: 'A drone shot of a mountain range...' },
      { name: 'duration', label: 'Duration (Seconds)', type: 'slider', min: 3, max: 15, defaultValue: 5 },
      styleInput
    ]
  },
  {
    id: 'image-to-video',
    name: 'Image to Video',
    description: 'Animate static images into motion video.',
    icon: Film,
    category: ToolCategory.VIDEO,
    route: '/tool/image-to-video',
    isPremium: true,
    outputType: 'video',
    inputs: [
      { name: 'image', label: 'Upload Image', type: 'file', accept: 'image/*' },
      { name: 'motion', label: 'Motion Amount', type: 'slider', min: 1, max: 10, defaultValue: 5 }
    ]
  },

  // --- AUDIO ---
  {
    id: 'text-to-voice',
    name: 'AI Text to Voice (Studio)',
    description: 'Generate ultra-realistic Human-like speech.',
    icon: Speaker,
    category: ToolCategory.AUDIO,
    route: '/tool/text-to-voice',
    outputType: 'audio',
    inputs: [
      { name: 'text', label: 'Text to Speak', type: 'textarea', placeholder: 'Enter text here...' },
      // Language and Voice are handled dynamically in the component now for better "Real Voice" support
    ]
  },
  {
    id: 'text-to-music',
    name: 'Text to Music',
    description: 'Compose background music from mood descriptions.',
    icon: Music,
    category: ToolCategory.AUDIO,
    route: '/tool/text-to-music',
    isPremium: true,
    outputType: 'audio',
    inputs: [
      { name: 'mood', label: 'Mood / Genre', type: 'text', placeholder: 'Lo-fi hip hop beat for studying...' },
      { name: 'duration', label: 'Duration (Seconds)', type: 'slider', min: 10, max: 60, defaultValue: 30 }
    ]
  },
  {
    id: 'speech-to-text',
    name: 'Speech to Text',
    description: 'Transcribe audio files to text accurately.',
    icon: Mic,
    category: ToolCategory.AUDIO,
    route: '/tool/speech-to-text',
    outputType: 'text',
    inputs: [
      { name: 'audio', label: 'Upload Audio File', type: 'file', accept: 'audio/*' },
      languageInput
    ]
  },

  // --- PDF & DOCS (UPDATED SMART TOOLS) ---
  {
    id: 'smart-pdf-gen',
    name: 'Universal PDF Generator',
    description: 'Convert Images, Text, Audio or Video ideas into professional PDFs using PDFLayer API.',
    icon: FileDigit,
    category: ToolCategory.PDF,
    route: '/tool/smart-pdf-gen',
    outputType: 'pdf',
    inputs: [
      { name: 'title', label: 'Document Title', type: 'text', placeholder: 'e.g. Annual Report 2024' },
      { name: 'inputType', label: 'Input Source', type: 'select', options: ['Text / Instructions', 'Image (Receipt/Doc)', 'Audio Note (Voice)', 'Video Description'], defaultValue: 'Text / Instructions' },
      { name: 'content', label: 'Instructions / Content Text', type: 'textarea', placeholder: 'Describe the PDF you want to create (e.g. "Create a professional invoice for Web Design services...")' },
      { name: 'style', label: 'Document Style', type: 'select', options: ['Professional Report', 'Invoice / Bill', 'Product Catalogue', 'Academic Paper', 'Meeting Minutes', 'Creative Story'], defaultValue: 'Professional Report' },
      { name: 'numPages', label: 'Number of Pages', type: 'select', options: ['1 Page', '2 Pages', '3 Pages', '4 Pages', '5+ Pages'], defaultValue: '1 Page' },
      { name: 'pageSize', label: 'Page Size', type: 'select', options: ['A4', 'Letter', 'Legal', 'A3', 'A5'], defaultValue: 'A4' },
      { name: 'orientation', label: 'Orientation', type: 'select', options: ['Portrait', 'Landscape'], defaultValue: 'Portrait' },
      languageInput
    ]
  },
  {
    id: 'pdf-summary',
    name: 'PDF Summarizer',
    description: 'Extract key points from PDF documents.',
    icon: FileCheck,
    category: ToolCategory.PDF,
    route: '/tool/pdf-summary',
    outputType: 'text',
    inputs: [
      { name: 'file', label: 'Upload PDF', type: 'file', accept: '.pdf' },
      { name: 'length', label: 'Summary Length', type: 'select', options: ['Short', 'Medium', 'Detailed'], defaultValue: 'Medium' }
    ]
  },
  {
    id: 'pdf-to-text',
    name: 'PDF to Text',
    description: 'Extract editable text from PDF files.',
    icon: FileText,
    category: ToolCategory.PDF,
    route: '/tool/pdf-to-text',
    outputType: 'text',
    inputs: [
      { name: 'file', label: 'Upload PDF', type: 'file', accept: '.pdf' }
    ]
  },

  // --- UTILITY ---
  {
    id: 'translator',
    name: 'Multi-Translator',
    description: 'Translate text accurately between languages.',
    icon: Languages,
    category: ToolCategory.UTILITY,
    route: '/tool/translator',
    outputType: 'text',
    inputs: [
      { name: 'text', label: 'Text to Translate', type: 'textarea', placeholder: 'Paste text here...' },
      { name: 'target_lang', label: 'Target Language', type: 'select', options: LANGUAGES.map(l => l.name), defaultValue: 'English' }
    ]
  },
  {
    id: 'resume-builder',
    name: 'Resume Builder',
    description: 'Create professional bullet points for your CV.',
    icon: UserCircle,
    category: ToolCategory.UTILITY,
    route: '/tool/resume-builder',
    outputType: 'text',
    inputs: [
      { name: 'role', label: 'Job Role', type: 'text', placeholder: 'e.g., Senior Software Engineer' },
      { name: 'experience', label: 'Key Experience / Skills', type: 'textarea', placeholder: 'e.g., React, Node.js, Team Leadership...' }
    ]
  },
  
  // --- CODING ---
  {
    id: 'code-gen',
    name: 'Code Generator',
    description: 'Generate clean code in any language.',
    icon: Code,
    category: ToolCategory.CODING,
    route: '/tool/code-gen',
    outputType: 'code',
    inputs: [
      { name: 'description', label: 'Functionality', type: 'textarea', placeholder: 'A React component for a Navbar...' },
      { name: 'language', label: 'Language', type: 'select', options: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'Go', 'HTML/CSS'], defaultValue: 'Python' }
    ]
  }
];
