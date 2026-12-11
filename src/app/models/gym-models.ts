export interface ActivityType {
  id: number;
  name: string;
  'number-monitors': number;
}

export interface Monitor {
  id: number;
  name: string;
  email: string;
  phone: string;
  photo: string;
  activity_type_ids: number[];
}

export interface Activity {
  id: number;
  activity_type: ActivityType;
  monitors: Monitor[];
  date_start: string;
  date_end: string;
}

export interface ActivityNew {
  activity_type_id: number;
  monitors_id: number[];
  date_start: string;
  date_end: string;
}