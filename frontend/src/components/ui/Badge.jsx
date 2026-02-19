import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

const variants = {
    default: "bg-slate-800 text-slate-300",
    success: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    warning: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    danger: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
    info: "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
};

export function Badge({ variant = "default", className, children, ...props }) {
    return (
        <span
            className={twMerge(
                clsx(
                    "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                    variants[variant],
                    className
                )
            )}
            {...props}
        >
            {children}
        </span>
    );
}
