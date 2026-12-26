import Link from 'next/link';
import { Examples } from '../../../components/examples';
import { SoundOn } from '../../../components/sound-on';

export const metadata = { title: 'Examples', description: 'Every sound in a small working scene, with options and code to copy.' };

export default function Page() {
  return (
    <>
      <h1>Examples</h1>
      <p className="lede">
        Every sound hearmotion has, each doing its job. Change an option to hear the difference, then copy the code with your settings in it. <SoundOn />
      </p>

      <h2>Movement</h2>
      <p>
        These follow the real speed, so a slower animation is a softer sound. To change the ease, or the speed halfway, use the{' '}
        <Link href="/docs/motion/">playground</Link>.
      </p>
      <Examples group="movement" />

      <h2>Controls</h2>
      <Examples group="controls" />

      <h2>Feedback</h2>
      <Examples group="feedback" />
    </>
  );
}
