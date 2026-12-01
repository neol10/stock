import React from "react";

export const LoadingState = ({ message = "Carregando informações..." }) => {
  return (
    <div className="py-16 flex flex-col items-center justify-center text-center">
      <div className="relative w-12 h-12 mb-4">
        <div className="absolute inset-0 rounded-full border-3 border-cyan-500/20 border-t-cyan-400 animate-spin"></div>
        <div className="absolute inset-1.5 rounded-full border-3 border-purple-500/20 border-b-purple-400 animate-spin-reverse"></div>
      </div>
      <p className="text-sm font-medium text-slate-400 animate-pulse">
        {message}
      </p>
    </div>
  );
};

export default LoadingState;
