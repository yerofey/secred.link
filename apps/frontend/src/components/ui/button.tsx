import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
	'inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-transparent px-4 py-2 text-sm font-semibold transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-150 ease-out active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
	{
		variants: {
			variant: {
				default:
					'bg-primary text-primary-foreground hover:bg-primary/94 disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none',
				secondary:
					'bg-secondary text-secondary-foreground hover:bg-secondary/88',
				outline:
					'border-border bg-surface text-foreground hover:bg-accent/65 hover:text-accent-foreground',
				ghost: 'text-muted-foreground hover:bg-accent/70 hover:text-foreground',
				destructive:
					'bg-destructive text-destructive-foreground hover:bg-destructive/92',
			},
			size: {
				default: 'h-11 px-4 py-2',
				sm: 'min-h-11 rounded-lg px-3.5 text-xs',
				icon: 'h-11 w-11 px-0',
			},
		},
		defaultVariants: {
			variant: 'default',
			size: 'default',
		},
	},
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
	VariantProps<typeof buttonVariants> & {
		asChild?: boolean;
	};

function Button({
	className,
	variant,
	size,
	asChild = false,
	...props
}: ButtonProps) {
	const Comp = asChild ? Slot : 'button';
	return (
		<Comp
			className={cn(buttonVariants({ variant, size, className }))}
			{...props}
		/>
	);
}

export { Button, buttonVariants };
