import { fireEvent, render, screen } from '@testing-library/react';
import { ErrorBoundary } from './ErrorBoundary';
import { TestComponent } from './TestComponent';

describe('ErrorBoundary', () => {
  it('renders children until one throws, then displays its fallback', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <TestComponent />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('heading', { name: 'Error Boundary Demo' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Trigger Error' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong!');
    expect(screen.getByText('An unexpected error occurred.')).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
