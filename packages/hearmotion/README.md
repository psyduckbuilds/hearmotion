# hearmotion

**Sound that follows your animation, frame by frame.** A sound library for your product, made in code: one file, no audio files, no dependencies.

```js
import { bind, enable, play } from 'hearmotion';

bind();                             // sounds for every [data-hear] element
soundSwitch.onclick = () => enable(); // silent until the visitor turns it on
play('open', { follow: drawer });   // follows the drawer's real speed, frame by frame
```

`follow` takes an element, a browser animation, a GSAP tween or timeline, or Motion's `animate()`.

The full guide is in the [repository](https://github.com/psyduckbuilds/hearmotion#readme).
