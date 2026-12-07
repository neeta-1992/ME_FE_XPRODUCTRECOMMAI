import { useState } from 'react';
import { Box, Chip, IconButton, Link, Paper, Rating, Typography } from '@mui/material';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import { format } from 'date-fns';

// "Wrogn, Link: https://www.wrogn.in" -> clickable link
function Line({ line }) {
  const m = line.match(/^(.*?),\s*Link:\s*(\S+)$/);
  if (!m) return <Typography sx={{ overflowWrap: 'anywhere' }}>{line}</Typography>;
  return (
    <Typography sx={{ overflowWrap: 'anywhere' }}>
      {m[1]},{' '}
      <Link href={m[2]} target="_blank" rel="noopener noreferrer">{m[2]}</Link>
    </Typography>
  );
}

export default function ChatMessage({ message, onRate, onDislike, onOption }) {
  const [hovered, setHovered] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const isAi = message.sender === 'ai';
  const interactive = isAi && Boolean(onRate);
  const feedback = message.feedback || {};

  return (
    <Box sx={{ display: 'flex', justifyContent: isAi ? 'flex-start' : 'flex-end' }}>
      <Box
        data-testid={`message-${message.sender}`}
        tabIndex={interactive ? 0 : undefined}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false);
        }}
        sx={{ maxWidth: { xs: '92%', sm: '75%' }, pb: interactive ? 4.5 : 0, position: 'relative' }}
      >
        <Paper
          variant="outlined"
          sx={{
            p: 1.5,
            borderRadius: 3,
            bgcolor: isAi ? 'background.paper' : 'primary.main',
            color: isAi ? 'text.primary' : 'primary.contrastText',
          }}
        >
          <Typography variant="subtitle2">{isAi ? 'Product Recommendation AI' : 'You'}</Typography>
          {message.text.split('\n').map((line, i) => <Line key={i} line={line} />)}
          {onOption && message.options?.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, my: 1 }}>
              {message.options.map((o) => (
                <Chip key={o} label={o} color="primary" variant="outlined" onClick={() => onOption(o)} />
              ))}
            </Box>
          )}
          <Typography variant="caption" sx={{ opacity: 0.7 }}>
            {format(new Date(message.time), 'hh:mm a')}
          </Typography>
          {feedback.rating > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2">Response rating:</Typography>
              <Rating value={feedback.rating} readOnly size="small" />
            </Box>
          )}
          {feedback.comment && (
            <Typography variant="body2">Response feedback: {feedback.comment}</Typography>
          )}
          {interactive && showRating && (
            <Box>
              <Typography variant="body2">Rate this response</Typography>
              <Rating
                name={`rating-${message.id}`}
                value={feedback.rating || 0}
                onChange={(_, value) => {
                  onRate(message.id, { type: 'up', rating: value || 0 });
                  setShowRating(false);
                }}
              />
            </Box>
          )}
        </Paper>
        {interactive && hovered && (
          <Box sx={{ position: 'absolute', bottom: 0, left: 8, display: 'flex', gap: 0.5 }}>
            <IconButton
              size="small"
              aria-label="thumbs up"
              color={feedback.type === 'up' ? 'primary' : 'default'}
              onClick={() => {
                onRate(message.id, { type: 'up' });
                setShowRating(true);
              }}
            >
              <ThumbUpIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              aria-label="thumbs down"
              color={feedback.type === 'down' ? 'error' : 'default'}
              onClick={() => {
                setShowRating(false);
                onRate(message.id, { type: 'down', rating: 0 });
                onDislike(message.id);
              }}
            >
              <ThumbDownIcon fontSize="small" />
            </IconButton>
          </Box>
        )}
      </Box>
    </Box>
  );
}
