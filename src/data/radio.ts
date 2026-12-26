/**
 * إذاعات القرآن — بث مباشر عام من qurango.net.
 * الروابط جُرِّبت في 26 ديسمبر 2026 وأعادت audio/mpeg. أي رابط جديد يجب تجربته قبل إضافته.
 */
export interface RadioStation {
  id: string
  name: string
  description: string
  url: string
}

export const RADIO_STATIONS: RadioStation[] = [
  {
    id: 'tarateel',
    name: 'إذاعة الترتيل',
    description: 'تلاوات مرتّلة متتابعة على مدار اليوم',
    url: 'https://qurango.net/radio/tarateel',
  },
  {
    id: 'mix',
    name: 'الإذاعة المنوّعة',
    description: 'مزيج من تلاوات عدد من القرّاء',
    url: 'https://qurango.net/radio/mix',
  },
  {
    id: 'maher',
    name: 'ماهر المعيقلي',
    description: 'تلاوات الشيخ ماهر المعيقلي',
    url: 'https://qurango.net/radio/maher',
  },
  {
    id: 'yasser_aldosari',
    name: 'ياسر الدوسري',
    description: 'تلاوات الشيخ ياسر الدوسري',
    url: 'https://qurango.net/radio/yasser_aldosari',
  },
  {
    id: 'fares_abbad',
    name: 'فارس عباد',
    description: 'تلاوات الشيخ فارس عباد',
    url: 'https://qurango.net/radio/fares_abbad',
  },
]
