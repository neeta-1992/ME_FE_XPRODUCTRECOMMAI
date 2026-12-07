import { useState } from 'react';
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Rating, TextField, Typography,
} from '@mui/material';

export default function EndFeedback({ initialRating, initialFeedback, onClose, onSubmit }) {
  const [rating, setRating] = useState(initialRating);
  const [text, setText] = useState(initialFeedback);
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(rating, text.trim());
        }}
      >
        <DialogTitle>Feedback</DialogTitle>
        <DialogContent>
          <Typography>How was this conversation overall?</Typography>
          <Box sx={{ my: 1 }}>
            <Rating
              name="overall-rating"
              size="large"
              value={rating}
              onChange={(_, value) => setRating(value || 0)}
            />
          </Box>
          <TextField
            multiline
            minRows={3}
            fullWidth
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share your thoughts"
            inputProps={{ 'aria-label': 'Overall feedback' }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={!rating && !text.trim()}>
            Submit Feedback
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
