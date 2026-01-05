import { render, screen } from '@testing-library/react';
import App from './App';

test('renders login page heading', () => {
  render(<App />);
  // The app renders the Login form by default (when not authenticated).
  const headingElement = screen.getByText(/account access/i);
  expect(headingElement).toBeInTheDocument();
});
