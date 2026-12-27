// Static catalogs for the CV Studio: sections, templates, fonts, social
// profiles and phone formats. Add a new section or font here and the editor,
// the toolbar and every export pick it up.

export const CORE_SECTIONS = ['profile', 'experience', 'volunteering', 'education', 'skills', 'languages', 'social'] as const
export const LIST_SECTIONS = [
  'teaching', 'technical', 'certificates', 'conferences', 'publications', 'awards', 'causes',
  'achievements', 'cited', 'freelance', 'interests', 'references', 'softskills',
] as const
export const ALL_SECTIONS = [...CORE_SECTIONS, ...LIST_SECTIONS] as const

export type ListSectionId = (typeof LIST_SECTIONS)[number]
export type SectionId = (typeof ALL_SECTIONS)[number]
export type Column = 'main' | 'side'
export type JobsKey = 'exp' | 'vol'
export type EntryKey = JobsKey | 'edu'

export const isSectionId = (id: string): id is SectionId => (ALL_SECTIONS as readonly string[]).includes(id)
export const isListSection = (id: string): id is ListSectionId => (LIST_SECTIONS as readonly string[]).includes(id)

/** How a section renders. New kinds get a renderer in components/sheet/sections. */
export type SectionKind = 'profile' | 'jobs' | 'education' | 'skills' | 'inline' | 'languages' | 'social' | 'list'

export function sectionKind(id: SectionId): SectionKind {
  if (id === 'experience' || id === 'volunteering') return 'jobs'
  // Technical and soft skills are lists, drawn side by side like a skills line.
  if (id === 'technical' || id === 'softskills') return 'inline'
  if (isListSection(id)) return 'list'
  return id as Exclude<SectionKind, 'jobs' | 'inline' | 'list'>
}

export const jobsKeyOf = (id: SectionId): JobsKey => (id === 'volunteering' ? 'vol' : 'exp')

export const DEFAULT_SECTION_NAMES: Record<SectionId, string> = {
  profile: 'Profile', experience: 'Work Experience', volunteering: 'Volunteer Experience', education: 'Education',
  skills: 'Skills', languages: 'Languages', social: 'Social', teaching: 'Teaching Experience', technical: 'Technical Skills',
  certificates: 'Certificates', conferences: 'Conferences', publications: 'Publications', awards: 'Awards', causes: 'Causes',
  achievements: 'Achievements', cited: 'Cited Publications', freelance: 'Freelance Projects', interests: 'Interests',
  references: 'References', softskills: 'Soft Skills',
}

export const DEFAULT_PLACE: Record<SectionId, Column> = {
  profile: 'main', experience: 'main', volunteering: 'main', education: 'main', skills: 'side', languages: 'side',
  social: 'side', teaching: 'main', technical: 'side', certificates: 'side', conferences: 'side', publications: 'main',
  awards: 'side', causes: 'side', achievements: 'main', cited: 'main', freelance: 'main', interests: 'side',
  references: 'main', softskills: 'side',
}

export const SECTION_ICONS: Record<SectionId, string> = {
  profile: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
  experience: 'M3 8h18v12H3zM9 8V5h6v3M3 13h18',
  volunteering: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z',
  education: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5',
  skills: 'M14 6l4 4-9 9H5v-4zM13 7l4 4',
  languages: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  social: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  teaching: 'M3 4h18v11H3zM12 15v5M8 20h8',
  technical: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13 6l-2 12',
  certificates: 'M6 3h12v14H6zM9 8h6M9 12h4M10 17l-2 4 4-2 4 2-2-4',
  conferences: 'M4 20v-3a4 4 0 014-4h8a4 4 0 014 4v3M12 3a3 3 0 100 6 3 3 0 000-6',
  publications: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM9 8h6',
  awards: 'M7 4h10v5a5 5 0 01-10 0zM12 14v4M8 20h8M7 6H4v2a3 3 0 003 3M17 6h3v2a3 3 0 01-3 3',
  causes: 'M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z',
  achievements: 'M12 3a6 6 0 100 12 6 6 0 000-12zM8.5 14.5L7 21l5-3 5 3-1.5-6.5',
  cited: 'M4 5h16v14H4zM8 9h8M8 13h5',
  freelance: 'M4 20l4-1 11-11-3-3L5 16zM14 7l3 3',
  interests: 'M12 3l3 6 6 .9-4.5 4.2L17.5 21 12 17.8 6.5 21l1-6.9L3 9.9 9 9z',
  references: 'M3 5h18v14H3zM7 10h4M7 14h6M15 9h3v4h-3z',
  softskills: 'M12 3a6 6 0 00-4 10.5V17h8v-3.5A6 6 0 0012 3zM9 20h6',
}

