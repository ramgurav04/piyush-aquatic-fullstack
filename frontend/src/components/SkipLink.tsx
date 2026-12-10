import React from 'react';

export const SkipLink: React.FC<{ targetId: string }> = ({ targetId }) => (
  <a className="skip-link" href={`#${targetId}`}>Skip to main content</a>
);
