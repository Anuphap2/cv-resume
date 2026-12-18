import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import LandingScreen from './components/LandingScreen';
import { defaultResumeData, defaultCVData, defaultPortfolioData } from './data/defaultData';
import { removeStudentAttachment } from './utils/studentCvAttachments';

const appTheme = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: '#F1F2F4',
      paper: '#FFFFFF',
    },
    primary: {
      main: '#0F5C4D',
      dark: '#0B473B',
      light: '#EBF3F1',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#14171C',
      contrastText: '#FFFFFF',
    },
    success: {
      main: '#166534',
    },
    warning: {
      main: '#9A5B13',
    },
    error: {
      main: '#B42318',
    },
    divider: '#E2E5E9',
    text: {
      primary: '#14171C',
      secondary: '#5C6675',
    },
  },
  shape: {
    borderRadius: 10,
  },
  typography: {
    fontFamily: "'Anuphan Variable', 'Anuphan', ui-sans-serif, system-ui, sans-serif",
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  components: {
    MuiTextField: {
      defaultProps: {
        size: 'small',
      },
      styleOverrides: {
        root: {
          '& .MuiInputLabel-root': {
            color: '#5C6675',
            '&.Mui-focused': {
              color: '#0F5C4D',
            },
          },
          '& .MuiOutlinedInput-root': {
            borderRadius: '10px',
            backgroundColor: '#FBFBFC',
            transition: 'background-color 150ms ease, border-color 150ms ease, box-shadow 150ms ease',
            '& fieldset': {
              borderColor: '#D5DAE0',
              borderWidth: '1px',
            },
            '&:hover': {
              backgroundColor: '#FFFFFF',
            },
            '&:hover fieldset': {
              borderColor: '#B8C0CA',
            },
            '&.Mui-focused': {
              backgroundColor: '#FFFFFF',
              boxShadow: '0 0 0 3px rgba(15, 92, 77, 0.12)',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#0F5C4D',
              borderWidth: '1.5px',
            },
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: '10px',
          backgroundColor: '#FBFBFC',
          transition: 'background-color 150ms ease, border-color 150ms ease, box-shadow 150ms ease',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#D5DAE0',
            borderWidth: '1px',
          },
          '&:hover': {
            backgroundColor: '#FFFFFF',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#B8C0CA',
          },
          '&.Mui-focused': {
            backgroundColor: '#FFFFFF',
            boxShadow: '0 0 0 3px rgba(15, 92, 77, 0.12)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#0F5C4D',
            borderWidth: '1.5px',
          },
        },
      },
    },
    MuiSelect: {
      defaultProps: {
        size: 'small',
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: '10px',
          textTransform: 'none',
          fontWeight: 600,
          boxShadow: 'none',
          minHeight: 40,
          '&:hover': {
            boxShadow: 'none',
          },
        },
        containedPrimary: {
          backgroundColor: '#0F5C4D',
          color: '#FFFFFF',
          '&:hover': {
            backgroundColor: '#0B473B',
          },
        },
        outlined: {
          borderColor: '#D5DAE0',
          color: '#14171C',
          '&:hover': {
            borderColor: '#B8C0CA',
            backgroundColor: '#F7F8FA',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: '16px',
          border: '1px solid #E2E5E9',
          boxShadow: '0 20px 48px -16px rgba(20, 23, 28, 0.18)',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: '12px',
          border: '1px solid #E2E5E9',
          boxShadow: '0 12px 32px -12px rgba(20, 23, 28, 0.14)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: '999px',
          fontWeight: 600,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: '10px',
        },
      },
    },
  },
});

const FormWizard = lazy(() => import('./components/FormWizard'));
const StudentInternshipWizard = lazy(() => import('./components/StudentInternshipWizard'));

const DRAFT_STORAGE_KEY = 'cv-resume-local-draft-v1';
const LEGACY_DRAFT_BACKUP_KEY = 'cv-resume-local-draft-v1-backup';
const DOCUMENT_DRAFT_STORAGE_KEYS = {
  resume: 'cv-resume-resume-draft-v1',
  cv: 'cv-resume-cv-draft-v1',
  portfolio: 'cv-resume-portfolio-draft-v1',
};
const STUDENT_DRAFT_STORAGE_KEY = 'cv-resume-student-internship-draft-v1';

const migrateLegacyDraft = () => {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return;

    const saved = JSON.parse(raw);
    const targetKey = DOCUMENT_DRAFT_STORAGE_KEYS[saved?.type];
    if (!targetKey) return;

    if (!localStorage.getItem(targetKey)) {
      localStorage.setItem(targetKey, raw);
    } else if (!localStorage.getItem(LEGACY_DRAFT_BACKUP_KEY)) {
      localStorage.setItem(LEGACY_DRAFT_BACKUP_KEY, raw);
    }
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (error) {
    console.warn('Legacy draft could not be migrated:', error);
  }
};

