
export interface LandmarkInfo {
  name: string;
  shortDescription: string;
  detailedHistory: string;
  sources: Array<{ title: string; uri: string }>;
}

export interface AppState {
  step: 'home' | 'scanning' | 'analyzing' | 'result';
  capturedImage: string | null;
  landmark: LandmarkInfo | null;
  error: string | null;
}
