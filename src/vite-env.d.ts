/// <reference types="vite/client" />

declare module 'virtual:sequence-status' {
  export interface SequenceStatus {
    hasLocalSequence: boolean;
    detectedCount: number;
    basePath: string;
    totalFrames: number;
  }

  export const SEQUENCE_STATUS: SequenceStatus;
}
