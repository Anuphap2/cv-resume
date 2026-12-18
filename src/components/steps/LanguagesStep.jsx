import { Box, Grid, TextField, Button, Paper, IconButton, Chip, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { PROFICIENCY_LEVELS } from '../../data/defaultData';
import { useLanguage } from '../../i18n';

export default function LanguagesStep({ data, onChange }) {
  const { t, language } = useLanguage();
  const addEntry = () => {
    onChange([
      ...data,
      { id: crypto.randomUUID(), language: '', proficiency: 'Intermediate' },
    ]);
  };

  const removeEntry = (id) => {
    if (data.length <= 1) return;
    onChange(data.filter((e) => e.id !== id));
  };

  const updateEntry = (id, field, value) => {
    onChange(data.map((e) => (e.id === id ? { ...e, [field]: value } : e)));
  };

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
                aria-label={language === 'th' ? `ลบภาษา #${index + 1}` : `Remove language #${index + 1}`}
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
                label={t('languages.language')}
                variant="outlined"
                placeholder={t('languages.languagePlaceholder')}
                value={entry.language || ''}
                onChange={(e) => updateEntry(entry.id, 'language', e.target.value)}
                slotProps={{
                  inputLabel: { shrink: true },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth variant="outlined">
                <InputLabel shrink id={`proficiency-label-${entry.id}`}>{t('languages.proficiency')}</InputLabel>
                <Select
                  labelId={`proficiency-label-${entry.id}`}
                  label={t('languages.proficiency')}
                  value={entry.proficiency || 'Intermediate'}
                  onChange={(e) => updateEntry(entry.id, 'proficiency', e.target.value)}
                  notched
                >
                  {PROFICIENCY_LEVELS.map((level) => (
                    <MenuItem key={level} value={level}>
                      {level}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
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
        {t('languages.add')}
      </Button>
    </Box>
  );
}
