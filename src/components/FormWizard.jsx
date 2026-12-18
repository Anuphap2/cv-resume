import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  LinearProgress,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Snackbar,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import {
  ArrowBack as ArrowLeftIcon,
  ArrowForward as ArrowRightIcon,
  Check as CheckIcon,
  ChevronLeft as ChevronLeftIcon,
  Close as CloseIcon,
  ContentCopy as ContentCopyIcon,
  Download as DownloadIcon,
  ExpandMore as ExpandMoreIcon,
  MoreVert as MoreVertIcon,
  RestartAlt as ResetIcon,
  Star as StarIcon,
  Translate as TranslateIcon,
  Visibility as EyeIcon,
  VisibilityOff as EyeOffIcon,
} from '@mui/icons-material';

import ThemeSelector from './ui/ThemeSelector';
import { useLanguage } from '../i18n';

import PersonalInfoStep from './steps/PersonalInfoStep';
import SummaryStep from './steps/SummaryStep';
import ResumeTargetingStep from './steps/ResumeTargetingStep';
import ExperienceStep from './steps/ExperienceStep';
import EducationStep from './steps/EducationStep';
import SkillsStep from './steps/SkillsStep';
import ProjectsStep from './steps/ProjectsStep';
import PublicationsStep from './steps/PublicationsStep';
import CertificationsStep from './steps/CertificationsStep';
import LanguagesStep from './steps/LanguagesStep';
import CustomSectionsStep from './steps/CustomSectionsStep';

import ResumePreview from './preview/ResumePreview';
import CVPreview from './preview/CVPreview';
import PortfolioPreview from './preview/PortfolioPreview';
import PaginatedPreview from './preview/PaginatedPreview';

import { ACCENT_COLORS, SAMPLE_RESUME_DATA, SAMPLE_PORTFOLIO_DATA } from '../data/defaultData';
import { generatePortfolioHTML } from '../utils/exportPortfolio';

const RESUME_STEPS = [
  { id: 'personal', label: 'Basics', hint: 'Your name, contact details, and profile photo.' },
  { id: 'summary', label: 'About you', hint: 'A concise introduction tailored to the role you want.' },
  { id: 'experience', label: 'Work history', hint: 'Show the work you have done and the results you achieved.' },
  { id: 'education', label: 'Education', hint: 'Add the education that supports this application.' },
  { id: 'skills', label: 'Skills', hint: 'List the skills you want employers to notice first.' },
  { id: 'projects', label: 'Projects', hint: 'Add projects that prove what you can build or deliver.', optional: true },
  { id: 'certifications', label: 'Credentials', hint: 'Include certifications, awards, or professional training.', optional: true },
  { id: 'languages', label: 'Languages', hint: 'Tell people which languages you can use at work.', optional: true },
  { id: 'customSections', label: 'Your sections', hint: 'Add and arrange extra sections for this resume.', optional: true },
  { id: 'targeting', label: 'Target & review', hint: 'Match your real experience to one job and check the wording.', optional: true },
  { id: 'theme', label: 'Style & download', hint: 'Choose a look, then download your finished Resume.' },
];

const CV_STEPS = [
  { id: 'personal', label: 'Basics', hint: 'Your name, contact details, and profile photo.' },
  { id: 'profile', label: 'Academic profile', hint: 'Summarise your expertise, research interests, and direction.' },
  { id: 'education', label: 'Education', hint: 'Add degrees, institutions, thesis titles, and advisors.' },
  { id: 'experience', label: 'Work history', hint: 'Add teaching, research, and professional experience.' },
  { id: 'publications', label: 'Publications', hint: 'List your published work in a clear, readable format.', optional: true },
  { id: 'research', label: 'Research', hint: 'Show active or completed research projects.', optional: true },
  { id: 'certifications', label: 'Credentials', hint: 'Include certifications, awards, or professional training.', optional: true },
  { id: 'languages', label: 'Languages', hint: 'Tell people which languages you can use at work.', optional: true },
  { id: 'customSections', label: 'Your sections', hint: 'Add and arrange extra sections for this CV.', optional: true },
  { id: 'theme', label: 'Style & download', hint: 'Choose a look, then download your finished CV.' },
];

const PORTFOLIO_STEPS = [
  { id: 'personal', label: 'Basics', hint: 'Your name, contact details, links, and profile photo.' },
  { id: 'summary', label: 'About you', hint: 'Explain what you do and what kind of work you enjoy.' },
  { id: 'skills', label: 'Skills', hint: 'Group the tools and skills you want to showcase.' },
  { id: 'projects', label: 'Projects', hint: 'Show your best work with links and a short description.' },
  { id: 'experience', label: 'Experience', hint: 'Add roles that help visitors understand your journey.', optional: true },
  { id: 'theme', label: 'Style & download', hint: 'Choose a visual style, then download your portfolio site.' },
];

const PDF_TEMPLATE_LOADERS = {
  'resume-classic': () => import('./templates/ResumeClassic'),
  'resume-modern': () => import('./templates/ResumeModern'),
  'cv-academic': () => import('./templates/CVAcademic'),
  'cv-professional': () => import('./templates/CVProfessional'),
};

const VERSIONED_STORAGE_KEYS = {
  resume: 'cv-resume-resume-draft-v1',
  cv: 'cv-resume-cv-draft-v1',
};

const hasNonEmptyFields = (list, keys) =>
  Array.isArray(list) &&
  list.some((item) => item && keys.some((key) => typeof item[key] === 'string' && item[key].trim() !== ''));

