import React, { useEffect, useState } from 'react';
import {
  Container,
  Box,
  Typography,
  CircularProgress,
  Button,
  Card,
  CardContent,
  Alert,
} from '@mui/material';
import {
  Link as RouterLink,
  useParams,
} from 'react-router-dom';
import {
  Link,
  Error,
  CheckCircle,
} from '@mui/icons-material';
import { MockApiAdapter } from '../api';
import { isExpired } from '../utils/time';
import { getUrlSource } from '../utils/url';
import { logger, safeLog } from '../api/logger';

interface RedirectHandlerProps {
  api: MockApiAdapter;
}

const RedirectHandler: React.FC<RedirectHandlerProps> = ({ api }) => {
  const { shortcode } = useParams<{ shortcode: string }>();
  const [status, setStatus] = useState<'loading' | 'found' | 'not_found' | 'expired'>('loading');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const handleRedirect = async () => {
      if (!shortcode) {
        setStatus('not_found');
        return;
      }

      try {
        const shortUrl = await api.getShortUrl(shortcode);
        
        if (!shortUrl) {
          setStatus('not_found');
          safeLog('redirect-not-found', () => {
            logger.warn('Redirect failed - URL not found', { shortcode });
          });
          return;
        }

        if (isExpired(shortUrl.expiresAt)) {
          setStatus('expired');
          safeLog('redirect-expired', () => {
            logger.warn('Redirect failed - URL expired', { 
              shortcode, 
              expiresAt: shortUrl.expiresAt 
            });
          });
          return;
        }

        // Track the click event
        const clickEvent = {
          timestamp: Date.now(),
          referrer: document.referrer || 'unknown',
          source: getUrlSource(),
          geoLocation: {
            // Mock geo location - in production, this would come from a geo IP service
            country: 'Unknown',
            region: 'Unknown',
            city: 'Unknown',
          },
        };

        safeLog('redirect-click', () => {
          logger.info('URL click tracked', { 
            shortcode, 
            event: clickEvent 
          });
        });

        await api.trackClick(shortcode, clickEvent);
        
        setStatus('found');
        
        // Redirect after a brief delay to show confirmation
        setTimeout(() => {
          window.location.href = shortUrl.longUrl;
        }, 1500);

      } catch (error) {
        console.error('Redirect error:', error);
        setStatus('not_found');
        setError(error instanceof Error ? error.message : 'Unknown error occurred');
        
        safeLog('redirect-error', () => {
          logger.error('Redirect failed', { 
            shortcode, 
            error: error instanceof Error ? error.message : 'Unknown error' 
          });
        });
      }
    };

    handleRedirect();
  }, [shortcode, api]);

  const getContent = () => {
    switch (status) {
      case 'loading':
        return (
          <Box textAlign="center" py={8}>
            <CircularProgress size={60} sx={{ mb: 3 }} />
            <Typography variant="h6" gutterBottom>
              Redirecting you...
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Please wait while we process your request
            </Typography>
          </Box>
        );

      case 'found':
        return (
          <Box textAlign="center" py={8}>
            <CheckCircle sx={{ fontSize: 60, color: 'success.main', mb: 3 }} />
            <Typography variant="h6" gutterBottom>
              Redirecting to your destination
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              You'll be automatically redirected in a moment
            </Typography>
            <CircularProgress size={24} />
          </Box>
        );

      case 'expired':
        return (
          <Box textAlign="center" py={8}>
            <Error sx={{ fontSize: 60, color: 'error.main', mb: 3 }} />
            <Typography variant="h6" gutterBottom>
              This link has expired
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              The short URL you're trying to access is no longer valid
            </Typography>
            <Button
              variant="contained"
              component={RouterLink}
              to="/"
              startIcon={<Link />}
            >
              Create New Short URL
            </Button>
          </Box>
        );

      case 'not_found':
        return (
          <Box textAlign="center" py={8}>
            <Error sx={{ fontSize: 60, color: 'warning.main', mb: 3 }} />
            <Typography variant="h6" gutterBottom>
              Link not found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {error || 'The short URL you\'re looking for doesn\'t exist'}
            </Typography>
            <Button
              variant="contained"
              component={RouterLink}
              to="/"
              startIcon={<Link />}
            >
              Create New Short URL
            </Button>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Container maxWidth="sm">
      <Card sx={{ mt: 4 }}>
        <CardContent>
          {getContent()}
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          <Typography variant="body2">
            Error: {error}
          </Typography>
        </Alert>
      )}
    </Container>
  );
};

export default RedirectHandler;