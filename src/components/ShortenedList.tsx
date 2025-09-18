import React, { useEffect } from 'react';
import {
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Tooltip,
  Chip,
  Box,
  Typography,
  Divider,
} from '@mui/material';
import {
  ContentCopy,
  OpenInNew,
  Delete,
  Analytics,
} from '@mui/icons/material';
import { formatExpiryDate, getTimeLeft, isExpired } from '../utils/time';
import { extractDomain } from '../utils/url';
import { Log } from '../utils/logger';

interface ShortenedUrl {
  id: string;
  longUrl: string;
  shortcode: string;
  createdAt: number;
  expiresAt: number;
  clicks: number;
}

interface ShortenedListProps {
  urls: ShortenedUrl[];
  onUrlDeleted: (shortcode: string) => void;
}

const ShortenedList: React.FC<ShortenedListProps> = ({ urls, onUrlDeleted }) => {
  useEffect(() => {
    Log("frontend", "info", "component", `ShortenedList component mounted with ${urls.length} URLs`);
  }, [urls.length]);

  const handleCopy = async (shortcode: string) => {
    const shortUrl = `${window.location.origin}/${shortcode}`;
    try {
      await navigator.clipboard.writeText(shortUrl);
      Log("frontend", "info", "component", `Short URL copied to clipboard: ${shortcode}`);
      // Show success toast (handled by parent)
    } catch (error) {
      Log("frontend", "error", "component", `Failed to copy short URL to clipboard: ${(error as Error).message}`);
      console.warn('Failed to copy to clipboard:', error);
    }
  };

  const handleOpen = (shortcode: string) => {
    const shortUrl = `${window.location.origin}/${shortcode}`;
    Log("frontend", "info", "component", `Opening short URL in new tab: ${shortcode}`);
    window.open(shortUrl, '_blank');
  };

  const handleDelete = (shortcode: string) => {
    if (window.confirm('Are you sure you want to delete this short URL?')) {
      Log("frontend", "info", "component", `Deleting short URL: ${shortcode}`);
      onUrlDeleted(shortcode);
    }
  };

  if (urls.length === 0) {
    return (
      <Box textAlign="center" py={4}>
        <Typography variant="body2" color="text.secondary">
          No URLs shortened yet. Create your first short URL!
        </Typography>
      </Box>
    );
  }

  return (
    <List>
      {urls.map((url, index) => (
        <React.Fragment key={url.id}>
          <ListItem
            sx={{
              borderRadius: 2,
              mb: 1,
              bgcolor: 'background.default',
              '&:hover': {
                bgcolor: 'action.hover',
              },
            }}
          >
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Typography
                    variant="body1"
                    sx={{
                      fontWeight: 500,
                      fontFamily: 'monospace',
                      color: 'primary.main',
                    }}
                  >
                    {window.location.host}/{url.shortcode}
                  </Typography>
                  <Chip
                    label={getTimeLeft(url.expiresAt)}
                    size="small"
                    color={isExpired(url.expiresAt) ? 'error' : 'default'}
                    variant="outlined"
                  />
                </Box>
              }
              secondary={
                <Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    → {extractDomain(url.longUrl)}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <Chip
                      label={`${url.clicks} clicks`}
                      size="small"
                      variant="outlined"
                    />
                    <Typography variant="caption" color="text.secondary">
                      Expires: {formatExpiryDate(url.expiresAt)}
                    </Typography>
                  </Box>
                </Box>
              }
            />
            
            <ListItemSecondaryAction>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <Tooltip title="Copy to clipboard">
                  <IconButton
                    onClick={() => handleCopy(url.shortcode)}
                    size="small"
                    color="primary"
                  >
                    <ContentCopy />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Open in new tab">
                  <IconButton
                    onClick={() => handleOpen(url.shortcode)}
                    size="small"
                    color="secondary"
                  >
                    <OpenInNew />
                  </IconButton>
                </Tooltip>

                <Tooltip title="View analytics">
                  <IconButton
                    onClick={() => window.location.href = `/stats`}
                    size="small"
                    color="info"
                  >
                    <Analytics />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Delete">
                  <IconButton
                    onClick={() => handleDelete(url.shortcode)}
                    size="small"
                    color="error"
                  >
                    <Delete />
                  </IconButton>
                </Tooltip>
              </Box>
            </ListItemSecondaryAction>
          </ListItem>
          
          {index < urls.length - 1 && <Divider />}
        </React.Fragment>
      ))}
    </List>
  );
};

export default ShortenedList;