import { useState } from 'react';

export function TestComponent() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error from Error Boundary');
  }

  return (
    <div>
      <h2>Error Boundary Demo</h2>
      <button onClick={() => setShouldThrow(true)}>Trigger Error</button>
    </div>
  );
}