const defaultStudentInternshipData = () => ({
  personal: {
    fullName: '', studentId: '', age: '', nickname: '', nationality: '', religion: '',
    permanentAddress: '', currentAddress: '', phone: '', email: '', lineId: '',
    hobbies: '', photoUrl: '',
  },
  education: {
    highSchool: '', highSchoolYear: '', highSchoolDistrict: '', highSchoolProvince: '', highSchoolPlan: '', university: '', faculty: '', major: '',
    yearLevel: '', gpa: '',
  },
  activities: [{ id: crypto.randomUUID(), title: '', details: '', year: '' }],
  skills: [{ id: crypto.randomUUID(), name: '', evidence: '' }],
  references: [
    { id: 'advisor', name: '', relationship: '', phone: '', address: '' },
    { id: 'guardian', name: '', relationship: '', phone: '', address: '' },
  ],
  attachments: { thaiTranscript: null, englishTranscript: null, certificates: [] },
});

const readStudentDraft = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STUDENT_DRAFT_STORAGE_KEY) || 'null');
    return saved && typeof saved === 'object' ? { ...defaultStudentInternshipData(), ...saved } : defaultStudentInternshipData();
  } catch {
    return defaultStudentInternshipData();
  }
};

const createDocumentDraft = (data, activeVersion = 'th') => ({
  versions: { th: structuredClone(data), en: structuredClone(data) },
  activeVersion,
});

const readVersionedDraft = (type, fallback) => {
  try {
    migrateLegacyDraft();
    const saved = JSON.parse(localStorage.getItem(DOCUMENT_DRAFT_STORAGE_KEYS[type]) || 'null');
    if (saved?.type !== type) return createDocumentDraft(fallback);

    const thaiData = saved.versions?.th || saved.data || fallback;
    const englishData = saved.versions?.en || saved.data || thaiData;
    return {
      versions: {
        th: structuredClone(thaiData),
        en: structuredClone(englishData),
      },
      activeVersion: saved.activeVersion === 'en' ? 'en' : 'th',
    };
  } catch {
    return createDocumentDraft(fallback);
  }
};

