import React from 'react';
import {Composition} from 'remotion';
import {Trailer, TOTAL_FRAMES} from './Trailer';

export const Root: React.FC = () => (
  <Composition
    id="Trailer"
    component={Trailer}
    durationInFrames={TOTAL_FRAMES}
    fps={30}
    width={1080}
    height={1920}
  />
);
