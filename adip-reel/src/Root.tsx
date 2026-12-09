import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
import {FPS, TOTAL} from './data';
import {Charla} from './charla/Charla';
import {FPS as CFPS, TOTAL as CTOTAL} from './charla/data';
import {Manifiesto, FPS as MFPS, TOTAL as MTOTAL} from './manifiesto/Manifiesto';
import {Emocion, FPS as EFPS, TOTAL as ETOTAL} from './manifiesto/Emocion';
import {PortadaCultura, PortadaDia, PortadaDiaA, PortadaDiaB, PortadaDiaC, PortadaCulturaA, PortadaCulturaB, PortadaCulturaC, PortadaMirameA, PortadaMirameB} from './manifiesto/Portadas';

export const Root: React.FC = () => (
  <>
    <Composition id="Manifiesto" component={Manifiesto} durationInFrames={Math.round(MTOTAL * MFPS)} fps={MFPS} width={1080} height={1920} />
      <Composition id="Emocion" component={Emocion} durationInFrames={Math.round(ETOTAL * EFPS)} fps={EFPS} width={1080} height={1920} />
      <Composition id="PortadaDia" component={PortadaDia} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PortadaCultura" component={PortadaCultura} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PortadaDiaA" component={PortadaDiaA} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PortadaDiaB" component={PortadaDiaB} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PortadaDiaC" component={PortadaDiaC} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PortadaCulturaA" component={PortadaCulturaA} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PortadaCulturaB" component={PortadaCulturaB} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PortadaCulturaC" component={PortadaCulturaC} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PortadaMirameA" component={PortadaMirameA} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PortadaMirameB" component={PortadaMirameB} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="Charla" component={Charla} durationInFrames={Math.round(CTOTAL * CFPS)} fps={CFPS} width={1080} height={1920} />
    <Composition id="Reel" component={Reel} durationInFrames={Math.round(TOTAL * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
