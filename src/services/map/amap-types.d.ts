/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/// <reference types="@amap/amap-jsapi-types" />

declare namespace AMap {
  interface Geocoder {
    getLocation(address: string, callback: (status: string, result: any) => void): void;
    getAddress(location: LngLat | LngLat[], callback: (status: string, result: any) => void): void;
  }
  interface GeocoderConstructor {
    new (opts?: { city?: string; radius?: number }): Geocoder;
  }

  interface Driving {
    search(
      origin: LngLat | [number, number] | { keyword: string; city?: string },
      destination: LngLat | [number, number] | { keyword: string; city?: string },
      optsOrCallback?: { waypoints?: Array<LngLat | [number, number]> } | ((status: string, result: any) => void),
      callback?: (status: string, result: any) => void
    ): void;
    clear(): void;
  }
  interface DrivingConstructor {
    new (opts?: {
      policy?: number;
      map?: Map;
      panel?: string | HTMLElement;
      hideMarkers?: boolean;
      autoFitView?: boolean;
      showTraffic?: boolean;
    }): Driving;
  }

  interface Polyline {
    setOptions(options: {
      strokeColor?: string;
      strokeWeight?: number;
      strokeOpacity?: number;
      lineJoin?: 'miter' | 'round' | 'bevel';
      lineCap?: 'butt' | 'round' | 'square';
    }): void;
  }
  interface PolylineConstructor {
    new (
      path: Array<LngLat | [number, number]>,
      options?: {
        strokeColor?: string;
        strokeWeight?: number;
        strokeOpacity?: number;
        lineJoin?: 'miter' | 'round' | 'bevel';
        lineCap?: 'butt' | 'round' | 'square';
        showDir?: boolean;
      }
    ): Polyline;
    new (options: {
      path: Array<LngLat | [number, number]>;
      strokeColor?: string;
      strokeWeight?: number;
      strokeOpacity?: number;
      lineJoin?: 'miter' | 'round' | 'bevel';
      lineCap?: 'butt' | 'round' | 'square';
      showDir?: boolean;
    }): Polyline;
  }

  interface Marker {
    on(eventName: string, handler: () => void): void;
    setzIndex(zIndex: number): void;
    getPosition(): LngLat | undefined;
  }
  interface MarkerConstructor {
    new (opts?: {
      position?: LngLat | [number, number];
      content?: string | HTMLElement;
      offset?: Pixel;
      anchor?: string;
      zIndex?: number;
    }): Marker;
  }

  interface PixelConstructor {
    new (x: number, y: number): Pixel;
  }

  interface DrivingPolicyConst {
    LEAST_TIME: number;
  }
}

declare namespace AMap {
  const Geocoder: AMap.GeocoderConstructor;
  const Driving: AMap.DrivingConstructor;
  const Polyline: AMap.PolylineConstructor;
  const Marker: AMap.MarkerConstructor;
  const Pixel: AMap.PixelConstructor;
  const DrivingPolicy: AMap.DrivingPolicyConst;
}
