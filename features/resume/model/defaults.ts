import { CvDocumentSchema, type CvDocument, type Education, type Job } from '../schema'

export const uid = () => 'i' + Date.now().toString(36) + Math.floor(Math.random() * 10000)

export const newJob = (): Job => ({
  id: uid(), role: '', company: '', start: '', end: '', current: false, hideEnd: false, hideMonth: false, desc: '', listTitle: 'Achievements / Tasks',
  bullets: '', contactName: '', contactInfo: '', location: '', state: '', country: '', workType: '', empType: '', dates: '',
})

export const newEducation = (): Education => ({
  id: uid(), degree: '', school: '', gpa: '', start: '', end: '', current: false, hideEnd: false, hideMonth: false, dates: '',
})

const SAMPLE_CONTENT = {
  name: 'Alex Morgan', title: 'Product Designer', email: 'alex.morgan@example.com',
  phone: '+1 512 555 0142', phoneCc: 'US', phoneNat: '5125550142', location: 'Austin, TX', site: 'alexmorgan.design',
  summary: 'Product designer who turns messy problems into simple, well-built interfaces. Comfortable working from research through to shipped code with engineers and researchers.',
  exp: [
    { id: 'e1', role: 'Senior Product Designer', company: 'Northwind Software', start: '2022-03', end: '', current: true,
      desc: 'Lead design for the onboarding and billing flows across web and mobile.', listTitle: 'Achievements',
      bullets: 'Run weekly usability sessions and share findings with the team\nBuilt a shared component library used by four product squads' },
    { id: 'e2', role: 'Product Designer', company: 'Brightside Labs', start: '2019-06', end: '2022-02', current: false,
      desc: 'Designed mobile and web features from first sketch to launch.', listTitle: 'Tasks',
      bullets: 'Partnered with engineers to simplify checkout\nMaintained the design handoff process' },
  ],
  vol: [
    { id: 'v1', role: 'Mentor', company: 'Community Design Club', start: '2021-01', end: '', current: true,
      desc: 'Mentor early-career designers through portfolio reviews.', listTitle: 'Tasks',
      bullets: 'Run monthly critique sessions\nHelp members prepare for interviews' },
  ],
  edu: [{ id: 'd1', degree: 'BA, Interaction Design', school: 'State University', start: '2015-09', end: '2019-05' }],
  lists: {
    technical: 'Figma\nPrototyping\nDesign systems\nHTML and CSS',
    softskills: 'User research\nWorkshop facilitation\nCommunication',
  },
  langs: 'English — Native\nSpanish — Professional',
  soc: { linkedin: { on: true, url: 'linkedin.com/in/alexmorgan' }, github: { on: true, url: 'github.com/alexmorgan' } },
}

/** A filled-in example CV with default settings. */
export const sampleDocument = (): CvDocument =>
  CvDocumentSchema.parse({
    content: SAMPLE_CONTENT,
    // The classic template shows plain bullets, with no "Tasks" or "Achievements" titles.
    settings: { labels: false },
    // One column, education first, like the classic template.
    layout: { cols: 1, order: ['profile', 'education', 'experience', 'volunteering', 'technical', 'softskills', 'skills', 'languages', 'social'] },
  })

/** Sample content, keeping the person's layout and settings. */
export const withSampleContent = (prev: CvDocument): CvDocument => ({
  ...prev,
  content: sampleDocument().content,
  layout: { ...prev.layout, off: null },
})

/** Empty content, keeping the person's layout and settings. */
export const withBlankContent = (prev: CvDocument): CvDocument => ({
  ...prev,
  content: CvDocumentSchema.parse({ content: { exp: [newJob()], edu: [newEducation()] } }).content,
  layout: { ...prev.layout, off: { volunteering: true, skills: true, technical: false, softskills: false, languages: true, social: true } },
})
