import { Box, Button, CircularProgress, Container, FormControl, InputLabel, MenuItem, Select, TextField, Typography, Card, CardContent, Alert, Fade } from '@mui/material';
import './App.css';
import { useState } from 'react';
import axios from 'axios';

function App() {
  const [emailContent, setEmailContent] = useState('');
  const [tone, setTone] = useState('');
  const [generatedReply, setGeneratedReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async () => {
    if (!emailContent.trim()) {
      setError('Please enter email content');
      return;
    }

    setLoading(true);
    setError('');
    setGeneratedReply('');
    setCopied(false);
    
    try {
      const response = await axios.post(
        "http://localhost:8080/api/email/generate", 
        {
          emailContent: emailContent,
          tone: tone 
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
      setGeneratedReply(typeof response.data === 'string' ? response.data : JSON.stringify(response.data));
    } catch (error) {
      setError('Failed to generate email reply. Please try again');
      console.error('API Error:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedReply);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #f5576c 75%, #b9a1cf 100%)',
        backgroundSize: '400% 400%',
        animation: 'gradientShift 15s ease infinite',
        py: 4
      }}
    >
      <Container maxWidth="md">
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography 
            variant="h2" 
            component="h1" 
            sx={{
              background: 'linear-gradient(45deg, #ffffff, #e2b0ff)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              fontWeight: 'bold',
              mb: 1,
              textShadow: '0 4px 8px rgba(0,0,0,0.1)'
            }}
          >
            Email Reply Generator
          </Typography>
          <Typography 
            variant="h6" 
            sx={{
              color: 'rgba(255,255,255,0.8)',
              fontWeight: 300
            }}
          >
            
          </Typography>
        </Box>

        {/* Main Card */}
        <Card
          sx={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: 4,
            boxShadow: '0 20px 40px rgba(118, 75, 162, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            overflow: 'hidden'
          }}
        >
          <CardContent sx={{ p: 4 }}>
            {/* Input Section */}
            <Box sx={{ mb: 4 }}>
              <TextField
                fullWidth
                multiline
                rows={6}
                variant="outlined"
                label="Original Email Content"
                value={emailContent}
                onChange={(e) => setEmailContent(e.target.value)}
                sx={{
                  mb: 3,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                    '&:hover fieldset': {
                      borderColor: '#b9a1cf',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#764ba2',
                    },
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#764ba2',
                  }
                }}
              />

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel sx={{ 
                  '&.Mui-focused': { color: '#764ba2' } 
                }}>
                  Tone (Optional)
                </InputLabel>
                <Select
                  value={tone}
                  label="Tone (Optional)"
                  onChange={(e) => setTone(e.target.value)}
                  sx={{
                    borderRadius: 2,
                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#b9a1cf',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#764ba2',
                    },
                  }}
                >
                  <MenuItem value="">None</MenuItem>
                  <MenuItem value="professional">Professional</MenuItem>
                  <MenuItem value="casual">Casual</MenuItem>
                  <MenuItem value="friendly">Friendly</MenuItem>
                  <MenuItem value="formal">Formal</MenuItem>
                  <MenuItem value="enthusiastic">Enthusiastic</MenuItem>
                </Select>
              </FormControl>

              <Button 
                variant="contained"
                onClick={handleSubmit}
                disabled={!emailContent.trim() || loading}
                fullWidth
                sx={{
                  py: 1.5,
                  borderRadius: 2,
                  background: 'linear-gradient(45deg, #764ba2, #f093fb)',
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  textTransform: 'none',
                  boxShadow: '0 8px 20px rgba(118, 75, 162, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #667eea, #764ba2)',
                    boxShadow: '0 12px 25px rgba(118, 75, 162, 0.4)',
                    transform: 'translateY(-2px)',
                  },
                  '&:disabled': {
                    background: 'rgba(118, 75, 162, 0.3)',
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : "✨ Generate Reply"}
              </Button>
            </Box>

            {/* Error Display */}
            {error && (
              <Fade in={!!error}>
                <Alert 
                  severity="error" 
                  sx={{ 
                    mb: 3,
                    borderRadius: 2,
                    backgroundColor: 'rgba(245, 87, 108, 0.1)'
                  }}
                >
                  {error}
                </Alert>
              </Fade>
            )}

            {/* Generated Reply Section */}
            {generatedReply && (
              <Fade in={!!generatedReply}>
                <Box
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    background: 'linear-gradient(135deg, rgba(118, 75, 162, 0.05), rgba(240, 147, 251, 0.05))',
                    border: '1px solid rgba(118, 75, 162, 0.2)',
                    boxShadow: '0 8px 25px rgba(118, 75, 162, 0.1)'
                  }}
                >
                  <Typography 
                    variant="h5" 
                    gutterBottom 
                    sx={{ 
                      color: '#764ba2',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}
                  >
                    <Box component="span" sx={{ fontSize: '1.5rem' }}>💌</Box>
                    Generated Reply
                  </Typography>
                  
                  <TextField
                    fullWidth
                    multiline
                    rows={6}
                    variant="outlined"
                    value={generatedReply}
                    InputProps={{ 
                      readOnly: true,
                      sx: {
                        borderRadius: 2,
                        backgroundColor: 'rgba(255, 255, 255, 0.8)',
                        fontSize: '0.95rem',
                        lineHeight: 1.6
                      }
                    }}
                    sx={{ mb: 2 }}
                  />
                  
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Button
                      variant="outlined"
                      onClick={handleCopyToClipboard}
                      sx={{
                        borderRadius: 2,
                        borderColor: '#764ba2',
                        color: '#764ba2',
                        textTransform: 'none',
                        fontWeight: 'bold',
                        '&:hover': {
                          backgroundColor: 'rgba(118, 75, 162, 0.1)',
                          borderColor: '#667eea',
                          transform: 'translateY(-1px)',
                        },
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {copied ? '✅ Copied!' : '📋 Copy to Clipboard'}
                    </Button>
                    
                    {copied && (
                      <Fade in={copied}>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            color: '#764ba2',
                            fontStyle: 'italic'
                          }}
                        >
                          Text copied to clipboard!
                        </Typography>
                      </Fade>
                    )}
                  </Box>
                </Box>
              </Fade>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <Typography 
          variant="body2" 
          sx={{ 
            textAlign: 'center', 
            mt: 4,
            color: 'rgba(255,255,255,0.7)'
          }}
        >
        
        </Typography>
      </Container>

      {/* Add CSS animation for gradient */}
      <style>
        {`
          @keyframes gradientShift {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
        `}
      </style>
    </Box>
  );
}

export default App;