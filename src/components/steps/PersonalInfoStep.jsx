import { useRef, useState } from 'react';
import { Box, Typography, Grid, TextField, InputAdornment, Button, IconButton } from '@mui/material';
import { UploadFile as UploadFileIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useLanguage } from '../../i18n';

const stripUrlProtocol = (value = '') =>
  String(value)
    .trim()
    .replace(/^(?:https?:\/\/)+/i, '')
    .replace(/^www\./i, '');

const stripLinkedInPrefix = (value = '') =>
  stripUrlProtocol(value)
    .replace(/^(?:[a-z]{2}\.)?linkedin\.com\/in\//i, '')
    .replace(/^\/+/, '');

const stripGitHubPrefix = (value = '') =>
  stripUrlProtocol(value)
    .replace(/^github\.com\//i, '')
    .replace(/^\/+/, '');

export default function PersonalInfoStep({ data, onChange, docType }) {
  const { t } = useLanguage();
  const [photoError, setPhotoError] = useState('');
  const fileInputRef = useRef(null);

  const update = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  const getLabel = () => {
    if (docType === 'resume') return t('personal.jobTitle');
    if (docType === 'portfolio') return t('personal.tagline');
    return t('personal.professionalTitle');
  };

  const getPlaceholder = () => {
    if (docType === 'resume') return t('personal.jobTitlePlaceholder');
    if (docType === 'portfolio') return t('personal.taglinePlaceholder');
    return t('personal.professionalTitlePlaceholder');
  };

  const getValueKey = () => {
    if (docType === 'resume') return 'jobTitle';
    if (docType === 'portfolio') return 'tagline';
    return 'title';
  };

  const handlePhotoUpload = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError(t('personal.invalidImage'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const maxSize = 1200;
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        onChange({ ...data, photoUrl: canvas.toDataURL('image/jpeg', 0.82) });
        setPhotoError('');
      };
      image.onerror = () => setPhotoError(t('personal.unreadableImage'));
      image.src = reader.result;
    };
    reader.onerror = () => setPhotoError(t('personal.unreadableImage'));
    reader.readAsDataURL(file);
  };

  const removePhoto = () => onChange({ ...data, photoUrl: '' });

  const githubPlaceholder = (t('personal.githubPlaceholder') || 'username').replace(/^github\.com\//i, '');

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Inline profile photo row directly on white paper */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2.25,
          flexWrap: 'wrap',
        }}
      >
        {data.photoUrl ? (
          <Box
            component="img"
            src={data.photoUrl}
            alt="Profile preview"
            sx={{
              width: 68,
              height: 84,
              flexShrink: 0,
              objectFit: 'cover',
              borderRadius: '10px',
              border: '1px solid var(--border, #E2E5E9)',
              display: 'block',
            }}
          />
        ) : (
          <Box
            sx={{
              width: 68,
              height: 84,
              flexShrink: 0,
              borderRadius: '10px',
              border: '1px solid var(--border, #E2E5E9)',
              backgroundColor: 'var(--bg-glass, #F7F8FA)',
              color: 'var(--text-muted, #5C6675)',
              display: 'grid',
              placeItems: 'center',
              px: 1,
              fontSize: '0.72rem',
              fontWeight: 500,
              textAlign: 'center',
              lineHeight: 1.3,
            }}
          >
            {t('personal.noPhoto')}
          </Box>
        )}

        <Box sx={{ flex: '1 1 220px', minWidth: 0 }}>
          <Typography
            variant="subtitle2"
            sx={{
              color: 'var(--text-primary, #14171C)',
              fontWeight: 650,
              fontSize: '0.9rem',
              lineHeight: 1.35,
            }}
          >
            {t('personal.photoTitle')}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              display: 'block',
              color: 'var(--text-muted, #5C6675)',
              fontSize: '0.78rem',
              lineHeight: 1.45,
              mt: 0.25,
              mb: 1.25,
            }}
          >
            {t('personal.photoNote')}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <input
              ref={fileInputRef}
              hidden
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handlePhotoUpload}
            />
            <Button
              type="button"
              size="small"
              variant="outlined"
              startIcon={<UploadFileIcon sx={{ fontSize: 18 }} />}
              onClick={() => fileInputRef.current?.click()}
              sx={{
                minHeight: 44,
                px: 1.75,
                borderRadius: '10px',
                borderColor: 'var(--border-light, #D5DAE0)',
                color: 'var(--text-primary, #14171C)',
                backgroundColor: '#FFFFFF',
                fontWeight: 600,
                textTransform: 'none',
                '&:hover': {
                  borderColor: 'var(--accent, #0F5C4D)',
                  backgroundColor: 'var(--accent-bg, #EBF3F1)',
                  color: 'var(--accent, #0F5C4D)',
                },
              }}
            >
              {data.photoUrl ? t('personal.replace') : t('personal.upload')}
            </Button>
            {data.photoUrl && (
              <IconButton
                onClick={removePhoto}
                aria-label={t('personal.remove')}
                sx={{
                  minWidth: 44,
                  minHeight: 44,
                  borderRadius: '10px',
                  color: 'var(--text-muted, #5C6675)',
                  '&:hover': {
                    color: 'var(--danger, #B42318)',
                    backgroundColor: 'var(--danger-bg, #FEF3F2)',
                  },
                }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            )}
          </Box>
          {photoError && (
            <Typography
              variant="caption"
              role="alert"
              sx={{ display: 'block', color: 'var(--danger, #B42318)', mt: 0.75, fontWeight: 500 }}
            >
              {photoError}
            </Typography>
          )}
        </Box>
      </Box>

      {/* Quiet hairline between photo and identity/contact fields */}
      <Box component="hr" sx={{ border: 0, borderTop: '1px solid var(--border, #E2E5E9)', m: 0 }} />

      {/* Identity & contact */}
      <Grid container spacing={2.25}>
        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            required
            label={t('personal.fullName')}
            variant="outlined"
            placeholder={t('personal.fullNamePlaceholder')}
            value={data.fullName || ''}
            onChange={(e) => update('fullName', e.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
            }}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            label={getLabel()}
            variant="outlined"
            placeholder={getPlaceholder()}
            value={data[getValueKey()] || ''}
            onChange={(e) => update(getValueKey(), e.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            fullWidth
            required
            type="email"
            label={t('personal.email')}
            variant="outlined"
            placeholder={t('personal.emailPlaceholder')}
            value={data.email || ''}
            onChange={(e) => update('email', e.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            fullWidth
            type="tel"
            label={t('personal.phone')}
            variant="outlined"
            placeholder={t('personal.phonePlaceholder')}
            value={data.phone || ''}
            onChange={(e) => update('phone', e.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
            }}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            label={t('personal.location')}
            variant="outlined"
            placeholder={t('personal.locationPlaceholder')}
            value={data.location || ''}
            onChange={(e) => update('location', e.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
            }}
          />
        </Grid>
      </Grid>

      {/* Quiet hairline between contact and links */}
      <Box component="hr" sx={{ border: 0, borderTop: '1px solid var(--border, #E2E5E9)', m: 0 }} />

      {/* Links & profiles */}
      <Grid container spacing={2.25}>
        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            label={t('personal.linkedin')}
            variant="outlined"
            placeholder={t('personal.linkedinPlaceholder')}
            value={data.linkedin ? stripLinkedInPrefix(data.linkedin) : ''}
            onChange={(e) => {
              const cleaned = stripLinkedInPrefix(e.target.value);
              update('linkedin', cleaned ? `linkedin.com/in/${cleaned}` : '');
            }}
            slotProps={{
              inputLabel: { shrink: true },
              input: {
                startAdornment: (
                  <InputAdornment
                    position="start"
                    sx={{ mr: 0.5, '& .MuiTypography-root': { fontSize: '0.84rem', color: 'var(--text-muted, #5C6675)' } }}
                  >
                    linkedin.com/in/
                  </InputAdornment>
                ),
              },
            }}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            label={docType === 'cv' ? t('personal.orcid') : t('personal.website')}
            variant="outlined"
            placeholder={docType === 'cv' ? t('personal.orcidPlaceholder') : t('personal.websitePlaceholder')}
            value={
              docType === 'cv'
                ? (data.orcid || '')
                : (data.website ? stripUrlProtocol(data.website) : '')
            }
            onChange={(e) => {
              if (docType === 'cv') {
                update('orcid', e.target.value);
                return;
              }
              const cleaned = stripUrlProtocol(e.target.value);
              update('website', cleaned ? `https://${cleaned}` : '');
            }}
            slotProps={{
              inputLabel: { shrink: true },
              input: {
                startAdornment: docType === 'cv' ? null : (
                  <InputAdornment
                    position="start"
                    sx={{ mr: 0.5, '& .MuiTypography-root': { fontSize: '0.84rem', color: 'var(--text-muted, #5C6675)' } }}
                  >
                    https://
                  </InputAdornment>
                ),
              },
            }}
          />
        </Grid>

        {docType === 'cv' && (
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label={t('personal.website')}
              variant="outlined"
              placeholder={t('personal.websitePlaceholder')}
              value={data.website ? stripUrlProtocol(data.website) : ''}
              onChange={(e) => {
                const cleaned = stripUrlProtocol(e.target.value);
                update('website', cleaned ? `https://${cleaned}` : '');
              }}
              slotProps={{
                inputLabel: { shrink: true },
                input: {
                  startAdornment: (
                    <InputAdornment
                      position="start"
                      sx={{ mr: 0.5, '& .MuiTypography-root': { fontSize: '0.84rem', color: 'var(--text-muted, #5C6675)' } }}
                    >
                      https://
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
        )}

        {(docType === 'resume' || docType === 'portfolio') && (
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label={t('personal.github')}
              variant="outlined"
              placeholder={githubPlaceholder}
              value={data.github ? stripGitHubPrefix(data.github) : ''}
              onChange={(e) => {
                const cleaned = stripGitHubPrefix(e.target.value);
                update('github', cleaned ? `github.com/${cleaned}` : '');
              }}
              slotProps={{
                inputLabel: { shrink: true },
                input: {
                  startAdornment: (
                    <InputAdornment
                      position="start"
                      sx={{ mr: 0.5, '& .MuiTypography-root': { fontSize: '0.84rem', color: 'var(--text-muted, #5C6675)' } }}
                    >
                      github.com/
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
