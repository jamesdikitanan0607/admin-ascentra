declare module 'leaflet-gpx' {
    import * as L from 'leaflet';

    namespace L {
        class GPX extends Layer {
            constructor(gpx: string | Document, options?: GPXOptions);
            get_distance(): number;
            get_elevation_max(): number;
            get_elevation_min(): number;
            get_elevation_gain(): number;
            get_elevation_loss(): number;
            getBounds(): LatLngBounds;
            on(event: string, handler: (e: any) => void): this;
        }

        interface GPXOptions {
            async?: boolean;
            max_point_interval?: number;
            marker_options?: {
                startIconUrl?: string;
                endIconUrl?: string;
                shadowUrl?: string;
                wptIconUrls?: { [key: string]: string };
                pointMatchers?: any[];
            };
            polyline_options?: PolylineOptions;
            gpx_options?: {
                parseElements?: string[];
                joinTrackSegments?: boolean;
            };
        }
    }
}
