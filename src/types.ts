export interface SocialLink {
  platform: string;
  url: string;
}

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  avatarUrl: string;
  socialLinks: SocialLink[];
}

export interface WorkExperience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string[]; // List of bullet points
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  studyField: string;
  startDate: string;
  endDate: string;
  score: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  link: string;
}

export interface Skill {
  id: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Expert';
  category: string;
}

export interface Language {
  id: string;
  name: string;
  level: string; // e.g. Native, Fluent, Professional, Conversational
}

export interface Certificate {
  id: string;
  name: string;
  issuer: string;
  date: string;
  link: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  date: string;
}

export interface Internship {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface CustomSection {
  id: string;
  title: string;
  content: string;
}

export interface ResumeTheme {
  primaryColor: string;
  secondaryColor: string;
  font: 'sans' | 'serif' | 'mono';
  fontSize: 'sm' | 'md' | 'lg';
  spacing: 'compact' | 'normal' | 'relaxed';
  margins: 'narrow' | 'normal' | 'wide';
  sectionOrder: string[];
}

export interface Resume {
  id: string;
  userId: string;
  title: string;
  templateId: string; // 'minimal' | 'professional' | 'creative' | 'developer' | 'google' | 'amazon' | 'dark' | 'gradient'
  updatedAt: string;
  personalInfo: PersonalInfo;
  summary: string;
  experience: WorkExperience[];
  education: Education[];
  projects: Project[];
  skills: Skill[];
  languages: Language[];
  certificates: Certificate[];
  achievements: Achievement[];
  internships: Internship[];
  customSections: CustomSection[];
  theme: ResumeTheme;
  atsScore?: number;
  atsFeedback?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  subscription: 'free' | 'pro' | 'enterprise';
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userEmail: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface ATSAnalysis {
  score: number;
  matchingPercentage: number;
  keywordDensity: { keyword: string; count: number; density: number }[];
  missingKeywords: string[];
  improvements: string[];
}
