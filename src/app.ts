import { effect, signal } from '@preact/signals';
import { h, render } from 'preact';
import { START_HOUR } from './balance';
import { createScene } from './render/scene';
import { fixedSlab } from './sim/world';
import { DebugTime } from './ui/DebugTime';
import './ui/style.css';

const hour = signal<number>(START_HOUR);
const view = createScene(document.getElementById('scene')!, fixedSlab());
effect(() => view.setHour(hour.value));
render(h(DebugTime, { hour }), document.getElementById('ui')!);
