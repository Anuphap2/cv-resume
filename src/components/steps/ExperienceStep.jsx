import { Box, Grid, TextField, Button, Paper, IconButton, FormControlLabel, Checkbox, Chip } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useLanguage } from '../../i18n';

export default function ExperienceStep({ data, onChange, docType }) {
  const { t, language } = useLanguage();
  const addEntry = () => {
    onChange([
      ...data,
      {
        id: crypto.randomUUID(),
        [docType === 'cv' ? 'organization' : 'company']: '',
        position: '',
        startDate: '',
        endDate: '',
        current: false,
        description: '',
      },
    ]);
  };

  const removeEntry = (id) => {
    if (data.length <= 1) return;
    onChange(data.filter((e) => e.id !== id));
  };

  const updateEntry = (id, field, value) => {
    onChange(data.map((e) => (e.id === id ? { ...e, [field]: value } : e)));
  };

  const datePlaceholder = language === 'th' ? 'เช่น 2024-05 (YYYY-MM)' : 'e.g. 2024-05 (YYYY-MM)';
  const dateHelper = language === 'th' ? 'รูปแบบ YYYY-MM หรือปี ค.ศ.' : 'Format YYYY-MM or year';
  const presentLabel = language === 'th' ? 'ปัจจุบัน' : 'Present';

  return (
    <Box sx={{ animation: 'fadeIn 0.3s ease-out' }}>
      {data.map((entry, index) => (
        <Paper
          key={entry.id}
          variant="outlined"
          sx={{
            p: { xs: 2, sm: 3 },
            mb: 2.5,
            backgroundColor: 'var(--bg-glass)',
            borderColor: 'var(--border)',
            position: 'relative',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Chip
              label={`#${index + 1}`}
              size="small"
              sx={{
                backgroundColor: 'var(--accent-bg)',
                color: 'var(--accent-light)',
                fontWeight: 600,
                border: '1px solid var(--border-accent)',
              }}
            />
            {data.length > 1 && (
              <IconButton
                onClick={() => removeEntry(entry.id)}
                aria-label={language === 'th' ? `ลบประสบการณ์ทำงาน #${index + 1}` : `Remove experience #${index + 1}`}
                sx={{
                  minWidth: 44,
                  minHeight: 44,
                  color: 'var(--text-muted)',
                  '&:hover': { color: 'var(--danger)', backgroundColor: 'var(--danger-bg)' },
                }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            )}
          </Box>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label={docType === 'cv' ? t('experience.organization') : t('experience.company')}
                variant="outlined"
                placeholder={docType === 'cv' ? t('experience.organizationPlaceholder') : t('experience.companyPlaceholder')}
                value={entry.company || entry.organization || ''}
                onChange={(e) =>
                  updateEntry(entry.id, docType === 'cv' ? 'organization' : 'company', e.target.value)
                }
                slotProps={{
                  inputLabel: { shrink: true },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label={t('experience.position')}
                variant="outlined"
                placeholder={t('experience.positionPlaceholder')}
                value={entry.position || ''}
                onChange={(e) => updateEntry(entry.id, 'position', e.target.value)}
                slotProps={{
                  inputLabel: { shrink: true },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                type="text"
                label={t('experience.startDate')}
                variant="outlined"
                placeholder={datePlaceholder}
                helperText={dateHelper}
                value={entry.startDate || ''}
                onChange={(e) => updateEntry(entry.id, 'startDate', e.target.value.slice(0, 16))}
                slotProps={{
                  inputLabel: { shrink: true },
                  htmlInput: { maxLength: 16 },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                type="text"
                label={t('experience.endDate')}
                variant="outlined"
                placeholder={entry.current ? presentLabel : datePlaceholder}
                helperText={entry.current ? undefined : dateHelper}
                value={entry.current ? presentLabel : (entry.endDate || '')}
                disabled={entry.current}
                onChange={(e) => updateEntry(entry.id, 'endDate', e.target.value.slice(0, 16))}
                slotProps={{
                  inputLabel: { shrink: true },
                  htmlInput: { maxLength: 16 },
                }}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={entry.current || false}
                    onChange={(e) => updateEntry(entry.id, 'current', e.target.checked)}
                    sx={{ color: 'var(--border-light)', '&.Mui-checked': { color: 'var(--accent)' } }}
                  />
                }
                label={<span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{t('experience.current')}</span>}
                sx={{ mt: 0.5, minHeight: 44 }}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label={t('experience.description')}
                variant="outlined"
                placeholder={t('experience.descriptionPlaceholder')}
                value={entry.description || ''}
                onChange={(e) => updateEntry(entry.id, 'description', e.target.value)}
                slotProps={{
                  inputLabel: { shrink: true },
                }}
              />
            </Grid>
          </Grid>
        </Paper>
      ))}

      <Button
        fullWidth
        variant="outlined"
        startIcon={<AddIcon />}
        onClick={addEntry}
        sx={{
          py: 1.25,
          minHeight: 44,
          borderStyle: 'dashed',
          borderColor: 'var(--border-light)',
          color: 'var(--text-secondary)',
          textTransform: 'none',
          '&:hover': {
            borderColor: 'var(--accent)',
            color: 'var(--accent-light)',
            backgroundColor: 'var(--accent-bg)',
          },
        }}
      >
        {t('experience.add')}
      </Button>
    </Box>
  );
}
