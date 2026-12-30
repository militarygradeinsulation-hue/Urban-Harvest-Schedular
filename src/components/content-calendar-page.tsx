'use client';

import type { CalendarEvent } from '@/lib/types';
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EventDetailsDialog } from '@/components/event-details-dialog';
import { GenerateIdeasDialog } from '@/components/generate-ideas-dialog';
import { Icons } from '@/components/icons';
import { Logo } from './logo';
import { ScrollArea } from './ui/scroll-area';
import { generateCalendarEvents } from '@/lib/data';

type EventCardProps = {
  event: CalendarEvent;
  onClick: () => void;
};

const EventInCell = React.memo(({ event, onClick }: EventCardProps) => {
    const Icon =
      event.taskType === 'Automated'
        ? Icons.automated
        : event.taskType === 'Manual'
        ? Icons.manual
        : Icons.inspection;
  
    return (
      <div
        onClick={onClick}
        className="cursor-pointer text-left p-1 text-xs rounded-sm mb-1"
      >
        <div className='flex items-center gap-1'>
            <Icon className="h-3 w-3 text-muted-foreground flex-shrink-0" />
            <span className="font-semibold truncate">{event.taskDescription}</span>
        </div>
        <div className="flex items-center gap-1 mt-1">
          <Badge variant={event.farm === 'Downtown Spire' ? 'default' : 'secondary'} className="text-xs px-1 py-0">{event.farm}</Badge>
          <Badge variant="outline" className="text-xs px-1 py-0">{event.activity}</Badge>
        </div>
      </div>
    );
  });
EventInCell.displayName = 'EventInCell';

const EventListItem = ({ event, onClick }: { event: CalendarEvent; onClick: () => void }) => {
    const Icon =
    event.taskType === 'Automated'
      ? Icons.automated
      : event.taskType === 'Manual'
      ? Icons.manual
      : Icons.inspection;
  return (
    <Card className="mb-4 cursor-pointer hover:shadow-md transition-shadow" onClick={onClick}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="h-5 w-5 text-primary" />
          {event.taskDescription}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <span>{event.scheduledTime}</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={event.farm === 'Downtown Spire' ? 'default' : 'secondary'}>{event.farm}</Badge>
          <Badge variant="outline">{event.activity}</Badge>
          <Badge variant="outline">{event.taskType}</Badge>
        </div>
      </CardContent>
    </Card>
  );
};


