import { Code } from '../../../components/code';

export const metadata = { title: 'Frameworks', description: 'Using hearmotion with React, Next.js, Vue, Svelte and Astro.' };

export default function Page() {
  return (
    <>
      <h1>Frameworks</h1>
      <p className="lede">
        hearmotion works anywhere HTML does. <code>bind()</code> listens at the document, so markup rendered by any framework, now or later, is picked up
        without adapters. Bind once at the top of your app and play outcomes from your handlers.
      </p>

      <h2>React</h2>
      <Code>{`import { useEffect } from 'react';
import { bind, play } from 'hearmotion';

export function App() {
  useEffect(() => bind(), []); // bind() returns its own cleanup

  return (
    <>
      <button data-hear>Save</button>
      <button data-hear="success" data-hear-emphasis="subtle">Copy</button>
      <button onClick={async () => { await publish(); play('success', { emphasis: 'strong' }); }}>Publish</button>
    </>
  );
}`}</Code>
      <p>Hold a sound while a mutation runs:</p>
      <Code>{`const busy = start('loading');
try { await mutate(); play('success'); } catch { play('error'); } finally { busy.release(); }`}</Code>

      <h2>Next.js</h2>
      <p>Importing hearmotion on the server is safe, but binding needs the browser. Put it in a client component near the root:</p>
      <Code>{`'use client';
import { useEffect } from 'react';
import { bind } from 'hearmotion';

export function Sounds() {
  useEffect(() => bind(), []);
  return null;
}`}</Code>

      <h2>Vue</h2>
      <Code>{`<script setup>
import { onMounted, onUnmounted } from 'vue';
import { bind, play } from 'hearmotion';

let unbind;
onMounted(() => { unbind = bind(); });
onUnmounted(() => unbind?.());
</script>

<template>
  <button data-hear>Save</button>
  <button @click="play('open')">Menu</button>
</template>`}</Code>

      <h2>Svelte</h2>
      <Code>{`<script>
  import { onMount } from 'svelte';
  import { bind, play } from 'hearmotion';
  onMount(() => bind());
</script>

<button data-hear>Save</button>
<button on:click={() => play('notify')}>Ping</button>`}</Code>

      <h2>Plain HTML</h2>
      <p>In Astro, or anything else with a build step, import from the package name instead.</p>
      <Code>{`<button data-hear>Save</button>
<script type="module">
  import { bind } from 'https://cdn.jsdelivr.net/npm/hearmotion@0.1.0/hearmotion.js';
  bind();
</script>`}</Code>

      <h2>A sound switch</h2>
      <p>Every app needs one, because hearmotion stays silent until it is turned on:</p>
      <Code>{`import { enable, enabled } from 'hearmotion';

toggle.setAttribute('aria-pressed', enabled());
toggle.onclick = () => {
  enable(!enabled());
  toggle.setAttribute('aria-pressed', enabled());
};`}</Code>
    </>
  );
}
