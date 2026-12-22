import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — Smart Study Planner` : 'Smart Study Planner';
  }, [title]);
}
