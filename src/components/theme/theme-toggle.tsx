'use client';

import * as React from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

const THEME_KEY = 'tebulink-theme';

export function ThemeToggle() {
  const [theme, setThemeState] = React.useState('light');
  const [mounted, setMounted] = React.useState(false);

  // Initialize theme from localStorage or use default
  React.useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
    setThemeState(savedTheme);
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(savedTheme);
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    
    // Update state
    setThemeState(newTheme);
    
    // Update localStorage
    localStorage.setItem(THEME_KEY, newTheme);
    
    // Update class on html element
    document.documentElement.classList.remove(theme);
    document.documentElement.classList.add(newTheme);
  };

  // Don't render anything until we're on the client
  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="h-9 w-9" disabled>
        <Sun className="h-5 w-5" />
      </Button>
    );
  }

  return (
    <Button 
      variant="ghost" 
      size="icon" 
      onClick={toggleTheme}
      className="h-9 w-9 hover:bg-gray-100 dark:hover:bg-gray-800"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? (
        <Sun className="h-5 w-5 text-yellow-500" />
      ) : (
        <Moon className="h-5 w-5 text-blue-400" />
      )}
    </Button>
  );
}