export const TEMPLATES = [
  { id: 'banner', label: 'Banner', desc: 'Grey header with photo', twoColumns: true },
  { id: 'sidebar', label: 'Sidebar', desc: 'Dark side column', twoColumns: true },
  { id: 'classic', label: 'Classic', desc: 'Centred name, ruled headings', twoColumns: false },
] as const
export type TemplateId = (typeof TEMPLATES)[number]['id']

/** Whether a template can lay its sections out in two columns. Classic is always a single column. */
export const supportsTwoColumns = (tpl: TemplateId) => TEMPLATES.find((t) => t.id === tpl)?.twoColumns ?? true

/** Font families map to CSS variables declared by features/resume/fonts.ts. */
export const FONT_CATALOG: { name: string; family: string }[] = [
  { name: 'Ubuntu', family: 'var(--font-cv-ubuntu), system-ui, sans-serif' },
  { name: 'Inter', family: 'var(--font-cv-inter), system-ui, sans-serif' },
  { name: 'Lato', family: 'var(--font-cv-lato), system-ui, sans-serif' },
  { name: 'Roboto', family: 'var(--font-cv-roboto), system-ui, sans-serif' },
  { name: 'Montserrat', family: 'var(--font-cv-montserrat), system-ui, sans-serif' },
  { name: 'Merriweather', family: 'var(--font-cv-merriweather), Georgia, serif' },
  { name: 'Source Serif 4', family: 'var(--font-cv-source-serif), Georgia, serif' },
  { name: 'Raleway', family: 'var(--font-cv-raleway), system-ui, sans-serif' },
  { name: 'Quicksand', family: 'var(--font-cv-quicksand), system-ui, sans-serif' },
  { name: 'Nunito', family: 'var(--font-cv-nunito), system-ui, sans-serif' },
  { name: 'Open Sans', family: 'var(--font-cv-open-sans), system-ui, sans-serif' },
  { name: 'Poppins', family: 'var(--font-cv-poppins), system-ui, sans-serif' },
  { name: 'Playfair Display', family: 'var(--font-cv-playfair), Georgia, serif' },
]
export const ARABIC_FALLBACK = 'var(--font-cv-arabic)'

