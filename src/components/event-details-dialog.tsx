'use client';

import React, { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import type { CalendarEvent } from '@/lib/types';
import { getYieldOptimizations } from '@/app/actions';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Icons } from '@/components/icons';
import { Separator } from './ui/separator';

const formSchema = z.object({
  notes: z.string().optional(),
  completionDate: z.date().optional(),
  reminderDate: z.date().optional(),
});

type EventDetailsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: CalendarEvent;
  onUpdate: (event: CalendarEvent) => void;
};

export function EventDetailsDialog({ open, onOpenChange, event, onUpdate }: EventDetailsDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [optimizations, setOptimizations] = useState<string[] | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      notes: event.notes || '',
      completionDate: event.completionDate || undefined,
      reminderDate: event.reminderDate || undefined,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    onUpdate({
      ...event,
      notes: values.notes,
      completionDate: values.completionDate,
      reminderDate: values.reminderDate,
    });
    toast({
      title: 'Task Saved',
      description: 'Your changes have been saved successfully.',
    });
    onOpenChange(false);
  };
  
  React.useEffect(() => {
    if (open) {
      form.reset({
        notes: event.notes || '',
        completionDate: event.completionDate || undefined,
        reminderDate: event.reminderDate || undefined,
      });
      setOptimizations(null);
    }
  }, [open, event, form]);


  const handleOptimize = () => {
    setIsOptimizing(true);
    startTransition(async () => {
      const result = await getYieldOptimizations(event);
      if (result.success) {
        setOptimizations(result.suggestions);
        toast({
          title: 'Optimization Complete',
          description: 'We found some suggestions to improve your yield.',
        });
      } else {
        toast({
          title: 'Error',
          description: result.error,
          variant: 'destructive',
        });
      }
      setIsOptimizing(false);
    });
  };

  const Icon =
    event.taskType === 'Automated'
      ? Icons.automated
      : event.taskType === 'Manual'
      ? Icons.manual
      : Icons.inspection;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-headline text-2xl">
            <Icon className="h-6 w-6 text-primary" />
            {event.taskDescription}
          </DialogTitle>
          <DialogDescription>
            {format(event.date, 'eeee, MMMM do, yyyy')} at {event.scheduledTime}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="flex items-center gap-4 text-sm">
            <Badge variant={event.farm === 'Downtown Spire' ? 'default' : 'secondary'}>{event.farm}</Badge>
            <Badge variant="outline">{event.activity}</Badge>
            <Badge variant="outline">{event.taskType}</Badge>
            {event.isRecurring && <Badge variant="outline">Recurring</Badge>}
          </div>

          <Separator />

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="completionDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="flex items-center gap-2"><Icons.completed className="w-4 h-4"/> Completion Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={'outline'}
                              className={cn(
                                'w-full pl-3 text-left font-normal',
                                !field.value && 'text-muted-foreground'
                              )}
                            >
                              {field.value ? (
                                format(field.value, 'PPP')
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <Icons.logo className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="reminderDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="flex items-center gap-2"><Icons.reminder className="w-4 h-4" /> Reminder Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={'outline'}
                              className={cn(
                                'w-full pl-3 text-left font-normal',
                                !field.value && 'text-muted-foreground'
                              )}
                            >
                              {field.value ? (
                                format(field.value, 'PPP')
                              ) : (
                                <span>Set a reminder</span>
                              )}
                              <Icons.logo className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><Icons.notes className="w-4 h-4"/> Completion Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Add notes on completion status, challenges, or outcomes..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter className="sm:justify-between gap-2">
                 <Button type="button" variant="outline" onClick={handleOptimize} disabled={isOptimizing}>
                  <Icons.optimize className="mr-2 h-4 w-4" />
                  {isOptimizing ? 'Optimizing...' : 'Optimize Yield'}
                </Button>
                <Button type="submit" disabled={isPending}>
                  <Icons.check className="mr-2 h-4 w-4" /> Save Changes
                </Button>
              </DialogFooter>
            </form>
          </Form>

          {optimizations && (
            <Accordion type="single" collapsible className="w-full mt-4">
              <AccordionItem value="item-1">
                <AccordionTrigger>
                  <span className="flex items-center gap-2"><Icons.optimize className="w-4 h-4 text-accent-foreground" /> Yield Optimization Suggestions</span>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="list-disc pl-5 space-y-2 text-sm">
                    {optimizations.map((suggestion, index) => (
                      <li key={index}>{suggestion}</li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
