import { useEffect, useRef, useState } from 'react';
import { Box, Button, Snackbar, Stack, TextField, Typography } from '@mui/material';
import ChatMessage from '../components/ChatMessage';
import EndFeedback from '../components/EndFeedback';
import FeedbackModal from '../components/FeedbackModal';
import QuickSuggestions from '../components/QuickSuggestions';
import { STAGES } from '../utils/chatLogic';
import { Link } from 'react-router-dom';
export default function ChatPage({ chat, send, rateMessage, saveChat, endChat, startNew }) {
  const [input, setInput] = useState('');
  const [dislikedId, setDislikedId] = useState(null);
  const [ending, setEnding] = useState(false);
  const [notice, setNotice] = useState('');
  const bottom = useRef(null);
  const empty = chat.messages.length === 0;

  useEffect(() => {
    if (!empty) bottom.current?.scrollIntoView?.({ block: 'nearest' });
  }, [chat.messages.length, empty]);

  const ask = (e) => {
    e.preventDefault();
    send(input);
    setInput('');
  };

  // Save is also type="submit"; preventDefault stops it from sending the input.
  const handleSave = (e) => {
    e.preventDefault();
    setNotice(saveChat() ? 'Conversation saved' : 'Nothing to save yet');
  };

  return (
    <Stack spacing={2} sx={{ flexGrow: 1 }}>
      {empty && <Typography variant="h6" component="h2">How can I help you today?</Typography>}
      <QuickSuggestions onSelect={send} />

      <Stack spacing={1} sx={{ flexGrow: 1 }} aria-live="polite">
        {chat.messages.map((m) => (
          <ChatMessage
            key={m.id}
            message={m}
            onRate={rateMessage}
            onDislike={setDislikedId}
            onOption={m.id === chat.messages[chat.messages.length - 1].id ? send : undefined}
          />
        ))}
      </Stack>

      {chat.rating > 0 && <Typography>Overall rating: {chat.rating}/5</Typography>}
      {!empty && (
        <Box>
          <Button
            variant={chat.stage === STAGES.DONE ? 'contained' : 'text'}
            color="secondary"
            onClick={() => setEnding(true)}
          >
            End conversation &amp; give feedback
          </Button>
        </Box>
      )}

      <Box ref={bottom} sx={{ scrollMarginBottom: '96px' }} />

      <Box
        component="form"
        onSubmit={ask}
        sx={{
          display: 'flex', flexWrap: 'wrap', gap: 1,
          position: 'sticky', bottom: 0, py: 2, bgcolor: 'background.default',
        }}
      >
        <TextField
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Please tell me about your query!"
          size="small"
          autoComplete="off"
          sx={{ flex: '1 1 220px' }}
        />
        <Button type="submit" variant="contained">Ask</Button>
        <Button type="button" variant="outlined" onClick={handleSave}>Save</Button>
        <Button onClick={startNew} component={Link} to='/' color="secondary" variant="outlined">
          Want new suggestion?
        </Button>
      </Box>

      {dislikedId && (
        <FeedbackModal
          onClose={() => setDislikedId(null)}
          onSubmit={(comment) => {
            rateMessage(dislikedId, { type: 'down', comment });
            setDislikedId(null);
          }}
        />
      )}
      {ending && (
        <EndFeedback
          initialRating={chat.rating}
          initialFeedback={chat.feedback}
          onClose={() => setEnding(false)}
          onSubmit={(rating, feedback) => {
            endChat(rating, feedback);
            setEnding(false);
            setNotice('Feedback saved');
          }}
        />
      )}
      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={2500}
        onClose={() => setNotice('')}
        message={notice}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Stack>
  );
}