const readDraft = (type, fallback) => {
  try {
    migrateLegacyDraft();
    const saved = JSON.parse(localStorage.getItem(DOCUMENT_DRAFT_STORAGE_KEYS[type]) || 'null');
    return saved?.type === type && saved.data ? saved.data : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
};

const hasText = (value) => typeof value === 'string' && value.trim().length > 0;

const hasAnyText = (obj, ignoreKeys = []) => {
  if (!obj || typeof obj !== 'object') return false;
  return Object.entries(obj).some(([key, value]) => !ignoreKeys.includes(key) && hasText(value));
};

const hasListContent = (list, fields, predicate) => (
  Array.isArray(list) && list.some((item) => (
    item && typeof item === 'object' && (
      fields.some((field) => hasText(item[field])) || (predicate ? predicate(item) : false)
    )
  ))
);

const hasResumeContent = (data) => {
  if (!data || typeof data !== 'object') return false;
  return Boolean(
    hasAnyText(data.personalInfo) ||
    hasText(data.summary) ||
    hasText(data.targetRole) ||
    hasText(data.jobDescription) ||
    hasListContent(data.experience, ['company', 'position', 'startDate', 'endDate', 'description'], (item) => item.current === true) ||
    hasListContent(data.education, ['institution', 'degree', 'field', 'startDate', 'endDate', 'gpa']) ||
    hasListContent(data.skills, ['items', 'evidence']) ||
    hasListContent(data.certifications, ['name', 'issuer', 'date', 'url']) ||
    hasListContent(data.languages, ['language']) ||
    hasListContent(data.projects, ['name', 'description', 'technologies', 'url']) ||
    hasListContent(data.customSections, ['title', 'heading', 'content', 'details'])
  );
};

const hasCVContent = (data) => {
  if (!data || typeof data !== 'object') return false;
  return Boolean(
    hasAnyText(data.personalInfo) ||
    hasText(data.profile) ||
    hasListContent(data.education, ['institution', 'degree', 'field', 'startDate', 'endDate', 'thesis', 'advisor', 'gpa']) ||
    hasListContent(data.experience, ['organization', 'company', 'position', 'startDate', 'endDate', 'description'], (item) => item.current === true) ||
    hasListContent(data.publications, ['title', 'authors', 'journal', 'year', 'doi']) ||
    hasListContent(data.research, ['title', 'role', 'institution', 'startDate', 'endDate', 'description']) ||
    hasListContent(data.certifications, ['name', 'issuer', 'date', 'url']) ||
    hasListContent(data.languages, ['language']) ||
    hasListContent(data.teaching, ['course', 'institution', 'role', 'period']) ||
    hasListContent(data.awards, ['title', 'organization', 'year', 'description']) ||
    hasListContent(data.customSections, ['title', 'heading', 'content', 'details'])
  );
};

const hasPortfolioContent = (data) => {
  if (!data || typeof data !== 'object') return false;
  const skills = Array.isArray(data.skills) ? data.skills : [];
  const defaultSkills = defaultPortfolioData.skills;
  const skillsEdited = skills.length !== defaultSkills.length || skills.some((skill, index) => {
    const fallback = defaultSkills[index];
    if (!fallback) return hasText(skill?.category) || hasText(skill?.items) || hasText(skill?.evidence);
    return (
      (skill?.category || '') !== fallback.category ||
      (skill?.items || '') !== fallback.items ||
      hasText(skill?.evidence)
    );
  });
  return Boolean(
    hasAnyText(data.personalInfo) ||
    skillsEdited ||
    hasListContent(data.projects, ['name', 'description', 'technologies', 'url']) ||
    hasListContent(data.experience, ['company', 'position', 'startDate', 'endDate', 'description'], (item) => item.current === true)
  );
};

const hasStudentContent = (data) => {
  if (!data || typeof data !== 'object') return false;
  const attachments = data.attachments || {};
  return Boolean(
    hasAnyText(data.personal) ||
    hasAnyText(data.education) ||
    hasListContent(data.activities, ['title', 'details', 'year']) ||
    hasListContent(data.skills, ['name', 'evidence']) ||
    hasListContent(data.references, ['name', 'relationship', 'phone', 'address']) ||
    attachments.thaiTranscript?.id ||
    attachments.englishTranscript?.id ||
    (Array.isArray(attachments.certificates) && attachments.certificates.length > 0)
  );
};

const readStoredJson = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const readDraftStatus = () => {
  const resumeSaved = readStoredJson(DOCUMENT_DRAFT_STORAGE_KEYS.resume);
  const cvSaved = readStoredJson(DOCUMENT_DRAFT_STORAGE_KEYS.cv);
  const portfolioSaved = readStoredJson(DOCUMENT_DRAFT_STORAGE_KEYS.portfolio);
  const studentSaved = readStoredJson(STUDENT_DRAFT_STORAGE_KEY);

  const hasResume = Boolean(
    resumeSaved?.type === 'resume' && (
      hasResumeContent(resumeSaved.versions?.th) ||
      hasResumeContent(resumeSaved.versions?.en) ||
      hasResumeContent(resumeSaved.data)
    )
  );
  const hasCv = Boolean(
    cvSaved?.type === 'cv' && (
      hasCVContent(cvSaved.versions?.th) ||
      hasCVContent(cvSaved.versions?.en) ||
      hasCVContent(cvSaved.data)
    )
  );
  const hasPortfolio = Boolean(
    portfolioSaved?.type === 'portfolio' && hasPortfolioContent(portfolioSaved.data)
  );
  const hasStudent = Boolean(studentSaved && hasStudentContent(studentSaved));

  return {
    resume: hasResume,
    cv: hasCv,
    portfolio: hasPortfolio,
    student: hasStudent,
    studentInternship: hasStudent,
  };
};

export default function App() {
  const [docType, setDocType] = useState(null); // Existing document modes and the isolated student internship workflow.
  const [resumeDraft, setResumeDraft] = useState(() => readVersionedDraft('resume', defaultResumeData));
  const [cvDraft, setCVDraft] = useState(() => readVersionedDraft('cv', defaultCVData));
  const [portfolioData, setPortfolioData] = useState(() => readDraft('portfolio', defaultPortfolioData));
  const [studentData, setStudentData] = useState(readStudentDraft);

  const updateActiveVersion = (setDraft) => (nextData) => {
    setDraft((previous) => {
      const currentVersion = previous.activeVersion;
      const currentData = previous.versions[currentVersion];
      const value = typeof nextData === 'function' ? nextData(currentData) : nextData;
      return { ...previous, versions: { ...previous.versions, [currentVersion]: value } };
    });
  };

  const setResumeData = updateActiveVersion(setResumeDraft);
  const setCVData = updateActiveVersion(setCVDraft);

  const handleSelect = (type) => {
    setDocType(type);
  };

  const handleBack = () => {
    setDocType(null);
  };

  // Drafts stay in this browser only while the user is working. They are never sent to a server.
  useEffect(() => {
    if (!docType) return;
    try {
      if (docType === 'studentInternship') {
        localStorage.setItem(STUDENT_DRAFT_STORAGE_KEY, JSON.stringify(studentData));
      } else if (docType === 'resume') {
        localStorage.setItem(DOCUMENT_DRAFT_STORAGE_KEYS.resume, JSON.stringify({ type: docType, ...resumeDraft }));
      } else if (docType === 'cv') {
        localStorage.setItem(DOCUMENT_DRAFT_STORAGE_KEYS.cv, JSON.stringify({ type: docType, ...cvDraft }));
      } else {
        localStorage.setItem(DOCUMENT_DRAFT_STORAGE_KEYS.portfolio, JSON.stringify({ type: docType, data: getData() }));
      }
    } catch (error) {
      console.warn('Local draft could not be saved:', error);
    }
  }, [docType, resumeDraft, cvDraft, portfolioData, studentData]);

  const handleGenerated = () => {
    // Keep the current draft and stay in the builder after download so users can
    // make another version without entering the same information again.
  };

  const handleReset = () => {
    if (docType === 'studentInternship') {
      const attachments = studentData.attachments || {};
      const ids = [attachments.thaiTranscript?.id, attachments.englishTranscript?.id, ...(attachments.certificates || []).map((item) => item.id)].filter(Boolean);
      Promise.all(ids.map(removeStudentAttachment)).catch((error) => console.warn('Student attachment cleanup failed:', error));
      try { localStorage.removeItem(STUDENT_DRAFT_STORAGE_KEY); } catch { /* Keep in-memory reset available. */ }
      setStudentData(defaultStudentInternshipData());
      setDocType(null);
      return;
    }
    try {
      localStorage.removeItem(DOCUMENT_DRAFT_STORAGE_KEYS[docType]);
    } catch {
      // Ignore storage errors and still reset the in-memory form.
    }
    if (docType === 'resume') setResumeDraft(createDocumentDraft(defaultResumeData));
    if (docType === 'cv') setCVDraft(createDocumentDraft(defaultCVData));
    if (docType === 'portfolio') setPortfolioData(structuredClone(defaultPortfolioData));
    setDocType(null);
  };

  const getData = () => {
    if (docType === 'resume') return resumeDraft.versions[resumeDraft.activeVersion];
    if (docType === 'portfolio') return portfolioData;
    if (docType === 'studentInternship') return studentData;
    return cvDraft.versions[cvDraft.activeVersion];
  };

  const getDataSetter = () => {
    if (docType === 'resume') return setResumeData;
    if (docType === 'portfolio') return setPortfolioData;
    if (docType === 'studentInternship') return setStudentData;
    return setCVData;
  };

  const getDocumentVersion = () => docType === 'resume' ? resumeDraft.activeVersion : cvDraft.activeVersion;
  const setDocumentVersion = (version) => {
    if (docType === 'resume') setResumeDraft((previous) => ({ ...previous, activeVersion: version }));
    if (docType === 'cv') setCVDraft((previous) => ({ ...previous, activeVersion: version }));
  };
  const copyDocumentVersion = (targetVersion, sourceData) => {
    if (targetVersion !== 'th' && targetVersion !== 'en') return;
    const setDraft = docType === 'resume' ? setResumeDraft : setCVDraft;
    setDraft((previous) => ({
      ...previous,
      versions: { ...previous.versions, [targetVersion]: structuredClone(sourceData) },
    }));
  };

  const draftStatus = useMemo(
    () => (docType ? { resume: false, cv: false, portfolio: false, student: false, studentInternship: false } : readDraftStatus()),
    [docType, resumeDraft, cvDraft, portfolioData, studentData],
  );

  const content = !docType ? (
    <LandingScreen onSelect={handleSelect} draftStatus={draftStatus} />
  ) : (
      docType === 'studentInternship' ? (
        <Suspense fallback={<div className="editor-loading" role="status">Loading editor…</div>}>
          <StudentInternshipWizard data={studentData} setData={setStudentData} onBack={handleBack} onReset={handleReset} />
        </Suspense>
      ) : <Suspense fallback={<div className="editor-loading" role="status">Loading editor…</div>}><FormWizard
        docType={docType}
        data={getData()}
        setData={getDataSetter()}
        onBack={handleBack}
        onGenerated={handleGenerated}
        onReset={handleReset}
        contentVersion={docType === 'resume' || docType === 'cv' ? getDocumentVersion() : null}
        onContentVersionChange={setDocumentVersion}
        onCopyContentVersion={copyDocumentVersion}
      /></Suspense>
  );

  return (
      <ThemeProvider theme={appTheme}>
      <CssBaseline />
      {content}
    </ThemeProvider>
  );
}
