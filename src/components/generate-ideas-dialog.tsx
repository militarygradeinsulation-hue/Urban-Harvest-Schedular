'use client';

import React, { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { generateIdeas } from '@/app/actions';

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
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Icons } from '@/components/icons';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

const formSchema = z.object({
  topic: z.string().min(3, { message: 'Topic must be at least 3 characters long.' }),
});

type GenerateIdeasDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type Idea = {
  cropName: string;
  growingTips: string;
  suggestedUse: string;
};

export function GenerateIdeasDialog({ open, onOpenChange }: GenerateIdeasDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [ideas, setIdeas] = useState<Idea[] | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: '',
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    setIdeas(null);
    startTransition(async () => {
      const result = await generateIdeas(values.topic);
      if (result.success) {
        setIdeas(result.ideas);
        toast({
          title: 'Crop Ideas Generated!',
          description: 'Here are some new crop ideas for your farm.',
        });
      } else {
        toast({
          title: 'Error',
          description: result.error,
          variant: 'destructive',
        });
      }
    });
  };

  React.useEffect(() => {
    if (open) {
      form.reset();
      setIdeas(null);
    }
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-headline text-2xl">
            <Icons.generate className="h-6 w-6 text-primary" />
            Generate Crop Ideas
          </DialogTitle>
          <DialogDescription>
            Enter a category to brainstorm new crop ideas with AI.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Crop Category</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 'fast-growing leafy greens'" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" disabled={isPending}>
                  {isPending ? 'Generating...' : 'Generate Ideas'}
                </Button>
              </DialogFooter>
            </form>
          </Form>

          {ideas && (
            <div className="mt-6 space-y-4 max-h-[40vh] overflow-y-auto pr-2">
              <h3 className="text-lg font-medium">Generated Ideas</h3>
              {ideas.map((idea, index) => (
                 <Card key={index}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{idea.cropName}</CardTitle>
                        <Icons.logo className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-2">{idea.growingTips}</p>
                        <Badge variant="outline">{idea.suggestedUse}</Badge>
                    </CardContent>
                 </Card>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
