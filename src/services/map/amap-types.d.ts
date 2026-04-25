/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/// <reference types="@amap/amap-jsapi-types" />

declare namespace AMap {
  class Geocoder {
    constructor(opts?: { city?: string; radius?: number });
    getLocation(address: string, callback: (status: string, result: any) => void): void;
    getAddress(location: LngLat | LngLat[], callback: (status: string, result: any) => void): void;
  }

  class Driving {
    constructor(opts?: {
      policy?: number;
      map?: Map;
      panel?: string | HTMLElement;
      hideMarkers?: boolean;
      autoFitView?: boolean;
      showTraffic?: boolean;
    });
    search(
      origin: LngLat | [number, number] | { keyword: string; city?: string },
      destination: LngLat | [number, number] | { keyword: string; city?: string },
      optsOrCallback?: { waypoints?: Array<LngLat | [number, number]> } | ((status: string, result: any) => void),
      callback?: (status: string, result: any) => void
    ): void;
    clear(): void;
  }

  class Polyline {
    constructor(
      path: Array<LngLat | [number, number]>,
      options?: {
        strokeColor?: string;
        strokeWeight?: number;
        strokeOpacity?: number;
        lineJoin?: 'miter' | 'round' | 'bevel';
        lineCap?: 'butt' | 'round' | 'square';
      }
    );
  }

  class Marker {
    constructor(opts?: {
      position?: LngLat | [number, number];
      content?: string | HTMLElement;
      offset?: Pixel;
      anchor?: string;
      zIndex?: number;
    });
  }

  class Pixel {
    constructor(x: number, y: number);
  }

  const DrivingPolicy: {
    LEAST_TIME: number;
  };
}

export {};
