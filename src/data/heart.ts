/**
 * «كيف حال قلبك اليوم؟» — لكل حال آيات مرشّحة وكلمات بحث عن ذكر مناسب.
 * الآيات تُقرأ من بيانات المصحف المحلية بمرجعها (سورة/آية)، والأذكار من بيانات حصن المسلم،
 * والتفسير من تفسير الميسر المحلي. لا نصوص دينية مكتوبة هنا: مراجع فقط.
 */
export interface HeartState {
  id: string
  label: string
  /** اسم أيقونة lucide (واحدة لكل حال) */
  icon: string
  /** مراجع آيات، تُعرض كلها بعد التأكد من صلاحيتها */
  ayahRefs: { surah: number; ayah: number }[]
  /** كلمات تُبحث في نص الأذكار لاختيار الذكر المناسب */
  dhikrKeywords: string[]
}

export const HEART_STATES: HeartState[] = [
  {
    id: 'anxious',
    label: 'قلق',
    icon: 'CloudRain',
    ayahRefs: [{ surah: 13, ayah: 28 }, { surah: 65, ayah: 3 }, { surah: 2, ayah: 286 }, { surah: 3, ayah: 173 }, { surah: 9, ayah: 51 }],
    dhikrKeywords: ['الهم', 'الكرب', 'حسبي'],
  },
  {
    id: 'sad',
    label: 'حزين',
    icon: 'CloudDrizzle',
    ayahRefs: [{ surah: 9, ayah: 40 }, { surah: 3, ayah: 139 }, { surah: 94, ayah: 5 }, { surah: 94, ayah: 6 }, { surah: 12, ayah: 86 }, { surah: 2, ayah: 156 }],
    dhikrKeywords: ['الكرب', 'الحزن', 'الهم'],
  },
  {
    id: 'afraid',
    label: 'خايف',
    icon: 'Shield',
    ayahRefs: [{ surah: 41, ayah: 30 }, { surah: 10, ayah: 62 }, { surah: 20, ayah: 46 }, { surah: 3, ayah: 173 }, { surah: 65, ayah: 3 }],
    dhikrKeywords: ['الخوف', 'الأمن', 'حسبي'],
  },
  {
    id: 'lost',
    label: 'تايه',
    icon: 'Compass',
    ayahRefs: [{ surah: 2, ayah: 186 }, { surah: 40, ayah: 60 }, { surah: 93, ayah: 7 }, { surah: 29, ayah: 69 }, { surah: 42, ayah: 52 }],
    dhikrKeywords: ['استصعب', 'الاستخارة', 'الهداية'],
  },
  {
    id: 'grateful',
    label: 'ممتن',
    icon: 'Heart',
    ayahRefs: [{ surah: 14, ayah: 7 }, { surah: 2, ayah: 152 }, { surah: 16, ayah: 18 }, { surah: 31, ayah: 12 }, { surah: 27, ayah: 19 }],
    dhikrKeywords: ['الحمد', 'الشكر'],
  },
  {
    id: 'angry',
    label: 'غاضب',
    icon: 'Flame',
    ayahRefs: [{ surah: 3, ayah: 134 }, { surah: 42, ayah: 37 }, { surah: 41, ayah: 34 }, { surah: 7, ayah: 199 }, { surah: 24, ayah: 22 }],
    dhikrKeywords: ['الغضب', 'الكظم', 'الاستعاذة'],
  },
  {
    id: 'lonely',
    label: 'وحيد',
    icon: 'UserRound',
    ayahRefs: [{ surah: 2, ayah: 186 }, { surah: 50, ayah: 16 }, { surah: 57, ayah: 4 }, { surah: 9, ayah: 40 }, { surah: 93, ayah: 3 }],
    dhikrKeywords: ['الوحدة', 'القرب', 'الأنس'],
  },
  {
    id: 'tired',
    label: 'تعبان',
    icon: 'BatteryLow',
    ayahRefs: [{ surah: 94, ayah: 5 }, { surah: 94, ayah: 6 }, { surah: 2, ayah: 286 }, { surah: 65, ayah: 7 }, { surah: 3, ayah: 146 }],
    dhikrKeywords: ['العجز', 'الهم', 'التوكل'],
  },
  {
    id: 'happy',
    label: 'فرحان',
    icon: 'Sun',
    ayahRefs: [{ surah: 10, ayah: 58 }, { surah: 27, ayah: 19 }, { surah: 3, ayah: 170 }, { surah: 9, ayah: 21 }],
    dhikrKeywords: ['الحمد', 'الفرح'],
  },
  {
    id: 'patience',
    label: 'صبر',
    icon: 'Hourglass',
    ayahRefs: [{ surah: 2, ayah: 153 }, { surah: 3, ayah: 200 }, { surah: 2, ayah: 155 }, { surah: 2, ayah: 156 }, { surah: 39, ayah: 10 }],
    dhikrKeywords: ['الصبر', 'الاحتساب'],
  },
  {
    id: 'hope',
    label: 'رجاء',
    icon: 'Sunrise',
    ayahRefs: [{ surah: 39, ayah: 53 }, { surah: 12, ayah: 87 }, { surah: 2, ayah: 218 }, { surah: 94, ayah: 5 }, { surah: 15, ayah: 56 }],
    dhikrKeywords: ['الرجاء', 'الرحمة', 'الاستغفار'],
  },
  {
    id: 'forgiveness',
    label: 'مغفرة',
    icon: 'Eraser',
    ayahRefs: [{ surah: 39, ayah: 53 }, { surah: 3, ayah: 135 }, { surah: 71, ayah: 10 }, { surah: 11, ayah: 90 }, { surah: 2, ayah: 222 }],
    dhikrKeywords: ['الاستغفار', 'التوبة'],
  },
  {
    id: 'peace',
    label: 'طمأنينة',
    icon: 'Moon',
    ayahRefs: [{ surah: 13, ayah: 28 }, { surah: 48, ayah: 4 }, { surah: 6, ayah: 17 }, { surah: 89, ayah: 27 }, { surah: 39, ayah: 53 }],
    dhikrKeywords: ['الهم', 'الكرب', 'الاستغفار'],
  },
  {
    id: 'thanks',
    label: 'شكر',
    icon: 'Sparkles',
    ayahRefs: [{ surah: 14, ayah: 7 }, { surah: 2, ayah: 172 }, { surah: 16, ayah: 18 }, { surah: 31, ayah: 12 }, { surah: 54, ayah: 35 }],
    dhikrKeywords: ['الحمد', 'الشكر'],
  },
  {
    id: 'guidance',
    label: 'هداية',
    icon: 'MapPin',
    ayahRefs: [{ surah: 1, ayah: 6 }, { surah: 42, ayah: 52 }, { surah: 29, ayah: 69 }, { surah: 2, ayah: 186 }, { surah: 18, ayah: 10 }],
    dhikrKeywords: ['الهداية', 'الاستخارة'],
  },
  {
    id: 'strength',
    label: 'قوة',
    icon: 'Dumbbell',
    ayahRefs: [{ surah: 8, ayah: 65 }, { surah: 47, ayah: 7 }, { surah: 3, ayah: 200 }, { surah: 41, ayah: 30 }, { surah: 22, ayah: 40 }],
    dhikrKeywords: ['القوة', 'التوكل', 'حسبي'],
  },
  {
    id: 'provision',
    label: 'رزق',
    icon: 'Wheat',
    ayahRefs: [{ surah: 11, ayah: 6 }, { surah: 65, ayah: 3 }, { surah: 51, ayah: 58 }, { surah: 29, ayah: 60 }, { surah: 62, ayah: 10 }],
    dhikrKeywords: ['الرزق', 'التوكل'],
  },
]
