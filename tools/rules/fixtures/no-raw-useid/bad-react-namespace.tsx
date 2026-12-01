import React from 'react';

export function Panel() {
  const id = React.useId();
  return <section id={id} aria-labelledby={id} />;
}
