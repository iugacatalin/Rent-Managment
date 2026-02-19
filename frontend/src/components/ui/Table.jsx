import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export function Table({ className, children, ...props }) {
    return (
        <div className="w-full overflow-auto rounded-xl border border-slate-800">
            <table className={twMerge(clsx("w-full caption-bottom text-sm text-left", className))} {...props}>
                {children}
            </table>
        </div>
    );
}

export function TableHeader({ className, children, ...props }) {
    return (
        <thead className={twMerge(clsx("[&_tr]:border-b [&_tr]:border-slate-800", className))} {...props}>
            {children}
        </thead>
    );
}

export function TableBody({ className, children, ...props }) {
    return (
        <tbody className={twMerge(clsx("[&_tr:last-child]:border-0", className))} {...props}>
            {children}
        </tbody>
    );
}

export function TableRow({ className, children, ...props }) {
    return (
        <tr
            className={twMerge(
                clsx(
                    "border-b border-slate-800 transition-colors hover:bg-slate-900/50 data-[state=selected]:bg-slate-800",
                    className
                )
            )}
            {...props}
        >
            {children}
        </tr>
    );
}

export function TableHead({ className, children, ...props }) {
    return (
        <th
            className={twMerge(
                clsx(
                    "h-12 px-4 text-left align-middle font-medium text-slate-400 bg-slate-900/80 backdrop-blur-sm sticky top-0",
                    className
                )
            )}
            {...props}
        >
            {children}
        </th>
    );
}

export function TableCell({ className, children, ...props }) {
    return (
        <td className={twMerge(clsx("p-4 align-middle text-slate-200", className))} {...props}>
            {children}
        </td>
    );
}
