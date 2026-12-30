import {
  eachDayOfInterval,
  endOfMonth,
  format,
  parse,
  startOfMonth,
  getDay,
} from 'date-fns';
import type { CalendarEvent, Farm, Activity, TaskType } from './types';

const rawData = [
  // October - Downtown Spire
  { month: 'October 2025', farm: 'Downtown Spire', activity: 'Planting', date: 'Mondays', description: 'Planting batch of basil', taskType: 'Manual', time: '09:00–10:00' },
  { month: 'October 2025', farm: 'Downtown Spire', activity: 'Harvest', date: 'Wednesdays', description: 'Harvest arugula', taskType: 'Manual', time: '11:00–14:00' },
  { month: 'October 2025', farm: 'Downtown Spire', activity: 'Maintenance', date: 'Fridays', description: 'System diagnostics run', taskType: 'Automated', time: '06:00' },
  { month: 'October 2025', farm: 'Downtown Spire', activity: 'Nutrients', date: '10/7', description: 'Nutrient check for leafy greens', taskType: 'Inspection', time: '10:00' },
  { month: 'October 2025', farm: 'Downtown Spire', activity: 'Maintenance', date: '10/21', description: 'Clean water filters', taskType: 'Manual', time: '14:00' },
  // October - Riverbend Greenhouse
  { month: 'October 2025', farm: 'Riverbend Greenhouse', activity: 'Planting', date: 'Tuesdays', description: 'Planting batch of strawberries', taskType: 'Manual', time: '09:00–11:00' },
  { month: 'October 2025', farm: 'Riverbend Greenhouse', activity: 'Harvest', date: 'Thursdays', description: 'Harvest microgreens', taskType: 'Manual', time: '10:00–12:00' },
  { month: 'October 2025', farm: 'Riverbend Greenhouse', activity: 'Inspection', date: '10/1', description: 'Pest inspection', taskType: 'Inspection', time: '13:00–15:00' },
  { month: 'October 2025', farm: 'Riverbend Greenhouse', activity: 'Nutrients', date: '10/15', description: 'Flush and replace nutrient solution', taskType: 'Automated', time: '04:00' },
  // November - Downtown Spire
  { month: 'November 2025', farm: 'Downtown Spire', activity: 'Harvest', date: '11/1–11/8', description: 'Final basil harvest of cycle', taskType: 'Manual', time: '11:00–14:00' },
  { month: 'November 2025', farm: 'Downtown Spire', activity: 'Maintenance', date: '11/11', description: 'LED light calibration', taskType: 'Inspection', time: '08:00–10:00' },
  { month: 'November 2025', farm: 'Downtown Spire', activity: 'Planting', date: '11/21', description: 'Planting winter kale batch', taskType: 'Manual', time: '11:00–14:00' },
  // November - Riverbend Greenhouse
  { month: 'November 2025', farm: 'Riverbend Greenhouse', activity: 'Maintenance', date: '11/1–11/8', description: 'Climate sensor recalibration', taskType: 'Inspection', time: '09:30' },
  { month: 'November 2025', farm: 'Riverbend Greenhouse', activity: 'Harvest', date: '11/26', description: 'First strawberry harvest', taskType: 'Manual', time: '09:30' },
  // December - Downtown Spire
  { month: 'December 2025', farm: 'Downtown Spire', activity: 'Harvest', date: '12/5', description: 'Kale harvest', taskType: 'Manual', time: '09:00–11:00' },
  { month: 'December 2025', farm: 'Downtown Spire', activity: 'Maintenance', date: '12/12', description: 'Full system flush', taskType: 'Automated', time: '02:00' },
  { month: 'December 2025', farm: 'Downtown Spire', activity: 'Planting', date: '12/23', description: 'Planting new lettuce variety', taskType: 'Manual', time: '09:00–11:00' },
  // December - Riverbend Greenhouse
  { month: 'December 2025', farm: 'Riverbend Greenhouse', activity: 'Harvest', date: '12/10', description: 'Ongoing strawberry harvest', taskType: 'Manual', time: '10:00' },
  { month: 'December 2025', farm: 'Riverbend Greenhouse', activity: 'Maintenance', date: '12/17', description: 'Pump maintenance', taskType: 'Manual', time: '11:00' },
];

const monthMap: { [key: string]: number } = {
  October: 9,
  November: 10,
  December: 11,
};

function eachDayOfWeekOfInterval(interval: { start: Date; end: Date }, dayOfWeek: number): Date[] {
  const allDays = eachDayOfInterval(interval);
  return allDays.filter(day => getDay(day) === dayOfWeek);
}

export function generateCalendarEvents(): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  let idCounter = 1;
  const referenceDate = new Date(2025, 9, 1);

  rawData.forEach(item => {
    const [monthName, yearStr] = item.month.split(' ');
    const year = parseInt(yearStr, 10);
    const month = monthMap[monthName];

    const baseItem = {
      farm: item.farm as Farm,
      activity: item.activity as Activity,
      month: item.month,
      taskDescription: item.description,
      taskType: item.taskType as TaskType,
      scheduledTime: item.time,
      rawDate: item.date,
    };

    const interval = {
      start: startOfMonth(new Date(year, month)),
      end: endOfMonth(new Date(year, month)),
    };

    let dates: Date[] = [];
    let isRecurring = false;

    const dayMap: { [key: string]: number } = {
        'Mondays': 1,
        'Tuesdays': 2,
        'Wednesdays': 3,
        'Thursdays': 4,
        'Fridays': 5,
    }

    if (dayMap[item.date]) {
        dates = eachDayOfWeekOfInterval(interval, dayMap[item.date]);
        isRecurring = true;
    } else {
        if (item.date.includes('–')) {
          const [startStr, endStr] = item.date.split('–');
          const startDate = parse(`${startStr}/${year}`, 'M/d/yyyy', referenceDate);
          const endDate = parse(`${endStr}/${year}`, 'M/d/yyyy', referenceDate);
          dates = eachDayOfInterval({ start: startDate, end: endDate });
          isRecurring = true;
        } else {
          dates = [parse(`${item.date}/${year}`, 'M/d/yyyy', referenceDate)];
          isRecurring = false;
        }
    }

    dates.forEach(date => {
      events.push({
        ...baseItem,
        id: `evt-${idCounter++}`,
        date: date,
        isRecurring,
      });
    });
  });

  return events;
}