function hasStepContent(stepId, data, docType) {
  if (!data) return false;
  switch (stepId) {
    case 'personal': {
      const pi = data.personalInfo || {};
      return Boolean(
        pi.fullName?.trim() ||
        pi.email?.trim() ||
        pi.phone?.trim() ||
        pi.jobTitle?.trim() ||
        pi.title?.trim() ||
        pi.tagline?.trim()
      );
    }
    case 'summary':
      return docType === 'portfolio'
        ? Boolean(data.personalInfo?.bio?.trim())
        : Boolean(data.summary?.trim());
    case 'profile':
      return Boolean(data.profile?.trim());
    case 'targeting':
      return Boolean(data.targetRole?.trim() || data.jobDescription?.trim());
    case 'experience':
      return hasNonEmptyFields(data.experience, ['company', 'organization', 'position', 'description']);
    case 'education':
      return hasNonEmptyFields(data.education, ['institution', 'degree', 'field', 'thesis']);
    case 'skills':
      return hasNonEmptyFields(data.skills, ['items', 'evidence']);
    case 'projects':
      return hasNonEmptyFields(data.projects, ['name', 'description', 'technologies', 'url']);
    case 'publications':
      return hasNonEmptyFields(data.publications, ['title', 'authors', 'journal', 'doi']);
    case 'research':
      return hasNonEmptyFields(data.research, ['title', 'name', 'role', 'institution', 'description']);
    case 'certifications':
      return hasNonEmptyFields(data.certifications, ['name', 'issuer', 'date']);
    case 'languages':
      return hasNonEmptyFields(data.languages, ['language']);
    case 'customSections':
      return hasNonEmptyFields(data.customSections, ['title', 'content']);
    case 'theme':
    default:
      return false;
  }
}

function hasAnyDocumentContent(versionData, docType) {
  if (!versionData) return false;
  const source = docType === 'resume' ? RESUME_STEPS : docType === 'portfolio' ? PORTFOLIO_STEPS : CV_STEPS;
  return source.some((step) => step.id !== 'theme' && hasStepContent(step.id, versionData, docType));
}

function readStoredVersionData(docType, version) {
  const key = VERSIONED_STORAGE_KEYS[docType];
  if (!key) return null;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved?.type !== docType) return null;
    return saved.versions?.[version] || null;
  } catch {
    return null;
  }
}

