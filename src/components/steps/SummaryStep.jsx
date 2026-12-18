import { Box, TextField } from '@mui/material';
import { useLanguage } from '../../i18n';

export default function SummaryStep({ data, onChange, docType }) {
  const { t } = useLanguage();

  const getLabel = () => {
    if (docType === 'resume') return t('summary.resumeLabel');
    if (docType === 'portfolio') return t('summary.portfolioLabel');
    return t('summary.cvLabel');
  };

  const getPlaceholder = () => {
    if (docType === 'resume') {
      return t('summary.resumePlaceholder');
    }
    if (docType === 'portfolio') {
      return t('summary.portfolioPlaceholder');
    }
    return t('summary.cvPlaceholder');
  };

  return (
    <Box sx={{ animation: 'fadeIn 0.3s ease-out' }}>
      <TextField
        fullWidth
        multiline
        rows={6}
        label={getLabel()}
        variant="outlined"
        placeholder={getPlaceholder()}
        value={data || ''}
        onChange={(e) => onChange(e.target.value)}
        slotProps={{
          inputLabel: { shrink: true },
        }}
      />
    </Box>
  );
}
