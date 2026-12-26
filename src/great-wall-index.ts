import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {GreatWall} from './great-wall/GreatWall';

const Root = () => React.createElement(
  React.Fragment,
  null,
  React.createElement(Composition, {id: 'GreatWallPreview', component: GreatWall, durationInFrames: 1350, fps: 30, width: 540, height: 960}),
  React.createElement(Composition, {id: 'GreatWallFull', component: GreatWall, durationInFrames: 1350, fps: 30, width: 1080, height: 1920})
);
registerRoot(Root);
