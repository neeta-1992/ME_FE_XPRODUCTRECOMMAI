import { Box, Card, CardActionArea, CardContent, Typography } from '@mui/material';
import CheckroomIcon from '@mui/icons-material/Checkroom';
import DryCleaningIcon from '@mui/icons-material/DryCleaning';
import LaptopIcon from '@mui/icons-material/Laptop';
import SmartphoneIcon from '@mui/icons-material/Smartphone';

const ITEMS = [
  { name: 'Jeans', Icon: CheckroomIcon },
  { name: 'Smartphone', Icon: SmartphoneIcon },
  { name: 'Laptop', Icon: LaptopIcon },
  { name: 'T-Shirt', Icon: DryCleaningIcon },
];

export default function QuickSuggestions({ onSelect }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
      }}
    >
      {ITEMS.map(({ name, Icon }) => (
        <Card key={name} variant="outlined">
          <CardActionArea onClick={() => onSelect(name)}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Icon color="primary" fontSize="large" />
              <Typography fontWeight={600}>{name}</Typography>
            </CardContent>
          </CardActionArea>
        </Card>
      ))}
    </Box>
  );
}
