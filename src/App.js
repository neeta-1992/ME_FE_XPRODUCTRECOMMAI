import { useEffect, useMemo, useState } from 'react';
import { Box, Container, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import useChat from './hooks/useChat';
import ChatPage from './pages/ChatPage';
import HistoryPage from './pages/HistoryPage';
import { KEYS, load, save } from './utils/storage';

export default function App() {
  const [mode, setMode] = useState(() => load(KEYS.theme, 'light'));
  const chatState = useChat();

  useEffect(() => save(KEYS.theme, mode), [mode]);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { main: mode === 'dark' ? '#b39ddb' : '#5e35b1' },
          secondary: { main: mode === 'dark' ? '#80cbc4' : '#00695c' },
          background:
            mode === 'dark'
              ? { default: '#121016', paper: '#1d1a24' }
              : { default: '#f6f3fc', paper: '#ffffff' },
        },
        typography: { button: { textTransform: 'none' } },
      }),
    [mode]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Header mode={mode} onToggleTheme={() => setMode((m) => (m === 'dark' ? 'light' : 'dark'))} />
        <Container maxWidth="md" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', pt: 2 }}>
          <Routes>
            <Route path="/" element={<ChatPage {...chatState} />} />
            <Route path="/history" element={<HistoryPage conversations={chatState.conversations} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Container>
      </Box>
    </ThemeProvider>
  );
}
