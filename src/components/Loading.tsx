import { Loader2 } from "lucide-react"; // Shadcn icons
import React from "react";

interface LoadingProps {
  message?: string;
  size?: "sm" | "md" | "lg";
  overlay?: boolean;
}

const sizeMap = {
  sm: "w-6 h-6",
  md: "w-10 h-10",
  lg: "w-16 h-16",
};

const Loading: React.FC<LoadingProps> = ({
  message = "Loading...",
  size = "md",
  overlay = false,
}) => {
  return overlay ? (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className={`animate-spin text-white ${sizeMap[size]}`} />
        <span className="text-white text-lg font-medium">{message}</span>
      </div>
    </div>
  ) : (
    <div className="flex justify-center items-center gap-2">
      <Loader2 className={`animate-spin text-primary ${sizeMap[size]}`} />
      <span className="text-muted-foreground text-lg">{message}</span>
    </div>
  );
};

export default Loading;