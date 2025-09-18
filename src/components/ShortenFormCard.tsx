import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  Box,
  Typography,
  Chip,
  FormControlLabel,
  Switch,
  IconButton,
  Tooltip,
  Collapse,
} from '@mui/material';
import {
  Add,
  Remove,
  ExpandMore,
  ExpandLess,
} from '@mui/icons-material';
import { MockApiAdapter } from '../api';
import { generateShortcode, isValidShortcode } from '../utils/shortcode';
import { getExpiryTimestamp } from '../utils/time';
import { validateUrl, validateShortcode, validateExpiryMinutes } from '../utils/validators';
import { Log } from '../utils/logger';

interface ShortenFormCardProps {
  api: MockApiAdapter;
  onUrlCreated: (shortUrl: any) => void;
  onError: (error: Error) => void;
}

interface BatchRow {
  id: string;
  url: string;
  shortcode: string;
  minutes: string;
  errors: {
    url?: string;
    shortcode?: string;
    minutes?: string;
  };
}

const ShortenFormCard: React.FC<ShortenFormCardProps> = ({
  api,
  onUrlCreated,
  onError,
}) => {
  const [singleMode, setSingleMode] = useState(true);
  const [batchRows, setBatchRows] = useState<BatchRow[]>([
    { id: '1', url: '', shortcode: '', minutes: '', errors: {} }
  ]);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    Log("frontend", "info", "component", "ShortenFormCard component mounted");
  }, []);

  const [singleUrl, setSingleUrl] = useState('');
  const [singleShortcode, setSingleShortcode] = useState('');
  const [singleMinutes, setSingleMinutes] = useState('30');
  const [singleErrors, setSingleErrors] = useState<{
    url?: string;
    shortcode?: string;
    minutes?: string;
  }>({});

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    Log("frontend", "info", "component", "Single URL form submitted");
    
    // Validate
    const urlValidation = validateUrl(singleUrl);
    const shortcodeValidation = validateShortcode(singleShortcode, new Set());
    const minutesValidation = validateExpiryMinutes(singleMinutes);
    
    const errors = {
      url: urlValidation.isValid ? undefined : urlValidation.message,
      shortcode: shortcodeValidation.isValid ? undefined : shortcodeValidation.message,
      minutes: minutesValidation.isValid ? undefined : minutesValidation.message,
    };
    
    setSingleErrors(errors);
    
    if (Object.values(errors).some(error => error !== undefined)) {
      Log("frontend", "warn", "component", "Single URL form validation failed");
      return;
    }

    try {
      const finalShortcode = singleShortcode.trim() || generateShortcode();
      const finalMinutes = parseInt(singleMinutes.trim() || '30', 10);
      
      Log("frontend", "info", "component", `Creating short URL with shortcode: ${finalShortcode}`);
      
      const shortUrl = await api.createShortUrl({
        longUrl: singleUrl,
        shortcode: finalShortcode,
        expiresAt: getExpiryTimestamp(finalMinutes),
      });
      
      Log("frontend", "info", "component", `Short URL created successfully: ${finalShortcode}`);
      onUrlCreated(shortUrl);
      
      // Reset form
      setSingleUrl('');
      setSingleShortcode('');
      setSingleMinutes('30');
      setSingleErrors({});
      
    } catch (error) {
      Log("frontend", "error", "component", `Failed to create short URL: ${(error as Error).message}`);
      onError(error as Error);
    }
  };

  const handleBatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all rows
    const updatedRows = batchRows.map(row => {
      const urlValidation = validateUrl(row.url);
      const shortcodeValidation = validateShortcode(row.shortcode, new Set());
      const minutesValidation = validateExpiryMinutes(row.minutes);
      
      return {
        ...row,
        errors: {
          url: urlValidation.isValid ? undefined : urlValidation.message,
          shortcode: shortcodeValidation.isValid ? undefined : shortcodeValidation.message,
          minutes: minutesValidation.isValid ? undefined : minutesValidation.message,
        }
      };
    });
    
    setBatchRows(updatedRows);
    
    // Check if any row has errors
    if (updatedRows.some(row => Object.values(row.errors).some(error => error !== undefined))) {
      return;
    }

    try {
      const createdUrls = [];
      for (const row of updatedRows) {
        if (!row.url.trim()) continue; // Skip empty rows
        
        const finalShortcode = row.shortcode.trim() || generateShortcode();
        const finalMinutes = parseInt(row.minutes.trim() || '30', 10);
        
        const shortUrl = await api.createShortUrl({
          longUrl: row.url,
          shortcode: finalShortcode,
          expiresAt: getExpiryTimestamp(finalMinutes),
        });
        
        createdUrls.push(shortUrl);
      }
      
      // Notify parent of all created URLs
      createdUrls.forEach(url => onUrlCreated(url));
      
      // Reset batch form
      setBatchRows([{ id: '1', url: '', shortcode: '', minutes: '', errors: {} }]);
      
    } catch (error) {
      onError(error as Error);
    }
  };

  const addBatchRow = () => {
    if (batchRows.length < 5) {
      setBatchRows(prev => [
        ...prev,
        { id: Date.now().toString(), url: '', shortcode: '', minutes: '', errors: {} }
      ]);
    }
  };

  const removeBatchRow = (id: string) => {
    if (batchRows.length > 1) {
      setBatchRows(prev => prev.filter(row => row.id !== id));
    }
  };

  const updateBatchRow = (id: string, field: keyof BatchRow, value: string) => {
    setBatchRows(prev =>
      prev.map(row =>
        row.id === id ? { ...row, [field]: value, errors: { ...row.errors, [field]: undefined } } : row
      )
    );
  };

  const generateRandomShortcode = () => {
    setSingleShortcode(generateShortcode());
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <FormControlLabel
            control={
              <Switch
                checked={!singleMode}
                onChange={(e) => setSingleMode(!e.target.checked)}
                color="primary"
              />
            }
            label={singleMode ? 'Single URL' : 'Batch Mode (up to 5)'}
          />
          
          {!singleMode && (
            <IconButton
              onClick={() => setExpanded(!expanded)}
              sx={{ ml: 'auto' }}
            >
              {expanded ? <ExpandLess /> : <ExpandMore />}
            </IconButton>
          )}
        </Box>

        {singleMode ? (
          <form onSubmit={handleSingleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Long URL"
                  value={singleUrl}
                  onChange={(e) => {
                    setSingleUrl(e.target.value);
                    setSingleErrors(prev => ({ ...prev, url: undefined }));
                  }}
                  error={!!singleErrors.url}
                  helperText={singleErrors.url}
                  placeholder="https://example.com"
                  required
                />
              </Grid>

              <Grid item xs={8}>
                <TextField
                  fullWidth
                  label="Custom Shortcode (optional)"
                  value={singleShortcode}
                  onChange={(e) => {
                    setSingleShortcode(e.target.value);
                    setSingleErrors(prev => ({ ...prev, shortcode: undefined }));
                  }}
                  error={!!singleErrors.shortcode}
                  helperText={singleErrors.shortcode || '3-24 alphanumeric characters'}
                />
              </Grid>

              <Grid item xs={4}>
                <Tooltip title="Generate random shortcode">
                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={generateRandomShortcode}
                    sx={{ height: '56px' }}
                  >
                    Generate
                  </Button>
                </Tooltip>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Expiry Minutes"
                  type="number"
                  value={singleMinutes}
                  onChange={(e) => {
                    setSingleMinutes(e.target.value);
                    setSingleErrors(prev => ({ ...prev, minutes: undefined }));
                  }}
                  error={!!singleErrors.minutes}
                  helperText={singleErrors.minutes || 'Default: 30 minutes'}
                  inputProps={{ min: 1, max: 525600 }}
                />
              </Grid>

              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={!singleUrl.trim()}
                >
                  Shorten URL
                </Button>
              </Grid>
            </Grid>
          </form>
        ) : (
          <Collapse in={expanded}>
            <form onSubmit={handleBatchSubmit}>
              <Grid container spacing={2}>
                {batchRows.map((row, index) => (
                  <React.Fragment key={row.id}>
                    <Grid item xs={12} sm={5}>
                      <TextField
                        fullWidth
                        label={`URL ${index + 1}`}
                        value={row.url}
                        onChange={(e) => updateBatchRow(row.id, 'url', e.target.value)}
                        error={!!row.errors.url}
                        helperText={row.errors.url}
                        placeholder="https://example.com"
                      />
                    </Grid>

                    <Grid item xs={8} sm={3}>
                      <TextField
                        fullWidth
                        label="Shortcode"
                        value={row.shortcode}
                        onChange={(e) => updateBatchRow(row.id, 'shortcode', e.target.value)}
                        error={!!row.errors.shortcode}
                        helperText={row.errors.shortcode}
                      />
                    </Grid>

                    <Grid item xs={4} sm={2}>
                      <TextField
                        fullWidth
                        label="Mins"
                        type="number"
                        value={row.minutes}
                        onChange={(e) => updateBatchRow(row.id, 'minutes', e.target.value)}
                        error={!!row.errors.minutes}
                        helperText={row.errors.minutes}
                        inputProps={{ min: 1, max: 525600 }}
                      />
                    </Grid>

                    <Grid item xs={2} sm={2}>
                      <IconButton
                        onClick={() => removeBatchRow(row.id)}
                        disabled={batchRows.length === 1}
                        sx={{ height: '56px', width: '56px' }}
                      >
                        <Remove />
                      </IconButton>
                    </Grid>
                  </React.Fragment>
                ))}

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button
                      variant="outlined"
                      onClick={addBatchRow}
                      disabled={batchRows.length >= 5}
                      startIcon={<Add />}
                    >
                      Add Row
                    </Button>

                    <Button
                      type="submit"
                      variant="contained"
                      disabled={batchRows.every(row => !row.url.trim())}
                    >
                      Shorten All
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </form>
          </Collapse>
        )}
      </CardContent>
    </Card>
  );
};

export default ShortenFormCard;