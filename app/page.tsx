import { Suspense } from 'react';
import { connection } from 'next/server';
import { BumpButton } from './bump-button';

async function Now() {
  await connection();
  return <p id="now">{new Date().toISOString()}</p>;
}

export default function Page() {
  return (
    <main>
      <h1>Title after a Server Action</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <Now />
      </Suspense>
      <BumpButton />
    </main>
  );
}
