import { fireEvent, render, screen } from '@testing-library/react';
import SearchBar from './SearchBar';

describe('SearchBar', () => {
  it('submits a trimmed city with the selected units and request id', () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByLabelText('City:'), { target: { value: '  Berlin  ' } });
    fireEvent.change(screen.getByLabelText('Units:'), { target: { value: 'imperial' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledOnce();
    expect(onSearch).toHaveBeenCalledWith({
      city: 'Berlin',
      units: 'imperial',
      id: expect.any(String),
    });
  });

  it('does not submit an empty or whitespace-only city', () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);
    const form = screen.getByRole('button', { name: 'Search' }).closest('form');

    if (!form) throw new Error('Search form was not rendered');
    fireEvent.submit(form);
    fireEvent.change(screen.getByLabelText('City:'), { target: { value: '   ' } });
    fireEvent.submit(form);

    expect(onSearch).not.toHaveBeenCalled();
  });
});
