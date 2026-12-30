export type Farm = 'Downtown Spire' | 'Riverbend Greenhouse';
export type Activity = 'Planting' | 'Harvest' | 'Maintenance' | 'Nutrients' | 'Inspection';
export type TaskType = 'Automated' | 'Manual' | 'Inspection';

export interface CalendarEvent {
  id: string;
  month: string;
  farm: Farm;
  activity: Activity;
  date: Date;
  rawDate: string;
  taskDescription: string;
  taskType: TaskType;
  scheduledTime: string;
  notes?: string;
  completionDate?: Date;
  reminderDate?: Date;
  isRecurring: boolean;
}
