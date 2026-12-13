import { z } from 'zod'

interface SettingField { key: string, label: string, value: string, type?: 'textarea' | 'image' }

const field = (key: string, label: string, value = '', type?: SettingField['type']): SettingField => ({ key, label, value, type })

export const settingGroups: { title: string, fields: SettingField[] }[] = [
  { title: 'عمومی و سئو', fields: [
    field('siteName', 'نام سایت', 'درخت توت'),
    field('seoTitle', 'عنوان سئو', 'درخت توت | روستایی با ریشه‌هایی از تاریخ'),
    field('seoDescription', 'توضیح سئو', 'معرفی روستای درخت توت؛ تاریخچه، بزرگان، طبیعت، شجره‌نامه سه‌بعدی و اخبار روستایی در دل خراسان.', 'textarea'),
    field('ogImage', 'تصویر اشتراک‌گذاری', '', 'image')
  ] },
  { title: 'بالای صفحه', fields: [
    field('heroKicker', 'سرتیتر', 'خراسانِ من، تُتِ من'),
    field('heroTitle', 'تیتر', 'درخت توت'),
    field('heroSubtitle', 'زیرتیتر', 'روستایی با ریشه‌هایی از تاریخ، شاخه‌هایی از مهربانی'),
    field('heroImage', 'تصویر پس‌زمینه', '', 'image')
  ] },
  { title: 'درباره روستا', fields: [
    field('aboutTitle', 'تیتر', 'روستایی که توت، اسمِ اوست'),
    field('aboutText1', 'پاراگراف اول', 'در دامنه‌ای خاکی‌رنگ، جایی که باد بوته‌های توت را نوازش می‌کند، روستای درخت توت نزدیک به چهارصد سال است نفس می‌کشد. اینجا قنات آب می‌دهد، توت سایه، و مردمِ آن صفا.', 'textarea'),
    field('aboutText2', 'پاراگراف دوم', 'از دیرباز اهالی با کرم ابریشم و نخِ تازه‌ای که از توت بیرون می‌آید زندگی کرده‌اند؛ همان نخی که روایت‌شان را به شجره‌نامه‌ای بزرگ تبدیل کرده است.', 'textarea'),
    field('aboutImage1', 'تصویر اول', '', 'image'),
    field('aboutImage2', 'تصویر دوم', '', 'image'),
    field('aboutImage3', 'تصویر سوم', '', 'image')
  ] },
  { title: 'تیتر بخش‌ها', fields: [
    field('galleryTitle', 'گالری', 'روستا را با چشمِ اهلش ببینید'),
    field('galleryText', 'متن گالری', 'اسکرول کنید تا روستا آرام‌آرام ورق بخورد؛ از توتستان‌ها تا سرای ابریشم.', 'textarea'),
    field('historyTitle', 'تاریخچه', 'تنه‌ی زمان، سال‌به‌سال'),
    field('historyText', 'متن تاریخچه', 'با هر حلقه از تنه‌ی این درخت، رویدادی از زندگی روستا؛ از دو برادری که نخستین نهال را کاشتند تا امروز.', 'textarea'),
    field('traditionsTitle', 'سنت‌ها', 'هرچه از توت برمی‌آید'),
    field('traditionsText', 'متن سنت‌ها', 'نخی که به ابریشم می‌رسد، توتی که به شربت بدل می‌شود، و آیینی که هر سال روستا را جوان می‌کند.', 'textarea'),
    field('newsTitle', 'اخبار', 'از دلِ کوچه‌ها'),
    field('eldersTitle', 'بزرگان', 'سایه‌ی این توت‌ها'),
    field('treeTitle', 'شجره‌نامه', 'درختِ خانواده‌ها، شبانه و روشن'),
    field('treeText', 'متن شجره‌نامه', 'پنج نسل، دو خانواده، یک ریشه. در نمای سه‌بعدی شجره‌نامه بچرخید، افراد را پیدا کنید و مسیر تبارشان را روشن ببینید.', 'textarea')
  ] },
  { title: 'تماس و پاورقی', fields: [
    field('contactTitle', 'تیتر تماس', 'هر که آمد، مهمان است'),
    field('contactText', 'متن تماس', 'برای پیشنهاد، خاطره یا خبرِ تازه، پیام بگذارید؛ اهالی می‌شنوند.', 'textarea'),
    field('address', 'نشانی', 'خراسان رضوی، شهرستان تربت حیدریه، روستای درخت توت، ساختمان شورای روستا'),
    field('phone', 'تلفن'),
    field('email', 'ایمیل', 'salam@derakhtetoot.ir'),
    field('hours', 'ساعت کاری', 'شنبه تا پنجشنبه، ۸ صبح تا ۲ بعدازظهر'),
    field('mapUrl', 'لینک نقشه'),
    field('telegram', 'لینک تلگرام'),
    field('instagram', 'لینک اینستاگرام'),
    field('whatsapp', 'لینک واتساپ'),
    field('footerText', 'متن پاورقی', 'روستایی کوچک با مردمانی بزرگ؛ این وب‌گاه با همت اهالی ساخته شده تا خاطره، تاریخ و آدم‌های این خاک را برای نسل‌های بعد نگه دارد.', 'textarea')
  ] }
]

export const defaultSettings: Record<string, string> = Object.fromEntries(
  settingGroups.flatMap(g => g.fields).map(f => [f.key, f.value])
)

export const settingsSchema = z.record(z.string(), z.string().trim().max(2000))