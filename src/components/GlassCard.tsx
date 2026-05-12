import { motion, type HTMLMotionProps } from "framer-motion";
import { twMerge } from "tailwind-merge";

// Merge HTML div props with Framer Motion props
interface GlassCardProps extends HTMLMotionProps<"div"> {
  className?: string;
}

export function GlassCard({ children, className, ...props }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={twMerge(
        "relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md shadow-2xl",
        "before:absolute before:inset-0 before:-z-10 before:bg-gradient-to-b before:from-white/5 before:to-transparent",
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