export type SocialItem = { id: string; label: string; ph: string }
export const SOCIAL_CATALOG: { id: string; name: string; desc: string; items: SocialItem[] }[] = [
  {
    id: 'general', name: 'General', desc: 'General online personal information.',
    items: [
      { id: 'website', label: 'Website', ph: 'yourwebsite.com' },
      { id: 'website2', label: 'Secondary Website', ph: 'yoursecondwebsite.com' },
      { id: 'linkedin', label: 'LinkedIn', ph: 'linkedin.com/in/yourname' },
      { id: 'quora', label: 'Quora', ph: 'quora.com/profile/Your-Name' },
      { id: 'x', label: 'X (Twitter)', ph: 'x.com/yourhandle' },
      { id: 'facebook', label: 'Facebook', ph: 'facebook.com/yourname' },
      { id: 'telegram', label: 'Telegram', ph: 't.me/yourhandle' },
    ],
  },
  {
    id: 'coding', name: 'Coding', desc: 'Social profiles focused on programming.',
    items: [
      { id: 'github', label: 'GitHub', ph: 'github.com/yourname' },
      { id: 'stackoverflow', label: 'Stack Overflow', ph: 'stackoverflow.com/users/your-id' },
      { id: 'codepen', label: 'CodePen', ph: 'codepen.io/yourname' },
      { id: 'leetcode', label: 'LeetCode', ph: 'leetcode.com/yourname' },
      { id: 'codechef', label: 'CodeChef', ph: 'codechef.com/users/yourname' },
    ],
  },
  {
    id: 'creative', name: 'Creative', desc: 'Social profiles focused on showcasing visual art.',
    items: [
      { id: 'instagram', label: 'Instagram', ph: 'instagram.com/yourname' },
      { id: 'medium', label: 'Medium', ph: 'medium.com/@yourname' },
      { id: 'youtube', label: 'YouTube', ph: 'youtube.com/@yourname' },
      { id: 'behance', label: 'Behance', ph: 'behance.net/yourname' },
      { id: 'tiktok', label: 'TikTok', ph: 'tiktok.com/@yourname' },
      { id: 'pinterest', label: 'Pinterest', ph: 'pinterest.com/yourname' },
    ],
  },
]

/** Fields in the Contact Settings "Main" tab. */
export const CONTACT_FIELDS = [
  { key: 'email', label: 'Email', type: 'text' },
  { key: 'phone', label: 'Phone', type: 'tel' },
  { key: 'phone2', label: 'Secondary phone', type: 'tel' },
  { key: 'country', label: 'State', type: 'text' },
  { key: 'city', label: 'City', type: 'text' },
  { key: 'address', label: 'Address', type: 'text' },
  { key: 'dob', label: 'Date of birth', type: 'date' },
] as const
export type ContactKey = (typeof CONTACT_FIELDS)[number]['key']

export const EMPLOYMENT_TYPES = [['full', 'Full-time'], ['part', 'Part-time'], ['contract', 'Contract']] as const
export const WORK_TYPES = [['onsite', 'On-site'], ['hybrid', 'Hybrid'], ['remote', 'Remote']] as const

export const BULLET_STYLES = [
  { id: 'disc', ch: '•', label: 'Bullet' },
  { id: 'dash', ch: '-', label: 'Dash' },
  { id: 'star', ch: '*', label: 'Asterisk' },
  { id: 'arrow', ch: '›', label: 'Arrow' },
  { id: 'square', ch: '▪', label: 'Square' },
  { id: 'custom', ch: 'Aa', label: 'Custom' },
] as const
export type BulletStyle = (typeof BULLET_STYLES)[number]['id']

