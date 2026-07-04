import { Mail, Phone, MapPin, Globe, Github, Linkedin, ExternalLink } from 'lucide-react';

export default function ResumePreview({ resume }) {
  const { personalInfo, summary, experience, education, projects, skills, certificates, theme, templateId } = resume;

  // Determine fonts
  const fontClass = 
    theme.font === 'serif' ? 'font-serif' : 
    theme.font === 'mono' ? 'font-mono' : 'font-sans';

  // Determine sizing
  const sizeClasses = {
    title: theme.fontSize === 'sm' ? 'text-lg' : theme.fontSize === 'lg' ? 'text-2xl' : 'text-xl',
    subtitle: theme.fontSize === 'sm' ? 'text-xs font-bold' : theme.fontSize === 'lg' ? 'text-sm font-bold' : 'text-xs font-bold',
    body: theme.fontSize === 'sm' ? 'text-[10px]' : theme.fontSize === 'lg' ? 'text-xs' : 'text-[11px]',
    heading: theme.fontSize === 'sm' ? 'text-xs' : theme.fontSize === 'lg' ? 'text-sm' : 'text-xs'
  };

  // Determine padding margins
  const marginClass = 
    theme.margins === 'narrow' ? 'p-6' : 
    theme.margins === 'wide' ? 'p-12' : 'p-9';

  // Determine content spacing
  const spacingClass = 
    theme.spacing === 'compact' ? 'space-y-1.5' : 
    theme.spacing === 'relaxed' ? 'space-y-3.5' : 'space-y-2.5';

  // Section divider colors
  const sectionBorderColor = templateId === 'dark' ? 'border-slate-700' : 'border-slate-200';

  // Social link helpers
  const getSocialIcon = (platform) => {
    switch (platform.toLowerCase()) {
      case 'github': return <Github className="w-3 h-3 inline mr-1" />;
      case 'linkedin': return <Linkedin className="w-3 h-3 inline mr-1" />;
      default: return <Globe className="w-3 h-3 inline mr-1" />;
    }
  };

  // ==========================================
  // RENDER SECTIONS DYNAMICALLY
  // ==========================================
  const renderSummarySection = () => {
    if (!summary) return null;
    return (
      <div className={`space-y-1.5 ${fontClass}`}>
        <h3 className={`font-bold uppercase tracking-wider ${sizeClasses.heading}`} style={{ color: templateId === 'dark' ? '#38bdf8' : theme.primaryColor }}>
          Career Summary
        </h3>
        <div className={`h-[1px] w-full bg-slate-200 mb-2 ${sectionBorderColor}`} />
        <p className={`${sizeClasses.body} leading-relaxed text-slate-600 ${templateId === 'dark' ? 'text-slate-300' : ''}`}>
          {summary}
        </p>
      </div>
    );
  };

  const renderExperienceSection = () => {
    if (!experience || experience.length === 0) return null;
    return (
      <div className={`space-y-2.5 ${fontClass}`}>
        <h3 className={`font-bold uppercase tracking-wider ${sizeClasses.heading}`} style={{ color: templateId === 'dark' ? '#38bdf8' : theme.primaryColor }}>
          Work History
        </h3>
        <div className={`h-[1px] w-full bg-slate-200 mb-2 ${sectionBorderColor}`} />
        <div className={spacingClass}>
          {experience.map((exp) => (
            <div key={exp.id} className="space-y-1">
              <div className="flex justify-between items-start">
                <div>
                  <span className={`font-bold ${sizeClasses.body} text-slate-800 ${templateId === 'dark' ? 'text-slate-100' : ''}`}>
                    {exp.position}
                  </span>
                  <span className={`text-slate-400 font-medium ${sizeClasses.body} ml-1`}>
                    | {exp.company}
                  </span>
                </div>
                <span className={`text-slate-400 font-mono text-[9px] ${templateId === 'dark' ? 'text-slate-400' : ''}`}>
                  {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                </span>
              </div>
              <ul className={`list-disc pl-4 ${sizeClasses.body} text-slate-600 ${templateId === 'dark' ? 'text-slate-300' : ''} space-y-0.5 leading-relaxed`}>
                {exp.description.map((bullet, idx) => (
                  bullet.trim() && <li key={idx}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderEducationSection = () => {
    if (!education || education.length === 0) return null;
    return (
      <div className={`space-y-2 ${fontClass}`}>
        <h3 className={`font-bold uppercase tracking-wider ${sizeClasses.heading}`} style={{ color: templateId === 'dark' ? '#38bdf8' : theme.primaryColor }}>
          Education
        </h3>
        <div className={`h-[1px] w-full bg-slate-200 mb-2 ${sectionBorderColor}`} />
        <div className={spacingClass}>
          {education.map((edu) => (
            <div key={edu.id} className="flex justify-between items-start">
              <div className="space-y-0.5">
                <div className={`font-bold ${sizeClasses.body} text-slate-800 ${templateId === 'dark' ? 'text-slate-100' : ''}`}>
                  {edu.institution}
                </div>
                <div className={`${sizeClasses.body} text-slate-500`}>
                  {edu.degree} in {edu.studyField} {edu.score && `| ${edu.score}`}
                </div>
              </div>
              <span className={`text-slate-400 font-mono text-[9px]`}>
                {edu.startDate} - {edu.endDate}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderProjectsSection = () => {
    if (!projects || projects.length === 0) return null;
    return (
      <div className={`space-y-2 ${fontClass}`}>
        <h3 className={`font-bold uppercase tracking-wider ${sizeClasses.heading}`} style={{ color: templateId === 'dark' ? '#38bdf8' : theme.primaryColor }}>
          Key Projects
        </h3>
        <div className={`h-[1px] w-full bg-slate-200 mb-2 ${sectionBorderColor}`} />
        <div className={spacingClass}>
          {projects.map((proj) => (
            <div key={proj.id} className="space-y-0.5">
              <div className="flex justify-between items-start">
                <span className={`font-bold ${sizeClasses.body} text-slate-800 ${templateId === 'dark' ? 'text-slate-100' : ''}`}>
                  {proj.name}
                  {proj.link && (
                    <a href={proj.link} target="_blank" rel="noreferrer" className="inline-block ml-1 text-slate-400 hover:text-blue-500">
                      <ExternalLink className="w-2.5 h-2.5 inline" />
                    </a>
                  )}
                </span>
                <span className={`text-[9px] text-slate-400 font-mono`}>
                  {proj.technologies.slice(0, 3).join(', ')}
                </span>
              </div>
              <p className={`${sizeClasses.body} text-slate-600 ${templateId === 'dark' ? 'text-slate-300' : ''} leading-relaxed`}>
                {proj.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderSkillsSection = () => {
    if (!skills || skills.length === 0) return null;
    return (
      <div className={`space-y-2 ${fontClass}`}>
        <h3 className={`font-bold uppercase tracking-wider ${sizeClasses.heading}`} style={{ color: templateId === 'dark' ? '#38bdf8' : theme.primaryColor }}>
          Skills & Expertises
        </h3>
        <div className={`h-[1px] w-full bg-slate-200 mb-2 ${sectionBorderColor}`} />
        
        {templateId === 'developer' ? (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {skills.map((skill) => (
              <span 
                key={skill.id} 
                className="px-2 py-0.5 rounded border border-slate-200 font-mono text-[9px] font-semibold flex items-center gap-1 bg-slate-50 text-slate-700"
              >
                {skill.name}
                <span className="text-[7px] text-blue-500 bg-blue-50 px-1 rounded uppercase">{skill.level}</span>
              </span>
            ))}
          </div>
        ) : (
          <div className={`grid grid-cols-3 sm:grid-cols-4 gap-2 ${sizeClasses.body} text-slate-600 ${templateId === 'dark' ? 'text-slate-300' : ''}`}>
            {skills.map((skill) => (
              <div key={skill.id} className="flex items-center gap-1">
                <div className="w-1 h-1 rounded-full bg-blue-500" />
                <span className="font-semibold">{skill.name}</span>
                <span className="text-[8px] text-slate-400 font-normal">({skill.level})</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderCertificatesSection = () => {
    if (!certificates || certificates.length === 0) return null;
    return (
      <div className={`space-y-2 ${fontClass}`}>
        <h3 className={`font-bold uppercase tracking-wider ${sizeClasses.heading}`} style={{ color: templateId === 'dark' ? '#38bdf8' : theme.primaryColor }}>
          Certifications
        </h3>
        <div className={`h-[1px] w-full bg-slate-200 mb-2 ${sectionBorderColor}`} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {certificates.map((cert) => (
            <div key={cert.id} className="flex justify-between items-start">
              <div>
                <span className={`font-bold ${sizeClasses.body} text-slate-800 ${templateId === 'dark' ? 'text-slate-100' : ''}`}>{cert.name}</span>
                <div className={`text-[10px] text-slate-400`}>{cert.issuer}</div>
              </div>
              <span className="text-[9px] text-slate-400 font-mono">{cert.date}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ==========================================
  // TEMPLATE 1: CREATIVE DUAL COLUMN LAYOUT
  // ==========================================
  if (templateId === 'creative') {
    return (
      <div 
        className={`w-[794px] min-h-[1123px] bg-white font-sans flex text-slate-800 shadow-xl overflow-hidden print:shadow-none print:w-full`} 
        id="resume-pdf-sheet"
      >
        {/* Sidebar (1/3 width) */}
        <div className="w-[260px] bg-slate-50 border-r border-slate-200/50 p-7 flex flex-col gap-6 shrink-0 font-sans">
          {/* Header Info */}
          <div className="space-y-3.5">
            <div className="space-y-1">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 leading-tight">
                {personalInfo.fullName}
              </h1>
              <p className="text-xs font-bold text-blue-600 uppercase tracking-wide">
                {personalInfo.jobTitle}
              </p>
            </div>

            {/* Contacts list */}
            <div className="space-y-2.5 text-[10px] text-slate-500 font-medium">
              {personalInfo.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{personalInfo.email}</span>
                </div>
              )}
              {personalInfo.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{personalInfo.phone}</span>
                </div>
              )}
              {personalInfo.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{personalInfo.location}</span>
                </div>
              )}
              {personalInfo.website && (
                <div className="flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{personalInfo.website}</span>
                </div>
              )}

              {/* Social links */}
              {personalInfo.socialLinks.map((link, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  {getSocialIcon(link.platform)}
                  <span className="truncate">{link.url.replace(/^https?:\/\//, '')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar Skills details */}
          {skills && skills.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1.5">
                Skills
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((s) => (
                  <span key={s.id} className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[9px] font-semibold text-slate-700">
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Certifications Sidebar */}
          {certificates && certificates.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1.5">
                Certifications
              </h3>
              <div className="space-y-2.5">
                {certificates.map((c) => (
                  <div key={c.id} className="space-y-0.5">
                    <span className="font-bold text-[10px] text-slate-800 leading-normal block">{c.name}</span>
                    <span className="text-[8px] text-slate-400 block">{c.issuer} ({c.date})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right side content (2/3 width) */}
        <div className="flex-1 p-8 space-y-7 flex flex-col justify-start">
          {renderSummarySection()}
          {renderExperienceSection()}
          {renderEducationSection()}
          {renderProjectsSection()}
        </div>
      </div>
    );
  }

  // ==========================================
  // TEMPLATE 2: PREMIUM DEEP SPACE DARK LAYOUT
  // ==========================================
  if (templateId === 'dark') {
    return (
      <div 
        className={`w-[794px] min-h-[1123px] bg-slate-900 text-slate-200 ${marginClass} flex flex-col gap-6 shadow-xl overflow-hidden print:shadow-none print:w-full`}
        id="resume-pdf-sheet"
      >
        {/* Core Header Card */}
        <div className="border-b border-slate-800 pb-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-white">{personalInfo.fullName}</h1>
            <p className="text-sm font-bold text-sky-400 uppercase tracking-widest">{personalInfo.jobTitle}</p>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10px] text-slate-400 font-mono">
            {personalInfo.email && <div>✉ {personalInfo.email}</div>}
            {personalInfo.phone && <div>☎ {personalInfo.phone}</div>}
            {personalInfo.location && <div>📍 {personalInfo.location}</div>}
            {personalInfo.website && <div>🌐 {personalInfo.website.replace(/^https?:\/\//, '')}</div>}
          </div>
        </div>

        {/* Dark body block */}
        <div className="space-y-6 flex-1">
          {renderSummarySection()}
          {renderExperienceSection()}
          {renderEducationSection()}
          {renderProjectsSection()}
          {renderSkillsSection()}
        </div>
      </div>
    );
  }

  // ==========================================
  // TEMPLATE 3: STANDARD HIGH ACCURACY GOOGLE / AMAZON STYLE
  // ==========================================
  return (
    <div 
      className={`w-[794px] min-h-[1123px] bg-white text-slate-900 ${fontClass} ${marginClass} flex flex-col gap-6 shadow-xl overflow-hidden print:shadow-none print:w-full`}
      id="resume-pdf-sheet"
    >
      {/* Standard Header */}
      <div className="text-center space-y-2 border-b-2 border-slate-100 pb-5">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 leading-none">
          {personalInfo.fullName}
        </h1>
        {personalInfo.jobTitle && (
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.primaryColor }}>
            {personalInfo.jobTitle}
          </p>
        )}

        {/* Contact Strip */}
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[10px] text-slate-500 font-medium">
          {personalInfo.email && (
            <span className="flex items-center gap-1">
              <Mail className="w-3 h-3 text-slate-400" />
              {personalInfo.email}
            </span>
          )}
          {personalInfo.phone && (
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3 text-slate-400" />
              {personalInfo.phone}
            </span>
          )}
          {personalInfo.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400" />
              {personalInfo.location}
            </span>
          )}
          {personalInfo.website && (
            <span className="flex items-center gap-1">
              <Globe className="w-3 h-3 text-slate-400" />
              {personalInfo.website.replace(/^https?:\/\//, '')}
            </span>
          )}
        </div>
      </div>

      {/* Main Standard Sections Stack */}
      <div className="flex-1 space-y-5">
        {renderSummarySection()}
        {renderExperienceSection()}
        {renderEducationSection()}
        {renderProjectsSection()}
        {renderSkillsSection()}
        {renderCertificatesSection()}
      </div>
    </div>
  );
}
