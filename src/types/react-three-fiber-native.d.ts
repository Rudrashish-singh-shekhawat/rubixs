import 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      color: any;
      ambientLight: any;
      directionalLight: any;
      group: any;
      mesh: any;
      boxGeometry: any;
      meshStandardMaterial: any;
    }
  }
}
