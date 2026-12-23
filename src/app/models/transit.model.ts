export interface Route {
  release_name: string;
  route_id: string;
  route_short_name: string;
  route_long_name: string;
  route_type: string;
}

export interface Stop {
  route_id: string;
  stop_id: string;
  stop_name: string;
  stop_sequence: number;
  release_name: string;
  direction_id: string;
}

export interface ScheduleTrip {
  route_id: string;
  release_name: string;
  trip_id: string;
  service_id: string;
  direction_id: string | number;
  arrival_time: string;
  stop_id: string;
  stop_name: string;
  stop_sequence: number;
}

export interface TrainViewDirectionGroup {
  Inbound: ScheduleTrip[];
  Outbound: ScheduleTrip[];
}
// Interfaces are used for Objects type used for type aliases (string, number, Record ...)
export type TrainViewResponse = Record<string, TrainViewDirectionGroup>;

export interface KmlPoint {
  lat: string;
  lng: string;
  alt: string;
}
