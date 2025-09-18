import React from 'react';
import {
  Container,
  Box,
  Typography,
  Button,
  Card,
  CardContent,
} from '@mui/material';
import {
  Link as RouterLink,
} from 'react-router-dom';
import {
  Home,
  SearchOff,
} from '@mui/icons-material';

const NotFoundPage: React.FC = () => {
  return (
    <Container maxWidth="md">
      <Box textAlign="center" py={8}>
        <Card>
          <CardContent>
            <SearchOff sx={{ fontSize: 80, color: 'text.secondary', mb: 3 }} />
            <Typography variant="h3" gutterBottom>
              404
            </Typography>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Page Not Found
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              The page you're looking for doesn't exist or has been moved.
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                component={RouterLink}
                to="/"
                startIcon={<Home />}
                size="large"
              >
                Go Home
              </Button>
              
              <Button
                variant="outlined"
                component={RouterLink}
                to="/stats"
                size="large"
              >
                View Analytics
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default NotFoundPage;