export default function ContentCalendarPage() {
  const initialEvents = useMemo(() => generateCalendarEvents(), []);
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date(2025, 9, 1));
  const [farmFilter, setFarmFilter] = useState('all');
  const [activityFilter, setActivityFilter] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isIdeasDialogOpen, setIsIdeasDialogOpen] = useState(false);

  useEffect(() => {
    if (!selectedDate) {
      setSelectedDate(new Date(2025, 9, 1));
    }
  }, [selectedDate]);

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const farmMatch = farmFilter === 'all' || event.farm === farmFilter;
      const activityMatch = activityFilter === 'all' || event.activity === activityFilter;
      return farmMatch && activityMatch;
    });
  }, [events, farmFilter, activityFilter]);
  
  const eventsByDate = useMemo(() => {
    return filteredEvents.reduce((acc, event) => {
      const dateKey = format(event.date, 'yyyy-MM-dd');
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(event);
      return acc;
    }, {} as Record<string, CalendarEvent[]>);
  }, [filteredEvents]);
  
  const eventsForSelectedDay = useMemo(() => {
    if (!selectedDate) return [];
    const dateKey = format(selectedDate, 'yyyy-MM-dd');
    return eventsByDate[dateKey] || [];
  }, [selectedDate, eventsByDate]);

  const handleEventUpdate = useCallback((updatedEvent: CalendarEvent) => {
    setEvents(prevEvents =>
      prevEvents.map(e => (e.id === updatedEvent.id ? updatedEvent : e))
    );
    setSelectedEvent(updatedEvent);
  }, []);

  const handleEventClick = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event);
    setIsDetailsOpen(true);
  }, []);

  const DayWithEvents = ({ date }: { date: Date }) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    const dayEvents = eventsByDate[dateKey] || [];
  
    return (
      <ScrollArea className="h-full w-full">
        {dayEvents.slice(0,2).map(event => (
          <EventInCell key={event.id} event={event} onClick={() => {
            setSelectedDate(date);
            handleEventClick(event);
          }} />
        ))}
         {dayEvents.length > 2 && <div className="text-xs text-muted-foreground p-1">+{dayEvents.length - 2} more</div>}
      </ScrollArea>
    );
  };
  
  return (
    <>
      <div className="flex flex-col h-screen">
        <header className="flex items-center justify-between p-4 border-b bg-card">
          <Logo />
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setIsIdeasDialogOpen(true)}>
              <Icons.generate className="mr-2 h-4 w-4" />
              Generate Crop Ideas
            </Button>
            <Select value={farmFilter} onValueChange={setFarmFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by farm" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Farms</SelectItem>
                <SelectItem value="Downtown Spire">Downtown Spire</SelectItem>
                <SelectItem value="Riverbend Greenhouse">Riverbend Greenhouse</SelectItem>
              </SelectContent>
            </Select>
            <Select value={activityFilter} onValueChange={setActivityFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by activity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Activities</SelectItem>
                <SelectItem value="Planting">Planting</SelectItem>
                <SelectItem value="Harvest">Harvest</SelectItem>
                <SelectItem value="Maintenance">Maintenance</SelectItem>
                <SelectItem value="Nutrients">Nutrients</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          <div className="flex-1 overflow-auto p-4">
            <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(day) => setSelectedDate(day || new Date())}
                month={currentMonth}
                onMonthChange={setCurrentMonth}
                modifiers={{ hasEvent: Object.keys(eventsByDate).map(dateStr => new Date(dateStr + 'T00:00:00')) }}
                modifiersClassNames={{ hasEvent: 'has-event' }}
                components={{
                  DayContent: DayWithEvents,
                  Caption: ({ ...props }) => (
                    <div className="flex justify-center pt-1 relative items-center">
                      <h2 className="text-lg font-headline font-bold">
                        {format(props.displayMonth, 'MMMM yyyy')}
                      </h2>
                    </div>
                  ),
                }}
                classNames={{
                    months: "h-full",
                    month: "h-full flex flex-col",
                    table: "w-full border-collapse h-full",
                    head_row: "flex",
                    head_cell: "text-muted-foreground rounded-md w-full font-normal text-[0.8rem] border-b",
                    row: "flex w-full mt-0 h-[calc((100%-1.75rem)/5)]", // Adjusted for 5 rows
                    cell: "h-full w-full text-center text-sm p-1 relative border [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-accent/50 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                    day: "h-full w-full p-0.5 justify-start items-start",
                    day_selected: "bg-accent text-accent-foreground",
                    day_today: "bg-background text-foreground ring-1 ring-primary",
                    day_outside: "day-outside text-muted-foreground opacity-50",
                    day_disabled: "text-muted-foreground opacity-50",
                    caption_label: {
                      display: "none",
                    },
                }}
            />
          </div>
           <aside className="w-full md:w-1/3 border-l p-4 overflow-y-auto bg-card">
            <h2 className="text-lg font-headline font-bold mb-4">
              {selectedDate ? format(selectedDate, 'eeee, MMMM do') : 'Select a day'}
            </h2>
            <ScrollArea className="h-[calc(100vh-150px)]">
              {eventsForSelectedDay.length > 0 ? (
                eventsForSelectedDay.map(event => (
                  <EventListItem key={event.id} event={event} onClick={() => handleEventClick(event)} />
                ))
              ) : (
                <p className="text-sm text-muted-foreground mt-8 text-center">No tasks scheduled for this day.</p>
              )}
            </ScrollArea>
          </aside>
        </div>
      </div>
      {selectedEvent && (
        <EventDetailsDialog
          open={isDetailsOpen}
          onOpenChange={setIsDetailsOpen}
          event={selectedEvent}
          onUpdate={handleEventUpdate}
        />
      )}
      <GenerateIdeasDialog
        open={isIdeasDialogOpen}
        onOpenChange={setIsIdeasDialogOpen}
      />
    </>
  );
}
