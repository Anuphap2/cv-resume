import { Box, Typography, Grid, TextField } from '@mui/material';
import { Check as CheckIcon } from '@mui/icons-material';
import { ACCENT_COLORS, RESUME_TEMPLATES, CV_TEMPLATES, PORTFOLIO_TEMPLATES } from '../../data/defaultData';
import { useLanguage } from '../../i18n';

function TemplateThumbnail({ id, accent }) {
  const isDark = id === 'cyberpunk';
  const isModern = id === 'modern' || id === 'glassmorphism';
  const isProfessional = id === 'professional';
  const paperBg = isDark ? '#14171C' : '#FFFFFF';
  const lineStrong = isDark ? 'rgba(255,255,255,0.78)' : '#14171C';
  const lineMuted = isDark ? 'rgba(255,255,255,0.22)' : '#D5DAE0';

  return (
    <Box
      aria-hidden="true"
      sx={{
        width: '100%',
        height: 82,
        borderRadius: '6px',
        backgroundColor: paperBg,
        border: '1px solid',
        borderColor: isDark ? '#2A303A' : '#E2E5E9',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        mb: 1.5,
      }}
    >
      {isModern ? (
        <Box sx={{ px: 1.25, py: 1, backgroundColor: accent }}>
          <Box sx={{ width: '48%', height: 5, borderRadius: 1, backgroundColor: '#FFFFFF', mb: 0.6 }} />
          <Box sx={{ width: '32%', height: 3, borderRadius: 1, backgroundColor: 'rgba(255,255,255,0.68)' }} />
        </Box>
      ) : (
        <Box
          sx={{
            px: 1.25,
            pt: 1.1,
            pb: 0.75,
            borderBottom: isProfessional ? `2px solid ${accent}` : '1px solid #E2E5E9',
            display: 'flex',
            flexDirection: 'column',
            alignItems: id === 'academic' ? 'center' : 'flex-start',
          }}
        >
          <Box sx={{ width: '46%', height: 5, borderRadius: 1, backgroundColor: lineStrong, mb: 0.55 }} />
          <Box sx={{ width: '30%', height: 3, borderRadius: 1, backgroundColor: isDark ? accent : lineMuted }} />
        </Box>
      )}

      <Box sx={{ p: 1.25, display: 'flex', flexDirection: 'column', gap: 0.65, flex: 1 }}>
        <Box sx={{ width: '28%', height: 3.5, borderRadius: 1, backgroundColor: accent }} />
        <Box sx={{ width: '88%', height: 3, borderRadius: 1, backgroundColor: lineMuted }} />
        <Box sx={{ width: '72%', height: 3, borderRadius: 1, backgroundColor: lineMuted }} />
        <Box sx={{ display: 'flex', gap: 0.75, mt: 0.25 }}>
          <Box sx={{ width: '44%', height: 3, borderRadius: 1, backgroundColor: lineMuted }} />
          <Box sx={{ width: '36%', height: 3, borderRadius: 1, backgroundColor: lineMuted }} />
        </Box>
      </Box>
    </Box>
  );
}

