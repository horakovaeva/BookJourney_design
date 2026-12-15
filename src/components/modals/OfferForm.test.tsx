// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider } from '../../context/AppContext';
import OfferForm from './OfferForm';

const renderForm = () => render(<AppProvider><OfferForm /></AppProvider>);

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('formulář Nabídnout knihu', () => {
  it('prázdný formulář neuloží a ukáže chyby u polí', async () => {
    renderForm();
    await userEvent.click(screen.getByRole('button', { name: 'Uložit nabídku v prohlížeči' }));

    expect(screen.getByText('Vyplň název knihy.')).toBeInTheDocument();
    expect(screen.getByLabelText('Název knihy')).toHaveAttribute('aria-invalid', 'true');
    expect(localStorage.getItem('bookjourney-offers')).toBeNull();
  });

  it('platnou nabídku uloží do localStorage', async () => {
    renderForm();
    await userEvent.type(screen.getByLabelText('Název knihy'), '  Hobit  ');
    await userEvent.type(screen.getByLabelText('Autor'), 'J. R. R. Tolkien');
    await userEvent.click(screen.getByRole('button', { name: 'Uložit nabídku v prohlížeči' }));

    expect(screen.getByText('Nová kapitola je připravená!')).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem('bookjourney-offers')!);
    expect(saved[0]).toMatchObject({ title: 'Hobit', author: 'J. R. R. Tolkien', status: 'K výměně' });
  });
});
