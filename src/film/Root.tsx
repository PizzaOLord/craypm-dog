import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';
import timing from './timing.json';
export const Root = () => <Composition id="Short" component={Film} durationInFrames={timing.frames} fps={30} width={720} height={1280} />;