export default function ThemeSelector({ docType, template, accentColor, onTemplateChange, onColorChange }) {
  const { t, language } = useLanguage();
  const templates = docType === 'resume' ? RESUME_TEMPLATES : docType === 'portfolio' ? PORTFOLIO_TEMPLATES : CV_TEMPLATES;
  const swatchValue = accentColor?.value || '#0F5C4D';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Template Selection */}
      <Box>
        <Typography variant="subtitle1" component="h3" sx={{ color: 'var(--text-primary, #14171C)', mb: 0.25, fontWeight: 700, fontSize: '0.96rem' }}>
          {t('theme.title')}
        </Typography>
        <Typography variant="body2" sx={{ color: 'var(--text-muted, #5C6675)', mb: 2, fontSize: '0.84rem' }}>
          {t('theme.description')}
        </Typography>
        <Grid container spacing={1.75}>
          {templates.map((item) => {
            const isSelected = template === item.id;
            return (
              <Grid key={item.id} size={{ xs: 12, sm: 6 }}>
                <Box
                  component="button"
                  type="button"
                  onClick={() => onTemplateChange(item.id)}
                  aria-pressed={isSelected}
                  aria-label={`${item.name} — ${item.description}`}
                  sx={{
                    position: 'relative',
                    width: '100%',
                    minHeight: 44,
                    p: 1.75,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    textAlign: 'left',
                    borderRadius: '10px',
                    border: isSelected
                      ? '2px solid var(--accent, #0F5C4D)'
                      : '1px solid var(--border, #E2E5E9)',
                    backgroundColor: isSelected ? 'var(--accent-bg, #EBF3F1)' : '#FFFFFF',
                    cursor: 'pointer',
                    appearance: 'none',
                    boxShadow: 'none',
                    transition: 'border-color 150ms ease, background-color 150ms ease',
                    '&:hover': {
                      borderColor: isSelected ? 'var(--accent, #0F5C4D)' : 'var(--border-accent, #C3DDD7)',
                      backgroundColor: isSelected ? 'var(--accent-bg, #EBF3F1)' : 'var(--bg-glass, #FBFBFC)',
                    },
                    '&:focus-visible': {
                      outline: '2px solid var(--accent, #0F5C4D)',
                      outlineOffset: '2px',
                    },
                  }}
                >
                  {isSelected && (
                    <Box
                      component="span"
                      aria-hidden="true"
                      sx={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        backgroundColor: 'var(--accent, #0F5C4D)',
                        color: '#FFFFFF',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <CheckIcon sx={{ fontSize: 14 }} />
                    </Box>
                  )}

                  <TemplateThumbnail id={item.id} accent={swatchValue} />

                  <Typography
                    component="span"
                    sx={{
                      fontWeight: 700,
                      fontSize: '0.92rem',
                      color: isSelected ? 'var(--accent, #0F5C4D)' : 'var(--text-primary, #14171C)',
                      lineHeight: 1.3,
                    }}
                  >
                    {item.name}
                  </Typography>
                  <Typography
                    component="span"
                    sx={{
                      color: 'var(--text-muted, #5C6675)',
                      fontSize: '0.78rem',
                      lineHeight: 1.4,
                      mt: 0.25,
                    }}
                  >
                    {item.description}
                  </Typography>
                </Box>
              </Grid>
            );
          })}
        </Grid>
      </Box>

      <Box component="hr" sx={{ border: 0, borderTop: '1px solid var(--border, #E2E5E9)', m: 0 }} />

      {/* Accent Color Selection */}
      <Box>
        <Typography variant="subtitle1" component="h3" sx={{ color: 'var(--text-primary, #14171C)', mb: 0.25, fontWeight: 700, fontSize: '0.96rem' }}>
          {t('theme.colorTitle')}
        </Typography>
        <Typography variant="body2" sx={{ color: 'var(--text-muted, #5C6675)', mb: 2, fontSize: '0.84rem' }}>
          {t('theme.colorDescription')}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Box className="color-swatches" sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
            {ACCENT_COLORS.map((c) => {
              const isSelected = accentColor.name === c.name;
              return (
                <Box
                  key={c.name}
                  component="button"
                  type="button"
                  className={`color-swatch ${isSelected ? 'active' : ''}`}
                  onClick={() => onColorChange(c)}
                  title={c.name}
                  aria-label={language === 'th' ? `สีเน้น ${c.name}` : `Accent color ${c.name}`}
                  aria-pressed={isSelected}
                  sx={{
                    width: 44,
                    height: 44,
                    minWidth: 44,
                    minHeight: 44,
                    p: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '10px',
                    border: 0,
                    backgroundColor: 'transparent',
                    cursor: 'pointer',
                    transition: 'transform 150ms ease, background-color 150ms ease',
                    '&:hover': {
                      backgroundColor: 'var(--bg-glass, #F7F8FA)',
                      transform: 'scale(1.04)',
                    },
                    '&:focus-visible': {
                      outline: '2px solid var(--accent, #0F5C4D)',
                      outlineOffset: '2px',
                    },
                  }}
                >
                  <Box
                    component="span"
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      backgroundColor: c.value,
                      border: isSelected ? '2px solid #FFFFFF' : '1px solid rgba(20, 23, 28, 0.14)',
                      boxShadow: isSelected ? '0 0 0 2px var(--accent, #0F5C4D)' : 'none',
                      display: 'grid',
                      placeItems: 'center',
                      color: '#FFFFFF',
                    }}
                  >
                    {isSelected && <CheckIcon sx={{ fontSize: 15 }} />}
                  </Box>
                </Box>
              );
            })}
          </Box>

          {/* Custom Hex Color Picker */}
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1.25,
              backgroundColor: 'var(--bg-input, #FBFBFC)',
              border: '1px solid var(--border, #E2E5E9)',
              px: 1.25,
              py: 0.25,
              minHeight: 44,
              borderRadius: '10px',
            }}
          >
            <Typography
              variant="caption"
              component="label"
              htmlFor="theme-custom-color"
              sx={{ color: 'var(--text-secondary, #4B5563)', fontWeight: 600, fontSize: '0.8rem' }}
            >
              {t('theme.custom')}
            </Typography>
            <Box
              id="theme-custom-color"
              component="input"
              type="color"
              aria-label={language === 'th' ? 'เลือกสีเน้นเอง' : 'Pick custom accent color'}
              value={swatchValue.startsWith('#') && swatchValue.length === 7 ? swatchValue : '#0F5C4D'}
              onChange={(e) => onColorChange({ name: 'Custom', value: e.target.value, light: e.target.value + '22' })}
              sx={{
                width: 44,
                height: 44,
                minWidth: 44,
                minHeight: 44,
                p: 0.5,
                border: '1px solid var(--border, #E2E5E9)',
                borderRadius: '8px',
                cursor: 'pointer',
                background: 'transparent',
                '&:focus-visible': {
                  outline: '2px solid var(--accent, #0F5C4D)',
                  outlineOffset: '2px',
                },
              }}
            />
            <TextField
              variant="standard"
              value={accentColor.value}
              onChange={(e) => onColorChange({ name: 'Custom', value: e.target.value, light: e.target.value + '22' })}
              placeholder="#0F5C4D"
              slotProps={{
                htmlInput: {
                  'aria-label': language === 'th' ? 'รหัสสี Hex' : 'Hex color code',
                },
                input: {
                  disableUnderline: true,
                  style: {
                    width: '74px',
                    color: 'var(--text-primary, #14171C)',
                    fontSize: '0.84rem',
                    fontFamily: 'monospace',
                    fontVariantNumeric: 'tabular-nums',
                  },
                },
              }}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