export default function FormWizard({
  docType,
  data,
  setData,
  onBack,
  onGenerated,
  onReset,
  contentVersion = 'th',
  onContentVersionChange,
  onCopyContentVersion,
}) {
  const { language, setLanguage, t, get } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);
  const [template, setTemplate] = useState(
    docType === 'resume' ? 'classic' : docType === 'portfolio' ? 'glassmorphism' : 'academic'
  );
  const [accentColor, setAccentColor] = useState(ACCENT_COLORS[0]);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [mobileStepsOpen, setMobileStepsOpen] = useState(false);
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState(null);
  const [previewFit, setPreviewFit] = useState(true);
  const [pageCount, setPageCount] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [copiedVersions, setCopiedVersions] = useState({ th: false, en: false });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const editorRef = useRef(null);

  const tr = useCallback(
    (key, fallbackEn, fallbackTh) => {
      const value = t(key);
      if (value && value !== key) return value;
      return language === 'th' ? (fallbackTh ?? fallbackEn) : fallbackEn;
    },
    [t, language]
  );

  const showToast = useCallback((message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  useEffect(() => {
    if (window.matchMedia('(max-width: 720px)').matches) {
      window.scrollTo(0, 0);
      return;
    }
    editorRef.current?.scrollTo(0, 0);
  }, [currentStep]);

  const stepSource = docType === 'resume' ? RESUME_STEPS : docType === 'portfolio' ? PORTFOLIO_STEPS : CV_STEPS;
  const stepTranslationKey = docType === 'resume' ? 'builder.resumeSteps' : docType === 'portfolio' ? 'builder.portfolioSteps' : 'builder.cvSteps';
  const rawSteps = get(stepTranslationKey);
  const steps = useMemo(
    () =>
      stepSource.map((step, index) => {
        const entry = Array.isArray(rawSteps) ? rawSteps[index] : rawSteps?.[step.id];
        const [label, hint] = Array.isArray(entry)
          ? entry
          : [entry?.label || step.label, entry?.hint || step.hint];
        return { ...step, label: label || step.label, hint: hint || step.hint };
      }),
    [stepSource, rawSteps]
  );
  const currentStepInfo = steps[currentStep] || steps[0];

  const completedMap = useMemo(() => {
    const map = {};
    steps.forEach((step) => {
      map[step.id] = hasStepContent(step.id, data, docType);
    });
    return map;
  }, [steps, data, docType]);

  const versionStatus = useMemo(() => {
    if (docType !== 'resume' && docType !== 'cv') return { th: false, en: false };
    const activePopulated = hasAnyDocumentContent(data, docType);
    const otherVersion = contentVersion === 'th' ? 'en' : 'th';
    const otherStored = readStoredVersionData(docType, otherVersion);
    const otherPopulated = copiedVersions[otherVersion] || hasAnyDocumentContent(otherStored, docType);
    return {
      th: contentVersion === 'th' ? activePopulated : otherPopulated,
      en: contentVersion === 'en' ? activePopulated : otherPopulated,
    };
  }, [docType, data, contentVersion, copiedVersions]);

  const goNext = () => {
    if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
  };

  const goPrev = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const selectStep = (index) => {
    setCurrentStep(index);
    setMobileStepsOpen(false);
  };

  const applySampleData = () => {
    if (docType === 'resume') {
      setData(structuredClone(SAMPLE_RESUME_DATA));
    } else if (docType === 'portfolio') {
      setData(structuredClone(SAMPLE_PORTFOLIO_DATA));
    }
    showToast(tr('common.exampleLoaded', 'Sample data loaded', 'โหลดข้อมูลตัวอย่างแล้ว'), 'success');
  };

  const handleExportHTML = () => {
    try {
      const htmlContent = generatePortfolioHTML(data, accentColor, template);
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const name = data.personalInfo.fullName || 'portfolio';
      link.download = `${name.replace(/\s+/g, '_')}_portfolio.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      onGenerated?.();
      showToast(tr('common.done', 'Done', 'เสร็จสิ้น'), 'success');
    } catch (err) {
      console.error('HTML export failed:', err);
      showToast(tr('common.exportError', 'Could not generate file. Please try again.', 'ไม่สามารถสร้างไฟล์ได้ กรุณาลองใหม่อีกครั้ง'), 'error');
    }
  };

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      const templateKey = docType === 'resume'
        ? `resume-${template === 'modern' ? 'modern' : 'classic'}`
        : `cv-${template === 'professional' ? 'professional' : 'academic'}`;
      const [{ pdf }, { default: PDFTemplate }] = await Promise.all([
        import('@react-pdf/renderer'),
        PDF_TEMPLATE_LOADERS[templateKey](),
      ]);
      const blob = await pdf(<PDFTemplate data={data} accentColor={accentColor} contentLanguage={contentVersion} />).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const name = data.personalInfo.fullName || 'document';
      link.download = `${name.replace(/\s+/g, '_')}_${docType}_${contentVersion}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      onGenerated?.();
      showToast(tr('common.done', 'Done', 'เสร็จสิ้น'), 'success');
    } catch (err) {
      console.error('PDF export failed:', err);
      showToast(tr('common.exportError', 'Could not generate file. Please try again.', 'ไม่สามารถสร้างไฟล์ได้ กรุณาลองใหม่อีกครั้ง'), 'error');
    } finally {
      setExporting(false);
    }
  };

  const updateField = (field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const renderStep = () => {
    const stepId = currentStepInfo.id;

    switch (stepId) {
      case 'personal':
        return (
          <PersonalInfoStep
            data={data.personalInfo}
            onChange={(val) => updateField('personalInfo', val)}
            docType={docType}
          />
        );
      case 'summary':
      case 'profile':
        return (
          <SummaryStep
            data={docType === 'resume' ? data.summary : docType === 'portfolio' ? data.personalInfo.bio : data.profile}
            onChange={(val) => {
              if (docType === 'portfolio') {
                updateField('personalInfo', { ...data.personalInfo, bio: val });
              } else {
                updateField(docType === 'resume' ? 'summary' : 'profile', val);
              }
            }}
            docType={docType}
          />
        );
      case 'targeting':
        return (
          <ResumeTargetingStep
            data={data}
            onChange={setData}
            template={template}
          />
        );
      case 'experience':
        return (
          <ExperienceStep
            data={data.experience}
            onChange={(val) => updateField('experience', val)}
            docType={docType}
          />
        );
      case 'education':
        return (
          <EducationStep
            data={data.education}
            onChange={(val) => updateField('education', val)}
            docType={docType}
          />
        );
      case 'skills':
        return (
          <SkillsStep
            data={data.skills}
            onChange={(val) => updateField('skills', val)}
          />
        );
      case 'projects':
        return (
          <ProjectsStep
            data={data.projects}
            onChange={(val) => updateField('projects', val)}
          />
        );
      case 'publications':
        return (
          <PublicationsStep
            data={data.publications}
            onChange={(val) => updateField('publications', val)}
          />
        );
      case 'research':
        return (
          <ProjectsStep
            data={data.research}
            onChange={(val) => updateField('research', val)}
          />
        );
      case 'certifications':
        return (
          <CertificationsStep
            data={data.certifications}
            onChange={(val) => updateField('certifications', val)}
          />
        );
      case 'languages':
        return (
          <LanguagesStep
            data={data.languages}
            onChange={(val) => updateField('languages', val)}
          />
        );
      case 'customSections':
        return (
          <CustomSectionsStep
            data={Array.isArray(data.customSections) ? data.customSections : []}
            onChange={(val) => updateField('customSections', val)}
          />
        );
      case 'theme':
        return (
          <ThemeSelector
            docType={docType}
            template={template}
            accentColor={accentColor}
            onTemplateChange={setTemplate}
            onColorChange={setAccentColor}
          />
        );
      default:
        return null;
    }
  };

  const PreviewComponent = docType === 'resume' ? ResumePreview : docType === 'portfolio' ? PortfolioPreview : CVPreview;
  const getDocTypeLabel = () => {
    if (docType === 'resume') return 'Resume';
    if (docType === 'portfolio') return 'Portfolio Website';
    return language === 'th' ? 'CV (Curriculum Vitae)' : 'Curriculum Vitae';
  };

  const triggerExport = docType === 'portfolio' ? handleExportHTML : handleExportPDF;
  const exportLabel = docType === 'portfolio'
    ? t('common.downloadSite')
    : exporting
      ? t('common.preparingPdf')
      : t('common.downloadPdf');

  const isDocumentEmpty = useMemo(() => {
    if (docType === 'portfolio') {
      return !(
        hasStepContent('personal', data, docType) ||
        hasStepContent('summary', data, docType) ||
        hasStepContent('projects', data, docType) ||
        hasStepContent('experience', data, docType)
      );
    }
    return !hasAnyDocumentContent(data, docType);
  }, [data, docType]);

  const exportButton = (
    <Button
      variant="contained"
      className="builder-primary-action"
      startIcon={<DownloadIcon sx={{ fontSize: 18 }} />}
      onClick={triggerExport}
      disabled={docType !== 'portfolio' && exporting}
      sx={{
        minHeight: 40,
        px: 2,
        borderRadius: '10px',
        backgroundColor: 'var(--accent, #0F5C4D)',
        color: '#FFFFFF',
        fontWeight: 600,
        textTransform: 'none',
        boxShadow: 'none',
        '&:hover': {
          backgroundColor: 'var(--accent-hover, #0B473B)',
          boxShadow: 'none',
        },
        '@media (max-width: 720px)': {
          minHeight: 44,
        },
      }}
    >
      {exportLabel}
    </Button>
  );

  const copyTargetVersion = contentVersion === 'th' ? 'en' : 'th';
  const handleConfirmDialogAction = () => {
    const active = confirmDialog;
    setConfirmDialog(null);
    if (active === 'reset') {
      showToast(tr('common.draftReset', 'Draft cleared', 'ล้างฉบับร่างแล้ว'), 'info');
      onReset?.();
    } else if (active === 'example') {
      applySampleData();
    } else if (active === 'copy') {
      onCopyContentVersion?.(copyTargetVersion, data);
      if (hasAnyDocumentContent(data, docType)) {
        setCopiedVersions((prev) => ({ ...prev, [copyTargetVersion]: true }));
      }
      showToast(tr('common.done', 'Done', 'เสร็จสิ้น'), 'success');
    }
  };

  const optionalLabel = tr('common.optional', 'Optional', 'ไม่บังคับ');
  const populatedLabel = tr('common.versionPopulated', 'Has content', 'มีข้อมูล');
  const emptyLabel = tr('common.versionEmpty', 'Empty', 'ยังว่าง');
  const menuLangLabel = tr('common.menuLanguage', 'Menu', 'เมนู');
  const docLangLabel = tr('common.documentLanguage', 'Document', 'ภาษาเอกสาร');

  const dialogConfig = useMemo(() => {
    if (confirmDialog === 'reset') {
      return {
        title: tr('common.confirmResetTitle', 'Reset all fields?', 'ล้างข้อมูลทั้งหมด?'),
        body: tr(
          'common.confirmResetBody',
          'This clears only the current document draft on this device. Other document types stay safe.',
          'การล้างข้อมูลจะลบเฉพาะฉบับร่างของเอกสารนี้ในอุปกรณ์ของคุณ เอกสารประเภทอื่นจะไม่ถูกแตะต้อง'
        ),
        confirmLabel: tr('common.resetConfirm', 'Clear draft', 'ล้างข้อมูล'),
        confirmColor: 'error',
      };
    }
    if (confirmDialog === 'example') {
      return {
        title: tr('common.confirmExampleTitle', 'Replace with sample data?', 'แทนที่ด้วยข้อมูลตัวอย่าง?'),
        body: tr(
          'common.confirmExampleBody',
          'Your current entries in this document will be replaced by example content.',
          'ข้อมูลที่คุณกรอกไว้ในเอกสารนี้จะถูกแทนที่ด้วยข้อมูลตัวอย่าง'
        ),
        confirmLabel: tr('common.useExampleConfirm', 'Use sample', 'ใช้ข้อมูลตัวอย่าง'),
        confirmColor: 'primary',
      };
    }
    if (confirmDialog === 'copy') {
      const targetBodyKey = copyTargetVersion === 'en' ? 'common.confirmCopyToEnglish' : 'common.confirmCopyToThai';
      const fallbackBody = tr(
        'common.confirmCopyBody',
        'Current text in this language version will be replaced.',
        'ข้อมูลในภาษาปัจจุบันจะถูกแทนที่ด้วยข้อมูลจากอีกภาษา'
      );
      return {
        title: tr('common.confirmCopyTitle', 'Overwrite with other language?', 'คัดลอกข้อมูลทับภาษานี้?'),
        body: tr(targetBodyKey, fallbackBody, fallbackBody),
        confirmLabel: tr('common.confirm', 'Confirm', 'ยืนยัน'),
        confirmColor: 'primary',
      };
    }
    return null;
  }, [confirmDialog, copyTargetVersion, tr]);

  return (
    <Box className="builder-shell">
      <Box component="header" className="builder-topbar">
        {/* Control group 1 (left): Back + document title + quiet inline autosave status */}
        <Box className="builder-brand-group" sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <IconButton
            aria-label={t('common.backToTypes')}
            onClick={onBack}
            className="builder-back-button"
          >
            <ChevronLeftIcon />
          </IconButton>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            <Typography
              className="builder-document-name"
              sx={{
                m: 0,
                color: 'var(--text-primary, #14171C)',
                fontSize: '0.94rem',
                fontWeight: 700,
                letterSpacing: '-0.015em',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {getDocTypeLabel()}
            </Typography>
            <Box component="span" className="builder-save-status">
              <Box component="span" aria-hidden="true" className="builder-save-dot" />
              <span>{t('common.saved')}</span>
            </Box>
          </Box>
        </Box>

        {/* Right control groups (2: Menu lang, 3: Overflow menu, 4: Primary Pine Download) */}
        <Box className="builder-top-actions" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button
            className="language-switcher builder-language-switcher"
            startIcon={<TranslateIcon sx={{ fontSize: 16 }} />}
            onClick={() => setLanguage(language === 'en' ? 'th' : 'en')}
            aria-label={
              language === 'th'
                ? `${menuLangLabel}: เปลี่ยนภาษาเมนูเป็น English`
                : `${menuLangLabel}: Switch interface language to Thai`
            }
          >
            {`${menuLangLabel}: ${language === 'en' ? 'EN' : 'TH'}`}
          </Button>

          <IconButton
            aria-label={tr('common.actions', 'Actions', 'เครื่องมือ')}
            aria-haspopup="menu"
            aria-expanded={Boolean(mobileMenuAnchor)}
            onClick={(event) => setMobileMenuAnchor(event.currentTarget)}
            className="builder-overflow-button"
            sx={{
              minWidth: 36,
              minHeight: 36,
              width: 36,
              height: 36,
              borderRadius: '10px',
              color: 'var(--text-secondary, #4B5563)',
              border: '1px solid var(--border, #E2E5E9)',
              backgroundColor: '#FFFFFF',
              '&:hover': {
                backgroundColor: 'var(--bg-rail, #F7F8FA)',
                color: 'var(--text-primary, #14171C)',
                borderColor: 'var(--border-light, #D5DAE0)',
              },
              '@media (max-width: 720px)': {
                minWidth: 44,
                minHeight: 44,
                width: 44,
                height: 44,
              },
            }}
          >
            <MoreVertIcon fontSize="small" />
          </IconButton>

          {exportButton}
        </Box>
      </Box>

      <Menu
        anchorEl={mobileMenuAnchor}
        open={Boolean(mobileMenuAnchor)}
        onClose={() => setMobileMenuAnchor(null)}
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              mt: 0.75,
              minWidth: 210,
              borderRadius: '10px',
              border: '1px solid var(--border, #E2E5E9)',
              boxShadow: '0 10px 28px -12px rgba(20, 23, 28, 0.16)',
            },
          },
        }}
      >
        <MenuItem
          onClick={() => {
            setMobileMenuAnchor(null);
            triggerExport();
          }}
          disabled={docType !== 'portfolio' && exporting}
          sx={{
            minHeight: 44,
            '@media (min-width: 721px)': { display: 'none' },
          }}
        >
          <ListItemIcon><DownloadIcon fontSize="small" /></ListItemIcon>
          <ListItemText>{exportLabel}</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            setMobileMenuAnchor(null);
            setMobilePreview((prev) => !prev);
          }}
          sx={{
            minHeight: 44,
            '@media (min-width: 721px)': { display: 'none' },
          }}
        >
          <ListItemIcon>{mobilePreview ? <EyeOffIcon fontSize="small" /> : <EyeIcon fontSize="small" />}</ListItemIcon>
          <ListItemText>{mobilePreview ? t('common.closePreview') : t('common.preview')}</ListItemText>
        </MenuItem>
        {(docType === 'resume' || docType === 'portfolio') && (
          <MenuItem
            onClick={() => {
              setMobileMenuAnchor(null);
              setConfirmDialog('example');
            }}
            sx={{ minHeight: 44 }}
          >
            <ListItemIcon><StarIcon fontSize="small" sx={{ color: 'var(--accent, #0F5C4D)' }} /></ListItemIcon>
            <ListItemText>{t('common.useExample')}</ListItemText>
          </MenuItem>
        )}
        {(docType === 'resume' || docType === 'portfolio') && <Divider sx={{ my: 0.5 }} />}
        <MenuItem
          onClick={() => {
            setMobileMenuAnchor(null);
            setConfirmDialog('reset');
          }}
          sx={{ minHeight: 44, color: 'var(--danger, #B42318)' }}
        >
          <ListItemIcon><ResetIcon fontSize="small" sx={{ color: 'var(--danger, #B42318)' }} /></ListItemIcon>
          <ListItemText>{t('common.startOver')}</ListItemText>
        </MenuItem>
      </Menu>

      <Box className="builder-grid">
        <Box component="aside" className="builder-rail">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.75, px: 0.5 }}>
            <LinearProgress
              variant="determinate"
              value={((currentStep + 1) / steps.length) * 100}
              className="builder-progress"
              sx={{
                flex: 1,
                height: 3,
                borderRadius: '999px',
                backgroundColor: 'var(--border, #E2E5E9)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: '999px',
                  backgroundColor: 'var(--accent, #0F5C4D)',
                },
              }}
            />
            <Typography
              component="span"
              className="builder-progress-count"
              sx={{
                m: 0,
                color: 'var(--text-muted, #5C6675)',
                fontSize: '0.75rem',
                fontWeight: 600,
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap',
              }}
            >
              {`${currentStep + 1} / ${steps.length}`}
            </Typography>
          </Box>

          <Box className="builder-step-list">
            {steps.map((step, index) => {
              const isDone = completedMap[step.id];
              const isActive = index === currentStep;
              return (
                <Box
                  key={step.id}
                  component="button"
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  className={`builder-step ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
                  onClick={() => selectStep(index)}
                  sx={{
                    width: '100%',
                    minHeight: 38,
                    px: 1.25,
                    py: 0.9,
                    border: 0,
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                    textAlign: 'left',
                    backgroundColor: isActive ? 'var(--accent-bg, #EBF3F1)' : 'transparent',
                    color: isActive
                      ? 'var(--accent, #0F5C4D)'
                      : isDone
                        ? 'var(--text-primary, #14171C)'
                        : 'var(--text-secondary, #4B5563)',
                    boxShadow: 'none',
                    cursor: 'pointer',
                    transition: 'background-color 150ms ease, color 150ms ease',
                    '&:hover': {
                      backgroundColor: isActive ? 'var(--accent-bg, #EBF3F1)' : 'rgba(20, 23, 28, 0.04)',
                      color: isActive ? 'var(--accent, #0F5C4D)' : 'var(--text-primary, #14171C)',
                    },
                  }}
                >
                  <Box
                    component="span"
                    aria-hidden="true"
                    sx={{
                      width: 18,
                      height: 18,
                      flex: '0 0 18px',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      fontVariantNumeric: 'tabular-nums',
                      color: isActive || isDone ? 'var(--accent, #0F5C4D)' : 'var(--text-muted, #5C6675)',
                    }}
                  >
                    {isActive ? (
                      <Box
                        component="span"
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: 'var(--accent, #0F5C4D)',
                          display: 'block',
                        }}
                      />
                    ) : isDone ? (
                      <CheckIcon sx={{ fontSize: 15 }} />
                    ) : (
                      index + 1
                    )}
                  </Box>
                  <Box
                    component="span"
                    className="builder-step-copy"
                    sx={{
                      minWidth: 0,
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      gap: 0.75,
                    }}
                  >
                    <Box
                      component="span"
                      className="builder-step-label"
                      sx={{
                        fontSize: '0.84rem',
                        fontWeight: isActive ? 650 : 500,
                        lineHeight: 1.35,
                        minWidth: 0,
                      }}
                    >
                      {step.label}
                    </Box>
                    {step.optional && (
                      <Box
                        component="span"
                        className="step-optional-tag"
                        sx={{
                          flexShrink: 0,
                          m: 0,
                          p: 0,
                          border: 0,
                          background: 'transparent',
                          color: 'var(--text-muted, #5C6675)',
                          fontSize: '0.7rem',
                          fontWeight: 500,
                          lineHeight: 1.2,
                        }}
                      >
                        {optionalLabel}
                      </Box>
                    )}
                  </Box>
                </Box>
              );
            })}
          </Box>

          <Box
            className="builder-privacy-note"
            sx={{
              mt: 'auto',
              pt: 2,
              px: 0.5,
              pb: 0,
              border: 0,
              borderTop: '1px solid var(--border, #E2E5E9)',
              borderRadius: 0,
              backgroundColor: 'transparent',
              boxShadow: 'none',
            }}
          >
            <Typography
              className="builder-privacy-copy"
              sx={{
                color: 'var(--text-muted, #5C6675)',
                fontSize: '0.72rem',
                lineHeight: 1.45,
                m: 0,
              }}
            >
              {t('common.draftStorage')}
            </Typography>
          </Box>
        </Box>

        <Box component="main" className="builder-editor" ref={editorRef}>
          <Box className="builder-mobile-progress">
            <Button
              type="button"
              onClick={() => setMobileStepsOpen(true)}
              endIcon={<ExpandMoreIcon />}
              aria-label={`${tr('common.steps', 'Steps', 'ขั้นตอน')}: ${currentStep + 1}/${steps.length} ${currentStepInfo.label}`}
              sx={{
                minWidth: 0,
                minHeight: 44,
                px: 1,
                justifyContent: 'flex-start',
                textAlign: 'left',
                color: 'var(--text-primary, #14171C)',
                textTransform: 'none',
                flex: '1 1 auto',
              }}
            >
              <Box className="builder-mobile-progress-copy">
                <Typography
                  component="span"
                  sx={{
                    fontSize: '0.72rem',
                    color: 'var(--text-muted, #5C6675)',
                    fontWeight: 600,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {`${currentStep + 1} / ${steps.length}`}
                </Typography>
                <Typography component="span" sx={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary, #14171C)' }}>
                  {currentStepInfo.label}
                </Typography>
              </Box>
            </Button>
            <Box className="mobile-action-bar" sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0, p: 0, border: 0, background: 'transparent' }}>
              <Button
                size="small"
                variant="contained"
                startIcon={<DownloadIcon sx={{ fontSize: 16 }} />}
                onClick={triggerExport}
                disabled={docType !== 'portfolio' && exporting}
                sx={{
                  minHeight: 44,
                  px: 1.5,
                  borderRadius: '10px',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  backgroundColor: 'var(--accent, #0F5C4D)',
                  color: '#FFFFFF',
                  textTransform: 'none',
                  boxShadow: 'none',
                  '&:hover': {
                    backgroundColor: 'var(--accent-hover, #0B473B)',
                    boxShadow: 'none',
                  },
                }}
              >
                {docType === 'portfolio' ? 'HTML' : 'PDF'}
              </Button>
              <Button
                className="builder-mobile-preview-toggle"
                startIcon={mobilePreview ? <EyeOffIcon sx={{ fontSize: 17 }} /> : <EyeIcon sx={{ fontSize: 17 }} />}
                onClick={() => setMobilePreview(!mobilePreview)}
                sx={{
                  minHeight: 44,
                  borderRadius: '10px',
                }}
              >
                {mobilePreview ? t('common.closePreview') : t('common.preview')}
              </Button>
            </Box>
          </Box>

          <Box
            className="mobile-step-bar"
            role="navigation"
            aria-label={tr('common.steps', 'Steps', 'ขั้นตอน')}
            sx={{
              display: 'flex',
              gap: 0.75,
              overflowX: 'auto',
              px: 2,
              py: 1,
              borderBottom: '1px solid var(--border, #E2E5E9)',
              backgroundColor: '#FFFFFF',
              '@media (min-width: 721px)': { display: 'none' },
            }}
          >
            {steps.map((step, index) => {
              const isDone = completedMap[step.id];
              const isActive = index === currentStep;
              return (
                <Box
                  key={step.id}
                  component="button"
                  type="button"
                  className={`mobile-step-pill ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => selectStep(index)}
                  sx={{
                    flex: '0 0 auto',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    minHeight: 44,
                    px: 1.5,
                    borderRadius: '999px',
                    border: '1px solid',
                    borderColor: isActive
                      ? 'var(--accent, #0F5C4D)'
                      : isDone
                        ? 'var(--border-accent, #C3DDD7)'
                        : 'var(--border, #E2E5E9)',
                    backgroundColor: isActive
                      ? 'var(--accent, #0F5C4D)'
                      : isDone
                        ? 'var(--accent-bg, #EBF3F1)'
                        : '#FFFFFF',
                    color: isActive
                      ? '#FFFFFF'
                      : isDone
                        ? 'var(--accent, #0F5C4D)'
                        : 'var(--text-secondary, #4B5563)',
                    fontSize: '0.78rem',
                    fontWeight: isActive ? 650 : 500,
                    fontVariantNumeric: 'tabular-nums',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                  }}
                >
                  <span>{isDone && !isActive ? '✓' : index + 1}</span>
                  <span>{step.label}</span>
                </Box>
              );
            })}
          </Box>

          <Box className="builder-editor-surface">
            {(docType === 'resume' || docType === 'cv') && (
              <Box
                className="document-version-control"
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  gap: 0.75,
                  pb: 2,
                  mb: 0.5,
                  borderBottom: '1px solid var(--border, #E2E5E9)',
                  background: 'transparent',
                }}
              >
                <Box
                  className="document-version-actions"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.25,
                    flexWrap: 'wrap',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap', flex: '1 1 auto' }}>
                    <Typography
                      component="span"
                      className="document-version-title"
                      sx={{
                        color: 'var(--text-secondary, #4B5563)',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                      }}
                    >
                      {docLangLabel}
                    </Typography>
                    <ToggleButtonGroup
                      exclusive
                      size="small"
                      value={contentVersion}
                      onChange={(_, value) => value && onContentVersionChange?.(value)}
                      aria-label={docLangLabel}
                      className="document-version-options"
                      sx={{
                        p: '3px',
                        borderRadius: '10px',
                        border: '1px solid var(--border, #E2E5E9)',
                        backgroundColor: 'var(--bg-deep, #F1F2F4)',
                        '& .MuiToggleButton-root': {
                          minHeight: 36,
                          px: 1.5,
                          py: 0.5,
                          border: 0,
                          borderRadius: '7px !important',
                          gap: 0.9,
                          textTransform: 'none',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          color: 'var(--text-secondary, #4B5563)',
                          '&.Mui-selected': {
                            backgroundColor: '#FFFFFF',
                            color: 'var(--text-primary, #14171C)',
                            boxShadow: '0 1px 2px rgba(20, 23, 28, 0.06)',
                            '&:hover': { backgroundColor: '#FFFFFF' },
                          },
                          '@media (max-width: 720px)': {
                            minHeight: 44,
                          },
                        },
                      }}
                    >
                      <ToggleButton
                        value="th"
                        aria-label={`ไทย — ${versionStatus.th ? populatedLabel : emptyLabel}`}
                        title={versionStatus.th ? populatedLabel : emptyLabel}
                      >
                        <Box
                          component="span"
                          aria-hidden="true"
                          sx={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            flexShrink: 0,
                            backgroundColor: versionStatus.th ? 'var(--accent, #0F5C4D)' : 'transparent',
                            border: versionStatus.th
                              ? '1.5px solid var(--accent, #0F5C4D)'
                              : '1.5px solid #9AA3AF',
                          }}
                        />
                        <span>ไทย</span>
                      </ToggleButton>
                      <ToggleButton
                        value="en"
                        aria-label={`English — ${versionStatus.en ? populatedLabel : emptyLabel}`}
                        title={versionStatus.en ? populatedLabel : emptyLabel}
                      >
                        <Box
                          component="span"
                          aria-hidden="true"
                          sx={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            flexShrink: 0,
                            backgroundColor: versionStatus.en ? 'var(--accent, #0F5C4D)' : 'transparent',
                            border: versionStatus.en
                              ? '1.5px solid var(--accent, #0F5C4D)'
                              : '1.5px solid #9AA3AF',
                          }}
                        />
                        <span>English</span>
                      </ToggleButton>
                    </ToggleButtonGroup>
                  </Box>

                  <Button
                    size="small"
                    startIcon={<ContentCopyIcon sx={{ fontSize: 15 }} />}
                    onClick={() => setConfirmDialog('copy')}
                    className="document-version-copy-action"
                    sx={{
                      minHeight: 40,
                      px: 1.25,
                      borderRadius: '8px',
                      color: 'var(--accent, #0F5C4D)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      textTransform: 'none',
                      '&:hover': {
                        backgroundColor: 'var(--accent-bg, #EBF3F1)',
                      },
                      '@media (max-width: 720px)': {
                        minHeight: 44,
                      },
                    }}
                  >
                    {t(copyTargetVersion === 'en' ? 'common.copyToEnglish' : 'common.copyToThai')}
                  </Button>
                </Box>
                <Typography
                  className="document-version-hint"
                  sx={{
                    m: 0,
                    color: 'var(--text-muted, #5C6675)',
                    fontSize: '0.78rem',
                    lineHeight: 1.45,
                  }}
                >
                  {t('common.documentLanguageHint')}
                </Typography>
              </Box>
            )}

            <Box className="builder-editor-heading">
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.25, flexWrap: 'wrap' }}>
                <Typography
                  variant="h5"
                  component="h1"
                  className="builder-editor-title"
                  sx={{
                    m: 0,
                    color: 'var(--text-primary, #14171C)',
                    fontSize: 'clamp(1.25rem, 1.8vw, 1.55rem)',
                    fontWeight: 700,
                    letterSpacing: '-0.025em',
                    lineHeight: 1.25,
                  }}
                >
                  {currentStepInfo.label}
                </Typography>
                {currentStepInfo.optional && (
                  <Box
                    component="span"
                    className="step-optional-tag"
                    sx={{
                      m: 0,
                      p: 0,
                      border: 0,
                      background: 'transparent',
                      color: 'var(--text-muted, #5C6675)',
                      fontSize: '0.78rem',
                      fontWeight: 500,
                    }}
                  >
                    {optionalLabel}
                  </Box>
                )}
              </Box>
              {currentStepInfo.hint && currentStepInfo.hint !== currentStepInfo.label && (
                <Typography
                  className="builder-editor-subtitle"
                  sx={{
                    mt: 0.5,
                    mb: 0,
                    color: 'var(--text-muted, #5C6675)',
                    fontSize: '0.88rem',
                    lineHeight: 1.5,
                  }}
                >
                  {currentStepInfo.hint}
                </Typography>
              )}
            </Box>

            <Box
              className="builder-form-content builder-editor-card"
              sx={{
                backgroundColor: 'transparent',
                border: 0,
                borderRadius: 0,
                boxShadow: 'none',
              }}
            >
              {renderStep()}
              <Box className="builder-navigation builder-bottom-bar">
                <Button
                  variant="outlined"
                  startIcon={<ArrowLeftIcon sx={{ fontSize: 18 }} />}
                  onClick={goPrev}
                  disabled={currentStep === 0}
                  className="builder-back-action"
                  sx={{
                    minHeight: 44,
                    px: 2,
                    borderRadius: '10px',
                    borderColor: 'var(--border-light, #D5DAE0)',
                    color: 'var(--text-secondary, #4B5563)',
                    backgroundColor: '#FFFFFF',
                    fontWeight: 600,
                    textTransform: 'none',
                    '&:hover': {
                      borderColor: 'var(--text-muted, #5C6675)',
                      backgroundColor: 'var(--bg-glass, #F7F8FA)',
                      color: 'var(--text-primary, #14171C)',
                    },
                  }}
                >
                  {t('common.back')}
                </Button>
                {currentStep < steps.length - 1 ? (
                  <Button
                    variant="contained"
                    endIcon={<ArrowRightIcon sx={{ fontSize: 18 }} />}
                    onClick={goNext}
                    className="builder-continue-action"
                    sx={{
                      minHeight: 44,
                      px: 2.5,
                      borderRadius: '10px',
                      backgroundColor: 'var(--accent, #0F5C4D)',
                      color: '#FFFFFF',
                      fontWeight: 600,
                      textTransform: 'none',
                      boxShadow: 'none',
                      '&:hover': {
                        backgroundColor: 'var(--accent-hover, #0B473B)',
                        boxShadow: 'none',
                      },
                    }}
                  >
                    {t('common.continue')}
                  </Button>
                ) : exportButton}
              </Box>
            </Box>
          </Box>
        </Box>

        <Box className={`builder-preview ${mobilePreview ? 'mobile-visible' : ''}`}>
          <Box
            className="preview-toolbar"
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
              px: 2.25,
              py: 1.25,
              borderBottom: '1px solid var(--border, #E2E5E9)',
              backgroundColor: 'rgba(234, 236, 239, 0.92)',
              backdropFilter: 'blur(8px)',
            }}
          >
            {docType !== 'portfolio' ? (
              <Box
                component="span"
                className="preview-page-badge"
                sx={{
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {`${tr('common.pageOf', 'Page', 'หน้า')} 1 ${t('common.of')} ${isDocumentEmpty ? 1 : pageCount}`}
              </Box>
            ) : (
              <Typography
                component="span"
                sx={{
                  color: 'var(--text-secondary, #4B5563)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                {language === 'th' ? 'ตัวอย่างเว็บไซต์' : 'Portfolio preview'}
              </Typography>
            )}

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {docType !== 'portfolio' && (
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  value={previewFit ? 'fit' : 'actual'}
                  onChange={(_, val) => {
                    if (val === 'fit') setPreviewFit(true);
                    if (val === 'actual') setPreviewFit(false);
                  }}
                  aria-label="Preview zoom"
                  className="preview-zoom-controls"
                >
                  <ToggleButton value="fit">
                    {tr('common.zoomFit', 'Fit', 'พอดีจอ')}
                  </ToggleButton>
                  <ToggleButton value="actual">
                    {tr('common.zoomActual', '100%', '100%')}
                  </ToggleButton>
                </ToggleButtonGroup>
              )}

              <IconButton
                aria-label={t('common.closePreview')}
                onClick={() => setMobilePreview(false)}
                className="builder-preview-close"
                sx={{ minWidth: 44, minHeight: 44 }}
              >
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>

          <Box className="builder-preview-stage">
            <Paper
              elevation={0}
              className={`builder-preview-paper ${docType === 'portfolio' ? 'portfolio-preview-paper' : 'document-preview-paper'}`}
              sx={{ position: 'relative' }}
            >
              {isDocumentEmpty ? (
                <Box
                  className="preview-empty-sheet"
                  sx={{
                    width: '100%',
                    aspectRatio: docType === 'portfolio' ? '4 / 5' : '595 / 842',
                    backgroundColor: '#FFFFFF',
                    borderRadius: docType === 'portfolio' ? '10px' : '4px',
                    boxShadow: 'var(--shadow-paper, 0 18px 44px -18px rgba(20, 23, 28, 0.16), 0 0 0 1px rgba(20, 23, 28, 0.06))',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    px: 4,
                    py: 6,
                    textAlign: 'center',
                  }}
                >
                  <Box
                    component="span"
                    aria-hidden="true"
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: 'var(--accent, #0F5C4D)',
                      mb: 1.5,
                    }}
                  />
                  <Typography
                    sx={{
                      maxWidth: 300,
                      color: 'var(--text-secondary, #4B5563)',
                      fontSize: '0.88rem',
                      fontWeight: 500,
                      lineHeight: 1.6,
                    }}
                  >
                    {language === 'th'
                      ? 'เริ่มกรอกข้อมูลด้านซ้าย เอกสารจะอัปเดตให้ดูแบบเรียลไทม์'
                      : 'Start filling in your details on the left — your document updates live here.'}
                  </Typography>
                </Box>
              ) : docType === 'portfolio' ? (
                <PreviewComponent data={data} accentColor={accentColor} template={template} contentLanguage={contentVersion} />
              ) : (
                <PaginatedPreview fitToWidth={previewFit} onPageCountChange={setPageCount}>
                  <PreviewComponent data={data} accentColor={accentColor} template={template} contentLanguage={contentVersion} />
                </PaginatedPreview>
              )}
            </Paper>
          </Box>
        </Box>
      </Box>

      {/* Mobile Step Jumper Drawer */}
      <Drawer
        anchor="bottom"
        open={mobileStepsOpen}
        onClose={() => setMobileStepsOpen(false)}
        slotProps={{
          paper: {
            sx: {
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              maxHeight: '80vh',
              p: 2,
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {tr('common.steps', 'Steps', 'ขั้นตอน')} ({currentStep + 1}/{steps.length})
          </Typography>
          <IconButton
            onClick={() => setMobileStepsOpen(false)}
            aria-label={tr('common.close', 'Close', 'ปิด')}
            sx={{ minWidth: 44, minHeight: 44 }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <Box className="mobile-drawer-list" sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, overflowY: 'auto', p: 0 }}>
          {steps.map((step, index) => {
            const isDone = completedMap[step.id];
            const isActive = index === currentStep;
            return (
              <Box
                key={step.id}
                component="button"
                type="button"
                aria-current={isActive ? 'step' : undefined}
                onClick={() => selectStep(index)}
                className={`builder-step ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
                sx={{
                  width: '100%',
                  minHeight: 48,
                  px: 1.5,
                  py: 1,
                  border: 0,
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  textAlign: 'left',
                  backgroundColor: isActive ? 'var(--accent-bg, #EBF3F1)' : 'transparent',
                  color: isActive ? 'var(--accent, #0F5C4D)' : 'var(--text-primary, #14171C)',
                  boxShadow: 'none',
                  cursor: 'pointer',
                }}
              >
                <Box
                  component="span"
                  aria-hidden="true"
                  sx={{
                    width: 20,
                    height: 20,
                    flex: '0 0 20px',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    fontVariantNumeric: 'tabular-nums',
                    color: isActive || isDone ? 'var(--accent, #0F5C4D)' : 'var(--text-muted, #5C6675)',
                  }}
                >
                  {isActive ? (
                    <Box
                      component="span"
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: 'var(--accent, #0F5C4D)',
                        display: 'block',
                      }}
                    />
                  ) : isDone ? (
                    <CheckIcon sx={{ fontSize: 16 }} />
                  ) : (
                    index + 1
                  )}
                </Box>
                <Box
                  component="span"
                  className="builder-step-copy"
                  sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Box component="span" sx={{ fontWeight: isActive ? 650 : 500, fontSize: '0.9rem' }}>
                    {step.label}
                  </Box>
                  {step.optional && (
                    <Box
                      component="span"
                      className="step-optional-tag"
                      sx={{
                        m: 0,
                        p: 0,
                        border: 0,
                        background: 'transparent',
                        color: 'var(--text-muted, #5C6675)',
                        fontSize: '0.74rem',
                        fontWeight: 500,
                      }}
                    >
                      {optionalLabel}
                    </Box>
                  )}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Drawer>

      {/* Confirmation Dialog for Reset / Load Sample / Copy Language Version */}
      <Dialog
        open={Boolean(dialogConfig)}
        onClose={() => setConfirmDialog(null)}
        aria-labelledby="wizard-confirm-title"
        aria-describedby="wizard-confirm-body"
      >
        {dialogConfig && (
          <>
            <DialogTitle id="wizard-confirm-title" sx={{ fontWeight: 700 }}>
              {dialogConfig.title}
            </DialogTitle>
            <DialogContent>
              <DialogContentText id="wizard-confirm-body">
                {dialogConfig.body}
              </DialogContentText>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button onClick={() => setConfirmDialog(null)} sx={{ minHeight: 44 }}>
                {tr('common.cancel', 'Cancel', 'ยกเลิก')}
              </Button>
              <Button
                variant="contained"
                color={dialogConfig.confirmColor}
                onClick={handleConfirmDialogAction}
                sx={{ minHeight: 44 }}
              >
                {dialogConfig.confirmLabel}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Non-blocking feedback Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3200}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
