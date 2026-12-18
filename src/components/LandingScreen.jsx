import { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import {
  ChevronRight as ChevronRightIcon,
  Description as FileTextIcon,
  History as HistoryIcon,
  Language as GlobeIcon,
  LockOutlined as LockIcon,
  MenuBook as BookOpenIcon,
  School as SchoolIcon,
  Translate as TranslateIcon,
} from '@mui/icons-material';
import { useLanguage } from '../i18n';

const OPTIONS = [
  { id: 'studentInternship', icon: SchoolIcon, formatTag: 'A4 PDF' },
  { id: 'resume', icon: FileTextIcon, formatTag: 'A4 PDF' },
  { id: 'cv', icon: BookOpenIcon, formatTag: 'A4 PDF' },
  { id: 'portfolio', icon: GlobeIcon, formatTag: 'HTML' },
];

function StudioMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="home-brand-mark"
    >
      <rect x="3" y="2" width="14" height="16" rx="2.5" stroke="#14171C" strokeWidth="1.5" fill="#FFFFFF" />
      <rect x="6" y="5.25" width="8" height="2" rx="1" fill="#0F5C4D" />
      <line x1="6" y1="10" x2="14" y2="10" stroke="#14171C" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="6" y1="13" x2="12" y2="13" stroke="#5C6675" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function StageMockup({ mode }) {
  if (mode === 'studentInternship') {
    return (
      <div className="stage-composition stage-composition-internship" key="studentInternship" aria-hidden="true">
        <div className="stage-sheet-back stage-sheet-back-2">
          <div className="stage-back-rule" />
          <div className="stage-back-rule short" />
          <div className="stage-back-table">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
        <div className="stage-sheet-back stage-sheet-back-1">
          <div className="stage-back-rule" />
          <div className="stage-back-rule medium" />
          <div className="stage-back-rule short" />
        </div>
        <div className="stage-paper stage-paper-internship">
          <div className="stage-uni-header">
            <span className="stage-uni-spacer" />
            <div className="stage-uni-title-group">
              <span className="stage-bar dark lg center" />
              <span className="stage-bar muted xs center" />
            </div>
            <div className="stage-uni-photo">
              <span className="stage-photo-head" />
              <span className="stage-photo-shoulders" />
            </div>
          </div>

          <div className="stage-uni-section">
            <span className="stage-bar dark sm" />
            <div className="stage-uni-grid">
              <span className="stage-line w-85" />
              <span className="stage-line w-70" />
              <span className="stage-line w-100 full" />
              <span className="stage-line w-80" />
              <span className="stage-line w-65" />
            </div>
          </div>

          <div className="stage-uni-section">
            <span className="stage-bar dark sm" />
            <div className="stage-uni-rows">
              <span className="stage-line w-90" />
              <span className="stage-line w-75" />
              <span className="stage-line w-85" />
            </div>
          </div>

          <div className="stage-uni-section">
            <span className="stage-bar dark sm" />
            <div className="stage-uni-rows">
              <span className="stage-line w-95" />
              <span className="stage-line w-60" />
              <span className="stage-line w-85" />
            </div>
          </div>

          <div className="stage-uni-section">
            <span className="stage-bar dark sm" />
            <div className="stage-uni-refs">
              <div>
                <span className="stage-line w-75 dark" />
                <span className="stage-line w-90" />
                <span className="stage-line w-65" />
              </div>
              <div>
                <span className="stage-line w-70 dark" />
                <span className="stage-line w-85" />
                <span className="stage-line w-60" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'resume') {
    return (
      <div className="stage-composition" key="resume" aria-hidden="true">
        <div className="stage-paper stage-paper-resume">
          <div className="stage-resume-accent" />
          <div className="stage-resume-header">
            <span className="stage-bar dark xl" />
            <span className="stage-bar pine sm" />
            <div className="stage-contact-dots">
              <span className="stage-pill-line w-28" />
              <span className="stage-pill-line w-32" />
              <span className="stage-pill-line w-24" />
            </div>
          </div>

          <div className="stage-block">
            <span className="stage-section-rule pine" />
            <span className="stage-line w-100" />
            <span className="stage-line w-85" />
          </div>

          <div className="stage-block">
            <span className="stage-section-rule pine" />
            <div className="stage-entry-head">
              <span className="stage-line w-55 dark" />
              <span className="stage-line w-20 muted" />
            </div>
            <span className="stage-line w-95" />
            <span className="stage-line w-80" />
            <div className="stage-entry-head spaced">
              <span className="stage-line w-50 dark" />
              <span className="stage-line w-20 muted" />
            </div>
            <span className="stage-line w-90" />
            <span className="stage-line w-70" />
          </div>

          <div className="stage-block">
            <span className="stage-section-rule pine" />
            <div className="stage-two-col">
              <span className="stage-line w-75 dark" />
              <span className="stage-line w-95" />
              <span className="stage-line w-65 dark" />
              <span className="stage-line w-85" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'cv') {
    return (
      <div className="stage-composition stage-composition-cv" key="cv" aria-hidden="true">
        <div className="stage-sheet-back stage-sheet-back-cv">
          <div className="stage-back-rule" />
          <div className="stage-back-rule medium" />
          <div className="stage-back-rule short" />
        </div>
        <div className="stage-paper stage-paper-cv">
          <div className="stage-cv-header">
            <span className="stage-bar dark lg center" />
            <span className="stage-bar muted sm center" />
            <div className="stage-contact-dots centered">
              <span className="stage-pill-line w-24" />
              <span className="stage-pill-line w-28" />
              <span className="stage-pill-line w-20" />
            </div>
            <span className="stage-double-rule" />
          </div>

          <div className="stage-block">
            <span className="stage-section-rule dark" />
            <div className="stage-entry-head">
              <span className="stage-line w-60 dark" />
              <span className="stage-line w-20 muted" />
            </div>
            <span className="stage-line w-80" />
            <span className="stage-line w-65 muted" />
          </div>

          <div className="stage-block">
            <span className="stage-section-rule dark" />
            <div className="stage-citation">
              <span className="stage-line w-100" />
              <span className="stage-line w-85 indent" />
            </div>
            <div className="stage-citation">
              <span className="stage-line w-95" />
              <span className="stage-line w-70 indent" />
            </div>
          </div>

          <div className="stage-block">
            <span className="stage-section-rule dark" />
            <div className="stage-entry-head">
              <span className="stage-line w-55 dark" />
              <span className="stage-line w-20 muted" />
            </div>
            <span className="stage-line w-90" />
            <span className="stage-line w-75" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="stage-composition stage-composition-portfolio" key="portfolio" aria-hidden="true">
      <div className="stage-browser">
        <div className="stage-browser-bar">
          <div className="stage-browser-dots">
            <span />
            <span />
            <span />
          </div>
          <div className="stage-browser-url" />
        </div>
        <div className="stage-browser-body">
          <div className="stage-web-nav">
            <span className="stage-line w-24 dark" />
            <div className="stage-web-links">
              <span className="stage-line w-14" />
              <span className="stage-line w-14" />
              <span className="stage-line w-14" />
            </div>
          </div>
          <div className="stage-web-hero">
            <div className="stage-web-hero-copy">
              <span className="stage-bar dark xl" />
              <span className="stage-line w-90" />
              <span className="stage-line w-70" />
              <span className="stage-web-cta" />
            </div>
            <div className="stage-web-avatar" />
          </div>
          <div className="stage-web-grid">
            <div className="stage-web-card">
              <div className="stage-web-thumb pine" />
              <span className="stage-line w-65 dark" />
              <span className="stage-line w-90" />
            </div>
            <div className="stage-web-card">
              <div className="stage-web-thumb neutral" />
              <span className="stage-line w-70 dark" />
              <span className="stage-line w-85" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingScreen({ onSelect, draftStatus = {} }) {
  const { language, setLanguage, t } = useLanguage();

  const initialPreview = OPTIONS.find(
    ({ id }) => draftStatus?.[id] || (id === 'studentInternship' && draftStatus?.student)
  )?.id || 'studentInternship';

  const [previewMode, setPreviewMode] = useState(initialPreview);

  const tr = (key, fallback) => {
    const value = t(key);
    return value === key ? fallback : value;
  };

  const menuLanguageLabel = tr('common.menuLanguage', language === 'th' ? 'เมนู' : 'Menu');
  const draftSavedLabel = tr('common.draftSaved', language === 'th' ? 'มีฉบับร่าง' : 'Saved draft');
  const currentLanguageCode = language === 'th' ? 'TH' : 'EN';
  const languageSwitchAriaLabel = language === 'th'
    ? `${menuLanguageLabel}: เปลี่ยนภาษาเมนูเป็น English`
    : `${menuLanguageLabel}: Switch interface language to Thai`;

  const getOptionTitle = (id) => (
    id === 'studentInternship'
      ? t('landing.studentInternship.title')
      : id === 'resume'
        ? 'Resume'
        : id === 'cv'
          ? 'CV'
          : 'Portfolio'
  );

  const activeOption = OPTIONS.find((option) => option.id === previewMode) || OPTIONS[0];
  const activeTitle = getOptionTitle(activeOption.id);
  const activeNote = t(`landing.${activeOption.id}.note`);

  return (
    <Box className="home-shell">
      <Box component="header" className="home-topbar">
        <Box component="nav" className="home-nav" aria-label={t('common.appName')}>
          <Box className="home-brand">
            <StudioMark />
            <Typography component="span" className="home-wordmark">
              {t('common.appName')}
            </Typography>
          </Box>
          <Box className="home-nav-meta">
            <span className="home-privacy-badge">
              <LockIcon sx={{ fontSize: 15 }} aria-hidden="true" />
              <span>{t('common.privateInBrowser')}</span>
            </span>
            <Button
              className="language-switcher"
              startIcon={<TranslateIcon sx={{ fontSize: 16 }} aria-hidden="true" />}
              onClick={() => setLanguage(language === 'en' ? 'th' : 'en')}
              aria-label={languageSwitchAriaLabel}
            >
              <span className="language-switcher-prefix">{menuLanguageLabel}:</span>
              <span>{currentLanguageCode}</span>
            </Button>
          </Box>
        </Box>
      </Box>

      <Box component="main" className="home-main">
        <Box className="home-split">
          <Box className="home-editorial">
            <Box className="home-hero">
              <Typography component="h1" className="home-title">
                {t('landing.titleLine1')}
                <br />
                {t('landing.titleLine2')}
              </Typography>
              <Typography className="home-lead">{t('landing.lead')}</Typography>
            </Box>

            <Box className="home-list-section" aria-labelledby="home-choose-heading">
              <Typography component="h2" id="home-choose-heading" className="home-list-heading">
                {t('landing.chooseTitle')}
              </Typography>

              <Box className="home-mode-list">
                {OPTIONS.map(({ id, icon: Icon }) => {
                  const title = getOptionTitle(id);
                  const hasDraft = Boolean(
                    draftStatus?.[id] || (id === 'studentInternship' && draftStatus?.student)
                  );
                  const isActive = previewMode === id;

                  return (
                    <Box
                      component="button"
                      type="button"
                      key={id}
                      className={`home-mode-row${isActive ? ' is-active' : ''}${hasDraft ? ' has-draft' : ''}`}
                      onClick={() => onSelect(id)}
                      onMouseEnter={() => setPreviewMode(id)}
                      onFocus={() => setPreviewMode(id)}
                    >
                      <span className="home-mode-icon" aria-hidden="true">
                        <Icon sx={{ fontSize: 19 }} />
                      </span>
                      <span className="home-mode-body">
                        <span className="home-mode-title-row">
                          <span className="home-mode-title">{title}</span>
                          {hasDraft && (
                            <span className="home-draft-chip">
                              <HistoryIcon sx={{ fontSize: 13 }} aria-hidden="true" />
                              <span>{draftSavedLabel}</span>
                            </span>
                          )}
                        </span>
                        <span className="home-mode-desc">{t(`landing.${id}.description`)}</span>
                      </span>
                      <span className="home-mode-chevron" aria-hidden="true">
                        <ChevronRightIcon sx={{ fontSize: 20 }} />
                      </span>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Box>

          <Box className="home-stage" aria-hidden="true">
            <Box className="home-stage-frame">
              <Box className="home-stage-header">
                <span className="home-stage-title">{activeTitle}</span>
                <span className="home-stage-format">{activeOption.formatTag}</span>
              </Box>
              <Box className="home-stage-canvas">
                <StageMockup mode={activeOption.id} />
              </Box>
              <Typography className="home-stage-note">{activeNote}</Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      <Box component="footer" className="home-footer-wrap">
        <Box className="home-footer">
          <Typography>{t('landing.footer')}</Typography>
          <Typography className="home-footer-brand">{t('common.appName')}</Typography>
        </Box>
      </Box>
    </Box>
  );
}
