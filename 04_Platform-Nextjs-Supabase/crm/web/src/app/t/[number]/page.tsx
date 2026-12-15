import { TrackPage } from '../TrackPage';

export const metadata = { title: 'Track your request', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ number: string }> }) {
  return <TrackPage number={decodeURIComponent((await params).number)} />;
}
