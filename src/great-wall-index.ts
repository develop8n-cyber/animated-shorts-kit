import {registerRoot} from 'remotion';
import {Composition} from 'remotion';
import {GreatWall} from './great-wall/GreatWall';

const Root = () => (
  <>
    <Composition id="GreatWallPreview" component={GreatWall} durationInFrames={1350} fps={30} width={540} height={960}/>
    <Composition id="GreatWallFull" component={GreatWall} durationInFrames={1350} fps={30} width={1080} height={1920}/>
  </>
);
registerRoot(Root);