export type PhoneCountry = { id: string; name: string; dial: string; g: number[]; trunk: string }
export const PHONE_COUNTRIES: PhoneCountry[] = [
  { id: 'US', name: 'United States', dial: '1', g: [3, 3, 4], trunk: '' },
  { id: 'CA', name: 'Canada', dial: '1', g: [3, 3, 4], trunk: '' },
  { id: 'GB', name: 'United Kingdom', dial: '44', g: [4, 6], trunk: '0' },
  { id: 'LB', name: 'Lebanon', dial: '961', g: [2, 3, 3], trunk: '0' },
  { id: 'AE', name: 'United Arab Emirates', dial: '971', g: [2, 3, 4], trunk: '0' },
  { id: 'SA', name: 'Saudi Arabia', dial: '966', g: [2, 3, 4], trunk: '0' },
  { id: 'EG', name: 'Egypt', dial: '20', g: [2, 4, 4], trunk: '0' },
  { id: 'JO', name: 'Jordan', dial: '962', g: [1, 4, 4], trunk: '0' },
  { id: 'SY', name: 'Syria', dial: '963', g: [2, 3, 4], trunk: '0' },
  { id: 'IQ', name: 'Iraq', dial: '964', g: [3, 3, 4], trunk: '0' },
  { id: 'KW', name: 'Kuwait', dial: '965', g: [4, 4], trunk: '' },
  { id: 'QA', name: 'Qatar', dial: '974', g: [4, 4], trunk: '' },
  { id: 'BH', name: 'Bahrain', dial: '973', g: [4, 4], trunk: '' },
  { id: 'OM', name: 'Oman', dial: '968', g: [4, 4], trunk: '' },
  { id: 'TR', name: 'Turkey', dial: '90', g: [3, 3, 2, 2], trunk: '0' },
  { id: 'FR', name: 'France', dial: '33', g: [1, 2, 2, 2, 2], trunk: '0' },
  { id: 'DE', name: 'Germany', dial: '49', g: [3, 4, 4], trunk: '0' },
  { id: 'ES', name: 'Spain', dial: '34', g: [3, 3, 3], trunk: '' },
  { id: 'IT', name: 'Italy', dial: '39', g: [3, 3, 4], trunk: '' },
  { id: 'NL', name: 'Netherlands', dial: '31', g: [1, 4, 4], trunk: '0' },
  { id: 'BE', name: 'Belgium', dial: '32', g: [3, 2, 2, 2], trunk: '0' },
  { id: 'CH', name: 'Switzerland', dial: '41', g: [2, 3, 2, 2], trunk: '0' },
  { id: 'SE', name: 'Sweden', dial: '46', g: [2, 3, 2, 2], trunk: '0' },
  { id: 'NO', name: 'Norway', dial: '47', g: [3, 2, 3], trunk: '' },
  { id: 'DK', name: 'Denmark', dial: '45', g: [2, 2, 2, 2], trunk: '' },
  { id: 'IE', name: 'Ireland', dial: '353', g: [2, 3, 4], trunk: '0' },
  { id: 'PT', name: 'Portugal', dial: '351', g: [3, 3, 3], trunk: '' },
  { id: 'GR', name: 'Greece', dial: '30', g: [3, 3, 4], trunk: '' },
  { id: 'CY', name: 'Cyprus', dial: '357', g: [2, 6], trunk: '' },
  { id: 'PL', name: 'Poland', dial: '48', g: [3, 3, 3], trunk: '' },
  { id: 'RU', name: 'Russia', dial: '7', g: [3, 3, 2, 2], trunk: '8' },
  { id: 'UA', name: 'Ukraine', dial: '380', g: [2, 3, 2, 2], trunk: '0' },
  { id: 'IN', name: 'India', dial: '91', g: [5, 5], trunk: '0' },
  { id: 'PK', name: 'Pakistan', dial: '92', g: [3, 7], trunk: '0' },
  { id: 'CN', name: 'China', dial: '86', g: [3, 4, 4], trunk: '' },
  { id: 'JP', name: 'Japan', dial: '81', g: [2, 4, 4], trunk: '0' },
  { id: 'KR', name: 'South Korea', dial: '82', g: [2, 4, 4], trunk: '0' },
  { id: 'AU', name: 'Australia', dial: '61', g: [3, 3, 3], trunk: '0' },
  { id: 'NZ', name: 'New Zealand', dial: '64', g: [2, 3, 4], trunk: '0' },
  { id: 'BR', name: 'Brazil', dial: '55', g: [2, 5, 4], trunk: '' },
  { id: 'MX', name: 'Mexico', dial: '52', g: [2, 4, 4], trunk: '' },
  { id: 'AR', name: 'Argentina', dial: '54', g: [2, 4, 4], trunk: '' },
  { id: 'ZA', name: 'South Africa', dial: '27', g: [2, 3, 4], trunk: '0' },
  { id: 'NG', name: 'Nigeria', dial: '234', g: [3, 3, 4], trunk: '0' },
  { id: 'KE', name: 'Kenya', dial: '254', g: [3, 3, 3], trunk: '0' },
]
