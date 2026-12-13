'use client';

import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/lib/theme';

/**
 * Icon button that toggles between light and dark color themes.
 */
export function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={toggleTheme}
        >
            {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </Button>
    );
}
