import { Icons } from '@/components/icons';

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <Icons.logo className="h-8 w-8 text-primary" />
      <h1 className="text-2xl font-bold font-headline text-primary">
        Urban Harvest
      </h1>
    </div>
  );
}
