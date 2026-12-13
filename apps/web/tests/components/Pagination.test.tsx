import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from '@/components/common/Pagination';

describe('Pagination', () => {
    it('does not render when totalPages is 1 or less', () => {
        const { container } = render(
            <Pagination page={1} totalPages={1} onPageChange={vi.fn()} />,
        );
        expect(container).toBeEmptyDOMElement();
    });

    it('disables Previous on page 1 and calls onPageChange when Next is clicked', async () => {
        const user = userEvent.setup();
        const onPageChange = vi.fn();

        render(<Pagination page={1} totalPages={3} onPageChange={onPageChange} />);

        expect(screen.getByText(/page 1 of 3/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();

        const nextBtn = screen.getByRole('button', { name: /next/i });
        expect(nextBtn).toBeEnabled();
        await user.click(nextBtn);
        expect(onPageChange).toHaveBeenCalledWith(2);
    });

    it('disables Next on the last page and calls onPageChange when Previous is clicked', async () => {
        const user = userEvent.setup();
        const onPageChange = vi.fn();

        render(<Pagination page={3} totalPages={3} onPageChange={onPageChange} />);

        expect(screen.getByRole('button', { name: /next/i })).toBeDisabled();

        const prevBtn = screen.getByRole('button', { name: /previous/i });
        expect(prevBtn).toBeEnabled();
        await user.click(prevBtn);
        expect(onPageChange).toHaveBeenCalledWith(2);
    });
});
