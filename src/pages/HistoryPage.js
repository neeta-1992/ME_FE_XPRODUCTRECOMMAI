import { useState } from 'react';
import { Box, Paper, Rating, Stack, TextField, Typography } from '@mui/material';
import { format } from 'date-fns';
import ChatMessage from '../components/ChatMessage';

export default function HistoryPage({ conversations }) {
  const [filter, setFilter] = useState('all');
  const shown = conversations.filter((c) => filter === 'all' || c.rating === Number(filter));

  return (
    <Stack spacing={2} sx={{ py: 2 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'space-between' }}>
        <Typography variant="h5" component="h2">Previous Suggestions</Typography>
        <TextField
          select
          size="small"
          label="Filter by rating"
          id="rating-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          SelectProps={{ native: true }}
          sx={{ minWidth: 180 }}
        >
          <option value="all">All Ratings</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
          ))}
        </TextField>
      </Box>

      {shown.length === 0 && (
        <Typography>
          {conversations.length ? 'No conversations with this rating.' : 'No saved conversations yet.'}
        </Typography>
      )}

      {shown.map((c) => (
        <Paper key={c.id} variant="outlined" sx={{ p: 2 }} data-testid="conversation">
          <Typography variant="subtitle1" fontWeight={600}>
            {c.product || 'General'} · {format(new Date(c.savedAt), 'dd MMM yyyy, hh:mm a')}
          </Typography>
          <Stack spacing={1} sx={{ my: 1 }}>
            {c.messages.map((m) => <ChatMessage key={m.id} message={m} />)}
          </Stack>
          {c.rating > 0 ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography>Rating: {c.rating}/5</Typography>
              <Rating value={c.rating} readOnly />
            </Box>
          ) : (
            <Typography>Rating: Not rated</Typography>
          )}
          {c.feedback && <Typography>Feedback: {c.feedback}</Typography>}
        </Paper>
      ))}
    </Stack>
  );
}
