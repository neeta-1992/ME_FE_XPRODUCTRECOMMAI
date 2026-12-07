import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

const FALLBACK = 'Sorry, I did not understand your query!';
const setup = (path = '/') =>
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
const ask = (text) => {
  userEvent.type(screen.getByPlaceholderText('Please tell me about your query!'), text);
  userEvent.click(screen.getByRole('button', { name: 'Ask' }));
};
const stored = () => JSON.parse(localStorage.getItem('pra_conversations'));

beforeEach(() => localStorage.clear());

test('renders heading, input and submit buttons', () => {
  setup();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Product Recommendation AI');
  expect(screen.getByRole('button', { name: 'Ask' })).toHaveAttribute('type', 'submit');
  expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'submit');
});

test('unknown query shows the fallback', () => {
  setup();
  ask('what is the weather');
  expect(screen.getByText(FALLBACK)).toBeInTheDocument();
});

test('product then budget gives a recommendation', () => {
  setup();
  userEvent.click(screen.getByRole('button', { name: 'Jeans' }));
  expect(screen.getByText('Please select your budget (500 - 1000, 1000 - 1500, 1500 - 2000)')).toBeInTheDocument();
  ask('1000-1500');
  expect(screen.getByText('Here are your product suggestions:-')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'https://www.lee.in' })).toHaveAttribute('href', 'https://www.lee.in');
});

test('budget chip, full query, headphones and wrong budget', () => {
  setup();
  ask('Laptop');
  userEvent.click(screen.getByRole('button', { name: '50000 - 80000' }));
  expect(screen.getByRole('link', { name: 'https://www.asus.com' })).toBeInTheDocument();
  ask('Headphones 500 - 2000');
  expect(screen.getByRole('link', { name: 'https://www.jbl.com' })).toBeInTheDocument();
  ask('Jeans');
  ask('9000 - 9500');
  expect(screen.getByText(FALLBACK)).toBeInTheDocument();
});

test('save does not send input and does not duplicate', () => {
  setup();
  ask('laptop');
  userEvent.type(screen.getByPlaceholderText('Please tell me about your query!'), 'draft');
  userEvent.click(screen.getByRole('button', { name: 'Save' }));
  userEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(stored()).toHaveLength(1);
  expect(stored()[0].messages).toHaveLength(2);
});

test('new suggestion saves, resets and persists after remount', () => {
  const view = setup();
  ask('hello');
  userEvent.click(screen.getByRole('button', { name: 'Want new suggestion?' }));
  expect(screen.queryByText(FALLBACK)).not.toBeInTheDocument();
  view.unmount();
  setup('/history');
  expect(screen.getByText(FALLBACK)).toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'All Ratings' })).toBeInTheDocument();
});

test('thumbs appear on hover; thumbs down opens modal and stores feedback', () => {
  setup();
  ask('hello');
  expect(screen.queryByRole('button', { name: 'thumbs down' })).not.toBeInTheDocument();
  userEvent.hover(screen.getByTestId('message-ai'));
  userEvent.click(screen.getByRole('button', { name: 'thumbs down' }));
  expect(screen.getByText('Provide Additional Feedback')).toBeInTheDocument();
  userEvent.type(screen.getByRole('textbox', { name: 'Additional feedback' }), 'not helpful');
  userEvent.click(screen.getByRole('button', { name: 'Submit' }));
  expect(localStorage.getItem('pra_message_feedback')).toContain('not helpful');
});

test('thumbs up offers a rating', () => {
  setup();
  ask('hello');
  userEvent.hover(screen.getByTestId('message-ai'));
  userEvent.click(screen.getByRole('button', { name: 'thumbs up' }));
  fireEvent.click(screen.getByRole('radio', { name: '4 Stars' }));
  expect(localStorage.getItem('pra_message_feedback')).toContain('"rating":4');
});

test('overall feedback is saved and history filters by rating', () => {
  const view = setup();
  ask('jeans');
  userEvent.click(screen.getByRole('button', { name: /give feedback/i }));
  fireEvent.click(screen.getByRole('radio', { name: '5 Stars' }));
  userEvent.type(screen.getByRole('textbox', { name: 'Overall feedback' }), 'great');
  userEvent.click(screen.getByRole('button', { name: 'Submit Feedback' }));
  expect(stored()[0]).toMatchObject({ rating: 5, feedback: 'great' });
  view.unmount();
  setup('/history');
  userEvent.selectOptions(screen.getByRole('combobox'), '2');
  expect(screen.queryByTestId('conversation')).not.toBeInTheDocument();
  userEvent.selectOptions(screen.getByRole('combobox'), '5');
  expect(screen.getByText('Feedback: great')).toBeInTheDocument();
});
