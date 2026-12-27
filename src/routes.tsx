import type { ReactElement } from 'react'
import type { LucideIcon } from 'lucide-react'
import { BookOpen, Bookmark, HandHeart, Heart, Library, Mic2, MoonStar, Radio, ScrollText, Search, Sparkles, Settings as SettingsIcon } from 'lucide-react'
import { lazyWithRetry } from './lib/lazy'

// كل صفحة في حزمة مستقلة: الصفحة الرئيسية تتحمّل أولًا، والباقي عند الطلب
import Home from './pages/Home'
const Quran = lazyWithRetry(() => import('./pages/Quran'))
const Tafsir = lazyWithRetry(() => import('./pages/Tafsir'))
const Adhkar = lazyWithRetry(() => import('./pages/Adhkar'))
const RadioPage = lazyWithRetry(() => import('./pages/Radio'))
const SearchPage = lazyWithRetry(() => import('./pages/Search'))
const Favorites = lazyWithRetry(() => import('./pages/Favorites'))
const Hadith = lazyWithRetry(() => import('./pages/Hadith'))
const Sira = lazyWithRetry(() => import('./pages/Sira'))
const LibraryPage = lazyWithRetry(() => import('./pages/Library'))
const Sadaqa = lazyWithRetry(() => import('./pages/Sadaqa'))
const Khatma = lazyWithRetry(() => import('./pages/Khatma'))
const Reciters = lazyWithRetry(() => import('./pages/Reciters'))
const Sources = lazyWithRetry(() => import('./pages/Sources'))
const Settings = lazyWithRetry(() => import('./pages/Settings'))

export interface RouteItem {
  path: string
  label: string
  description: string
  icon: LucideIcon
  element: ReactElement
  inNav: boolean
  inFooter: boolean
  status: 'ready' | 'planned'
}

/**
 * مصدر الحقيقة الوحيد للمسارات. أي صفحة جديدة تُضاف هنا، فيظهر رابطها في
 * الهيدر أو التذييل تلقائيًا، ويصل إليها الراوتر.
 */
export const ALL_ROUTES: RouteItem[] = [
  {
    path: '/',
    label: 'الرئيسية',
    description: 'آية اليوم، وذكر اليوم، وأقسام المنصة.',
    icon: Sparkles,
    element: <Home />,
    inNav: false,
    inFooter: false,
    status: 'ready',
  },
  {
    path: '/quran',
    label: 'المصحف',
    description: '١١٤ سورة بالنص العثماني، وتلاوة آية بآية.',
    icon: BookOpen,
    element: <Quran />,
    inNav: true,
    inFooter: true,
    status: 'ready',
  },
  {
    path: '/tafsir',
    label: 'التفسير',
    description: 'تفسير الميسر لكل آية.',
    icon: ScrollText,
    element: <Tafsir />,
    inNav: true,
    inFooter: true,
    status: 'ready',
  },
  {
    path: '/adhkar',
    label: 'الأذكار',
    description: 'أذكار الصباح والمساء والصلاة والنوم، وأدعية.',
    icon: MoonStar,
    element: <Adhkar />,
    inNav: true,
    inFooter: true,
    status: 'ready',
  },
  {
    path: '/radio',
    label: 'الراديو',
    description: 'بث مباشر لإذاعات القرآن.',
    icon: Radio,
    element: <RadioPage />,
    inNav: true,
    inFooter: true,
    status: 'ready',
  },
  {
    path: '/reciters',
    label: 'القرّاء',
    description: 'كل قرّاء mp3quran مع الاستماع والتحميل.',
    icon: Mic2,
    element: <Reciters />,
    inNav: true,
    inFooter: true,
    status: 'ready',
  },
  {
    path: '/favorites',
    label: 'المفضلة',
    description: 'الآيات والأذكار المحفوظة.',
    icon: Heart,
    element: <Favorites />,
    inNav: true,
    inFooter: true,
    status: 'ready',
  },
  {
    path: '/search',
    label: 'البحث',
    description: 'بحث شامل في المصحف والتفسير والأذكار.',
    icon: Search,
    element: <SearchPage />,
    inNav: false,
    inFooter: true,
    status: 'ready',
  },
  {
    path: '/hadith',
    label: 'الأحاديث',
    description: '',
    icon: Bookmark,
    element: <Hadith />,
    inNav: true,
    inFooter: true,
    status: 'ready',
  },
  {
    path: '/sira',
    label: 'السيرة',
    description: 'محطات السيرة النبوية بمصادرها.',
    icon: ScrollText,
    element: <Sira />,
    inNav: false,
    inFooter: true,
    status: 'planned',
  },
  {
    path: '/library',
    label: 'المكتبة',
    description: 'كتب مختارة متاحة للقراءة.',
    icon: Library,
    element: <LibraryPage />,
    inNav: false,
    inFooter: true,
    status: 'planned',
  },
  {
    path: '/khatma',
    label: 'خطة الختمة',
    description: 'وتيرة يومية وتقدّم نحو الختمة.',
    icon: Bookmark,
    element: <Khatma />,
    inNav: true,
    inFooter: true,
    status: 'ready',
  },
  {
    path: '/settings',
    label: 'الإعدادات',
    description: 'المظهر وحجم خط المصحف والقارئ الافتراضي وطريقة حساب المواقيت.',
    icon: SettingsIcon,
    element: <Settings />,
    inNav: false,
    inFooter: true,
    status: 'ready',
  },
  {
    path: '/sources',
    label: 'المصادر',
    description: 'مصادر كل محتوى الموقع وتراخيصه.',
    icon: Library,
    element: <Sources />,
    inNav: false,
    inFooter: true,
    status: 'ready',
  },
  {
    path: '/sadaqa',
    label: 'صدقة على روح',
    description: 'يعمل الموقع باسم من تحب.',
    icon: HandHeart,
    element: <Sadaqa />,
    inNav: true,
    inFooter: true,
    status: 'ready',
  },
]

export const NAV_ROUTES = ALL_ROUTES.filter((route) => route.inNav)
export const FOOTER_ROUTES = ALL_ROUTES.filter((route) => route.inFooter)
